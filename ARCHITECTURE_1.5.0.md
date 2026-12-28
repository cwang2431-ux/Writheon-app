# Writheon 1.5.0 — Architecture and implementation record

## Release scope
This is an additive upgrade from 1.4.0. It preserves the original local project store key (`writheon_foundation_v01`) and adds a 1.5.0 orchestration layer. Previous release archives are unchanged.

## Implemented in this build
- Additive project-core migration to schema 1.5.0.
- Offline-first workflow stage register, global Continue action, progress display, stage validation, local completion gate and export notifications.
- Manual publishing-profile save without AI and built-in Offline FAQ page.
- Manual Character Bible and narrative POV/tense controls; saved context is passed into manuscript prompts.
- Revision-linked stage evidence for the current workflow stages: explicit input snapshots and fingerprints cover project brief, plan, Character Bible, manuscript, front/back matter, editing, interior, pagination, cover, QAC and export inputs. Relevant changes return completed stages to Needs review; qualitative attestations are linked to the content reviewed.
- Cached, source-linked starter rules for KDP Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules.
- QAC handoff to the existing deterministic structural baseline, with evidence saved in project state.
- Separate local Sheriff consistency audit of available QAC evidence and stage claims. This is not tamper-proof against the device owner or browser developer tools.
- New manual front-cover composition canvas with image import, portrait/landscape/square/custom pixel dimensions, image fit, background, title/subtitle/author text, local editable settings, PNG export.
- Header emblem moved to the left of the Writheon wordmark.
- Service worker cache updated to include the new offline orchestration module.

## Not implemented / not certified
- Full independent semantic, factual, plagiarism/originality, legal, mathematical, scientific, accessibility and specialist validation.
- Complete Canva-class layer editor, crop masks, object selection, background removal, advanced typography, effects, vector tools, template library, AI artwork generation and asset-provider licensing integrations.
- Full print production engine for DOCX/EPUB/PDF, complete paperback/hardcover full-wrap PDF, KDP-specific page-count/paper spine calculator and PDF preflight.
- Exhaustive current standards catalogue for every product/locale/trim/ink/paper/binding combination and every supported platform. The included KDP registry is an initial cached baseline; it must be expanded and re-verified against official platform documentation before claiming complete compliance.
- Full automated and hybrid Prompt-to-Publishing handoffs across all departments.
- Full offline project backup scheduler, cross-device sync, conflict resolution, cloud storage, secure OpenAI provider integration, multi-provider router and production-deployed durable server task queue and cross-device sync.
- Real Android/mobile/browser acceptance tests, deployed Worker tests, live provider calls, KDP upload/previewer tests and print-shop validation.

## Local storage recovery and backup validation

The PWA loads its main project database through `writheon-storage-1.0.0.js`. The loader distinguishes empty, valid, corrupt and inaccessible storage; validates the project collection and chapter records; normalizes legacy string chapters and numeric project IDs; and preserves the original raw string when the saved database cannot be parsed. The UI attempts to store a separate recovery copy and offers a download of the exact raw data.

All writes to the main project database are routed through `writeDatabaseSafely()`. Writes are paused when storage is inaccessible or the database is corrupt until the user downloads the raw recovery data. The user can then import a structurally validated backup or explicitly start a fresh workspace. The current workspace can also be exported separately. Prompt-template storage reads/writes are guarded against browser storage exceptions.

Backup imports use the same structural loader, reject invalid project/chapter records and files larger than 25 MB, preserve the current local AI key/gateway settings where the backup does not contain them, and restore the previous in-memory workspace if the save fails. Recovery copies and backups remain browser/device-local; this is not cloud sync or a substitute for regular external backups.

## Editable manuscript exports

The PWA loads `writheon-export-1.6.0.js` after the application shell. The module creates editable DOCX and reflowable EPUB 3 packages from the current project title, author, front/back matter, chapters and source list. The UI validates the generated package (required entries, manifest/spine/navigation structure and ZIP CRC checks) before initiating the download. The module is included in the clean release package and service-worker app shell cache version 1.5.7, including the local notification manager and push handlers. These files are manuscript interchange outputs, not publisher-certified print interiors or proof of retailer acceptance.

