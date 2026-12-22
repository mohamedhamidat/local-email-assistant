import type { Email } from "../types/email";
import { getEmailProvider } from "./providers";
import { marked } from "marked";
import DOMPurify from "dompurify";

const PANEL_ID = "local-email-assistant-panel";
const FLOAT_ID = "local-email-assistant-float";

interface GenerateResponse {
  success: boolean;
  result?: string;
  error?: string;
}

interface CachedSummary {
  fingerprint: string;
  summary: string;
}

let currentReply = "";

async function generateReply(email: Email): Promise<string> {
  const result: GenerateResponse =
    await chrome.runtime.sendMessage({
      type: "GENERATE_REPLY",
      email
    });

  if (!result?.success) {
    throw new Error(result?.error ?? "Failed to generate reply");
  }

  if (!result.result?.trim()) {
    throw new Error("The model returned an empty response");
  }

  return result.result.trim();
}

async function generateSummary(email: Email): Promise<string> {
  const result: GenerateResponse =
    await chrome.runtime.sendMessage({
      type: "SUMMARISE_CONVERSATION",
      email
    });

  if (!result?.success) {
    throw new Error(result?.error ?? "Failed to summarise conversation");
  }

  if (!result.result?.trim()) {
    throw new Error("The model returned an empty summary");
  }

  return result.result.trim();
}


async function getEmailFingerprint(email: Email): Promise<string> {
  const content = JSON.stringify({
    subject: email.subject,
    messages: email.messages
  });

  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(content)
  );

  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function getCachedSummary(email: Email): Promise<string | null> {
  const key = `summary:${email.conversationId}`;
  const fingerprint = await getEmailFingerprint(email);

  const stored = await chrome.storage.local.get(key);
  const cached = stored[key] as CachedSummary | undefined;

  if (!cached || cached.fingerprint !== fingerprint) {
    return null;
  }

  return cached.summary;
}

async function saveCachedSummary(
  email: Email,
  summary: string
): Promise<void> {
  const key = `summary:${email.conversationId}`;
  const fingerprint = await getEmailFingerprint(email);

  await chrome.storage.local.set({
    [key]: {
      fingerprint,
      summary
    } satisfies CachedSummary
  });
}

function extractEmail(): Email {
  const provider = getEmailProvider();
  if (!provider.matches()) {
    throw new Error("Unsupported email provider");
  }

  return provider.extractEmail();
}

function showFloatingIcon(): void {
  const existing = document.getElementById(FLOAT_ID);
  if (existing) {
    (existing as HTMLElement).style.display = "flex";
    return;
  }

  const button = document.createElement("button");
  button.id = FLOAT_ID;
  button.textContent = "✦";
  button.title = "Suggest an email response";
  button.setAttribute("aria-label", "Suggest an email response");

  Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "54px",
    height: "54px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    borderRadius: "50%",
    background: "#2563eb",
    color: "#ffffff",
    fontSize: "26px",
    cursor: "pointer",
    zIndex: "999999",
    boxShadow: "0 3px 12px rgba(0,0,0,0.25)"
  });

  button.addEventListener("click", () => {
    button.style.display = "none";
    renderPanel("menu");
  });

  document.body.appendChild(button);
}

function closePanel(): void {
  document.getElementById(PANEL_ID)?.remove();
  currentReply = "";
  showFloatingIcon();
}

function minimisePanel(): void {
  document.getElementById(PANEL_ID)?.remove();
  showFloatingIcon();
}

function createHeader(
  panel: HTMLElement,
  titleText = "Email Assistant"
): HTMLElement {
  const header = document.createElement("div");

  Object.assign(header.style, {
    display: "flex",
    alignItems: "center",
    padding: "14px",
    gap: "10px",
    background: "#202938",
    color: "#ffffff"
  });

  const title = document.createElement("div");
  title.textContent = `✦ ${titleText}`;
  title.style.flex = "1";
  title.style.fontWeight = "600";

  function headerButton(label: string, action: () => void) {
    const button = document.createElement("button");
    button.textContent = label;

    Object.assign(button.style, {
      width: "30px",
      height: "30px",
      border: "none",
      borderRadius: "6px",
      background: "#334155",
      color: "#ffffff",
      fontSize: "18px",
      cursor: "pointer"
    });

    button.addEventListener("click", action);
    return button;
  }

  header.append(
    title,
    headerButton("−", minimisePanel),
    headerButton("×", closePanel)
  );

  return header;
}

function createPanel(): HTMLElement {
  const existing = document.getElementById(PANEL_ID);
  existing?.remove();

  const panel = document.createElement("div");
  panel.id = PANEL_ID;

  Object.assign(panel.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "380px",
    maxWidth: "calc(100vw - 32px)",
    maxHeight: "calc(100vh - 48px)",
    overflowY: "auto",
    background: "#ffffff",
    color: "#202124",
    border: "1px solid #dadce0",
    borderRadius: "12px",
    boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
    zIndex: "999999",
    fontFamily: "Arial, sans-serif"
  });

  document.body.appendChild(panel);
  return panel;
}

