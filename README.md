# Leafwise — Crop Disease Field Almanac

Leafwise is a crop disease information, integrated pest management (IPM), and weather risk advisory web application built for farmers, extension workers, and agriculture students in India.

It runs as a **single-deployment Vite + React + TypeScript + Vercel Serverless** repository (`npm run build` builds the frontend to `dist/`, while `/api/chat.ts` and `/api/health.ts` serve as Vercel serverless functions and are mounted identically by `server.ts` for local/AI Studio preview).

## Setup & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` (or set secrets in your hosting dashboard):
   ```bash
   cp .env.example .env.local
   ```
   Set `GROQ_API_KEY` in `.env.local` (never commit `.env.local` or expose the key to the browser).

3. **Run the preview server**:
   ```bash
   npm run dev
   ```
   The Express + Vite middleware server listens on `http://localhost:3000`.

4. **Build for production**:
   ```bash
   npm run build
   ```

## Environment Variables

| Variable | Required | Default | Purpose |
| :--- | :--- | :--- | :--- |
| `GROQ_API_KEY` | **Required** | — | Server-side API key for `https://api.groq.com/openai/v1/chat/completions`. Never exposed to the browser. |
| `MODEL` | Optional | `openai/gpt-oss-120b` | Primary Groq model for query interpretation, tool planning, and grounded advisory generation. |
| `MODERATION_MODEL` | Optional | *(unset)* | Optional secondary Groq safety classifier (e.g. `openai/gpt-oss-safeguard-20b`) with a strict 2-second timeout fallback. |
| `PORT` | Optional | `3000` | Port used by `server.ts` during local/preview execution. |

> **Note**: Live weather and geocoding data come from [Open-Meteo](https://open-meteo.com/), which requires **no API key**. Chat history, Field Card selections, and per-answer feedback are stored locally in browser `localStorage` with no external database.

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel.
2. Add `GROQ_API_KEY` (and optionally `MODEL`, `MODERATION_MODEL`) in **Project Settings → Environment Variables**.
3. Deploy. `vercel.json` configures `maxDuration: 30` for `api/*.ts` and rewrites non-API routes to `/index.html`.

## Architecture & Spec Phase Mapping

The model layer uses Groq's OpenAI-compatible Chat Completions API (`POST https://api.groq.com/openai/v1/chat/completions`) instead of proprietary provider SDKs, and the knowledge retrieval layer uses a built-in chunked BM25-style keyword scorer as a zero-dependency replacement for File Search / embeddings.

| Spec Phase | Exact Files | Responsibility |
| :--- | :--- | :--- |
| **UI & Field Almanac** | `src/App.tsx`, `src/index.css`, `src/components/FieldCard.tsx`, `src/components/SpecimenCard.tsx`, `src/components/WeatherRiskDial.tsx`, `src/components/BotanicalIcons.tsx`, `src/components/DiseaseIndexView.tsx`, `src/components/HelpFaqView.tsx` | Herbarium UI, Day/Night Field dual theme, Field Card sidebar + mobile bottom sheet, specimen advisory cards, SVG barometer risk dial, `localStorage` persistence, and safety notice. |
| **Safety Screening** | `api/_lib/safety.ts`, `api/_lib/contacts.ts` | Zero-model deterministic screening for pesticide poisoning/exposure/fire emergencies (`112`) and prompt injection/abuse/chemical misuse refusals, plus optional 2s `MODERATION_MODEL` classification. |
| **Query Interpretation** | `api/chat.ts`, `api/_lib/groq.ts` | First Groq JSON call classifying intent (`disease_help`, `prevention`, `treatment_guidance`, `weather_risk`, `service_status`, `contacts`, `out_of_scope`), merging Field Card context, heuristic fallback on invalid JSON, and single clarifying question gate. |
| **Guidance Retrieval** | `api/_lib/kb.ts` | 15 curated sample IPM articles (`Leafwise sample advisory (demo content)`) chunked and ranked via BM25 + title/crop/symptom boosts with a minimum-score threshold (`MIN_RETRIEVAL_SCORE`) to flag out-of-library topics. |
| **Live Data via Function Calling** | `api/_lib/tools.ts`, `api/chat.ts`, `api/health.ts` | Server-side Groq tool calling for `get_weather_risk(location)` (Open-Meteo geocoding + 72h hourly forecast + indicative 0–100 fungal risk score), `get_service_status()`, and `get_contacts()`. |
| **Single-Deployment Server** | `api/chat.ts`, `api/health.ts`, `server.ts`, `vercel.json` | Vercel serverless default-exported `(req, res)` handlers shared directly with Express + Vite in `server.ts`. |
