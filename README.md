# Writheon — Write, Create, Publish

Writheon is an offline-first writing and publishing workspace. This repository contains the browser application, its local project engine, the Writheon integrated W/open-book identity, a Progressive Web App (PWA) manifest and service worker, a Groq gateway starter, documentation and automated tests.

## Run the app

1. Host the complete release folder on an HTTPS static host. Do not open only `index.html` as a local file: service workers and phone installation require an HTTPS origin (localhost is allowed for development).
2. Open the hosted address in Android Chrome while online.
3. Wait for the app shell to load and the service worker to install.
4. Use the in-app **Install Writheon** control if Chrome presents the install prompt. Otherwise use Chrome's ⋮ menu and choose **Install app** or **Add to Home screen**.
5. Open Writheon from the home-screen icon.
6. When a new service-worker version is installed, Writheon shows an **Update ready** notice. Select **Refresh app** to load the new version. Normal updates do not require uninstalling the PWA.

Updates are checked when the hosted app is opened or revisited online. An update cannot be downloaded while the device is offline, and the user may need to reopen the app to receive it.

The final visual identity is the integrated W/open-book emblem: deep royal-blue book pages, a champagne-gold W, the Writheon wordmark and the gold **Write • Create • Publish** tagline. The same mark is used in the app icon and application interface. The PWA manifest includes 192px and 512px PNG install icons, a dedicated maskable 512px icon, and a scalable SVG fallback.

## Data preservation

Projects are stored in the browser on the device where they were created. They do not automatically sync to another phone or computer. Export project backups regularly and keep a copy outside the browser. The 1.5.0 upgrade preserves the legacy local project key `writheon_foundation_v01`; still export a backup before changing versions or browsers.

## AI connection

AI generation requires internet access and a separately configured provider. Groq is the current provider foundation. The Cloudflare Worker in `cloudflare-groq-gateway/` is a personal-use gateway starter, not a complete multi-user backend. Follow `THIRD_PARTY_SETUP.md` and the historical 1.4.0 setup guide. Never commit API keys or gateway secrets to this public repository. ChatGPT subscriptions do not include OpenAI API credits; an OpenAI API connection is not implemented in this build.

## Persistent background chapter tasks

The Writer can submit chapter-generation requests to a SQLite-backed Cloudflare Durable Object queue when the personal Worker is deployed and connected. Queued work can continue after the browser closes; reopening the Writer checks task status and safely recovers completed output. Idempotency prevents duplicate submissions, and changed chapters are protected from late-result overwrites. Only queued tasks can be cancelled.

This backend is implemented and covered by automated tests, including a local Wrangler Durable Object restart/persistence test. It has **not** been deployed to a live Cloudflare account or tested with a real Groq account. Deployment is separate from the website and requires private Cloudflare credentials. The manual workflow file is on the development branch; GitHub's Actions UI will not expose it until it is promoted to the default branch with approval. Do not merge it into the production branch just to enable deployment. The gateway is single-owner personal-use only; the browser-held token is extractable and is not multi-user authentication. Task prompts/results are stored in Cloudflare Durable Object storage for recovery. The Settings page now includes local notification history and device Web Push registration. Closed-app push requires a live Worker with all three VAPID secrets and a registered device; this path has not yet been tested against a live Cloudflare account or physical Android device. Project files still do not sync between devices. See `THIRD_PARTY_SETUP.md` for deployment and privacy details.

## KDP paperback cover estimate

