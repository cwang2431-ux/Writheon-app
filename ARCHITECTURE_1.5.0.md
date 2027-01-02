# Writheon 1.5.0 — Architecture and implementation record

## Release scope
This is an additive upgrade from 1.4.0. It preserves the original local project store key (`writheon_foundation_v01`) and adds a 1.5.0 orchestration layer. Previous release archives are unchanged.

## Implemented in this build
- Additive project-core migration to schema 1.5.0.
- Offline-first workflow stage register, global Continue action, progress display, stage validation, local completion gate and export notifications.
- Manual publishing-profile save without AI and built-in Offline FAQ page.
- Manual Character Bible and narrative POV/tense controls; saved context is passed into manuscript prompts.
- Basic dependency invalidation API for title/author, page-count and platform changes.
- Cached, source-linked starter rules for KDP Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules.
- QAC handoff to the existing deterministic structural baseline, with evidence saved in project state.
- Separate local Sheriff consistency audit of available QAC evidence and stage claims. This is not tamper-proof against the device owner or browser developer tools.
- New manual front-cover composition canvas with image import, portrait/landscape/square/custom pixel dimensions, image fit, background, title/subtitle/author text, local editable settings, PNG export.
- Header emblem moved to the left of the Writheon wordmark.
- Service worker cache updated to include the new offline orchestration module.
- Per-consumer department delivery ledger with independent claims, worker ownership, five-minute renewable leases, stale-lease recovery, explicit acknowledgements, failure/retry states and targeted delivery execution.
- Audit activity and department handoffs share one event record; each routed consumer gets its own delivery, and the delivery carries the linked audit entry ID.
- Registered department-handler API with a built-in project-memory handler that stores routed events in a bounded shared-project inbox. Missing handlers are blocked explicitly; handler exceptions become failed deliveries. This is local, manually invoked execution—not an autonomous background scheduler.

## Not implemented / not certified
- Full independent semantic, factual, plagiarism/originality, legal, mathematical, scientific, accessibility and specialist validation.
- Complete Canva-class layer editor, crop masks, object selection, background removal, advanced typography, effects, vector tools, template library, AI artwork generation and asset-provider licensing integrations.
- Full print production engine for DOCX/EPUB/PDF, complete paperback/hardcover full-wrap PDF, KDP-specific page-count/paper spine calculator and PDF preflight.
- Exhaustive current standards catalogue for every product/locale/trim/ink/paper/binding combination and every supported platform. The included KDP registry is an initial cached baseline; it must be expanded and re-verified against official platform documentation before claiming complete compliance.
- Full automated and hybrid Prompt-to-Publishing handoffs across all departments.
- Full offline project backup scheduler, cross-device sync, conflict resolution, cloud storage, secure OpenAI provider integration, multi-provider router and durable server task queue.
- Real Android/mobile/browser acceptance tests, deployed Worker tests, live provider calls, KDP upload/previewer tests and print-shop validation.

## Offline behavior
Manual workflows remain available from the local app shell and local browser storage. AI generation and online asset retrieval require connectivity. Offline caching requires Writheon to have been opened online once from an HTTPS origin with service-worker support. Browser storage can be cleared by the user or browser; regular project backups remain necessary.

## Standards governance
Cached standards are data, not AI instructions. Each rule stores platform, product, area, text, official source URL and verification date. Production rules must be versioned, reviewed, tested and released deliberately. A cached rule does not prove it is still current. If the app cannot verify freshness, it must disclose that limitation.

## Completion semantics
The workflow tracker combines objective checks with explicit user attestations for qualitative work. Completion is not proof of publisher acceptance. The current WQAC engine is a structural baseline only. Final production readiness must not be claimed until all required specialist and file-level validators are implemented and pass.

## Upgrade safety
The existing project storage key and legacy project fields are preserved. Export a JSON backup before upgrading. Keep prior ZIP releases as rollback artifacts.

## Consolidated Writheon requirements carried forward from prior discussions
The following are binding design requirements for the full target architecture. Items not listed under “Implemented in this build” above remain planned or not certified; this list is retained so the roadmap does not silently omit them.

