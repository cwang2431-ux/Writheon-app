# Writheon 1.5.0 — Third-party setup and integration status

## Current connected provider foundation
The included Cloudflare Worker extends the Groq gateway foundation inherited from 1.4.0 with a SQLite-backed Durable Object task queue. It remains a personal-use service, not a full multi-provider backend. See the deployment and privacy instructions below.

## OpenAI provider
OpenAI is a required future provider in the Writheon architecture, but an OpenAI API integration is not implemented in this 1.5.0 release. ChatGPT subscriptions and OpenAI API billing are separate. Do not assume a ChatGPT subscription provides API access or free API usage.

## Security
Never put provider API keys in public GitHub files, HTML, browser-visible JavaScript or project backups. The existing Groq Worker is a starting point only; before any public deployment, implement authentication, per-user authorisation, quotas, abuse protection, logging and a security review.

## Deployment
The existing GitHub Pages website and address should be preserved. Frontend files and the Cloudflare Worker are deployed separately. Do not overwrite the live site until the full package has been tested and a rollback copy is available. This package has not been deployed to the user's live repository or Worker.

## Current limitation
No provider has been live-tested in this build. The current release has no OpenAI connection, no complete provider registry, no production-deployed background task service and no cross-device cloud project storage.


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

The repository includes a **Deploy Writheon Personal Groq Gateway** workflow file on the controlled development branch. It deploys only the Cloudflare Worker and Durable Object migration; it does not deploy or replace the Writheon website. GitHub requires a `workflow_dispatch` workflow to exist on the repository's default branch before it can be manually run from the Actions UI. The default production branch has deliberately not been changed or modified, so this workflow is not yet available as a clickable Actions job. Do not merge it into `main` merely to enable deployment without first authorizing that change.

Before running it, add these five required repository secrets under **Settings → Secrets and variables → Actions**:
- `CLOUDFLARE_API_TOKEN` — a Cloudflare API token permitted to deploy Workers and Durable Objects.
- `CLOUDFLARE_ACCOUNT_ID` — your Cloudflare account ID.
- `GROQ_API_KEY` — your Groq provider API key.
- `WRITHEON_GATEWAY_TOKEN` — a separate, long, random personal access token. Do not reuse the Groq key.
- `WRITHEON_ALLOWED_ORIGIN` — the exact HTTPS website origin, such as `https://example.com`, with no path or trailing slash.

For closed-app Web Push, also add these three optional secrets:
- `VAPID_PUBLIC_KEY` — base64url-encoded P-256 public point.
- `VAPID_PRIVATE_KEY` — base64url-encoded PKCS#8 private key. Keep this secret only in Cloudflare/GitHub secret storage.
- `VAPID_SUBJECT` — a valid `mailto:` contact or HTTPS contact URL.

Generate a matching key pair locally with Node.js 22 or newer using `node scripts/generate-vapid-keys.mjs mailto:you@example.com` (replace the example with a contact address you control). The script prints the three values and writes no key files. Add the values as GitHub Actions secrets; never commit them or paste the private key into Writheon Settings. If all three VAPID secrets are omitted, background chapter tasks still work but Web Push remains disabled. The deployment workflow rejects a partially configured VAPID set.

Once the workflow has been promoted to the default branch with approval, it can be run from GitHub Actions. Until then, the equivalent deployment must be run manually with Wrangler from the active branch: install/use Node.js and Wrangler 4.177.0, set the exact `ALLOWED_ORIGINS` in `cloudflare-groq-gateway/wrangler.toml`, authenticate with `wrangler login`, deploy with `wrangler deploy --config cloudflare-groq-gateway/wrangler.toml`, then add the two secrets with `wrangler secret put GROQ_API_KEY` and `wrangler secret put WRITHEON_GATEWAY_TOKEN` (use the same config path). Do not paste secrets into commands that are saved in shell history; pipe them from a secure prompt. If you generated VAPID values, also add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` with `wrangler secret put` using the same config path; keep the private key only in Worker secret storage. After deployment, copy the HTTPS Worker URL. In Writheon Settings, enter that URL and the same personal gateway token, save the settings, and run the AI connection test. If VAPID is configured, open **Settings → Progress notifications**, allow browser notifications, then select **Enable this device for background push**. Use **Refresh status** to confirm registration. The Worker supports up to five registered devices. You can disable this device from the same section.

Do not add any of these secrets to source files, screenshots, issues, project backups or the public repository. The workflow does not run automatically and does not publish the frontend.

### Privacy, security and cost boundaries

Background task payloads include the prompt and relevant chapter context sent to Groq. The Worker stores the task payload and result in Cloudflare Durable Object storage so they can be recovered after the app closes. The current cleanup policy targets terminal task records older than 30 days; it is not a guarantee of immediate deletion at exactly 30 days. Do not submit confidential manuscript material unless you accept the applicable Cloudflare and Groq processing and retention terms.

This is a single-owner personal-use queue protected by a browser-held gateway token. That token can be extracted by the browser owner or same-origin scripts. It is not per-user authentication, not safe as a public multi-user backend and not a substitute for user accounts, authorisation, quotas or abuse controls. Do not share the configured personal token.

The Worker has not yet been deployed to a live Cloudflare account or tested against a real Groq account. CI validates the Worker bundle and runs a local Wrangler Durable Object persistence/restart test; these checks do not prove production deployment or live provider execution. The frontend now includes local notification history, permission controls, Web Push subscription registration and service-worker push display/click handling. Closed-app delivery still requires all three VAPID secrets and device registration, and has not yet been live-tested on a physical Android device. Without VAPID configuration, reopen Writheon and use **Check background tasks** to retrieve results. Manuscripts remain browser/device-local; this queue is not cross-device project sync.

Cloudflare and Groq usage may be subject to account limits or charges. Check current account terms and pricing before deployment; this code does not guarantee a free service.
