# Writheon Master Development Record — Addendum
Date: 2026-12-27
Repository: cwang2431-ux/Writheon-app
Branch: writheon-1.5.0-upload

This addendum supplements the cumulative Writheon Master Development Record retained in the ChatGPT Library. It does not replace the original blueprint or historical decisions.

## Verified code and release evidence
- Latest code commit verified by CI: `c044741541334e2c11a7ca138f6c49b12e5a6180679309d820b1e2cbed6781be`.
- GitHub Actions run 1479 / ID `52163593833`: 54 tests passed, 0 failed.
- Release artifact: `17998005702` (205,181 bytes; 90-day retention). (one-layer clean PWA package, 201,009 bytes).
- Artifact SHA-256: `214d9a1b221a50bf83c81079d0b6cd053ce71e724d5ff12957f308ea09523b25`.
- The artifact ZIP passed integrity verification and contains only runtime PWA files and essential guides, including the storage recovery module; no nested ZIP or test/dev files.
- Both ZIP integrity checks passed.
- Working branch is 114 commits ahead and 2 commits behind `main`. No merge/rebase/force-push or production deployment is authorized.

## Corrective work verified
1. Fixed home-screen JSON backup import: supports both event and input-element callers, reports file-read errors, and resets the file input for same-file re-selection. Browser test exports a backup, clears local project data, imports through the home screen and verifies project restoration.
2. Removed hardcoded Karl Wong author defaults from new and prompt-created projects. Existing project author fields remain unchanged.
3. Removed the duplicate AutoPilot chapter-progress report.
4. Fixed stage-completion audit logging to write into `project.core.registry.audit`.
5. Added revision-linked snapshots/fingerprints for the current 11 workflow stages. Relevant input changes invalidate completed-stage evidence and return stages to Needs review.
6. Bound qualitative editing/front-back matter/pagination attestations to the exact content reviewed.
7. Legacy completion flags without evidence are migrated once to Needs review; manuscript and project data remain intact. A one-time notice explains the migration. Fingerprints are local change-detection identifiers, not cryptographic proof.
8. Added service-worker tests for Writheon-only cache cleanup, offline image fallback and cached navigation fallback.
9. Strengthened first-use browser testing to dismiss the welcome guide, create a project through the visible control and navigate through the actual UI.

## Full 41-test coverage
The successful run includes architecture, core, secure gateway, workflow-integrity, service-worker and browser smoke tests. The 390×844 browser test covers first-run interaction, UI-driven project creation, local persistence, offline shell reopening, backup export and restore after local data removal.

## Deployment and Android status
- No isolated HTTPS preview has been deployed. Vercel configuration is prepared but the Vercel connector is not connected.
- No `gh-pages` branch or deployment workflow was found on `main`; Pages settings are not available through the current GitHub integration.
- Do not deploy the working branch to the existing Pages target because that could replace production.
- Vercel is the documented isolated preview route; the user must connect the Vercel integration and keep main as the Production Branch.
- Physical Android installation and acceptance remain outstanding.

## Remaining major work
- Complete the audit against Writheon 1.0.0 and all historical 1.1–1.4 artifacts, retaining every agreed requirement.
- Physical Android install/offline/update/recovery acceptance.
- Full dependency graph, source traceability and specialist QAC.
- Full publishing standards catalogue and local-printer recalculation.
- Production DOCX/EPUB/interior PDF/full-wrap cover PDF, spine calculations and print preflight.
- Complete layer-based Design Studio and end-to-end automated/hybrid department handoffs.
- Secure live Groq gateway, OpenAI provider, durable cloud task execution and cross-device sync.
- Publisher/print-shop acceptance.

## Next actions
1. Verify the documentation-updated branch head passes the same 41 tests.
2. Continue the historical-source-to-blueprint gap audit.
3. Obtain a separate HTTPS preview host without changing production, then run physical Android acceptance.
4. Continue bounded fixes with regression tests and durable checkpoints.

## Release truth
Writheon 1.5.0 is a tested foundation, not the completed blueprint. CI success does not prove physical Android compatibility, live provider security, full semantic QAC, print-production compliance or publisher acceptance.