Cover Studio includes a KDP paperback spine and full-wrap dimension estimate for black ink on white, cream and groundwood paper, plus standard color (72-page minimum) and premium color paper. It accounts for the final formatted page count (including front and back matter), KDP even-page rounding and 0.125-inch bleed. It saves the selected paper and page-count settings with the project. This is a calculation aid only: it does not create the single full-wrap PDF, download or reproduce the official template, validate every trim/ink page-count limit, or certify barcode, image-resolution, safe-zone or print acceptance. Always use the current [official KDP cover calculator and template](https://kdp.amazon.com/en_US/cover-templates/) for final production. Hardcover and non-KDP cover calculations are not included.

## Manuscript proof typography

The Full Manuscript Editor now defaults to Georgia 12.5 pt with 16.5 pt leading. Typography controls use physical point values and save with the project. The browser print / Save as PDF action remains a proofing route only; it is not a certified, publisher-ready interior PDF or a substitute for publisher preview and preflight.

## What this build does not certify

This is an incremental 1.5.0 application foundation with a phone-installable PWA shell, not completion of the full Writheon blueprint. The current QAC is a structural baseline, not full semantic/factual/originality/legal/scientific validation. The cached publisher rules are incomplete. The manual cover canvas exports a front-cover PNG, not a print-wrap PDF. Writheon now exports editable DOCX and reflowable EPUB 3 manuscript files with pre-download package-integrity checks; these are not certified print interiors or publisher-ready typesetting. Full interior PDF/typesetting, full publisher preflight, complete layered Design Studio, complete automated/hybrid department handoffs, OpenAI provider support, live deployed background tasks, cross-device project sync and real-device/publisher acceptance tests remain unfinished.

See `ARCHITECTURE_1.5.0.md`, `FEATURE_STATUS.txt`, `USER_GUIDE.md`, `THIRD_PARTY_SETUP.md` and `RELEASE_TEST_REPORT.txt` before relying on production outputs.

## Development checks

The latest verified GitHub Actions workflow installs Chromium and runs 112 automated tests, including a 390×844 mobile-viewport browser smoke test, Dashboard/workflow navigation, Character Profiles editing, Prompt-to-Publish approval gates and manuscript preflight checks (run 1825, commit dea908f). Run 1625 (commit 10e17b3) also passed Wrangler 4.177.0 Worker/SQLite Durable Object validation, a local Durable Object restart/persistence test, protection of saved and unsaved chapter edits during background recovery, Web Push registration/removal browser coverage, scoped service-worker notification handling, VAPID key generation checks, official EPUBCheck 5.4.0 fixture validation (zero errors/warnings), and clean PWA packaging. The browser suite covers application boot, User Guide opening/dismissal, project persistence, manuscript edit persistence after navigation and reopening, DOCX/EPUB/JSON downloads, backup restore, offline-shell reopening, storage recovery, and background-task recovery after closing and reopening the Writer. This emulates a phone-sized browser; it does not replace physical Android acceptance.


## Manuscript preflight

The Quality checks screen extends the structural WQAC baseline with deterministic checks for unfinished TODO/TBD/TK/FIXME markers, bracketed drafting instructions, Lorem ipsum sample text, duplicate chapter titles, incomplete publishing profiles and source records, missing book type, short-chapter review reminders, and print-profile review reminders. Findings are local and are recorded with the project. Informational checks are review prompts, not automatic failures.

This is not a factual or legal review, plagiarism scan, originality certification, professional copyedit, image-DPI measurement, print-PDF preflight, or publisher acceptance guarantee. Verify claims, rights, references, final typography, trim/margins/gutter/bleed, fonts and images against the relevant source material and current official publisher templates.


## Latest verified development status

The `writheon-1.5.0-upload` working branch passed GitHub Actions run [1825](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52446412147): **112 tests passed, 0 failed**. The tested build includes the Dashboard landing workspace, the 11-step manual workflow, editable Character Profiles, Story Blueprint controls, conditional creative approval in Prompt-to-Publish, and manuscript scroll navigation. The downloadable PWA artifact was independently ZIP-tested (24 entries). This is a working-branch build, not a production deployment; `main` remains unchanged. The user's final gold circular W emblem/custom wordmark and Amazon-app reference screenshot are still pending upload, so the current branding and layout remain provisional against those references. See `RELEASE_TEST_REPORT_1.5.0.txt` for scope and limitations.
