# Safe Writheon Preview Deployment

Writheon is a static Progressive Web App. The repository includes `vercel.json`, which runs the clean PWA packager and publishes only `dist/Writheon-PWA`. Test files, GitHub workflows and development-only assets are not published.

## Create a separate preview

1. Connect the Vercel account to the GitHub repository `cwang2431-ux/Writheon-app`.
2. Import the repository into Vercel.
3. Keep the Vercel **Production Branch** set to `main`. Do not change it to the Writheon development branch.
4. Vercel reads `vercel.json`, runs `bash scripts/package-pwa.sh`, and publishes `dist/Writheon-PWA`.
5. Create a **Preview Deployment** from `writheon-1.5.0-upload`.
6. Open the preview URL over HTTPS on Android Chrome.
7. Verify app boot, service-worker control, install prompt, project creation, backup export/import and offline reload before considering a release.

A Vercel preview deployment is separate from the production deployment when the Production Branch remains `main`. Do not deploy this development branch to the existing GitHub Pages root URL.

## Production protection

- Keep `main` as the production branch.
- Do not merge PRs, change production settings or promote the preview without Karl's explicit approval.
- A successful preview is not production approval.

## AI backend is separate

This deploys only the PWA. It does not deploy the Cloudflare Worker, configure a Groq API key, or provide user authentication. Never add provider secrets to frontend environment variables or browser code. Follow `THIRD_PARTY_SETUP.md` for the personal-use gateway setup and its limitations.


## Deploying the personal AI gateway (separate from the PWA)

The optional background chapter queue requires the Cloudflare Worker and SQLite Durable Object. The repository includes the manual GitHub Actions workflow **Deploy Writheon Personal Groq Gateway**. It deploys only the Worker backend; it does not publish the frontend or touch the existing GitHub Pages root site.

Configure these five required GitHub Actions repository secrets before using the workflow: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `GROQ_API_KEY`, `WRITHEON_GATEWAY_TOKEN` (a separate long random token), and `WRITHEON_ALLOWED_ORIGIN` (the exact HTTPS origin without a path). For optional closed-app Web Push, also add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`; generate them with `node scripts/generate-vapid-keys.mjs mailto:you@example.com` using a contact address you control. The VAPID private key must remain a secret and must never be committed or entered in Writheon Settings. Important: GitHub only exposes a `workflow_dispatch` workflow in the Actions UI when its definition is present on the default branch. This workflow is currently on the development branch; do not merge it to `main` without approval. Until then, use the Wrangler CLI procedure in `THIRD_PARTY_SETUP.md`.

Do not deploy the Worker until you are ready to provide the required account secrets. The backend is single-owner personal-use only and has not yet been live-tested. The website and backend deployment are independent.