### Central architecture and governance
- One Writheon Brain coordinates departments, workflow, task execution, shared project context, capacity monitoring, checkpoints, reconnect and resume. It must not become a single point of failure; deterministic local services must preserve essential operation if AI or online intelligence is unavailable.
- One shared project record is authoritative. Departments read/write through defined interfaces and event handoffs; no independent duplicate project databases or repeated user entry.
- A dependency/change-impact engine invalidates only affected outputs when title, author, page count, trim, paper, binding, platform, format, manuscript, sections or assets change. It triggers recalculation and QAC reinspection where required.
- QAC is the final quality and release authority, continuously governing every department and every stage. The Independent Watchdog/Sheriff audits QAC's evidence and conduct. Neither may self-certify. Audit records need stronger tamper resistance than this browser-local prototype.
- The Writheon Integrity Charter/bylaws require truthfulness, preservation, no silent failures, shared project knowledge, verified standards, controlled exceptions, visible status, evidence-based approvals and final file verification.
- A 100% compliance/error-free target is the release standard. No unresolved mandatory error advances. A user may explicitly accept only a clearly classified permitted exception after being shown its impact; this must never be disguised as a pass.

### Project types and content intelligence
- Support fiction, nonfiction, educational books, workbooks, technical publications, reference/academic works and mathematics books through college level.
- Recommend style, structure and presentation from book type, audience, purpose and context, explain why, and permit user override where requirements allow.
- Fiction uses a dedicated Character Bible covering personality, temperament, values, strengths, flaws, motivations, fears, emotional needs, judgment/intelligence, communication style, relationships, boundaries, backstory, contradictions, habits and believable behavioral limits. Traits must be demonstrated consistently in dialogue, decisions, conflict and consequences.
- Narrative controls include first person, third-person limited, omniscient and objective, alternating first person and deliberate hybrid POV; narrator, chapter/scene POV, tense and knowledge scope are configurable. Prevent accidental POV switching.
- Groq is the primary manuscript author. Writheon manages prompts, context, continuity, saved work, revisions, orchestration and checks. Do not silently switch models mid-chapter; checkpoint and pause on timeout/rate limit, then resume with Groq when available. Any manuscript-author model change requires user approval and continuity checks.
- Originality and anti-repetition controls must avoid recycled phrasing, filler, duplicate scenes/examples/metaphors and repeated explanations across chapters. Similarity/plagiarism scanning requires a real, disclosed service; do not claim it from simple local heuristics.
- Research and references must be traceable. Never invent citations, sources, page numbers, quotations or personal facts. A source register is not proof that claims are supported.
- Mathematics books require explanation, formulas, worked steps, exercises, answers, full solutions, common mistakes and assessments. Independently validate calculations, notation, units, diagrams and curriculum differences. Scientific and other specialist claims require suitable domain-specific validation.
- Front matter and back matter are structured book sections. Dedications, acknowledgements, author biographies, endorsements and personal notes must not be fabricated; ask for user-supplied details or leave clearly marked placeholders.

### Production and publishing
- Publishing destination is selected early and drives all downstream choices: Amazon KDP, another supported platform, or independent/local custom printer. Local printers can supply/import their own specifications and templates.
- Publishing profiles must be versioned and sourced from official platform documentation. Separate profiles are needed by platform, product, format, locale, trim, binding, paper, ink/colour and applicable options. General, academic, educational, fiction, editing, typography, interior, cover, digital, print, mathematics and science standards are also required.
- Cover/design comes after manuscript, front matter, back matter, final interior layout, complete pagination and interior QC. Paperback spine calculations use the fully formatted complete interior page count, including front/back matter, not a rough manuscript word count.
- Manuscript/interior and cover must be separate downloadable deliverables. Ebook, paperback and hardcover each have distinct production profiles and outputs.
- Full Design Studio target: automated, manual and hybrid modes; layers/object selection; text and typography; images, crop/resize/rotate/position, transparency, effects, shapes, illustrations, backgrounds, templates, undo/redo, version history, imports, free stock/photo/graphic library and editable saved projects. User can regenerate whole designs or selected parts and manually change any element.
- Stock assets require source, licence, attribution and commercial-use records. “Free download” is not equivalent to commercial publishing permission.
- AI image generation must be an explicit API integration with provider/model/cost disclosure; in-chat ChatGPT image generation is not automatically a Writheon API feature.
- Print production target includes validated front/spine/back full-wrap PDF, separate interior PDF, ebook formats, platform-specific trim/margins/bleed/safe zones, spine and barcode areas, font embedding, image effective DPI, colour requirements, PDF preflight and exact platform file rules. Do not call a PNG-to-PDF conversion print-ready by itself.
- KDP, other platform and local printer requirements must be independently encoded and selected at project level. No single global “300 DPI” or generic cover template substitutes for product-specific validation.
- Automated Prompt-to-Publishing should infer book concept, title/subtitle suggestions, genre, audience, outline, chapters, manuscript, front/back matter, interior design and cover from one prompt; ask only for missing essential details; show truthful progress; checkpoint/pause/resume; preserve all versions; and hand off separately validated files for download/platform submission preparation. User controls final approval and submission.

