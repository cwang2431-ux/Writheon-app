# Writheon — Write, Create, Publish

Writheon is an offline-first writing and publishing workspace. This repository contains the browser application, local project storage and recovery, book-planning and manuscript workflows, a partial layered Cover Design Studio, publishing-profile controls, a Groq gateway starter, DOCX/EPUB manuscript exports, documentation and automated tests.

## Run the app

1. Host the complete PWA folder on an HTTPS static host. Do not open only `index.html` as a local file: service workers and PWA installation require HTTPS (localhost is permitted for development).
2. Open the hosted address in Android Chrome while online.
3. Wait for the app shell to load and the service worker to install.
4. The current completion candidate is a hosted preview, not a final release. Its header uses the Writheon text wordmark only. The PWA manifest has no custom icons, and the direct install prompt is deliberately disabled until the exact owner-approved emblem is integrated and verified.
5. When the final icon is integrated and the release gate passes, Chrome can offer Install app or Add to Home screen.

The exact approved logo source has been recovered from the user's Library as `1000059173(1).png`. It is a valid 500 × 500 RGBA PNG and decodes successfully (SHA-256: `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`). It has not yet been committed into the runtime repository. Do not redraw, recolour, crop, distort or substitute the emblem.

When a new service-worker version is installed, Writheon shows an **Update ready** notice. Select **Refresh app** to load the new version. Normal updates do not require uninstalling the PWA. Updates are checked when the hosted app is opened or revisited online; an update cannot be downloaded while offline.

## Data preservation

Projects are stored in the browser on the device where they were created. They do not automatically sync to another phone or computer. Export project backups regularly and keep a copy outside the browser. Backup imports validate project IDs and chapter data, ask before replacing existing projects, write the candidate backup before switching the active database, and preserve AI credentials already stored on the device rather than importing credentials from a backup. If Writheon detects unreadable local project data, it preserves the original raw data for download and pauses unsafe writes. Export a backup before changing versions or browsers.

## AI connection

AI generation requires internet access and a separately configured provider. Groq is the current provider foundation. Settings support optional Groq model overrides for planning, chapter writing, editing, front/back matter and cover copy; blank overrides use the saved global default. Each task uses one model at a time. OpenAI provider integration is not implemented. The Cloudflare Worker in `cloudflare-groq-gateway/` is a personal-use gateway starter, not a complete multi-user backend. Its browser-held access token is extractable by the device owner; do not expose this single-user configuration as a public service. Follow `THIRD_PARTY_SETUP.md`. Never commit API keys or gateway secrets to this public repository. OpenAI API provider integration is not implemented in this build.

## Manuscript limits and quality checks

Prompt-to-Publishing enforces a hard 30,000-word ceiling across chapter text and saved book sections. Generation batches are limited to the remaining budget; an over-limit candidate is rejected without silently truncating saved text. WQAC includes deterministic checks for the combined 30,000-word ceiling, unresolved citation/source/verification placeholders, numbered citations without matching source-register entries, repeated long paragraphs across chapter/section boundaries, duplicate chapter titles, ISBN checksums and basic source-record/URL structure. Generation batches are clamped to the remaining budget, and over-limit AI output is rejected without replacing previously saved text. These checks do not prove that cited sources support claims and do not independently validate factual truth, originality, plagiarism, legal rights or specialist content.

## Manuscript export formats

The completion branch adds editable DOCX and reflowable EPUB 3 manuscript exports. They are manuscript interchange files, not publisher-certified print interiors. Package and style checks do not guarantee identical rendering in every editor/reader or acceptance by a retailer. The current limited PDF proof engine uses 12.5 pt body size and 16.5 pt line spacing but standard Helvetica base fonts rather than embedded Georgia; it omits images and complex composition and is explicitly proof-only. The separate formula-based 300-PPI paperback full-wrap PDF is a draft for supported KDP/Lulu paperback profiles; it is not printer-certified and does not use an exact printer-generated template.