## Additional read-only branch audit — 2026-12-27
A separate branch, `writheon-complete-build`, was inspected read-only. It is 710 commits ahead and 0 behind `main`, latest inspected commit `97e4f1b204538a81362ca7bd5f9a8bd8b2b1c9843fddc1f404b30b9c6240419f`. Its latest inspected CI run 52144783478 succeeded with 151 tests total (146 main-suite + 1 Durable Object lifecycle + 4 browser), official EPUBCheck 5.4.0 and independent qpdf/Poppler PDF proof checks. It includes DOCX/EPUB export, a text-only PDF proof engine, storage recovery, a Durable Object task queue and clean PWA packaging. It still has two hardcoded author defaults and duplicate AutoPilot progress calls; it has per-report fingerprints but not the global stage completion fingerprints implemented on the active 1.5.0 branch. No edits, merge or branch switch were made.

**Critical deployment warning:** the 1.6 candidate's workflow labelled “Publish isolated Writheon preview website” calls `actions/deploy-pages@v4` with `preview:false` and resolves to the root Pages URL `https://cwang2431-ux.github.io/Writheon-app/`. This is not an isolated preview and could replace the existing production site. Do not rerun that job. The 1.6 branch's Vercel instructions describe the safer route, but the Vercel integration is not connected. Continue on `writheon-1.5.0-upload` as previously designated unless Karl explicitly authorizes a branch change.


## Button wiring audit — 2026-12-27
A static scan found 140 authored button elements in the active 1.5.0 UI. All have an inline action handler or are explicitly disabled. A regression test now enforces this structural condition. This does not establish that every action succeeds end-to-end; physical Android acceptance remains required.


## Storage recovery and backup validation — 2026-12-27
The active 1.5.0 branch now loads its project database through `writheon-storage-1.0.0.js`. It distinguishes empty, valid, corrupt and inaccessible storage, normalizes legacy string chapters and numeric IDs, and preserves the exact raw corrupt value. The main database writer pauses on corrupt/unavailable storage; the user must download the original raw data before starting fresh. The recovery notice also offers a separate current-workspace backup. Backup imports are structurally validated, limited to 25 MB and preserve current local AI/gateway settings where absent. Prompt-template storage operations catch browser storage exceptions.

GitHub Actions run 1479 passed 54/54 tests, including seven storage unit tests, a phone-sized browser recovery test, guarded-writer static checks, and service-worker precache coverage. The one-layer artifact 17998005702 includes the new storage module. This is browser-local recovery, not cloud sync or guaranteed repair of arbitrary corrupted data.


**1.6 documentation-count discrepancy:** the inspected `writheon-complete-build` README reports 117 tests and its release report reports 92, while the latest inspected GitHub Actions run logs show 151 tests (146 main suite + 1 Durable Object lifecycle + 4 browser). Reconcile those records before treating that branch as a release candidate.


## Separate 1.6 candidate — deployment and divergence audit (2026-12-27)
- Current candidate ref: `writheon-complete-build`, commit `97e4f1b204538a81362ca7bd5f9a8bd8b2b1c9843fddc1f404b30b9c6240419f`.
- A fresh GitHub compare against active `writheon-1.5.0-upload` reports the branches have **diverged**: candidate is 712 commits ahead and 226 commits behind the active branch. Earlier checkpoint language saying 710 ahead / 0 behind is stale. Do not merge, rebase, force-push, or port wholesale.
- Candidate CI run 52144783478 succeeded: main test suite 146/146, local Durable Object lifecycle 1/1, and mobile Chromium browser suite 4/4 (151 tests total). The candidate README says 117 tests and its release report says 74; those records are stale and must be reconciled before candidate release claims.
- **Confirmed deployment hazard:** the candidate workflow job named “Publish isolated Writheon preview website” completed successfully and its logs show `actions/deploy-pages@v4` with `preview: false`, creating a Pages deployment for commit `97e4f1b...` at `https://cwang2431-ux.github.io/Writheon-app/`. That is the repository's root Pages URL, not an isolated preview. The job may have replaced the content served at that address. Do not rerun this workflow or assume the current live page still contains 1.5.0. The current live content could not be independently fetched in this review.
- Candidate 1.6 has useful selective-port candidates: DOCX/EPUB export, text-only PDF proof engine, manuscript normalization, background chapter-task queue, SQLite Durable Object lifecycle/recovery, notification outbox and Web Push. These remain separate candidate code; do not claim they're in active 1.5.0.
- Candidate gateway is explicitly personal-use only. Its browser-held gateway token is extractable and is not multi-user authentication. Worker secrets must remain server-side; live Worker/Groq/VAPID configuration and real-device push delivery remain unverified.
- The active 1.5.0 line remains the controlled working branch. Its latest code/tested commit `4d9dc29...` passed run 1479 (54/54); subsequent commits in this branch only update audit/checkpoint documentation. Artifact 17998005702 was independently SHA-256 checked and passed ZIP integrity testing.
