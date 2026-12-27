# Writheon Master Development Record — Addendum
Date: 2026-12-27
Repository: cwang2431-ux/Writheon-app
Branch: writheon-1.5.0-upload

This addendum supplements the cumulative Writheon Master Development Record retained in the ChatGPT Library. It does not replace the original blueprint or historical decisions.

## Verified code and release evidence
- Latest code commit verified by CI: `b6ad991e4f312b56315fc789daf77bef7d26392b988ba1b6b5291544d38f7f87`.
- GitHub Actions run 1372 / ID `52159864961`: 41 tests passed, 0 failed.
- Release artifact: `17996396376`.
- Outer artifact SHA-256: `2857dc94e005e601e40f95ca281378e206e0329fff01e00b9b35b14a9eee386d`.
- Nested phone package ZIP SHA-256: `dd2c6c68b15ed8ba4db86ea86973ac372b53c7cda42bb1ba85852995a32f2c03`.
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
- No isolated HTTPS preview has been deployed.
- No `gh-pages` branch or deployment workflow was found on `main`; Pages settings are not available through the current GitHub integration.
- Do not deploy the working branch to the existing Pages target because that could replace production.
- A Render integration was suggested as a possible isolated static-host route; it requires the user's explicit connection/approval.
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
