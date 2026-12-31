# Writheon — Master Project Record
Date: 2026-12-29
Owner: Karl Wong
Repository: https://github.com/cwang2431-ux/Writheon-app
Active development branch: writheon-complete-build
Status: In development; current branch is not release-ready until all required checks pass.

## Non-negotiable product rule
No visible button, link, icon control, menu item, progress indicator, status control, notification action or navigation item may exist for decoration. Every visible control must perform its advertised task, provide truthful feedback, handle failure, preserve user data where applicable, and have a functional test. No dead buttons, silent failures, fake progress, false completion states, or unverified claims. If a capability is not implemented, do not present it as working; label it clearly or keep it out of the interface.

## Product purpose and modes
Writheon is a mobile-first, offline-first authoring-to-publication workspace for beginner and experienced authors. It supports Manual, Guided, Automated (Prompt-to-Publishing), and Hybrid modes. AI writing and Prompt-to-Publishing require internet access. The automated workflow should proceed through eligible tasks, pause for genuine author decisions, missing factual/personal information, permissions, provider limits, or quality blockers, and resume without repeating completed work. Never invent ISBNs, legal declarations, biography, acknowledgements, rights, permissions, sources, facts, or publishing choices. Prompt-to-Publishing project target cap: 30,000 words.

## Appearance and identity
- Remember the user's Light/Dark selection across sessions on the same device; do not override a saved selection. Default to Light mode for a new installation.
- Apply the chosen theme consistently throughout all workspaces.
- Mobile-first, readable text and touch targets; high contrast; no tiny text.
- Header: emblem at left, Writheon title and one-line tagline centered, save state and Undo/Redo at right. No User Guide, Settings or Continue in the header.
- User Guide and Settings belong in sidebar navigation. Guide never opens or speaks automatically.
- Do not substitute or redesign the final emblem without Karl's approved image. The current emblem is temporary/unapproved pending the user's upload.

## Navigation and author workflow
The production workflow should distinguish these stages:
1. Book Setup & Planning
2. Book Blueprint
3. Character Personality (optional for nonfiction)
4. POV & Narrative Architecture (separate from Character Personality)
5. Writing Studio
6. Manuscript Editor
7. Editing & Revisions
8. Front & Back Matter
9. Research & Sources (usable earlier or in parallel)
10. Interior Book Design
11. Cover & Print Specifications
12. Cover Design Studio
13. Quality & Compliance
14. Publishing Setup
15. Export & Publish
Dashboard, My Projects, Settings, User Guide, Offline FAQ and Progress & Support are utilities, not production stages. Listen & Narration is optional.
Every sequential workflow page needs a working Save & Continue action at the bottom. It must flush pending saves, validate that stage, preserve the project ID/data, confirm persistence, navigate to the next applicable stage, update active navigation, and explain what was saved. On failure, stay on the page and preserve edits. Optional stages require an explicit skip action. Final completion must distinguish export-ready from actually published.

## Progress, checkpoints and resumption
Build three connected, data-driven services:
1. Live Task Monitor: truthful progress for current operation (chapter generation, editing, formatting, review, export), with real states and variable batch counts.
2. Project Progress Manager: overall book completion from 0–100% based on actual required deliverables and stage completion, not elapsed time or fabricated percentages.
3. Checkpoint & Notification Manager: save completed work, recover interrupted tasks, resume from exact last confirmed checkpoint, and send optional notifications.

For AI manuscript generation, split each chapter into a variable number of batches based on target chapter length and model output limits. It may take two, four or more batches. Save and validate each batch before proceeding. Show progress at batch, chapter, manuscript and whole-project levels. Completed chapters must never be regenerated when resuming unless the author explicitly requests it.

Project Progress dashboard must show each project's percentage, current stage, last completed stage, last saved checkpoint, current task, status (queued/running/paused/interrupted/failed/completed), outstanding decisions and a working Resume action. Resume must restore the exact project, stage, chapter and batch. Do not confuse a chapter at 100% with the whole book at 100%.

## Notifications
Notifications are opt-in. Request browser/device permission only when the user enables them. Support stage-completed, project-ready/project-completed, important error/interruption and recovery alerts. Provide an in-app notification centre as fallback. Background push requires working service-worker and server push infrastructure; do not promise notifications when the app is closed until real-device tests verify delivery. Do not claim a project was published when it is only ready for export.

## Error handling and recovery
Mandatory Writheon Error Recovery Protocol:
1. Detect the failure and identify the operation.
2. Protect all completed work and the last confirmed checkpoint.
3. Explain in plain language what happened and what was affected.
4. Give specific correction instructions.
5. Offer safe actions: retry failed batch, pause/save, resume, or inspect technical details.
6. Verify the correction before continuing.
7. Record the incident and resolution in history.
Use bounded retries and backoff; never retry indefinitely. Distinguish paused, interrupted, failed, blocked and completed. A failed operation must not be marked complete.

Add a System Health & Activity area showing current operations, recent errors, recovery history, storage health, AI provider connection status and notification status. Each action in it must work.

## WQAC mandatory release gate
WQAC (Writheon Quality Assurance & Compliance) governs release. No release unless:
- Every visible control has a verified task and a passing functional test.
- No uncaught browser errors or unresolved critical test failures remain.
- Progress values match actual work and completion conditions.
- Save, autosave, backup, restore, Undo/Redo and checkpoint recovery pass.
- All errors produce useful instructions and preserve data.
- Resume continues from the correct checkpoint.
- Light/Dark choice persists.
- Notification permissions and actual delivery are tested on supported real devices before claiming background push works.
- Publishing/export checks distinguish structural checks from platform certification and publisher acceptance.
- No release gate is bypassed by opening a page, queuing a task or manually changing a status.
A local structural baseline is not full semantic, factual, legal, plagiarism, print-preflight or live publisher validation. Do not claim it is.

## AI, voice and device permissions
- Use only voices exposed by the phone/browser TTS engine via speechSynthesis.getVoices() and voiceschanged. No fake or hard-coded voice catalog. Selecting a voice must persist and preview that device voice.
- TTS does not need microphone permission. Dictation is separate and requests microphone permission only when the user activates dictation.
- Persist API/provider settings appropriately; never expose or claim secure storage for secrets held in browser storage.
- Do not promise ChatGPT-app handoff or API access from a ChatGPT subscription. Any external AI service must be configured and tested.

## Publishing and cover requirements
Support publishing profiles for KDP ebook, paperback and hardcover; IngramSpark; Lulu. Default interior typography: Georgia 12.5pt, approximately 16.5pt line spacing, adjustable.
Cover Studio must ultimately support front/spine/back layers, text and image layers, import from phone, crop/position/scale/rotate, alignment and safe-zone/bleed guides, undo/redo, autosave, previews, and export preflight. Keep ebook front art distinct from a full print wrap. Calculate dimensions from platform, edition, trim, paper, page count and bleed; use the current platform template/calculator as source of truth. Do not claim print certification without actual validation.
Canva: phase 1 handoff/export/import; phase 2 official Canva Connect API with OAuth and tested permissions. A simple external link is not full editor integration. Retain a usable built-in editor for users without Canva.
AI artwork: user can generate externally and import; do not claim automatic ChatGPT image retrieval unless a separate supported API integration is built.

## UX reference
Use Amazon and KDP as research references, not branding to copy: strong navigation, grouped content, clear primary actions, project status visibility, simple mobile layout and a step-by-step publishing workflow. KDP's distinct book-details, upload/preview, and rights/pricing phases inform the publishing flow. Avoid clutter and excessive cards.

