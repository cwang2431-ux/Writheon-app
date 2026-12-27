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
