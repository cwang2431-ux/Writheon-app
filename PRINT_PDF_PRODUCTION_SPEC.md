# Writheon Print PDF Production Specification

Status: engineering specification with a limited KDP paperback no-bleed layout-profile implementation; production implementation and acceptance remain outstanding.
Prepared: 2026-12-27
Scope: print interior PDF first; paperback/hardcover full-wrap cover is a separate production pipeline.

## 1. Non-negotiable output rules

A file download is not evidence of print readiness. The PDF pipeline must calculate actual pagination from the final saved manuscript and selected production profile, generate a deterministic page-based PDF, inspect the resulting PDF, and block release when any required check fails.

Keep the existing DOCX and reflowable EPUB exports. Do not replace them with the print PDF path.

## 2. Versioned production profile

The profile must be explicit and stored with the project:
- Destination/platform and product: e.g. KDP paperback, KDP hardcover, IngramSpark, or a named local printer.
- Trim width and height, units, reading direction, binding, paper, ink/colour, bleed mode and image policy.
- Page-count-dependent gutter and other margin rules.
- Body font, heading fonts, sizes, line spacing, paragraph spacing, first-line indents, hyphenation policy, chapter-opening treatment, running headers/footers and page-number rules.
- Front matter, body matter and back matter ordering; recto/verso starts and intentionally blank pages.
- Source version, effective date, retrieval date and URL for every external production rule.
- Profile freshness state. An old or unverified rule must be flagged and cannot silently become a production pass.

No single global print preset may be labelled compliant for every publisher or product.

## 3. KDP paperback baseline (source-linked; recheck before each release)

Official source: https://kdp.amazon.com/en_US/help/topic/G201857950

The following are implementation inputs, not a substitute for the current KDP upload previewer:
- Interior submission is single-page output, not 2-up or reader spreads.
- No-bleed PDF page dimensions equal the selected trim dimensions.
- For full-bleed interior output, extend artwork 0.125 in beyond trim at the top, bottom and outer edge. For a 6 × 9 in trim example, the PDF page is 6.125 × 9.25 in.
- Minimum inside/gutter margin depends on final page count: 0.375 in for 24–150 pages; 0.5 in for 151–300; 0.625 in for 301–500; 0.75 in for 501–700; 0.875 in for 701–828.
- Minimum outside margin: 0.25 in without bleed; 0.375 in with bleed.
- Minimum interior font size: 7 pt.
- Fonts and images must be embedded; images must be at least 300 DPI. The source also gives a 650 MB maximum file size and recommends flattening transparency/layers.
- Page numbers must be sequential and follow the selected reading direction's left/right parity.
- Submitted files must not contain printer marks, comments, annotations, placeholder text, invisible objects or encryption/locking.

These rules must be stored as structured, versioned data with tests; do not hardcode them as unlabelled constants in the renderer.

## 4. Interior rendering architecture

Recommended separation of concerns:
1. **Manuscript normalizer** — converts the saved project into a semantic document tree. Preserve headings, paragraphs, lists, quotes, tables, images, captions, footnotes/endnotes, references, section roles and explicit page-break intent. Never flatten rich manuscript content into one plain-text string.
2. **Production profile resolver** — selects a supported, current platform/product profile. Reject missing or ambiguous trim, bleed, binding, paper or language choices.
3. **Layout engine** — paginates the semantic tree using exact physical dimensions and page-count-aware margins. It must handle widow/orphan control, keep-with-next, heading spacing, chapter starts, recto starts, blank pages, image sizing, table splitting, footnotes and page-number parity.
4. **PDF writer** — emits one physical page per PDF page, vector text where possible, embedded licensed fonts, embedded image assets, explicit page boxes and metadata. Never use screenshot/rasterized full pages as the default text-book output.
5. **Preflight validator** — reopens the completed PDF and checks page count, page boxes, orientation consistency, font embedding, image effective resolution, page-content bounds, missing glyphs, empty/unintended pages, sequence/parity, file size and forbidden marks/annotations/encryption.
6. **Visual proof renderer** — rasterizes every PDF page for thumbnail/contact-sheet review and allows page-by-page inspection at readable resolution. This is a visual QA aid, not a substitute for structural preflight.
7. **Evidence report** — records the exact source revision, profile version, renderer version, PDF hash, page count, checks, warnings, blocking findings and explicit user-approved exceptions.

The renderer must be deterministic for a fixed manuscript revision, profile, fonts and assets. Re-running without source changes must not unexpectedly change pagination.



## 4A. Implemented engineering slice — KDP paperback no-bleed layout profile

Implementation status (2026-12-31): `writheon-print-pdf-2.0.0.js` now supersedes the legacy ASCII/Helvetica writer in the browser. It uses locally packaged `pdf-lib` 1.17.1 and `@pdf-lib/fontkit` 1.1.1, embeds four statically-instanced Noto Serif faces (Regular, Bold, Italic and Bold Italic) under the SIL Open Font License 1.1, and measures line wrapping with the same font faces used for drawing. The reproducible asset build pins Google Fonts source commit `d50d12f162efc7bde4ce60f64b03949c56c9f317` and FontTools 4.69.1. The PWA package and service worker include the libraries and font files for offline export. The publishing screen retains white-paper and cream-paper KDP proof actions.

