

### Latest release-gate audit — 31 December 2026 (run 52984265247)

- Exact tested source head: `cc237c2d5f0d50cc3221327090caef2cec6d421844c74ffc688617959f1b3721`.
- Push workflow run `52984265247` completed successfully: full test job passed and isolated GitHub Pages preview deployment passed. Superseded push run `52984259176` was cancelled and is not counted as a failed test result.
- Passed checks include unit/architecture/export/gateway tests, Cloudflare Worker and Durable Object bundle validation, local SQLite Durable Object lifecycle, official EPUBCheck 5.4.0, independent PDF proof inspection, mobile Chromium smoke tests, clean PWA package build and artifact upload.
- Downloaded artifact `18338032213`: 203,264 bytes; SHA-256 `9b78159983feb9cdb172343f79026b13e1e7cb79d11bf3f08c284451ad6f62f2`; 22 files.
- Direct inspection confirms the manifest still has an empty `icons` array, no logo/icon/brand/emblem asset is present, and the Android install guide explicitly says this package is not ready for home-screen installation. Installation remains deliberately disabled.
- This is a successful preview/test package, not an install-ready release. Physical Samsung Android acceptance, live Worker/Groq validation, Canva integration traceability and end-to-end acceptance, production print interiors/full-wrap covers, complete semantic/specialist WQAC and publisher acceptance remain open. PR #3 remains open/draft/unmerged; `main` remains untouched. Production readiness: NOT APPROVED.


### Follow-up verification — 31 December 2026

- Current development head: `4cb7ff23021c0516d18cdaa7f58258926778422ce119b03f5fd70decd59e8346`.
- Pull-request CI run [52990738785](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52990738785) passed all 21 job steps on this exact head. It covered the unit/architecture/export/gateway suite, local Durable Object lifecycle, EPUBCheck 5.4.0, independent PDF inspection, mobile Chromium smoke tests, PWA package creation and artifact upload. Preview deployment was skipped for the pull-request event.
- The PWA packaging test currently verifies the intentional preview state: empty manifest icon list, installation disabled, and Android install guide warning. A green run is not evidence of an install-ready PWA.
- Exact approved logo PNG: recovered and checksum-verified locally, but still not committed to the repository. No unapproved SVG substitute has been used. Icon integration and the installation gate remain open.
- Canva: USER_GUIDE.md records Karl's owner confirmation that this existing connection must be preserved. The reviewed application entry files did not expose a traceable Canva-specific endpoint/SDK/OAuth path; end-to-end verification remains outstanding. Do not remove or replace the claimed Canva integration with the manual cover editor.
- PR #3 remains draft/open/unmerged; production `main` remains unchanged at `9ce5f7984acc449d9802aba8d9446a11c12eb8cc42cb95bde6f7501abf6f418b`. Production readiness remains NOT APPROVED.


### Latest regression-gate verification — 31 December 2026

- Tested development head: `aba691cb5737393d5ad399aa02ee3cb7e01ad76f5ff45d3720b784e4a5cab050`.
- Pull-request CI run [52994763052](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52994763052) passed all 21 test-job steps, including a new regression check for Prompt-to-Publishing: without a configured AI provider, the plan button must re-enable, show a clear setup message and preserve the prompt. Mobile Chromium smoke tests and clean PWA packaging passed; preview deployment was skipped for the PR event.
- Artifact [18342382391](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52994763052): 203,264 bytes, 22 files, SHA-256 `ae885e0584c6144d718ee5ef50baff87b95fde39292d326c05593dd56299e383`. Archive inspection confirms no logo/emblem file, an empty manifest icon list and a disabled install gate. It is not the final installable PWA.
- The exact approved logo is still not committed to the repository. Canva preservation and end-to-end traceability remain open. PR #3 remains draft/open/unmerged; production `main` remains unchanged at `9ce5f7984acc449d9802aba8d9446a11c12eb8cc42cb95bde6f7501abf6f418b`.


### Superseding logo and PWA verification — 31 December 2026

The approved logo transfer is complete and this record supersedes earlier same-day notes that said the logo was not yet committed.

- Exact original artwork is committed at `assets/writheon-logo-master.png`: 500×500 RGBA, 51,140 bytes, SHA-256 `89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c`. The source bytes are unchanged.
- Proportional 192px, 512px and maskable 512px icons are committed under `icons/`. The maskable variant preserves the complete design with black padding and no crop.
- Header, favicon, Apple touch icon, manifest and service-worker cache now reference the approved artwork or its proportional derivatives. Cache version is `writheon-shell-1.6.64`; `FINAL_HOME_ICON_APPROVED=true`.
- The package script now copies the master and all icons and refuses to build if the master SHA-256 is not exact or the manifest is missing any icon. Tests verify original dimensions/hash, icon signatures/dimensions, manifest entries, package inclusion and offline cache references.
- Android installation instructions now describe Chrome's Install app/Add to Home screen path. This is an installable PWA preview, not production approval; physical Samsung-device acceptance is still required.
- CI run [52996063284](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52996063284) passed all 21 test-job steps on code/test head `fdd1a624fbf79f24dd3c7ad19a5d05c4eb4ad14e976149b45ba84daafa963549`. The PR preview deployment job was skipped.
- Inspected artifact [18342716417](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52996063284): 26 files, 391,236 bytes, SHA-256 `d6c15e52be78ca229a6d352634a6c20687d8ec7c2fa99b01bc51dfdd85826708`. The archive contains the exact master PNG and all icon assets; package checks passed.
- Temporary logo-transfer workflow removed. PR #3 remains draft/open/unmerged; production `main` remains unchanged at `9ce5f7984acc449d9802aba8d9446a11c12eb8cc42cb95bde6f7501abf6f418b`.
- Remaining gates: physical Android acceptance; live AI-provider deployment/testing; Canva end-to-end traceability; production print interior and publisher-specific cover/preflight work; publisher acceptance.


