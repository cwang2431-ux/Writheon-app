# Writheon 1.5.0 Changelog

## Added
- System & Progress workflow screen, stage validation, global Continue action and local workflow event records.
- Offline publishing-profile save action, separate from AI generation.
- Character Bible and Narrative Architecture screen for manual character profiles and POV/tense controls; saved data is included in writing prompts.
- Built-in Offline FAQ page and updated offline User Guide answers.
- Source-linked starter standards for KDP Kindle ebook, paperback and hardcover, selected IngramSpark print requirements and selected Lulu print requirements.
- Local Sheriff consistency audit alongside the existing QAC structural baseline.
- Manual Design Studio canvas with image import, portrait/landscape/square/custom dimensions, image fitting, cover text and approximate effective PPI estimate.
- Offline app-shell caching for the new orchestration module.
- Header emblem aligned to the left of the Writheon wordmark.

## Changed
- Workflow order now places front/back matter, editing, interior formatting and pagination before cover design.
- Final publishing approval remains blocked until full platform-specific QAC is implemented and certified.
- Existing 1.4.0 documentation and setup guide are preserved with explicit historical filenames.

## Known limitations
See `FEATURE_STATUS.txt`, `ARCHITECTURE_1.5.0.md`, `USER_GUIDE.md` and `FAQ_1.5.0.md`. This is an architecture foundation, not completion of the full target product.


## Phone installation and brand correction
- Replaced the prior provisional emblem with the approved integrated W/open-book identity in deep blue and champagne gold.
- Added a scalable square Writheon app icon and a horizontal logo lockup with the gold “Write • Create • Publish” tagline.
- Updated the PWA manifest, favicon, dashboard emblem and service-worker shell cache to use the final artwork.
- Enabled the home-screen installation path; real Android Chrome installation still requires hosted HTTPS delivery and device acceptance testing.

- Bumped the offline shell cache to 1.5.2 so already-installed phones refresh the full-bleed maskable app icon on the next service-worker update.

- Corrected fiction/nonfiction classification in outline planning, front/back matter recommendations and workflow stages; added regression coverage for both book types.
- Corrected nested workflow-stage access during new project creation and manual stage confirmation.


## Corrective fixes — 2026-12-27
- Added revision-linked completion fingerprints for the current workflow stages; changes to relevant saved inputs return completed stages to Needs review.
- Bound qualitative editing, front/back matter and pagination confirmations to the content reviewed. Legacy completion flags without evidence are migrated once to Needs review, with project content preserved and a one-time user notice.
- Fixed stage-completion audit logging to write to the project core instead of the project root.
- Fixed home-screen JSON backup import so both input-element and event-based callers work; read failures are reported and the file input resets so the same backup can be selected again.
- Removed hardcoded author defaults from new and prompt-created projects; existing author fields are unchanged.
- Removed the duplicate AutoPilot chapter-progress report.
- Added workflow-integrity and service-worker regression suites, plus UI-driven project creation and backup export/restore coverage.

- Added a clean PWA packager and one-layer GitHub Actions artifact. The package includes only runtime assets and essential guides, validates manifest/service-worker references, excludes tests and temporary branding assets, and includes Android installation instructions.
- Added Vercel preview configuration that keeps `main` as the production branch and publishes only the clean PWA folder; no deployment occurs until the Vercel connection is authorized.

- Added a static UI wiring regression test covering all 140 authored button elements; every button must have an inline action handler or be explicitly disabled. This is structural coverage, not proof that every action has passed end-to-end device testing.

- Added validated local storage loading and recovery. Corrupt raw project data is preserved separately and must be downloaded before the app overwrites the main database; storage-unavailable states are surfaced to the user.
- Backup imports now validate project and chapter structure, enforce a 25 MB size limit, preserve existing local AI/gateway settings where absent, and restore the previous in-memory workspace if persistence fails.
- Added a phone-sized browser recovery test and unit tests for valid, empty, corrupt, inaccessible and legacy project storage, including numeric legacy IDs.
- Saved prompt-template controls now handle browser storage exceptions without crashing.

- Added editable DOCX and reflowable EPUB 3 manuscript exports with pre-download structural and CRC integrity verification. The export engine is included in the clean PWA package and offline app-shell cache. These are manuscript exports, not certified print interiors.


## DOCX/EPUB manuscript export and verification — 2026-12-28
- Added editable DOCX and reflowable EPUB 3 manuscript exports using the dependency-free export engine. The app verifies package structure and CRC integrity before download; the engine is included in the offline shell and clean PWA package.
- Fixed the async export-handler declaration and aligned browser smoke tests with the current service-worker cache. Browser tests now exercise actual DOCX and EPUB downloads, project backup/restore and storage recovery.
- GitHub Actions run 1514 passed 61/61 automated tests, official EPUBCheck 5.4.0 fixture validation, and clean PWA packaging.
- Verified artifact 18020743804 (212,018 bytes), SHA-256 `82782e0db5370f71b86baac7d5da8ebee035754e03982a1b947c09ab674ea69b`; ZIP integrity passed. This artifact has not been deployed.
- These are editable/reflowable manuscript exports, not certified print interiors or publisher-ready typesetting.

## Persistent background chapter tasks — 2026-12-28
- Ported the SQLite-backed Cloudflare Durable Object task executor and its Worker API to the controlled 1.5.0 branch.
- Connected the Writer's chapter-generation flow to submit, poll, recover and cancel queued tasks in personal Worker mode. Direct-provider mode retains foreground execution.
- Added idempotent submission recovery, bounded 429 retries, lease-based interruption detection and an outcome-unknown state to avoid unsafe automatic duplicate submissions.
- Added chapter revision protection: a late task result cannot overwrite newer user writing; it is preserved for review.
- Added Web Push cryptography and delivery support in the Worker, plus frontend local notification history, browser permission controls, device subscription registration/removal and service-worker push/click handling.
- Added unit, browser recovery, Web Push cryptography and local SQLite Durable Object restart tests. Added Wrangler dry-run validation to CI.
- Backend deployment is separate and manual. No live Cloudflare Worker or real Groq execution is claimed; the queue remains single-owner personal-use only.


## Web Push notification integration — 2026-12-28
- Added local notification history with event deduplication, bounded content and permission-aware browser notifications.
- Added Settings controls for browser permission, Web Push device registration/removal, delivery status and notification history.
- Added VAPID public-key retrieval, push subscription registration/status/removal and a local VAPID key-pair generator that writes no key files.
- Added service-worker push display and notification-click navigation constrained to the installed PWA scope.
- Added optional VAPID secret handling to the Worker deployment workflow. If all three VAPID secrets are omitted, background tasks remain available but Web Push is disabled; partial VAPID configuration is rejected.
- Live closed-app push delivery and physical Android acceptance remain unverified; VAPID secrets and a deployed Worker are required.