## Known development state at 2026-12-29
- Active branch: writheon-complete-build; current branch head at inspection: e8caad665d3c04bca3fcc54d6490613718476a753462439dca90f241ae152436.
- Latest CI run at inspection: 52566216152, failed. Browser test issues included QAC delivery timeout, stale navigation test count (expected 19, actual 20), and storage test clicking a hidden User Guide close button.
- The theme code was saving the user's choice but defaulted new installs to Dark; the requirement is Light by default while preserving explicit saved preference.
- Existing workflow engine has a 10-stage legacy model and should be reconciled with the 15-stage author workflow above without losing existing working capabilities.
- Existing department event/handler queue and QAC/Sheriff mechanisms exist. The QAC browser test timed out waiting for a delivery; investigate the actual handler outcome and fix the underlying issue, not just the test timeout.
- Existing cover functionality is a basic offline front-cover composition, not a full layered print-wrap editor.
- Existing notification code has Web Push scaffolding, but background delivery needs deployment and real-device verification.
- Existing Prompt-to-Publishing has browser-session AutoPilot plus some eligible server-side chapter task support; it is not yet a complete background cloud workflow.
- Final emblem remains pending Karl's upload; do not approve the temporary mark.

## Immediate engineering sequence
1. Resolve the current QAC/Sheriff department delivery failure and rerun CI.
2. Verify the updated navigation count and corrupt-storage recovery tests.
3. Add automated tests for light/dark persistence and actual UI behavior.
4. Implement a unified progress event schema and exact checkpoint/resume semantics.
5. Implement real task/batch progress and overall stage/deliverable weighting.
6. Implement working Save & Continue across all workflow pages.
7. Reconcile the legacy workflow stages with the 15-stage sequence.
8. Split Character Personality and POV/Narrative Architecture in UI and data model.
9. Build System Health & Activity with real error diagnostics and recovery actions.
10. Complete notifications only after backend and real-device acceptance tests.
11. Expand cover studio and print-wrap preflight; then Canva Connect integration.
12. Run the complete WQAC release gate before deployment. Do not deploy a failed or unverified build.


---

## Development log — 29 December 2026

### Implemented in branch `writheon-complete-build`

- Added `writheon-progress-1.0.0.js` as the shared progress-calculation engine.
- Added variable-size chapter batch planning. The current default maximum is 1,200 target words per batch; actual batch count is calculated from the chapter target.
- Prompt-to-Publishing and Writing Studio chapter generation now process one batch at a time, save each completed batch, and continue from the first unfinished batch.
- Added saved batch metadata, checkpoint timestamps, task status, output-token bounds for multi-batch generation, and recovery metadata for eligible server-side chapter tasks.
- Added a chapter-content fingerprint check so author edits made after a saved batch are not silently overwritten by resumed AI generation. Changed chapters are marked for review.
- Prompt-to-Publishing can pause after the current batch is saved.
- Added separate manuscript and current-chapter progress meters in Writing Studio.
- Added manuscript progress, current task status, and a Resume action to System & Progress.
- Added unit tests for variable batch planning, saved-batch progress, weighted manuscript progress, and stage progress.
- Included the progress engine in the service-worker offline shell and downloadable PWA package.
- Corrected malformed sidebar navigation markup, restored the Settings page's complete content inside its section, removed duplicate QAC queue publication, and corrected the dashboard-first offline reload tests.
- Updated CI concurrency groups so push and pull-request test runs do not cancel each other.
- Kept final PWA artwork approval gated. The app still uses a temporary emblem placeholder until Karl supplies the approved emblem.

### Verification — GitHub Actions run 52579436758

**Verification status: PASSED.** The push workflow completed successfully on commit `6a2f8a009b8584dc049dc496cf637341c777366124932ec39982a84a011ffc65`.

Verified in that run:
- Unit, architecture, export, gateway, notification, storage, and progress-engine tests.
- Cloudflare Worker and Durable Object bundle validation.
- SQLite Durable Object task lifecycle tests.
- Official EPUBCheck validation.
- Independent PDF validation.
- Mobile browser smoke tests, including navigation, QAC queue delivery, storage recovery, and offline reload.
- Clean PWA package creation and referenced-asset validation.
- GitHub Pages deployment reported success.

Deployment URL reported by GitHub Pages:
`https://cwang2431-ux.github.io/Writheon-app/`

The deployment job reported success. This is not a declaration that every planned Writheon feature is complete or that the final emblem has been approved.

### Still required before the complete Writheon release

- Complete error-recovery protocol and persistent error history with specific repair instructions and verified retry actions.
- System Health & Activity dashboard with storage, AI connection, active operations, and recovery history.
- Separate Character Personality/Bible and POV & Narrative Architecture workflow stages.
- Real Save & Continue controls on every applicable workflow page, with stage-specific validation and durable saves.
- Complete overall project progress and cross-stage resume behaviour, tested across interrupted workflows.
- Full Cover Design Studio layers, print-wrap preview, safe zones, spine calculation, and export preflight.
- Canva hand-off and optional official Connect API integration.
- Final phone/computer notification acceptance testing on real devices.
- Final author-supplied emblem and matching PWA artwork before enabling final installation branding.

**Release rule remains unchanged:** no decorative controls, no fabricated progress, no silent failures, and no release claim without functional tests.


### Error diagnosis and recovery milestone — 29 December 2026

- Added `writheon-recovery-1.0.0.js` with distinct diagnoses and correction steps for network interruptions, provider authentication, rate limits, model context/output limits, local storage failures, and unknown errors.
- Added a persistent Latest Error and Recovery Instructions panel to System & Progress, including technical details and recent error history.
- Connected AI configuration failures, AI generation failures, background-task failures, application runtime errors, unhandled promise rejections, and local-storage save failures to the recovery history.
- Added actionable recovery routes: resume from a saved checkpoint, open AI settings, review the chapter in Writing Studio, download a project backup, or open System & Progress.
- Added a network check before retry and a user confirmation before retrying a rate-limited provider.
- Added recovery-engine unit tests and architecture tests; included the recovery engine in the offline PWA shell and downloadable package.

**Verification:** GitHub Actions pull-request run 52580545060 completed successfully. All 5 mobile browser tests passed, all unit/architecture/export/gateway tests passed, EPUBCheck reported zero errors/warnings, and the PWA package verified all 17 referenced assets. Push run 52580534994 also completed the GitHub Pages deployment successfully.

**Current deployed URL:** `https://cwang2431-ux.github.io/Writheon-app/`

The error system is implemented for the paths listed above, but broader coverage of every operation and real-device recovery acceptance testing remains required.


### Follow-up QAC and navigation test corrections — 29 December 2026

A later verification run (52574762508) exposed two browser-test failures despite the earlier successful run recorded above:
- Mobile startup/offline-shell smoke test timed out at its expected app-ready condition.
- Navigation test found an ambiguous Dashboard locator because the broad selector matched more than one element.

Corrections committed to the active development branch:
- Commit `100f9216dd97060d5372495c5c3fb410b5e50f557d051eab8aa74844c0a5e3fb`: QAC inspection now publishes a new `qac-run` department event after the structural report is saved. Previously it only looked for an existing event, so the quality-control department queue could have no event to deliver.
- Commit `bc1e37cf995a8571a642e6f17800f2e415e05d9d5bbd317238797c7770f2c5ef`: navigation browser tests now scope selectors to direct child controls of the labelled primary workspace navigation, avoiding ambiguous matches from nested navigation markup.

Verification run `52593641757` was created for the latest changes and was queued at the time of this record update. These corrections are **not yet verified by a completed browser run**. The earlier failed run remains a real failure until the new run completes successfully. Do not claim a clean release or deployment from these corrections alone.


### CI concurrency correction — 29 December 2026

Investigation of repeated cancelled verification runs found the active workflow still had `cancel-in-progress: true`, contrary to an earlier project note. A new push to the same branch could cancel a comprehensive test run before browser tests and PWA packaging executed.

- Changed `.github/workflows/test.yml` to `cancel-in-progress: false`.
- New runs on the same concurrency group now wait instead of cancelling the active run.
- Commit: `0668b49f1b101ba866d81267565077b33dd2b78cd2ce1de394df1a56ee8bf013`.

This removes one identified source of incomplete verification. It does not itself establish that the QAC/navigation fixes pass; the next full workflow must complete successfully.


### Mobile browser failures diagnosed and corrected — 29 December 2026

The full run `52594064723` completed every unit, architecture, gateway, Durable Object, EPUBCheck and independent PDF validation step successfully. Mobile browser tests then exposed two genuine issues:

