# Deploying the Writheon PWA to Vercel

Writheon is a static Progressive Web App. The repository includes `vercel.json`, which tells Vercel to run the clean PWA packager and publish only `dist/Writheon-PWA`. The repository's tests and development files are not published.

## Safe preview deployment

1. Connect the Vercel account to the GitHub repository `cwang2431-ux/Writheon-app`.
2. Import the repository into Vercel.
3. Keep the Production Branch set to `main`. Do not change it to the development branch.
4. Vercel reads `vercel.json`, runs `bash scripts/package-pwa.sh`, and publishes `dist/Writheon-PWA`.
5. Create a Preview Deployment from `writheon-complete-build`.
6. Open the preview URL over HTTPS on Android Chrome. Confirm the approved Writheon logo appears, the service worker controls the page, and the manifest icons load. Use the Install Writheon banner when Chrome offers it, or open Chrome's ⋮ menu and choose Install app or Add to Home screen.
7. Test project creation, backup export/import, offline reload, voice/microphone behavior, and portrait/landscape layouts on the physical target phone. Automated browser checks are not a substitute for Samsung-device acceptance. A preview deployment is not production approval.

## Release protection

The development branch and PR #3 are intentionally separate from `main`. Do not merge PR #3 or change the Vercel Production Branch until Karl explicitly approves the release. A preview deployment is not production approval.

## AI backend is separate

This deploys only the PWA. It does not deploy the Cloudflare Worker, configure a Groq API key, or provide user authentication. Do not add provider secrets to Vercel frontend environment variables or browser code. The personal Worker gateway has its own deployment and security requirements in `THIRD_PARTY_SETUP.md`.


## GitHub Pages deployment — manual confirmation only

The repository's GitHub Actions Pages job publishes to the normal public address `https://cwang2431-ux.github.io/Writheon-app/`; it is not an isolated preview host. A previous development-branch push published an older preview build to this public URL. Production `main` was not merged or modified.

Ordinary pushes and pull-request runs now skip the Pages job. Publishing requires a manual `workflow_dispatch` on `writheon-complete-build` and the explicit checkbox/input `confirm_public_pages_publish=true`. Leave it false unless Karl has approved that exact public deployment. A deployment replaces the currently published site.

The latest tested PWA artifact is not currently published. The public URL remains on the earlier development build until Karl decides whether it should be restored to the previous `main` version or updated to a later approved build. Do not dispatch a Pages deployment as part of routine tests.
