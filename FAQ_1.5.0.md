# Writheon 1.5.0 — Frequently Asked Questions

## Can I use Writheon without internet?
Manual writing, editing, project management, the manual cover canvas, cached standards and local storage work without an AI connection. For service-worker offline use, open the hosted HTTPS app online once so its shell can be cached. AI writing, Prompt-to-Publishing automation, AI artwork, online assets and cloud services need internet. The full offline test matrix has not yet been completed on real devices.

## Does 1.5.0 contain the complete Writheon blueprint?
No. It is an additive architecture foundation. The full layer-based Design Studio, complete publishing standards catalogue, certified print/ebook production, full QAC, independent tamper-resistant Sheriff, complete automated workflow and all live integrations remain unfinished or uncertified. See `FEATURE_STATUS_1.5.0.txt`.

## Does the KDP registry contain every KDP rule?
No. It contains a source-linked starter set for Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. KDP rules vary by product and configuration and can change. Open the official links and verify current rules before submission. The registry must be expanded and tested before Writheon can claim complete KDP compliance.

## Is the current QAC a full publishing approval?
No. It is the existing deterministic structural baseline. It does not fully check factual accuracy, originality, plagiarism, legal compliance, math/science correctness, accessibility, final PDF internals or every publisher-specific rule. A baseline pass is not KDP acceptance.

## What does the Sheriff do in 1.5.0?
The local Sheriff consistency audit compares available QAC evidence and selected workflow claims. It is not tamper-proof against a device owner or browser developer tools, and it is not a separate external audit service.

## Can I design a cover offline?
Yes. The new Manual Design Studio allows image import, orientation and pixel dimensions, image fit, background, title, subtitle, author text, local saving and PNG export. It is a basic front-cover canvas, not the complete layer-based editor.

## Does Cover Studio calculate a paperback spine?

