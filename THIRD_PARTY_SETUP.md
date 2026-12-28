# Writheon 1.5.0 — Third-party setup and integration status

## Current connected provider foundation
The included Cloudflare Worker is the Groq gateway foundation inherited from 1.4.0. It is not a full multi-provider backend. Follow the Groq-specific deployment steps in `THIRD_PARTY_SETUP_1.4.0.md` only if you intend to test that existing personal gateway.

## OpenAI provider
OpenAI is a required future provider in the Writheon architecture, but an OpenAI API integration is not implemented in this 1.5.0 release. ChatGPT subscriptions and OpenAI API billing are separate. Do not assume a ChatGPT subscription provides API access or free API usage.

## Security
Never put provider API keys in public GitHub files, HTML, browser-visible JavaScript or project backups. The existing Groq Worker is a starting point only; before any public deployment, implement authentication, per-user authorisation, quotas, abuse protection, logging and a security review.

## Deployment
The existing GitHub Pages website and address should be preserved. Frontend files and the Cloudflare Worker are deployed separately. Do not overwrite the live site until the full package has been tested and a rollback copy is available. This package has not been deployed to the user's live repository or Worker.

## Current limitation
No provider has been live-tested in this build. The current release has no OpenAI connection, no complete provider registry, no durable cloud task queue and no cross-device cloud project storage.


## Persistent background chapter tasks — implementation and deployment

The active branch now contains a SQLite-backed Cloudflare Durable Object named `WritheonTaskQueue`. When the Worker is deployed with its Durable Object migration and Writheon is configured for personal gateway mode, chapter-generation requests can continue on the server after the browser tab or PWA is closed. When the Writer page is reopened, Writheon looks up the saved task and attempts to recover its result. A chapter changed by the user while the task was running is never silently overwritten; the late result is retained for manual review.

The authenticated task endpoints are:
- `POST /api/tasks` — submit a validated Groq chat-completion task with an idempotency key.
- `GET /api/tasks` — list recent task summaries.
- `GET /api/tasks/{taskId}` — read task status and result.
- `GET /api/tasks/by-key/{idempotencyKey}` — recover a submission when the original response was interrupted.
- `POST /api/tasks/{taskId}/cancel` — cancel only while the task is still queued. Running provider requests cannot be cancelled in this release.

The Worker uses bounded retries only for explicit HTTP 429 rate-limit rejections. Network failures, HTTP 5xx responses and expired execution leases can have ambiguous provider outcomes; these are marked as unknown and are not automatically resubmitted, to reduce the risk of duplicate billable generations.

### Deployment is separate from the website

The repository includes a manual **Deploy Writheon Personal Groq Gateway** workflow. It deploys only the Cloudflare Worker and Durable Object migration; it does not deploy or replace the Writheon website.

Before running it, add these five repository secrets under **Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` — a Cloudflare API token permitted to deploy Workers and Durable Objects.
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
- `GROQ_API_KEY` — your Groq provider API key.
- `WRITHEON_GATEWAY_TOKEN` — a separate, long, random personal access token. Do not reuse the Groq key.
- `WRITHEON_ALLOWED_ORIGIN` — the exact HTTPS website origin, such as `https://example.com`, with no path or trailing slash.

Then open GitHub **Actions → Deploy Writheon Personal Groq Gateway → Run workflow** and select the active development branch. Wait for a successful deployment and copy the Worker URL from the deployment log. In Writheon Settings, enter that HTTPS Worker URL and the same personal gateway token, save the settings, and run the AI connection test.

Do not add any of these secrets to source files, screenshots, issues, project backups or the public repository. The workflow does not run automatically and does not publish the frontend.

### Privacy, security and cost boundaries

Background task payloads include the prompt and relevant chapter context sent to Groq. The Worker stores the task payload and result in Cloudflare Durable Object storage so they can be recovered after the app closes. The current cleanup policy targets terminal task records older than 30 days; it is not a guarantee of immediate deletion at exactly 30 days. Do not submit confidential manuscript material unless you accept the applicable Cloudflare and Groq processing and retention terms.

This is a single-owner personal-use queue protected by a browser-held gateway token. That token can be extracted by the browser owner or same-origin scripts. It is not per-user authentication, not safe as a public multi-user backend and not a substitute for user accounts, authorisation, quotas or abuse controls. Do not share the configured personal token.

The Worker has not yet been deployed to a live Cloudflare account or tested against a real Groq account. CI validates the Worker bundle and runs a local Wrangler Durable Object persistence/restart test; these checks do not prove production deployment or live provider execution. The app does not currently deliver operating-system push notifications; reopen Writheon and use **Check background tasks** to retrieve results. Manuscripts remain browser/device-local; this queue is not cross-device project sync.

Cloudflare and Groq usage may be subject to account limits or charges. Check current account terms and pricing before deployment; this code does not guarantee a free service.
