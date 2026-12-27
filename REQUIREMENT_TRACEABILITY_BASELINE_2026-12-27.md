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
| GOV-03 | Dependency/change-impact engine | `w15MarkDependency` currently handles title, author, page-count and platform; other dependency kinds return no affected outputs | Partial | Cover trim, paper, binding, locale, format, manuscript, sections and assets; test targeted invalidation/recalculation |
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
| PUB-05 | Production DOCX/EPUB/interior PDF | TXT, RTF, HTML and browser print/save-PDF paths exist; docs state these are not certified production exports | Partial / not certified | Deterministic DOCX/EPUB/PDF exporters, font embedding, pagination, metadata, validation and publisher tests |
| PUB-06 | Separate validated interior and cover deliverables | UI has manuscript exports and a separate front-cover PNG; full production files absent | Partial | Correct distinct production outputs with manifest and cross-file consistency validation |
| PUB-07 | Automated/hybrid Prompt-to-Publishing handoffs | Guided workflow and AI-assisted writing paths exist; full department handoffs are explicitly unfinished | Partial | End-to-end task orchestration, artifacts, handoff contracts, retries and approval gates |
| OFF-01 | Offline app shell and PWA install assets | Service worker, manifest, SVG/PNG icons; Chromium mobile-sized offline reload test passes | Implemented + automated evidence | Physical Android Chrome installation and repeat offline acceptance |
| OFF-02 | Offline manual project work | Local project storage and manual screens exist; offline shell test covers app reopening, not every manual workflow | Implemented, not fully verified | Offline create/edit/save/export/restore tests across all manual departments |
| OFF-03 | Local autosave and project backup/restore | Browser-local autosave, JSON export and JSON import controls/functions exist | Implemented, not fully verified | Large-project, corrupted-file, duplicate/conflict, migration and real-device recovery tests |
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