### Latest follow-up — 31 December 2026 (tested head 129393d0)

- Development head: `129393d06fcb300525588367164aa614395a20519e28e4b775b08f8f82c2b05b`.
- Push run [52998650238](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52998650238) and PR run [52998657190](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52998657190) passed all 21 test-job steps. The Pages job was skipped.
- Artifact [18342319593](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52998650238) is 26 files, 392,072 bytes, SHA-256 `a6fcd5697bb704269df5aeeed9ae79495fae3426752715ca8d7a8e46a8ebfa72`. It was downloaded and inspected; master artwork checksum and icon manifest are intact.
- Install control now has a click handler, handles prompt acceptance, cancellation and errors, and is covered by a simulated browser install-event test. Physical device acceptance remains outstanding.
- Prompt-to-Publishing now handles string/text-block response content and surfaces actionable finish-reason diagnostics without exposing reasoning. The valid Groq-hosted model ID is `openai/gpt-oss-120b`; the prefix does not mean direct OpenAI API routing. Direct OpenAI API support is not implemented in the current code.
- Correction to Pages deployment record: run [52996455410](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52996455410) published the development build to the normal public Pages URL, not an isolated preview URL. The currently published site is still the earlier `4554116d` build and lacks the latest install-button and AI-diagnostic fixes. The latest artifact is not deployed. `main` remains unchanged.
- The Pages workflow now requires a manual `workflow_dispatch` and the explicit `confirm_public_pages_publish=true` input; push runs skip publishing. Do not deploy further without Karl's approval.
- PR #3 remains draft/open/unmerged; `main` remains at `9ce5f7984acc449d9802aba8d9446a11c12eb8cc42cb95bde6f7501abf6f418b`.
- Remaining blockers: Canva traceability and acceptance, live Groq/Worker validation, physical Android acceptance, production print and publisher-specific covers/preflight, expanded specialist review, and publisher acceptance.


### Publisher print research reference — 31 December 2026

Added `PUBLISHER_PRINT_SPEC_REFERENCE.md` as an official-source engineering reference for KDP paperback/hardcover, IngramSpark, and Lulu. It records the platform-specific differences and requires exact current templates after the complete interior is paginated. This does not upgrade the existing proof-only PDF export or certify publisher readiness. Production print export, template-based cover generation/preflight and proof acceptance remain open.


### Paperback spine-text guardrails — 31 December 2026

- Added publisher-specific guidance to the paperback calculator. KDP spine text is flagged as unavailable below 79 pages; at 79+ pages, the UI reminds authors of the 0.0625 in edge clearance and current-template requirement. Lulu retail distribution warns against spine text below 100 pages without applying that channel rule to all Lulu products.
- Final page count input continues to require all front/body/back matter. Unit tests cover the KDP 78/79 boundary and Lulu distribution warning.
- Push run [52999873617](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52999873617) and PR run [52999880612](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52999880612) passed all 21 test-job steps.
- Artifact [18342839347](https://github.com/cwang2431-ux/Writheon-app/actions/runs/52999873617) was downloaded and inspected: 26 files, 392,702 bytes, SHA-256 `7ece1639fa1896df063c34363cc911d4b51bf9850460ed37d38fce4e9ce0bf27`. Original logo checksum and manifest icons remain intact.
- The planner remains a paperback estimate, not a production cover export or publisher approval. Exact templates and external preview/proof are still required.


### Full-wrap spine-text export gate — 31 December 2026

- The paperback full-wrap PDF draft now uses the saved publisher-specific `spineTextDraftAllowed` flag. KDP title/author spine text is included only from 80 pages (conservative; KDP eligibility begins at 79). Lulu automatic spine text is suppressed below 100 pages because the app does not identify the sales channel; the actual product template is authoritative.
- Old project calculations without this saved flag omit automatic spine text until recalculated.
- Push run [53000909783](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53000909783) and PR run [53000916121](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53000916121) passed all 21 test-job steps.
- Artifact [18345600128](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53000909783) was downloaded and inspected: 26 files, 392,842 bytes, SHA-256 `784ef4126f3d91917d27610812d598f17c66c1e14c837e879fa60a5ef685187d`. Original logo and all three PWA icons remain intact.
- The export remains an uncertified paperback draft. Exact templates, barcode, colour, PDF preflight and publisher proof acceptance remain required.


### Full-wrap spine decision audit — 31 December 2026

- The full-wrap draft returns `spineTextIncluded`; the export audit record, project event log, notification and status text expose whether automatic spine text was included or suppressed by the publisher-specific policy.
- Push run [53001776587](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53001776587) and PR run [53001781362](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53001781362) passed all 21 test-job steps.
- Artifact [18344567489](https://github.com/cwang2431-ux/Writheon-app/actions/runs/53001776587) was downloaded and inspected: 26 files, 392,930 bytes, SHA-256 `905ba9147112bd8de2788e04c5cbf3a39152825761944d1aa47646ebea079322`. Original logo and all PWA icons remain intact.
- This audit does not certify the cover or replace the publisher's exact template and preview/proof.
