# Opsbraze

Opsbraze turns messy inbound webhooks (contact forms, support tickets, CRM events, emails) into structured, routed actions.

Create a pipeline and you get a webhook URL and an API key. Each JSON payload sent to it is triaged by AI: intent, urgency and sentiment are classified, entities are extracted, and a reply is drafted. The result is logged in Postgres and can be forwarded to Slack, Discord or any HTTP endpoint.

**Stack:** Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Supabase (Postgres and Auth), OpenAI, Zod.

## Run it locally

You need Node.js 20.9 or newer and a [Supabase](https://supabase.com) project.

1. Install dependencies and create your env file:

   ```bash
   npm install
   cp .env.example .env.local
   ```

2. Fill in `.env.local`:

   | Variable | Required | Notes |
   | --- | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Anon or publishable key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role or secret key. Server only, it bypasses RLS |
   | `OPENAI_API_KEY` | No | Leave empty to use the built-in keyword mock |
   | `NEXT_PUBLIC_APP_URL` | Yes | Base URL used in the webhook URLs shown to users |
   | `OPENAI_MODEL` | No | Defaults to `gpt-4o-mini` (see below) |
   | `NEXT_PUBLIC_CONTACT_URL` | No | Target of the "Book a Call" button. Set this before launch |
   | `NEXT_PUBLIC_PRO_CHECKOUT_URL` | No | Polar or Creem checkout link for the Pro plan |

3. Create the database. Open the **SQL Editor** in Supabase, paste the contents of [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql) and run it once.

4. Allow the sign-up confirmation link. In **Authentication > URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.

5. Start the app:

   ```bash
   npm run dev
   ```

The landing page and its sandbox work without any env vars. Only the dashboard needs Supabase.

> **Model retirement:** OpenAI shuts down `gpt-4o-mini` on 14 January 2027 and recommends `gpt-6-luna` instead. Set `OPENAI_MODEL` to switch, and test a few payloads afterwards.

## Send a payload

Copy the webhook URL and key from a pipeline, or use **Copy cURL** on its page:

```bash
curl -X POST 'http://localhost:3000/api/v1/ingest/YOUR_PIPELINE_ID' \
  -H 'Content-Type: application/json' \
  -H 'x-opsbraze-key: YOUR_API_KEY' \
  -d '{"name":"Dana Whitfield","email":"dana@example.com","message":"Our exports are broken and this is urgent"}'
```

```json
{
  "run_id": "5b0c…",
  "status": "success",
  "latency_ms": 604,
  "webhook_status": 200,
  "result": {
    "intent": "Escalated Support Issue",
    "urgency": "critical",
    "sentiment": "negative",
    "confidence": 0.85,
    "extracted_entities": { "name": "Dana Whitfield", "…": "…" },
    "summary": "…",
    "recommended_action": "…",
    "draft_reply": "…",
    "metadata": { "model": "gpt-4o-mini" }
  }
}
```

| Status | Meaning |
| --- | --- |
| `200` | Triaged. A failed webhook delivery still returns 200, with details in `error` |
| `400` / `413` | Not a JSON object or array / larger than 100 KB |
| `401` | Missing or wrong `x-opsbraze-key` |
| `404` | Unknown or paused pipeline |
| `502` | The AI provider failed. The run is logged as failed |
| `503` | The database is unavailable or not configured |

`webhook_status` is the HTTP status from your destination, `null` when none is set, or `0` when it did not respond within 5 seconds.

Destination URLs that point to private networks are blocked in production. `localhost` works in `npm run dev`.

## Deploy to Vercel

1. Push the repository to GitHub and import it in Vercel.
2. Add the variables from the table above. Set `NEXT_PUBLIC_APP_URL` to your production URL.
3. In Supabase, change the Site URL to your production URL and add `https://YOUR_DOMAIN/auth/callback` as a redirect URL.
4. Deploy. `NEXT_PUBLIC_*` values are baked in at build time, so redeploy after changing one.

Before launch, note that plan limits are displayed but not enforced, and the sandbox rate limit (5 requests a minute per IP) is counted per server instance.

## Project layout

```
src/app/api/v1/ingest/[pipelineId]   Authenticated ingest endpoint
src/app/api/demo/triage              Public, rate-limited sandbox endpoint
src/app/dashboard                    Overview, pipelines, run logs, settings
src/lib/ai                           Triage engine, keyword mock, presets
src/lib/supabase                     Browser, server and admin clients, session refresh
src/lib/webhooks                     Outbound delivery and private-network guard
src/proxy.ts                         Session refresh and route protection
supabase/migrations                  Database schema and RLS policies
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run lint` | ESLint |
| `npm run build` | Type-check and production build |
| `npm start` | Serve the production build |
