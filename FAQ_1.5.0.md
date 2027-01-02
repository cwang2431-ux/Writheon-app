# Writheon 1.6.0 completion candidate — Frequently Asked Questions

## Can I use a different model for each Writheon task?

Yes. Settings & AI has optional Groq model overrides for planning, chapter writing, manuscript editing, front/back matter and cover copy. Each task uses one model at a time; a blank override uses the saved default model. The connection test checks the default model, not every override, so each selected model must be available to your Groq account. OpenAI provider integration is not implemented in this build.

## Can I use Writheon without internet?
Manual writing, editing, project management, the manual cover canvas, cached standards and local storage work without an AI connection. For service-worker offline use, open the hosted HTTPS app online once so its shell can be cached. AI writing, Prompt-to-Publishing automation, AI artwork, online assets and cloud services need internet. The full offline test matrix has not yet been completed on real devices.

## Does 1.5.0 contain the complete Writheon blueprint?
No. It is an additive architecture foundation. The complete professional Design Studio, complete publishing standards catalogue, certified print/ebook production, full semantic QAC, independent tamper-resistant Sheriff, complete automated workflow and all live integrations remain unfinished or uncertified. A partial layer-based cover editor and deterministic structural QAC checks are implemented. See `FEATURE_STATUS_1.5.0.txt`.

## Does Lulu always require an ISBN?

No. Lulu Bookstore-only ebooks do not require an ISBN, but Lulu Retail Distribution requires an ISBN and accurate copyright-page metadata. Writheon now asks which Lulu channel is intended and applies the ISBN checks accordingly. IngramSpark distribution requires a separate ISBN for each format; eligibility for any platform-provided ISBN depends on the publisher's country and account.

## Does Writheon generate an ISBN?

No. Writheon never invents or assigns an ISBN. The publishing profile stores an ISBN supplied by the author/publisher, and WQAC flags a missing or invalid ISBN for IngramSpark and Lulu profiles. Confirm the ISBN is valid and registered to the correct edition before publishing. A valid supplied ISBN, publisher/imprint and copyright year are included in EPUB OPF metadata; without a valid ISBN, Writheon uses an internal URN only and does not claim a publisher-ready identifier.

## Is there a maximum manuscript length?

Yes. Prompt-to-Publishing enforces a hard 30,000-word ceiling across chapter text and saved front/back-matter sections. It checks the remaining budget before each AI batch and reduces the batch target to fit. If the budget is exhausted, no further AI request is sent. If an AI response exceeds the remaining budget, Writheon rejects it and preserves the previously saved chapter text; it never silently truncates the manuscript. WQAC also flags an existing manuscript that exceeds the combined ceiling.

## Can Writheon export an ebook front-cover JPG?

Yes. Design Studio exports the composed front cover as a 1600 × 2560 pixel JPG, separately from the EPUB interior and PNG preview. This is an image export, not a certified publisher cover package; verify the current destination-specific requirements.

## Which publishing destinations are available?

The prompt workflow distinguishes Amazon KDP, IngramSpark, Lulu and independent/local printers. IngramSpark and Lulu expose ebook, paperback and hardcover output profile selections. The ebook choice records intended distribution; the current EPUB is not a certified platform upload package. The profile matching checks prevent choosing one platform's named format under another destination. They do not establish current platform compliance, and ebook distribution through these profiles is not represented as supported here.

## Does the KDP registry contain every KDP rule?
No. It contains a source-linked starter set for Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. KDP rules vary by product and configuration and can change. Open the official links and verify current rules before submission. The registry must be expanded and tested before Writheon can claim complete KDP compliance.

## Is the current QAC a full publishing approval?
No. It is a deterministic structural baseline. It now also checks the combined 30,000-word ceiling, invalid non-HTTP(S) source URLs, duplicate source URLs, numbered citations without matching source-register entries, repeated long paragraphs across chapter/section boundaries, duplicate chapter-title detection, citation/source-needed/verification placeholders, ISBN checksums and very short drafts for author review. It still does not verify that sources are real or support claims, nor does it validate factual accuracy, originality, plagiarism, legal compliance, math/science correctness, accessibility, final PDF internals or every publisher-specific rule. A baseline pass is not KDP acceptance.

## What does the Sheriff do in 1.5.0?
The local Sheriff consistency audit compares available QAC evidence and selected workflow claims. It is not tamper-proof against a device owner or browser developer tools, and it is not a separate external audit service.

