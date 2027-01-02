# Writheon 1.6.0 User Guide

## Install Writheon on Android
Open the hosted HTTPS Writheon site in Chrome on your Android phone. Wait for the app shell to load, then use the in-app **Install Writheon** control if Chrome offers it. If no install prompt appears, open Chrome's three-dot menu and choose **Install app** or **Add to Home screen**. The app uses the Writheon integrated W-and-open-book symbol in deep blue and champagne gold. First online opening is required to install the service worker and cache the app shell. After installation, open Writheon from its home-screen icon. AI features still require internet and a configured provider connection.

## Start and preserve projects
Open the supplied `index.html` from the complete release folder or host the entire folder on an HTTPS static host. Keep all accompanying JavaScript, images, manifest and service-worker files together. The 1.5.0 upgrade uses the existing local project store key and adds fields without intentionally replacing earlier projects. Export a project backup before upgrading.


## Device voice and microphone
Open **Voice Studio** and choose **Refresh voices from my phone**. The list is populated only from the voices returned by the browser's native speech-synthesis interface, which on Android uses the TTS engine and voices made available by the phone/browser. Select a voice, preview it, and choose **Use this voice & return**. Writheon stores the selected device voice URI and uses it for book narration. The User Guide has its own separate device-voice preference. If the list is empty, open Android **Settings → General management → Text-to-speech**, choose/install a TTS engine and voice, then return to Writheon and refresh. Browser speech synthesis does not expose a separate permission prompt; it uses voices already exposed by Android/Chrome. Narration works without a Groq key but depends on browser/device TTS support.

For dictation, choose **Start voice dictation** or **Use microphone** in the User Guide. On the HTTPS-hosted app, Chrome may ask for microphone permission the first time. Allow microphone access for Chrome/site and check Android app permissions if prompted. Speech recognition is a separate browser/device service from text-to-speech: selecting a narration voice does not select or change the speech-recognition engine. If the browser does not support speech recognition, use your Android keyboard microphone or type. Writheon must report unsupported or denied access rather than claim it is listening.

## Functional controls and save feedback
Buttons are intended to invoke their named operation. A save is successful only when the browser storage write is verified; if storage is full or unavailable, Writheon should report failure and must not advance a workflow stage. AI generation and online integrations require internet and a valid configured provider. A control that depends on an unsupported browser API, unavailable provider, missing permission or incomplete production feature must report that limitation and preserve existing work. Do not treat a visual progress indicator, queued task or draft export as proof of publisher acceptance.

## Offline use
After the app has been opened online once from a supported HTTPS origin and the service worker has installed, the app shell and 1.5.0 orchestration module can be cached for later offline access. Manual project creation, writing, editing, manual design canvas, locally available standards, project tracking and supported local exports do not require an AI connection. AI manuscript generation, Prompt-to-Publishing automation, AI artwork generation, online stock asset retrieval and cloud services require internet/provider access. Browser local storage is device/browser-specific; export backups regularly.

## System & Progress
Open **System & Progress** with a project selected. The stage list shows current status and the available validation message. **Save stage & continue** checks the current stage, saves the project, records a workflow event and navigates to the next stage. Some qualitative stages require an explicit confirmation. Fiction projects include the character/narrative stage; non-fiction projects can omit it. The stage list is a workflow aid, not a claim that all production validation has been implemented.

## QAC and Sheriff
Use **Run QAC checks** to run the existing deterministic structural baseline and store its report. The baseline does not independently verify all prose, factual, legal, mathematical, scientific, originality, accessibility or print-production claims. Use **Run independent Sheriff audit** to check consistency between the saved QAC evidence and available stage claims. The local audit is not tamper-proof and does not replace external independent review.

## Publishing standards registry
The System & Progress screen contains source-linked cached starter rules for KDP Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. Open the official source links before production. KDP rules differ by format, product and options; a generic rule must not be applied to every book. The current registry is incomplete and not a certified standards library. It is a baseline for further expansion.

## Manual Design Studio
Open **Design Studio** and choose the canvas orientation and pixel dimensions. Import a local image, choose Fill/Crop or Contain, and set the background. The layer editor lets you add, select, edit, reposition, resize, recolour, align, reorder, duplicate and delete text layers; title, subtitle and author layers are protected from deletion. Each selected layer supports regular/bold weight, upright/italic style, 80–200% line spacing, 0–100% opacity and None/Soft/Strong shadow. Changes to a selected layer are committed to the project when the field change is completed; Writheon checks browser-storage persistence and warns if it cannot confirm the save. Dragged layer positions are also saved when the drag ends. **Save editable design** remains available as an explicit composition save. **Export PNG/JPG** creates a front-cover image only. A separate formula-based 300-PPI paperback full-wrap PDF draft is available for supported KDP and Lulu paperback configurations; it is not a certified publisher-ready file and does not support hardcover or IngramSpark template output. Effective image PPI depends on the source image's actual pixel dimensions and final printed size; enlarging an image does not create missing detail.

## Project completion and notifications
Progress is based on registered stage state and available checks. A final completion message is shown only after configured stages are complete and the existing QAC baseline is recorded as passed. Because the current QAC is only a structural baseline, this message means workflow completion under the currently implemented checks, not guaranteed KDP acceptance. Download/export notifications are shown after the local file-generation action succeeds.

## Known limitations
This release includes a partial layer-based Cover Studio with editable text-layer properties and local persistence, plus a formula-based KDP/Lulu paperback full-wrap PDF draft. It does not include a complete professional Canva-like design suite, complete platform standards library, template-driven hardcover or IngramSpark cover output, certified print/PDF production, a production-complete EPUB/DOCX engine, fully integrated manual/AI workflows, full semantic QAC, tamper-proof Sheriff auditing, OpenAI provider setup or real-device/live publishing certification. See `FEATURE_STATUS_1.5.0.txt` and `ARCHITECTURE_1.5.0.md`.

## Character Bible and Narrative Architecture
For fiction projects, open **Character & Narrative** before drafting. Save each major character's personality, temperament, values, strengths, flaws, motivations, fears, emotional needs, judgment, communication style, relationship patterns, boundaries, backstory, contradictions, habits and realistic behavioural limits. Then save the narrative point of view, narrator, tense, chapter/scene POV assignments and knowledge scope. The writing prompt receives the saved Character Bible and narrative settings. Full automated continuity/psychology validation remains unfinished.

## Offline FAQ
Open **Offline FAQ** from the navigation for built-in answers about offline operation, publishing profile setup, Continue, completion gates, cover image quality, standards freshness and project backups.
