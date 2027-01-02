# Publisher Print Specification Reference

**Research date:** 31 December 2026  
**Status:** Engineering reference only. This document is not a publisher approval, template, or automated preflight result. Publisher requirements can change; retrieve the current title-specific template and re-check the live help pages before each production export.

## Governing rule

Finalize and paginate the complete interior before calculating a cover. The final page count must include all front matter, body matter, back matter, and intentional blank pages. Each publisher's cover template is generated from a different combination of trim size, binding, paper/ink choice, and final page count. A generic spine formula must never be treated as interchangeable across publishers.

The common deliverable is a separate interior PDF and a single-page full-cover PDF containing back cover, spine, and front cover. The precise orientation, wrap, bleed, hinge, barcode, and safety geometry must come from the selected publisher's current template.

## KDP paperback

- **File:** one PDF containing back, spine, and front as a single spread.
- **Bleed:** add 0.125 in to top, bottom, and the outside edges. Use the KDP cover calculator/template for exact overall dimensions.
- **Spine width formula:** use the final interior page count and the selected paper/ink:
  - Black-and-white, white paper: pages × 0.002252 in.
  - Black-and-white, cream paper: pages × 0.0025 in.
  - Premium color: pages × 0.002347 in.
  - Standard color: pages × 0.002252 in.
- **Spine text:** KDP's cover-file guidance requires at least 79 pages before spine text is permitted; Cover Creator/Studio may use an 80-page minimum. Keep spine text at least 0.0625 in from either spine edge.
- **Text safety:** front/back text should remain at least 0.125 in inside trim. Do not place front/back text across the spine.
- **Production:** 300 DPI minimum; embed fonts; flatten transparencies; remove crop marks, color bars, template labels, and file security. KDP can place the barcode if the author does not supply one.