function renderPanel(
  view: "menu" | "loading" | "reply" | "error" | "summary",
  message = ""
): void {
  const panel = createPanel();

  panel.appendChild(createHeader(panel));

  const content = document.createElement("div");
  content.style.padding = "16px";

  if (view === "menu") {
    const action = document.createElement("button");
    action.textContent = "✦  Suggest a response  ›";

    Object.assign(action.style, {
      width: "100%",
      padding: "14px",
      border: "1px solid #dadce0",
      borderRadius: "9px",
      background: "#f8f9fa",
      color: "#202124",
      fontSize: "14px",
      fontWeight: "600",
      textAlign: "left",
      cursor: "pointer"
    });

    action.addEventListener("click", handleGenerateReply);
    content.appendChild(action);

    const summaryAction = document.createElement("button");
    summaryAction.textContent = "▤  Summarise conversation  ›";

    Object.assign(summaryAction.style, {
      width: "100%",
      padding: "14px",
      marginTop: "8px",
      border: "1px solid #dadce0",
      borderRadius: "9px",
      background: "#ffffff",
      color: "#202124",
      fontSize: "14px",
      fontWeight: "600",
      textAlign: "left",
      cursor: "pointer"
    });

    summaryAction.addEventListener("click", handleGenerateSummary);
    content.appendChild(summaryAction);
  }

  if (view === "loading") {
    content.textContent = message || "Generating your suggested response...";
    content.style.fontSize = "13px";
    content.style.color = "#5f6368";
  }

  if (view === "error") {
    content.textContent = message;
    content.style.color = "#b3261e";
    content.style.fontSize = "13px";
  }

  if (view === "reply") {
    const label = document.createElement("div");
    label.textContent = "Suggested response";
    label.style.fontWeight = "600";
    label.style.fontSize = "13px";
    label.style.marginBottom = "12px";

    const reply = document.createElement("div");
    reply.textContent = message;

    Object.assign(reply.style, {
      fontSize: "13px",
      lineHeight: "1.6",
      whiteSpace: "pre-wrap",
      maxHeight: "300px",
      overflowY: "auto"
    });

    const footer = document.createElement("div");

    Object.assign(footer.style, {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      borderTop: "1px solid #e5e7eb",
      marginTop: "16px",
      paddingTop: "12px"
    });

    const info = document.createElement("span");
    info.textContent = "Generated locally";
    info.style.fontSize = "11px";
    info.style.color = "#6b7280";

    const copyButton = document.createElement("button");
    copyButton.textContent = "▢  Copy";

    Object.assign(copyButton.style, {
      padding: "9px 14px",
      border: "none",
      borderRadius: "7px",
      background: "#2563eb",
      color: "#ffffff",
      fontWeight: "600",
      cursor: "pointer"
    });

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(currentReply);
        copyButton.textContent = "✓ Copied";

        setTimeout(() => {
          if (copyButton.isConnected) {
            copyButton.textContent = "▢  Copy";
          }
        }, 2000);
      } catch (error) {
        console.error("Copy failed:", error);
        copyButton.textContent = "Copy failed";
      }
    });

    footer.append(info, copyButton);
    content.append(label, reply, footer);
  }

  if (view === "summary") {
    const label = document.createElement("div");
    label.textContent = "Conversation summary";
    label.style.fontWeight = "600";
    label.style.fontSize = "13px";
    label.style.marginBottom = "12px";

    const summary = document.createElement("div");
    summary.innerHTML = DOMPurify.sanitize(
      marked.parse(message) as string
    );

    Object.assign(summary.style, {
      fontSize: "13px",
      lineHeight: "1.45",
      maxHeight: "300px",
      overflowY: "auto"
    });

    summary.querySelectorAll("h1, h2, h3, h4, p, ul, ol").forEach(element => {
      Object.assign((element as HTMLElement).style, {
        marginTop: "5px",
        marginBottom: "5px"
      });
    });

    summary.querySelectorAll("li").forEach(element => {
      (element as HTMLElement).style.marginBottom = "2px";
    });

    const copyButton = document.createElement("button");
    copyButton.textContent = "▢  Copy";

    Object.assign(copyButton.style, {
      marginTop: "16px",
      padding: "9px 14px",
      border: "none",
      borderRadius: "7px",
      background: "#2563eb",
      color: "#ffffff",
      fontWeight: "600",
      cursor: "pointer"
    });

    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(message);
        copyButton.textContent = "✓ Copied";
      } catch (error) {
        console.error("Copy failed:", error);
        copyButton.textContent = "Copy failed";
      }
    });

    content.append(label, summary, copyButton);
  }

  panel.appendChild(content);
}

async function handleGenerateReply(): Promise<void> {
  const email = extractEmail();

  if (!email.messages.length) {
    renderPanel("error", "Please open an email first.");
    return;
  }

  renderPanel("loading");

  try {
    const reply = await generateReply(email);
    currentReply = reply;
    renderPanel("reply", reply);
  } catch (error) {
    console.error("Email Assistant error:", error);

    renderPanel(
      "error",
      error instanceof Error ? error.message : "Unable to generate reply."
    );
  }
}

async function handleGenerateSummary(): Promise<void> {
  const email = extractEmail();

  if (!email.messages.length) {
    renderPanel("error", "Please open an email first.");
    return;
  }

  renderPanel("loading", "Checking conversation summary...");

  try {
    // Check local cache first.
    const cachedSummary = await getCachedSummary(email);

    if (cachedSummary) {
      console.log("Using cached conversation summary");
      renderPanel("summary", cachedSummary);
      return;
    }

    // Generate a new summary if no valid cache exists.
    renderPanel("loading", "Summarising your conversation...");

    const summary = await generateSummary(email);

    // Save the summary locally.
    await saveCachedSummary(email, summary);

    renderPanel("summary", summary);
  } catch (error) {
    console.error("Email Assistant summary error:", error);

    renderPanel(
      "error",
      error instanceof Error
        ? error.message
        : "Unable to summarise conversation."
    );
  }
}

showFloatingIcon();

console.log("Local Email Assistant loaded");