Supported subset:
- KDP paperback; black ink; white or cream paper.
- 5 × 8 in and 6 × 9 in trim only.
- No interior bleed; left-to-right only.
- Page-count-dependent gutter thresholds from the current official KDP paperback submission guidance: 0.375 in (24–150), 0.5 in (151–300), 0.625 in (301–500), 0.75 in (501–700), and 0.875 in (701–828).
- Outside margin set to 0.25 in; top/bottom margin set to 0.7 in. The PDF page box remains the selected trim size because this profile is no-bleed.
- Layout is recalculated against the computed page count. The final page count is padded to even; if the page-count/gutter calculation does not converge, the renderer uses the largest supported 0.875 in gutter and revalidates the resulting page count.
- Profile metadata records version, source URL, verification date, paper, ink, trim, page count, gutter and margin inputs.

Official source: https://kdp.amazon.com/en_US/help/topic/G201857950 (accessed 2026-12-31). The source states the gutter thresholds, 0.25 in outside margin for no-bleed interiors, minimum 24 pages, 7 pt minimum font size, embedded fonts, and 300 DPI minimum image resolution. Current implementation now embeds licensed Noto Serif faces and has passed independent font-resource and Unicode text-extraction checks. It remains deliberately limited to text-only no-bleed proofs. It does not place images, support bleed, tables or footnotes, run full production preflight, or prove acceptance in KDP Previewer. It must remain labelled proof-only.

Current implementation limitation: the v2 proof embeds four licensed Noto Serif faces and supports the glyphs present in those faces, including the tested accented Latin, Greek and Cyrillic characters. It explicitly rejects unsupported glyphs rather than dropping or substituting them. Noto Serif is not Georgia: DOCX/EPUB and the editor's Georgia house style are unchanged, while this print proof uses the openly licensed Noto Serif family so it can embed its font program lawfully. This is not universal Unicode coverage or proof of complex-script shaping; unsupported scripts remain blocked.

Regression coverage added:
- Every gutter threshold boundary (24, 150/151, 300/301, 500/501, 700/701, 828).
- Rejection below 24 pages, beyond conservative page limits, unsupported trim, RTL and bleed.
- Profile application after pagination, even-page padding, metadata and persistent proof-only blockers.

## 5. Full-wrap cover is a separate dependent pipeline

The wrap must be calculated only after the interior PDF is finalized and the final page count is known. It requires:
- Correct back-cover, spine and front-cover geometry in one continuous PDF.
- Platform/product-specific bleed and safe-area values.
- Paper/binding-specific spine-width formula or, preferably, the publisher's current official cover template.
- Spine text eligibility and safe clearance rules.
- Barcode placement/quiet zone and ISBN ownership/format checks.
- Embedded fonts and artwork; effective image resolution and colour checks.
- Final geometry compared against the actual current publisher template before export.

For KDP paperback, the current help page specifies 0.125 in cover bleed, a 0.25 in safe distance for content from the outer cover edge, and paper-dependent spine calculations. These are not transferable to another publisher or binding. The current page also limits spine text to books over 79 pages. Always re-fetch the source and verify the chosen product before calculating.

## 6. Release gates

A print PDF cannot receive a Writheon production-ready status unless all applicable gates pass:
- Current, source-linked destination/product profile exists.
- Actual page count is computed from final layout, not a word-count estimate.
- All page dimensions, page boxes, margins, bleed and orientation are correct.
- All fonts are embedded and licensed for the intended use.
- All images meet effective-resolution and placement requirements.
- No clipped/overflowing content, missing glyphs, unintended blanks, invalid page order or page-number parity errors.
- PDF structural checks and independent preflight complete successfully.
- Every page has been rendered for visual inspection; any unresolved issue blocks release.
- The user has reviewed the final proof and the external publisher previewer/print acceptance has been completed where applicable.

## 7. Test matrix required before implementation is considered complete

- Each supported trim size, with and without bleed.
- Page counts immediately below, at and above every gutter threshold.
- Odd/even page count; LTR profiles, plus explicit rejection tests for RTL until bidirectional ordering and script shaping are implemented.
- Long chapters, short chapters, long headings, widow/orphan edge cases and recto chapter starts.
- Unicode, accented characters, punctuation, symbols and missing-glyph fallback.
- Tables spanning pages, large images, captions, lists, block quotes and footnotes/endnotes.
- Empty/near-empty sections, intentionally blank pages and front/back matter transitions.
- Very long manuscripts, file-size limits and memory/performance on supported devices.
- PDF reopen/parser checks, font embedding, page boxes, bounds, effective DPI, metadata/annotation/security inspection and visual regression.
- Repeated export determinism and stale-evidence invalidation after any manuscript/profile/font/asset change.

## 8. Explicit limitations

This document is a specification, not a production certificate. The current text-only proof defaults to 12.5 pt body size and 16.5 pt line spacing, embeds four licensed Noto Serif faces, and uses measured font advances for wrapping. It is not Georgia and does not yet provide RTL bidirectional ordering or script shaping; RTL requests are rejected. It also does not provide image/table/footnote composition, bleed, PDF/X, CMYK, full independent print preflight, page-by-page visual review or publisher preview acceptance. It remains proof-only. Browser Print / Save as PDF remains a manual fallback only. The current app's rough page estimate must never be used for spine calculation or final margin selection.
