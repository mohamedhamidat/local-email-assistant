import type { Email } from "../../types/email";
import type { EmailProvider } from "./provider";


export const gmailProvider: EmailProvider = {
  matches(): boolean {
    return window.location.hostname === "mail.google.com";
  },

  extractEmail(): Email {
    const subject =
      document.querySelector<HTMLElement>("h2.hP")
        ?.innerText.trim() ?? "";

    const senderElement =
      document.querySelector<HTMLElement>(".gD");

    const messages =
      document.querySelectorAll<HTMLElement>(".a3s");

    const latestMessage = messages[messages.length - 1];

    return {
      subject,
      senderName: senderElement?.getAttribute("name") ?? "",
      senderEmail: senderElement?.getAttribute("email") ?? "",
      body: latestMessage?.innerText.trim() ?? ""
    };
  }
};