import { gmailProvider } from "./gmail";
import type { EmailProvider } from "./provider";

const providers: EmailProvider[] = [
  gmailProvider
];

export function getEmailProvider(): EmailProvider {
  const provider = providers.find(provider => provider.matches());

  if (!provider) {
    throw new Error("Unsupported email provider");
  }

  return provider;
}