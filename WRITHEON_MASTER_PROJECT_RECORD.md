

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