Yes, for Amazon KDP paperback only. Select the exact paper type: black ink on white, cream or groundwood, standard color on white (72-page minimum), or premium color on white. Enter the final formatted interior page count, including all front and back matter. Writheon rounds odd counts up to an even count and estimates spine width and full-wrap dimensions with bleed. It saves the selected paper and page-count settings in the project. It does not create a full-wrap PDF or official template, validate every KDP page-count limit, or certify image resolution, barcode placement, safe zones or publisher acceptance. Use the [official KDP Cover Calculator and Templates](https://kdp.amazon.com/en_US/cover-templates/) for final dimensions and the current production template. Hardcover, IngramSpark and Lulu calculations are not included.

## What are the manuscript's default print typography settings?

The Full Manuscript Editor defaults to Georgia 12.5 pt with 16.5 pt line spacing. The controls are measured in points and the selected values save with the project. Older saved settings are migrated from the former pixel/ratio controls when the editor opens. **Format and print / save PDF** uses the browser print dialog to create a proof copy. It is not a certified KDP, IngramSpark or Lulu interior PDF. Check pagination, margins, gutters, headers, page numbering, fonts and publisher-specific requirements in the target publisher's current previewer before uploading.

## Is the exported PNG ready for KDP paperback or hardcover printing?
No. It is a front-cover image only. KDP print books require a complete cover PDF with the back, spine and front, sized using the exact current template and book specifications. 1.5.0 does not yet create or certify that full-wrap file.

## Why does the completion gate not approve a project after a baseline pass?
Because the current QAC baseline is not the full platform-specific publishing validator. The release intentionally does not treat a structural baseline as final publishing clearance.

## Does Continue save and move to the next stage?
The new System & Progress workflow checks the available stage conditions, saves the project, records an event and navigates to the next stage. Some qualitative stages require an explicit user confirmation. Full integration of every legacy department is still in progress.

## Are my previous projects preserved?
The upgrade retains the existing `writheon_foundation_v01` browser storage key and adds fields to the shared project record. Export a JSON backup before upgrading. Projects remain local to the browser/device unless a separate sync system is implemented.

## What if Writheon says saved project data needs recovery?

Do not clear browser data or uninstall the app. Select **Download original recovery data** and keep the raw text file safe. If you created new work in the current session, also download the current workspace backup. Only after downloading the original raw data should you start a fresh workspace or import a known-good backup. The raw recovery file may be damaged and may require repair; it is not guaranteed to import directly.

## What if browser storage is unavailable?

Writheon will warn that changes may remain in memory only. Download the current workspace backup before closing the tab, then check browser storage permissions and reload. Do not assume work has been saved if the status message reports storage unavailable.

## Are backup files checked before import?

Yes. Writheon validates the project database structure, project identifiers and chapter records before replacing the current workspace. Files larger than 25 MB are rejected. The current local AI key and gateway settings are preserved where the backup does not provide them.

## What should I do before using this release?
Keep the full release folder together, open `index.html` or host the complete folder on HTTPS, export a project backup, and read `USER_GUIDE_1.5.0.md`, `ARCHITECTURE_1.5.0.md` and `FEATURE_STATUS_1.5.0.txt`.

## How do I create a Character Bible?
Open **Character & Narrative**. Add a profile for each major character and fill the psychological, behavioural, relational and backstory fields. Save the narrative POV, narrator, tense, scene assignments and knowledge scope. Fiction workflow progression requires at least one saved character profile and narrative plan in this foundation build.

## Does Writheon automatically verify character consistency?
Not yet. The saved Character Bible and narrative controls are supplied to the manuscript-writing prompt, but full independent scene-by-scene character psychology and continuity validation remains a required future QAC capability.


## Why did some completed stages return to Needs review after upgrading?
Earlier workflow records did not retain evidence tied to the exact project content that was reviewed. The corrected workflow changes those old completion flags to **Needs review** so an old status is not treated as proof of a current review. Your manuscript, chapters, sections, sources and other project data are preserved. Complete the affected stages again; future completions are linked to the relevant saved content. Export a JSON backup before upgrading.

## Why is the author field blank in a new project?
Writheon is designed for different authors and must not assume a particular person's identity. Enter and confirm the correct author in Project Brief. Existing projects retain their saved author field.

## Why did a stage return to Needs review after I edited the book?
A completed stage is tied to the saved inputs it checked. If a relevant manuscript, section, publishing, design, cover or source input changes, Writheon asks you to review that stage again. This prevents an old completion status from silently applying to changed content.


## Can Writheon export Word and ebook files?

Yes. The Export & Publish screen can generate an editable DOCX manuscript and a reflowable EPUB 3 manuscript. Writheon checks the generated package structure and integrity before downloading it. These are manuscript interchange files, not publisher-certified print interiors; always inspect the file in your target editor/reader and follow the publisher's current requirements. The print PDF and full-wrap cover pipelines remain separate and are not certified by these exports.


## Can Writheon finish a chapter after I close the app?

The Writer now supports a server-side background task queue when the personal Cloudflare Worker and SQLite Durable Object are deployed and connected. Reopen the Writer page and choose **Check background tasks** to recover the result. The Worker code is tested locally in CI, but it has not yet been deployed to a live account or tested against a real Groq account. No operating-system push notification is delivered yet.

## Will a late AI result overwrite edits I make while it is running?

No. Writheon compares the saved chapter with the submitted version. If it changed, the AI result is kept separately for review instead of replacing the newer text.

## Can I cancel a background task?

Only while it is queued. A running provider request cannot be cancelled in this release. Ambiguous provider outcomes are not automatically resubmitted because that could create duplicate charges.

## Where are background task prompts and results stored?

The request and result are stored in Cloudflare Durable Object storage so the result can be recovered after the app closes. The current cleanup policy targets terminal records older than 30 days. Do not send confidential manuscript content unless you accept the relevant Cloudflare and Groq processing and retention terms. The personal gateway is not a public multi-user service.


## Can Writheon send a notification after a background chapter task finishes?

Yes, the Settings page now supports browser notification permission and Web Push device registration. Closed-app delivery requires the personal Cloudflare Worker to be deployed with all three VAPID secrets and the device to be registered under **Settings → Progress notifications**. This delivery path has not yet been verified on a live Worker or physical Android device. Without VAPID configuration, reopen Writheon and use **Check background tasks**.

## Do I need VAPID keys for background chapter generation?

No. The Durable Object task queue works without VAPID. VAPID public/private keys and a valid subject are required only for closed-app Web Push notifications. Generate a matching pair locally with the included `scripts/generate-vapid-keys.mjs` utility; keep the private key in Worker secret storage only.
