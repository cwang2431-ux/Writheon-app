# Writheon 1.5.0 Requirement-to-Evidence Matrix — Baseline 2026-12-27

## Scope and status rules
This is the first evidence-based audit baseline for the existing 1.5.0 branch. It is not a declaration that the full Writheon blueprint has been audited or completed. The architecture document's consolidated requirements remain authoritative.

- **Implemented + automated evidence**: implementation is present and a relevant automated test exists.
- **Implemented, not fully verified**: source/UI path exists, but no complete integration, device, or production evidence.
- **Partial**: only a limited baseline or subset exists.
- **Not implemented**: source/docs explicitly identify the capability as absent.
- **Not certified**: functionality may exist, but the evidence required for the claimed production use does not.

## Matrix

| ID | Requirement area | Current evidence | Status | Remaining acceptance evidence |
|---|---|---|---|---|
| GOV-01 | Shared project record and additive migration | `writheon-core-1.5.0.js`, `ensureProjectCore` in `index.html`; test: legacy key/schema migration | Implemented + automated evidence | Test migration against representative real 1.4.0 project backups; prove no field/data loss |
| GOV-02 | Central Writheon Brain coordinating departments, tasks, checkpoints and resume | Local workflow orchestration and stage event log exist; no durable server task queue | Partial | Define service boundaries, recovery semantics, task ownership, retry/resume and offline fallback |
| GOV-03 | Dependency/change-impact engine | Revision-linked snapshots/fingerprints now cover the current 11 workflow stages and relevant brief, plan, manuscript, sections, profile, design, pagination, cover, source and QAC inputs; changes invalidate affected completed stages | Partial | Expand the dependency graph to every department, specialist artifact, asset and output; verify all recalculation and QAC handoffs |
| GOV-04 | QAC as independent release authority | Structural WQAC baseline; stage gate explicitly requires full platform validation | Partial / not certified | Semantic, factual, originality, legal, math, science, accessibility and production validators with evidence |
| GOV-05 | Independent Sheriff oversight | Local consistency audit checks available QAC/stage evidence; code/docs state it is not tamper-proof | Partial | Protected append-only audit storage, independent execution boundary, adversarial tamper tests |
| GOV-06 | Integrity Charter, approvals and controlled exceptions | Architecture documents principles; local event/approval fields exist | Partial | Formal enforceable rules, exception taxonomy, role/approval model and tests |
| PROJ-01 | Fiction/nonfiction/educational/technical/reference/math project types | UI exposes several categories and editing modes; full domain-specific workflow is not evidenced | Partial | Project-type acceptance suite and distinct requirements/validators for each type |
| PROJ-02 | Fiction Character Bible | Manual structured character profiles save to shared project; automated baseline test exists | Implemented, not fully verified | Validate prompt injection, continuity across chapters, edits, multiple characters and recovery |
| PROJ-03 | Narrative POV, narrator, tense and knowledge scope | Manual controls save to project and are passed into prompts; automated baseline test exists | Implemented, not fully verified | Test scene/chapter switching, hybrid POV, knowledge-boundary enforcement and continuity |
| PROJ-04 | Originality and anti-repetition controls | No real plagiarism/similarity service; local heuristics cannot certify originality | Not implemented / not certified | Integrate a disclosed licensed similarity service or explicitly scope the feature; test repeat detection |
| PROJ-05 | Research/source traceability and citation integrity | No complete claim-to-source register or citation validation demonstrated | Not implemented / not certified | Source register, claim links, citation validation, quote/page verification and fabricated-source tests |
| PROJ-06 | Mathematics/science specialist validation | Categories exist, but independent calculation/domain validation is not present in the 1.5.0 evidence | Not implemented / not certified | Independent calculation engine, unit/notation checks, worked-solution tests and specialist review |
| PROJ-07 | Front matter/back matter and personal details | Stage and shared project fields exist; some qualitative completion uses user attestation | Partial | Validate all section types, ordering, required metadata and no fabricated personal material |
| PUB-01 | Select destination/product early and drive downstream requirements | Offline publishing profile save validates destination/format pairing; automated test exists | Implemented + automated evidence | End-to-end downstream change-impact and profile-specific workflow tests |
| PUB-02 | Current sourced standards by platform/product/options | Cached starter rules for selected KDP, IngramSpark and Lulu products; source links and manual verification policy | Partial | Complete platform/locale/trim/paper/ink/binding catalogue, freshness checks and official-source review |
| PUB-03 | Full layer-based Design Studio | Manual front-cover canvas supports image import, sizing, fit/background/text and PNG export | Partial | Layers, object selection, masks, typography, effects, templates, undo/redo, licensed asset library and AI artwork |
| PUB-04 | Full print-wrap PDF and spine calculation | Current canvas exports front-cover PNG only; source explicitly disclaims print-wrap output | Not implemented | Full-wrap engine, exact product spine calculations, barcode/safe zones, bleed and preflight |
| PUB-05 | Production DOCX/EPUB/interior PDF | Editable DOCX and reflowable EPUB 3 manuscript exporters are implemented; browser download smoke tests pass; package structure/CRC checks pass; official EPUBCheck 5.4.0 fixture validation passes in CI run 1514 | Partial / not certified | Full print-interior typesetting, pagination/layout fidelity, font embedding, publisher-specific metadata/preflight and KDP/print-shop acceptance remain outstanding |
| PUB-06 | Separate validated interior and cover deliverables | UI has manuscript exports and a separate front-cover PNG; full production files absent | Partial | Correct distinct production outputs with manifest and cross-file consistency validation |
| PUB-07 | Automated/hybrid Prompt-to-Publishing handoffs | Guided workflow and AI-assisted writing paths exist; full department handoffs are explicitly unfinished | Partial | End-to-end task orchestration, artifacts, handoff contracts, retries and approval gates |
| OFF-01 | Offline app shell and PWA install assets | Service worker, manifest, SVG/PNG icons; Chromium mobile-sized offline reload test passes | Implemented + automated evidence | Physical Android Chrome installation and repeat offline acceptance |
| OFF-02 | Offline manual project work | Local project storage and manual screens exist; offline shell test covers app reopening, not every manual workflow | Implemented, not fully verified | Offline create/edit/save/export/restore tests across all manual departments |
| OFF-03 | Local autosave and project backup/restore | Chromium UI test exports a JSON backup, clears local project data, then restores the project through the home-screen Import backup control; import handler supports both event and input-element callers | Implemented + automated UI evidence | Large-project, corrupted-file, duplicate/conflict, migration and physical Android recovery tests |
| OFF-04 | Cross-device sync and conflict resolution | Docs state projects do not sync between devices; cloud storage absent | Not implemented | Secure authenticated sync, conflict resolution, encryption/privacy controls and recovery tests |
| OFF-05 | Background task persistence and reconnect/resume | No durable cloud queue; AI calls are not a persistent task service | Not implemented | Server-side task queue, checkpoints, notifications, retries, pause/resume and reconnect tests |
| UX-01 | Stage-by-stage Continue, progress and checkpoint | Local stage register, Continue action, validation messages and event log exist; tests cover workflow state | Implemented, not fully verified | Test every stage and all project types, backward navigation and dependency revalidation |
| UX-02 | Completion gate must not overclaim readiness | Current stage gate requires fullPlatformValidation; code blocks final completion without it | Implemented baseline + automated evidence | Test every attempted bypass and all permitted-exception paths |
| UX-03 | User Guide and FAQ | In-app guide and offline FAQ are present; documentation test exists | Implemented, not fully verified | Verify every control, current workflow, settings and warnings against actual UI |
| UX-04 | Voice guide and book narration | Voice Studio, device voice selection and read-aloud controls exist in UI | Partial / not device-certified | Android/Desktop voice availability, pause/resume/stop, speed/volume, guide voice separation and dictation tests |
| UX-05 | Department automated/manual modes and status guidance | Guided stages and some manual controls exist; complete department mode parity is not evidenced | Partial | Per-department mode contracts, status lifecycle, error states and user acceptance |
| AI-01 | Groq manuscript author and secure gateway | Groq gateway starter and request validation tests exist; no live Worker/provider test | Implemented foundation; not live-verified | Deploy Worker privately, verify secrets/CORS/auth/rate limits and live end-to-end generation |
| AI-02 | OpenAI provider and multi-provider control centre | Docs explicitly say OpenAI integration/provider registry are absent | Not implemented | Secure provider registry, credential management, capability/quota/cost/privacy controls and tests |
| AI-03 | Safe model failover and quota handling | Some provider routing exists; full authorised failover and durable pause/resume not demonstrated | Partial / not certified | Explicit user permissions, provider continuity checks, quota/error handling and no silent model switch |
| DEP-01 | Preserve current live site and deploy verified releases only | Working branch is isolated; no deployment of this branch is claimed | Not deployed / not verified | Inspect Pages configuration, create isolated HTTPS preview, verify rollback and preserve production URL |
| DEP-02 | Physical Android and publisher acceptance | No physical-device, KDP Previewer, print-shop or publisher acceptance evidence | Not certified | Real-device test record and external production acceptance evidence |

