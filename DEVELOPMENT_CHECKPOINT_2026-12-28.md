# Writheon Development Checkpoint — 2026-12-28

## Purpose and continuation rules
This is the current durable handover. Continue the existing project; do not restart the repository or replace its history. Preserve the approved product blueprint and prior decisions. Do not merge, rebase, force-push, switch to the separate candidate branch, or deploy to production without Karl's explicit approval.

## Active source and verification baseline
- Repository: `cwang2431-ux/Writheon-app`
- Controlled working branch: `writheon-1.5.0-upload`
- Source commit tested successfully: `474727cd1061ddd1422a1b8b6f4eceaf29755f57ed094324110e3f97c63b1f7c`
- GitHub Actions workflow: Writheon 1.5.0 Tests
- Successful run: **1514**, run ID `52224954959`
- Result: **61/61 automated tests passed**, zero failures.
- Additional CI checks: official EPUBCheck **5.4.0** fixture validation passed; clean PWA folder build passed; artifact upload passed.
- Artifact ID: `18020743804`
- Artifact name: `Writheon-PWA-474727cd1061ddd1422a1b8b6f4eceaf29755f57ed094324110e3f97c63b1f7c`
- Artifact size: **212,018 bytes**
- Artifact SHA-256: `82782e0db5370f71b86baac7d5da8ebee035754e03982a1b947c09ab674ea69b`
- Artifact was downloaded into the working environment and independently verified: SHA-256 matched GitHub's digest; `unzip -t` reported no errors. It contains 18 runtime/documentation files at archive root, with no nested ZIP, tests or development workflow files.
- Documentation-only commits were subsequently added to this branch to update the README, feature status, changelog and requirement evidence. The source commit above is the exact commit represented by the verified artifact. Check the latest branch head and CI run before further source changes.

## Work completed in this continuation
1. Integrated a dependency-free DOCX/EPUB 3 manuscript export engine into the active 1.5.0 app.
2. Added Export & Publish controls for editable Word (.docx) and reflowable ebook (.epub) downloads.
3. Added pre-download package validation, including required package parts and CRC integrity checks.
4. Added the export engine to the service-worker shell cache and clean PWA runtime package; cache version is now `writheon-shell-1.5.6`.
5. Added unit tests, architecture checks, browser download tests and an EPUBCheck fixture generator.
6. Added official EPUBCheck 5.4.0 validation to GitHub Actions.
7. Fixed the malformed `async async function` export-handler declaration that prevented the browser app from parsing.
8. Corrected Playwright filename assertions, the guide wait timeout signature and the browser test's service-worker cache expectation.
9. Corrected shell line continuations in the EPUBCheck download step.
10. Updated README, feature-status files, changelog and the requirement traceability matrix with the verified evidence.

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
- Do not merge/rebase/force-push or port it wholesale. Candidate background-task queue, Durable Object lifecycle, Web Push and PDF proof work remain unverified on the active branch.
- Candidate gateway uses a browser-held personal token and is not multi-user safe. Live Worker/Groq/VAPID configuration and push delivery have not been proven.

## Remaining work — ordered
1. Confirm current branch head and latest CI after documentation-only commits.
2. Arrange an isolated HTTPS preview without touching production; then perform physical Android Chrome installation and acceptance: install, launch, reopen, offline, update, project create/edit/save, DOCX/EPUB/JSON downloads, backup restore, corrupted-storage recovery and touch/responsive checks.
3. Continue the full requirement audit against the original blueprint and historical 1.0–1.4 sources; do not mark undocumented or untested requirements complete.
4. Continue source/dependency traceability, specialist QAC, semantic/factual/originality/legal/science checks and independent Sheriff evidence.
5. Complete production interior PDF/typesetting, full-wrap cover PDF, spine calculations, font embedding, publisher-specific preflight and print-shop acceptance.
6. Continue end-to-end automated/hybrid department handoffs, secure provider control, durable cloud tasks, pause/resume, notifications and cross-device sync.
7. Obtain publisher/print-shop acceptance before making production-readiness claims.

## Truthful release statement
The active 1.5.0 source commit listed above passed 61 automated tests, official EPUBCheck 5.4.0 fixture validation and clean PWA packaging. The artifact is independently verified. Writheon is still an incremental foundation, not completion of the full blueprint, not a certified print-production system, and not yet accepted on a physical Android device or deployed to production.
