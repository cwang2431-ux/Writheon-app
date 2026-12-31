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


### Editing and Continuity department (completion branch)
- Added a registered local handler that produces revision-fingerprinted structural editing evidence and an eight-point human continuity checklist.
- Added a freshness gate and reset of prior editing attestation when manuscript or narrative content changes.
- Added report visibility in System & Progress and browser smoke coverage for handler execution and stale-attestation invalidation.
- No semantic editing, automatic rewriting or factual/originality certification is claimed.


### Manuscript revision propagation
- Added shared revision registration for chapter autosave/title edits, full-manuscript editor changes, AI writing, sequential AI editing and revision restores.
- Added targeted invalidation for front/back matter, title and author changes, and included book sections in the Editing report freshness fingerprint.


### Character Development and Narrative Architecture departments
- Added registered structural review handlers for Character Bible completeness and narrative POV/narrator/tense/knowledge controls.
- Added fresh-report fingerprint gates for the fiction Character stage and route tasks from character saves/deletions and narrative-plan saves.
- Added System & Progress report summaries and browser coverage for handler execution and stale evidence blocking.


### Book Sections department
- Added a registered structural review handler for recommended section coverage, saved-word counts, empty sections and unresolved author placeholders.
- Connected section saves and clears to department events and downstream dependency invalidation.
- Added current-report and explicit author-confirmation gates for front/back matter, with browser coverage for blocked placeholders and revoked confirmation after edits.


### Interior Design department
- Added a registered structural review handler for trim, binding, paper/ink and design-direction specifications.
- Added a manuscript-length estimate explicitly labelled as rough, plus a production checklist and report freshness fingerprint.
- Connected saved design specifications to dependency invalidation and added a fresh-report plus author-confirmation gate for Interior Design.


### Pagination and Proofing department
- Added a registered proofing-readiness handler gated by fresh Book Sections and Interior Design reports.
- Added chapter structure, empty text, duplicate title, placeholder and long-paragraph checks plus a manual proofing checklist.
- Added report freshness and explicit author-confirmation gates, with downstream invalidation from manuscript, section and interior specification changes.


### Cover Design department
- Added a registered Cover Design review handler for saved front-cover artwork, image type, composition dimensions, title/author text and current print-production evidence.
- Connected cover settings and manual composition saves to cover-stage dependency invalidation and explicit author confirmation.
- Added a rights/resolution/print-template checklist and browser coverage for the print evidence gate; the review explicitly does not certify a full-wrap cover.


### Cross-department QAC and Sheriff reconciliation
- Added a Production Readiness report that aggregates upstream department freshness, blocking findings, publishing-standard metadata and completed-stage evidence.
- Updated Quality Control and Sheriff to independently reconcile QAC and Production Readiness fingerprints.
- Kept full platform validation explicitly unavailable and publication clearance not approved until the remaining semantic, factual, legal, originality, technical and live publisher checks exist.


### User-started department batch runner
- Added a bounded sequential runner for queued deliveries with registered handlers, including progress, stop request, per-event filtering and outcome counts.
- Kept manual-workspace tasks queued and explicitly documented that the runner is in-session, not a persistent background service.


### Per-project Manual, Hybrid and Automatic execution modes
- Added a saved per-project execution mode with Manual as the default, Hybrid for user-started batch execution and Automatic for newly queued registered handlers while the app remains open.
- Kept manual-workspace tasks outside automatic execution and added startup recovery for persisted queued tasks and expired handler leases. Persistent background execution and OS notifications remain future work.

- Added automatic-mode startup recovery for persisted queued tasks and expired five-minute worker leases.


## Groq Whisper dictation — 31 December 2026

- Added a dedicated Writing Studio audio-recording path using browser MediaRecorder and Groq Whisper `whisper-large-v3-turbo`; the Worker also permits `whisper-large-v3`.
- Added authenticated multipart audio forwarding through the existing personal Cloudflare Worker. The provider key remains server-side in Worker mode. Uploads are validated and capped; recordings stop automatically after 60 seconds. Device speech recognition remains available as a fallback.
- Transcripts are inserted into the open chapter and saved. Authors must review names, punctuation and transcription accuracy.
- Added Worker and mobile-browser regression tests for authorization, upload validation, transcription forwarding, transcript insertion, persistence and microphone cleanup.
- Automated tests use a mocked Groq upstream. Live Groq deployment/account use and physical Android microphone acceptance remain pending; usage limits and charges may apply.


## PWA refresh and voice status accessibility — 31 December 2026
- Bumped the offline app-shell cache to `writheon-shell-1.6.67` so installed clients receive the updated Groq Whisper controls and scripts.
- Added a regression assertion for the cache-version change and included it in the main CI unit-test command.
- Marked Voice Studio dictation status as a polite live region for assistive technologies.
- Latest push and PR workflows passed all 22 stages; 215 unit/architecture/export/gateway tests and eight mobile browser tests passed.


- Hardened Groq voice recording failure handling: incomplete recordings are discarded, microphone tracks are released, and existing manuscript text is preserved. Added a browser regression for the failure path.


STORAGE QUOTA FAILURE REGRESSION — VERIFIED 31 DECEMBER 2026
- Added a real mobile Chromium regression that simulates a `QuotaExceededError` while saving an edited project. It verifies that Writheon reports the failed save (never "Saved locally"), preserves the last successfully persisted project snapshot, keeps the unsaved edit visible in the current session, and raises no uncaught browser exception.
- Source/test head: `2b85abcaf0e7e3d772d3e63c0b85e8841afd9cd0bd8045705ce65f6cde4b3d60`.
- Push workflow [53055392291](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53055392291) and PR workflow [53055396660](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53055396660) both passed all 22 workflow stages. Unit/architecture/export/gateway suite: 215 passed, 0 failed; local Durable Object lifecycle: 1 passed; mobile browser suite: 9 passed, 0 failed. EPUBCheck, independent PDF validation and clean PWA packaging passed.
- CI artifact [18367297549](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53055392291/artifacts/18367297549): 2,015,477 bytes; SHA-256 `efc4c112c93c29203c30ce7860c67e34bf21e3fae4a4c02b705ff0bbe1c6ce26`. CI verification artifact only, not final PWA handoff.
- This test verifies truthful failure reporting and preservation of the last durable snapshot; it does not provide cloud backup or guarantee the unsaved edit survives a browser restart. Storage quota recovery remains a user action.