### Offline-first behavior
- All non-AI/manual capabilities must work without internet: guide/FAQ, project management, manual book planning/writing/editing, character/story planning, manual interior formatting, manual Design Studio, local images/assets, locally cached standards and validators, autosave, undo/redo, checkpoints, workflow continuation, supported export/download and local project backup/restore.
- Only AI manuscript writing, Prompt-to-Publishing automation, AI-assisted operations/artwork, new online asset retrieval, online research/provider services and cloud synchronization require connectivity.
- Service-worker offline shell and local data persistence must be tested on real Android Chrome and desktop browsers. The app should explain that first-time cache setup needs an HTTPS online visit and that browser storage is local/device-specific.

### User experience, workflow and documentation
- Each stage has Continue. It validates, saves, registers artifacts and progress in the shared project record, records a checkpoint, and moves to the next stage. Backward navigation is allowed; changed upstream data triggers dependency checks and revalidation.
- Progress displays required stages, completed/current/pending/blocked/needs-review states and percentage. The completion popup appears only after all applicable stages, all required checks and QAC release approval pass. Download confirmation appears only after the file operation succeeds.
- Export a completion/production report with platform/product, standards version, stages, validation evidence, exceptions, filenames and timestamps.
- Every department offers automated and manual modes where relevant, with visible status, saved work, issue handling and next-step guidance.
- The User Guide and FAQ are mandatory release artifacts. Every upgrade updates and verifies workflows, controls, settings, integrations, limitations, warnings, troubleshooting and offline behavior.
- Voice features: independent User Guide voice and book narration voice, device voice selection, playback/pause/resume/stop, speed/volume where supported, spoken department announcements, written fallback, and dictation where browser permissions/support allow.
- Branding: Writheon emblem on the left, wordmark immediately to its right, aligned as one lockup and clear of Undo/Redo; responsive on mobile. The phone-ready patch replaces the provisional artwork with the approved integrated W/open-book mark, deep-blue book pages, champagne-gold W, horizontal wordmark lockup and scalable app icon.

### Provider, storage and deployment
- Initial AI providers: Groq and OpenAI; additional provider/model slots remain extensible. Groq is primary manuscript author. Central Provider Control Centre stores each provider credential once in secure backend secrets, not public frontend/browser code.
- Provider/model capability, availability, quotas, rate limits, cost, privacy and licensing must be monitored. Compatible non-manuscript tasks may fail over only when authorised. Never claim a gateway bypasses provider quotas. No automatic paid service or billing without explicit user approval.
- Cloudflare Worker is only a Groq gateway starting point, not the complete backend. Full online architecture needs secure provider gateway, durable task queue, checkpoint/persistence, authentication/permissions, quota controls, usage monitoring and safe provider routing.
- Existing GitHub Pages site/repository and URL should be preserved. Frontend and backend deployments are separate but coordinated. Build/test separately, preserve rollback packages, deploy only verified releases, then confirm the live version. Do not publish secrets, private manuscripts or backups to a public repository.
- Local storage must autosave, version, recover and export. Cloud sync, if later enabled, must handle conflicts without silent overwrites. Project asset manager preserves manuscript, artwork, source files, covers, layouts, exports and quality reports.

## Release governance
A feature is not complete because a screen, button, prompt or schema field exists. It must have working logic, persisted data, correct handoffs, error handling, guide/FAQ documentation, automated tests, integration tests, offline tests where applicable and evidence reviewed by QAC and the Sheriff. The 1.5.0 build is an incremental foundation; it does not satisfy the entire target blueprint yet.


## 1.6.0 completion-branch engineering additions

The following changes are implemented on the separate `writheon-complete-build` branch and are not yet deployed to the live Pages site:

