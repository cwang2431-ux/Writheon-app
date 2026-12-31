# Deploying the Writheon PWA to Vercel

Writheon is a static Progressive Web App. The repository includes `vercel.json`, which tells Vercel to run the clean PWA packager and publish only `dist/Writheon-PWA`. The repository's tests and development files are not published.

## Safe preview deployment

1. Connect the Vercel account to the GitHub repository `cwang2431-ux/Writheon-app`.
2. Import the repository into Vercel.
3. Keep the Production Branch set to `main`. Do not change it to the development branch.
4. Vercel reads `vercel.json`, runs `bash scripts/package-pwa.sh`, and publishes `dist/Writheon-PWA`.
5. Create a Preview Deployment from `writheon-complete-build`.
6. Open the preview URL over HTTPS on Android Chrome. Confirm the app loads and the service worker controls the page. Do not expect or test home-screen installation in this build: the approved emblem is not yet embedded, the manifest has no icons, and the install prompt is intentionally disabled.
7. Test project creation, backup export/import, offline reload, and the portrait and landscape layouts before considering a release.

## Release protection

The development branch and PR #3 are intentionally separate from `main`. Do not merge PR #3 or change the Vercel Production Branch until Karl explicitly approves the release. A preview deployment is not production approval.

## AI backend is separate

This deploys only the PWA. It does not deploy the Cloudflare Worker, configure a Groq API key, or provide user authentication. Do not add provider secrets to Vercel frontend environment variables or browser code. The personal Worker gateway has its own deployment and security requirements in `THIRD_PARTY_SETUP.md`.
