# Writheon Master Development Record — Addendum
Date: 2026-12-28
Repository: cwang2431-ux/Writheon-app
Working branch: writheon-1.5.0-upload

This addendum supplements the original Writheon blueprint and cumulative master development record. It does not replace historical requirements or earlier decision records.

## Verified DOCX/EPUB implementation
- Integrated dependency-free manuscript export engine: `writheon-export-1.6.0.js`.
- Export & Publish exposes editable DOCX and reflowable EPUB 3 manuscript downloads.
- Before download, the app validates package structure, required parts and CRC integrity.
- Export engine is included in the service-worker shell cache and clean PWA package. Shell cache version: `writheon-shell-1.5.6`.
- Browser tests exercise actual DOCX and EPUB downloads and verify their ZIP signatures and filename extensions.
- Official EPUBCheck 5.4.0 is installed in CI and validates a generated EPUB fixture.
- Scope warning: these are manuscript interchange exports, not certified print interiors, publisher-ready typesetting or guaranteed platform acceptance.

## Exact CI and artifact evidence
- Source commit: `474727cd1061ddd1422a1b8b6f4eceaf29755f57ed094324110e3f97c63b1f7c`.
- GitHub Actions run 1514 / ID `52224954959`: **61/61 tests passed**; EPUBCheck 5.4.0 validation, clean PWA packaging and artifact upload also passed.
- Artifact ID: `18020743804`; size: 212,018 bytes.
- SHA-256: `82782e0db5370f71b86baac7d5da8ebee035754e03982a1b947c09ab674ea69b`.
- Artifact independently downloaded and verified against the digest; ZIP integrity check reported no errors.
- Archive contains 18 runtime/documentation files at the root, without a nested ZIP or development/test files.

## Corrective defects resolved
1. Removed an extra `async` token in the export handler that prevented browser script parsing.
2. Corrected Playwright filename regular expressions for DOCX and EPUB downloads.
3. Corrected Playwright's `waitForFunction` timeout argument so the five-second timeout is applied as options.
4. Updated the browser smoke test's service-worker cache expectation to 1.5.6.
5. Corrected doubled shell line-continuation characters in the EPUBCheck download command.

## Deployment and acceptance status
- No production deployment was performed.
- No isolated HTTPS preview has been deployed.
- No physical Android acceptance, live AI-provider validation, live Cloudflare Worker validation, Web Push delivery, publisher acceptance or print-shop acceptance is claimed.
- The separate `writheon-complete-build` candidate remains divergent and must not be merged or deployed wholesale. Its Pages workflow is unsafe as an isolated-preview workflow because it deploys with `preview:false` to the repository root Pages URL.

## Continuation priorities
1. Verify the latest active-branch head and CI after documentation-only updates.
2. Obtain authorized isolated HTTPS preview hosting, then perform physical Android acceptance.
3. Continue the original blueprint and historical-source gap audit.
4. Build the missing durable background execution, checkpoints, retries, notifications and reconnect/resume workflow with a secure server-side design.
5. Complete semantic/specialist QAC, source traceability, production typesetting and print preflight.
6. Maintain evidence-linked requirement status; do not claim full completion based on static checks or a single CI fixture.