- Legacy Groq credential migration: when no connection mode was previously saved, a surviving legacy `db.ai.key` selects direct mode so an existing saved key is not silently ignored. An explicitly saved worker/direct mode remains authoritative.
- Gateway configuration no longer deletes the legacy direct-mode key. The key is retained locally for deliberate provider/mode switching; worker requests do not send it. This is a compatibility measure, not secure secret storage. Browser-local direct keys remain exposed to the browser profile and same-origin scripts.
- Backup restore uses the same AI-mode migration decision.
- New dependency-free ZIP-based DOCX and EPUB 3 manuscript exports. DOCX contains an editable WordprocessingML document, styles, title/author metadata, selected trim page dimensions, manuscript sections, chapters and source list. EPUB contains the required stored mimetype entry, EPUB 3 package metadata, navigation, spine, XHTML content and stylesheet. Both are cached for offline use.
- WQAC structural baseline adds checks for unresolved drafting placeholders, repeated long paragraphs, duplicate chapter titles and incomplete source records. Duplicate/repetition findings are review flags, not proof of plagiarism.
- Regression tests cover credential migration, export archive structure, empty-manuscript rejection, EPUB language metadata, and the additional WQAC findings.

These additions do not complete the full blueprint. DOCX/EPUB are not publisher-certified interiors; PDF production/preflight, full-wrap cover production, exhaustive standards, semantic/factual/originality/legal/specialist validation, full Design Studio, complete department orchestration, cloud task persistence/sync, OpenAI support, live provider deployment and physical-device acceptance remain separate release gates.


## 1.6.1 completion-branch additions

The following incremental changes are present on `writheon-complete-build`; they are not deployed to the live site and are not a full-blueprint completion claim:

- A bounded, sequenced project-local department event ledger records audit activity, source department, intended consumer departments, timestamps and event details. It provides a durable coordination record; it is not yet a durable background job queue or proof that every consumer department completed work.
- Manuscript chapter saves and chapter additions increment the manuscript revision and invalidate dependent editing, interior, pagination, cover, QAC and export stages for review.
- The manual cover composer now supports multiple editable text layers with individual text, position, size, colour and alignment. Title, subtitle and author layers are protected. Image/background layers, arbitrary vector objects, layer grouping, professional typography, templates and print-wrap composition are not yet implemented.
- The service-worker cache is advanced to 1.6.1 so cache-first installations discard the previous shell cache and request the updated application assets.
- Regression and phone-sized browser tests now exercise event routing, nested audit persistence, manuscript dependency invalidation, and creation/saving of a custom cover text layer.

The latest full CI result must be checked against the current branch head before release. No physical Android device acceptance, secure Worker deployment, live provider test, print-PDF preflight or publisher certification is claimed.


## Quality evidence integrity correction (completion branch)

Ordinary project saves must not silently execute or overwrite the WQAC report. The completion branch now records a deterministic fingerprint of the inputs reviewed by an explicit WQAC run. Subsequent changes to the manuscript, sections, sources, publishing profile, interior design or cover mark that report stale; the workflow requires a fresh inspection before export handover. This prevents a save operation from being misrepresented as a new quality inspection. The WQAC engine remains a structural baseline and is not full specialist or publisher certification.


## Department event queue lifecycle — completion-branch addition
The local event ledger now has explicit queue primitives. Events are enqueued with a sequence number and a consumer list. A consumer must claim an eligible event using its own worker identifier; the claim is persisted and attempts are counted. Only the same worker can acknowledge that claim as completed, blocked or failed. Failed work is marked retryable and must be explicitly re-queued. A mismatched worker cannot resolve another worker's claim. This prevents a mere event record from being misrepresented as completed work.

This is not yet an autonomous execution engine. No full department worker fleet, scheduler, background task runner, lease expiry/recovery, cloud queue, cross-device synchronization or complete department-specific handlers are claimed. Until those exist, the event queue records and governs handoffs but cannot independently perform every department's work.


## Department task queue and recovery — completion-branch addition
New department events are queued, not marked as completed or merely recorded. A consumer claims an event with a worker identifier and receives a renewable five-minute lease. A worker can heartbeat its lease; if a worker disappears and the lease expires, another worker may reclaim the task. Reclaiming increments the attempt count and invalidates the old worker's authority to acknowledge the task. Workers must explicitly acknowledge completed, blocked or failed outcomes. Failed work remains failed until a user or orchestration policy explicitly re-queues it. The System & Progress screen displays queue counts, consumer routing, worker ownership, attempt counts and retry controls.

This remains a local browser-persisted queue. It does not yet provide a cross-device durable server queue, autonomous scheduler, service-worker/background task execution, worker registration/health supervision, or full department-specific handlers. A queued task is not proof that a department has executed it.


