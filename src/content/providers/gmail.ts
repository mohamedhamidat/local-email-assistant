
import type { Email, EmailMessage } from "../../types/email";
import type { EmailProvider } from "./provider";

export const gmailProvider: EmailProvider = {
  matches(): boolean {
    return window.location.hostname === "mail.google.com";
  },

  extractEmail(): Email {
    const subject =
      document.querySelector<HTMLElement>("h2.hP")
        ?.innerText.trim() ?? "";

    // Gmail thread ID is available in the URL hash.
const conversationId =
  window.location.hash
    .split("/")
    .filter(Boolean)
    .pop()
    ?.split("?")[0] ?? "";
    const messageElements =
      document.querySelectorAll<HTMLElement>(".adn");

    const messages: EmailMessage[] = Array.from(messageElements)
      .map(element => {
        const senderElement =
          element.querySelector<HTMLElement>(".gD");

        const bodyElement =
          element.querySelector<HTMLElement>(".a3s");

        return {
          senderName: senderElement?.getAttribute("name") ?? "",
          senderEmail: senderElement?.getAttribute("email") ?? "",
          body: bodyElement?.innerText.trim() ?? ""
        };
      })
      .filter(message => message.body.length > 0);

    return {
      conversationId: conversationId || `${subject}:${messages[0]?.senderEmail ?? ""}`,
      subject,
      messages
    };
  }
};
