# Writheon — third-party setup and integration status

## Groq personal-use gateway

The completion branch includes a personal Cloudflare Worker gateway and a manual GitHub Actions deployment workflow at **Actions → Deploy Writheon Groq Gateway → Run workflow**. The Worker keeps the Groq provider key in Cloudflare's server-side secret store. It is intended for one owner's personal Writheon installation; it is not a production multi-user service and does not provide per-user accounts, cross-device project sync, or full quota/abuse controls. A SQLite-backed Durable Object task executor is implemented and the Writing Studio chapter-generation interface is connected to submit, poll, cancel queued work, and recover results after the project is reopened. The executor is not yet deployed or live-tested against a real Groq account.

The CORS allowlist is configured for the existing Writheon Pages origin: `https://cwang2431-ux.github.io`. The live site itself is not changed by deploying the Worker.

### One-time account secrets required

Before running the workflow, add these four values under the GitHub repository's **Settings → Secrets and variables → Actions → New repository secret**. Do not put any of them in source files, issues, commits, screenshots or project backups.

| GitHub secret name | What it contains |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare API token authorised to deploy Workers |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare account ID |
| `GROQ_API_KEY` | Existing Groq API key, stored as a Cloudflare Worker secret at deployment |
| `WRITHEON_GATEWAY_TOKEN` | A new, long random personal gateway access token; this is not the Groq API key |

After all four secrets are saved:

1. Open the repository's **Actions** tab.
2. Select **Deploy Writheon Groq Gateway**.
3. Choose **Run workflow** on the `writheon-complete-build` branch.
4. Wait for the deployment job to finish successfully.
5. In Cloudflare Workers, open the deployed `writheon-groq-gateway` Worker and copy its `workers.dev` URL.
6. In Writheon **Settings & AI connection**, select **Personal gateway (private use)**, paste the Worker URL, and enter the same personal gateway token used for `WRITHEON_GATEWAY_TOKEN`.
7. Save the connection method and run **Test AI connection**. Do not consider the AI connection operational until both authentication and a small chat completion pass.

The Groq key belongs only in the GitHub secret and Cloudflare Worker secret. Writheon stores the separate personal gateway token locally in the browser so it can authenticate requests to your Worker. The gateway token is not the provider key.

### Existing saved Groq key migration

If a previous Writheon version saved the Groq key in the existing local project database and no connection mode was explicitly saved, the completion branch selects Direct mode and reuses that saved key. It does not require you to type it again. Switching to the Worker preserves the old local key for deliberate fallback, but Worker mode does not send it. If the key was already deleted from browser storage, revoked at Groq, or stored under a different browser origin/profile, it cannot be recovered by the app.

Direct mode is a personal-use fallback only: the key remains in browser local storage and is accessible to the browser profile and same-origin scripts. Personal gateway mode keeps the provider key on the server, but the browser-held gateway token can be extracted by the browser owner. It is not strong user authentication and must not be treated as protection for a public or multi-user service.


## Persistent background task executor — implementation status

The Worker source now includes a SQLite-backed Cloudflare Durable Object named `WritheonTaskQueue`. It is configured in Wrangler with a SQLite migration and uses Durable Object alarms to continue eligible Groq chat-completion jobs after the browser tab or PWA closes. Task records include an idempotency key, status, attempt count, bounded retry policy, lease, timestamps, provider status, result and error details.

The authenticated Worker API is:
- `POST /api/tasks` — submit a `groq.chat.completion` task with an 8–128 character `idempotencyKey`, a validated Groq-compatible chat `payload`, and optional `maxAttempts` (1–4).
- `GET /api/tasks` — list the latest 50 task summaries.
- `GET /api/tasks/{taskId}` — retrieve one task and its saved result.
- `POST /api/tasks/{taskId}/cancel` — cancel a task only while it is still queued. A running provider request cannot yet be cancelled.

The executor retries explicit HTTP 429 rate-limit rejections with bounded exponential backoff. HTTP 5xx responses, network failures and expired running leases are treated as potentially ambiguous provider outcomes and are not automatically resubmitted, to avoid silently duplicating a potentially billable generation. A recovery alarm is armed before the provider request; if the Worker is evicted, the expired lease is later marked failed with an unknown outcome. Duplicate submissions with the same idempotency key return the existing task.