## Verified automated test evidence
Latest inspected source commit: `06802581bd5a6c6453ff731ee2f94d0942e0f832f2924f7b4d3ef3fa7760b24e`.

GitHub Actions run `52011662070` (run number 73) completed successfully. Its job log reports 30 tests passed and 0 failed, including a Chromium 390×844 smoke test for app boot, identity, dashboard navigation, manifest/icon retrieval, service-worker installation, offline app-shell reopening, local project creation/persistence, and phone-sized horizontal-overflow checks. The subsequent commit `4157e149956223986fe9853c805f73b940e72e682f500fd34b6fe982b5e33e9d` adds this checkpoint and matrix documentation only; rerun CI after future code changes.

## Audit conclusions
1. The current release is a credible tested PWA foundation, not the full Writheon publishing platform.
2. The largest release blockers are full QAC, complete publisher standards, production interior/cover exports, full Design Studio, durable AI task orchestration, secure live provider integration, cross-device sync, and physical Android/publisher acceptance.
3. Several important manual foundations exist (backup import/export, voice narration, local workflow, Character Bible, publishing profile and cover PNG). These must be tested end-to-end rather than counted as fully complete from UI presence alone.
4. Do not merge this branch into `main` or deploy it to the production Pages site until branch divergence is reconciled and the preview/device acceptance path is established.