1. When all workflow stages were complete, `renderStageActionBar()` evaluated `route(null)` before checking whether a current stage existed. This caused uncaught `Cannot read properties of null (reading 'page')` errors while navigating utility workspaces. The stage-null guard now runs before route resolution.
2. The QAC queue smoke test selected queue cards by shared message text, which matched more than one QAC event. Queue cards now expose a stable `data-event-id`, and the test targets the exact event returned by the QAC run.

Commits:
- `ecf4c9dab6054e3c74fd6409cb502afcb32415a22f44ded0c91e4c8f9981c291` — null-stage navigation guard.
- `606c0ccb9f1229c7133a24e64e2ce41bb02f9804e0118fcbd66c687af3e611be` — stable queue event identity.
- `9fcf5a2689cae04d42014ffc2f196372314443131c7f2d2cfb512d3ec7673e3d` — exact-event QAC browser test selector.

The fixes require a fresh complete browser run before they can be marked verified. Earlier successful non-browser checks remain valid for the tested commit only; the PWA packaging step was skipped after the browser test failure.


### Save acknowledgement integrity correction — 29 December 2026

A further audit found that the stage-level save controller could display success even when browser storage rejected a write: the core persistence wrapper previously swallowed storage exceptions, and the stage saver did not verify the stored project snapshot.

Correction:
- `persist15()` now returns a verified boolean. It reads back the active project from `writheon_foundation_v01` and compares the serialized stored project with the live project.
- `saveCurrentStageData()` now rejects missing stage/project contexts and reports success only after the active project snapshot is verified in local browser storage.
- Failed verification displays a specific storage/retry message and does not claim the stage was saved.
- A mobile browser regression test now simulates a `QuotaExceededError` and asserts that the stage save returns failure rather than false success.

Commits:
- `1d1964d929cdab3ff8c8c9adb8b9e9b12ed40c4f16c437d46c1d2ca685bf13e9` — verified local persistence and honest save acknowledgement.
- `24a4ab9411d00360be681dfbbe99fd54761762e798d20e588581395826e303fb` — storage-failure regression test.

This change is committed but awaits a complete browser run. The test suite must confirm the simulated quota failure and normal save flows both behave correctly.


### Source-backed paperback cover planner — 29 December 2026

Added a functional print-cover measurement planner to the Cover Studio:
- Stores the final interior page count and KDP paper/colour stock with the project.
- Calculates Amazon KDP paperback spine width using the official per-page factors for white, cream, standard-colour and premium-colour paper.
- Calculates the total left-to-right spread dimensions using two trim panels, the calculated spine and 0.125-inch bleed on the outer edges.
- Calculates Lulu paperback spine width using Lulu's published paperback formula and includes the same stated 0.125-inch outer bleed in the planning spread.
- Displays the formula, dimensions in inches and millimetres, source URL, KDP spine-text threshold note, and explicit planning-only limitations.
- Refuses to invent a formula for IngramSpark, B&N Press, custom printers or hardcover editions; directs the author to the printer's exact current template.
- It does not create or certify a print-ready full-wrap PDF.

Official source material checked on 29 December 2026:
- Amazon KDP paperback cover formula, paper factors, bleed and spine text rules: https://kdp.amazon.com/en_US/help/topic/G201953020
- Lulu cover upload requirements and 0.125-inch bleed: https://help.lulu.com/en/support/solutions/articles/64000282777-upload-your-cover-file
- Lulu paperback spine formula: https://www.lulu.com/create

Browser regression coverage added for:
- KDP 240-page, 6 × 9 inch, white-paper calculation (0.54048-inch spine; 12.79048 × 9.25-inch spread).
- Lulu 240-page paperback formula.
- IngramSpark rejection when no exact printer formula/template has been provided.

Commits:
- `bda503aed38f8854bbb00dc69d8fda215e7f77698e57d6cc4dc19154d1ef95b1` — calculator and stored inputs.
- `be46fa9acae8cd5caf68c7f9a2cb3a0da9799c3444f8bcbdff86b34781ab04cf` — browser regression tests.

The planner is committed but not yet verified by a complete CI/browser run. The final printer-generated template remains authoritative, especially for hardcover, IngramSpark, binding-specific tolerances and barcode placement.


### Verified save workflow, Prompt-to-Publishing drafts, print planner and automatic recovery — 29 December 2026

The following implementation work is now committed on `writheon-complete-build`:

**Verified local saving**
- Stage save acknowledgements now verify a monotonic local-storage revision, active project ID and saved timestamp rather than trusting a swallowed storage exception.
- The persistence wrapper now ensures Writheon core state before the legacy project save and avoids a second full-database serialization.
- A simulated `QuotaExceededError` regression test confirms that a rejected write is never reported as saved.
- Book Director `Save progress` and `Save & Continue` are separate operations. Save-only does not advance the wizard; Save & Continue advances one step only after storage verification.
- The standard Book Director Next control also verifies storage before advancing or generating the chapter plan.
- Front/back matter and local printer profile data are routed through their respective save functions.

**Prompt-to-Publishing draft preservation**
- The active project stores the prompt text, word target, chapter target and generation mode.
- The Prompt-to-Publishing page restores these values when reopened.
- A draft can be saved and verified even when the publishing profile is still incomplete; the UI explains that the draft is saved but a destination and output format are still required.

**Paperback cover measurement planner**
- Added KDP paperback spine and spread calculations for documented paper/colour stocks.
- Added Lulu paperback spine and spread estimates.
- The final page count includes all interior matter; inputs are saved with the project.
- Changing print inputs invalidates the previous estimate.
- Unsupported printers and hardcover editions are refused rather than given guessed measurements.
- The planner is explicitly not a printer-ready full-wrap PDF or a print acceptance certification.
- Official source references are shown in the app and were recorded above.

**Automatic queue recovery safety**
- Department events record the execution mode in which they were created.
- Only tasks explicitly queued in hybrid or automatic mode are eligible for automatic recovery after a restart.
- Manual-mode queue items remain manual even if the user later changes the project to automatic mode.
- Browser tests cover manual, hybrid and automatic recovery eligibility. This also prevents the automatic recovery scan from attempting to drain unrelated historical manual queues.

### Full CI verification passed — run 52599369663

The complete GitHub Actions run for commit `97cd2e26197952bcd48e9332afcc2dddbd85046804254f9b335e1e45d8e2d978` completed successfully:
- Unit, architecture, export and gateway tests.
- Cloudflare Worker validation and SQLite Durable Object lifecycle.
- Official EPUBCheck 5.4.0 validation.
- Independent PDF parser checks.
- Mobile-sized Playwright browser smoke tests, including navigation, local-save failure handling, prompt-draft restoration, cover calculations, queue recovery and offline-shell reload.
- Clean PWA package build and archive integrity checks.

Workflow run: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52599369663

Verified PWA artifact:
- Artifact ID: `18176094607`
- Name: `Writheon-PWA-97cd2e26197952bcd48e9332afcc2dddbd85046804254f9b335e1e45d8e2d978`
- Size: 242,684 bytes
- Expiry: 29 March 2027
- The archive contains 26 files at one directory level; ZIP integrity test passed.

The artifact was downloaded and inspected in the current working session as `/mnt/data/Writheon-PWA-verified.zip`. Its Android installation instructions were also extracted and checked.

### Remaining release limitations — do not mark Writheon fully finished

- This artifact is a PWA package, not an APK. It has not been deployed to a public HTTPS host by this verification run.
- CI uses a mobile-sized browser viewport and service-worker tests; a physical Android acceptance test on Karl's Samsung device remains outstanding.
- AI provider credentials and any production AI gateway are not included in the package. AI writing and Prompt-to-Publishing still require internet and a configured provider.
- Cover Studio can now export a formula-based 300-PPI KDP/Lulu paperback full-wrap PDF draft with a blank barcode reserve. It is not printer-certified, does not use the exact printer template, and does not support hardcover or IngramSpark.
- Full platform-specific publishing validation remains unavailable. QAC must continue to report that publication clearance is not approved.
- The approved final Writheon emblem has not yet been supplied. Do not replace the current temporary identity asset with another invented logo.

This run is a successful verified development package milestone, not authorization to claim every publishing feature is complete or the public site is live.


### Formula-based paperback full-wrap PDF draft — 29 December 2026

