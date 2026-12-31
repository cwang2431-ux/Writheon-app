# Writheon 1.7 UX and Product Redesign Specification
Date: 2026-12-29
Status: approved direction from Karl's written requirements; implementation and acceptance still in progress.

## Product principle
Writheon is an authoring-to-publication workspace for a first-time author and a professional author. It must guide a novice without hiding expert controls. It is not a form collection or a decorative dashboard. Every visible control must perform a verified action, explain its result, and preserve the active project.

## Required working modes
- Manual: the author chooses and completes each stage.
- Guided: Writheon explains the next decision, recommends a default, waits for approval when the decision affects the book or publishing specification, then advances.
- Automated (Prompt-to-Publishing): Writheon executes eligible tasks in order, shows progress and outputs, and pauses only for author decisions, missing factual/personal data, permissions, provider limits, or quality blockers.
- Hybrid: automation prepares a stage, the author reviews/edits it, then confirms Save & Continue. The chosen mode is per project and may be changed without discarding work.

Automation must never fabricate ISBNs, legal declarations, author biography, personal acknowledgements, rights/permissions, source facts, or publishing choices. It must not mark a stage complete merely because a page was opened or a task was queued. Failed/ambiguous AI operations checkpoint and pause rather than silently overwrite or blindly resubmit.

## Recommended sidebar information architecture
1. **Dashboard** — first navigation item. Shows active book, recent projects, stage progress, next action, last saved time, outstanding decisions, quality blockers, recent activity and one prominent New Book action.
2. **My Projects** — create, open, duplicate, archive, import/export backups and search projects.
3. **Create your book**
   - Book Setup & Planning (title, genre/type, purpose, audience, voice, goals, mode)
   - Book Blueprint (structure, chapter plan, outline, research brief)
   - Character Personality (fiction; optional for non-fiction)
   - POV & Narrative Architecture (fiction controls; author voice/style for non-fiction)
   - Writing Studio
   - Manuscript Editor
   - Front & Back Matter
   - Research & Sources
   - Listen & Narration (optional utility, not a mandatory publishing gate)
4. **Prepare to publish**
   - Editing & Revisions
   - Interior Book Design
   - Cover Design Studio
   - Cover & Print Specifications
   - Quality & Compliance
   - Publishing Setup
   - Export & Publish
5. **Progress & Support** — workflow monitor, User Guide, offline FAQ.
6. **Settings** — appearance, device TTS, microphone/dictation permissions, AI provider/API configuration, notifications, backup and storage.

The linear publishing sequence and the sidebar navigation are related but not identical. Dashboard, Projects, User Guide and Settings are utilities, not manuscript stages. Listen & Narration is optional. Prompt-to-Publishing is an orchestration mode that drives the same stage sequence; it is not a separate competing set of stages.

## Save & Continue contract
Every sequential workflow page has one clearly placed footer action at the bottom: **Save & Continue**. On activation it must:
1. Commit every edited field for the active project, flush pending autosaves and wait for asynchronous saves.
2. Validate only the requirements for the current stage. Explain missing required information without discarding input.
3. Persist the project and stage output; verify that the save succeeded.
4. Display a short live status such as “Saved: Book Blueprint. Moving to Character Personality.”
5. Navigate to the next applicable stage, update the sidebar active state and page heading, and scroll/focus the new page heading.
6. Preserve project ID and context. The next page must load the same project, not create or select another.
7. If the save fails, keep the user on the same page, retain edits, and show a readable recovery message.
8. At optional stages, offer “Skip this optional step” as a distinct action; never silently skip required stages.
9. At the final production stage, replace Continue with a clear completion state and explicit export/publish actions. Never imply that a download, submission or publisher acceptance succeeded before it is confirmed.

The global header must not contain Continue. Undo/Redo may remain in the header. The User Guide and Settings belong in the sidebar.

