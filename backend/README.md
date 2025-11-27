# AI Lead Pre-Qualification Chatbot MVP

This project contains a React widget and two backend options (Next.js API routes and Node.js Express) for a 4-step lead pre-qualification chatbot.

- Frontend Widget (React + Vite): `frontend-widget/`
- Node.js Express API: `backend/node-api/`
- Next.js API Routes: `backend/next-api/`
- Shared utilities used by both: `backend/utils/`
- Public widget loader: `public/widget.js` (replace with built `dist/widget.js` during deployment)

## Features
- Fixed 4-step flow: insurance type → urgency → name → phone
- Scoring rules: +1 type, +2 urgency Yes, +1 valid phone
- Webhook (Zapier/Make) delivery with fallback to `data/fallback.json`
- Branding: color, logo, greeting via `window.ChatbotConfig`
- Mobile-friendly widget with chat bubble
- Session tracking via `sessionId` held in localStorage on the client (server stores minimal in-memory state)
- OpenAI integration (optional). When `OPENAI_API_KEY` is absent, server falls back to deterministic prompts.

## Environment Variables
Create a `.env` (for Node API) or configure on Vercel (for Next API):

- `WEBHOOK_URL` – destination webhook URL (Zapier/Make)
- `OPENAI_API_KEY` – for OpenAI integration (optional)
- `OPENAI_MODEL` – default `gpt-4o-mini`
- `PORT` – Node API port (default 4000)

## Frontend (Widget)

Install and build:

```bash
# from project root
cd frontend-widget
npm install
npm run build
```

This produces `frontend-widget/dist/widget.js` (single-file bundle).

Copy it to the public location:

```bash
# from project root
copy frontend-widget\dist\widget.js public\widget.js  # Windows
# or: cp frontend-widget/dist/widget.js public/widget.js
```

Embed in any website:

```html
<script>
  window.ChatbotConfig = {
    primaryColor: '#2563eb',
    logo: 'https://example.com/logo.png',
    greeting: 'Hello! How can I help you today?',
    apiBaseUrl: 'https://your-backend-domain.com'
  };
</script>
<script src="https://yourdomain.com/widget.js"></script>
```

## Node.js Express Backend

```bash
cd backend/node-api
npm install
# create .env using .env.example
npm run dev
```

- Starts at `http://localhost:4000`
- Endpoint: `POST /api/chat`
- Request `{ "sessionId": "abc123", "message": "I need auto insurance" }`
- Returns bot message, step, errors, and final payload when done.

Deploy on a VPS:
- Enable CORS (already enabled for `*` in MVP)
- Use PM2:

```bash
pm2 start server.js --name lead-bot
pm2 save
pm2 startup
```

## Next.js API (Vercel)

The Next API provides a serverless `POST /api/chat` route.

```bash
cd backend/next-api
npm install
npm run dev
```

Deploy to Vercel and set environment variables. Ensure `experimental.externalDir=true` in `next.config.js` so it can import shared utils from `backend/utils`.

Serve the widget file:
- Ensure `public/widget.js` in your deployed host is the bundled widget copied from `frontend-widget/dist/widget.js`.

## Data Fallback

- Failed webhook payloads are saved to `data/fallback.json` as an array of records.

## Notes on Sessions

- Node API: in-memory `Map` keyed by `sessionId` (ephemeral).
- Next API: in-memory within a single serverless instance (ephemeral across cold starts).
- The client holds `sessionId` in `localStorage` to maintain continuity.

## Security

- Do not commit `.env` with secrets.
- Validate inputs (type, yes/no, phone). Additional rate limits recommended for production.
