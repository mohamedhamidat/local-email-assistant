# Local Email Assistant

A privacy-first, free-to-use AI email assistant powered by locally running LLMs.

Generate contextual email replies and summarise entire conversations directly inside Gmail, using your own machine and [Ollama](https://ollama.com/).

**Why local AI?**

- **Privacy by design:** Your email content stays on your machine. It is processed locally instead of being sent to third-party AI providers.
- **No AI API costs:** No OpenAI, Anthropic or other AI API subscriptions, API keys or per-request charges.
- **Your infrastructure, your control:** Choose your own model, control where inference happens and decide what runs on your machine.

The goal is simple: make AI-powered email assistance accessible without compromising privacy or paying recurring AI API costs.

## Features

- **Conversation-aware replies** – Generate contextual replies using the full email conversation.
- **Conversation summarisation** – Extract key points, decisions and action items from email threads.
- **Local AI inference** – Run models locally using Ollama.
- **No external AI dependencies** – No cloud AI API or usage-based inference fees.
- **Markdown rendering** – Display structured summaries with headings and lists.
- **Copy to clipboard** – Copy generated replies and summaries.
- **Email provider abstraction** – Designed to support additional email providers.

## Getting Started

Follow these steps to run Local Email Assistant on your machine.

### Prerequisites

- macOS, Linux or Windows
- Node.js and npm
- Brave or Google Chrome
- [Ollama](https://ollama.com/download)
- Enough memory to run your chosen local model

### 1. Clone the repository

```bash
git clone https://github.com/mohamedhamidat/local-email-assistant.git

cd local-email-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Download a local AI model

The default configuration uses Qwen 3 Coder 30B.

```bash
ollama pull qwen3-coder:30b
```

You can use another model supported by Ollama by changing the model configuration in `src/background/index.ts`.

### 4. Start Ollama

Start the Ollama application or run:

```bash
ollama serve
```

Verify that the local API is available:

```bash
curl http://localhost:11434/api/version
```

Verify that your model is installed:

```bash
ollama list
```

### 5. Build the extension

```bash
npm run build
```

This generates the production-ready extension in:

```text
dist/
```

### 6. Install the extension in your browser

For Brave:

1. Open `brave://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select the `dist` directory.
5. Copy the extension ID displayed on the extension card.

For Google Chrome, follow the same steps using `chrome://extensions`.

### 7. Allow the extension to access Ollama

Ollama restricts browser origins by default. You need to allow your extension's origin.

On macOS, run:

```bash
launchctl setenv OLLAMA_ORIGINS "chrome-extension://YOUR_EXTENSION_ID"
```

Replace `YOUR_EXTENSION_ID` with the ID copied in the previous step.

Restart Ollama so the environment variable takes effect.

**Windows and Linux:** Configure the `OLLAMA_ORIGINS` environment variable to include:

```text
chrome-extension://YOUR_EXTENSION_ID
```

Restart Ollama after changing the environment variable.

See the [Ollama documentation](https://github.com/ollama/ollama/blob/main/docs/faq.md) for platform-specific configuration.

### 8. Start using the extension

1. Open Gmail.
2. Open an email conversation.
3. Click the Local Email Assistant floating icon.
4. Choose **Suggest a response** or **Summarise conversation**.
5. Review and copy the generated content.

Your email content is processed by your local Ollama instance.

---

## Development

To make changes to the extension:

```bash
npm install
```

After modifying the source code, rebuild:

```bash
npm run build
```

Then:

1. Open `brave://extensions` or `chrome://extensions`.
2. Find Local Email Assistant.
3. Click **Reload**.
4. Refresh your Gmail tab.

The extension uses Vite and TypeScript.

---

## Deployment

### Option 1: Install locally

For personal use or development, no publishing is required.

Build the extension:

```bash
npm run build
```

Load the generated `dist/` directory as an unpacked extension using the browser instructions above.

### Option 2: Package for distribution

Build the production extension:

```bash
npm run build
```

Create a ZIP containing the contents of `dist/`:

```bash
cd dist
zip -r ../local-email-assistant.zip .
cd ..
```

The resulting archive is:

```text
local-email-assistant.zip
```

This package can be uploaded to the Chrome Web Store.

### Option 3: Publish to the Chrome Web Store

1. Create a [Chrome Web Store developer account](https://chrome.google.com/webstore/devconsole/).
2. Complete the developer registration.
3. Build and package the extension.
4. Upload `local-email-assistant.zip`.
5. Complete the store listing, screenshots and privacy disclosures.
6. Submit the extension for review.
7. Publish after approval.

**Important:** Publishing the extension does not host Ollama or the AI model. Each user still needs to install Ollama, download a compatible model and configure local access.

---

## Configuration

The default Ollama configuration is in:

```text
src/background/index.ts
```

Default API endpoint:

```text
http://localhost:11434/api/chat
```

Default model:

```text
qwen3-coder:30b
```

You can change the model to another locally installed Ollama model.

## Troubleshooting

| Problem | What to check |
|---|---|
| Extension doesn't appear in Gmail | Check that it is enabled and Gmail has been refreshed. |
| Failed to fetch Ollama | Check Ollama is running and the API is available. |
| CORS or origin error | Check `OLLAMA_ORIGINS` contains the correct extension ID and Ollama was restarted. |
| Model not found | Run `ollama list` and check the configured model name. |
| Slow response | Local inference speed depends on your hardware and model size. |
| Changes aren't visible | Rebuild, reload the extension and refresh Gmail. |


