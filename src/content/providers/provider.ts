import type { Email } from "../../types/email";

export interface EmailProvider {
  matches(): boolean;
  extractEmail(): Email;
}