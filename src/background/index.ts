
interface Email {
  subject: string;
  senderName: string;
  senderEmail: string;
  body: string;
}

interface GenerateReplyMessage {
  type: "GENERATE_REPLY";
  email: Email;
}

chrome.runtime.onMessage.addListener((message: GenerateReplyMessage, _sender, sendResponse) => {
  if (message.type !== "GENERATE_REPLY") {
    return;
  }

  generateReply(message.email)
    .then((reply) => {
      sendResponse({ success: true, reply });
    })
    .catch((error: unknown) => {
      sendResponse({
        success: false,
        error: error instanceof Error ? error.message : "Unknown Ollama error"
      });
    });

  return true;
});

async function generateReply(email: Email): Promise<string> {
  const response = await fetch("http://localhost:11434/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "qwen3-coder:30b",
      stream: false,
      messages: [
        {
          role: "system",
          content: `You are a professional email assistant.
Generate a natural, concise and helpful reply.
Do not invent facts, promises or commitments.
Return only the suggested email reply.`
        },
        {
          role: "user",
          content: `Subject: ${email.subject}
From: ${email.senderName} <${email.senderEmail}>

Email:
${email.body}

Write a suitable reply.`
        }
      ]
    })
  });

const responseText = await response.text();

if (!response.ok) {
  throw new Error(
    `Ollama returned HTTP ${response.status}: ${responseText}`
  );
}

const data = JSON.parse(responseText);

  const reply = data.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("Ollama returned an empty response");
  }

  return reply.trim();
}
