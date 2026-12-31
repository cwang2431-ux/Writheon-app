## Current development status — 31 December 2026

Latest verified code/test head: `e313c413110d1266764b5a79dc8c787442590bae53abb354ac21ddb4fe031c4a`. Push workflow [53016137721](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53016137721) and pull-request workflow [53016144225](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53016144225) both passed all 17 main workflow stages. The unit/architecture/export/gateway suite passed 192 tests (0 failures), including new semantic-heading keep-with-next pagination coverage; the local SQLite Durable Object lifecycle test passed; official EPUBCheck 5.4.0, independent PDF inspection, five mobile Chromium smoke tests, clean PWA packaging and artifact upload all passed. The public Pages job was skipped. The verified package contains 26 files (393,613 bytes), with SHA-256 `0356a88c4a0bedff181578ffa2b273062af972b9dd198894d2c822018674d8c0`; the exact approved master logo remains intact at SHA-256 `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`. This is a CI verification artifact, not the final PWA handoff.

The latest correction prevents a short paragraph remainder from being split into a one-line orphan at a page boundary; its regression test passed in the verified run. PR #3 remains draft/open/unmerged, production `main` remains unchanged, and no public Pages deployment or merge was performed. Outstanding release gates include traceable acceptance of the owner-confirmed Canva integration, live Groq/Worker account testing, physical Samsung Android acceptance, production-grade print interiors and publisher-specific covers, and publisher/retailer acceptance. Writheon is not yet approved for production release. Older sections below are historical snapshots and may describe earlier implementation states; use the latest verification sections and the feature/release records for current status.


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


## Latest automated verification — 2026-12-31 (gateway fix)

Exact tested head: `b8e5d481925d1594f9c74dec7492e5ef29ad87ebe3c7257cff24d23751eeb20b`.

- Push workflow run [52889521524](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52889521524) and pull-request workflow run [52889526674](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52889526674) both completed successfully.
- Node unit/architecture/export/gateway suite: 186 passed, 0 failed.
- Local SQLite Durable Object lifecycle: 1 passed.
- Official EPUBCheck 5.4.0 fixture validation passed.
- Independent qpdf/Poppler PDF proof checks passed.
- Chromium mobile-browser smoke tests: 5 passed, 0 failed (simulated browser testing, not physical Android acceptance).
- Clean PWA package build passed; all 13 referenced package assets were verified.
- Isolated preview deployment completed in the push workflow. This does not merge or deploy production and does not change `main`.
- Push-run CI artifact ID: `18299170398`, ZIP 202,806 bytes. PR-run artifact ID: `18298836158`, ZIP 202,806 bytes. These are CI verification archives, not the final approved installable PWA.

The AI gateway URL handler now removes all trailing slash characters when saving a Worker URL and when constructing the gateway route. Regression tests cover repeated trailing slashes, a single trailing slash, and direct-provider routing. This verifies URL construction, not a live deployed Worker or live Groq account.

The exact approved 500 × 500 PNG emblem is committed at `assets/writheon-logo-master.png` and retained byte-identically (SHA-256 `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`). Proportional 192 px, 512 px and maskable 512 px derivatives are included and referenced by the manifest; physical Android visual acceptance remains outstanding.

Writheon remains **NOT APPROVED for production release**. Outstanding blockers include the exact approved emblem and verified PWA icons; live Worker/Groq validation; physical Samsung Android installation/offline/voice/microphone acceptance; production interior typesetting and embedded fonts; complete publisher-template-based paperback, hardcover and IngramSpark wraps; independent print preflight and required colour/bleed/barcode checks; full semantic/factual/originality/legal/science/math/accessibility QAC; current publisher standards and live retailer/print-shop acceptance. Canva remains an owner-confirmed existing integration and must be preserved; its tracked-code entry point and end-to-end acceptance path still need traceability. PR #3 remains draft/open/unmerged and `main` remains unchanged.


## Latest documentation verification — 2026-12-31

The README and release-status documentation update at commit `589e1f8d3daaf6828d67dcb94c735707ed0252de89f1b1071b7a8fc509ae2975` passed GitHub Actions push workflow run [52891842607](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52891842607). This was a documentation-only verification; it does not change the code-test counts or clear the production blockers listed above. Pull request #3 remains open and draft, and `main` remains unchanged.


## KDP paperback layout profile — 2026-12-31

The print proof engine now has a versioned, source-linked KDP paperback no-bleed layout profile. The publishing screen exposes separate white-paper and cream-paper proof actions. Supported scope is black ink, 5 × 8 in or 6 × 9 in trim, left-to-right and no interior bleed. It applies KDP's page-count-dependent gutter thresholds after pagination, 0.25 in outside margin, 0.7 in top/bottom margin, and even-page padding. Unsupported settings are rejected. Automated tests cover every gutter threshold and the minimum/maximum profile limits.

This is not a production-ready interior. It remains text-only, uses unembedded Helvetica base fonts, and lacks image/table/footnote/bleed composition, full PDF preflight and KDP Previewer acceptance. See `PRINT_PDF_PRODUCTION_SPEC.md` and `USER_GUIDE.md` for exact boundaries. Official source: https://kdp.amazon.com/en_US/help/topic/G201857950.