## Independent consumer deliveries — queue model correction
A single department event can route work to multiple consumers. The event therefore stores one delivery record per consumer rather than sharing one claim/status across the entire event. Each delivery has its own queued/running/completed/blocked/failed state, worker ID, renewable five-minute lease, attempt count, result and retry flag. The aggregate event status is derived from its deliveries; completing one consumer does not acknowledge or hide work for the others. Retry is scoped to the failed consumer delivery. Legacy records are migrated additively; historical "recorded" events remain historical and are not silently enqueued.


## Async department handler execution — completion-branch addition

The local delivery runner now awaits registered handler promises before acknowledging a delivery. Handlers can return explicit completed, blocked or failed outcomes; thrown synchronous or asynchronous exceptions are recorded as failed and retryable. The System & Progress queue exposes a Run control only for consumer departments with a registered handler, and displays the resulting delivery state. This remains a manually invoked browser-local execution primitive: it is not an autonomous scheduler, durable server worker, or background task service.


## Workflow and dependency evaluation — completion-branch addition

The Workflow Engine now has a registered local handler that evaluates active workflow stages, checks the current stage evidence, identifies the next incomplete stage, and records readiness or blockers without writing manuscript content or marking user work complete. The Dependency Manager has a registered handler and a named upstream-to-downstream dependency graph. Manuscript, title, author, platform, design, front/back matter and page-count changes can create sequenced dependency-ledger entries and mark affected completed stages for review. The manager records outstanding changes and review scope; it does not approve, rewrite or complete affected stages. These handlers run only when their queued delivery is explicitly invoked in the browser.

## Queue lease authority — correction

Heartbeat and acknowledgement operations now reject a worker whose lease has expired, even if no replacement worker has reclaimed the delivery yet. Expired leases can be recovered by a new claim; after recovery, the former worker also fails the worker-identity check. This prevents a delayed worker from extending or acknowledging work after its authority has elapsed. Browser tests exercise targeted claims, expired heartbeat/acknowledgement rejection, recovery and stale-worker rejection.


## Publishing Standards handler — completion-branch addition

The Publishing Standards department now has a local execution handler. It resolves the saved publishing destination and selected output format against the cached source-linked rule registry, stores a project-level checklist with the matching platform/product rules, and flags stale entries or rules requiring additional review. It blocks an undecided destination, a missing format, an unconfigured local printer, or a platform/product combination with no registry coverage. The report explicitly records that no file inspection, live publisher-rule verification, technical preflight or certification occurred. A completed queue delivery means only that the checklist was generated. This handler is browser-local and manually invoked.


## Export Department — completion-branch addition

DOCX and EPUB export buttons now route through the Export Department. Each request creates an `export-requested` event with a consumer-specific delivery. The registered async handler calls the existing document export engine, rejects unsupported formats or empty manuscripts, verifies the ZIP end record and central directory, local/central header agreement, required format-specific package parts, EPUB manifest resources, and per-entry CRC integrity, then requests a browser download. It records the format, filename, MIME type, byte size, timestamp, project revision, chapter count, and package-verification status in `core.integrity.lastExport`. The record uses `download-requested` and `requested-not-confirmed`: the browser API does not establish that the user saved the file or that another application opened it successfully. The workflow export gate now requires this verified package evidence rather than any arbitrary export record. The separate text-only PDF proof now embeds four licensed Noto Serif faces and has independent font/Unicode parser checks, but this does not implement production print interiors, full-wrap cover PDF, image/table/footnote composition, PDF/X/CMYK, complete publisher-specific preflight, or platform acceptance.


## Next-department routing handler

The `next-department` consumer evaluates the first incomplete active workflow stage, resolves its intended department/workspace, checks the stage's current prerequisite result, and persists `core.workflow15.nextDepartmentHandoff`. The record includes stage, department, consumer, readiness, prerequisite explanation, handler availability and execution mode. Its `automaticExecution:false` marker is deliberate: a completed routing delivery means the recommendation was recorded, not that the target department ran or the stage was completed. Unregistered departments remain manual-workspace routes; quality and export point to their registered handlers but are not automatically invoked by this router. When all configured stages are complete, the router still distinguishes full platform-QAC approval from a workflow that is merely marked complete.


## Editing and Continuity department — completion-branch addition