## Offline behavior
Manual workflows remain available from the local app shell and local browser storage. AI generation and online asset retrieval require connectivity. Offline caching requires Writheon to have been opened online once from an HTTPS origin with service-worker support. Browser storage can be cleared by the user or browser; regular project backups remain necessary.

## Standards governance
Cached standards are data, not AI instructions. Each rule stores platform, product, area, text, official source URL and verification date. Production rules must be versioned, reviewed, tested and released deliberately. A cached rule does not prove it is still current. If the app cannot verify freshness, it must disclose that limitation.

## Completion semantics
The workflow tracker combines objective checks with explicit user attestations for qualitative work. Each completed stage stores a revision-linked fingerprint of its relevant project inputs. When those inputs change, the stage is returned to Needs review. On the first upgrade, legacy completion flags without evidence are downgraded once; project content is preserved and the user is notified. Fingerprints are change-detection identifiers, not cryptographic proofs. Stage completion events are written to the project-core audit log, which remains browser-local and is not tamper-proof. Completion is not proof of publisher acceptance. The current WQAC engine is a structural baseline only. Final production readiness must not be claimed until all required specialist and file-level validators are implemented and pass.

## Upgrade safety
The existing project storage key and legacy project fields are preserved. Export a JSON backup before upgrading. Keep prior ZIP releases as rollback artifacts. The first revision-evidence migration changes unverified legacy stage statuses to Needs review but preserves manuscript and project content.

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


## Persistent background chapter task executor — implementation status

The active branch now includes a personal-use Cloudflare Worker Durable Object class, `WritheonTaskQueue`, backed by SQLite storage and Durable Object alarms. The authenticated Worker API validates and stores Groq chat-completion task submissions, uses idempotency keys, records status/attempts/leases/provider outcomes, returns results for recovery, and supports cancellation only while queued.

The Writer's chapter-generation flow now submits eligible requests to this queue in Worker mode. It stores a local task reference and chapter revision fingerprint, polls the task while open, and checks for pending tasks when the Writer page is reopened. Results are applied only when the original chapter still matches the submitted version. If the user changed the chapter or its position, the output is preserved for manual review and does not overwrite newer text. Direct-provider mode retains the existing foreground request path.

Retry policy is intentionally conservative: explicit HTTP 429 responses may be retried with bounded exponential backoff. Network failures, HTTP 5xx responses and expired execution leases are treated as ambiguous provider outcomes and are not automatically resubmitted, reducing duplicate-generation charges. Task records and results are retained in Cloudflare Durable Object storage; the current cleanup policy targets terminal tasks older than 30 days.

The frontend now includes local notification history, browser permission controls, device subscription registration/removal and status checks. The service worker handles push events and constrains notification-click navigation to the installed PWA scope. The Worker sends generic completion/failure alerts through its VAPID-backed push outbox. Actual closed-app delivery requires VAPID secrets and a registered device; live Cloudflare and physical Android delivery have not yet been verified. Without VAPID, users must reopen Writheon or select **Check background tasks**.

### Verification and deployment boundary

CI validates the Worker/SQLite Durable Object bundle and runs unit tests for task validation, idempotency, retry behavior, lease recovery and Web Push cryptography. A local Wrangler test exercises SQLite task persistence across a Worker process restart. A Playwright browser test simulates task completion after the Writer page closes, reopens the app, verifies result recovery, and confirms that newer manual edits are not overwritten.

These are local/automated checks. They do not prove a live Cloudflare deployment, production Durable Object operation, real Groq account access, physical Android acceptance or cross-device project sync. The Worker is single-tenant personal-use only and the browser-held gateway token is extractable; it is not suitable for public multi-user use. Task prompts and results are stored in Cloudflare for recovery. See `THIRD_PARTY_SETUP.md` for the required secrets, privacy warning and deployment procedure.
