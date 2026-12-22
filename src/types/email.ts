export interface EmailMessage {
  senderName: string;
  senderEmail: string;
  body: string;
}

export interface Email {
  subject: string;
  messages: EmailMessage[];
}