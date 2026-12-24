WRITHEON 1.4.0 — SHARED WORKFLOW + SECURE THIRD-PARTY GATEWAY FOUNDATION

This is a new, separately packaged version based on the saved 1.3.1 archive. Earlier versions are preserved.

NEW IN 1.4.0
- Shared Project Core schema advanced to 1.4.0.
- Synchronizes legacy project metadata, outline, character/narrative plans, front/back matter, production state and imported cover artwork into the shared project record during saves.
- Adds a workflow tracker that reads actual saved outputs and points to the next incomplete stage. It does not claim a stage is complete merely because a page was opened.
- Adds a deterministic WQAC baseline report and records its status in the shared project core.
- Adds a secure Groq gateway option. The supplied Cloudflare Worker keeps GROQ_API_KEY server-side and exposes only model listing and non-streaming chat completions.
- Adds THIRD_PARTY_SETUP.md with step-by-step hosting, Worker deployment, secret setup, origin allowlisting, Writheon connection, tests and troubleshooting.
- Updates offline User Guide content and version labels.

IMPORTANT LIMITATIONS
- WQAC in this build is a structural baseline, not the full independent semantic/factual/legal/plagiarism/subject-matter/print-preflight validator in the Writheon Integrity Charter. It cannot certify a book error-free.
- Workflow tracking is a shared-state foundation; not every department has been converted to a complete automated handoff.
- Secure gateway code is included but not deployed or connected to Karl's accounts. User setup and live tests are required.
- Gateway is for personal testing; it has no user authentication, per-user quotas, or multi-tenant abuse controls.
- Projects remain in local browser storage; no cloud sync, cross-device persistence or durable background queue.
- No production-ready KDP interior PDF, EPUB, hardcover/paperback full-wrap PDF, printer email attachment delivery, or platform submission is claimed.
- Existing cover workspace still imports artwork and composes a preview; it is not yet a full editable layered print-cover editor.

TESTING STATUS
- To be run after implementation: HTML/JS syntax, Worker syntax, manifest JSON, service-worker syntax, ZIP integrity, source consistency and static audit.
- Not performed here: deployment to Cloudflare, Groq account authentication, live AI generation, Android Chrome, speech, printer, KDP Previewer, EPUBCheck, PDF preflight or cross-device tests.

DATA SAFETY
- Existing local project database key is retained for compatibility.
- Migration to the 1.4.0 shared core is additive; nevertheless export a backup before opening valuable projects.
- Keep all previous archives unchanged.

TEST REPORT
- 10 automated Node tests passed. Static syntax and HTML audits passed.
- Chromium headless startup timed out in this environment; no visual or real-device test is claimed.
- See RELEASE_TEST_REPORT.txt and FEATURE_STATUS.txt.
