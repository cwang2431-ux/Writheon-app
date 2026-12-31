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

Latest full automated workflow: GitHub Actions run `52843764655`, commit `991bb96347592ddadd409641d68c41a110c2c0a6b8781fe1e3088a0955bd7229`. The unit/architecture/export/gateway suite passed 177 tests with zero failures. The workflow also passed the SQLite Durable Object lifecycle, official EPUBCheck 5.4.0 fixture, independent PDF proof inspection, five mobile Chromium smoke tests, PWA packaging and isolated GitHub Pages preview deployment. The CI archive is not a final release. These are controlled automated checks; they do not replace physical Android acceptance or live provider/publisher testing.

Writheon is not release-ready. Outstanding work includes integration of the exact approved logo and verified PWA icons; production-grade interior typesetting and embedded fonts; complete publisher-template-based paperback, hardcover and IngramSpark wraps; barcode/CMYK/PDF-X and independent print preflight; full semantic/factual/originality/legal/science/math/accessibility WQAC; complete current publisher standards; complete professional cover/design capabilities; live AI backend deployment and real-provider acceptance; real Android install/offline/voice/microphone acceptance; and live retailer/print-shop acceptance. The isolated preview and CI archive are not final deliverables.

See `FEATURE_STATUS_1.5.0.txt`, `RELEASE_TEST_REPORT_1.5.0.txt`, `ARCHITECTURE_1.5.0.md`, `USER_GUIDE.md`, `THIRD_PARTY_SETUP.md` and `PRINT_PDF_PRODUCTION_SPEC.md` for detailed status, instructions and acceptance criteria.


## Latest automated verification — 2026-12-31

Exact tested head: `08d5cc069d1d3d8fe287fe86bf6e28f27a3ec576b2736768f31200547208aae3`.

- Push workflow run [52878680948](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52878680948) and pull-request workflow run [52878685316](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52878685316) passed.
- 180 Node unit/architecture/export/gateway tests passed; 0 failed.
- Local SQLite Durable Object lifecycle test: 1 passed.
- Official EPUBCheck 5.4.0 fixture validation passed.
- Independent qpdf and Poppler PDF proof checks passed.
- Chromium mobile-browser smoke tests: 5 passed; 0 failed.
- Clean PWA package build and asset verification passed (13 referenced assets).
- Push run's isolated GitHub Pages preview deployment succeeded. This does not merge the branch or change `main`.
- CI artifact ID: `18294605411`; 201,932-byte ZIP; SHA-256 `6175dcb52387978962073cdca9e3c388d2fc1fd89d1fb9032d071d17048576eb`; 22 files; 687,362 bytes uncompressed.

The exact CI archive was downloaded and inspected. It contains no emblem/icon files, the manifest intentionally has `icons: []`, and the install prompt remains disabled. The Android installation guide, User Guide and deployment guide now explicitly state that this build is for hosted preview/testing and is not ready for home-screen installation. This artifact is a verification package, not the final installable PWA and not physical Android acceptance.

Writheon is still not release-ready. Remaining blockers include integration of the exact approved emblem and verified PWA icons; physical Android acceptance; live Worker/Groq validation; OpenAI provider integration; production interior typesetting and embedded fonts; complete publisher-template-based paperback, hardcover and IngramSpark wraps; barcode/CMYK/PDF-X and independent print preflight; complete current publisher standards; full semantic/factual/originality/legal/science/math/accessibility QAC; and live retailer/print-shop acceptance. Canva remains owner-confirmed as an existing integration to preserve; its tracked-code entry point and end-to-end acceptance path still need traceability. PR #3 remains draft/open/unmerged and `main` remains unchanged. Production readiness: **NOT APPROVED**.
