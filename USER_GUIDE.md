# Writheon User Guide — 1.6.0 completion branch

## Android access and installation status
Open the hosted HTTPS Writheon site in Chrome on your Android phone. The app header now uses the exact owner-approved 500 × 500 Writheon logo, embedded unchanged at `assets/writheon-logo-master.png` (SHA-256 `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`). The manifest includes 192px, 512px and maskable 512px PNG icons derived proportionally from that master artwork. This is an installable PWA preview: use the Install Writheon banner when Chrome offers it, or open Chrome's ⋮ menu and choose **Install app** or **Add to Home screen**. The app shell and approved artwork are cached after the first successful online visit. AI features still require internet and a configured provider connection. Physical Samsung-device acceptance is still required before production sign-off.

## Start and preserve projects
Extract the PWA release archive and upload the contents of the extracted folder to an HTTPS static host. Keep all accompanying JavaScript, images, manifest and service-worker files together. Do not open `index.html` directly from the phone's file manager: the service worker and installation require HTTPS (localhost is permitted only for development). The 1.6.0 upgrade uses the existing local project store key and adds fields without intentionally replacing earlier projects. Export a project backup before upgrading.


## Back up and restore projects

Open **Settings** or the Projects screen and use **Export JSON backup** to save a copy outside the browser. Keep more than one copy if the manuscript is important; browser storage is tied to that browser profile and device and does not automatically sync.

To restore, choose **Import JSON backup** and select the backup file. Writheon checks the backup structure, project IDs and chapter records before import. If projects already exist on the device, Writheon asks for confirmation because the import replaces the current project collection. The candidate backup is written to browser storage before Writheon switches the active in-memory project database; if that storage write fails, the existing projects remain loaded. The import preserves the AI key and personal gateway settings already stored on this device and does not import credentials from the backup. If Writheon detects unreadable local project data, it pauses unsafe writes and offers a recovery download; if possible, it also saves a separate recovery copy in browser storage. Download that original data before starting fresh or replacing it with another backup. A backup is not a cross-device sync service or a merge tool.


## Voice Studio and microphone
Open **Voice Studio** and refresh the available voices. Writheon reads the voices exposed by the browser and the Android text-to-speech engine; it does not bundle a large list of artificial voice identities or simulate delivery styles. Choose and preview a device voice for book narration. After selecting it, use **Use this voice & return** to save the selection and return to the screen from which Voice Studio was opened. The User Guide has a separate voice preference, so changing one does not silently change the other. The actual available voices depend on the Android TTS engine and Chrome. The browser SpeechSynthesis interface does not provide a general Android TTS permission prompt; do not expect a separate permission dialog when selecting a speech voice. Microphone dictation is separate. On the HTTPS-hosted app, Writheon explicitly requests microphone permission before starting browser speech recognition and stops the temporary permission-check stream; denied or unsupported access is reported with a keyboard-voice-typing or text-entry fallback. Writing Studio now offers Groq Whisper dictation: start a recording, stop it when finished (maximum 60 seconds), and Writheon sends the audio through the configured Groq connection for transcription. The transcript is inserted into the open chapter and saved; review the wording, names and punctuation. This requires an internet connection, microphone permission and a configured Groq connection. Audio is sent to Groq and is subject to your account limits or charges. The device-dictation button remains available as a fallback. The User Guide's own microphone input still uses browser-provided SpeechRecognition where available.

## Offline use
After the app has been opened online once from a supported HTTPS origin and the service worker has installed, the app shell and current orchestration modules can be cached for later offline access. Manual project creation, writing, editing, manual design canvas, locally available standards, project tracking and supported local exports do not require an AI connection. AI manuscript generation, Prompt-to-Publishing automation, AI artwork generation, online stock asset retrieval and cloud services require internet/provider access. Browser local storage is device/browser-specific; export backups regularly.

## AI model assignments

Open **Settings & AI** and expand **Advanced: model assignment by task**. Enter an optional Groq model ID for planning/Prompt-to-Publishing, chapter writing, manuscript editing/proofreading, front/back matter, or cover copy. Each task uses one model at a time. Leave an override blank to use the saved default Groq model. Select **Save settings** to persist the default and task assignments locally.

The **Test AI connection** control verifies the provider connection and the default model; it does not run a completion test for every task override. Check that each override is available to your Groq account before using it. An unavailable model can fail when that task is run. This build currently supports Groq only; OpenAI provider integration is not implemented.

## Prompt-to-Publishing word ceiling