The registered `editing` handler prepares a local review report from the current manuscript, Character Bible and narrative controls. It checks saved chapter structure, missing/duplicate titles, empty chapters, unusually short drafts and Character Bible names not found in the manuscript. Findings are review prompts, not proof of an authoring error. The report includes an eight-item human checklist for point of view, tense, character voice/knowledge, chronology, relationships, setting continuity, plot threads and author voice.

The report stores a deterministic fingerprint of chapter titles/bodies, narrative controls and Character Bible data, alongside the saved manuscript revision. The Editing stage gate requires a report matching the current fingerprint and a separate user attestation. A new report after a source change resets the prior attestation. The System & Progress audit summary exposes the report status and its findings.

This is a deterministic structural review aid, not an AI copyeditor or semantic continuity engine. It does not rewrite text or establish grammar correctness, semantic consistency, factual accuracy, originality/plagiarism, legal compliance or specialist validity. A completed handler delivery means only that the report was prepared; the human checklist and stage attestation remain required.


## Manuscript revision propagation — completion-branch addition

The full-manuscript editor snapshots chapter content, front/back sections, title and author before applying DOM edits. It compares the resulting saved content and emits the corresponding dependency invalidations only when relevant values changed. Chapter autosave, chapter-title edits, AI writing-assistant replacements, sequential AI manuscript edits and revision restores use a shared `registerManuscriptRevision` helper that increments `core.content.manuscriptRevision` and marks downstream manuscript consumers for review. The Editing fingerprint includes front/back sections as well as chapter titles/bodies, narrative controls and the Character Bible.


## Character Development and Narrative Architecture — completion-branch addition

The `character-development` handler evaluates required Character Bible field coverage, missing core profile fields and duplicate profile names. The `narrative-architecture` handler checks presence of POV, tense, narrator assignment and narrator knowledge scope; it also requires explicit scene assignments for alternating/hybrid POV and flags chapter references outside the saved plan. Both handlers save `review-required` reports and human checklists. Their completed queue deliveries mean only that structural reports were generated.

The fiction Character stage gate now requires both reports to match current fingerprints of the Character Bible and narrative controls/chapter titles, and requires zero blocking structural findings. Character save/delete and narrative-plan save events route to the relevant handlers. The next-department router points the Character stage to the registered handler, and System & Progress shows both reports. These checks do not assess psychological realism, diagnose people, read prose for accidental POV/tense shifts, establish semantic continuity or verify chronology; human review remains necessary.


## Book Sections department — completion-branch addition

The registered `book-sections` handler fingerprints project identity and normalized saved section briefs, facts and bodies. It evaluates recommended front/back matter coverage, counts saved words, flags recommended sections without content and briefs without drafts, and blocks unresolved `[AUTHOR TO COMPLETE]`, TODO, TBD, TK and INSERT placeholders. It saves a `review-required` report with an author checklist and explicit scope limitations.

Book section saves and clears publish department events and mark the `frontback` dependency. This invalidates the front/back attestation and downstream editing, interior, pagination, QAC and export stages. The front/back stage requires a fresh report matching the current fingerprint, zero blocking placeholders and explicit author confirmation. This is not legal, factual, ISBN, citation, permissions or publisher-rule certification.


## Interior Design department — completion-branch addition

The registered `interior-design` handler validates the saved Book Design trim, binding/output product, interior ink/paper and design direction against supported UI values. Its fingerprint includes project identity, language, word target, saved design specifications, publishing profile, all chapter titles/bodies and normalized book sections. The report includes saved word counts, a rough 250–300-words-per-page estimate, structural findings and a human production checklist. The estimate is explicitly not pagination.

Saving changed interior specifications publishes `interior-specification-saved` and marks the `interior-specification` dependency, invalidating Interior Design, pagination, cover, QAC and export stages. The Interior Design stage requires a fresh matching report, no blocking specification gaps and explicit author confirmation. The review does not typeset pages, calculate exact page counts, preflight margins/fonts/images or certify publisher rules.


## Pagination and Proofing department — completion-branch addition

The registered `pagination` handler requires fresh, non-blocking Book Sections and Interior Design reports. Its fingerprint includes project identity, interior specifications, publishing profile, both upstream report fingerprints, all chapter titles/bodies and normalized saved sections. It flags missing chapter titles/text, duplicate chapter titles, unresolved placeholders and unusually long paragraphs. It records chapter/section word counts and carries forward only the clearly labelled rough page range from Interior Design.