Official references:
- [Create a Paperback Cover](https://kdp.amazon.com/en_US/help/topic/G201953020)
- [Prepare Your Cover and download the template](https://kdp.amazon.com/en_US/help/topic/G202187850)

## KDP hardcover

- **Binding:** KDP hardcover is case laminate; it is not a dust-jacket format.
- **File:** one PDF containing back, spine, and front as a single spread.
- **Template:** use KDP's hardcover cover calculator/template for the exact trim, page count, and print selections. Do not reuse paperback spine math or a paperback template.
- **Wrap and hinge:** artwork extends 0.51 in beyond the front-cover edge for the case wrap. Keep text and essential imagery at least 0.635 in from the book edge. Keep text and barcode out of the 0.4 in hinge area beside the spine.
- **Barcode:** if supplied, KDP specifies 300 DPI and 2 in × 1.2 in; otherwise KDP can place its barcode. Keep the required hinge and edge clearance.
- **Production:** 300 DPI minimum; embed fonts; flatten transparencies; remove crop marks, color bars, template text, and file security.

Official references:
- [Create a Hardcover Cover](https://kdp.amazon.com/en_US/help/topic/GDTKFJPNQCBTMRV6)
- [Format Your Hardcover](https://kdp.amazon.com/en_US/help/topic/GKYZRXFBZH2LDXAK)

### Lulu paperback spine estimate

Lulu's general paperback calculator publishes the estimate `(page count ÷ 444) + 0.06 in`. This is a planning formula only; the custom template generated for the actual project remains authoritative for the final cover dimensions and channel-specific layout.

## IngramSpark

- **Files:** two separate PDFs: one complete interior and one complete cover. The cover PDF combines back, spine, and front.
- **Template:** use the current IngramSpark Cover Template Generator for the exact book type, trim size, paper, and final page count. The generator also supports barcode/template assets.
- **Bleed/wrap:** 0.125 in on all cover sides for standard covers. Case-laminate hardcover requires a 0.625 in wrap.
- **Safety:** the file-creation guide recommends at least 0.25 in type safety. Spine text safety is 0.0625 in per side for spines at least 0.35 in wide, and 0.03125 in per side for narrower spines. The guide states no spine text for perfect-bound books below 48 pages.
- **Barcode:** mandatory; reserve a clear 1.75 in × 1 in area unless the current template specifies otherwise.
- **Production:** 300 PPI images, CMYK cover colour, 175 LPI printed line screen, embedded fonts, and a publisher-compliant PDF/X workflow. Interior and cover must remain separate files.

Official references:
- [IngramSpark File Requirements for Print Books](https://www.ingramspark.com/blog/file-requirements-for-print-books)
- [IngramSpark File Creation Guide](https://www.ingramspark.com/hubfs/downloads/file-creation-guide.pdf)
- [IngramSpark Print Book File Guidelines](https://www.ingramspark.com/hubfs/downloads/pdf-checklist.pdf)
- [IngramSpark Cover Template Generator](https://myaccount.ingramspark.com/Portal/Tools/CoverTemplateGenerator)

## Lulu

- **File:** one single-page integrated-spread PDF containing back, spine, and front. Lulu's upload guidance says the back cover comes first in the file.
- **Template:** obtain the custom Lulu template for the actual project after the interior, binding, paper, trim, and page count are fixed. The template contains the exact spine, trim, bleed, safety and barcode geometry.
- **Bleed and safety:** include 0.125 in bleed. Keep essential content within a 0.5 in safety margin for standard covers; Lulu's hardcover casewrap guidance uses a larger 0.75 in safety margin.
- **Images and fonts:** images must be 300–600 PPI; embed fonts or convert them to outlines; flatten transparent layers and vector objects; do not include trim/bleed/margin lines or password protection.
- **Distribution-specific rule:** Lulu's retail-distribution guidance says no spine text below 100 pages and requires the correct 13-digit ISBN/EAN barcode. Do not apply this distribution-specific threshold to every Lulu print product without checking the current product template.
- **Separate templates:** Lulu's bookstore and distribution covers can require different spine widths; use the correct template for the sales channel.

Official references:
- [Upload a Custom Book Cover File](https://help.lulu.com/en/support/solutions/articles/64000282777-upload-your-cover-file)
- [Print-ready PDF Requirements](https://help.lulu.com/en/support/solutions/articles/64000255519-print-ready-pdf-requirements)
- [Mandatory Print Book Distribution Requirements](https://help.lulu.com/en/support/solutions/articles/64000255462)
- [Lulu Cover Tool Guide](https://help.lulu.com/en/support/solutions/articles/64000279983-cover-tool-guide)

## Writheon implementation requirements

1. Complete the interior first, then paginate the full book. Count all front/body/back matter and intentional blanks.
2. Store publisher profiles separately: platform, binding, trim, paper/ink, page count, bleed, wrap, hinge, safe areas, spine rules, barcode geometry, resolution, colour space, and PDF requirements.
3. Retrieve or import the actual current template for the selected title. The template's measured dimensions override a generic formula.
4. Keep separate calculation paths for KDP paperback, KDP case-laminate hardcover, IngramSpark, and Lulu. Never reuse a paperback formula for hardcover or transfer one publisher's geometry to another.
   - Current Writheon draft-export safeguard: KDP spine title/author text is included from 80 pages (conservative relative to KDP's 79-page eligibility); Lulu automatic spine text is suppressed below 100 pages because the UI does not yet identify sales channel. This is a conservative draft policy, not a universal publisher rule.
5. Export the full cover as a single-page PDF and the interior as a separate PDF. Validate page dimensions against the template, embedded fonts, image resolution, bleed, safe areas, spine/hinge clearance, barcode reserve, flattening, and absence of template marks/security.
6. Distinguish Writheon's structural preflight from the publisher's own previewer and physical proof. Writheon must not display “publisher approved” or “print ready” until the exact template-based checks and external proof review have been completed.

**Current Writheon status:** this reference does not mean production print export is implemented. The existing PDF proof export remains proof-only; publisher-specific cover templates, production PDF generation, independent preflight, and publisher preview/proof acceptance remain release blockers.
