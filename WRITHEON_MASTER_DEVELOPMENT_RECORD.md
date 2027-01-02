# Writheon — Master Development Record

**Purpose:** This is the durable, repository-held source of truth for Writheon requirements, approved decisions, architecture, implementation evidence, release gates and development continuity. Update it whenever a material requirement, decision, implementation, defect, correction, test result or release status changes. Keep proposals and unverified work separate from implemented/verified work. Do not rely on a single ChatGPT conversation as the project archive.

**Repository:** `cwang2431-ux/Writheon-app`  
**Working branch:** `writheon-complete-build`  
**Pull request:** [#3](https://github.com/cwang2431-ux/Writheon-app/pull/3), open, draft, unmerged, targeting `main`.  
**Production branch:** `main`; do not edit, merge into, or replace it without Karl's explicit approval and a complete release review.  
**Current product line:** Writheon 1.6.x completion candidate.  
**Last verified Pages deployment source:** commit `c3c5439b7074707673963de45dbf2a6c7fae4fd8b15f528c16d5bc1b15994360`, workflow run [#1054](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52058150521).  
**Published preview URL:** https://cwang2431-ux.github.io/Writheon-app/

---

## 1. Product mission and non-negotiable principles

Writheon is intended to be a comprehensive, AI-assisted writing, book-development, design, quality-control and publishing workspace. It is not merely a text editor, prompt wrapper, ebook converter or dashboard.

The target product must support the complete journey from a user's initial idea or single prompt through planning, research, drafting, revision, book design, quality validation, export and publisher-specific preparation. It must support manual, AI-assisted and hybrid work, with the author retaining final control over consequential creative and publishing decisions.

Binding principles:

1. **Truthfulness:** never invent progress, research, citations, features, standards, tests, file contents or completion. A screen, button, prompt, schema field or queued task is not proof that a feature works.
2. **Evidence-led release:** every required feature must have working behavior, persistence, correct handoffs, failure handling, documentation and appropriate automated/integration/device tests. Release claims must identify what was and was not tested.
3. **No silent loss:** protect manuscripts, projects, revisions, assets and user settings. Preserve recoverable data before migrations, imports, resets or repairs. Never overwrite newer work with stale AI output.
4. **One authoritative project record:** departments use shared project state and explicit interfaces/events. Do not create disconnected duplicate project databases or force repeated user entry.
5. **Quality authority:** Quality Assurance and Control (QAC) governs quality gates. The Independent Watchdog/Sheriff separately audits QAC evidence and release claims. Neither can self-certify. Mandatory failures block progression; permitted exceptions require explicit informed user approval and remain visible.
6. **Beginner-first usability:** the application must be understandable to a non-technical author. Explain jargon, show the next action, make status and errors clear, and avoid making the user manage technical implementation stages.
7. **Offline-first:** all feasible manual/local capabilities must work offline after the first successful HTTPS load and app-shell cache. AI, new online research/assets and cloud services require connectivity.
8. **No unapproved costs:** disclose provider, service, quota and cost implications. Never silently switch to a paid provider or trigger billable actions without the required user authorization.
9. **Author control:** preserve user edits, version history, review gates and explicit approval for final publishing/submission. AI must not silently replace approved content.
10. **Continuity:** retain all project decisions, test evidence, defects and checkpoints here and in the detailed architecture/feature documents.

## 2. Target capabilities

### 2.1 Book types and authoring intelligence

Support fiction, nonfiction, educational books, workbooks, technical publications, reference/academic works and mathematics books through college level.

Recommend structure, style, tone, presentation and workflow based on book type, purpose, audience and context; explain recommendations and permit overrides where standards allow.

Fiction requires a detailed Character Bible: personality, temperament, values, strengths, flaws, motivations, fears, emotional needs, judgment/intelligence, communication style, relationships, boundaries, backstory, contradictions, habits and believable behavioral limits. Traits should be expressed consistently through dialogue, decisions, conflict and consequences.

Narrative controls must support first person, third-person limited, omniscient and objective, alternating first person and deliberate hybrid POV; narrator, chapter/scene POV, tense and knowledge scope must be configurable. Prevent accidental POV switching and inconsistent character knowledge.

Originality controls must reduce repeated explanations, recycled phrasing, filler, duplicate scenes/examples/metaphors and repetitive chapter structures. Simple local heuristics must never be described as plagiarism detection. Any similarity service must be real, disclosed and authorized.

Research must be traceable. Never invent sources, citations, quotations, page numbers, factual claims or user-specific details. A source register is not proof that a claim is supported.

Mathematics books require clear explanations, formulas, worked steps, exercises, answers, full solutions, common mistakes and assessments. Calculations, notation, units, diagrams and curriculum differences need independent validation. Scientific, legal, medical, financial and other specialist claims require suitable specialist checks.

Front matter and back matter are structured sections. Do not fabricate dedications, acknowledgements, biographies, endorsements, copyright ownership, ISBNs or personal notes; use user-provided information or clearly marked placeholders.

### 2.2 Writheon Brain and department organization

The target architecture has a central Writheon Brain coordinating the original 15-department organization, workflow, shared context, task execution, capacity awareness, checkpoints, recovery and handoffs. It must not become a single point of failure; deterministic local services preserve essential operation when AI or network services are unavailable.

Departments must have clear responsibilities, shared project context, task status, inputs/outputs, dependencies, human/automatic modes, error handling and evidence. Unregistered departments must remain visibly manual/blocked; never claim that an unimplemented department executed.

The dependency/change-impact engine must invalidate only affected outputs when manuscript, sections, title, author, assets, trim, page count, binding, paper, platform or format changes. It must trigger appropriate recalculation and QAC reinspection.

The original named architecture systems and responsibilities are: **Writheon Brain** (coordination/intelligence); **Project Memory** (one shared project record and history); **Workflow Engine** (stages, dependencies and Continue); **Department Network** (structured interdepartmental events and handoffs); **Manuscript**; **Editing**; **Character/Story Intelligence**; **Design Studio**; **Interior Production**; **Publishing Standards Registry**; **Publishing Production**; **Asset Manager**; **Provider Control**; **Offline Engine**; **Progress/Notifications**; **Export Engine**; **QAC**; **Sheriff**; and **System Health Monitor**. These are logical systems/responsibilities in one coordinated product, not a requirement to split them into separate apps. Preserve the originally agreed 15-department organization while mapping these cross-cutting systems to the correct departments; do not silently replace the approved organization with only the currently registered prototype handlers.

### 2.3 Manual, Hybrid and Automatic execution

- **Manual:** users direct and approve stages and can run supported tasks individually; users do not have to write code or manage technical internals.
- **Hybrid:** users can start bounded batch execution for eligible registered handlers and retain approval over manual/consequential stages.
- **Automatic:** after an authorized prompt, eligible work begins without repeated stage management, uses checkpoints, reports truthful progress, pauses for required permission/input, safely retries or repairs where permitted, and resumes after interruption.

The target includes persistent background execution where platform permissions allow, including app switching/screen-off behavior, task recovery, completion/error notifications and clear lifecycle states: queued, running, waiting for input/permission, blocked, failed, paused, completed. Browser-only in-session execution is not equivalent to persistent Android background execution. OS notification delivery and platform restrictions must be tested on real devices.

### 2.4 Production and publishing

Select publishing destination early; it drives downstream product choices. Target destinations include Amazon KDP, other supported publishers and independent/local printers with imported/custom specifications.

Standards must be official-source-linked, versioned and separated by platform, product, format, locale, trim, binding, paper, ink/colour and options. Maintain separate general, academic, educational, fiction, editing, typography, interior, cover, digital, print, mathematics and science rules. Cached rules must disclose source and verification date and be flagged stale when freshness cannot be established.

Production order: manuscript and front/back matter → editing/quality → final interior design and pagination → interior QC → cover geometry based on final page count → cover QC → export/preflight. Paperback spine width must use the actual finalized interior page count and selected publisher/paper/binding rule, not a rough word-count estimate.

Separate deliverables are required for manuscript/interior and cover. Ebook, paperback and hardcover have distinct profiles and output requirements.

Target output set includes editable manuscript files, ebook formats, production interior PDF, full-wrap paperback/hardcover cover PDF and relevant image assets. Production PDFs require real pagination, embedded licensed fonts, image placement/effective DPI, exact page boxes/margins/bleed/safe areas, page parity, structural preflight, visual page review and a versioned evidence report. A PNG-to-PDF conversion or browser print dialog is not print-production certification.

Local printers must be able to supply/import their own specifications and templates. No generic global template or single DPI rule substitutes for product-specific validation.

### 2.5 Design Studio

Target Design Studio is automated, manual and hybrid. It includes layers/object selection, editable text and typography, image import/crop/resize/rotate/position/transparency, effects, shapes, illustrations, backgrounds, templates, undo/redo, version history, project saving, asset import and a source/licence-aware free stock/photo/graphic library. Users must be able to regenerate a whole design or selected elements and manually change any element.

Stock assets require source, licence, attribution and commercial-use records. Free download does not imply commercial publishing permission. AI artwork must use an explicit provider/API integration with provider/model/cost disclosure; ChatGPT in-app image generation is not automatically a Writheon API capability.

### 2.6 AI provider control and research

Initial target providers: Groq and OpenAI, with extensible additional provider/model slots. Groq is the primary manuscript author. Writheon manages prompts, context, continuity, revisions, orchestration and checks. Do not silently switch models mid-chapter. On timeout/rate limit, checkpoint and pause/resume; any manuscript-author model change requires user approval and continuity checks.

Credentials belong in secure backend secrets, not public frontend code or ordinary project backups. Provider capability, availability, quota, rate limit, cost, privacy and licensing must be visible. Failover for compatible non-manuscript tasks is allowed only when authorized. A gateway does not bypass provider quotas. ChatGPT subscriptions do not include API credits.

### 2.7 Voice, guidance and UX

User Guide voice and book narration voice are independent. Support device voice selection, playback/pause/resume/stop, speed/volume where supported, spoken department announcements, written fallback and dictation where browser permissions/support allow. User can select a preferred voice; never claim voice or OS behavior is supported until tested on target devices.

Every stage needs clear Continue/Back behavior, validation, save, checkpoint, status and next-step guidance. Show completed/current/pending/blocked/needs-review states and percentage. Final completion messaging requires every applicable stage, required checks and QAC release approval. Download success messaging must occur only after file generation/save succeeds.

The User Guide and FAQ are mandatory release artifacts and must match actual controls, workflows, settings, integrations, limits and troubleshooting.

## 3. Approved brand direction

Approved identity: integrated W/open-book emblem, deep royal/electric blue book pages, champagne/metallic gold W, horizontal Writheon wordmark and gold “Write • Create • Publish” tagline. Header emblem sits to the left of the wordmark, aligned as one lockup and clear of Undo/Redo. The same identity is used in responsive UI, PWA icon and maskable app icon. Do not replace the approved direction with unrelated branding without approval.

## 4. Current implementation — verified or documented

This section records the current branch foundation, not a claim that the full target is complete.

- Existing local project store key `writheon_foundation_v01` is preserved by additive migration.
- Local-first PWA, manifest, service worker, install path and approved brand assets are present.
- Shared project core, workflow stages, dependency invalidation, event routing, task delivery ledger, leases, retries and registered handler API exist.
- Manual, Hybrid and Automatic project execution modes exist. Current department batch/automatic runner is in-session; it does not itself continue after the browser closes.
- Registered structural/report handlers exist for Quality Control, Sheriff, Publishing Standards, Export, next-department routing, Editing and Continuity, Character Development, Narrative Architecture, Book Sections, Interior Design, Pagination and Proofing, and Cover Design. These reports are structural/human-review aids, not semantic or publisher certification.
- Writing Studio chapter-generation integration can submit/poll/recover personal Worker tasks and protect newer manuscript edits from stale task output. The SQLite Durable Object queue has local Wrangler restart/lifecycle tests. Production Worker deployment and live Groq execution have not been confirmed.
- Manual Design Studio supports editable text layers, image import and front-cover PNG output; it is not a complete professional layered design system.
- Editable DOCX and reflowable EPUB 3 exports exist. A controlled generated EPUB fixture passes official EPUBCheck 5.4.0 in CI. These are manuscript interchange exports, not publisher-certified interiors.
- A text-based print PDF proof engine exists and is included in the PWA. It preserves some semantic manuscript structure and basic emphasis/list/quotation formatting. It remains proof-only: standard unembedded Helvetica, ASCII-only, no image/table/footnote/complex layout, no independent full preflight or visual page-by-page proof.
- WQAC structural baseline and Sheriff reconciliation exist. They do not provide complete semantic, factual, originality/plagiarism, legal, math, science, accessibility or specialist validation. Production Readiness remains not approved.
- Local project backup/restore and corrupt-storage recovery protections exist. Cross-device sync and conflict resolution do not.
- GitHub Pages deployment workflow is integrated into CI. The deployment run #1054 passed both test and publish jobs and GitHub reported deployment success at the preview URL above. A successful Actions deployment is not a substitute for physical Android acceptance.

## 5. Current verified engineering evidence

Latest deployment workflow run at this checkpoint: [#1054](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52058150521), commit `c3c5439b7074707673963de45dbf2a6c7fae4fd8b15f528c16d5bc1b15994360`.

Observed results:
- Unit/architecture/export/gateway suite: 117 passed, 0 failed.
- Local SQLite Durable Object lifecycle/restart test: 1 passed, 0 failed.
- Chromium browser acceptance: 3 passed, 0 failed, including chapter-task recovery/stale-output protection, phone-sized boot/offline shell, and corrupt-storage recovery.
- Official EPUBCheck 5.4.0 fixture: 0 fatals, 0 errors, 0 warnings, 0 infos.
- qpdf/Poppler semantic PDF proof checks passed.
- Wrangler Worker/Durable Object dry-run passed.
- Clean PWA package build and upload passed; package script reported 14 referenced assets present.
- GitHub Pages artifact upload and deploy action both succeeded; the deploy log reported the expected preview URL.

Important distinction: these tests do not prove live Groq, production Worker security, physical Android, OS notifications, cross-device sync, complete print production, full QAC, full Design Studio or publisher acceptance.

A further browser acceptance test was added on the working branch:
- `tests/navigation-browser.test.mjs` opens all 19 primary navigation destinations, uses the actual Book Director navigation control to create a project, verifies local persistence and checks for uncaught browser errors.
- The CI workflow was updated to run this test alongside existing browser acceptance.
- Workflow run #1057 (head commit `cf6c70b9967d6d495e7f573d530284ff9e0bac61f93b61877952816571487aac`) was queued/in progress at the time this record was written. Its result must be checked and any failure fixed before this test is treated as passing.

## 6. Outstanding mandatory release gates

These are not optional polish items. Track each to implementation, evidence and acceptance:

1. **Navigation and core workflow acceptance:** finish the all-navigation browser test; expand real user-path tests for project creation, planning, writing, save/reopen, revisions, sections, research, voice, design, QAC, backup/restore and exports. Resolve any dead or misleading controls.
2. **Complete department orchestration:** audit all original 15 departments against the blueprint. Implement missing handlers, shared state contracts, dependencies, task outcomes, manual workspaces, automatic/hybrid handoffs, checkpoints, safe recovery and truthful progress.
3. **Writheon Brain:** implement central coordination, project context, planning, task selection, capacity/availability awareness, dependency evaluation, checkpointing, pause/resume, recovery and escalation without creating a single point of failure.
4. **Persistent execution and notifications:** extend beyond current in-session batch behavior and chapter-only server task queue. Validate persistent background work, user-visible lifecycle updates, notification delivery and safe cancellation on supported Android/browser platforms. Respect OS limitations and permissions.
5. **Live Cloudflare/Groq:** deploy Worker only after the owner has configured the required GitHub secrets; validate CORS, authentication, secrets, task persistence, live provider call, errors, quota and cost behavior. Do not claim this is done without successful live tests. The existing browser-held personal token is extractable and the Worker is single-tenant personal-use only.
6. **Production security and accounts:** replace personal-token assumptions before any public/multi-user service. Add real authentication/authorization, per-user isolation, quota/rate limits, abuse monitoring, secure credential handling and privacy controls.
7. **OpenAI and multi-provider control centre:** implement provider adapters, capability registry, credentials/connection onboarding, model controls, status/quota/cost disclosures, authorized failover and user approval for manuscript-author model changes.
8. **Cross-device sync and cloud asset/project storage:** implement secure sync, version/conflict handling and no-silent-overwrite behavior. Local backups remain required until sync is verified.
9. **Production print interior:** implement semantic layout and real pagination; versioned product profiles; embedded/licensed fonts; Unicode; images/tables/footnotes; page parity, widow/orphan/keep rules; effective DPI and bleed; PDF structural preflight; visual proof of every page; evidence report and determinism. Keep current proof explicitly labelled proof-only until all gates pass.
10. **Full-wrap cover production:** derive exact geometry from finalized interior page count and official platform template; validate spine, bleed, safe areas, barcode, font embedding, assets, colour and effective resolution; output separate print PDF and evidence.
11. **Publisher standards catalogue:** expand and verify official-source profiles for all supported product variations and locales, including local printer imports; implement freshness/retrieval governance and regression tests.
12. **Complete Design Studio:** finish layers, selection, transforms, crop, transparency, effects, typography, shapes, templates, undo/redo, history, asset management, licence records, offline behavior and explicit AI artwork provider integration.
13. **Full QAC and independent Sheriff:** semantic, factual, source/citation, originality, legal, math, science, accessibility, technical, standards and file-level validators; separate independent audit; evidence integrity and exception governance. No heuristic may claim to prove plagiarism or truth.
14. **Physical Android and desktop acceptance:** install from hosted HTTPS, test navigation/buttons, keyboard, storage, update behavior, offline, export/save flows, voice, notifications/background behavior, orientation, accessibility and recovery on actual supported devices/browsers.
15. **Publisher/print acceptance:** validate actual generated files with current publisher previewers and/or print-shop checks. External acceptance must be recorded per product and edition.
16. **Documentation and release packaging:** keep user guide, FAQ, setup/security docs, release notes, backup/restore instructions, known limitations and rollback artifacts aligned with the exact release.
17. **Release governance:** audit PR #3's large divergence from `main` before any merge. Keep main unchanged until the entire diff is reviewed, release tests pass and Karl explicitly approves the merge.

## 7. Development protocol and checkpoint rules

- Work from `writheon-complete-build`; preserve all existing work. Never restart the app or replace the repository with a new scaffold.
- Do not merge PR #3 or alter `main` without explicit approval.
- For every change: inspect current source and relevant tests; make the smallest safe implementation; add regression coverage; run CI; inspect failures/logs; update this record, feature status, release report, changelog and user guide where relevant.
- Distinguish local/unit tests, browser simulation, local integration, live provider, physical device and external publisher acceptance.
- Never say a department, export, feature, deployment or release is complete based only on a visible control or successful build.
- Keep a working rollback path and exact source commit/package evidence.
- When blocked by an account secret, owner approval, physical device or external service, implement all safe preparatory work and record the exact remaining action. Do not ask Karl to repeat already-known context.
- Update this master record in the same branch as material changes, and keep detailed technical specifications in their own files. This document is the concise authoritative index and handover record, not a replacement for test reports/specifications.

## 8. Current immediate next actions

1. **Broaden real user-path browser acceptance:** the 19-destination navigation test now passes, but it proves page visibility and absence of uncaught runtime errors—not that every control on each page works. Add focused end-to-end tests for the complete author journey: create/open project, edit and save profile, plan, draft, revise, sections, backup/restore, voice, design, QAC and export. Assert persisted state after reload and verify errors are visible.
2. **Audit and test every primary action:** enumerate visible buttons, forms, links and keyboard/touch actions across all 19 destinations. Classify each as working, intentionally disabled with explanation, external handoff, or defect. No inert control may be presented as functional.
3. **Trace Canva without replacing it:** preserve the owner-confirmed connection. Locate the real integration entry point and existing handoff/API path in source and history, then add an end-to-end acceptance test for the exact workflow. Do not substitute a generic Canva website link or claim the integration is verified until the path is traceable.
4. **Complete live-service acceptance only with owner-authorized configuration:** verify Worker deployment, CORS, gateway authentication, live Groq completion and Whisper transcription, quota/error handling and key secrecy. No deployment or billable provider call without Karl's explicit authorization and configured secrets.
5. **Advance print production separately from the text-only proof:** implement semantic layout, actual pagination, images/tables/footnotes, typography and page-flow rules, profile-specific output, full structural/visual preflight and exact publisher templates. Keep current PDF labelled proof-only.
6. **Finish physical-device acceptance:** install the candidate over HTTPS on the Samsung Galaxy A05, verify the exact approved emblem and both themes, persistence, update/offline recovery, microphone/voice, exports, orientation and touch behavior. Chromium CI is not a substitute.
7. **Continue department/Brain gap closure:** map all 15 departments to the blueprint, shared state contracts, handler coverage, manual workspaces, dependency graph, checkpointing, pause/resume and recovery. Do not equate task-queue execution with a complete autonomous Brain.
8. **Maintain release governance:** PR #3 remains draft/open/unmerged; keep `main` and public Pages unchanged. Audit the full PR divergence and complete every mandatory gate before asking for merge or deployment approval.

**Latest automated checkpoint:** commit `3ad71e85a65a520027d167df8af8976f1587a5b18a19fa75aa6f5151796d4a8e` passed both push run `53071722999` and PR run `53071728035`. The following documentation-only checkpoint records that evidence in section 26. Automated readiness remains distinct from live-service, physical-device and publisher acceptance.

---

**Status at record creation:** Writheon preview deployment succeeded. Product is an engineering completion candidate, not the final accepted product. PR #3 remains draft/open/unmerged; `main` remains unchanged. Production readiness remains **NOT APPROVED**.


## 9. Latest verified navigation and full CI checkpoint — 2026-12-27

Exact source commit: cf6c70b9967d6d495e7f573d530284ff9e0bac61f93b61877952816571487aac.

- Push workflow #1058: test job and preview deployment both succeeded.
- Pull-request workflow #1057: test job succeeded; Pages deployment correctly skipped for PR.
- Unit/architecture/export/gateway: 117 passed, 0 failed.
- Local SQLite Durable Object lifecycle/restart: 1 passed, 0 failed.
- EPUBCheck 5.4.0 fixture: 0 fatals, errors, warnings or infos.
- Independent qpdf/Poppler PDF proof checks passed.
- Chromium acceptance: 4 passed, 0 failed. The new test visited all 19 primary navigation destinations, created/persisted a project through Book Director, checked mobile overflow and caught uncaught JavaScript errors.
- PWA package upload and GitHub Pages deployment passed on push.
- Exact test log showed the new navigation acceptance as ok 3; total browser result # pass 4, # fail 0.
- All 15 currently registered handler IDs were enumerated and recorded in FEATURE_STATUS.txt. This is handler registration evidence, not proof of full department scope.
- A documentation consistency correction updates USER_GUIDE's stale 1.5.0 upgrade/cache references to the current 1.6.0/current module wording. The Actions workflow label is being updated from 1.5.0 to 1.6.x; these are naming/documentation corrections, not a product-version release.
- Production readiness remains NOT APPROVED. PR #3 stays draft/open/unmerged; main remains unchanged.


## 10. Latest notification CI checkpoint and Web Push engineering plan — 2026-12-27

Current source checkpoint before this documentation update: `fff88ec88d16c21dd6a76e19722b94998fc1918644263540c121dcbf2bac936a`.

- Push workflow [#52075678923](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52075678923): completed successfully.
- Pull-request workflow [#52075683535](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52075683535): completed successfully.
- Both ran against the same exact head commit `fff88ec88d16c21dd6a76e19722b94998fc1918644263540c121dcbf2bac936a`.
- The full workflow passed, including unit/architecture/export/gateway tests, Wrangler bundle validation, local SQLite Durable Object lifecycle/restart, official EPUBCheck 5.4.0, independent qpdf/Poppler PDF checks, Chromium mobile smoke tests, and clean PWA package build/upload.
- No new product implementation was included in these runs beyond the code already present at that commit. The green runs verify that checkpoint only; they do not establish live Cloudflare/Groq deployment or real OS push delivery.

A new `WEB_PUSH_IMPLEMENTATION_PLAN.md` records the secure implementation contract for turning the existing service-worker push receiver into actual closed-app delivery. It explicitly distinguishes current local/browser notifications from true Web Push and specifies:
- authenticated browser subscription lifecycle and durable storage;
- VAPID public/private key separation and server-only private secrets;
- RFC 8291 encryption and RFC 8292 VAPID authorization;
- strict push endpoint validation and redirect/SSRF protections;
- durable notification outbox, bounded retries and expired-subscription cleanup;
- privacy-minimal payloads that never contain manuscript text;
- unit, cryptographic, Worker, restart, browser and real Android acceptance tests.

**Current notification truth remains unchanged:** Writheon has local history, browser notifications while app code is active, and a service-worker push receiver. It does not yet create subscriptions or send Web Push from the server. Closed-app/OS push is not implemented or verified. The new document is a design/acceptance contract, not feature-completion evidence.

Immediate next implementation work: build and independently test the Web Push cryptographic module first, then wire authenticated subscription storage and the durable outbox/sender into the existing Cloudflare Durable Object. Keep the user-facing UI honest until a real subscribed device confirms closed-app delivery.

PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 11. Web Push implementation checkpoint — 2026-12-27

**Latest verified source commit:** `b40f0174b6ce3cf98ccb730ff3e77c61d0e3cf9f6da4949a20c969140476bcb1`  
**Branch:** `writheon-complete-build`  
**PR #3:** open, draft, unmerged; target `main`.  
**Main:** untouched.

### Verified CI

- Push workflow [#52077378927](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52077378927): passed.
- Pull-request workflow [#52077384873](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52077384873): passed.
- Both workflows ran against exact commit `b40f0174b6ce3cf98ccb730ff3e77c61d0e3cf9f6da4949a20c969140476bcb1`.
- Unit/architecture/export/gateway suite: **133 passed, 0 failed**.
- Cloudflare Worker dry-run bundle validation: passed.
- Local Wrangler SQLite Durable Object test: passed, including subscription registration, status reporting, terminal-task outbox creation, persistence across process restart and unsubscribe.
- Official EPUBCheck 5.4.0 fixture: passed.
- Independent PDF parser checks: passed.
- Mobile Chromium browser smoke suite: passed.
- Clean PWA package build and artifact upload: passed. Artifact size 226,976 bytes.
- New parser-level inline-script regression test found and prevented a malformed Settings URL-validation expression from reaching release. The expression was corrected; parser and browser smoke tests now pass.

### Implemented Web Push scope

- `cloudflare-groq-gateway/web-push.js`: RFC 8291 `aes128gcm` encryption, RFC 8292 VAPID ES256 JWT, key/endpoint validation, encrypted sender with timeout and redirects disabled.
- `cloudflare-groq-gateway/worker.js`: authenticated VAPID public-key, subscription and status routes; SQLite Durable Object subscription storage, outbox and delivery ledger; task-terminal reconciliation; bounded retry/backoff; 404/410 cleanup; generic payloads; privacy-safe status counts.
- `index.html`: Settings controls for enabling/disabling the current device and viewing server/device/delivery state.
- `service-worker.js`: shell cache version advanced to `writheon-shell-1.6.9` to deliver the updated PWA Settings UI.
- `scripts/generate-vapid-keys.mjs`: local-only P-256/PKCS#8 VAPID generator; emits keys to stdout and writes no files.
- `cloudflare-groq-gateway/WEB_PUSH_SETUP.md`: Cloudflare secret setup, device registration, key rotation and physical-device acceptance procedure.
- `WEB_PUSH_IMPLEMENTATION_PLAN.md`: updated implementation and acceptance status.

Push payloads contain only generic task status text and an opaque event identifier. Manuscript text, prompts, AI output, book titles and author data are not included. The personal deployment is limited to five device subscriptions. The gateway token remains personal-use authentication only and is not safe multi-user authentication.

### Exact remaining Web Push gates

1. Karl must configure `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` as Cloudflare Worker secrets using the instructions in `cloudflare-groq-gateway/WEB_PUSH_SETUP.md`. Do not send private key material in ChatGPT or commit it.
2. Deploy the updated Worker to the actual Cloudflare account and verify the authenticated VAPID/status endpoints against the live origin.
3. Register a physical Android Chrome device and complete the real closed-app completion/failure notification tests, including tap-to-open and disable/unsubscribe.
4. Record live push-service responses, expiry/retry behavior and device/OS limitations. Local mocks and Chromium browser smoke tests do not prove actual OS delivery.

**Current claim boundary:** the cryptographic sender, API, durable subscription/outbox lifecycle and UI wiring are implemented and CI-verified. Real deployed push delivery and physical Android closed-app acceptance are **not yet proven**. Do not claim that Writheon currently delivers closed-app notifications until those gates pass.

### Next development priorities

- Complete live Worker/Groq and Web Push deployment/acceptance without exposing secrets.
- Continue full end-to-end workflow acceptance across project creation, writing, recovery, design, QAC/Sheriff, backup/restore and exports.
- Complete semantic/factual/publishing QAC and independent Sheriff; production PDF/print layout and full-wrap cover; Design Studio; secure cross-device sync; full Brain/15-department orchestration; Android physical acceptance; publisher acceptance.
- Maintain the established offline-first behavior and honest task lifecycle states. Do not substitute registration or UI presence for verified department capability.
- Review the large PR #3 diff before any merge. No merge or change to `main` without Karl's explicit approval.

**Production readiness remains NOT APPROVED.**


## 12. Terminal-task notification durability hardening — 2026-12-27

**Implementation commit:** `87321f7293f864a8695451939d2de87c711f8585ca5fbd0682b52a7348441c9e`.

A recovery edge case was closed: a task could be written as terminal, then the Durable Object could clear its alarm before the alarm handler's later reconciliation pass. The task now reconciles terminal outcomes immediately after expired-lease, provider-timeout, and provider-response state writes, before clearing/replacing the recovery alarm. The alarm-level reconciliation remains idempotent and repairs interrupted event/delivery fan-out. The task-queue regression test verifies that an expired, outcome-unknown task is recorded in the notification outbox before alarm cleanup.

Verification:
- Push workflow [#52077952660](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52077952660): passed.
- Pull-request workflow [#52077955924](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52077955924): passed.
- Both verified the same exact source commit `87321f7293f864a8695451939d2de87c711f8585ca5fbd0682b52a7348441c9e`.
- Unit/architecture/export/gateway tests: 133 passed, 0 failed.
- Worker dry-run bundle, local Wrangler Durable Object lifecycle/restart, EPUBCheck 5.4.0, independent PDF parser, mobile Chromium browser smoke and PWA packaging/upload: all passed.
- This verifies the source and local lifecycle; it still does not prove live Cloudflare push-service delivery or physical-device closed-app notification acceptance.

Current source code, documentation and test checkpoints are preserved on `writheon-complete-build`. PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 13. Character and narrative dependency invalidation — 2026-12-27

**Implementation commits:**
- `4b1dd2479f9e5e5f208acdbbb417508e8b674da233acd5fc83a218c96c0fb095` — added Character Bible and narrative-architecture dependency types and wired profile save/delete and narrative-control save events to the shared dependency ledger.
- `c78019123c0c1a7142f44aacd997a586c21572a8541d06868c4cfebbbb895f08` — expanded those dependencies to invalidate the full downstream production chain.
- `61e9490b1d8a480a391b35fe0d96056be84b357872c9ea86a405aff8ca2485b8` — added direct regression coverage for dependency graph and completed-stage invalidation.
- `8bbef72c1114af206959b33930ba6e186c63a9db458a800049a94f412aa835af` — corrected the browser smoke-test ledger expectation to account for the two additional, valid character/narrative dependency records.

**Defect:** Character profile saves/deletes and narrative-control saves published department events, but did not create dependency-ledger entries. Consequently, downstream completed stages could remain marked complete after their source character or narrative constraints changed.

**Correction:** Character Bible and narrative architecture changes now invalidate Character Development, Manuscript, Editing, Interior Design, Pagination, Cover Design, QAC and Export. Existing completed stages in that chain are moved to `needs-review`; prior confirmations are cleared for the affected qualitative review stages. Each change is retained in the shared dependency ledger and department event network.

**Verification on exact final code/test commit `8bbef72c1114af206959b33930ba6e186c63a9db458a800049a94f412aa835af`:**
- Push workflow [#1189](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52124251287): test job passed, including unit/architecture/export/gateway tests, Worker bundle, local Durable Object lifecycle, EPUBCheck 5.4.0, independent PDF parser, mobile Chromium smoke tests and PWA package build/upload. Preview deployment was still running at the time this record was written.
- Pull-request workflow [#1190](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52124256251): completed successfully, including all the same test/build stages.
- The browser smoke test initially exposed an outdated expectation for the dependency ledger count. The expectation was corrected to include the two new Character Bible and narrative records; the final exact commit passed both workflows.

This validates local source behavior and browser test scenarios. It does not prove physical Android acceptance, live Cloudflare push delivery, semantic manuscript quality, publisher compliance or print-production readiness.

PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 14. Book Director title/author dependency invalidation — 2026-12-27

**Implementation and verification commits:**
- `775d064c36fe34e5d4dd5233dd60c3160f2e0d93808974f104401d9ca310a277` — Book Director identity save now records title and author dependency changes.
- `84c3ea06b01478ea3031bd291bfb61423274e2b2569926e285209a60f0fa450e` — initial mobile browser regression coverage.
- `ddb89cc46bd2bc7b9e32469498e4d7639801b4cfe6ed5c704b877cedd545c048` — corrected the test to use the actual Book Director page and visible wizard steps.
- `7b17669671da03e3435e5b74a838d872ebf2a83a1fd1bf5e3e0b70e76e6e4189` — aligned the dependency-ledger assertion with the two identity entries now correctly recorded.

**Defect:** The full manuscript editor invalidated cover/quality/export dependencies when title or author changed, but Book Director's primary identity form did not. A user could therefore change book identity without invalidating downstream publishing work.

**Correction:** Book Director now maintains a per-project identity baseline. Input autosaves preserve the baseline; a committed field change or wizard progression compares the current title/author against that baseline and records the appropriate `title` and/or `author` dependency invalidation. The baseline is then advanced to avoid duplicate invalidations on subsequent wizard steps. This preserves ordinary autosave without writing one dependency event per keystroke.

**Verification on exact final code/test commit `7b17669671da03e3435e5b74a838d872ebf2a83a1fd1bf5e3e0b70e76e6e4189`:**
- Push workflow [#1199](https://github.com/cwang243-ux/Writheon-app/actions/runs/52125250083): test job passed, including mobile browser smoke tests and PWA package build/upload. Isolated preview deployment was still running at the time this record was written.
- Pull-request workflow [#1200](https://github.com/cwang243-ux/Writheon-app/actions/runs/52125253751): test job completed successfully, including mobile browser smoke tests and PWA package build/upload.
- Regression coverage edits the Book Director title and author through their visible wizard steps and checks that both dependency records are created.

The test history also caught and corrected two test-only issues: the first test attempt targeted a hidden field on the wrong page; the second expected three pending dependencies instead of five after the new title/author records were correctly added. The final exact commit passed both test workflows.

PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 15. Dependency-graph callsite coverage — 2026-12-27

**Test commit:** `2301e981523918fea55ebead3d2becb43a7c7cc0bb0acef2f38e54cc5e9cdac2`.

Added a regression guard that extracts all explicit `w15MarkDependency(...)` call types from `index.html` and `writheon-core-1.5.0.js`, then asserts that each one has a corresponding entry in `DEPENDENCY_GRAPH`. This catches future changes that emit an invalidation type without defining downstream impact.

Verification on the exact commit:
- Push workflow [#1203](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52125621582): test job passed, including unit/architecture/export/gateway tests, Worker bundle, local Durable Object lifecycle, EPUBCheck, PDF parser, mobile Chromium browser tests and PWA package build/upload.
- Pull-request workflow [#1204](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52125627778): test job passed, including the same test/build stages.
- Push preview deployment was still running at the time this record was written.

PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 16. Shared QAC release-approval contract — 2026-12-27

**Verified code checkpoint:** `63ce5ddbfd1a531a121dc3c5500bb10b52204b66a3ff4e1fee4db1eba7e7df20`.

A status-contract defect was found across three independent workflow decisions. The WQAC engine emits `baseline-passed` for a clean structural baseline, while the Quality stage validator, completion gate and Next Department router had inconsistent expectations.

The core now uses one shared predicate, `hasFullPlatformQacApproval(core)`, for all three decisions. It requires both:
- `lastRun.status === 'baseline-passed'`
- `fullPlatformValidation === true`

This deliberately distinguishes a successful structural baseline from full platform-specific validation. A baseline by itself cannot approve the Quality stage, mark a project production-ready or trigger the final completion notification. The old, unsupported `passed` status is not accepted as a substitute.

Regression tests cover the shared predicate, the Quality stage, the completion gate and the platform-validation blocker.

## 17. Department event routing and manual-workspace classification — 2026-12-27

**Verified code checkpoint:** `63ce5ddbfd1a531a121dc3c5500bb10b52204b66a3ff4e1fee4db1eba7e7df20`.

The department event audit identified three distinct routing cases that must not be conflated:
1. **Executable departments:** registered handlers that can be claimed and run by the queue.
2. **Manual workspaces:** known departments whose work remains queued for the user and must never be counted as automatically executable.
3. **Unknown consumers:** actors with neither a registered handler nor an explicit manual-workspace registration; these must not create orphan queue deliveries.

The code now explicitly registers manual workspaces as `book-director`, `manuscript`, `design-studio` and `publishing`. Explicit event routes may target only registered handlers or these manual workspaces. Unknown event types fall back to Project Memory, while a dynamically registered handler can still receive its own event. Project Memory is not duplicated when it is already the actor.

This preserves Manual/Hybrid/Automatic mode semantics: manual-workspace assignments remain queued and visible, while only executable handlers are offered Run controls or processed by the batch runner.

Regression coverage now verifies:
- Every explicit event consumer is either a registered handler or a registered manual workspace.
- Unknown actors do not create unexecutable deliveries.
- Runtime-registered handlers still receive and complete their events.
- Manual workspace tasks remain queued across Manual, Hybrid and Automatic execution.
- Retry and lease tests use an actual registered handler consumer.

**Verification on the exact code checkpoint `63ce5ddbfd1a531a121dc3c5500bb10b52204b66a3ff4e1fee4db1eba7e7df20`:**
- Push workflow [#52136028684](https://github.com/cwang243-ux/Writheon-app/actions/runs/52136028684): passed, including unit/architecture/export/gateway tests, Worker validation, local Durable Object lifecycle, EPUBCheck 5.4.0, independent PDF parser checks, mobile Chromium browser smoke tests and PWA package build/upload.
- Pull-request workflow [#52136038195](https://github.com/cwang243-ux/Writheon-app/actions/runs/52136038195): passed with the same validation stages.

PR #3 remains draft/open/unmerged. `main` remains untouched. Production readiness remains **NOT APPROVED**.


## 18. Compound department handoff requirements — 2026-12-27

**Audit finding:** The department handler registry contains 15 executable handler IDs, but the Next Department router represented each stage with only one primary consumer. Two workflow stages are compound:
- The fiction Characters stage requires both Character Development and Narrative Architecture reports.
- The Quality stage requires Quality Control evidence and an independent Sheriff consistency audit.

The stage gate already required both Character/Narrative reports, and QAC/Sheriff are separate registered handlers. However, the handoff record named only the primary department. This could send the user to Character Development or Quality Control without clearly exposing the second required handler. A single `handlerRegistered` boolean was insufficient evidence for a compound handoff.

**Correction on `writheon-complete-build`:**
- Next Department routes now declare explicit `requiredHandlers` for the compound Characters and Quality stages.
- Every handoff now records `handlerAvailability`, `missingHandlers` and `allHandlersRegistered`.
- Readiness is reported as `handler-unavailable` if any required handler is missing, rather than reporting the handoff as ready.
- Existing primary-consumer fields are preserved for compatibility; the router still does not execute the handlers or claim that a department has completed its work.
- Other registered-handler stages default to their single primary handler. Manual workspaces remain manual.

**Verification added:** `tests/core.test.mjs` now directly executes the Next Department handler against compound Characters and Quality stages and asserts that both required handlers are exposed, checked and reported available. The new test and source changes are committed in:
- `49a7495e393436f24da629ddb72ed4bc754b2599108fd8f6df2849d6e7474270` — handoff availability fields.
- `79f04fed14e3b82baf8f7bde1b2f65bae6a76b2045093deda7309683efd5898` — explicit compound handler requirements.
- `f692990e3ba87ec06681c785dc2bd17f3fdec379cee616b614978a20a2f704f6` — initial direct regression test.
- `2a29966c9bbe20708e15d3eb8f3b2d4f0c3f06260da08c10e6c25619bc9f8687` — corrected the test's source matcher before CI verification.
- `d5315e989da2430f816ed836cfb284ca07803aca776b80b7d2a62ea56cb537d5` — updated the architecture regression assertions for the explicit compound-stage labels and handler lists after the first CI attempt exposed the stale expectation.

**Audit boundary:** This improves routing completeness; it does not turn the deterministic local handlers into semantic editors, factual researchers, specialist reviewers or production certification. Handler reports remain subject to their documented scope, human review and fresh-evidence gates. CI for this new checkpoint must pass before the correction is treated as verified. PR #3 remains draft/open/unmerged, `main` remains unchanged, and production readiness remains **NOT APPROVED**.


## 19. Editing sign-off is now a hard prerequisite for Interior Design — 2026-12-27

**Audit finding:** The workflow invalidated Interior Design after manuscript changes, but the Interior Design handler and stage gate did not require a current Editing and Continuity report or the author's editing-stage confirmation. A user could therefore run and confirm Interior Design without completing the preceding editing sign-off. The prior dependency graph alone was insufficient because it invalidated stale work but did not enforce the prerequisite at execution time.

**Correction on `writheon-complete-build`:**
- The Interior Design handler now refuses to generate a review until a fresh Editing and Continuity report matches the current manuscript, narrative plan, Character Bible and saved book sections.
- The editing workflow stage must be marked completed and carry explicit `userAttested === true` before Interior Design can run.
- The Interior Design stage gate independently enforces the same prerequisite, so an old Interior Design report cannot be used to bypass the editing sign-off.
- The Interior Design evidence fingerprint now includes the editing report fingerprint and editing-stage status/attestation. A change or revoked sign-off makes the prior Interior Design evidence stale.
- Exposed the existing editing fingerprint helper for direct regression checks.
- Browser smoke coverage now runs a final Editing review after the latest upstream edits and records the author sign-off before the Interior Design test proceeds.

**Verification added:** Architecture assertions cover the sign-off contract; mobile browser acceptance now exercises the prerequisite in workflow order. Changes are committed in:
- `8a4c3e8122b237ebe62a71f38a61a53f574d839abb03826baec3e3be1b534332` — enforce Editing prerequisite in Interior Design handler, gate and evidence fingerprint.
- `ff0522da2eae70b081924f63c24a7b190a924d0b2d967da01a3aef1407c3cf2c` — architecture contract assertions.
- `b28d59ab20513cd3ef7a483f91ba2ba86de993197e16b98130290fbccae4138b` — browser acceptance workflow order and author sign-off.
- `2722baa4c3c3514e6f8bb011c9f5dba8a2372a3d1a56a47a00d26c527f061783` — exposed the Editing evidence fingerprint for regression checks.
- `7e48db0d40c4c105eb3af7ee310758d9994900a09c2d70028041fbcc8221b9f8` — corrected the architecture test matcher after CI showed it was asserting the wrong source-code branch; the application logic itself passed the other unit/architecture checks.
- `e7d88396687b0e1f4623b8f5d68a0a57288aff692e7773a2f308b0daacffef58` — corrected the browser acceptance setup to open System & Progress before interacting with its department queue; the first run confirmed unit/architecture and export checks passed but the browser test timed out because the queue was hidden on the Book Sections page.
- `28b7be9cb5c053b16efdf818a0b7495966e6da2333757bc68b90dcf3dfa7387e` — removed a call to the core module's private persistence helper from the browser test; the second run confirmed the queue visibility fix, then exposed that the helper is intentionally not a global browser API.
- `6bc575be6b773cf1d6c8041ac9bdb58240e58b19475db3823fca4c34545c1a2d` — added explicit pre-confirmation assertions that the editing report is fresh, the author sign-off is set, and Interior Design is truly the next incomplete stage; this makes the browser failure diagnostic rather than relying on assumed workflow state.
- `be7dd89e8d3445fe39290abf7d22549f7f97822c559ebe697b39d8c0eceac481` — exposed a read-only workflow stage-check diagnostic so browser acceptance can inspect the exact gate decision.
- `16bd08b76d508c648a904ad37b5b7fbd84d642a332fc02cfb367b71e6e2f4f66` and `299997436bf713ec367550065556da3f97fb4944ea5117feb935f4ed5bb29ccf` — record and assert Interior Design report freshness and the precise confirmation gate before invoking Continue.
- `b1afdecc6f0c9c99e201a73afcbd1eb6c3f2005ac4917d304b758e69e056b9c9` — fixed a quoting error in the new browser diagnostic assertion; the preceding run reached the test module but could not parse this line.
- `6fe347739a34477eee390a2fa716be075e76d138bc7dd8c620385f2f69d5343d` — extended browser diagnostics to capture the stage's post-Continue attestation, current gate result and visible system message, because the gate was ready before confirmation but the stage remained pending afterward.

**Audit boundary:** Editing remains a deterministic structural report and manual continuity checklist; it does not perform a semantic copyedit or prove correctness. Interior Design remains a specification review and rough page estimate, not typesetting or publisher certification. This correction enforces stage order and evidence freshness; it does not complete those specialist capabilities. CI must pass on the final checkpoint before this correction is treated as verified. PR #3 remains draft/open/unmerged, `main` remains unchanged, and production readiness remains **NOT APPROVED**.


## 20. Fix stage-reference invalidation during Interior Design confirmation — 2026-12-27

**Root cause established from browser evidence:** The Interior Design stage gate and its evidence fingerprint called `activeStages(pj)`. That helper calls `ensure(pj)`, which reconstructs the workflow-stage array. During `w15Continue`, the selected stage object was captured before validation; validation then rebuilt the array, leaving `mark()` holding a detached object. The app could display “Saved and registered” while the project’s actual Interior Design stage remained pending. This is an application state-management defect, not a browser-only test problem.

**Correction:**
- Interior Design stage-gate and fingerprint lookups now read the existing `pj.core.workflow15.stages` array directly instead of invoking the mutating `activeStages()` helper.
- The department handler may still use `activeStages()` when no in-flight stage object is being completed; the critical confirmation path no longer replaces the stage collection during validation.
- Added architecture guards to prevent these two lookups from regressing to `activeStages()`.
- Browser test diagnostics now capture the current gate, stage attestation, next incomplete stage and system message after Continue.

**Commits:**
- `0bee039919a670f618a683ebe0537673471febdc021cca79279af089835bcd47` — direct stage lookups in Interior Design gate and fingerprint.
- `aa75d040c74d14af1e4fb79ae4f03aa34c6c8c57c7fdf596b100d87522e7b287` — architecture regression guards.
- `ab0aff75d6591da50bd2f7bd14886a9d147a372f2941552310bbf404606a7c45` — removed the superseded architecture assertion that still expected the old mutating lookup after the source correction.

**Verification evidence:** The final checkpoint `8ebd8b68ea965fd55683a2043e443295ed5740b930aad0ab07da90262ef8cade` passed both workflows:
- Push CI #52140645794: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52140645794 — success.
- PR CI #52140650681: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52140650681 — success.
- Both include the unit/architecture/export/gateway suite, Worker/DO validation, local Durable Object lifecycle, EPUBCheck 5.4.0, PDF parser checks and mobile browser smoke tests.
- The push workflow also completed the isolated GitHub Pages preview deployment successfully.

**Verification boundary:** This confirms the current regression correction and test pipeline only. It does not establish production readiness, live Worker/Groq configuration, physical Android background behavior, full semantic specialist review or publisher acceptance. No production approval is implied.


## 21. Browser acceptance now uses the real Editing Continue control — 2026-12-27

The prior browser test established the Editing state by directly setting `status` and `userAttested`. That proved the Interior Design prerequisite but did not prove the author's actual Continue action could complete Editing. The test now prepares earlier stages, runs the final fresh Editing report, invokes the real `w15Continue()` control with the confirmation dialog accepted, rereads the persisted stage after the workflow's state reconstruction, and asserts:
- Editing is saved as `completed`.
- Editing carries `userAttested === true`.
- The next incomplete stage is Interior Design.

This is a stronger end-to-end acceptance check of the actual user-facing workflow. Test changes are in:
- `cd84bedb88b3d9de494f04c2a9e46b40c0e1311f86797030c8f826ec557d499f` — replace direct attestation mutation with actual Continue.
- `3d3a6506c6a9b0eb3b62934a6bebd3ce264e5ccd39845b3b9ce0570678399b35` — read the persisted stage after Continue.
- `025b514a2e0ce1a24cb964b1a447f1c594c3dd4ba4d24c280f7f35f64612ab69` — assert progression to Interior Design.
**Verification:** Final test checkpoint `c9bf1f919a56ba548f078d461f03c2d282773f10fb51745338f41749dd79d5df` passed both workflows after this real-Continue browser test was added:
- Push CI #52141113041: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52141113041 — success.
- PR CI #52141118237: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52141118237 — success.
- Both passed the mobile browser smoke tests and full test suite; the push workflow also successfully published the isolated GitHub Pages preview.

This does not change production-readiness status.


## 22. Enforce sequential author sign-off across Interior Design, Pagination and Cover Design — 2026-12-27

**Audit finding:** Fresh upstream report fingerprints alone did not explicitly require the author to have completed and confirmed the preceding production stage. That left a gap between evidence freshness and workflow approval. A downstream department could be asked to run independently of the prior stage's author sign-off.

**Corrections:**
- Pagination department handler now records a blocking finding unless Interior Design is both `completed` and `userAttested === true`, in addition to requiring a fresh, non-blocking Interior Design report and Book Sections report.
- Pagination workflow gate independently requires the confirmed Interior Design stage before accepting Pagination confirmation.
- Pagination evidence fingerprint now includes Interior Design report fingerprint, stage status and author-attestation state. Revoking or invalidating Interior Design sign-off therefore makes prior Pagination evidence stale.
- Cover Design department handler now records a blocking finding unless Pagination is both `completed` and `userAttested === true`.
- Cover workflow gate independently requires confirmed Pagination before accepting Cover Design confirmation.
- Cover evidence fingerprint now includes Pagination stage status and author-attestation state. Revoking or invalidating Pagination sign-off therefore makes prior Cover evidence stale.
- Unit tests cover both gates, both fingerprint invalidation paths, and both independent handler guards.
- Mobile browser smoke test now follows the correct recovery sequence after an upstream interior-specification change: rerun Interior Design, confirm Interior Design, rerun Pagination, then confirm Pagination. The prior test attempted to rerun Pagination before reconfirming Interior Design; the new handler correctly blocked it, and the test was corrected to follow the intended sequence.

**Code and test commits:**
- `c344f54297593eecddc4d56b5ed2eb0450d2ad355736aa83c8801abc487df5f0` — initial stage prerequisite and fingerprint changes.
- `82e4a5f413cac10c5976741405b9f97c4788a97c88bbe8522c5dcae1d7729b7a` — corrected the cover fingerprint composition.
- `6aa2651c6bff39b1751b71e06a7c109ed249feeb22cf748909cda5c79256f508` — unit and handler-guard regression tests.
- `d3ae232e58d081233943b271c4e1433f227be387f0e51e04550afa7957cf16ac` — kept the browser fingerprint export separate from its function definition for test extraction.
- `72fdbd5c5ee562b302577dcb7611bcd9b459854b507e3674b227101b42eaffbe` — updated the architecture assertion for the stricter Pagination gate.
- `3329a0555449c1d2bfcd2cda6e04d58596947a124d9c232b2c45af9c17d6d573` — corrected browser recovery sequence to confirm Interior Design before regenerating Pagination.

**Verification evidence:**
- An earlier run at checkpoint `72fdbd5c` passed unit/architecture tests but exposed the browser test's old out-of-order re-review sequence. The test failure confirmed the new Pagination handler was enforcing the intended prerequisite.
- Final code/test checkpoint `3329a0555449c1d2bfcd2cda6e04d58596947a124d9c232b2c45af9c17d6d573`:
  - Push CI #52144386529: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52144386529 — success, including mobile browser smoke tests.
  - PR CI #52144392068: https://github.com/cwang2431-ux/Writheon-app/actions/runs/52144392068 — success, including mobile browser smoke tests.
  - Push workflow also successfully published the isolated GitHub Pages preview.

**Verification boundary:** These checks establish sequential workflow prerequisites, evidence invalidation and the tested browser recovery path. Pagination is still a structural report and manual proofing checklist, not actual page layout, page-number calculation or rendered PDF inspection. Cover review remains a front-cover composition review, not a print-wrap or publisher certification. Production readiness remains **NOT APPROVED**; PR #3 remains draft/open/unmerged and `main` remains unchanged.


## 23. Owner-approved official Writheon emblem — 2026-12-30

Karl supplied and explicitly approved the official Writheon emblem artwork. This approval supersedes every earlier logo/emblem direction in this record and in earlier mockups.

**Authoritative source artwork:** the user-uploaded 500 × 500 PNG supplied in the 2026-12-30 conversation (original upload filename: `1000059173.png`). It is a black square containing the gold circular calligraphic W monogram and gold ornamental flourishes, the blue Writheon script wordmark, and the white `Create☆Write☆Publish` tagline with gold dots.

**Binding use requirements:**
- Use the exact supplied artwork. Do not redraw, trace, recreate, reinterpret, recolour, crop, distort, rearrange, replace, or add/remove any part of it.
- Preserve the black background, all lettering, flourishes, proportions, colours and spacing.
- Use the supplied artwork as the source for app branding and appropriate PWA icon assets. Any technical format/size conversion must be lossless and preserve the complete visible artwork; retain the original PNG as the source of truth.
- Do not use the previous blue-page/wings emblem, temporary emblem, or any invented substitute.
- Do not mark branding implementation complete until the original asset is committed to the working branch, referenced by the app and manifest, included in the service-worker cache and PWA package, and visually checked in both themes and at Android icon sizes.

**Implementation status at this record update:** owner approval and source image receipt confirmed; GitHub asset integration and visual/device acceptance remain pending. No claim of completed integration is made.


## 24. CI checkpoint and PWA branding asset audit — 2026-12-30

**CI evidence:** GitHub Actions run #2575 (run ID `52678584707`, checkpoint `7d5a8c3f9dfe8287ce9c9d5fece18009fecd7b7161dd3e87b9690ad19227b5bd`) completed successfully. The job passed unit, architecture, export and gateway tests; Cloudflare Worker and Durable Object bundle validation; local Durable Object lifecycle; official EPUBCheck 5.4.0; independent PDF parser checks; mobile Chromium smoke tests; and clean PWA package construction. The PWA archive was produced as workflow artifact `18209714329`. The isolated preview publish job was skipped because the current PR remains draft. This validates the tested checkpoint, not physical Android acceptance or production readiness.

**PWA branding audit:** Inspection of the successful CI PWA archive confirms it still packages the previous `writheon-logo.svg`, `writheon-symbol.svg`, `writheon-app-icon.svg`, `writheon-icon-192.png`, `writheon-icon-512.png` and `writheon-icon-maskable.svg`. Those are not yet replaced by Karl's newly approved artwork. The app header also still renders the text-only Writheon title rather than the newly approved full emblem image. Therefore the official emblem integration remains **NOT IMPLEMENTED** and the existing PWA package is not the final branded build.

**Next implementation gate:** The exact user-supplied 500 × 500 PNG must be committed as a repository asset without visual alteration. The app header, manifest icon declarations, service-worker shell cache and PWA package script must then point to the approved asset and appropriate full-artwork icon renditions. A fresh CI run must confirm the asset is present in the final archive, followed by visual checks at normal header scale and Android launcher icon scale in both themes. Do not close this item based on the documentation update or the passing pre-branding CI run.


## 25. Exact approved emblem committed to the application — 2026-12-30

- Added `writheon-emblem.png` to the development branch from Karl's supplied 500 × 500 PNG. The committed optimized PNG is pixel-for-pixel identical to the uploaded artwork when decoded to RGBA; only PNG encoding/palette metadata differs. No visible pixel was changed.
- Replaced the text-only header brand with the full emblem image and descriptive alt text. The logo is displayed as one intact square artwork; it is not cropped, recoloured, traced or reconstructed.
- Updated the PWA manifest to declare the supplied complete artwork as the application icon (500 × 500 PNG, purpose `any`). The older provisional icon artwork is no longer declared as the app icon.
- Updated the service-worker shell cache and PWA packaging list to include the exact emblem asset and stop packaging the earlier substitute icon files.
- Increased header space to accommodate the complete artwork on desktop and mobile.
- This commit is an implementation checkpoint only. The next gates are fresh CI/package verification, checking the icon inside the built archive, checking light/dark rendering in browser screenshots, and physical Android launcher/install acceptance. No production release is approved by this change alone.


## 26. Whisper browser regression correction and full CI checkpoint — 2027-01-01

**Development commit:** `3ad71e85a65a520027d167df8af8976f1587a5b18a19fa75aa6f5151796d4a8e` — corrected the Playwright `waitForFunction` options argument in the Groq Whisper browser test and added timeout diagnostics for voice status, dictation control, request count, transcription-request observation, recorder states and browser errors. The test now supplies the function argument explicitly as `null` and the timeout in the third parameter. This corrects the test's timeout configuration; it does not weaken the transcription assertion.

**CI evidence:**
- Push run `53071722999`: https://github.com/cwang2431-ux/Writheon-app/actions/runs/53071722999 — completed successfully.
- Pull-request run `53071728035`: https://github.com/cwang2431-ux/Writheon-app/actions/runs/53071728035 — completed successfully.
- Both runs passed the main unit/architecture/export/gateway suite (216 passed, 0 failed), Worker and Durable Object bundle validation, local SQLite Durable Object lifecycle (1 passed), official EPUBCheck 5.4.0, independent PDF parser checks, mobile browser smoke tests (9 passed, 0 failed), and clean PWA package construction (38 files uploaded; 26 asset references verified).
- Both runs skipped the GitHub Pages publish job as intended. No production deployment or merge was performed.
- PR PWA build artifact from run `53071728035`: artifact ID `18374665345`, archive SHA-256 `bf73e85a4481e01c4dcf2ebfe2e17eae5536c0c54ff452554b75ffd726c8cbd1`. This is a CI verification artifact, not the final user handoff package.

**Verification boundary:** The green workflow establishes automated validation for this commit and reproducible package construction. It does not establish live Groq/Cloudflare credentials, deployed Worker operation, physical Samsung Android installation/acceptance, Canva end-to-end traceability, production-grade print PDF, or full semantic/factual/legal/originality QAC. Keep PR #3 draft/open/unmerged and `main` unchanged pending the remaining gates and Karl's explicit approval.


## 27. Backup/restore, active-project reload, and voice-status regression verification (2027-01-01)

- CI run **53077875524** (push) and PR run **53077878531** both completed successfully on commit `546e8fed4e1743b5ec712b041680284c157205bca709dd633db005272a282e2e`.
- Mobile browser smoke tests passed, including backup export/import, secret exclusion, preservation of local AI/gateway settings, restored manuscript content, and active-project persistence after reload.
- Root cause fixed in `index.html`: startup previously cleared `db.active` unconditionally. Startup now preserves the active project when it remains in the saved project collection, and clears only stale references. Application fix commit: `7656308a41d6d706c827f7307a8712ec3d39082873d3ad85465ef07506f66ff7`.
- Voice UI regression addressed by separating device narration status from Groq/device dictation status. Dictation feedback no longer shares the narration status element. Application commit: `de5060c560aa44ec0f3107aef0b54ef13d635671142db2a331e3d79870eb4691`.
- Playwright wait handling corrected to pass timeout in the options argument rather than the function-argument slot. Test commit: `546e8fed4e1743b5ec712b041680284c157205bca709dd633db005272a282e2e`.
- Full run checks passed: unit/architecture/export/gateway tests; Cloudflare Worker and Durable Object validation; local Wrangler SQLite task lifecycle; EPUBCheck 5.4.0; independent PDF parser checks; mobile browser smoke tests; clean PWA package build with 26 asset references verified. Artifact uploaded for CI traceability only: ID `18376243184`, SHA-256 `d742445078682c94c7c273a92cbb9d1a95e53159d5966204b9e1d4c80352bb43`. This is **not** a final user handoff package.
- GitHub Pages publishing job was skipped. No merge to `main`, no production deployment, and no interim PWA delivery.
- Remaining release blockers are unchanged: live Groq/Cloudflare service acceptance requires Karl's authorized credentials and approval; physical Samsung Galaxy A05 Android acceptance remains outstanding; Canva integration entry point/evidence still needs traceability without replacing the existing feature; broader end-to-end author journey and 19-workspace/action audit remain to be completed; specialist semantic/legal/print-production checks remain distinct from automated structural tests.

## 28. Workspace handler audit and publishing-cover traceability review — 2027-01-01

**Workspace integrity audit**
- Corrected the inline-handler audit to recognize a public window alias only when its target function is already registered. This covers the existing window.w15RenderSystem = render export without adding a blanket allow-list exception for the public name.
- Fix commit: 086333ac726e0fc620f4eb7b36e8ffe8627d98099a47ffa62e5cd22bddb1381b.
- The audit checks all 19 declared navigation page keys, matching page sections, duplicate HTML IDs and inline click-handler registration.
- Successful CI: push run [53165522531](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53165522531) and PR run [53165526534](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53165526534). Both passed.
- Main unit/architecture/export/gateway suite: 219 passed, 0 failed. Local SQLite Durable Object lifecycle: 1 passed. Mobile browser suite: 10 passed, 0 failed. Official EPUBCheck 5.4.0 completed successfully. Independent qpdf/Poppler PDF proof checks passed, including four embedded Unicode Noto Serif faces. Worker/Durable Object validation passed. Clean PWA packaging verified 26 asset references and uploaded 38 files.
- CI artifact ID: 18410974785; archive SHA-256: e2784989f7b9772e5969f2243bcd5bd75082f0e457fc63df7a1f657a345da309. This is a CI verification artifact only, not the final handoff package.
- GitHub Pages publishing job was skipped in both runs. PR #3 remains draft/open/unmerged; production main and public Pages remain untouched.

**Canva integration traceability**
- Karl's owner-confirmed Canva connection remains a feature to preserve; do not remove it or substitute a generic external link/manual canvas.
- Direct inspection of the current branch's index.html, writheon-core-1.5.0.js, feature-status record, README and repository tree did not locate a Canva-specific control, API/handoff implementation or separately named integration module. Commit-message searches for Canva, canva.com, Canva integration and Canva handoff returned no matching commits.
- This is an evidence gap, not proof that Karl's connection is absent. The existing Cover Studio and Design Studio must remain intact while the original Canva route is traced from earlier project history or owner-provided entry point. No Canva code was changed in this checkpoint.

**Cover/publishing boundary**
- Current UI explicitly labels the manual Design Studio as an initial editable canvas, not a full professional layered editor. The Cover Studio supports imported artwork and front-cover PNG/JPG composition; AI image generation is not enabled in this free local build.
- The paperback full-wrap exporter is a rasterized JPEG image placed into a one-page PDF at nominal 300 PPI. It creates a formula-based draft, not a printer-generated template or certified print file. It supports only KDP/Lulu paperback; it does not implement hardcover board/hinge geometry, IngramSpark template import, CMYK/PDF-X validation, barcode generation/validation, fold/safe-zone checks, or production preflight.
- The exporter deliberately checks supported platform, edition, page count, trim, paper, bleed, saved calculation freshness, front-artwork presence and back-cover copy. It reserves a blank barcode area and reports certified:false.
- KDP's current official cover guidance confirms its paperback spine multipliers (white 0.002252 in/page; cream 0.0025; standard colour 0.002252; premium colour 0.002347), 0.125 in outer bleed, one-piece cover PDF, 300 DPI image guidance and spine-text eligibility at 79 pages or more (Cover Studio's own minimum may be 80). Sources: https://kdp.amazon.com/en_US/help/topic/G201953020 and https://kdp.amazon.com/en_US/help/topic/G201857950.
- Lulu's current public paperback formula remains (page count ÷ 444) + 0.06 in; hardcover spine widths are product/page-count table-driven and must not be inferred from the paperback formula. Sources: https://www.lulu.com/create and https://help.api.lulu.com/en/support/solutions/articles/64000254616.
- The app correctly refuses to calculate automatic wrap geometry for unsupported printers and directs users to the exact current template. Remaining work is to add template-driven geometry and a real full-wrap browser regression fixture before any production cover claims.

**Release boundary**
- The green CI run validates the automated suite and clean package build only. Live Groq/Cloudflare acceptance, physical Samsung Galaxy A05 testing, traceable Canva acceptance, exact printer-template cover output, production print interiors and full specialist semantic/legal/originality QAC remain outstanding.
- No production merge, public Pages deployment or final PWA handoff is authorized by this checkpoint.


## 29. Full-wrap PDF export regression and saved-composition recovery — 2027-01-01

**Application fix**
- Found a saved-artwork recovery defect in `w15BuildFullWrapPdf`: when a previously saved flattened composition existed in `designStudio.imageData` but no raw `sourceImageData` remained, the exporter accepted the saved image but then saved a blank live canvas over it.
- The exporter now reloads the saved flattened composition, verifies its persisted state and effective 300-PPI resolution, and uses it directly as the front panel without redrawing or overwriting the stored composition.
- When raw `sourceImageData` exists, the existing editable-layer composition path remains in use. When only the legacy Cover Studio `cover.imageData` exists, the exporter reloads that artwork before composing text layers.
- Fix commit: `6084b18c60c4415c94d2b1e635b4f461ff8e45355428012bd055ec13d9fe64d9`.

**Browser regression coverage**
- Added `tests/full-wrap-export-browser.test.mjs` and included it in the mobile Chromium CI command.
- Coverage includes KDP 5 × 8 in / 120-page / white-paper geometry (0.27024-in spine; 10.52024 × 8.25-in wrap; 3156 × 2475 px at 300 PPI), exact PDF page-box checks within the renderer's two-decimal-point precision, and explicit refusal for unsupported IngramSpark geometry, stale page-count calculations, missing back-cover copy, missing artwork and artwork below 300 PPI.
- Added a saved-flattened-composition regression proving that the saved image remains unchanged after full-wrap export. The broader browser-smoke fixture now uses an 1800 × 2700 px 6 × 9 in cover, so it meets the 300-PPI gate rather than relying on a low-resolution 1600 × 2560 px fixture.
- The 6 × 9 in / 240-page / white-paper fixture verifies 0.54048-in spine, 12.79048 × 9.25-in wrap and 920.91 × 666.00 pt PDF MediaBox. The page-box values are rounded to two decimal points by the PDF writer; the underlying physical calculation remains unrounded.

**Successful automated verification**
- Tested code/test head: `a8378992e8d5abef8af286b00ee50cb585f765ec109fa2ebad99e6013e88c51e`.
- Push workflow [53212474269](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53212474269) and PR workflow [53212478740](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53212478740) both passed.
- Unit/architecture/export/gateway suite: 219 passed, 0 failed. Local SQLite Durable Object lifecycle: 1 passed. Mobile Chromium browser suite: 11 passed, 0 failed, including the new full-wrap regression and saved-composition recovery test.
- Worker/Durable Object validation, official EPUBCheck 5.4.0, independent PDF proof checks, clean PWA packaging and artifact upload passed. PWA package verified 26 asset references.
- CI artifact [18430613548](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53212474269/artifacts/18430613548), 2,016,427 bytes. Verification artifact only, not the final user handoff package.
- Pages publication was skipped. PR #3 remains draft/open/unmerged. Production `main` remains at `9ce5f7984acc449d9802aba8d9446a11c12eb8cc42cb95bde6f7501abf6f418b`; no production deployment or final PWA handoff occurred.

**Canva history and evidence boundary**
- Prior project discussion described the intended `Cover Design Studio` Canva partner flow: Writheon prepares trim, bleed, spine, title, author and design brief; the user edits/exports in Canva; the returned file is checked in Writheon for dimensions, resolution, format and print specifications.
- Karl's owner-confirmed Canva connection remains a feature to preserve. Whole-word searches of the current branch and older branches' `index.html` files found no Canva-branded runtime entry point, `canva.com` endpoint or API/OAuth/handoff code; the matches previously found in older source were the unrelated word `canvas`.
- This is still a traceability gap, not proof that no external Canva-side setup exists. Do not replace the existing feature with a generic link or manual editor. The precise app entry point and end-to-end acceptance path remain outstanding.

**Remaining print/release boundary**
- The full-wrap output remains a formula-based raster cover draft, not a printer-generated template or certified production PDF. Only KDP/Lulu paperback profiles are supported. Hardcover board/hinge geometry, IngramSpark template import, barcode generation/validation, CMYK/PDF-X, fold/safe-zone checks and production print preflight remain unsupported.
- A saved composition must meet 300 PPI at the chosen trim size. For a 6 × 9 in cover, a flattened image smaller than 1800 × 2700 px is correctly rejected. The default 1600 × 2560 px canvas is therefore not sufficient by itself for a 6 × 9 in 300-PPI print cover.
- Live Groq/Cloudflare acceptance, physical Samsung Galaxy A05 acceptance, traceable Canva handoff acceptance and broader semantic/specialist QAC remain release blockers.


## 30. Independent paperback spine-formula verification — 2027-01-01

**Application safeguard**
- Hardened `w15BuildFullWrapPdf` so it independently recomputes the expected paperback spine width from the selected platform, paper stock and final page count before accepting the saved spread dimensions.
- Amazon KDP uses its paper-specific page factors: white 0.002252 in/page, cream 0.0025 in/page, standard colour 0.002252 in/page and premium colour 0.002347 in/page. Lulu uses its paperback estimate `(pages / 444) + 0.06 in`.
- The saved spine must match the six-decimal calculated value within 0.000001 in. The existing spread consistency check remains in place. Invalid/nonpositive trim dimensions now fail closed.
- This prevents a modified spine value from passing merely because the overall spread width was modified to match it.
- Application commit: `a82efaeab606ed8585c027b1a2b90d1e6394553d336db5d71fe2bd5beabfa88a`.
- Browser regression commit: `d39983253767d07a1e6254e219403a4c5c222cdd6631323f63baef7201e7aa12`.
- The regression deliberately increases the saved spine by 0.03 in and adjusts the spread width to remain internally consistent. Export must still reject it with the printer/page/paper formula mismatch.

**Automated verification**
- Push workflow [53213627792](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213627792) and PR workflow [53213632367](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213632367) both completed successfully.
- Unit/architecture/export/gateway: 219 passed, 0 failed. SQLite Durable Object lifecycle: 1 passed. Mobile Chromium browser suite: 11 passed, 0 failed. Official EPUBCheck 5.4.0, independent PDF inspection, Worker/Durable Object validation, clean PWA packaging and artifact upload passed.
- Push CI artifact [18430094528](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213627792/artifacts/18430094528), 2,016,622 bytes. PR CI artifact [18430857066](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213632367/artifacts/18430857066), 2,016,617 bytes. These are automated verification artifacts only, not the final PWA handoff.
- Pages publication was skipped. PR #3 remains draft/open/unmerged. Production `main` and the public Pages deployment were not changed.

**Release boundary**
- This change strengthens the formula-based paperback draft gate only. It does not add hardcover geometry, IngramSpark template import, printer-certified output, barcode validation, CMYK/PDF-X, or production print preflight.
- Canva remains an owner-confirmed integration whose runtime entry point and end-to-end handoff are not traceable in the reviewed repository. Preserve it; do not substitute a generic link or manual editor.
- Live Groq/Cloudflare acceptance, physical Samsung Galaxy A05 acceptance and specialist semantic/factual/originality/legal QAC remain outstanding.


## 31. Lulu paperback formula acceptance added — 2027-01-01

- Extended the full-wrap browser regression to exercise a valid Lulu paperback calculation as well as KDP. The test checks the Lulu estimate `(120 / 444) + 0.06`, rounded to six decimal places, and confirms that the exporter accepts the correctly calculated Lulu profile.
- The same browser test also verifies KDP geometry, saved-composition recovery, rejection of unsupported IngramSpark geometry, stale page count, altered KDP spine formula despite self-consistent spread dimensions, missing back-cover copy, missing artwork and low-resolution artwork.
- Latest application commit: `a82efaeab606ed8585c027b1a2b90d1e6394553d336db5d71fe2bd5beabfa88a`. Latest browser test commit: `0ede2dd591806084eb4c1d5b8077d506487630d9d459fcfb53119bbd79260932`.
- Push workflow [53213990023](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213990023) and PR workflow [53213994125](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213994125) both passed.
- Unit/architecture/export/gateway: 219 passed, 0 failed. SQLite Durable Object lifecycle: 1 passed. Mobile Chromium browser suite: 11 passed, 0 failed. EPUBCheck 5.4.0, independent PDF checks, Worker/Durable Object validation and clean PWA packaging passed.
- Push artifact [18430263480](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213990023/artifacts/18430263480), 2,016,617 bytes. PR artifact [18431920145](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53213994125/artifacts/18431920145), 2,016,614 bytes. Both are verification artifacts, not final PWA handoff packages.
- Pages publication was skipped. PR #3 remains draft/open/unmerged. Production `main` and public Pages remain unchanged.


## 32. Cover capability-disclosure regression — 2027-01-01

- Added `tests/cover-capability-disclosure.test.mjs` to guard against overstating current cover-production capabilities.
- The regression checks that Cover Studio distinguishes a front-cover image from a complete print wrap, and that Manual Design Studio is not represented as a finished professional layered editor.
- It also protects the distinction between draft composition and publisher-ready print output. This is a truthful-capability regression; it does not implement missing cover-production features or certify a print file.
- Test commit: `a019bf1354f071fd95a107578f40c6ba0f3ddf24bdc2e352cfa71f3a98d813e4`.
- Push workflow [53242222269](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53242222269) completed with conclusion `success` on the completion branch.
- PR #3 remains open and draft. Production `main` and public Pages remain unchanged; no final PWA handoff was made.


## 33. Print-cover artwork import resolution safeguard — 2027-01-01

- Fixed the Cover Studio image importer: its previous 1,800-pixel longest-edge cap unnecessarily downsampled imported artwork intended for larger print covers. The importer now allows up to 3,300 pixels on the longest edge and still never upscales a smaller source image.
- 3,300 pixels accommodates the long edge of an 8.5 × 11 in cover at 300 PPI. This preserves more source detail for later composition; it does not guarantee the short-edge resolution, correct aspect ratio/crop, colour profile, safe zones or printer acceptance. The separate cover review and full-wrap preflight remain necessary.
- Application commit: `fa389b3a3f95ca67e1b982b8d6bcebf515328b9f7f8df03eeb01dd166bafce1e`.
- Added `tests/cover-image-resolution.test.mjs` to prevent regression to the 1,800-pixel cap and to ensure the importer does not upscale smaller sources. Test commit: `4de80f3fcf458f5c07c165077c77a9a03d5719fc2582db2c57b0bf2d385e5259`.
- Push workflow [53243042015](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53243042015) and PR workflow [53243046534](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53243046534) both completed successfully. Unit/architecture/export/gateway tests, Worker/Durable Object validation, SQLite lifecycle, EPUBCheck 5.4.0, independent PDF inspection, mobile Chromium browser tests, clean PWA packaging and artifact upload all passed.
- GitHub Pages publication was skipped. PR #3 remains open/draft/unmerged. Production `main` and public Pages remain unchanged; the CI artifact is verification-only, not the final PWA handoff.


## 34. Responsive front-cover title composition — 2027-01-01

- Improved the Cover Studio front-cover preview so title text is measured against the actual canvas width, wrapped into a bounded number of lines, and rendered with a font size that scales with the selected canvas. Subtitle and author typography also scale with canvas dimensions to reduce clipping on alternate canvas sizes.
- Added `tests/cover-title-layout.test.mjs` to guard the measured-width wrapping, bounded line count and canvas-relative layout behavior.
- Application commit: `d819a31a9da899bde8f7ecb6c775ff2712ded9c23923ad690f8d8d4947614674`.
- Regression test commit: `822dea497bee0561a7333f07f81660edfcab702936ed5785e7b373932e7462c1`.
- Push workflow [53243635759](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53243635759) and PR workflow [53243639855](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53243639855) both completed successfully, including the complete test suite, EPUBCheck, independent PDF inspection, mobile Chromium browser tests, clean PWA packaging and artifact upload.
- This is a front-cover preview improvement only. It does not implement a professional layered editor, image generation, a complete printer-template workflow or print certification. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.


## 35. Manual cover text-layer font-weight control — 2027-01-01

- Added a Regular/Bold font-weight selector to the selected text-layer controls in Manual Design Studio.
- Selecting an existing layer restores its saved weight; changing the selector updates the layer model, and the existing canvas renderer applies that weight. The default for older layers remains Regular, preserving backwards compatibility.
- Added `tests/cover-layer-font-weight.test.mjs` to check the UI control, selection restoration, model update and renderer use.
- HTML/UI commit: `fcd485ba87bea93a13f66018f264f77862bed19fa539b7356352aa46ad2b7431`.
- Core implementation commit: `a8d9e54caf370a68b3a5316fc35366077c1a00e644d11382769fad770401f374`.
- Regression test commit: `e1c2b38384d967ec4e294e04162aa2705e86ada23ede3961b7488b98e29f1d15`; assertion correction: `ee3db21d194b4a9f3d2dd4a7211af697b7defda2d0e424220e5cee5ef4a0b7d5`.
- Push workflow [53244393549](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244393549) and PR workflow [53244398409](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244398409) both completed successfully.
- This adds a basic typography control to the existing editable text layers; it does not turn the workspace into a full professional design suite or certify print output. PR #3 remains open/draft/unmerged; production `main` and public Pages remain unchanged.


## 36. Manual cover text-layer italic style — 2027-01-01

- Added an Upright/Italic selector beside the existing Regular/Bold font-weight control for selected manual cover text layers.
- Layer selection restores saved style; edits persist `layer.style`; the canvas renderer and pointer hit-testing both use the matching italic/bold font declaration. Older designs without a style value default to Upright.
- Added `tests/cover-layer-italic-style.test.mjs` to check the editor control, saved-style restoration, model persistence, rendering and hit-testing font metrics.
- HTML control commit: `bdc7bd237ac7a0d7aae44d25a911118e20326155ddf9e604bea7ba57f3190d57`; markup correction: `9f60840a6ee329904d8a94a62d33ef2995df54306e8fb6adbbe68592b954bc87`.
- Core implementation commit: `c6cbda80a3055503ec5ddac2ec78d63c868876fd9b1f3e465974b9be288e8dfe`.
- Regression test commit: `48a4f4c7eef60ea6520b8df601ef56216643a7079c7e8577f2f5d3c352ade477`.
- Push workflow [53244954188](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244954188) and PR workflow [53244957942](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244957942) both completed successfully.
- This extends basic text styling only; it does not create a complete professional layered design suite or certify print output. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.


## 36. Manual cover text-layer italic style — 2027-01-01

- Added an Upright/Italic selector alongside Regular/Bold for selected manual cover text layers.
- Layer selection restores saved style; edits persist `layer.style`; the canvas renderer and pointer hit-testing use matching italic/bold font declarations. Older designs without a style value default to Upright.
- Added `tests/cover-layer-italic-style.test.mjs` to verify editor control, saved-style restoration, model persistence, rendering and hit-testing font metrics.
- UI commit: `bdc7bd237ac7a0d7aae44d25a911118e20326155ddf9e604bea7ba57f3190d57`; markup correction: `9f60840a6ee329904d8a94a62d33ef2995df54306e8fb6adbbe68592b954bc87`.
- Core commit: `c6cbda80a3055503ec5ddac2ec78d63c868876fd9b1f3e465974b9be288e8dfe`; regression test: `48a4f4c7eef60ea6520b8df601ef56216643a7079c7e8577f2f5d3c352ade477`.
- Push workflow [53244954188](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244954188) and PR workflow [53244957942](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53244957942) both passed.

## 37. Manual cover text-layer line spacing — 2027-01-01

- Added an adjustable line-spacing control (80–200 percent) for selected manual cover text layers, defaulting to 112 percent.
- Selection restores the saved value; edits persist `layer.lineSpacing`; canvas rendering and pointer hit-test bounds both use the same clamped value. Existing projects without this property retain the previous 112 percent default.
- Added `tests/cover-layer-line-spacing.test.mjs` to verify control bounds, persistence, backward-compatible default, rendering and hit-testing geometry.
- UI commit: `3739540651b4557c4113f4764fb42db0aa4ca4e1aa70ad9d7fa6a7766228c517`; core commit: `ecc94684efc85591f6bda2e0825863614a32d17436942b6d8ddbdfbf48335a69`; regression test: `7615beb2dfb2d70222d36b12fe62ea21a1e7af10ed7f53e180260d69bce5f38d`.
- Push workflow [53245201212](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53245201212) and PR workflow [53245205994](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53245205994) both passed.
- These changes extend the basic text-layer editor; they do not represent a complete professional layered design suite or print certification. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.


## 38. Manual cover text-layer opacity — 2027-01-01

- Added a 0–100 percent opacity control for selected manual cover text layers. Selecting a layer restores its saved opacity; edits persist `layer.opacity`; the canvas renderer applies alpha per layer and resets it after each layer so transparency does not leak to subsequent text.
- Existing projects without an opacity value default to 100 percent. The control clamps values to the supported range.
- Added `tests/cover-layer-opacity.test.mjs` to verify control bounds, saved-value restoration, backward-compatible default, rendering and alpha reset.
- UI commit: `820a6aded43e3f0aa6e243330f69f0448d9c9f42900b83da87db712d6b05d8cd`; core commit: `cc2b222835727558c94525bf1ef0940a206d70bad82296a87f233171941fc1ec`; regression test: `28928077136c7a5c571e5df4beef0bef4080b081832458c0c9a628b67fedd1a8`.
- PR workflow [53245525042](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53245525042) completed successfully. Push workflow [53245517789](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53245517789) was still running at the time of this record update.
- This extends the existing manual text-layer controls; it does not certify print output or complete the full professional design suite. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.


## 39. Manual cover text-layer shadow presets — 2027-01-01

- Added a per-layer Text shadow selector with None, Soft and Strong presets in Manual Design Studio.
- Selecting a layer restores its supported preset; editing persists `layer.shadow`; the canvas renderer applies the selected blur and alpha settings independently to each text layer. Existing designs without a value default to Soft to preserve the previous renderer appearance.
- Added `tests/cover-layer-shadow.test.mjs` to verify the editor control, available presets, restoration, backwards-compatible default, persistence and renderer behavior.
- UI commit: `eab7932b679b8d7bffcc17f2b05a5e811412eb2e2a9a4efe13682b0ae228fcdf`.
- Core commit: `e1fcf2be30fae12fa2181b36e937cd83d0294ac4246cb4f580d0a080c62dcc38`.
- Regression test commit: `b8c014791a0a7dc86abdc7bf60e83b2cc1b2c5e156d28c7522e17b29a6ea5cb5`.
- Push workflow [53246227430](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53246227430) and PR workflow [53246231686](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53246231686) both completed successfully.
- This adds text-shadow presets to the existing manual layer editor; it does not represent a full professional design suite or print certification. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.

## 40. Cover-layer CRUD persistence browser regression — 2 January 2027

- Added a real mobile Chromium browser regression for manual Cover Studio layer lifecycle and persistence. It creates and duplicates a custom text layer, changes stacking order, deletes the duplicate, and verifies the remaining layer collection in the persisted project model.
- The regression then saves edited text-layer settings, reloads the browser, verifies the settings return to the editor controls, and checks that the project backup contains the saved layer properties.
- Added a small public accessor for the selected layer ID so the browser test can inspect the active selection without reaching into a private lexical variable. The first run exposed this test-harness access issue; the accessor and test were corrected.
- Final tested head: `22aaf98655f35bf235f499cc2cd7e2af3e482427c831cc367446343629d9f58b`.
- PR workflow [53252220996](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53252220996) passed: 219 unit/architecture/export/gateway tests, 1 SQLite Durable Object lifecycle test and 12 mobile Chromium browser tests, all with zero failures. Worker/Durable Object bundle validation, EPUBCheck 5.4.0, independent PDF inspection, clean PWA packaging and artifact upload also passed.
- GitHub Pages publication was skipped by the workflow. PR #3 remains open/draft/unmerged; production `main` and public Pages remain unchanged. This CI artifact is a verification build, not the final PWA handoff.


## 41. Selected cover-layer immediate persistence — 2 January 2027

- Selected manual Cover Studio text-layer edits now commit through the existing layer-mutation persistence path after the editor update. The text field commits on change/field completion rather than on every keystroke; the mutation is logged and storage verification is checked, with a warning if persistence cannot be confirmed.
- Expanded the mobile Chromium persistence regression to inspect the saved project model before the separate “Save editable design” action, proving the layer properties are persisted immediately after the editor field is committed.
- Updated the older browser smoke test to blur/commit the text field before invoking the explicit design save, matching the field's change-event contract. This corrected the test sequence; it did not remove the autosave behaviour.
- Latest branch head: `456ea9b14ae03e32066254422126bc581dbfd9baa31eb81330e046a7a0964bb1`.
- Push workflow [53325912445](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53325912445) and PR workflow [53325916222](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53325916222) both passed. Unit/architecture/export/gateway suite: 219 passed, 0 failed; SQLite Durable Object lifecycle: 1 passed; mobile Chromium browser suite: 12 passed, 0 failed. Worker/Durable Object validation, EPUBCheck 5.4.0, independent PDF inspection, clean PWA packaging and artifact upload passed.
- Push verification artifact: [18476303318](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53325912445/artifacts/18476303318), 2,017,993 bytes. This is a CI verification artifact, not the final PWA handoff.
- Pages publication was skipped in both workflows. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.


## 42. Cover image import immediate persistence — 2 January 2027

- Cover Studio now waits for the selected image to load and decode before assigning it to the project, drawing it to the canvas and calling the project persistence path. FileReader and image-decode failures are reported; the UI does not claim a successful save when storage verification fails.
- Added a mobile Chromium regression that imports a valid PNG fixture, verifies the `sourceImageData` data URL is present in persisted project data before the separate “Save editable design” action, reloads the browser and confirms the imported image data remains available.
- Latest code/test head: `97a75f1ffc7192862c9dcd2e7f5a1d3f7caf944700192766258b74c68ff59cfb`.
- Push workflow [53327405116](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53327405116) and PR workflow [53327410757](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53327410757) both completed successfully. Mobile Chromium browser suite: 12 passed, 0 failed. Worker/Durable Object validation, SQLite lifecycle, EPUBCheck 5.4.0, independent PDF inspection, clean PWA packaging and artifact upload passed.
- Push CI artifact [18476768494](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53327405116/artifacts/18476768494), 2,018,265 bytes; SHA-256 `0b58f6bfd0d282f6a35ed6b830def0c4926038779d662e2b0f8381e5c9b7c63f`. Verification artifact only, not final PWA handoff.
- Pages publication was skipped. PR #3 remains draft/open/unmerged; production `main` and public Pages remain unchanged.