The report remains `review-required` and supplies a manual proofing checklist. The Pagination stage requires a fresh matching report, no blocking structural findings and explicit author confirmation. Manuscript, section and interior-specification dependencies revoke prior confirmations. The handler does not render PDF pages, calculate actual page numbers, preflight page layout or certify publisher compliance.


## Cover Design department — completion-branch addition

The registered `cover-design` handler fingerprints project title/author, cover concept, publishing platform/edition/trim/ISBN/barcode/copy, saved composition layers and image content, plus current Interior Design and Pagination report fingerprints. It checks for a saved PNG front-cover composition, title/author text, pixel dimensions and current upstream evidence for print editions. It records ISBN/barcode review reminders and a manual checklist for image rights, thumbnail legibility, safe zones, bleed, spine and publisher templates.

Cover settings and manual composition saves publish department events and mark `cover-specification` or `cover-artwork` dependencies. These invalidate the Cover stage and downstream QAC/export evidence and clear prior author confirmation. The stage requires a fresh matching report, no blocking issues and explicit author confirmation. The report is not an image-rights, DPI, colour-profile, bleed, barcode, spine-width, full-wrap or publisher-acceptance certification; the saved composition remains a front-cover image only.


## Cross-department QAC and Sheriff evidence reconciliation — completion-branch addition

The Quality Control handler now runs the deterministic WQAC baseline and builds a separate Production Readiness report. The report fingerprints upstream Book Sections, Character Development/Narrative Architecture where applicable, Editing, Interior Design, Pagination, Cover Design, Publishing Standards metadata and workflow-stage evidence. It identifies missing/stale reports, blocking upstream findings, publishing-rule mismatches and stages marked completed without fully confirmed current evidence.

The Sheriff handler independently checks the QAC project fingerprint, Production Readiness fingerprint, blocking findings, stage consistency and the full-platform-validation limitation. Both handler deliveries mean only that the local audits executed. `fullPlatformValidation` remains false and `publicationClearance` remains `not-approved` because semantic/factual/legal/originality validation, technical preflight and live publisher-rule verification are not implemented. No local audit is allowed to claim publication approval.


## User-started department batch runner — completion-branch addition

`w15RunReadyDepartmentQueue` sequentially scans queued deliveries in event order and executes only consumers for which a registered handler exists. It supports an optional event filter, bounded task limit, single-run lock, progress counters and a stop request that pauses after the current handler returns. It records completed, blocked, failed and skipped outcomes and reports remaining registered-handler and manual-workspace deliveries. Manual departments without handlers remain queued; the runner never marks them complete.

The runner is explicitly in-session and user-started. It does not survive app/browser closure, provide Android background execution, schedule work persistently or issue operating-system notifications. Those require a separate native/background service and notification integration.


## Per-project execution modes — completion-branch addition

`core.workflow15.executionMode` stores `manual`, `hybrid` or `automatic` per project; new projects default to `manual`. Manual mode exposes individual handler Run controls. Hybrid mode enables the user-started sequential batch runner. Automatic mode adds newly published event IDs to an in-memory pending set and starts the registered-handler runner for those events while the app remains open. Manual-workspace deliveries are excluded in every mode. The batch runner retains task limits, progress counts, stop requests and explicit completion/blocked/failed outcomes.

Automatic mode is not persistent background execution: pending event IDs are in memory, but the persisted event ledger is scanned on app initialization and eligible registered-handler deliveries are resumed when the project is reopened. Work still does not execute while the app is closed. A separate native background service, durable scheduler and OS notification integration are still required.


Automatic startup recovery scans the persisted department event ledger for queued registered-handler deliveries. It also recognizes running deliveries whose five-minute lease has expired and reclaims them; if a lease is still active, an in-session timer rechecks after expiry. This is crash/reopen recovery, not background execution while the app is closed.



## Persistent chapter-task execution — 1.6.0 completion-branch addition

The Writing Studio chapter-generation path can use the personal Cloudflare Worker queue when Worker mode is configured. Before submission, Writheon saves a per-project task record containing an idempotency key, project/chapter identity, operation, source fingerprint and selection boundaries. The browser submits a validated chat-completion task, records the server task ID, polls status while the page is open, and stores the provider result. If the page closes, the server-side Durable Object alarm can continue eligible work; when the project is reopened, Writheon checks the saved task and applies the result only if the original chapter fingerprint still matches. If the manuscript changed, the generated result is retained for manual review and does not overwrite newer writing.