Prompt-to-Publishing has a hard maximum of 30,000 words across all chapter bodies and saved front/back-matter sections. The limit cannot be raised above 30,000 by changing the project target. Before a new AI batch starts, Writheon checks the remaining budget and reduces the batch target to fit. If no budget remains, it stops before sending another AI request. If an AI response exceeds the available budget, Writheon rejects that response and preserves previously saved chapter text; it does not silently truncate the manuscript. Run WQAC to flag an existing project that is already over the combined ceiling.

## System & Progress
Open **System & Progress** with a project selected. The stage list shows current status and the available validation message. **Save stage & continue** checks the current stage, saves the project, records a workflow event and navigates to the next stage. Some qualitative stages require an explicit confirmation. Fiction projects include the character/narrative stage; non-fiction projects can omit it. The stage list is a workflow aid, not a claim that all production validation has been implemented.

## QAC and Sheriff
Use **Run QAC checks** to run the deterministic structural baseline and store its report. Checks include the combined 30,000-word ceiling, unresolved draft placeholders such as [CITATION NEEDED], [NEEDS SOURCE] and [VERIFY], numbered citations that lack matching source-register entries, repeated long paragraphs across chapter and saved-section boundaries, duplicate chapter-title detection, ISBN checksums and basic source-register/URL structure. These checks can flag review work; they do not prove that a cited source supports a claim or independently verify prose, factual, legal, mathematical, scientific, originality, accessibility or print-production claims. Use **Run independent Sheriff audit** to check consistency between the saved QAC evidence and available stage claims. The local audit is not tamper-proof and does not replace external independent review.

## Publishing standards registry
The System & Progress screen contains source-linked cached starter rules for KDP Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. Open the official source links before production. KDP rules differ by format, product and options; a generic rule must not be applied to every book. The current registry is incomplete and not a certified standards library. It is a baseline for further expansion.

## Manual Design Studio
Open **Design Studio**. Choose pixel dimensions, import a local image if needed, choose fill/crop or contain, set the background and cover text, then save the editable composition. **Export front-cover PNG** creates a front-cover image. Effective DPI depends on the source image's actual pixel dimensions and final printed size; enlarging an image does not create missing detail.

## EPUB embedded cover image

When a front-cover image has been saved in the project, the EPUB exporter now embeds it as a cover-image manifest resource and adds a dedicated cover page at the start of the reading order. If no cover image is saved, the EPUB remains text-only and the author should add a separate front-cover image where the selected publisher requires one.

## EPUB navigation compatibility

Writheon EPUB exports now include both the EPUB 3 navigation document and a complete NCX navigation map with sequential chapter entries. This supports workflows that require NCX compatibility, including Lulu's published retail-distribution checklist. It does not guarantee acceptance: EPUBCheck and the destination's current rules must still be reviewed, and the separate ebook front-cover image and accurate ISBN/metadata are still required where applicable.

## Ebook front-cover JPG export

The layered Cover Design Studio supports adding, editing, duplicating, reordering, deleting and directly dragging text layers with mouse or touch, with separate title/subtitle/author layers, plus a JPG export at the selected canvas dimensions (default 1600 × 2560 pixels) and a PNG preview. The export is recorded as a download request in the project audit trail. This provides a front-cover image file for ebook workflow preparation. It does not create the EPUB interior, verify image rights or certify a publisher's exact image-size, colour or metadata requirements. Check the current IngramSpark or Lulu upload specification before submission.

## Lulu distribution channel

When the destination is Lulu, choose either **Lulu Bookstore only** or **Lulu Retail Distribution**. A Lulu Bookstore-only ebook does not require an ISBN; Retail Distribution requires an ISBN and accurate copyright-page metadata. Writheon stops the publishing plan until the channel is selected, and WQAC checks the relevant metadata before release. The retailer retains final acceptance authority.

## ISBN and publisher metadata

The Prompt-to-Publishing profile can store an ISBN-10 or ISBN-13, publisher/imprint name and copyright year. These values are restored when the profile is reopened and are written into the EPUB package metadata when a valid ISBN is supplied. Invalid or missing ISBN values are never substituted with invented identifiers; Writheon uses an internal URN only as the EPUB package identifier. WQAC flags a missing or invalid ISBN for IngramSpark and Lulu Retail Distribution profiles; Lulu Bookstore-only sales do not require an ISBN. Never invent an ISBN. Confirm that the ISBN belongs to the exact edition and that you hold the required publishing rights.

## Publishing destination profiles

