# Writheon embedded-font PDF renderer — implementation decision

Status: approved engineering direction; implementation not yet complete.
Date: 2026-12-31
Target branch: `writheon-complete-build`

## Decision

Replace the hand-written PDF object serializer in `writheon-print-pdf-1.0.0.js` with a browser-local PDF renderer built around:

- `pdf-lib` for PDF document creation, page drawing, metadata and embedded font streams.
- `@pdf-lib/fontkit` registered with pdf-lib for custom font embedding and font-aware text measurement.
- A pinned, reproducible build/package step that emits local browser assets. The deployed PWA must not load either library from a CDN at runtime.
- A locally packaged, openly licensed serif font. Noto Serif is the initial candidate; its exact static/variable font file, glyph coverage, embedding behavior and licence notice must be validated before adoption. Do not embed proprietary Georgia files without confirmed embedding rights.

The dependency versions and source revisions must be pinned in the implementation commit and recorded in the release evidence. Do not use floating latest versions.

## Why the existing writer must be replaced

The current writer manually serializes PDF objects and uses an ASCII-only text encoder. Its line layout approximates each character as 0.52 em. Adding a font file or embedding a font without replacing this measurement path would leave line wrapping and pagination inaccurate. The replacement must use the selected font's actual metrics for every supported style.

## Required rendering contract

1. Keep the current semantic manuscript normalization as the source of headings, paragraphs, lists, quotations and inline emphasis.
2. Resolve and validate the selected font family/style before layout. A missing font, unsupported glyph or missing bold/italic face must produce a clear blocker, not silent substitution.
3. Measure text using the same embedded font face used to draw it. Use fontkit shaping/positioning where supported; document any script or shaping limitations.
4. Wrap paragraphs using measured advances, not character counts. Keep the existing widow/orphan and heading keep-with-next regressions.
5. Emit Unicode text with a valid ToUnicode mapping and embedded font programs. Verify extraction with Poppler and inspect embedded font resources with independent tools.
6. Preserve exact trim dimensions, page count, gutter recalculation, reading direction, page parity, metadata and proof-only status.
7. Keep `create()` or its replacement API explicit about asynchronous font loading and PDF serialization. Update every UI caller and test; no unhandled promises.
8. Bundle the libraries and font inside the generated PWA package and add all runtime assets to the service-worker app shell. No remote runtime dependency is permitted.
9. Record renderer/dependency/font versions, font licence, font SHA-256, profile version and PDF SHA-256 in the evidence report.

## Required acceptance tests

- Accented Latin text (for example: café, naïve, résumé), typographic apostrophes/quotes, em dash, en dash, and common symbols.
- A representative multilingual sample for every script the UI claims to support. Unsupported scripts must be identified before export.
- Correct measured width and wrapping for proportional text, punctuation, bold and italic runs.
- Font embedding confirmed by `pdffonts` (embedded = yes) and valid Unicode text extraction via `pdftotext`.
- PDF structural validation with `qpdf --check`; page count and physical page dimensions checked with `pdfinfo`.
- Missing-glyph tests must fail clearly rather than render tofu or silently drop characters.
- Deterministic repeat export for an unchanged manuscript, profile, font and renderer build.
- Browser smoke test for export in the generated package, followed by offline export after the app shell and font have been cached.
- Existing KDP gutter thresholds, even-page padding, page parity, widow/orphan and heading keep-with-next tests remain green.

## Release boundary

The new renderer remains a proof generator until all applicable production requirements pass. Embedded fonts and Unicode support alone do not make a PDF printer-ready. Images, tables, footnotes, bleed, colour management, PDF/X, full preflight, visual page review and publisher preview remain separate gates.

Do not merge the completion branch, publish GitHub Pages, or issue a final PWA handoff as a result of this implementation decision. Those require the existing release approval process.
