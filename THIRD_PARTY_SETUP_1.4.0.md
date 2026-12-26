# Writheon 1.4.0 — Third-party connection and deployment guide

## What is included

- A Cloudflare Worker gateway that keeps the Groq API key on the server side.
- Writheon Settings fields for the gateway URL and connection mode.
- A connection test that checks both the gateway/provider response and a real chat completion.
- A local workflow tracker and a deterministic WQAC baseline report.

This package does **not** create a Groq account, deploy a Worker, host Writheon, enable cloud project storage, send printer emails, or submit books to KDP. Those steps require your own accounts and explicit actions.


## Supported connection map in this release

| Service | 1.4.0 status | What the user must do |
|---|---|---|
| Groq AI | Gateway source and Writheon client path included; not live until deployed and tested | Create Groq key, deploy Worker, set two Worker secrets and allowlisted origin, save Worker URL/token in Writheon |
| Cloudflare Workers | Deployment target for the secure Groq gateway | Create account and deploy the included Worker; free plan has limits |
| GitHub Pages | Optional static HTTPS hosting route | Create repository and publish the Writheon folder; keep secrets out of source control |
| Device speech voices | Uses the browser/operating-system speech engine already present | Install/enable a voice on the device if the voice list is empty; no provider API key |
| ChatGPT-generated artwork | Manual import workflow | Generate artwork in ChatGPT, save it to the device, then import it in Cover Studio |
| Email / local print shop | Manual handover only | Download files Writheon currently supports; compose an email and attach files in the user's mail app |
| Amazon KDP | No direct API submission; current build is not KDP-file certified | Manually upload only files that have been independently validated; this release does not produce the complete required print package |
| EmailJS | Not integrated | Its free tier currently lists 200 requests/month but no dynamic attachment allowance; not used as a free print-file delivery solution |

## A. Create the Groq API key

1. Open https://console.groq.com/ and sign in/create an account.
2. Open https://console.groq.com/keys and create a new API key.
3. Copy it once and keep it private. Do not paste it into a public code file, GitHub repository, chat, or Writheon browser field when using secure gateway mode.
4. Check current models and limits at https://console.groq.com/docs/models and https://console.groq.com/docs/rate-limits. The model currently prefilled in Writheon may change availability; choose a model listed for your account.

## B. Host Writheon over HTTPS

Writheon is a static web app. It currently stores projects in the browser on one device; hosting the files does not create cloud sync. You can host the folder on a static HTTPS host such as Cloudflare Workers Static Assets or GitHub Pages.

### GitHub Pages (public repository on GitHub Free)

1. Create a GitHub account and a new repository.
2. Upload the contents of the `Writheon_1.4.0` folder (not the outer ZIP) to the repository root.
3. In repository Settings → Pages, select deployment from the main branch and root folder.
4. Wait for the site URL to appear. Confirm it opens with `https://`.
5. Keep private secrets out of this repository. The Worker key is not part of the Writheon files.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages

### Cloudflare Workers Static Assets

Cloudflare's current documentation recommends Workers Static Assets for new static/full-stack projects. The free Workers plan has request and CPU limits; confirm current terms before relying on it. See https://developers.cloudflare.com/workers/static-assets/get-started/ and https://developers.cloudflare.com/workers/platform/limits/.

## C. Deploy the secure Groq gateway

The `cloudflare-groq-gateway` folder contains `worker.js` and `wrangler.toml`. The easiest documented route uses Cloudflare's dashboard; the CLI is an alternative.

### Dashboard route

1. Create/sign in to a Cloudflare account.
2. Open Workers & Pages and create a Worker.
3. Copy the contents of `cloudflare-groq-gateway/worker.js` into the Worker editor and deploy.
4. Open the Worker Settings → Variables and Secrets. Add `GROQ_API_KEY` as an **encrypted secret** (not a plain text variable). Paste the Groq key. Add a second encrypted secret named `WRITHEON_GATEWAY_TOKEN`; create a long, unique random token and keep it private. This is a personal access token for your Worker, separate from the Groq key.
5. Add or edit `ALLOWED_ORIGINS` as a plain-text variable containing the exact Writheon site origin only. Example: `https://yourname.github.io`. Do not add a trailing slash or a page path. If using a different host, use that exact origin.
6. Save and redeploy if the dashboard asks.
7. Copy the Worker URL, e.g. `https://writheon-groq-gateway.your-account.workers.dev`.

### CLI route (optional)

Requires Node.js/npm and Wrangler. In a terminal, enter the gateway folder, then run:

```bash
npm install -g wrangler
wrangler login
# First edit wrangler.toml and set ALLOWED_ORIGINS to your exact HTTPS site origin.
wrangler deploy
wrangler secret put GROQ_API_KEY
wrangler secret put WRITHEON_GATEWAY_TOKEN
```

