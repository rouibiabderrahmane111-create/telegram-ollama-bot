# 🚀 How to Deploy Your Telegram Bot to Render

Since your PC cannot be on 24/7, we are deploying this bot to **Render.com**.
Because Render cannot run "Ollama" (it's too heavy for free servers), we modified the code to use **Groq** (Free & Fast) or **OpenAI**.

## 1️⃣ Push to GitHub (Required)

Since I cannot create the repository for you, please follow these steps:

1.  Go to **[github.com/new](https://github.com/new)** and create a new repository named `telegram-ollama-bot`.
2.  **Do not** initialize with README, .gitignore, or License.
3.  Open your terminal in the project folder and run:

```bash
git remote add origin https://github.com/YOUR_USERNAME/telegram-ollama-bot.git
git branch -M main
git push -u origin main
```
*(Replace `YOUR_USERNAME` with your actual GitHub username)*

## 2️⃣ Prepare Your Keys

### A. Get a Groq API Key (Free & Recommended)
1. Go to [console.groq.com](https://console.groq.com) and sign up.
2. Create a new API Key.
3. Copy it.

### B. Prepare Google Credentials
1. Open your `credentials.json` file on your PC.
2. Copy the **entire content** (starts with `{` and ends with `}`).
3. Remove all line breaks so it's one long line (optional but easier).

## 2️⃣ Deploy to Render

1. **Push your code to GitHub** (if you haven't already).
2. Go to [dashboard.render.com](https://dashboard.render.com).
3. Click **New +** -> **Web Service**.
4. Connect your GitHub repository.
5. **Settings**:
   - **Name**: `my-telegram-bot`
   - **Region**: Frankfurt (or nearest to you)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
   - **Instance Type**: Free

## 3️⃣ Environment Variables (Crucial Step!)

Scroll down to "Environment Variables" and add these:

| Key | Value | Description |
| :--- | :--- | :--- |
| `TELEGRAM_BOT_TOKEN` | `123456:ABC-DEF...` | Your Telegram Bot Token |
| `GOOGLE_SHEET_ID` | `1BxiM...` | ID of your Google Sheet |
| `GOOGLE_CREDENTIALS` | `{ "type": "service_account"... }` | Content of `credentials.json` |
| `AI_BASE_URL` | `https://api.groq.com/openai/v1/chat/completions` | For Groq |
| `AI_API_KEY` | `gsk_...` | Your Groq API Key |
| `AI_MODEL` | `llama3-8b-8192` | Model name on Groq |

*If you use OpenAI instead, change URL to `https://api.openai.com/v1/chat/completions` and Model to `gpt-3.5-turbo`.*

## 4️⃣ Finish
Click **Create Web Service**.
Wait 1-2 minutes. The logs should say:
`🤖 Bot running with Ollama...` (Code still says Ollama but it uses Groq).

Test your bot on Telegram! ✅
