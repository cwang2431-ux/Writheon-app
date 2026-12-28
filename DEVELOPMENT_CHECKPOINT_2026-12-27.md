# Writheon Development Checkpoint — 2026-12-27

## Purpose
Durable handover record. Continue the existing Writheon project on the designated working branch. Do not restart, replace the repository, merge PRs, or alter production without Karl's explicit approval.

## Active development baseline
- Repository: cwang2431-ux/Writheon-app
- Active branch: writheon-1.5.0-upload
- Latest branch head/package commit verified by CI: 4d9dc29b61158a02f911316e1dee15806a05beaf82e7b288225db691fdef5bf0
- Last substantive code commit: 108da637a1090e2a447d9134da50dad7fdde41455c492d820a5ea7d23bab036e
- GitHub Actions run 1413 / ID 52161338934: 43 tests passed, 0 failed.
- Release artifact: 17998005702
- Artifact name: Writheon-PWA-4d9dc29b61158a02f911316e1dee15806a05beaf82e7b288225db691fdef5bf0
- Artifact size: 205,181 bytes; retention: 90 days.
- Artifact SHA-256: 214d9a1b221a50bf83c81079d0b6cd053ce71e724d5ff12957f308ea09523b25
- The ZIP passed integrity verification. It contains a single clean PWA folder at archive root; no nested repository ZIP, tests or GitHub workflows.

## Verified corrective work
1. Home-screen JSON backup import accepts both event and input-element callers, reports file-read errors and resets the input for same-file re-selection. Browser UI test exports a backup, clears local project data, imports it through the home screen and verifies recovery.
2. New and prompt-created projects no longer hardcode Karl Wong as author. Existing project author fields remain unchanged.
3. Duplicate AutoPilot chapter-progress report removed.
4. Stage-completion audit logging writes to `project.core.registry.audit`; regression test verifies the audit event.
5. Revision-linked stage fingerprints cover the current 11 workflow stages and relevant brief, plan, Character Bible, manuscript, sections, editing, interior, pagination, cover, publishing profile, source and QAC inputs. Relevant changes return completed stages to Needs review.
6. Qualitative attestations are bound to the content reviewed. Later relevant changes clear the attestation.
7. Legacy completion flags without evidence are migrated once to Needs review. Project/manuscript content is preserved and a one-time notice explains the migration. Fingerprints are local change-detection identifiers, not cryptographic proofs.
8. Service-worker tests verify Writheon-only cache cleanup, offline image fallback and cached navigation fallback.
9. First-use browser test dismisses the welcome guide, creates a project via the visible UI control and navigates through the dashboard.
10. Clean PWA packaging script copies only runtime files and essential guides, verifies all HTML/service-worker/manifest asset references, excludes tests and temporary branding, and adds Android installation instructions.
11. Vercel preview configuration publishes only `dist/Writheon-PWA`; deployment instructions require keeping `main` as the Production Branch and using `writheon-1.5.0-upload` only as a Preview Deployment. No Vercel deployment has occurred.

## Verified test coverage
54 tests passed, 0 failed in run 1479. Coverage includes architecture, core workflow, secure gateway, workflow-integrity, service-worker, browser smoke and clean PWA packaging. The 390×844 Chromium test covers first-run guide interaction, visible UI project creation/navigation, local persistence, offline app-shell reopening, backup export and restore after local data removal. The packaging test verifies one-layer PWA files, required asset references, no test/dev files, Android installation instructions and safe Vercel preview configuration.

## Release/production branch protection
- The active branch remains separate from main. No merge, rebase, force-push or production deployment is authorized.
- Do not use GitHub Pages root as a preview. The separate `writheon-complete-build` branch has already run a Pages workflow that calls `actions/deploy-pages@v4` with `preview:false` and resolves to `https://cwang2431-ux.github.io/Writheon-app/`; the run successfully published candidate commit `97e4f1b...` to that root Pages URL, not an isolated preview. Do not rerun that job. Current live page content was not independently retrievable in this review.
- Vercel is the intended isolated preview route for this branch, with `main` remaining the Production Branch. The Vercel connector is not yet connected, so no preview is deployed.

## Read-only review of separate 1.6.0 candidate
- Branch: `writheon-complete-build`, latest inspected commit `97e4f1b204538a81362ca7bd5f9a8bd8b2b1c9843fddc1f404b30b9c6240419f`.
- It is a separate line 712 commits ahead and 226 behind the active 1.5.0 branch (diverged; not directly comparable to main); it is not the active branch designated for current work.
- Its latest inspected CI run 52144783478 succeeded with 146 main-suite tests, 1 Durable Object lifecycle test and 4 browser tests (151 total). It includes DOCX/EPUB manuscript export, a text-only PDF proof engine, local storage recovery, a Durable Object task queue, Web Push receiver code and a clean PWA packager.
- It still contains two hardcoded author defaults and two duplicate AutoPilot progress-report calls. It has per-report fingerprints (WQAC, book sections, cover, interior, pagination), but no equivalent global stage completion fingerprint system in `writheon-core`.
- Its README says preview, but the GitHub Pages job uses `preview:false` and publishes to the root Pages URL. Its Vercel instructions describe a safer route. No edits, merge or branch switch were made.
- Do not port the branch wholesale. If selected later, reconcile its advanced modules with the 1.5.0 fixes and tests deliberately.