Added a working **Export paperback full-wrap PDF draft** action in Design Studio:
- Supports Amazon KDP and Lulu paperback only, using the saved calculation, final page count, trim size, paper stock and bleed.
- Requires a saved front-cover composition and back-cover description; author bio is optional.
- Re-renders the front composition at 300 PPI for the export without storing a second high-resolution canvas copy in local storage.
- Composes back, spine and front panels into one PDF page with the calculated physical MediaBox.
- Reserves a blank barcode area; it does not generate a barcode.
- Refuses unsupported platforms, hardcover, stale/non-finite measurements, missing back copy, overlong back copy, low-resolution imported images and canvases beyond the device safety limit.
- The export is explicitly marked uncertified. It does not import the exact printer template, validate every safe margin, perform CMYK/PDF-X preflight, or guarantee publisher acceptance. QAC full-platform validation remains unavailable.

Browser regression test verifies the KDP 240-page, 6 × 9 inch, white-paper draft has a 12.79048 × 9.25 inch MediaBox, 300-PPI embedded JPEG artwork, a barcode reserve and an explicit uncertified status.

Full CI run for commit `7f9e54fc62862c45790df14686a6a01311b1aaa8bc1dc81401fab9824ed5924d` passed, including the full-wrap browser test:
- Run: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52600885617
- PWA artifact ID: `18179116204`
- Artifact: `Writheon-PWA-7f9e54fc62862c45790df14686a6a01311b1aaa8bc1dc81401fab9824ed5924d`
- Size: 246,244 bytes; expires 29 March 2027.
- The archive contains 26 files at one directory level and passed `unzip -t`.
- The package was downloaded and inspected as `/mnt/data/Writheon-PWA-verified-fullwrap.zip`; Android installation instructions were extracted to `/mnt/data/WRITHEON-INSTALL-ON-ANDROID.txt`.

The earlier statement that no full-wrap PDF draft exists is superseded. A formula-based paperback draft now exists; printer certification and full publishing compliance remain unfinished.


### Premium workspace redesign and Book Director navigation repair — 29 December 2026

Karl approved the light/dark dashboard mockup as the visual direction. The following changes are committed to the development branch only:

- Added `writheon-premium-layout-1.0.0.css` with the approved light and dark colour tokens, black header with gold rule, gold-framed emblem position, blue pill navigation, colour-coded section banners, rounded cards, larger mobile-friendly typography, 44px controls, focus states and reduced-motion handling.
- Reworked the header to include a working light/dark toggle beside the Writheon title. Settings and User Guide remain in workspace navigation, not the header. Continue remains stage-specific.
- The main prompt workflow remains a writing/AI conversation workflow; the visual treatment does not turn it into a product-search feature.
- Added the stylesheet to the service-worker app shell and advanced the cache name to `writheon-shell-1.6.28` so updated devices can receive the redesign and retain it offline.
- Fixed the navigation capture handler for Book Director. The handler now calls `openDirector()` instead of treating the route as a plain `showPage()` call, ensuring the first project is created when the user has none. It also keeps `aria-current="page"` synchronized with the active destination.
- Extended the mobile navigation regression test to check header theme access, ensure Settings/User Guide/Continue are not placed in the header, and verify that the premium stylesheet is loaded.

**Verification passed for the code and package commit:** GitHub Actions run `52632630013` completed successfully for commit `818158c706f2604540ca6f5047ee8c7673557b8fe7919685eb1080b7aefd5742` on `writheon-complete-build`. Results: 134 unit/architecture/export/gateway tests passed; Worker and Durable Object validation passed; SQLite Durable Object lifecycle passed; EPUBCheck 5.4.0 passed; independent PDF validation passed; all 5 mobile-browser tests passed, including all 19 navigation destinations and the first-project Book Director flow; PWA packaging and artifact upload passed. The verified CI artifact is ID `18192127975` (251,257 bytes; expires 29 March 2027). It is retained as internal release evidence and is not being sent as an interim build. The following master-record commits only corrected/updated documentation after that tested code commit. Physical Samsung Galaxy A05 acceptance, final emblem approval, production publishing certification and live deployment remain outstanding. Do not describe Writheon as fully finished or issue the PWA as the final release until those gates are satisfied.

**Branding limitation remains:** the final approved Writheon W/book emblem has not been supplied or confirmed. The layout preserves the existing symbol asset and does not treat the mockup's generated placeholder emblem as approved branding.


### Voice Studio native-device cleanup — 29 December 2026

- Removed the simulated delivery-style presets from Voice Studio; those controls only adjusted pitch or inserted text directions and did not select genuine Android voices.
- Book narration and User Guide speech now remain separate preferences, each populated from the voices exposed by the browser/device speech engine.
- Removed legacy bundled voice identities (Groq Orpheus/Hannah and other preset names) from new project defaults and the project-normalisation path. Existing legacy records migrate to a neutral system-default device voice identity; the actual selected device voice is stored separately in local preferences.
- Updated offline guide wording to explain the two independent voice choices.
- Advanced the service-worker cache to `writheon-shell-1.6.29` so installed clients refresh the changed app shell.
- Added architecture regression coverage for device voice discovery, independent preferences, removal of simulated controls and removal of legacy bundled identities.
- CI run `52638506474` exposed an overly broad first version of the new regression assertion; the test was narrowed to the Voice Studio section. Fresh runs for the corrected implementation are pending. No physical Android acceptance is claimed.
- The browser SpeechSynthesis API does not provide a general Android TTS permission prompt. Device voices are supplied by Android/Chrome; microphone dictation permission remains a separate browser permission.


### Release-gate repair and emblem-free header — 29 December 2026

- Latest test run 52639933278 failed at the Voice Studio architecture assertion; 135 of 136 tests passed. The failing assertion scanned all of index.html and incorrectly rejected the intentionally retained migration guard that converts legacy project voice names to the neutral system-default. The current voice defaults themselves no longer use bundled identities.
- Corrected the regression test to permit the explicit legacy migration guard while asserting that writheon-core-1.5.0.js has no bundled voice defaults. This is a test-scope correction, not a rollback of the native-device voice implementation.
- Removed the unapproved header emblem image and the large background watermark that still referenced writheon-symbol.svg. Rebalanced the header grid so the title and theme controls align without an empty emblem column. No replacement emblem or butterfly is used.
- Follow-up GitHub Actions verification was triggered for the test correction and UI cleanup. Do not claim the correction passed until the latest run completes.
- The PWA installation gate remains closed until the exact approved W/book artwork is provided and approved. Physical Android voice selection, permission behavior, and final mobile acceptance remain outstanding.


### Voice regression correction verification — 29 December 2026

The corrected Voice Studio architecture test passed on commit c47b4dfbbc1ec5370702f786b83e5579010cbd06ca4e3b9c0e92a4c8e0595cdd. GitHub Actions PR run 52640284207 completed successfully across all job stages:
- 136/136 unit, architecture, export and gateway tests passed.
- Cloudflare Worker and Durable Object bundle validation passed.
- SQLite Durable Object task lifecycle test passed.
- Official EPUBCheck 5.4.0 passed.
- Independent PDF parser validation passed.
- Mobile-sized Playwright smoke tests passed.
- Clean PWA package creation and archive upload passed; artifact ID 18193629759, size 250,885 bytes.

This successful run verifies the test correction on c47b4df. It does not include the subsequent emblem-free header cleanup or User Guide updates committed after that SHA. Those later commits are undergoing their own CI run. The artifact is retained as internal test evidence only and is not being delivered as an interim PWA. No production merge, deployment or final-release claim is authorized.


### Emblem-free header regression assertion update — 29 December 2026

The first CI run after removing the unapproved header emblem failed because the older architecture test explicitly required the temporary emblem image and alt text. That assertion contradicted Karl's direction to display no substitute emblem. Updated the test to require a valid header with no image/emblem reference and no old watermark, while preserving the final-artwork installation gate. The application change itself is intentional. A fresh full CI run is required before this update is considered verified.


### Mobile smoke-test alignment and QAC guide correction — 29 December 2026

