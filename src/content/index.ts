
const BUTTON_ID = "local-email-assistant-button";
const PANEL_ID = "local-email-assistant-panel";

interface Email {
  subject: string;
  senderName: string;
  senderEmail: string;
  body: string;
}

interface GenerateReplyResponse {
  success: boolean;
  reply?: string;
  error?: string;
}

// Extract the currently opened email.
function extractEmail(): Email {
  const subject =
    document.querySelector<HTMLElement>("h2.hP")
      ?.innerText.trim() ?? "";

  const senderElement =
    document.querySelector<HTMLElement>(".gD");

  const senderName =
    senderElement?.getAttribute("name") ?? "";

  const senderEmail =
    senderElement?.getAttribute("email") ?? "";

  const messages =
    document.querySelectorAll<HTMLElement>(".a3s");

  const latestMessage = messages[messages.length - 1];

  const body = latestMessage?.innerText.trim() ?? "";

  return {
    subject,
    senderName,
    senderEmail,
    body
  };
}

// Create the response panel.
function createPanel(): HTMLElement {
  let panel = document.getElementById(PANEL_ID);

  if (panel) {
    return panel;
  }

  panel = document.createElement("pre");
  panel.id = PANEL_ID;

  Object.assign(panel.style, {
    position: "fixed",
    bottom: "80px",
    right: "24px",
    width: "400px",
    maxHeight: "400px",
    overflow: "auto",
    background: "#ffffff",
    color: "#222222",
    padding: "16px",
    border: "1px solid #ddd",
    borderRadius: "8px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    zIndex: "999999",
    whiteSpace: "pre-wrap",
    fontSize: "13px",
    fontFamily: "Arial, sans-serif"
  });

  document.body.appendChild(panel);

  return panel;
}

// Generate a reply through the background service worker.
async function generateReply(email: Email): Promise<string> {
  const result: GenerateReplyResponse =
    await chrome.runtime.sendMessage({
      type: "GENERATE_REPLY",
      email
    });

  if (!result?.success) {
    throw new Error(result?.error ?? "Failed to generate reply");
  }

  if (!result.reply) {
    throw new Error("The model returned an empty response");
  }

  return result.reply;
}

// Create the assistant button.
function createAssistantButton(): void {
  if (document.getElementById(BUTTON_ID)) {
    return;
  }

  const button = document.createElement("button");

  button.id = BUTTON_ID;
  button.textContent = "AI Suggest Reply";

  Object.assign(button.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: "999999",
    padding: "12px 18px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
  });

  button.addEventListener("click", async () => {
    const email = extractEmail();
    const panel = createPanel();

    // Validate extracted email.
    if (!email.subject && !email.body) {
      panel.textContent = "Please open an email first.";
      return;
    }

    button.disabled = true;
    button.textContent = "Generating...";

    panel.textContent = "Generating your suggested reply...";

    try {
      const reply = await generateReply(email);

      panel.textContent = reply;
    } catch (error) {
      console.error("Email Assistant error:", error);

      panel.textContent =
        error instanceof Error
          ? `Error: ${error.message}`
          : "Unable to generate reply.";
    } finally {
      button.disabled = false;
      button.textContent = "AI Suggest Reply";
    }
  });

  document.body.appendChild(button);
}

// Initialise extension.
createAssistantButton();

console.log("Local Email Assistant loaded");