## Current verification and remaining blockers

Latest verified workflow at this section's update: push run `52887238685` and pull-request run `52887245755`, both for commit `0670c441f5dde32685c11b089fff84780dfca58f8c069cfe843591548579f58b`. The Node unit/architecture/export/gateway suite passed 182 tests with zero failures; the local SQLite Durable Object lifecycle test passed 1 test; and the five Chromium mobile-browser smoke tests passed. Official EPUBCheck 5.4.0, independent qpdf/Poppler PDF proof inspection, clean PWA packaging and the isolated preview deployment also passed in the push run. These are automated checks, not physical Samsung acceptance, live provider acceptance or publisher certification.

Writheon is not release-ready. Outstanding work includes integration of the exact approved logo and verified PWA icons; production-grade interior typesetting and embedded fonts; complete publisher-template-based paperback, hardcover and IngramSpark wraps; barcode/CMYK/PDF-X and independent print preflight; full semantic/factual/originality/legal/science/math/accessibility WQAC; complete current publisher standards; complete professional cover/design capabilities; live AI backend deployment and real-provider acceptance; real Android install/offline/voice/microphone acceptance; and live retailer/print-shop acceptance. The isolated preview and CI archive are not final deliverables.

See `FEATURE_STATUS_1.5.0.txt`, `RELEASE_TEST_REPORT_1.5.0.txt`, `ARCHITECTURE_1.5.0.md`, `USER_GUIDE.md`, `THIRD_PARTY_SETUP.md` and `PRINT_PDF_PRODUCTION_SPEC.md` for detailed status, instructions and acceptance criteria.


## Latest automated verification — 2026-12-31

Exact tested head: `eae2f981a4ce23cef0c19e2a4af5e03f2a6ad18dcf156f2ad154dc3e15cfcf08`.

- Push workflow run [52888263584](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52888263584) and pull-request workflow run [52888269292](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52888269292) passed.
- 183 Node unit/architecture/export/gateway tests passed; 0 failed, including a new print-proof pagination regression test for isolated paragraph lines.
- Local SQLite Durable Object lifecycle test: 1 passed.
- Official EPUBCheck 5.4.0 fixture validation passed.
- Independent qpdf and Poppler PDF proof checks passed.
- Chromium mobile-browser smoke tests: 5 passed; 0 failed.
- Clean PWA package build and asset verification passed (13 referenced assets).
- Push run's isolated GitHub Pages preview deployment succeeded. This does not merge the branch or change `main`.
- CI release-folder artifact ID: `18297618593`; ZIP size 202,598 bytes. This is a test artifact, not the final installable PWA.

The print-proof engine now keeps paragraph continuations together more carefully at page boundaries and moves headings when fewer than two following text lines can fit. This remains a limited proof engine: Helvetica base fonts are not embedded, and this change does not make the PDF production-ready.

The package deliberately contains no approved emblem/icon assets, the manifest has `icons: []`, and the install prompt remains disabled. The Android installation guide, User Guide and deployment guide state that this build is for hosted preview/testing and is not ready for home-screen installation. Simulated Chromium testing is not physical Android acceptance.

Writheon is still not release-ready. Remaining blockers include integration of the exact approved emblem and verified PWA icons; physical Android acceptance; live Worker/Groq validation; OpenAI provider integration; production interior typesetting and embedded fonts; complete publisher-template-based paperback, hardcover and IngramSpark wraps; barcode/CMYK/PDF-X and independent print preflight; complete current publisher standards; full semantic/factual/originality/legal/science/math/accessibility QAC; and live retailer/print-shop acceptance. Canva is owner-confirmed as an existing integration and must be preserved; its exact tracked-code entry point and end-to-end acceptance path still need traceability before functionality can be certified. PR #3 remains draft/open/unmerged and `main` remains unchanged. Production readiness: **NOT APPROVED**.