The Worker uses a SQLite-backed `WritheonTaskQueue` Durable Object. Task records include idempotency key, status, attempt count, maximum attempts, run-after time, execution lease, provider response status, result, error and an `outcome_unknown` flag. Duplicate submissions with the same key return the original task. The queue supports task listing, result lookup and cancellation while a task is still queued.

A recovery alarm is scheduled immediately after a task is claimed and before the provider request begins. If the Worker is evicted and the running lease expires, the queue marks the task failed with an unknown provider outcome. It does not submit the request again. Only an explicit HTTP 429 rate-limit rejection is automatically retried with bounded backoff. HTTP 5xx responses, network failures and expired leases are treated as potentially ambiguous because the provider may have processed a billable generation before the client lost confirmation. This deliberately prefers a visible manual review over silently duplicating a generation.

The personal-use gateway token remains in browser storage and can be extracted by the browser owner. The Worker is single-tenant and must not be exposed as a public multi-user backend. It has no per-user authentication, authorization, durable per-user quotas, abuse controls or OS push-notification service. There is no live Cloudflare deployment or live Groq acceptance result recorded in this source checkpoint. Users must reopen Writheon or check the task inbox to receive completed output; Android OS notifications are not implemented.

The local Wrangler integration test verifies SQLite task creation, idempotency, listing, queued cancellation and task-record persistence across a Wrangler process restart. The browser acceptance tests verify app-side recovery, uncertain submission lookup by idempotency key and protection against stale output overwriting a newer chapter edit. These tests do not replace live provider testing, physical Android acceptance or production security review.



## Local database recovery and backup import — 1.6.0 completion-branch addition

The browser database is loaded through `writheon-storage-1.0.0.js` before the main application script. The loader distinguishes empty storage, valid saved data, malformed/structurally invalid data and inaccessible browser storage. It normalizes legacy string chapters and default fields while retaining valid project content. It does not silently parse-fail into an unannounced blank workspace.

When the stored database is corrupt, the app keeps the exact original raw value in memory and attempts to preserve it under a separate recovery key. If that copy succeeds, the app can initialize a safe working database without losing the original. If the copy fails, `writeDatabaseSafely()` pauses writes to the original key until the user downloads the recovery data or imports a replacement backup. A visible recovery notice exposes the download and requires explicit confirmation before starting fresh. Stored recovery copies can be discovered after a reload and downloaded before dismissal. If browser storage itself cannot be accessed, the app warns that it is memory-only and does not claim local saves succeeded.

Backup import is handled by `writheon-backup-1.0.0.js`. It validates the top-level project collection, unique project IDs, chapter structures and configured limits; normalizes legacy string chapters; and resets an invalid active-project reference. It prepares a candidate database without mutating the current one. Local AI credentials and personal gateway configuration are retained from the current device and are never accepted from the imported backup. Existing projects are replaced only after user confirmation and a successful browser-storage write of the candidate.

The browser acceptance test intentionally seeds malformed project data, verifies that Writheon starts without crashing, checks that the exact original value is preserved, exercises the recovery Blob download action, and confirms that the recovery key is removed only after explicit fresh-workspace confirmation. Unit tests cover empty/valid/corrupt/inaccessible storage and backup structure/credential preservation.

These protections improve local data integrity but do not provide cloud backup, cross-device sync, conflict-free merging, filesystem-level durability or recovery from browser profile deletion/device loss. Users must continue exporting backups outside the browser.



## PWA install icon composition — 1.6.0 completion-branch addition

The manifest retains 192×192 and 512×512 raster icons for ordinary install-icon use and provides a dedicated `writheon-icon-maskable.svg` for Android maskable use. The maskable artwork reuses the exact approved paths and gradients from `writheon-app-icon.svg`, with an opaque `#08172d` full-canvas background. The W-and-book mark is rendered inside a centered 384×384 nested SVG with a 64 px inset on the 512 px canvas. Based on the source artwork bounds, the farthest content corner is 197.69 px from center, within the 204.8 px safe-circle radius (40% of 512 px). The service worker caches the SVG under shell version 1.6.7. The package test validates the manifest declaration, background and safe-zone geometry; browser smoke validates the manifest asset path. SVG support has raster ordinary-icon fallbacks; physical Android launcher acceptance remains outstanding.


The Chromium browser smoke test also checks the app at an 844×390 landscape viewport after offline reload and asserts that the document does not introduce horizontal page overflow. This is a browser layout check, not physical Android device acceptance.