## Visual and accessibility direction
- Retain Writheon's premium publishing identity but use a light, paper-like working surface inspired by the clarity of retail/product catalog layouts: bright neutral background, white panels, clear borders, dark readable text, strong typography hierarchy and generous spacing. Do not copy Amazon branding or interface assets.
- Use readable page titles (about 30–36px desktop; 26–30px mobile), strong section headings (20–24px), body copy around 16–18px, comfortable line spacing and large touch targets.
- Default to the light paper theme for manuscript work; provide Dark mode in Settings and persist the choice. Manuscript editor should show a white book-page canvas in either app theme, with dark text on the page.
- Use a consistent high-contrast palette. Avoid pale text on pale cards, blue-on-blue low contrast, low-contrast muted copy, and controls that disappear against backgrounds.
- Every page must have a clear title, a one-sentence purpose, visible active-stage state, saved status and clear primary action.
- The User Guide must be readable without speech; speech is optional. Never open or speak the Guide automatically on startup. User-triggered opening only.
- Provide accessible labels, keyboard focus, aria-live save/transition messages and reduced-motion support.

## Voice and microphone behaviour
- Book narration and User Guide narration both use only voices exposed by the phone/browser's installed Text-to-Speech engine through Web Speech API `speechSynthesis.getVoices()`. Do not show fabricated, bundled or remote voice names.
- Refresh the list on `voiceschanged`; display the device-reported name and language. If no voices are exposed, show “No device voices available; check Android Text-to-Speech settings” and retain system default as an option.
- Selecting a voice saves its device-reported identity and uses that exact voice for playback. Include a preview button, speed control and play/pause/resume/stop.
- TTS playback does not need microphone permission. Dictation is a separate Speech Recognition capability and must request microphone permission only when the user presses the dictation control. Explain if the browser does not support it.
- Do not confuse generated AI narration audio with Android's local TTS.

## Cover design architecture
The cover workflow must become a true production tool with a distinction between the **front-cover artwork** and the **complete print wrap**.

1. **Cover brief**: target platform, edition (ebook/paperback/hardcover), trim size, paper/ink, page count, reading direction, bleed, ISBN status, barcode plan, title/subtitle/author, back-cover copy and design brief.
2. **Artwork source chooser**:
   - Import from Android phone gallery/files.
   - Choose from properly licensed stock photos/illustrations/icons; show source, license/attribution and usage limits.
   - Use existing Writheon design assets.
   - Generate new artwork with an AI image service when a configured provider supports it. The user reviews and imports the generated file; no unimplemented automatic ChatGPT app handoff may be promised.
   - Open Canva for a connected Canva design workflow.
3. **Layered Cover Design Studio**: canvas with front, spine and back regions; editable text and image layers; crop/position/scale/rotate; alignment/grid/safe-area guides; typography; colors; backgrounds; undo/redo; autosave; previews at thumbnail and print size.
4. **Print template calculator**: compute dimensions from the chosen platform/product, trim size, binding, paper, page count and bleed. Store the calculation inputs and source/version. For KDP, use the current official calculator/template as the source of truth; do not claim certification from a generic formula.
5. **Export/preflight**: ebook front-cover image and separate paperback/hardcover full-wrap PDF; verify pixel dimensions/resolution, bleed, safe zones, spine width, spine text minimums, barcode exclusion, file size, color/profile and file integrity. Any unverified criterion remains a visible warning, not a green pass.

### Canva integration verification
Karl has explicitly confirmed that a Canva connection is already implemented and must be preserved. Do not remove it, replace it with a generic link, or start a duplicate integration. The current repository inspection has not yet located the connection's concrete entry point or implementation; this is an evidence gap, not proof that the connection is absent. Trace the existing app control, connector handoff, OAuth/configuration and return-to-Writheon path, then add regression and end-to-end acceptance tests. If the existing connection is an external handoff rather than Canva Connect OAuth, document that distinction accurately. Canva Connect APIs and OAuth are relevant only if the verified existing implementation requires them or the owner approves an extension.

## Research findings: patterns worth adopting
- Reedsy Studio combines planning, drafting, editing and formatting, organizes sections/chapters/scenes in a sidebar, supports importing existing drafts, and handles front/back matter and EPUB/PDF export. Adopt the focused writing surface, chapter hierarchy and automatic front/back matter support; do not copy its premium feature gating.
- Atticus uses a dashboard, a left navigation pane for book sections, a central editor, a visible save status/word count and a distinct formatting area with live preview. Adopt persistent chapter navigation, autosave confirmation, word count and a separate formatting preview.
- Scrivener's Binder, corkboard, outliner and revision snapshots make long projects navigable. Adopt chapter/scene organization, outline cards, progress/status metadata and recoverable revisions; keep the mobile UI simpler.
- Canva provides templates, upload of user images, stock assets and editable design layers. Adopt the novice-friendly visual editor and asset workflow, while keeping licensing and print specifications explicit.
- Amazon KDP's cover calculator and downloadable templates require binding, cover type, interior type, paper, reading direction, trim size and page count. The wrap calculation must use the chosen product inputs and current template, not only “6×9”.