## Remaining work
1. Completed: documentation-updated branch head passes all 54 tests (run 1479).
2. Obtain the user's Vercel connection/approval and create an isolated preview; keep `main` as production.
3. Install and test on physical Android: online load, install, reopen, offline, project create/edit/save, backup export/import, update flow, touch and responsive layout.
4. Continue the complete requirement audit against the original 1.0.0 source, the master record and historical 1.4 docs. Historical 1.1–1.3 source archives have not yet been located.
5. Expand dependency graph, source traceability, specialist QAC and independent Sheriff evidence.
6. Complete current publisher standards, local-printer recalculation, production DOCX/EPUB/interior PDF/full-wrap PDF, spine calculations and print preflight.
7. Complete layered Design Studio, end-to-end automated/hybrid departments, live Groq/OpenAI provider control, durable cloud task execution and cross-device sync.
8. Obtain publisher/print-shop acceptance before production-readiness claims.



## Separate 1.6 candidate — deployment and divergence audit (2026-12-27)
- Current candidate ref: `writheon-complete-build`, commit `97e4f1b204538a81362ca7bd5f9a8bd8b2b1c9843fddc1f404b30b9c6240419f`.
- A fresh GitHub compare against active `writheon-1.5.0-upload` reports the branches have **diverged**: candidate is 712 commits ahead and 226 commits behind the active branch. Earlier checkpoint language saying 710 ahead / 0 behind is stale. Do not merge, rebase, force-push, or port wholesale.
- Candidate CI run 52144783478 succeeded: main test suite 146/146, local Durable Object lifecycle 1/1, and mobile Chromium browser suite 4/4 (151 tests total). The candidate README says 117 tests and its release report says 74; those records are stale and must be reconciled before candidate release claims.
- **Confirmed deployment hazard:** the candidate workflow job named “Publish isolated Writheon preview website” completed successfully and its logs show `actions/deploy-pages@v4` with `preview: false`, creating a Pages deployment for commit `97e4f1b...` at `https://cwang2431-ux.github.io/Writheon-app/`. That is the repository's root Pages URL, not an isolated preview. The job may have replaced the content served at that address. Do not rerun this workflow or assume the current live page still contains 1.5.0. The current live content could not be independently fetched in this review.
- Candidate 1.6 has useful selective-port candidates: DOCX/EPUB export, text-only PDF proof engine, manuscript normalization, background chapter-task queue, SQLite Durable Object lifecycle/recovery, notification outbox and Web Push. These remain separate candidate code; do not claim they're in active 1.5.0.
- Candidate gateway is explicitly personal-use only. Its browser-held gateway token is extractable and is not multi-user authentication. Worker secrets must remain server-side; live Worker/Groq/VAPID configuration and real-device push delivery remain unverified.
- The active 1.5.0 line remains the controlled working branch. Its latest code/tested commit `4d9dc29...` passed run 1479 (54/54); subsequent commits in this branch only update audit/checkpoint documentation. Artifact 17998005702 was independently SHA-256 checked and passed ZIP integrity testing.

## Release truth
The 1.5.0 branch is a tested foundation with a clean deployable PWA package. It is not the completed Writheon blueprint. CI success does not prove physical Android compatibility, live provider security, full semantic QAC, print-production compliance or publisher acceptance.


## Continuation verification — 2026-12-27 20:01 UTC
The latest documentation-updated branch head `4d9dc29b61158a02f911316e1dee15806a05beaf82e7b288225db691fdef5bf0` passed GitHub Actions run 1479 (ID `52163593833`): 54 tests passed, 0 failed; Chromium mobile-sized/offline smoke test passed; clean PWA package built and uploaded. Artifact `17998005702`, 205,181 bytes, SHA-256 `214d9a1b221a50bf83c81079d0b6cd053ce71e724d5ff12957f308ea09523b25`. The archive was downloaded into the active workspace, SHA-256 independently recomputed, and `unzip -t` reported no errors. It contains 17 root-level runtime/documentation files, including `writheon-storage-1.0.0.js`; no nested archive.

The 1.5.0 application remains a tested foundation, not a finished publishing platform. The separate 1.6 candidate remains read-only and is not approved for deployment or merge.