Paste the Groq key and then your unique personal gateway token when prompted. The `ALLOWED_ORIGINS` value is a normal Worker variable in `wrangler.toml`; do not put either secret in that file. If you change `wrangler.toml` later, run `wrangler deploy` again.

## D. Connect Writheon to the Worker

1. Open the hosted Writheon site.
2. Open Settings & AI connection.
3. Select **Secure gateway (recommended)**.
4. Paste the Worker URL into Gateway URL (no trailing slash).
5. Leave the Groq API key field empty.
6. Enter the same personal gateway token you set as `WRITHEON_GATEWAY_TOKEN`.
7. Keep or select a model ID that appears in your Groq account's model catalogue.
8. Press Save connection method, then Test AI connection.
9. The diagnostics must report successful gateway/provider authentication and successful chat generation. If either fails, do not treat the integration as connected.

## E. Security and free-tier boundaries

- The Worker secret protects the Groq key from being stored in Writheon local storage. The separate `WRITHEON_GATEWAY_TOKEN` is a basic personal-use access gate. It is stored in this browser, so anyone with access to your browser or deployed site can potentially extract it. Do not distribute this personal gateway as a public multi-user service. For a public multi-user product, implement real user authentication, per-user quotas and abuse controls before launch. CORS origin checks alone are not authentication.
- This Worker has no user login, per-user rate limiting, billing controls, or project database. It is a personal-use gateway starter, not a production multi-tenant service.
- Cloudflare free limits and Groq model limits can change. Groq usage is subject to model/account RPM, TPM and daily caps. A Worker does not bypass Groq's limits.
- The gateway intentionally supports non-streaming chat completions and model listing only.
- Do not put the Groq key in the HTML, JavaScript, `wrangler.toml`, a public repository, or a project backup.
- Writheon project data remains local in the browser. Clearing browser data can remove projects; export backups regularly.

## F. Email and local-printer handover

This release does not send email automatically and does not claim a printer integration. Use Export & Publish to download the currently supported files, then attach them manually in your email app. The existing `Share manuscript` action may open a device share/email workflow, but the user must inspect the message and add attachments.

EmailJS currently lists 200 monthly requests on its free plan, but its free tier does not include dynamic attachments; attachment quotas begin on paid tiers. It is therefore not represented here as a free way to send complete print packages. See https://www.emailjs.com/pricing/ and https://www.emailjs.com/docs/user-guide/file-attachments/.

## G. KDP and printer status

The project can record a target format, but this release still does not produce independently validated KDP paperback/hardcover interior PDFs, EPUB files, or complete full-wrap cover PDFs. Do not upload the current preview PNG or browser print output as if it were a verified print package. A future production release must implement and test each platform-specific export profile before claiming readiness.

For current KDP requirements, consult https://kdp.amazon.com/en_US/help/topic/G200645690 and the current KDP cover calculator/template tools. Platform specifications change and must be rechecked at export time.

## H. Troubleshooting

- **403 Origin not allowed:** Check `ALLOWED_ORIGINS` exactly matches the hosted Writheon origin, including `https://` and excluding any path/trailing slash.
- **503 secret missing:** Add encrypted Worker secrets named exactly `GROQ_API_KEY` and `WRITHEON_GATEWAY_TOKEN`.
- **404 unknown route:** Confirm the Worker source was copied completely and the saved Writheon URL is the Worker base URL, not `/api/groq/...`.
- **429 rate limit:** Wait for the Groq retry window/quota reset. Do not repeatedly hammer the provider.
- **Model not found:** Select a model currently available to your account.
- **CORS/network error:** Confirm Writheon is HTTPS-hosted and its exact origin is allowlisted. Local `file://` use is not a valid secure-origin deployment for this gateway.
- **Gateway passes but generation fails:** Inspect the returned provider message, model ID and current Groq account limits.

## I. Release test record

After setup, record these results in your own deployment notes:

- [ ] Writheon site loads over HTTPS.
- [ ] Worker is deployed and its URL opens.
- [ ] `GROQ_API_KEY` is an encrypted secret.
- [ ] `ALLOWED_ORIGINS` is the exact site origin.
- [ ] Writheon saves secure gateway mode and URL.
- [ ] Authentication/model-list test passes.
- [ ] Chat completion test passes.
- [ ] A small plan-generation test passes.
- [ ] A chapter-generation test passes and saves the result.
- [ ] A provider failure is reported without deleting saved work.

Only checks actually completed on the deployed account/device should be marked passed.

## Publishing destination profile in Writheon
Select the intended publishing destination and output format at the beginning of Prompt-to-Publishing. The project stores the selected destination, format, trim, paper/colour, bleed and binding. If you selected Independent / Local Printing, enter the printer name, contact email and actual printer specifications in Export & Publish. In 1.4.0 these are saved project instructions only; they do not yet trigger a verified KDP/local-printer layout or cover recalculation.
