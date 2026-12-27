# Writheon Historical Version Audit — 2026-12-27

## Scope and evidence
This is a read-only comparison of the original Writheon 1.0.0 HTML source retained in the Library, the 1.4.0 README/feature-status/third-party-setup records in the repository, the active 1.5.0 branch and the separate 1.6.0 completion candidate. No historical source files for 1.1.0–1.3.1 were located in the available Library search; that is a retrieval limitation, not proof that no such files exist.

## Version comparison

| Version line | Verified contents | Important limits / status |
|---|---|---|
| 1.0.0 original | Original single-file PWA source with Project Home, Book Director, Writing Studio, full manuscript editor, book sections, research/source register, Voice Studio, book/interior design, Cover Studio, quality checks, Export & Publish and Settings/AI. Project types included fiction, memoir, workbooks, math/science/accounting/education and other specialist books. | Early foundation; not evidence of publisher-ready exports, full independent QAC or durable cloud execution. |
| 1.4.0 records | Shared Project Core migration, WQAC structural baseline, secure Groq Worker gateway starter, local workflow tracker, character/narrative plans, front/back matter, cover/design/source records and offline guide. Ten Node tests passed in the 1.4 report. | Explicitly not implemented/certified: full semantic/factual/originality/legal/math/science/accessibility/print QAC; complete automated/manual/hybrid department handoffs; full Prompt-to-Publishing; layered cover editor/full wrap; production DOCX/EPUB/PDF; email attachments; publisher submission; cloud storage/sync/background jobs/push notifications. |
| 1.5.0 active branch | Offline-first PWA shell, local project persistence and backups, Character Bible/narrative controls, manual cover PNG canvas, publishing profile, structural QAC/Sheriff baseline, Groq gateway starter, revision-linked workflow evidence, content-bound attestations, corrected audit logging, functional home backup restore, validated local storage recovery, guarded database writes, validated backup imports, clean PWA package and Vercel preview config. Latest verified run 1470: 54 tests passed, 0 failed. | Active development branch by prior instruction. Still no physical Android acceptance, live provider deployment, full semantic QAC, complete standards catalogue, production interior/cover exports, full Design Studio, cloud sync or publisher acceptance. |
| 1.6.0 completion candidate | Separate `writheon-complete-build` branch. Latest inspected run 52144783478: 146 main-suite tests + 1 Durable Object lifecycle + 4 browser tests (151 total); official EPUBCheck 5.4.0 and independent qpdf/Poppler PDF proof checks passed. Includes DOCX/EPUB manuscript interchange, text-only PDF proof, local storage recovery, Durable Object task queue, Web Push receiver and clean PWA packaging. | Separate branch, not merged or selected as active. It still contains two hardcoded author defaults and duplicate AutoPilot progress calls. Its global workflow stage completion is not bound to content fingerprints in `writheon-core`, although individual WQAC/book-section/cover/interior/pagination reports have their own fingerprints. DOCX/EPUB are not publisher-certified; PDF proof is text-only and not print-ready. |

## Confirmed capability preservation points
The 1.0.0 source established the core product shape: a single writing/publishing workspace rather than only an AI text generator. Preserve the following in future changes:
- Project types and specialist modes (fiction, memoir, educational, mathematics, science, accounting, exam preparation and reference/workbook projects).
- Book Director and project brief fields: title, author, subject/specialism, level, purpose, audience, prior knowledge, writing persona, tone, techniques, chapter count, word target and language.
- Chapter-by-chapter writing, full-manuscript editing, revision, selected-text editing and project history.
- Front matter, back matter, user-provided personal facts and source register.
- Device voice selection, book narration and dictation; keep user-guide voice settings independent from book narration.
- Interior/cover design, platform/product selection, local printer specifications and output readiness.
- QAC and Sheriff as independent release controls; never present a structural checklist as full semantic/factual/legal/originality/specialist review.
- Local backup/recovery, offline manual workflows and honest data-loss/sync limits.
- Clear progress, status, error and completion guidance for beginners.

## Cross-version gaps that remain
1. Full department registry and end-to-end Prompt-to-Publishing handoffs remain incomplete on the active 1.5.0 branch.
2. Research traceability and claim/source verification are not complete.
3. Specialist mathematics, science and accounting validation are not independent enough for certification.
4. Full semantic/factual/originality/plagiarism/legal/accessibility QAC remains absent.
5. Current publisher rules do not cover every product/territory/trim/paper/ink/binding option and require official-source freshness checks.
6. Production DOCX/EPUB/interior PDF/full-wrap PDF, spine calculation, font embedding, image DPI, print preflight and publisher acceptance remain incomplete on the active branch.
7. Full layered Design Studio and AI artwork workflow remain incomplete.
8. Live Groq gateway deployment, OpenAI provider, user authentication, quotas, durable cloud tasks and cross-device sync remain incomplete.
9. Email attachment delivery and publisher submission are not implemented.
10. Physical Android installation, offline, backup restore and update acceptance remain outstanding.

## Separate 1.6 branch deployment warning
The 1.6 candidate's workflow job titled “Publish isolated Writheon preview website” calls `actions/deploy-pages@v4` with `preview:false` and resolves to `https://cwang2431-ux.github.io/Writheon-app/`. This is the root GitHub Pages URL, not an isolated preview. Do not rerun that job or treat its label as proof of isolation; it could replace the existing production site. The 1.6 branch's Vercel instructions describe the safer preview path, but the Vercel connector is not connected.

## Active branch decision
Continue on `writheon-1.5.0-upload`, as previously designated. Treat `writheon-complete-build` as a read-only reference until Karl explicitly authorizes switching or porting selected modules. Do not merge PR #3, merge either branch into `main`, create another branch, or deploy to the GitHub Pages root without explicit approval.

## Next actions
1. Finish validating the documentation-updated 1.5.0 branch head with the 42-test CI suite.
2. Connect Vercel and create a separate preview while keeping `main` as the Production Branch.
3. Run physical Android acceptance on the preview.
4. Continue the blueprint gap audit and port only selected 1.6 capabilities after source review and regression tests.


**1.6 documentation-count discrepancy:** the inspected `writheon-complete-build` README reports 117 tests and its release report reports 92, while the latest inspected GitHub Actions run logs show 151 tests (146 main suite + 1 Durable Object lifecycle + 4 browser). Reconcile those records before treating that branch as a release candidate.