**Important current boundaries:** this is a single personal queue protected by the existing personal gateway token, not per-user authentication. The browser-held token remains extractable. The chapter-writing interface has automated browser recovery tests, and the local SQLite Durable Object test verifies persistence across a Wrangler process restart, but the production Worker has not been deployed and live provider execution has not been tested. There is no push/OS notification delivery yet; the user must reopen Writheon or check the task inbox to receive completed output. Do not expose it publicly or treat it as production multi-user infrastructure.

### Cloudflare free-plan limits and cost boundary

Cloudflare currently lists SQLite-backed Durable Objects on Workers Free, with daily allowances including 100,000 Durable Object requests, 13,000 GB-seconds, 5 million SQL rows read, 100,000 SQL rows written and 5 GB stored data. Workers Free separately includes 100,000 requests/day and 10 ms CPU time per invocation. Exceeding a free allowance can cause operations to fail rather than transparently upgrading the account. These limits are account-wide and can change; verify the live dashboard before deployment. Groq API usage is separate and may have its own limits or charges. No deployment or provider billing is initiated by this code change.

Official references:
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/durable-objects/api/alarms/
- https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/

## OpenAI provider

OpenAI is still a required provider in the full Writheon blueprint, but an OpenAI API integration is not implemented in this branch yet. ChatGPT subscriptions and OpenAI API billing are separate. Do not assume a ChatGPT subscription provides API access or free API usage.

## Security and deployment boundaries

Never put provider API keys in public GitHub files, HTML, browser-visible JavaScript or project backups. The current Worker uses an exact origin allowlist, a personal gateway token, a restricted route allowlist, bounded request validation and a provider timeout, with server-side provider credentials. The browser-held token is extractable and is not strong user authentication. There is no durable per-user rate limiting or quota enforcement. It is a single-user personal gateway starter, not a publicly exposed multi-user backend. A public multi-user launch still requires per-user authentication/authorisation, quotas, abuse protection, usage monitoring, durable task handling and an independent security review.

The GitHub Pages website and address must remain unchanged until the full Writheon product has passed the agreed release gates. Frontend and Worker deployments are separate. The Worker workflow is manual and does not publish the unfinished completion branch to the live website.

## Current limitations

No live provider test or Worker deployment is claimed until the workflow is run with the required account secrets and Writheon passes its in-app connection test. The full blueprint still requires OpenAI and multi-provider control, durable cloud tasks, cross-device project sync, full production export/preflight, complete QAC/Sheriff validation, the full Design Studio, complete department handoffs and real-device/publisher acceptance.


## Groq model ID and completion diagnostics

The current default model ID is `openai/gpt-oss-120b`. The `openai/` prefix is the model namespace; this model is served through Groq's API endpoint, not through the OpenAI API. The similar-looking string `openai/gpt-oss-120120b` is not the documented model ID. Groq sets model availability, account rate limits and token pricing; do not assume this model provides unlimited free usage. The current Writheon build does not include a direct OpenAI API provider connection.

Prompt-to-Publishing now reports the provider's completion finish reason when no final text is returned. A `length` finish reason points to the configured completion-token limit; tool-call and filtered responses receive separate actionable messages. The parser accepts both normal string content and text-block arrays, and it never substitutes hidden reasoning for final answer text.


## Groq Whisper speech-to-text

Writing Studio now has a dedicated Groq Whisper audio-transcription path. It records with the browser's `MediaRecorder`, limits a recording to 60 seconds and the upload to 9 MB, then submits a multipart request to `/api/groq/openai/v1/audio/transcriptions` through the authenticated personal Worker. The Worker keeps `GROQ_API_KEY` server-side, validates the upload and allowed model IDs, and forwards to Groq. Default model: `whisper-large-v3-turbo`; the Worker also permits `whisper-large-v3`. Only JSON transcript responses are requested. The browser inserts the transcript into the currently open chapter and saves it. The user must review transcription accuracy.

The User Guide's own dictation control and the optional Writing Studio device-dictation fallback still use browser-provided `SpeechRecognition` / `webkitSpeechRecognition`; these are distinct from Groq Whisper. The audio recording/transcription path requires HTTPS, microphone permission, internet access, a configured Groq connection and an available Groq account quota. Uploads are capped in the Worker; Groq usage limits and charges may apply. Direct browser mode remains less secure because its API key is exposed to the browser. The Worker gateway token is also visible to the owner of the browser and is intended only for a private personal deployment, not multi-user authentication.

CI verifies the Worker proxy behavior with mocked upstream responses and the browser workflow with simulated microphone/MediaRecorder input. This does not yet prove a live Groq account call or physical Samsung microphone acceptance; those require deployment credentials and device testing.
