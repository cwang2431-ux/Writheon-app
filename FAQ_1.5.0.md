# Writheon 1.5.0 — Frequently Asked Questions

## Can I use Writheon without internet?
Manual writing, editing, project management, the manual cover canvas, cached standards and local storage work without an AI connection. For service-worker offline use, open the hosted HTTPS app online once so its shell can be cached. AI writing, Prompt-to-Publishing automation, AI artwork, online assets and cloud services need internet. The full offline test matrix has not yet been completed on real devices.

## Does 1.5.0 contain the complete Writheon blueprint?
No. It is an additive architecture foundation. The full layer-based Design Studio, complete publishing standards catalogue, certified print/ebook production, full QAC, independent tamper-resistant Sheriff, complete automated workflow and all live integrations remain unfinished or uncertified. See `FEATURE_STATUS_1.5.0.txt`.

## Does Lulu always require an ISBN?

No. Lulu Bookstore-only ebooks do not require an ISBN, but Lulu Retail Distribution requires an ISBN and accurate copyright-page metadata. Writheon now asks which Lulu channel is intended and applies the ISBN checks accordingly. IngramSpark distribution requires a separate ISBN for each format; eligibility for any platform-provided ISBN depends on the publisher's country and account.

## Does Writheon generate an ISBN?

No. Writheon never invents or assigns an ISBN. The publishing profile stores an ISBN supplied by the author/publisher, and WQAC flags a missing or invalid ISBN for IngramSpark and Lulu profiles. Confirm the ISBN is valid and registered to the correct edition before publishing. A valid supplied ISBN, publisher/imprint and copyright year are included in EPUB OPF metadata; without a valid ISBN, Writheon uses an internal URN only and does not claim a publisher-ready identifier. A valid supplied ISBN, publisher/imprint and copyright year are included in EPUB OPF metadata; without a valid ISBN, Writheon uses an internal URN only and does not claim a publisher-ready identifier.

## Can Writheon export an ebook front-cover JPG?

Yes. Design Studio exports the composed front cover as a 1600 × 2560 pixel JPG, separately from the EPUB interior and PNG preview. This is an image export, not a certified publisher cover package; verify the current destination-specific requirements.

## Which publishing destinations are available?

The prompt workflow distinguishes Amazon KDP, IngramSpark, Lulu and independent/local printers. IngramSpark and Lulu expose ebook, paperback and hardcover output profile selections. The ebook choice records intended distribution; the current EPUB is not a certified platform upload package. The profile matching checks prevent choosing one platform's named format under another destination. They do not establish current platform compliance, and ebook distribution through these profiles is not represented as supported here.

## Does the KDP registry contain every KDP rule?
No. It contains a source-linked starter set for Kindle ebook, paperback and hardcover, plus selected IngramSpark and Lulu print rules. KDP rules vary by product and configuration and can change. Open the official links and verify current rules before submission. The registry must be expanded and tested before Writheon can claim complete KDP compliance.

## Is the current QAC a full publishing approval?
No. It is a deterministic structural baseline. It now also flags invalid non-HTTP(S) source URLs, duplicate source URLs, additional unresolved drafting markers and very short drafts for author review. It still does not verify that sources are real or support claims, nor does it validate factual accuracy, originality, plagiarism, legal compliance, math/science correctness, accessibility, final PDF internals or every publisher-specific rule. A baseline pass is not KDP acceptance.

## What does the Sheriff do in 1.5.0?
The local Sheriff consistency audit compares available QAC evidence and selected workflow claims. It is not tamper-proof against a device owner or browser developer tools, and it is not a separate external audit service.

## Can I design a cover offline?
Yes. The new Manual Design Studio allows image import, orientation and pixel dimensions, image fit, background, title, subtitle, author text, local saving and PNG export. It is a basic front-cover canvas, not the complete layer-based editor.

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
Keep the full release folder together, open `index.html` or host the complete folder on HTTPS, export a project backup, and read `USER_GUIDE_1.5.0.md`, `ARCHITECTURE_1.5.0.md` and `FEATURE_STATUS_1.5.0.txt`.

## How do I create a Character Bible?
Open **Character & Narrative**. Add a profile for each major character and fill the psychological, behavioural, relational and backstory fields. Save the narrative POV, narrator, tense, scene assignments and knowledge scope. Fiction workflow progression requires at least one saved character profile and narrative plan in this foundation build.

## Does Writheon automatically verify character consistency?
Not yet. The saved Character Bible and narrative controls are supplied to the manuscript-writing prompt, but full independent scene-by-scene character psychology and continuity validation remains a required future QAC capability.
