# Writheon Master Development Record — Addendum
Date: 2026-12-28
Repository: cwang2431-ux/Writheon-app
Working branch: writheon-1.5.0-upload

This addendum supplements the original Writheon blueprint and cumulative master development record. It does not replace historical requirements or earlier decision records.

## Verified DOCX/EPUB implementation
- Integrated dependency-free manuscript export engine: `writheon-export-1.6.0.js`.
- Export & Publish exposes editable DOCX and reflowable EPUB 3 manuscript downloads.
- Before download, the app validates package structure, required parts and CRC integrity.
- Export engine is included in the service-worker shell cache and clean PWA package. Shell cache version: `writheon-shell-1.5.7`; includes the notification manager and Web Push handlers.
- Browser tests exercise actual DOCX and EPUB downloads and verify their ZIP signatures and filename extensions.
- Official EPUBCheck 5.4.0 is installed in CI and validates a generated EPUB fixture.
- Scope warning: these are manuscript interchange exports, not certified print interiors, publisher-ready typesetting or guaranteed platform acceptance.

## Current CI and artifact evidence
- Source commit: `fc345e09c763f050d580e77566368490d1052b48d7a4efe33d346d58d40c317e`.
- GitHub Actions run 1610 / ID `52233529554`: **88/88 tests passed**; Wrangler 4.177.0 Worker/DO dry-run, local SQLite Durable Object restart persistence, background-task browser recovery, official EPUBCheck 5.4.0 fixture validation (zero errors/warnings), clean PWA packaging and artifact upload all passed.
- Artifact ID: `18024143714`; size: 240,302 bytes.
- SHA-256: `71fd66e23d1545f801b25839a8d196ea3423c6f023e12941802bc6b4a2bcf604`.
- Artifact independently downloaded and verified against the digest; ZIP integrity check reported no errors.
- Archive contains 21 deployable files at the root, including the Worker, Web Push dependency and Wrangler configuration, without a nested ZIP or development/test files.

## Persistent background task executor
- Ported the Cloudflare Worker class `WritheonTaskQueue`, backed by SQLite Durable Object storage and alarms, with authenticated task routes and a Wrangler migration.
- Integrated Writer chapter generation in personal Worker mode with task submit, polling, idempotency-key recovery, queued-only cancellation and reconnect/reopen result recovery. Direct mode remains foreground-only.
- Added chapter-source fingerprint protection; a late AI result is preserved for review if the original chapter has changed or moved, and does not overwrite newer user writing.
- Added conservative retry semantics: bounded retry only for explicit HTTP 429; network failures, HTTP 5xx and expired leases are treated as potentially ambiguous outcomes and not automatically resubmitted.
- Added Web Push cryptography, local notification history, permission controls, device registration/removal, VAPID status checks and service-worker push/click handling. Playwright verifies registration/removal; unit tests verify local history, VAPID key generation and scope-safe notification handling. Live delivery remains conditional on VAPID secrets and physical-device acceptance.
- Automated evidence includes task queue unit tests, browser close/reopen recovery, newer-edit protection and a local Wrangler SQLite persistence test across process restart.
- Task prompts/results are stored in Cloudflare Durable Object storage for recovery; the cleanup policy targets terminal records older than 30 days. This personal token-based gateway is single-owner only, not a public multi-user backend.

## Corrective defects resolved
1. Removed an extra `async` token in the export handler that prevented browser script parsing.
2. Corrected Playwright filename regular expressions for DOCX and EPUB downloads.
3. Corrected Playwright's `waitForFunction` timeout argument so the five-second timeout is applied as options.
4. Updated the browser smoke test's service-worker cache expectation to 1.5.6.
5. Corrected doubled shell line-continuation characters in the EPUBCheck download command.

## Deployment and acceptance status
- No production website or Worker deployment was performed.
- No isolated HTTPS preview has been deployed.
- No physical Android acceptance, live AI-provider validation, live Cloudflare Worker validation, Web Push delivery, publisher acceptance or print-shop acceptance is claimed.
- The separate `writheon-complete-build` candidate remains divergent and must not be merged or deployed wholesale. Its Pages workflow is unsafe as an isolated-preview workflow because it deploys with `preview:false` to the repository root Pages URL.

## Continuation priorities
1. Verify the latest active-branch head and CI after documentation-only updates.
2. Obtain authorized isolated HTTPS preview hosting, then perform physical Android acceptance.
3. Continue the original blueprint and historical-source gap audit.
4. Obtain explicit approval for Worker deployment; configure VAPID secrets and live-test Android push; test live Groq execution and Cloudflare account limits.
5. Complete semantic/specialist QAC, source traceability, production typesetting and print preflight.
6. Maintain evidence-linked requirement status; do not claim full completion based on static checks or a single CI fixture.
