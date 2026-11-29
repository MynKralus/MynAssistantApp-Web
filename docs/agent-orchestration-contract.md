# MynAssistant agent orchestration contract

## Current deployment boundary

The public web app is a static GitHub Pages client. It must not contain Anthropic,
search-provider, image-provider, Firebase Admin, or other server credentials.

The current chat endpoint remains backward-compatible:

- `POST /api/v1/assistant/chat`
- Firebase ID token in the Authorization bearer header
- Existing request properties: `messages`, `preferredRegion`, and optional weather location fields

Do not change or remove this route while introducing orchestration.

## Desired server-side orchestration

The backend should add a separately versioned, authenticated interface:

- `GET /api/v1/agents/capabilities`
- `POST /api/v1/agents/dispatch`

The dispatch route must validate the Firebase ID token and resolve the user identity on the server.
It should accept a bounded message history, region preference, and a requested skill identifier.
The server must select Claude as the main brain, authorize each specialist tool independently,
and return the same `reply` / `imageUrl` / `imageAlt` shape currently consumed by the web client,
with optional agent execution metadata.

Suggested skill identifiers:

- `web-research`
- `image-generation`
- `weather`
- `location`
- `coding`
- `android-device`
- `windows-device`
- `pc-files`
- `voice`

Device agents must continue to use the existing Firebase ownership checks and command allowlists.
A natural-language response must never be treated as proof that a device command succeeded.
The backend must return verified execution status for device actions.

## Claude configuration

Configure these values in the backend hosting environment only:

- `ANTHROPIC_API_KEY` — required secret
- `ANTHROPIC_MODEL` — model identifier selected for the deployment

Never commit their values, return them from a health endpoint, or send them to the browser.

Other specialist-provider keys are intentionally not guessed here. Choose the provider for each
new skill, then define its server-side environment variable and least-privilege scope. Existing
weather, image, Firebase, and Windows integrations must be inspected before replacing providers.

## Rollout order

1. Deploy the backend capability endpoint and Claude orchestration behind a feature flag.
2. Add specialist tool adapters one by one, with timeouts and structured errors.
3. Verify the capability response and authentication before enabling dispatch in the web client.
4. Keep the existing chat route as a fallback until end-to-end tests pass.
5. Keep device mutations behind explicit user intent, ownership validation, and confirmation for
   destructive or security-sensitive actions.