The initial publishing profile now distinguishes Amazon KDP, IngramSpark, Lulu and independent/local printers. IngramSpark and Lulu choices in this build include ebook, paperback and hardcover output profiles. Ebook choices identify the intended distribution channel; the current EPUB export is a reflowable manuscript file and is not a platform-certified upload package. The selected destination must match the selected product format; a platform-specific format cannot be saved under the local-printer destination. These are workflow/profile selections, not certified production rules. Always confirm the current official requirements for the exact product and template before export or submission.

## WQAC Integrity Charter

WQAC is Writheon's internal governing authority for workflow and release decisions. No department, automation mode, AI provider, export action or user attestation can override a WQAC block. The commandments are: truth before completion; provenance for claims; originality and rights; author control; traceable decisions; fail-closed handling of missing or stale evidence; specialist boundaries; platform-specific rules; invalidation of stale evidence; and separation of workflow completion from publication approval. The app displays the charter in the Quality Control area. The current structural baseline implements only part of the charter, so missing controls remain blockers and must not be treated as passed.

## Manuscript house style

The Full Manuscript Editor defaults to Georgia at 12.5 pt (16.67 CSS pixels) with approximately 16.5 pt line spacing. This is a comfortable starting style, not a publisher-certified interior layout. The author can change the font, size and line spacing; saved project choices are retained.

## Text-only print PDF proof

The general text-only PDF proof defaults to 12.5 pt body size and 16.5 pt line spacing. It embeds four licensed Noto Serif faces (Regular, Bold, Italic and Bold Italic) and measures wrapping with those fonts. It supports characters present in Noto Serif, including tested accented Latin, Greek and Cyrillic, and blocks unsupported glyphs. It uses Noto Serif rather than Georgia; DOCX and EPUB retain the Georgia house style. The proof does not include images, tables, footnotes, bleed, PDF/X, CMYK or complete production composition, and it has no full independent print preflight. Do not submit it as a printer-ready interior.

### KDP paperback layout proof — limited no-bleed profile

On the Publishing screen, use one of the two KDP paperback proof actions:
- **White paper** for a black-ink, white-paper paperback.
- **Cream paper** for a black-ink, cream-paper paperback.

The current profile supports only **5 × 8 in** and **6 × 9 in**, left-to-right, with **no interior bleed**. Set the book's trim size in the publishing/design settings before exporting. Writheon paginates the saved manuscript, applies the KDP inside-gutter threshold for the resulting page count, uses a 0.25 in outside margin and a 0.7 in top/bottom margin, and pads the final PDF to an even page count. The profile source and calculated values are recorded in the proof report.

The profile rejects unsupported trim sizes, RTL, bleed, page counts below 24 and page counts beyond the conservative profile limit. If the page-count/gutter calculation does not converge, it uses the largest supported gutter rather than risking an undersized gutter.

