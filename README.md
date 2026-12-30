# Writheon — Write, Create, Publish

Writheon is an offline-first writing and publishing workspace. This repository contains the browser application, its local project engine, the owner-approved Writheon emblem displayed in the application header and PWA manifest, a Progressive Web App (PWA) manifest and service worker, a Groq gateway starter, a dependency-free DOCX/EPUB manuscript export engine, documentation and automated tests.

## Run the app

1. Host the complete release folder on an HTTPS static host. Do not open only `index.html` as a local file: service workers and phone installation require an HTTPS origin (localhost is allowed for development).
2. Open the hosted address in Android Chrome while online.
3. Wait for the app shell to load and the service worker to install.
4. Once the verified release package is hosted, install Writheon from Chrome's Install app prompt or ⋮ > Add to Home screen. The PWA manifest now uses Karl's exact approved emblem artwork.
5. Open Writheon from the home-screen icon.
6. When a new service-worker version is installed, Writheon shows an **Update ready** notice. Select **Refresh app** to load the new version. Normal updates do not require uninstalling the PWA.

Updates are checked when the hosted app is opened or revisited online. An update cannot be downloaded while the device is offline, and the user may need to reopen the app to receive it. The CI release artifact contains the deployable PWA files directly at its archive root; it is not a repository ZIP wrapped inside another ZIP. Extract the artifact once and upload the extracted folder contents to an HTTPS static host. For a Vercel preview, use `DEPLOYMENT.md`; `vercel.json` publishes only the clean PWA folder and keeps `main` as the production branch.

The development header and PWA manifest reference Karl's exact approved 500 × 500 emblem artwork. A strict independent PNG check found the currently committed repository blob is corrupted (IDAT CRC mismatch and truncated ending). A CI integrity gate now blocks release until the exact pixel-identical source is transferred and verified. Do not distribute the current package as a finished release.

## Data preservation

Projects are stored in the browser on the device where they were created. They do not automatically sync to another phone or computer. Export project backups regularly and keep a copy outside the browser. Backup imports validate project IDs and chapter data, ask before replacing existing projects, write the candidate backup before switching the active database, and preserve the AI key and personal gateway settings already stored on the device rather than importing credentials from a backup. If Writheon detects unreadable local project data, it preserves the original raw data for download and pauses writes if it cannot create a recovery copy. The 1.5.0 upgrade preserves the legacy local project key `writheon_foundation_v01`; still export a backup before changing versions or browsers.

## AI connection

AI generation requires internet access and a separately configured provider. Groq is the current provider foundation. The Cloudflare Worker in `cloudflare-groq-gateway/` is a personal-use gateway starter, not a complete multi-user backend. Follow `THIRD_PARTY_SETUP.md`. Never commit API keys or gateway secrets to this public repository. ChatGPT subscriptions do not include OpenAI API credits; an OpenAI API connection is not implemented in this build.

## Manuscript export formats

The completion branch adds editable DOCX and reflowable EPUB 3 manuscript exports. Both include the saved title, author, front/back matter, chapter text and source list. These are manuscript interchange files: they are not publisher-certified print interiors, do not embed licensed fonts or image assets, and do not replace platform-specific preflight. The browser Print / Save as PDF action is a manual print workflow, not a certified print-PDF production engine.

## What this build does not certify

This is the Writheon 1.6.0 completion candidate, built on the existing 1.5.0 application foundation. It is not completion of the full Writheon blueprint. The current QAC is a deterministic structural baseline (including draft-placeholder and source-record checks), not full semantic/factual/originality/legal/scientific validation. The cached publisher rules are incomplete. The manual cover canvas exports a front-cover PNG and a separate formula-based 300-PPI paperback full-wrap PDF draft for KDP/Lulu only. That draft is not printer-certified and does not use the exact printer-generated template. Certified print preflight, barcode generation, CMYK/PDF-X validation, hardcover/Ingram wrap support, production-grade typesetting and publisher acceptance remain unfinished. The approved emblem is referenced by the development build, but the committed PNG blob currently fails the strict integrity gate. The complete layered Design Studio, complete automated/hybrid department handoffs, OpenAI provider support, live deployment, real-provider acceptance of the background task executor, Android OS notifications, cross-device sync and real-device/publisher acceptance tests remain unfinished.

See `ARCHITECTURE_1.5.0.md`, `FEATURE_STATUS.txt`, `USER_GUIDE.md`, `THIRD_PARTY_SETUP.md`, `RELEASE_TEST_REPORT.txt` and `PRINT_PDF_PRODUCTION_SPEC.md` before relying on production outputs. The print PDF specification is a production acceptance plan. A limited text-only proof engine is implemented, but production typesetting, embedded fonts, image placement and independent PDF preflight are not implemented.

## Development checks

The GitHub Actions workflow runs the unit/architecture/export/gateway/task-queue, backup-validation, storage-recovery, deployment-config and PWA-package test suites on both push and pull-request runs, validates a generated EPUB fixture with the official W3C/DAISY EPUBCheck 5.4.0 command-line tool, independently inspects a generated semantic PDF proof with qpdf and Poppler (page count, page dimensions and expected extracted text), validates the Cloudflare Worker and Durable Object configuration with a Wrangler dry-run (no deployment), and runs a 390×844 Chromium mobile-browser smoke test. The latest verified run reports no EPUBCheck errors or warnings. The browser test checks application boot, brand assets, dashboard navigation, manifest loading, offline app-shell reload and selected local workflow persistence. This emulates a phone-sized browser; it does not replace acceptance testing on a physical Android device. See RELEASE_TEST_REPORT.txt for the exact verified commit, run IDs and artifact checksum.