## Next audit sequence
1. Inspect GitHub Pages configuration and establish a separate HTTPS preview without modifying production.
2. Perform physical Android installation and acceptance: first online load, install, reopen, offline, create/edit/save, close/reopen, export backup, import recovery, update flow and responsive layout.
3. Audit every workflow screen and control against the blueprint; add automated tests for uncovered paths.
4. Fix only evidenced defects, one bounded change at a time; rerun all CI checks and record each commit.
5. Expand specialist QAC and production exporters only with independently testable validators and real publisher acceptance.


## Corrective implementation update — 2026-12-27

| ID | Requirement area | Current evidence | Status | Remaining acceptance evidence |
|---|---|---|---|---|
| WF-01 | Revision-linked stage completion | Per-stage snapshots and 64-bit change-detection fingerprints cover the current 11 stages. A relevant input change returns completed stages to Needs review. Legacy completed flags without evidence are downgraded once, with project content preserved and a one-time notice. | Implemented + unit tests | Full cross-department dependency graph and real-project migration acceptance |
| WF-02 | Content-bound qualitative attestations | Editing/front-back matter/pagination attestations store the current stage fingerprint; a relevant later edit clears the attestation and returns the stage to Needs review. | Implemented + unit tests | Physical-device workflow acceptance and broader stage-specific evidence review |
| WF-03 | Workflow audit logging | Stage completion writes its audit event into the project core registry; regression test verifies the audit entry is created. | Implemented + unit tests | Tamper-resistant external audit storage and independent Sheriff verification |
| OFF-06 | Backup recovery from home screen | Browser UI test exports a project backup, clears local project data and imports the backup from the home screen; the project is restored. | Implemented + automated UI evidence | Real Android file picker, large backup, corrupt backup and cross-device restore tests |
| UX-06 | First-use UI interaction | Chromium mobile-sized test dismisses the first-run welcome guide, creates a project through the visible button and navigates through the visible dashboard control. | Implemented + automated UI evidence | Physical Android touch, keyboard, accessibility and screen-reader testing |
| PROJ-08 | Author identity integrity | New and prompt-created projects no longer hardcode Karl Wong; existing author fields are preserved. | Implemented + regression test | UI acceptance across all project creation paths |
| UX-07 | AutoPilot progress reporting | Duplicate consecutive chapter-progress report removed; regression test checks a single report call. | Implemented + regression test | End-to-end AI generation and background task acceptance |
| SW-01 | Service-worker cache safety | Automated tests verify only Writheon-owned old caches are deleted, offline images return 503 rather than HTML, and offline navigation may use the cached app shell. | Implemented + unit tests | Physical Android offline/update acceptance |
| REL-01 | Latest automated release evidence | GitHub Actions run 1479: 54 tests passed, 0 failed. Artifact 17998005702 (205,181 bytes) passed ZIP integrity verification; SHA-256 214d9a1b221a50bf83c81079d0b6cd053ce71e724d5ff12957f308ea09523b25. | Verified automated release artifact | Real Android installation, live AI gateway, publishing previewer and print acceptance remain outstanding |