- The emblem-free header passed the 136-test unit/architecture/export/gateway stage and Worker, SQLite, EPUBCheck and PDF validations on commit e82dfda3. The mobile Playwright suite then failed because its older dashboard test waited for the removed .header-emblem element. Updated the browser test to assert that the header contains no image, matching the approved no-substitute-emblem direction. A fresh full run is required.
- Updated USER_GUIDE.md to state that the structural QAC baseline is not final publishing approval. The final completion/publication-clearance state remains withheld until full platform-specific QAC validation is implemented and passed; that capability is not yet available.
- Earlier guide updates now describe the Android/Chrome device voice selection, independent narration and guide preferences, microphone permission as a separate feature, and the current home-screen installation hold pending the approved emblem.


### Manuscript house-style default correction — 29 December 2026

- The Full Manuscript Editor's default was previously 18 CSS px with 1.6 line-height; the print conversion produced an inconsistent point size. Updated the default to Georgia 12.5 pt (16.67 CSS px) with 1.32 line-height, equivalent to approximately 16.5 pt leading at that font size.
- The default fallback and print conversion now use the same explicit CSS-pixel-to-point conversion (0.75 pt per CSS px). Existing explicitly saved manuscript style selections are preserved; only unset defaults use the new house style.
- Updated the user guide and added a regression test for the editor selection, fallback values and print conversion.
- Advanced the service-worker shell cache to writheon-shell-1.6.30 so installed clients can refresh the updated app shell.
- The latest mobile browser suite had previously failed only because its old test expected the removed temporary emblem. That browser assertion has now been changed to require no header image. Full CI for the combined updates remains pending.


### Mobile smoke-test repair verified — 29 December 2026

GitHub Actions run 52640909738 completed successfully for commit 1981c3f033c63a7b07ea2fa1bb4bce8243b569dbad8f95215841631319c17519:
- Unit, architecture, export and gateway tests: 136 passed, 0 failed.
- Cloudflare Worker/ Durable Object bundle validation passed.
- SQLite Durable Object lifecycle passed.
- EPUBCheck 5.4.0 passed.
- Independent PDF validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed. The dashboard test now confirms the header contains no unapproved emblem and the offline shell reopens on a phone-sized viewport.
- Clean PWA package build and upload passed.

This run includes the emblem-free header, updated mobile smoke assertion and corrected guide text through commit 1981c3f. It does not include the subsequent Georgia 12.5 pt / 16.5 pt house-style change, which is being verified in a new run. The PWA artifact from this run is retained as internal verification only and is not being issued as an interim release.


### Manuscript house-style and app-shell verification passed — 29 December 2026

GitHub Actions run 52641134858 completed successfully for commit 2e51a745603112b82b22c77060a4742af34caabba15fa031c6f49ac6ae545ea1:
- 137/137 unit, architecture, export and gateway tests passed.
- Worker/ Durable Object bundle validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 and independent PDF validation passed.
- Mobile Playwright smoke suite: 5/5 passed.
- Clean PWA folder build and archive upload passed; artifact ID 18195438101, size 251,262 bytes.

This run includes the Georgia 12.5 pt / 16.5 pt leading default, the updated print conversion, the cache version 1.6.30 and the emblem-free header. It does not authorize final PWA delivery: the full platform-specific QAC gate, final approved emblem, physical Android acceptance and production publishing certification remain open. A further regression test for the updated User Guide has been added after this run and is undergoing CI separately.


### WQAC structural safeguards expansion — 30 December 2026

- Expanded deterministic WQAC coverage with explicit checks for malformed/non-HTTP(S) source URLs, duplicate source URLs, additional drafting markers (FIXME/TBC), and very short manuscript drafts. The short-draft result is informational only; it does not assume every project must be long.
- WQAC report now states its exact scope: deterministic structure only, not factual truth, originality, plagiarism, legal rights, specialist accuracy, accessibility or publisher acceptance.
- Corrected the final-approval notification so it explicitly explains that full platform-specific QAC is not implemented and publication clearance remains blocked. It no longer implies that a structural baseline is equivalent to full QAC.
- Added regression coverage for the new findings and updated FAQ/README. Advanced the service-worker cache to writheon-shell-1.6.31.
- Updated README installation guidance: home-screen installation remains paused pending the exact approved emblem and artwork. No substitute or butterfly emblem is permitted.
- Changes are on the development branch only; current-head CI must pass before this work is considered verified.


LATEST WQAC GOVERNANCE AND STRUCTURAL CHECK UPDATE — 2026-12-30
- Added the WQAC Integrity Charter to the in-app Quality Control page and User Guide. It establishes WQAC as the non-overridable internal release authority and defines ten commandments: truth, provenance, originality/rights, author control, traceability, fail-closed handling, specialist boundaries, platform specificity, stale-evidence invalidation and separation of workflow completion from approval.
- Expanded deterministic structural WQAC with invalid non-HTTP(S) source URL detection, duplicate source URL review, additional placeholder detection (FIXME/TBC) and informational short-draft warnings. The report now states its limitations explicitly.
- Corrected the final-approval toast so it states that full platform-specific QAC is not implemented and publication clearance remains blocked.
- Updated FAQ, README and User Guide. The header remains emblem-free and home-screen installation remains paused until the exact approved W-and-book artwork is integrated.
- Service-worker cache: writheon-shell-1.6.32.
- CI verification is pending for the combined code and documentation changes. These additions strengthen the structural baseline but do not constitute full semantic, factual, legal, originality, accessibility, specialist or publisher validation.


### WQAC wording precision and offline refresh — 30 December 2026

- Renamed the Quality Control action from “Independent baseline inspection” to “WQAC structural baseline inspection”. The page now explicitly states that the current deterministic browser-side checks are not an independent auditor, avoiding an overstated assurance claim.
- Added a regression assertion for the exact wording and advanced the service-worker cache to writheon-shell-1.6.33.
- Current branch has expanded structural WQAC checks and the Integrity Charter. Full semantic validation, independent audit and platform-specific release certification remain unimplemented and must continue to block publication clearance.


### Explicit IngramSpark and Lulu profile choices — 30 December 2026

- Added first-class IngramSpark and Lulu destinations to the Prompt-to-Publishing profile selector, with explicit paperback and hardcover print-format choices.
- Added strict destination/product matching to both the automatic plan workflow and the offline manual profile-save action. IngramSpark/Lulu profile options are limited to those print products; no ebook distribution support is implied. Platform-specific format strings cannot be saved under the independent/local-printer destination.
- Updated User Guide and FAQ to state that these are profile/workflow choices only, not publisher certification or current template compliance.
- Added regression coverage for the destination selectors and mismatch guards; advanced the service-worker shell cache to writheon-shell-1.6.34.
- Current-head CI and full publishing-rule coverage remain required. Do not claim full IngramSpark/Lulu compliance based on these profile controls.


### WQAC expanded checks and release-message verification passed — 30 December 2026

GitHub Actions PR run 52643377400 completed successfully on commit `5c2be08fe97f9d7aaa38fe36ccc531e580a736f0908ca63525a03844f28108c5`:
- Unit, architecture, export and gateway suite: 143 passed, 0 failed.
- Cloudflare Worker/ Durable Object bundle validation passed.
- SQLite Durable Object lifecycle test passed.
- Official EPUBCheck 5.4.0 passed.
- Independent qpdf/Poppler PDF validation passed.
- Mobile Playwright smoke suite: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18197085104, size 252,880 bytes.

This verifies the expanded WQAC structural source checks, one-line parser-compatible implementation, and corrected explicit full-platform-QAC blocker message as of commit 5c2be08. It does not include the subsequent WQAC terminology clarification or the IngramSpark/Lulu selector work, which are in later commits and require their own full CI. The package artifact is internal verification evidence only, not a final PWA release.


### WQAC and explicit IngramSpark/Lulu profile verification passed — 30 December 2026

GitHub Actions PR run 52643805640 completed successfully on commit `d5f8c577c9d66fa754f03b29d4d16d89fbcc7c709a407c8ece43dab5eaa04da9`:
- Unit, architecture, export and gateway suite: 145 passed, 0 failed.
- Worker/ Durable Object bundle validation and SQLite task lifecycle passed.
- Official EPUBCheck 5.4.0 passed.
- Independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke suite: 5 passed, 0 failed.
- Clean PWA package built and uploaded; artifact ID 18195942666, size 253,516 bytes.

