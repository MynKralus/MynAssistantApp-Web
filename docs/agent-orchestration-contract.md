# MynAssistant agent orchestration contract

## Current deployment boundary

The public web app is a static GitHub Pages client. It must not contain Cloudflare API keys,
WeatherAPI credentials, Google OAuth secrets, Firebase Admin credentials, or other server secrets.

The existing chat endpoint remains backward-compatible:

- `POST /api/v1/assistant/chat`
- Firebase ID token in the Authorization bearer header
- Existing request properties: `messages`, `preferredRegion`, and optional weather location fields

The main chat provider remains **Cloudflare Workers AI** using the current Render environment
configuration: `AI_API_URL`, `AI_API_KEY`, and `AI_MODEL`. Do not replace it with Anthropic or
another provider without an explicit user decision.

The existing Weather Agent remains connected to **WeatherAPI**. Do not migrate it to Open-Meteo
or another weather provider without an explicit user decision.

## Selected specialist agents

The selected directory contains exactly these agents:

1. Weather Agent — WeatherAPI
2. Gmail Agent — Gmail API
3. Calendar Agent — Google Calendar API
4. Drive Agent — Google Drive API
5. Search Agent — Tavily (recommended; Bing Search API was retired in August 2025)
6. Maps Agent — Google Maps Platform
7. Finance Agent — financial data provider (to be chosen)
8. News Agent — news search API (to be chosen)
9. Sports Agent — sports data API (to be chosen)
10. Windows Agent — existing MynAssistant Windows Agent
11. Android Agent — existing Android connection

A directory entry or a configured provider credential must never be presented as proof that an
agent can execute work. Each capability status must distinguish existing, planned, OAuth-required,
and operational integrations.

## Desired server-side orchestration

The backend should add a separately versioned, authenticated interface:

- `GET /api/v1/agents/capabilities`
- `POST /api/v1/agents/dispatch` (planned; not currently implemented)

The dispatch route must validate the Firebase ID token and resolve the user identity on the server.
It should accept bounded message history, region preference, and an explicitly selected skill or
agent identifier. The server uses Cloudflare Workers AI as the reasoning/router model, then invokes
only the specialist adapter authorized for that task.

The server must keep the existing chat response shape compatible with the web client:
`reply`, `imageUrl`, and `imageAlt`, with optional execution metadata. A plain-language response
must never be treated as proof that an agent or device action succeeded.

## Credential and consent boundaries

Cloudflare values stay in Render Environment only:

- `AI_API_URL`
- `AI_API_KEY`
- `AI_MODEL`
- `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_EMAIL` only when required by the selected key type

WeatherAPI stays in its existing Render variable:

- `WEATHERAPI_API_KEY`

Gmail, Calendar, and Drive require per-user Google OAuth consent and scoped access. A server API
key alone does not grant access to a user's mailbox, calendar, or Drive files. User refresh tokens
must be encrypted at rest and scoped to the authenticated Firebase UID.

Search, Maps, Finance, News and Sports provider choices, API quotas and terms must be reviewed
before credentials are added. Do not add placeholder variables to the production Render Blueprint
until a provider has been selected.

## Rollout order

1. Keep the existing Cloudflare chat and WeatherAPI weather routes unchanged.
2. Inspect available skills and candidate GitHub projects; select only dependencies that fit the
   current .NET 10 architecture and license/security requirements.
3. Add specialist adapters one at a time behind the existing authenticated server boundary.
4. Test provider responses, timeouts, retries, malformed JSON, rate limits and missing credentials.
5. Verify the capability endpoint and authentication before enabling each specialist in the web UI.
6. Keep the existing chat route and Firebase device protocols as fallbacks until end-to-end checks pass.
7. Keep device mutations behind explicit intent, owner validation and confirmation for destructive
   or security-sensitive actions.