## Preview/deployment constraint
The working branch is 114 commits ahead of `main` and 2 commits behind. The repository has no `gh-pages` branch and no deployment workflow was found on `main`. GitHub Pages settings cannot be inspected through the available repository integration. Do not deploy this branch through the existing Pages target because that could replace the production site. A separate HTTPS preview host is required; a Render integration was suggested as a possible isolated static-host route and requires the user's explicit connection/approval.


## Clean PWA packaging and separate preview
| ID | Requirement area | Current evidence | Status | Remaining acceptance evidence |
|---|---|---|---|---|
| REL-02 | Beginner-friendly PWA release package | `scripts/package-pwa.sh` creates a one-layer, directly deployable PWA folder with only runtime files and essential guides; verifies HTML/script, service-worker and manifest references; excludes tests, GitHub workflows and temporary branding; includes Android installation instructions. GitHub Actions run 1413 built and uploaded the package successfully. | Implemented + automated packaging test | Verify installation from a hosted HTTPS preview on physical Android |
| DEP-02 | Isolated preview hosting | `vercel.json` builds only `dist/Writheon-PWA`; `DEPLOYMENT.md` instructs Production Branch=`main` and Preview Deployment from `writheon-1.5.0-upload`. Vercel is not connected and no preview deployment is claimed. | Configured, not deployed | User must connect Vercel; verify the dashboard Production Branch remains main before deploying a preview |

## Separate 1.6.0 candidate branch — read-only finding
The branch `writheon-complete-build` is a separate candidate, 710 commits ahead and 0 behind main, latest inspected commit `97e4f1b204538a81362ca7bd5f9a8bd8b2b1c9843fddc1f404b30b9c6240419f`. CI run 52144783478 succeeded with 146 main-suite tests + 1 Durable Object lifecycle test + 4 browser tests (151 total), including official EPUBCheck 5.4.0 and independent qpdf/Poppler PDF proof checks. It contains DOCX/EPUB export, text-only PDF proof, storage recovery, Durable Object task queue and a clean PWA packager. It still contains two hardcoded author defaults and duplicate AutoPilot progress calls, and lacks the global stage-completion fingerprint system implemented on the active 1.5.0 branch. No changes or branch switch were made.

**Deployment warning:** its workflow titled “Publish isolated Writheon preview website” calls `actions/deploy-pages@v4` with `preview:false` and resolves to `https://cwang2431-ux.github.io/Writheon-app/`. This is the root GitHub Pages URL, not an isolated preview. Do not rerun that job; it could replace the existing production site. Use a Vercel preview only after the user connects Vercel and the Production Branch is confirmed as `main`.


| UX-08 | Button wiring | Static regression test covers all 140 authored `<button>` elements; every button has an inline handler or is explicitly disabled. | Implemented + static test | Exercise each action end-to-end on physical Android; handler presence alone is not proof of successful behavior |


| OFF-07 | Corrupt/unavailable local storage recovery | `writheon-storage-1.0.0.js` distinguishes empty, valid, corrupt and inaccessible states; preserves the exact raw data, normalizes legacy chapter strings/numeric IDs, and shows a recovery notice. All main database writes pass through a guarded writer. Seven unit tests plus a phone-sized browser test pass in run 1479. | Implemented + automated evidence | Test on physical Android with storage permission failure, quota exhaustion and real-world damaged backups |
| OFF-08 | Validated backup import | Import uses the storage validator, rejects malformed project/chapter data and files over 25 MB, preserves current AI/gateway settings where missing, and reverts in-memory state if persistence fails. | Implemented + browser regression coverage | Add explicit adversarial/large backup corpus and real-device restore testing |
| UX-09 | Saved prompt storage failure handling | Saved prompt reads/writes catch browser storage exceptions and surface user messages rather than crashing. | Implemented + static regression test | Verify on Android with storage disabled or denied |


