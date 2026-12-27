# Writheon — third-party setup and integration status

## Groq personal-use gateway

The completion branch includes a personal Cloudflare Worker gateway and a manual GitHub Actions deployment workflow at **Actions → Deploy Writheon Groq Gateway → Run workflow**. The Worker keeps the Groq provider key in Cloudflare's server-side secret store. It is intended for one owner's personal Writheon installation; it is not a production multi-user service and does not provide per-user accounts, durable task queues, cross-device project sync, or full quota/abuse controls.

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

## OpenAI provider

OpenAI is still a required provider in the full Writheon blueprint, but an OpenAI API integration is not implemented in this branch yet. ChatGPT subscriptions and OpenAI API billing are separate. Do not assume a ChatGPT subscription provides API access or free API usage.

## Security and deployment boundaries

Never put provider API keys in public GitHub files, HTML, browser-visible JavaScript or project backups. The current Worker uses an exact origin allowlist, a personal gateway token, a restricted route allowlist, bounded request validation and a provider timeout, with server-side provider credentials. The browser-held token is extractable and is not strong user authentication. There is no durable per-user rate limiting or quota enforcement. It is a single-user personal gateway starter, not a publicly exposed multi-user backend. A public multi-user launch still requires per-user authentication/authorisation, quotas, abuse protection, usage monitoring, durable task handling and an independent security review.

The GitHub Pages website and address must remain unchanged until the full Writheon product has passed the agreed release gates. Frontend and Worker deployments are separate. The Worker workflow is manual and does not publish the unfinished completion branch to the live website.

## Current limitations

No live provider test or Worker deployment is claimed until the workflow is run with the required account secrets and Writheon passes its in-app connection test. The full blueprint still requires OpenAI and multi-provider control, durable cloud tasks, cross-device project sync, full production export/preflight, complete QAC/Sheriff validation, the full Design Studio, complete department handoffs and real-device/publisher acceptance.