## Can I design a cover offline?
Partly. The Design Studio supports editable text layers, image import, text positioning, reordering, duplication, deletion, local saving and front-cover image export. Selected-layer changes are committed to the project when an editor field change is completed; Writheon checks browser-storage persistence and warns if it cannot confirm the save. Text layers also support weight, italic style, line spacing, opacity and shadow presets. A separate formula-based 300-PPI paperback full-wrap PDF draft is available for supported KDP and Lulu paperback configurations, but not hardcover or IngramSpark template output. It is not yet a complete professional Canva-like editor or a certified print-cover workflow.

## Does the text-only print PDF proof use Georgia?

No. The proof uses 12.5 pt body size and 16.5 pt line spacing and embeds four licensed Noto Serif faces (Regular, Bold, Italic and Bold Italic). DOCX and EPUB retain the Georgia house style. Noto Serif is not Georgia. The PDF proof is text-only, has no images/tables/footnotes/bleed or full print preflight, and is not a production-ready interior.

## Can Writheon export a paperback full-wrap PDF?
Yes, it can create a 300-PPI formula-based full-wrap PDF draft for Amazon KDP and Lulu paperback editions. It includes back, spine and front panels and reserves a blank barcode area. It does not import the printer's exact template, add a barcode, validate all safe areas or colour requirements, or certify acceptance. Hardcover, IngramSpark and other printers are not supported by this calculator. Always compare the draft with the latest official template and publisher previewer.

## Is the exported PNG ready for KDP paperback or hardcover printing?
No. The PNG is the front-cover image only. The separate paperback full-wrap PDF is a planning/production draft, not a certified print-ready file. Writheon blocks imported artwork below 300 PPI at the selected trim size, but that check alone does not guarantee print quality or publisher acceptance.

## Why does the completion gate not approve a project after a baseline pass?
Because the current QAC baseline is not the full platform-specific publishing validator. The release intentionally does not treat a structural baseline as final publishing clearance.

## Does Continue save and move to the next stage?
The new System & Progress workflow checks the available stage conditions, saves the project, records an event and navigates to the next stage. Some qualitative stages require an explicit user confirmation. Full integration of every legacy department is still in progress.

## Are my previous projects preserved?
The upgrade retains the existing `writheon_foundation_v01` browser storage key and adds fields to the shared project record. Export a JSON backup before upgrading. Projects remain local to the browser/device unless a separate sync system is implemented.

## What should I do before using this release?
Keep the full release folder together and host it on HTTPS; do not open `index.html` directly from the phone's file manager. Export a project backup and read `USER_GUIDE.md`, `ARCHITECTURE_1.5.0.md` and `FEATURE_STATUS_1.5.0.txt`.

## How do I create a Character Bible?
Open **Character & Narrative**. Add a profile for each major character and fill the psychological, behavioural, relational and backstory fields. Save the narrative POV, narrator, tense, scene assignments and knowledge scope. Fiction workflow progression requires at least one saved character profile and narrative plan in this foundation build.

## Does Writheon automatically verify character consistency?
Not yet. The saved Character Bible and narrative controls are supplied to the manuscript-writing prompt, but full independent scene-by-scene character psychology and continuity validation remains a required future QAC capability.


## Does Writheon now create a KDP paperback interior PDF?

It can create a **limited KDP layout proof**, not a production-ready interior. The first profile supports 5 × 8 in or 6 × 9 in trim, black ink, white or cream paper, left-to-right reading and no interior bleed. It calculates the inside gutter from the computed page count and pads the final page count to even. It embeds licensed Noto Serif fonts and rejects unsupported glyphs. It does not handle images, tables, footnotes, bleed, PDF/X, CMYK or full preflight. It must not be submitted as a printer-ready file. Verify the current [KDP paperback guidelines](https://kdp.amazon.com/en_US/help/topic/G201857950) and inspect in KDP Previewer.


## Can Writheon dictate chapters using Groq?

Yes. Writing Studio now has a **Start Groq voice dictation** control. Allow microphone access, record up to 60 seconds, then stop. Writheon sends the recording through your configured Groq connection using Whisper `whisper-large-v3-turbo`, inserts the returned transcript into the open chapter and saves it. Review the transcript before using it. This requires HTTPS, an internet connection and a configured Groq gateway or direct Groq connection. Groq account limits and charges may apply. The device-dictation fallback remains available; the User Guide's dictation still uses browser speech recognition.

In private Worker mode, the Groq provider key remains in the Worker secret store. The personal gateway token is still visible to the owner of the browser and is not multi-user authentication. Do not expose this personal Worker as a public service.


## Does importing a cover image save it automatically?

Yes. After a selected image loads and decodes successfully, Writheon saves its image data to the active project without requiring the separate **Save editable design** action. If the image cannot be read or decoded, or browser storage cannot confirm the save, Writheon reports the problem. The mobile Chromium regression verifies the stored image data is present before manual composition save and survives a reload. This automated test is not physical-device acceptance.
