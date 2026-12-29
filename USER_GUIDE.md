# Writheon 1.5.0 User Guide

## Install Writheon on Android
Open the hosted HTTPS Writheon site in Chrome on your Android phone. Wait for the app shell to load, then use the in-app **Install Writheon** control if Chrome offers it. If no install prompt appears, open Chrome's three-dot menu and choose **Install app** or **Add to Home screen**. The app uses the integrated W/open-book identity in deep blue and champagne gold. First online opening is required to install the service worker and cache the app shell. AI features still require internet and a configured provider connection.

## Start and preserve projects
Open the supplied `index.html` from the complete release folder or host the entire folder on an HTTPS static host. Keep all accompanying JavaScript, images, manifest and service-worker files together. The 1.5.0 upgrade uses the existing local project store key and adds fields without intentionally replacing earlier projects. Export a project backup before upgrading.

## Storage recovery and backups

Writheon stores projects in this browser on this device. Export JSON backups regularly and keep a copy somewhere outside the browser.

If you see **Saved project data needs recovery**:
1. Do not clear browser site data, uninstall Writheon or repeatedly reload.
2. Select **Download original recovery data** and keep the resulting `writheon-storage-recovery.txt` file safe. It contains the exact raw saved database; if the JSON was damaged, this raw file may need repair and is not guaranteed to import directly.
3. If you created new work during this open session, also select **Download current workspace backup**.
4. Only after downloading the original recovery data, choose **Start with a fresh workspace** or import a known-good JSON backup.
5. If browser storage is unavailable, download the current workspace backup before closing the tab. Writheon will warn that changes may remain in memory only.

When possible, Writheon also stores a separate recovery copy in browser storage. It prevents writes from overwriting unreadable project data until the original raw data has been downloaded. Backup imports are structurally validated before replacing the current project database and are limited to 25 MB.

## Offline use
After the app has been opened online once from a supported HTTPS origin and the service worker has installed, the app shell and 1.5.0 orchestration module can be cached for later offline access. Manual project creation, writing, editing, manual design canvas, locally available standards, project tracking and supported local exports do not require an AI connection. AI manuscript generation, Prompt-to-Publishing automation, AI artwork generation, online stock asset retrieval and cloud services require internet/provider access. Browser local storage is device/browser-specific; export backups regularly.

## System & Progress
Open **System & Progress** with a project selected. The stage list shows current status and the available validation message. **Save stage & continue** checks the current stage, saves the project, records a workflow event and navigates to the next stage. Some qualitative stages require an explicit confirmation. Fiction projects include the character/narrative stage; non-fiction projects can omit it. The stage list is a workflow aid, not a claim that all production validation has been implemented.



## Revision-linked stage evidence
Each completed workflow stage is now recorded against a fingerprint of the relevant saved project inputs. If the manuscript, sections, publishing profile, design, cover, source register or other inputs relevant to a completed stage change, Writheon returns that stage to **Needs review**. Qualitative editing, front/back matter and pagination confirmations are linked to the exact content reviewed; a later relevant change requires a new confirmation.

On the first opening of a project created before this correction, old completed-stage flags without revision-linked evidence are changed to **Needs review**. This changes workflow status only; it does not delete or rewrite the manuscript, chapters, sections, sources, settings or other project content. A one-time notice explains the migration. Export a JSON backup before upgrading.

These fingerprints are local change-detection identifiers, not cryptographic proofs or a tamper-proof audit system. The local audit log is not tamper-proof against the device owner or browser developer tools.

## QAC and Sheriff
Use **Run QAC checks** to run the existing deterministic structural baseline and store its report. The baseline does not independently verify all prose, factual, legal, mathematical, scientific, originality, accessibility or print-production claims. Use **Run independent Sheriff audit** to check consistency between the saved QAC evidence and available stage claims. The local audit is not tamper-proof and does not replace external independent review.

## Publishing standards registry
The System & Progress screen contains source-linked cached starter rules for KDP Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. Open the official source links before production. KDP rules differ by format, product and options; a generic rule must not be applied to every book. The current registry is incomplete and not a certified standards library. It is a baseline for further expansion.

## Manuscript typography and print proof

Open **Full Manuscript Editor** after creating or opening a project. The default manuscript face is Georgia at **12.5 pt** with **16.5 pt line spacing**. The size and leading controls are measured in points (pt), not screen pixels or a relative multiplier. You can change the font, type size and leading; Writheon saves those settings with the project. Older saved pixel-size/ratio settings are migrated to point-based values when the manuscript editor opens.

Choose the target format in the Publishing Profile and confirm the trim size and margins in Book Design. Use **Format and print / save PDF** to open the browser's print dialog, then choose Save as PDF. The result is a browser-generated proof for review, not a publisher-certified interior PDF: browser pagination, page numbers, running headers, gutters, embedded fonts and print-production requirements still need final inspection in the publisher's current previewer or a professional layout tool. The editable DOCX and reflowable EPUB exports remain separate manuscript interchange formats.

## KDP paperback spine estimate

In **Cover Studio**, select **Amazon KDP** and **Paperback** to reveal the paperback calculator. Enter the final formatted interior page count, including all front matter and back matter, then select the exact paper type: black ink on white, cream or groundwood, standard color on white (72-page minimum), or premium color on white. Writheon rounds an odd page count up to the next even number for the estimate and displays the estimated spine width in inches and millimetres, plus full-wrap dimensions with bleed. Spine text is eligible at 80 formatted pages or more. The selected paper and entered page count are saved with the project's cover settings.