## Current source findings to resolve
- The top header had Continue, User Guide and Settings; these have been removed from the header and placed in sidebar navigation.
- The app previously opened and spoke the User Guide automatically on first boot; this has been disabled. Page navigation announcements now require the user to enable them.
- The app already queried browser/device TTS voices, but also retained a hidden hard-coded legacy voice list. That hidden list has been removed and a manual device-voice refresh control added.
- Settings previously had no theme control; Light/Dark buttons and persisted theme state have been added.
- The existing guide modal had conflicting dark-theme text and white modal backgrounds. Explicit high-contrast guide styling has been added.
- The existing sidebar duplicated Project Home and Dashboard and mixed setup, production and system utilities. It has been reorganized around the book-creation and publishing journey.
- The former blue-page/wings and gold W/open-book concepts are superseded. Karl's exact supplied 500 × 500 emblem is the sole approved artwork. The source image has been recovered and locally validated, but it is not yet integrated into the repository header or PWA manifest; the manifest currently has no icons and installation remains gated. Do not redraw, crop, recolour or substitute it.
- Existing cover pages are a cover brief plus a basic offline front-cover canvas. They are not yet a complete Canva-class editor or certified print-wrap engine.
- The current branch has a workflow status board, but the current workflow stage registry is not yet the final user-facing sequence. Per-page Save & Continue footers, correct stage completion rules, and the automated/hybrid decision pause logic remain acceptance requirements.

## Release gates
1. Sidebar, route sequence, current-stage highlight and page focus tested on 390×844 and real Android.
2. Every sequential stage Save & Continue tested for data persistence, correct next stage, clear confirmation, and failure recovery.
3. Manual, Guided, Automated and Hybrid flows tested with a sample fiction book and a non-fiction book.
4. Device TTS selection verified against Android settings; no fabricated voices; dictation permission flow tested.
5. Light/Dark theme persistence and guide contrast audited at mobile and desktop sizes.
6. Cover artwork import, layered editing, KDP template calculation, full-wrap export and preflight validated against current official KDP templates and test files.
7. Canva OAuth/create/edit/export/return flow tested if implemented.
8. PWA offline shell, update path, backup/restore and project integrity tests pass.
9. WQAC and publishing gates distinguish “workflow complete” from “publisher accepted”. No release claim until all relevant tests and owner acceptance pass.

## Reference sources
- Reedsy Studio: https://reedsy.com/studio/ and https://reedsy.com/studio/format-a-book/
- Atticus quick start: https://www.atticus.io/quick-start-guide/
- Atticus formatting guide: https://intercom.help/atticus-5877e36564df/en/articles/12581876-how-to-format-your-book-with-atticus
- Scrivener features: https://scrivener.software/blog/scrivener-features
- Canva book covers: https://www.canva.com/book-covers/templates/
- Canva Connect APIs: https://www.canva.dev/docs/apps/rest-apis/
- KDP Cover Calculator: https://kdp.amazon.com/en_US/cover-templates/
- KDP paperback cover dimensions: https://kdp.amazon.com/en_US/help/topic/G201953020
- Web Speech API device voices: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices


## Owner-approved official Writheon emblem — binding override (2026-12-30)

The exact 500 × 500 PNG supplied and approved by Karl is the only authoritative Writheon emblem. It contains a gold circular calligraphic W monogram with gold ornamental flourishes, blue Writheon script, and the white `Create☆Write☆Publish` tagline with gold dots on a black background.

This owner approval supersedes earlier logo concepts and temporary marks. Use the supplied artwork unchanged: no redraw, tracing, reinterpretation, recolouring, cropping, distortion, rearrangement, replacement or added decoration. If a technical format/size conversion is necessary, it must be lossless and preserve the complete visible artwork; retain the original PNG as the source of truth.

Brand integration remains pending until the original image is committed to the working branch, used in the app and PWA manifest, included in the service-worker cache and PWA package, and visually checked in light mode, dark mode and Android icon contexts.