This run verifies the WQAC charter/structural safeguards and the first-class IngramSpark/Lulu paperback/hardcover profile selectors and mismatch guards. It does not certify the platform rules or outputs, and it does not include the later removal of the leftover dashboard placeholder emblem.


### Dashboard placeholder emblem fully removed — 30 December 2026

A follow-up source audit found that the dashboard image element had been removed, but a duplicated legacy CSS rule still styled `.dash-brand img`, causing the architecture test to correctly reject the build. Removed the remaining duplicate styling. The dashboard now contains no placeholder emblem image or associated image styling; the header and dashboard are both text-only until Karl's exact approved W-and-book artwork is integrated. Updated the mobile browser assertion and cache version 1.6.36. CI for this cleanup is required.


### Full emblem-free dashboard and publishing profile verification passed — 30 December 2026

GitHub Actions PR run 52644235415 completed successfully on commit `84a6af692c36384420230be9e669ede183cc1450a7c3f8f16a70c5bc5f5072e4`:
- Unit, architecture, export and gateway suite: 145 passed, 0 failed.
- Cloudflare Worker/ Durable Object validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 passed; independent qpdf/Poppler PDF validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18196291919, size 253,431 bytes.

This run verifies the final removal of the dashboard placeholder emblem and all related CSS, alongside the prior WQAC and IngramSpark/Lulu profile changes. Both header and dashboard now render without a substitute emblem. This remains a verified development artifact only, not the final user PWA. It does not include final approved artwork or physical Samsung Galaxy A05 acceptance.


### Placeholder favicon removal — 30 December 2026

The dashboard and header no longer render the unapproved placeholder emblem. A further review found the same placeholder was still linked as the browser tab favicon. Removed that link as well; the app uses no Writheon logo/emblem in the header, dashboard or browser favicon while Karl's exact approved W-and-book artwork remains pending. Added an architecture assertion and advanced the offline shell cache to writheon-shell-1.6.37. Manifest install icons remain behind the closed installation gate and must not be treated as approved brand artwork.


### IngramSpark and Lulu ebook profile options — 30 December 2026

- Expanded the explicit IngramSpark and Lulu destination selectors to include ebook alongside paperback and hardcover. Official platform materials describe ebook publishing/distribution for both services (IngramSpark publishing overview; Lulu product formats). These profile options only record intended channel and do not certify the EPUB package or current platform submission requirements.
- Existing destination-prefix validation accepts the new ebook profile values; architecture regression coverage now checks both new options. User Guide and FAQ distinguish an intended ebook channel from platform-certified EPUB output.
- Current-head CI is required. Official reference pages: https://www.ingramspark.com/plan-your-book and https://www.lulu.com/create.


### IngramSpark and Lulu ebook standards routing — 30 December 2026

- Added source-linked review-required ebook rules for IngramSpark (EPUB interior, separate front-cover JPG, internal cover image, metadata match, ebook-specific ISBN) and Lulu (EPUB 3.3/EPUBCheck v5, navigation/NCX completeness, encoding, copyright metadata, RGB images and restrictions on interactive/fillable content).
- Extended Publishing Standards department routing so explicit IngramSpark and Lulu destination profiles map ebook selections to the new Ebook rules and paperback/hardcover selections to the existing Print books rules. Generic other-platform matching is also product-aware.
- These are cached review checklists, not live verified rules or technical preflight. The current Writheon EPUB output is not certified as compliant with either platform; every rule remains review-required and current account-specific requirements must be confirmed.
- Added regression coverage and advanced the service-worker cache to writheon-shell-1.6.39. Full current-head CI remains required.
- Official sources: IngramSpark https://www.ingramspark.com/plan-your-book/ebooks and Lulu https://help.lulu.com/en/support/solutions/articles/64000255463.


### IngramSpark/Lulu ebook standards routing and branding gate verification passed — 30 December 2026

GitHub Actions PR run 52645066321 completed successfully on commit `65b7045d5915fc9c9c052b8960abbbd79246862b2bae973f5a124df99251529a`:
- Unit, architecture, export and gateway suite: 147 passed, 0 failed.
- Cloudflare Worker/ Durable Object validation and SQLite task lifecycle passed.
- Official EPUBCheck 5.4.0 passed; independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke suite: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18196132930, size 254,037 bytes.

This verifies the first-class IngramSpark/Lulu ebook, paperback and hardcover profiles; Publishing Standards routing for the two ebook destinations to their review-required rule records; and the no-placeholder emblem/favicon UI gate. The profile and rule records are source-linked review checklists, not certified EPUB output or publisher acceptance. Physical Android and all external publisher acceptance tests remain outstanding. The package artifact is internal CI evidence only.


### Ebook front-cover JPG export — 30 December 2026

- Added a separate Design Studio “Download JPG (ebook cover)” action alongside the PNG preview. It exports the composed 1600 × 2560 canvas as JPEG quality 0.92 with an `_ebook-cover.jpg` filename.
- Added regression coverage for the UI action, JPEG MIME type, dimensions and non-certification message. Updated User Guide/FAQ and advanced the service-worker cache to writheon-shell-1.6.40.
- This helps prepare the separate front-cover image required by IngramSpark ebook uploads and supported by Lulu ebook workflows, but does not verify copyright/usage rights, colour profile, exact publisher acceptance or the EPUB interior. Current-head CI remains required.


### Layered Cover Design Studio JPG export — 30 December 2026

- Added `w15ExportCoverJpg()` to the actual layered Cover Design Studio, not just the legacy manual cover canvas. It exports the live composed canvas via `toBlob('image/jpeg', 0.92)`, names the file `<book>-ebook-front-cover.jpg`, records a download-request event and export-attempt metadata, and clearly states that this is not a print wrap or publisher certification.
- Added a separate “Export ebook front-cover JPG” action next to the PNG export. The dimensions follow the selected canvas size (default 1600 × 2560).
- Added architecture regression coverage, updated the User Guide, and advanced the service-worker cache to writheon-shell-1.6.41. Current-head CI remains required.


### Cover layer operations — 30 December 2026

- Added explicit Move Up, Move Down and Duplicate Layer controls to the layered Cover Design Studio. Reordering changes draw order; duplication copies the selected text layer, offsets its position slightly and selects the copy. Existing protected title/subtitle/author deletion behavior remains unchanged.
- Added regression assertions for UI controls and core operations; updated User Guide and advanced the offline shell cache to writheon-shell-1.6.42.
- This improves the manual layered composer but it is still not full Canva parity: no direct drag-to-position, shape library, vector path editor, arbitrary multi-image layer stack, text effects or publisher-template-safe-zone editor is claimed.


### Front-cover JPG export and prior release-gate verification — 30 December 2026

GitHub Actions PR run 52645647936 completed successfully on commit `204750d4d5ef57072fea1b50efdbfb2c9fd2a1251e626e6f7b4c831bb195fe40`:
- Unit, architecture, export and gateway tests: 149 passed, 0 failed.
- Worker/ Durable Object validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 and independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- PWA package built/uploaded; artifact ID 18196853855, size 254,650 bytes.

This verifies the legacy Cover & Print Specifications front-cover JPG export action and the prior WQAC/publishing-profile/branding changes through commit 204750d. The later tracked JPG export in the layered Design Studio and layer reorder/duplicate controls were added afterward and still require their own current-head CI run.


### Layered Cover Design Studio JPG and layer controls verified — 30 December 2026

GitHub Actions PR run 52645867599 completed successfully on commit `89bbf6657c05aecb43ae0ba28c5b4997dece5f48f18256bfbc4af12865589ffe`:
- Unit, architecture, export and gateway tests: 150 passed, 0 failed.
- Worker/ Durable Object validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 passed; independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18197737390, size 254,927 bytes.

