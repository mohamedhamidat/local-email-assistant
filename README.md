# Local Email Assistant

A Chrome extension that helps you write email replies using a locally running LLM through [Ollama](https://ollama.com).

The extension reads the currently opened Gmail conversation, sends the email content to your local Ollama instance, and displays a suggested reply.

All AI inference runs locally on your machine.

## Features

- Extracts the subject, sender and latest email message from Gmail.
- Generates contextual email replies using a local LLM.
- Uses Ollama as the local model server.
- Displays suggested replies directly in Gmail.
- Keeps email content and AI inference on your machine.

## Architecture

```text
┌──────────────────────────┐
│       Gmail (Brave)      │
│                          │
│  Open email conversation │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│    Chrome Content Script │
│                          │
│  Extract email content   │
│  Display suggested reply │
└────────────┬─────────────┘
             │
             ▼
┌──────────────────────────┐
│   Background Service     │
│        Worker            │
│                          │
│  Send request to Ollama  │
└────────────┬─────────────┘
             │
             │ HTTP
             ▼
┌──────────────────────────┐
│    Local Ollama API      │
│   localhost:11434        │
│                          │
│     qwen3-coder:30b      │
└──────────────────────────┘
```

## Requirements

- macOS, Linux or Windows
- Node.js and npm
- Brave or Google Chrome
- [Ollama](https://ollama.com/download)
- A locally installed compatible LLM

## Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd local-email-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Install the Ollama model

```bash
ollama pull qwen3-coder:30b
```

### 4. Start Ollama

```bash
ollama serve
```

If Ollama is already running as a macOS application, you don't need to start another server.

Verify the API:

```bash
curl http://localhost:11434/api/version
```

### 5. Configure Ollama browser access

Allow the extension to access your local Ollama API:

```bash
launchctl setenv OLLAMA_ORIGINS "chrome-extension://YOUR_EXTENSION_ID"
```

Replace `YOUR_EXTENSION_ID` with your installed extension ID.

Restart Ollama after changing this environment variable.

### 6. Build the extension

```bash
npm run build
```

The generated extension files are placed in the `dist` directory.

### 7. Load the extension

1. Open `brave://extensions` or `chrome://extensions`.
2. Enable Developer mode.
3. Select **Load unpacked**.
4. Select the project's `dist` directory.
5. Open Gmail.

## Usage

1. Open a Gmail conversation.
2. Click **AI Suggest Reply**.
3. Wait for Ollama to generate a response.
4. Review the suggested reply.

## Configuration

The Ollama configuration is currently defined in the background service worker:

```typescript
const response = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  headers: {
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    model: "qwen3-coder:30b",
    stream: false,
    messages: [...]
  })
});
```

You can change the model by updating the `model` value.

## Privacy

- Email content is processed by the local Ollama instance.
- No external AI API is required.
- The extension communicates with Ollama through localhost.
- Email content is not intentionally sent to a remote AI provider.

## Tech Stack

- TypeScript
- Vite
- Chrome Extensions Manifest V3
- Ollama
- Qwen 3 Coder 30B

## Roadmap

- [ ] Insert suggested reply directly into Gmail.
- [ ] Regenerate suggestions.
- [ ] Support different writing tones.
- [ ] Add configurable LLM models.
- [ ] Improve email thread extraction.
- [ ] Add a settings interface.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.