This is an estimate for KDP paperback only. It does not generate a cover PDF or template, validate maximum page limits for every trim/ink combination, check image resolution, barcode placement or safe zones, or guarantee KDP acceptance. Before creating or uploading the final cover, use the official [KDP Cover Calculator and Templates](https://kdp.amazon.com/en_US/cover-templates/) for the exact print options and download its current template. Hardcover and IngramSpark/Lulu calculations are not represented by this calculator.

## Manual Design Studio
Open **Design Studio**. Choose orientation and pixel dimensions, select a local image, choose fill/crop or contain, set background and cover text, then save the editable composition. **Export PNG** creates a front-cover image only. It is not a paperback/hardcover full-wrap PDF and is not certified for KDP print submission. Effective DPI depends on the image's actual pixel dimensions and final printed size; enlarging an image does not create missing detail.

## Project completion and notifications
Progress is based on registered stage state and available checks. A final completion message is shown only after configured stages are complete and the existing QAC baseline is recorded as passed. Because the current QAC is only a structural baseline, this message means workflow completion under the currently implemented checks, not guaranteed KDP acceptance. Download/export notifications are shown after the local file-generation action succeeds.

## Known limitations
This release does not include a complete layered cover editor, complete platform standards library, full KDP print-wrap/PDF engine, publisher-certified print interiors or typesetting, fully integrated manual/AI workflows, full semantic QAC, full Sheriff tamper-proofing, OpenAI provider setup or real-device/live publishing certification. It does include editable DOCX manuscript and reflowable EPUB 3 manuscript exports with package-integrity checks; these are not publisher-certified production files. See `FEATURE_STATUS_1.5.0.txt` and `ARCHITECTURE_1.5.0.md`.

## Character Bible and Narrative Architecture
For fiction projects, open **Character & Narrative** before drafting. Save each major character's personality, temperament, values, strengths, flaws, motivations, fears, emotional needs, judgment, communication style, relationship patterns, boundaries, backstory, contradictions, habits and realistic behavioural limits. Then save the narrative point of view, narrator, tense, chapter/scene POV assignments and knowledge scope. The writing prompt receives the saved Character Bible and narrative settings. Full automated continuity/psychology validation remains unfinished.

## Offline FAQ
Open **Offline FAQ** from the navigation for built-in answers about offline operation, publishing profile setup, Continue, completion gates, cover image quality, standards freshness and project backups.


## Background chapter tasks

When Writheon is configured for the deployed personal Worker gateway, **Generate with connected AI** submits chapter-writing requests to a server-side queue. The Worker can continue processing after you close the browser or PWA. Your project database remains on the device; only the request payload and result needed for the background task are stored by the Worker.

Open the Writer page again and use **Check background tasks** to retrieve the latest status. Writheon checks automatically when the Writer page opens. Completed output is applied only if the chapter still matches the version that was submitted. If you edited or moved the chapter while generation was running, Writheon keeps the AI result separately for review instead of overwriting your newer writing.

A queued task can be cancelled. A running provider request cannot be cancelled in this release. Explicit provider rate-limit responses may be retried automatically; an interrupted or ambiguous provider outcome is not automatically resubmitted because doing so could create a duplicate charge. Review an outcome-unknown task and check provider usage before manually retrying.

This feature requires a deployed Cloudflare Worker with its SQLite Durable Object migration, a Groq API key stored as a Worker secret, and the separate personal gateway token saved in Writheon Settings. It is not active until that deployment and connection test succeed. It is a single-owner personal-use service, not a multi-user backend. The gateway stores task prompts and results in Cloudflare storage for recovery; review the Cloudflare and Groq privacy/retention terms before sending confidential material. If the Worker has all three VAPID secrets configured and this device is registered under Settings → Progress notifications, it can send a generic push alert when a task finishes. This delivery path has not yet been live-tested on a physical Android device. Until it is configured, reopen Writheon to check for results. See `THIRD_PARTY_SETUP.md` for setup and limitations.


## Progress and background notifications

Open **Settings → Progress notifications** to review local notification history and browser permission. **Allow browser notifications** asks the browser for permission; Writheon does not request it automatically. Local history is stored on this device.

To receive closed-app alerts for background chapter tasks, the personal Cloudflare Worker must also have valid VAPID public/private keys and a VAPID subject configured, and this device must be registered. In Settings, choose **Enable this device for background push** and confirm that the status reports the device registered and VAPID configuration ready. The Worker supports up to five devices per personal deployment. Use **Disable this device** to remove the subscription.

Push delivery is not guaranteed: browser permission, Android notification settings, battery restrictions, network availability and push-service behavior can affect delivery. This feature has not yet been accepted on a physical Android device. If push is unavailable, reopen Writheon and use **Check background tasks**. Never paste the VAPID private key into Writheon Settings; it belongs only in the Worker secret store.


## Manuscript preflight and WQAC

Open **Quality checks** and choose **Run WQAC inspection** or **Run checks**. The deterministic manuscript preflight now supplements the existing structural baseline with checks for unfinished TODO/TBD/TK/FIXME markers, bracketed drafting instructions, Lorem ipsum sample text, duplicate chapter titles, incomplete publishing-profile fields, missing book type, incomplete source records, unusually short chapters, and print-profile review reminders. Findings are saved with the project when the WQAC report is recorded.

Treat major findings as items to resolve or consciously review before proceeding. Informational findings are review prompts, not automatic failures. Short chapters are not rejected; the check only asks you to confirm that they are intentional. A source-marker scan cannot prove that every factual claim is cited, and a source register cannot prove that sources are accurate.

This preflight is deterministic and local. It does **not** fact-check claims, detect plagiarism, certify originality, review legal rights, verify mathematics or science, perform professional copyediting, measure placed-image DPI, inspect final PDF fonts/margins/gutters, or guarantee acceptance by KDP, IngramSpark or Lulu. Print requirements must still be checked against the current official platform template and specifications.
