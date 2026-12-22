export interface EmailMessage {
    senderName: string;
    senderEmail: string;
    body: string;
}

export interface Email {
    conversationId: string;
    subject: string;
    messages: EmailMessage[];
}