This verifies the tracked JPG export from the layered Cover Design Studio, layer move-up/move-down and duplicate controls, the prior IngramSpark/Lulu ebook rules routing and the no-placeholder-emblem/ no-favicon gate. It does not provide full Canva parity or publisher-certified cover packages. Physical Android acceptance remains outstanding.


### Production readiness now surfaces publisher manual-review rules — 30 December 2026

- Production Readiness previously reported stale publisher rules but could omit cached rules explicitly marked `official-cached-review-required`. It now emits `PUBLISHING_RULES_REQUIRE_REVIEW` with the number of rules requiring manual review and explicitly states that the checklist is not a compliance pass.
- The finding remains a review severity, while mismatched destination/product evidence remains blocking and full platform validation remains unavailable. This prevents cached IngramSpark/Lulu ebook and print guidance from appearing as a clean baseline with no manual review notice.
- Added architecture regression coverage and advanced the service-worker cache to writheon-shell-1.6.43. Current-head CI remains required.


### Production-readiness publisher-review finding verification passed — 30 December 2026

GitHub Actions PR run 52646351127 completed successfully on commit `05c49a4893d86990db0d730a8a552bf45c23060a1661d7adc3c2c22357718cd7`:
- Unit, architecture, export and gateway suite: 151 passed, 0 failed.
- Cloudflare Worker/ Durable Object validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 and independent qpdf/Poppler PDF validation passed.
- Mobile Playwright smoke suite: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18197741190, size 254,991 bytes.

This run verifies the new `PUBLISHING_RULES_REQUIRE_REVIEW` finding in Production Readiness, along with prior WQAC, IngramSpark/Lulu profile and ebook rules routing, layered cover JPG export, layer operations and emblem-free UI. The behavioral unit test added immediately after this commit is not included in this run and needs current-head CI.


### EPUB 3 NCX navigation compatibility — 30 December 2026

- The EPUB exporter previously emitted the EPUB 3 `nav.xhtml` document only. Added a complete `toc.ncx` file with one sequential `navPoint` for each exported section/chapter, registered it in the OPF manifest and linked it through `spine toc="ncx"` for backwards compatibility.
- Added export regression checks for the NCX archive entry, sequential navigation points and chapter target. Updated the User Guide and advanced the service-worker cache to writheon-shell-1.6.44.
- This directly addresses the NCX/navigation completeness item in Lulu's retail-distribution ebook checklist. It does not establish full compliance: EPUBCheck, accurate copyright/ISBN metadata, separate front-cover JPG, content rules and retailer acceptance still need review.
- Official Lulu ebook requirements: https://help.lulu.com/en/support/solutions/articles/64000255463.


### Publisher manual-review readiness behaviour verified — 30 December 2026

GitHub Actions PR run 52646494869 completed successfully on commit `d4dc08ec219f377aa1837e2f17e4a9e830c977294478a4f6ae4602165d9c86c4`:
- Unit, architecture, export and gateway tests: 152 passed, 0 failed.
- Worker/ Durable Object validation and SQLite task lifecycle passed.
- EPUBCheck 5.4.0 and independent qpdf/Poppler PDF validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- PWA package built/uploaded; artifact ID 18196922723, size 254,991 bytes.

This run includes a behavioural test that constructs a Production Readiness report with two review-required publisher rules and verifies the report returns `review-required`, zero blocking findings, and the explicit manual-review warning. The later EPUB NCX and cover-image embedding changes are not included in this run and require separate current-head validation.


### EPUB embedded cover-image support — 30 December 2026

- EPUB exports now inspect the saved project front-cover data URL (PNG or JPEG), decode it into a binary ZIP resource, register it in the OPF manifest with `properties="cover-image"`, add a dedicated `cover.xhtml` page and place that page first in the spine.
- If no saved cover artwork exists, the EPUB remains text-only; Writheon does not invent a cover. The separate JPG export remains available for platform-required front-cover files.
- Added a behavioral export test using a tiny PNG fixture and full package verification, updated User Guide and advanced the service-worker cache to writheon-shell-1.6.45.
- This addresses the internal-cover-image item in IngramSpark ebook guidance when a saved cover is present. It does not certify the image's rights, pixel dimensions, RGB profile or publisher acceptance. EPUBCheck/current platform review remains mandatory.


### EPUB NCX spine link correction — 30 December 2026

A CI regression test caught that the NCX resource and navigation map were present in the EPUB manifest/archive, but the package OPF spine serialization still emitted a plain `<spine>` element rather than `toc="ncx"`. Corrected the OPF serialization so the spine explicitly references the NCX navigation document, and advanced the service-worker cache to writheon-shell-1.6.46. Full EPUBCheck and current-head CI are required to verify the final package.


### EPUB verifier updated for NCX-linked spine — 30 December 2026

The first NCX-enabled EPUB test run showed the package verifier still required the literal `<spine>` opening tag. EPUB 3 correctly uses `<spine toc="ncx">` when linking the backwards-compatible NCX document. Updated the verifier to accept a spine element with attributes and added an explicit NCX-navigation check requiring the spine reference and `OEBPS/toc.ncx` resource. Advanced the service-worker cache to writheon-shell-1.6.47. Current-head EPUBCheck and full CI remain required.


### EPUB NCX and embedded-cover package verified — 30 December 2026

GitHub Actions PR run 52647250934 completed successfully on commit `614e3feed2fbaae426c96109cb244c92fbafd3dd104fdd1161a8c7f78ed079e0`:
- Unit, architecture, export and gateway tests: 153 passed, 0 failed.
- Worker/ Durable Object validation and SQLite task lifecycle passed.
- Official EPUBCheck 5.4.0 passed for the EPUB fixture including NCX navigation and saved cover image.
- Independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- PWA package build/upload passed; artifact ID 18197038640, size 256,123 bytes.

This run verifies EPUB 3 navigation plus NCX spine linkage, embedded saved cover image (when present), separate JPG cover export and all earlier WQAC/publishing/cover controls. The EPUBCheck fixture includes the cover-image and NCX paths. It is not a full retailer acceptance test and does not validate author rights, ISBN ownership, metadata completeness or actual retailer ingestion.


### ISBN, publisher and copyright metadata capture — 30 December 2026

- Added Prompt-to-Publishing fields for ISBN-10/ISBN-13, publisher/imprint name and copyright year. These values are included in the saved publishing profile and restored when the prompt workflow is reopened.
- Added deterministic ISBN-10/13 checksum validation in the WQAC structural baseline. IngramSpark and Lulu profiles with missing/invalid ISBNs receive a major finding; Writheon does not invent or assign ISBNs.
- Updated User Guide/FAQ and added regression coverage. EPUB OPF metadata export integration is the next step; current changes are not yet verified by CI.


### Author-supplied ISBN and publisher metadata in EPUB — 30 December 2026

- Added ISBN normalization and checksum validation (ISBN-10 and ISBN-13) in the EPUB exporter. A valid supplied ISBN becomes the EPUB package identifier and NCX `dtb:uid`, with the ONIX identifier-type refinement (02 for ISBN-10, 15 for ISBN-13).
- Added optional `dc:publisher` and `dc:date` metadata from the saved publisher/imprint and copyright-year profile fields. Invalid/missing ISBNs are not fabricated; Writheon falls back to its internal URN, while WQAC flags missing/invalid ISBN for IngramSpark/Lulu profiles.
- Added export regression coverage, updated User Guide/FAQ and advanced the service-worker cache to writheon-shell-1.6.48. Full current-head EPUBCheck/CI is required.


### Author-supplied ISBN and publisher metadata in EPUB — 30 December 2026

- Added ISBN normalization and checksum validation (ISBN-10 and ISBN-13) in the EPUB exporter. A valid supplied ISBN becomes the EPUB package identifier and NCX `dtb:uid`, with the ONIX identifier-type refinement (02 for ISBN-10, 15 for ISBN-13).
- Added optional `dc:publisher` and `dc:date` metadata from the saved publisher/imprint and copyright-year profile fields. Invalid/missing ISBNs are not fabricated; Writheon falls back to its internal URN, while WQAC flags missing/invalid ISBN for IngramSpark/Lulu profiles.
- Aligned manual profile-save validation with the ebook formats. Added export regression coverage, updated User Guide/FAQ and advanced the service-worker cache to writheon-shell-1.6.49. Full current-head EPUBCheck/CI is required.