**This is still a layout proof, not a KDP-ready interior.** It embeds licensed Noto Serif faces, not Georgia. It does not include images, tables, footnotes, bleed, PDF/X, CMYK or complete production composition. It has not passed full independent print preflight or KDP Previewer acceptance. KDP also requires embedded fonts and at least 300 DPI images where images are used. Check the current [official KDP paperback submission guidelines](https://kdp.amazon.com/en_US/help/topic/G201857950) and review the final PDF in KDP Previewer before any submission.

## Paperback full-wrap PDF draft

Writheon can now compose a formula-based paperback full-wrap PDF draft for **Amazon KDP** and **Lulu**. This is a draft export, not printer certification.

1. In **Cover Setup**, select Amazon KDP or Lulu, choose **Paperback**, select the trim size and paper stock, and enter the final interior page count. Include all front matter, chapter pages and back matter.
2. Select **Calculate paperback dimensions**. Review the spine width and full-spread dimensions, including the stated outer bleed. The calculator displays its formula and source.
3. Enter the back-cover description and optional author biography, then save the cover settings.
4. In **Design Studio**, save the front-cover composition. Select **Export paperback full-wrap PDF draft**.
5. Writheon renders the artwork at 300 PPI and reserves a blank barcode area. If an imported image is below 300 PPI at the selected trim size, export is blocked rather than falsely claiming that upscaling restores detail.

Important limits:
- The PDF uses Writheon's documented formula estimate; it does not import or reproduce the printer's exact generated template.
- It does not add a barcode, perform full safe-area or colour-space validation, produce PDF/X, or certify print acceptance.
- It supports paperback drafts for KDP and Lulu only. Hardcover, IngramSpark and other printers require their exact current templates and are not calculated here.
- Before upload, compare the PDF with the latest official cover calculator/template and inspect it in the publisher's previewer. Do not treat this draft as a certified production file.


## Project completion and notifications
Progress is based on registered stage state and current evidence. A structural QAC baseline pass is not final publishing approval. Writheon withholds the final completion and publication-clearance state until full platform-specific QAC validation is implemented and passed. That full validation is not yet available, so the current release cannot grant final publishing clearance or guarantee acceptance by KDP, IngramSpark or Lulu. Download/export notifications are shown only after the local file-generation action reports success.


## Background chapter tasks

When a personal Worker gateway is configured and deployed, chapter generation in Worker mode can be submitted to the server-side task queue. Writheon saves the task identity and chapter fingerprint, checks progress while open, and checks for the result when the project is reopened. If you changed the chapter while the task was running, Writheon preserves the generated text for review instead of overwriting your newer writing. You can cancel a task only while it is still queued.

This feature is not active merely because the PWA is installed: the Cloudflare Worker must be deployed and connected, and the provider key must be configured on the server. No push or Android OS notification is available yet; reopen Writheon or use **Check background tasks** to retrieve results. Ambiguous provider outcomes are not automatically resubmitted because that could duplicate a billable generation. See THIRD_PARTY_SETUP.md for setup and security limits.

## Known limitations
This build includes a layered front-cover Design Studio and structurally verified DOCX/EPUB exports, but these are not publisher-certified production files. It does not yet include production-grade interior typesetting, certified print full-wrap/PDF preflight, a complete platform standards library, full semantic/factual/originality/legal QAC, tamper-proof independent Sheriff, OpenAI provider integration, final approved emblem integration or physical-device/live publisher certification. The Canva connection is owner-confirmed as an existing feature to preserve; its concrete entry point and end-to-end acceptance path still require traceability and regression testing. Consult `FEATURE_STATUS.txt` and `ARCHITECTURE_1.5.0.md` for current scope and limitations.

## Character Bible and Narrative Architecture
For fiction projects, open **Character & Narrative** before drafting. Save each major character's personality, temperament, values, strengths, flaws, motivations, fears, emotional needs, judgment, communication style, relationship patterns, boundaries, backstory, contradictions, habits and realistic behavioural limits. Then save the narrative point of view, narrator, tense, chapter/scene POV assignments and knowledge scope. The writing prompt receives the saved Character Bible and narrative settings. Full automated continuity/psychology validation remains unfinished.

## Offline FAQ
Open **Offline FAQ** from the navigation for built-in answers about offline operation, publishing profile setup, Continue, completion gates, cover image quality, standards freshness and project backups.


## Export an editable manuscript
Open **Export & publish** with the intended project selected. Choose **Download editable Word document (.docx)** for an editable Word-compatible manuscript, or **Download reflowable ebook (.epub)** for an EPUB 3 reading file. Both exports include the saved title, author, available front/back matter, chapter text and source list. The default DOCX Normal style and EPUB body style use Georgia 12.5 pt with 16.5 pt line spacing (EPUB line-height 1.32). Before requesting the download, Writheon checks the archive directory, required package parts, safe entry names and each stored file's CRC integrity; the DOCX/EPUB verifier also checks the default typography. A successful check confirms package structure and byte integrity only—it does not prove that every reader app will render the manuscript identically or that a publisher will accept it. Save the downloaded file outside the browser.

These exports are not final publisher-certified production files. They do not yet provide complete interior typesetting, full font/image embedding, platform-specific PDF preflight or validated full-wrap print covers. Use the target publisher's current previewer and specifications before submission. **Print / Save as PDF** opens the browser print workflow and is not a substitute for automated print-PDF preflight.


## Editing and Continuity review

When a manuscript or narrative dependency changes, the System & Progress queue can route a task to Editing and Continuity. Run the `editing` task to create a report. The report shows chapter counts and structural flags, including empty/short drafts, duplicate titles and Character Bible names not found in the manuscript. These are review prompts, not automatic corrections.

Use the human checklist to review point of view, tense, character voice and knowledge, chronology, relationships, setting details, plot threads and author voice. The Editing stage cannot be confirmed until a current report matches the manuscript and narrative data. After reviewing the checklist, use the stage confirmation control. Later changes require a fresh report and confirmation.

The local report does not rewrite prose and does not certify grammar, semantic continuity, facts, originality, legal compliance or specialist accuracy. Use a qualified human/editor and appropriate specialist checks where required.


### Revision tracking across editing surfaces

Writheon now records manuscript revision changes from the chapter autosave, chapter-title editor, full-manuscript editor, AI writing assistant, sequential AI editing and revision-restore paths. These changes mark affected downstream stages for review. Changes to book sections, title and author also invalidate their relevant production dependencies. If the source content changes, rerun the Editing and Continuity review before confirming that stage.


### Character Development and Narrative Architecture reviews

For fiction projects, save each major character's core personality, flaws, motivations, boundaries and realistic behavioural limits. Save the narrative POV, narrator, tense and knowledge scope; add chapter/scene assignments when using alternating or hybrid POV. Run the Character Development and Narrative Architecture tasks from System & Progress. The reports identify missing structural information and provide human review prompts. The fiction Character stage requires both reports to match the current saved profiles and narrative controls, with no blocking gaps. If you edit a profile or narrative plan, rerun the affected review. These checks do not prove psychological realism or detect every prose-level continuity error.


### Book Sections structural review

Open Book sections, edit or draft the recommended pages, and save each section. Use **Run review** to execute the registered structural review directly from the Book Sections page. The report shows recommended-section coverage, empty sections, briefs without drafts and unresolved author placeholders. Resolve blocking placeholders, review the checklist, and use the workflow's stage confirmation to confirm the front/back matter stage. Editing or clearing a saved section invalidates the old report and confirmation, so rerun the review. The report does not verify copyright law, ISBN validity, facts, citations, permissions or publisher compliance.


### Interior Design specification review

Open Book Design and choose the trim size, binding/output product, paper and ink option, and design direction. Save the brief, then run **Interior Design review**. The report checks that all required settings use supported options, measures saved manuscript and section words, and gives a rough page range only. Review the production checklist, confirm the publisher's current product specifications yourself, and use the workflow confirmation to complete the stage. Any later change to the interior brief or source manuscript invalidates the previous review. Writheon does not yet typeset or paginate the interior in this review.


### Pagination and Proofing review

Run this after the Book Sections and Interior Design reviews are current. Use **Run Pagination and Proofing review** on Book Design. The report checks chapter titles and text, duplicate titles, unresolved placeholders and unusually long paragraphs. It also shows word counts and the rough page estimate inherited from Interior Design. Inspect the final exported proof yourself for page numbers, chapter starts, headers, blank pages, widows/orphans, tables, images, margins and cross-references, then confirm the stage. This review does not render pages or calculate actual pagination. Any later manuscript, section or interior-specification change invalidates the report and confirmation.


### Cover Design review

Save the cover publishing profile and copy in Cover Studio. In Manual Cover Composer, set the title and author, compose the front cover and save the editable design. Return to Cover Studio and run **Cover Design review**. For print editions, the review requires current Interior Design and Pagination reports. It checks that a front-cover PNG and title/author information are saved, then provides a manual checklist for image rights, legibility, safe areas, bleed, ISBN, barcode, spine and the current publisher template. Confirm the stage only after inspecting the actual artwork and current publisher requirements. The review does not certify printer acceptance. A separate formula-based KDP/Lulu paperback full-wrap PDF draft can be exported from Design Studio, but it still requires official-template and publisher-preview checks.


### Production Readiness and Sheriff audit

Run QAC from System & Progress, then run the Quality Control and Sheriff tasks in the department queue. Production Readiness checks whether the upstream department reports are present, current and free of blocking findings, and whether completed workflow stages still have valid evidence. Sheriff independently checks the QAC and Production Readiness records. Read the findings and rerun affected departments when reports are stale. These local checks are not publication approval: full semantic, factual, legal, originality, technical-preflight and live publisher-rule validation are not yet implemented, so publication clearance remains **not approved**.


### Run ready department tasks

In System & Progress, choose **Run ready automated tasks** to process queued tasks that already have registered handlers. The runner works through them sequentially and reports completed, blocked, failed and remaining work. Use **Stop runner** to pause after the current task finishes. Tasks that require a manual department workspace remain queued for you; they are not marked complete automatically. This runner only works while Writheon remains open. It is not a background service and will not continue after the app closes.


### Choose how a project executes department tasks

In System & Progress, select the project's execution mode:
- **Manual:** run each registered department task individually.
- **Hybrid:** start the batch runner when you decide it is ready; manual-workspace tasks remain yours to complete.
- **Automatic:** newly queued registered-handler tasks start automatically while Writheon remains open; manual-workspace tasks still wait for you.

New projects start in Manual mode. You can change the mode at any time. Automatic mode is not an Android background service: it stops when the app/browser closes, but persisted registered-handler tasks are resumed when you reopen the project. Manual-workspace tasks remain queued.


If Writheon closes while a registered handler is running, its five-minute lease prevents another worker from taking over immediately. When you reopen the project in Automatic mode, Writheon resumes queued tasks and retries abandoned work after the lease expires. Manual-workspace tasks remain queued for you.
