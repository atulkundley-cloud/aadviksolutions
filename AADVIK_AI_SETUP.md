# Aadvik AI — Setup & Gemini API Configuration

## Security Rule
`GEMINI_API_KEY` is read **strictly on the backend** (`server/aadvikAiRoutes.mjs`). It is never exposed to frontend bundles or API responses.

## Enabling Live Gemini AI
Add to your server environment (`.env.local` locally or your production host):
```env
GEMINI_API_KEY=your_google_gemini_api_key_here
```

When `GEMINI_API_KEY` is not configured, Aadvik AI honestly displays **`KB Mode`** and answers strictly from the verified database-backed Knowledge Base (`ai_knowledge_base`).

## Admin Management
Open `/aadvik-ai/admin` (logged in as `admin@aadvik.solutions`) to:
- Enable / disable the floating widget
- Switch Gemini model (`gemini-2.0-flash`, `gemini-1.5-pro`)
- Adjust system instructions & per-minute rate limit
- Add verified Knowledge Base entries without editing source code
- Review conversation metrics & human support escalations