### Visible ISBN requirement guidance — 30 December 2026

- Added explicit help text below the ISBN field stating that IngramSpark and Lulu distribution profiles require a valid ISBN, and that Writheon never invents or assigns one. Missing/invalid ISBN remains a WQAC review finding.
- Added regression coverage and advanced service-worker cache to writheon-shell-1.6.50. Current-head CI remains required.


### ISBN input usability on Android — 30 December 2026

The ISBN field now uses a text keyboard rather than numeric-only input because valid ISBN-10 values can end in `X`. Added a 17-character limit (enough for a hyphenated ISBN-13), regression assertion and cache version writheon-shell-1.6.51.


### Lulu distribution channel and conditional ISBN rules — 30 December 2026

- Added a required Lulu channel selector: Lulu Bookstore only vs Lulu Retail Distribution. Prompt-to-Publishing and manual profile save stop until a Lulu channel is selected.
- WQAC no longer incorrectly requires an ISBN for Lulu Bookstore-only sales. It requires a valid ISBN for IngramSpark distribution and Lulu Retail Distribution, and for Lulu Retail it also checks publisher/imprint, copyright year, copyright page presence and ISBN text on the copyright page.
- Updated User Guide/FAQ. Official Lulu source states bookstore-only ebooks do not require ISBN, while Retail Distribution requires an ISBN and complete copyright metadata. Official IngramSpark materials require an ISBN per distributed format; free ISBN eligibility is limited to U.S. customers. Sources: https://help.lulu.com/en/support/solutions/articles/64000255463 and https://help.lulu.com/en/support/solutions/articles/64000255460 and https://www.ingramspark.com/free-isbns.
- Added regression coverage and advanced service-worker cache to writheon-shell-1.6.52. Current-head CI remains required.


### Lulu ISBN guidance correction — 30 December 2026

The ISBN field helper text and User Guide now distinguish IngramSpark distribution and Lulu Retail Distribution (ISBN required) from Lulu Bookstore-only sales (ISBN not required). This aligns the UI copy with the channel-aware WQAC logic and the current official Lulu requirements. Cache advanced to writheon-shell-1.6.54; CI remains required.


### Lulu ISBN channel distinction and WQAC behaviour — 30 December 2026

- Added a required Lulu distribution-channel choice. Lulu Bookstore-only ebook sales do not require an ISBN; Lulu Retail Distribution requires a valid ISBN and accurate publisher/imprint, copyright year and copyright-page ISBN metadata. IngramSpark distribution continues to require an ISBN for each distributed format.
- The ISBN field's help text now accurately distinguishes the two Lulu channels. WQAC flags any supplied invalid ISBN for every destination, while it only requires ISBN for IngramSpark and Lulu Retail Distribution. Missing Lulu channel blocks progression until the author chooses the intended route.
- Added behavioral checks for bookstore-only (no ISBN required), missing channel (blocked) and retail distribution (valid ISBN plus copyright metadata passes those specific checks). Manual profile save and Prompt-to-Publishing both enforce the channel selection.
- Official sources: Lulu ebook requirements https://help.lulu.com/en/support/solutions/articles/64000255463; Lulu ISBN guidance https://help.lulu.com/en/support/solutions/articles/64000255460; IngramSpark free ISBN eligibility https://www.ingramspark.com/free-isbns. Current-head CI remains required.


### ISBN metadata, Lulu channel and EPUB metadata package verification passed — 30 December 2026

GitHub Actions PR run 52649067977 completed successfully on commit `82b084d0b1c00b543e7afc05e85ccdb46f0e48f74fc959b51a1eb6a8adced8bc`:
- Unit, architecture, export and gateway suite: 158 passed, 0 failed.
- Cloudflare Worker/ Durable Object validation and SQLite task lifecycle passed.
- Official EPUBCheck 5.4.0 passed, including EPUB NCX navigation, embedded cover-image and ISBN/publisher metadata fixture.
- Independent qpdf/Poppler PDF proof validation passed.
- Mobile Playwright smoke suite: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18198631859, size 258,364 bytes.

This verifies the ISBN field/checksum rules, Lulu Bookstore-only vs Retail Distribution selector and associated metadata checks, EPUB OPF metadata export and prior cover/WQAC work as of 82b084d. The separate behavioural tests for all Lulu channel edge cases added immediately afterward are not included in this run and require a fresh CI result.


### Lulu channel-specific ISBN WQAC behaviour verified — 30 December 2026

GitHub Actions PR run 52649169503 completed successfully on commit `e46c653b0f5799f22fb99c4de439ea83e37a7ac39572c0e39bc50d166f192418`:
- Unit, architecture, export and gateway suite: 158 passed, 0 failed.
- Worker/ Durable Object validation and SQLite task lifecycle passed.
- Official EPUBCheck 5.4.0 and independent qpdf/Poppler PDF validation passed.
- Mobile Playwright smoke tests: 5 passed, 0 failed.
- Clean PWA package build/upload passed; artifact ID 18198672006, size 258,364 bytes.

This run includes behavioural tests for Lulu Bookstore-only (no ISBN required), missing Lulu channel (blocked), Lulu Retail Distribution (valid ISBN plus copyright metadata), and ISBN-10/13 checksum handling. It also verifies EPUB metadata export and all prior WQAC/publishing/cover updates. It remains a development artifact, not a final release; Android device and retailer ingestion tests remain outstanding.


### Direct touch/mouse cover-layer positioning — 30 December 2026

- Added pointer-based hit testing and direct dragging for text layers in the layered Cover Design Studio. Pointer events work for mouse and touch; touch action is captured on the canvas so a drag moves the selected layer rather than scrolling the page.
- Dragged layer coordinates are clamped to the canvas, persisted on pointer-up/cancel, and recorded in the project event log with truthful saved feedback. Existing manual X/Y controls remain available.
- Added a Playwright phone-viewport drag test plus architecture assertions, updated User Guide and advanced cache to writheon-shell-1.6.55. Current-head CI remains required.


### Authoritative Writheon logo source corrected — 31 December 2026

Karl supplied the correct logo image directly in the conversation. The exact original file is `1000059173.png`, 500 × 500 RGBA PNG, 51,140 bytes, SHA-256 `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`. It shows the black square, fine gold circular border, flowing gold W monogram, gold ornamental flourishes, blue Writheon script and white “Create☆Write☆Publish” tagline with gold dots. This source supersedes all earlier mistaken image identifications.

The uploaded original has been decoded and checksum-verified in the working container. It is not yet committed to the runtime repository or included in the PWA artifact. Do not use a derivative, redraw or substitute. Keep manifest icons empty and installation disabled until the exact binary is integrated and independently checksum-verified in the repository and clean release package. This correction does not change the release gate or claim a new CI pass.


## Release verification update — 31 December 2026

- Source commit tested: `fad7df58e47d785aa7a357e68fd4f2f75ffb28ef8d84da30f6ea6acd7b59cb2b`.
- GitHub Actions push run `52982416088` and pull-request run `52982421856` both completed successfully. Verified job steps include unit/architecture/export/gateway tests, Cloudflare Worker and Durable Object bundle validation, SQLite Durable Object lifecycle, official EPUBCheck 5.4.0, independent PDF semantic inspection, mobile Chromium smoke tests, clean PWA package build/upload, and isolated GitHub Pages preview deployment.
- Downloaded and inspected artifact `18336938444` (`Writheon-PWA-fad7df58.zip`): 203,264 bytes; SHA-256 `53dc73896a21ab0168dfa1fb6aa179039e6cc90b6173a3fcdc39b7b25dd13644`; 22 files.
- Artifact inspection confirms `manifest.webmanifest` still has `icons: []`; `INSTALL-ON-ANDROID.txt` explicitly states this build is not ready for home-screen installation and that the install prompt remains disabled. No approved logo asset is present in the archive. This is a deliberate fail-safe, not an install-ready release.
- Preview deployment success is not production deployment, Android device acceptance, live AI-provider validation, or publisher-certified print preflight. PR #3 remains open/draft; production branch untouched.