| DEP-03 | Prevent candidate preview from replacing production Pages site | Candidate branch `writheon-complete-build` deployment logs prove `preview:false` and successful publication of commit `97e4f1b...` to the repository root Pages URL. | Hazard confirmed; no further deployment authorized | Verify current Pages content and disable/replace unsafe deployment workflow only after explicit deployment approval; use isolated Vercel preview |
| GOV-01 | Preserve branch lineage and production boundary | Compare API reports active 1.5.0 and candidate 1.6 branches diverged (712 ahead / 226 behind). | Audit corrected | Keep branches separate; review selective ports with dependency, author-default and test evidence |


## Verification update — 2026-12-28
- Active branch `writheon-1.5.0-upload`, tested source commit `474727cd1061ddd1422a1b8b6f4eceaf29755f57ed094324110e3f97c63b1f7c`.
- GitHub Actions run 1514 / ID `52224954959`: 61/61 automated tests passed; official EPUBCheck 5.4.0 fixture validation passed; clean PWA packaging and artifact upload passed.
- Artifact 18020743804: 212,018 bytes, SHA-256 `82782e0db5370f71b86baac7d5da8ebee035754e03982a1b947c09ab674ea69b`; independently downloaded and verified with `unzip -t`. It contains 18 runtime/documentation files.
- DOCX and EPUB are manuscript interchange exports with package-integrity validation. They are not certified print interiors or publisher-ready typesetting.
- No production deployment, physical Android acceptance, live provider validation or publisher/print-shop acceptance is claimed.


## Background task implementation and verification — 2026-12-28

| Requirement | Evidence in active branch | Status / boundary |
|---|---|---|
| Persistent server-side chapter execution | Cloudflare Worker `WritheonTaskQueue` class with SQLite Durable Object binding and migration; task records, alarms, leases and result persistence. | Implemented in source; Wrangler dry-run and local process-restart persistence test passed. Not deployed to live Cloudflare. |
| Safe task submission and recovery | Idempotency key, submit response recovery by key, task polling, bounded HTTP 429 retry, ambiguous-outcome handling, queued-only cancellation. | Implemented and unit-tested; no automatic resubmission on network/5xx/expired-lease ambiguity. |
| Resume after closing Writer | Browser test verifies server task completes after Writer page closes, then recovers when Writheon is reopened. | Automated browser evidence passed. Real-device Android acceptance remains outstanding. |
| Protect newer manuscript edits | Chapter source fingerprint and chapter-position guard; changed chapter receives `completed-review-required` result rather than overwrite. | Browser test verifies the newer manual text is preserved and late AI output remains reviewable. |
| Notifications | Local notification history, permission controls, Web Push subscription registration/removal, VAPID status, service-worker push display and scope-safe click handling; Worker outbox delivery. | Integrated in source and unit/static tested. Live closed-app delivery still requires VAPID secrets, live Worker deployment and physical Android acceptance; not yet verified. |
| Deployment and security | Manual Worker-only workflow file; exact-origin allowlist and personal gateway token; secrets remain server-side for Groq key. | Not deployed. Browser-held personal token is extractable; single-owner personal-use only, not public/multi-user safe. |

Verification: GitHub Actions run 1610 / ID `52233529554`, tested source commit `45badfcd7a5c2ac73f0700a9915500dd55ed7f1cab9b33554a9e77d9c9d65197`, 88/88 tests passed. Wrangler 4.177.0 dry-run, local SQLite Durable Object restart test, background-task browser recovery, EPUBCheck 5.4.0 (zero errors/warnings), clean PWA build and artifact upload passed. Artifact 18024143714: 240,302 bytes, SHA-256 `71fd66e23d1545f801b25839a8d196ea3423c6f023e12941802bc6b4a2bcf604`; independently downloaded and ZIP-tested.
