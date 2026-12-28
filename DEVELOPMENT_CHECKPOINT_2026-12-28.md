# Writheon Development Checkpoint — 2026-12-28

## Purpose and continuation rules
This is the current durable handover. Continue the existing project; do not restart the repository or replace its history. Preserve the approved product blueprint and prior decisions. Do not merge, rebase, force-push, switch to the separate candidate branch, or deploy to production without Karl's explicit approval.

## Active source and verification baseline
- Repository: `cwang2431-ux/Writheon-app`
- Controlled working branch: `writheon-1.5.0-upload`
- Source commit tested successfully: `45badfcd7a5c2ac73f0700a9915500dd55ed7f1cab9b33554a9e77d9c9d65197`
- GitHub Actions workflow: Writheon 1.5.0 Tests
- Successful run: **1610**, run ID `52233529554`
- Result: **88/88 automated tests passed**, zero failures.
- Additional CI checks: Wrangler 4.177.0 Worker/SQLite Durable Object dry-run passed; local Wrangler test verified Durable Object task persistence across a process restart; Playwright verified chapter-task completion after closing/reopening Writheon and protection of both saved and unsaved newer manual edits; official EPUBCheck **5.4.0** fixture validation reported zero errors/warnings; clean PWA folder build and artifact upload passed.
- Artifact ID: `18024143714`
- Artifact name: `Writheon-PWA-45badfcd7a5c2ac73f0700a9915500dd55ed7f1cab9b33554a9e77d9c9d65197`
- Artifact size: **240,302 bytes**
- Artifact SHA-256: `71fd66e23d1545f801b25839a8d196ea3423c6f023e12941802bc6b4a2bcf604`
- Artifact was downloaded into the working environment and independently verified: SHA-256 matched GitHub's digest; `unzip -t` reported no errors. It contains 23 deployable files at archive root, including frontend files, the Cloudflare Worker, Web Push dependency and Wrangler Durable Object configuration; no nested ZIP, tests or development workflow files.
- Documentation-only commits were subsequently added to this branch to update the README, feature status, changelog and requirement evidence. The source commit above is the exact commit represented by the verified artifact. Check the latest branch head and CI run before further source changes.

## Work completed in this continuation
1. Integrated a dependency-free DOCX/EPUB 3 manuscript export engine into the active 1.5.0 app.
2. Added Export & Publish controls for editable Word (.docx) and reflowable ebook (.epub) downloads.
3. Added pre-download package validation, including required package parts and CRC integrity checks.
4. Added the export engine to the service-worker shell cache and clean PWA runtime package; cache version is now `writheon-shell-1.5.7`, including the local notification manager.
5. Added unit tests, architecture checks, browser download tests and an EPUBCheck fixture generator.
6. Added official EPUBCheck 5.4.0 validation to GitHub Actions.
7. Fixed the malformed `async async function` export-handler declaration that prevented the browser app from parsing.
8. Corrected Playwright filename assertions, the guide wait timeout signature and the browser test's service-worker cache expectation.
9. Corrected shell line continuations in the EPUBCheck download step.
10. Updated README, feature-status files, changelog and the requirement traceability matrix with the verified evidence.
11. Ported the personal-use Cloudflare Worker Durable Object queue, Web Push cryptography module and Wrangler SQLite migration to the active branch.
12. Integrated Writer chapter-task submit/poll/recovery/cancel flow with idempotency keys and local task records; added a source fingerprint guard so late results never overwrite newer manual writing.
13. Added Worker unit tests, Web Push cryptography tests, a local SQLite Durable Object process-restart test, and a browser test for background completion after app closure and safe result recovery.
14. Added a manual Worker-only deployment workflow file and documented that GitHub's Actions UI requires a workflow_dispatch definition on the default branch; no deployment was run.

## Export scope and limitations
- DOCX and EPUB are editable/reflowable **manuscript interchange exports**.
- They are not certified print interiors, complete professional typesetting, print-ready PDFs, publisher preflight clearance or a guarantee of KDP/IngramSpark/Lulu acceptance.
- Official EPUBCheck validation currently validates the generated CI fixture. Do not claim every possible user manuscript has passed EPUBCheck; the app's own structural/CRC checks run before each download.

## Release and deployment controls
- No production deployment was performed by this continuation.
- No isolated HTTPS preview has been deployed.
- Keep `main` as the production branch. Use only an isolated preview route after the user explicitly authorizes and the required hosting integration is connected.
- Do not run the separate candidate branch's GitHub Pages deployment workflow. It used `actions/deploy-pages@v4` with `preview:false` and targets the repository root Pages URL, not an isolated preview.
- No physical Android acceptance has been performed in this continuation.

## Separate candidate branch
- `writheon-complete-build` remains separate and divergent from the active 1.5.0 branch (last confirmed compare: 712 commits ahead and 226 behind active).
- Do not merge/rebase/force-push or port it wholesale. Candidate background-task queue, Durable Object lifecycle and Web Push primitives were selectively ported and locally verified on the active branch. Candidate PDF proof work remains unported.
- Candidate gateway uses a browser-held personal token and is not multi-user safe. Live Worker/Groq/VAPID configuration and push delivery have not been proven.

## Remaining work — ordered
1. Confirm current branch head and latest CI after documentation-only commits.
2. Arrange an isolated HTTPS preview without touching production; then perform physical Android Chrome installation and acceptance: install, launch, reopen, offline, update, project create/edit/save, DOCX/EPUB/JSON downloads, backup restore, corrupted-storage recovery and touch/responsive checks.
3. Continue the full requirement audit against the original blueprint and historical 1.0–1.4 sources; do not mark undocumented or untested requirements complete.
4. Continue source/dependency traceability, specialist QAC, semantic/factual/originality/legal/science checks and independent Sheriff evidence.
5. Complete production interior PDF/typesetting, full-wrap cover PDF, spine calculations, font embedding, publisher-specific preflight and print-shop acceptance.
6. Obtain explicit deployment approval; configure VAPID secrets if closed-app alerts are wanted; live-test Worker/Groq and Android push delivery. Cross-device project sync remains separate work.
7. Obtain publisher/print-shop acceptance before making production-readiness claims.

## Truthful release statement
The active 1.5.0 source commit listed above passed 79 automated tests, Wrangler Worker/DO validation, local Durable Object restart persistence, background-task browser recovery, official EPUBCheck 5.4.0 fixture validation and clean PWA packaging. The artifact is independently verified. Writheon is still an incremental foundation, not completion of the full blueprint, not a certified print-production system, and not yet accepted on a physical Android device or deployed to production.
