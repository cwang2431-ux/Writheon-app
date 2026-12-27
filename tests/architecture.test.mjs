
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../writheon-core-1.5.0.js',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
const normalizer=fs.readFileSync(new URL('../writheon-manuscript-normalizer-1.0.0.js',import.meta.url),'utf8');
test('visible product version and release status match the 1.6.0 completion candidate',()=>{
 assert.match(html,/Writheon 1\.6\.0 completion candidate/);
 assert.match(html,/document\.title='Writheon 1\.6\.0/);
 assert.doesNotMatch(html,/This is Writheon 1\.5\.0/);
});
test('1.5.0 retains the legacy local project store key and upgrades schema additively',()=>{
 assert.match(html,/const STORE='writheon_foundation_v01'/);
 assert.match(html,/const WRITHEON_SCHEMA_VERSION='1\.5\.0'/);
});
test('System & Progress and manual Design Studio are reachable from navigation',()=>{
 assert.match(html,/data-page="control"/); assert.match(html,/id="page-control"/);
 assert.match(html,/data-page="designStudio"/); assert.match(html,/id="page-designStudio"/);
});
test('offline cache includes the 1.5.0 orchestration module',()=>{
 assert.match(sw,/writheon-shell-\d+\.\d+\.\d+/); assert.match(sw,/\.\/writheon-core-1\.5\.0\.js/); assert.match(sw,/\.\/writheon-export-1\.6\.0\.js/); assert.match(sw,/writheon-manuscript-normalizer-1\.0\.0\.js/); assert.match(html,/writheon-manuscript-normalizer-1\.0\.0\.js/);
});
test('QAC release gates share one rule and do not treat a structural baseline as full platform approval',()=>{
 assert.match(core,/function hasFullPlatformQacApproval\(core\)/);
 assert.match(core,/q\?\.status==='baseline-passed'&&core\?\.quality\?\.fullPlatformValidation===true/);
 assert.equal((core.match(/hasFullPlatformQacApproval\(/g)||[]).length>=4,true,'quality stage, completion gate, and next-department router use the shared rule');
 assert.match(core,/structural baseline/);
});
test('KDP starter registry distinguishes ebook, paperback and hardcover',()=>{
 for(const label of ['Kindle ebook','Paperback','Hardcover']) assert.ok(core.includes(label));
 assert.match(core,/kdp-pb-bleed/); assert.match(core,/kdp-pb-gutter/); assert.match(core,/kdp-hc-wrap/);
});
test('Design Studio exposes editable text layers with positioning, styling, add and delete controls',()=>{
 for(const id of ['w15LayerList','w15LayerText','w15LayerX','w15LayerY','w15LayerSize','w15LayerColor','w15LayerAlign']) assert.ok(html.includes('id="'+id+'"'));
 assert.match(core,/window\.w15AddTextLayer/);
 assert.match(core,/window\.w15DeleteSelectedLayer/);
 assert.match(core,/window\.w15UpdateSelectedLayer/);
 assert.match(core,/type:'text'/);
});

test('saved manuscript changes increment revision and invalidate downstream production stages',()=>{
 const save=html.match(/function saveChapter\(\)\{[\s\S]*?\nfunction addChapter\(/)?.[0]||'';
 assert.match(save,/manuscriptRevision/);
 assert.match(save,/w15MarkDependency\('manuscript'/);
 assert.match(core,/manuscript:\['editing','interior','pagination','cover','quality','export'\]/);
});
test('cross-department event network is persisted with sequenced events and consumer routing',()=>{
 assert.match(core,/departmentNetwork/);
 assert.match(core,/function departmentConsumers\(/);
 assert.match(core,/window\.w15EmitDepartmentEvent/);
 assert.match(core,/window\.w15GetDepartmentEvents/);
});

test('workflow places final cover after complete pagination and interior review',()=>{
 const pagination=core.indexOf("id:'pagination'"); const cover=core.indexOf("id:'cover'");
 assert.ok(pagination>0&&cover>pagination);
});
test('manual cover export is explicitly not represented as a print-wrap PDF',()=>{
 assert.match(core,/not a complete KDP print-wrap PDF/);
});
test('starter registry includes other named print platforms without implying complete coverage',()=>{
 assert.match(core,/IngramSpark/); assert.match(core,/Lulu/);
 assert.match(core,/official-cached-review-required/);
});
test('in-app offline guide documents the new progress, Sheriff and Design Studio features',()=>{
 assert.match(html,/System & Progress from the navigation/);
 assert.match(html,/local Sheriff compares available QAC evidence/);
 assert.match(html,/basic front-cover canvas/);
});
test('fiction workflow has a dedicated manual Character Bible and narrative POV screen',()=>{
 assert.match(html,/id="page-characters"/); assert.match(html,/w15CharPersonality/); assert.match(html,/w15CharBehavioralLimits|w15CharLimits/);
 assert.match(html,/Alternating first person/); assert.match(html,/Third person omniscient/);
 assert.match(core,/character-development/); assert.match(html,/CHARACTER BIBLE \(maintain each character/);
});
test('offline publishing profile can be saved without starting AI generation',()=>{
 assert.match(html,/Save publishing profile \(offline\)/);
 assert.match(core,/savePublishingProfileManual/);
});

test('runAI delegates authorization to aiRequestOptions instead of using an undefined key',()=>{
 const start=html.indexOf('async function runAI()');
 const end=html.indexOf('function queueChapterAutosave',start);
 assert.ok(start>=0&&end>start,'runAI function is present');
 const runAI=html.slice(start,end);
 assert.match(runAI,/headers:\{'Content-Type':'application[^']+'\}/);
 assert.doesNotMatch(runAI,/Bearer['"]?\s*\+\s*key/);
});
test('front-cover PNG request is not recorded as a completed export',()=>{
 assert.match(core,/lastExportAttempt=\{kind:'front-cover-png',status:'download-requested'/);
 assert.doesNotMatch(core,/lastExport=\{kind:'front-cover-png'/);
});

test('final Writheon identity is an integrated W-and-open-book mark, not the temporary emblem',()=>{
 assert.match(html,/writheon-symbol\.svg/);
 assert.match(html,/writheon-app-icon\.svg/);
 assert.doesNotMatch(html,/writheon-temporary-emblem\.svg/);
 assert.match(html,/FINAL_HOME_ICON_APPROVED=true/);
 assert.match(html,/Write · Create · Publish/);
});
test('PWA manifest uses the final scalable app icon and standalone display',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 assert.equal(manifest.display,'standalone');
 assert.ok(manifest.icons.some(icon=>icon.src==='./writheon-app-icon.svg'&&icon.type==='image/svg+xml'));
 assert.ok(manifest.icons.some(icon=>icon.src==='./writheon-icon-192.png'&&icon.sizes==='192x192'&&icon.type==='image/png'));
 assert.ok(manifest.icons.some(icon=>icon.src==='./writheon-icon-512.png'&&icon.sizes==='512x512'&&icon.type==='image/png'));
 assert.ok(manifest.icons.some(icon=>icon.src==='./writheon-icon-maskable.svg'&&icon.purpose==='maskable'));
 assert.match(sw,/writheon-shell-\d+\.\d+\.\d+/);
 assert.match(sw,/\.\/writheon-app-icon\.svg/);
});

test('manual stage confirmation reads workflow stages from the nested project core',()=>{
 assert.match(core,/window\.w15ConfirmStage=function\(id\)\{let pj=p\(\);if\(!pj\)return;ensure\(pj\);let s=pj\.core\.workflow15\.stages\.find/);
});

test('Nonfiction is not misclassified as fiction in outline or front/back matter logic',()=>{
 assert.match(html,/function isFictionProject\(p\)\{return \/\(\^\|\[\^a-z\]\)fiction/);
 assert.match(html,/let fiction=isFictionProject\(p\)/);
 assert.match(html,/fiction=isFictionProject\(p\)/);
 assert.doesNotMatch(html,/fiction=\/fiction\|novel/);
});


test('legacy direct-mode API credentials are preserved when switching to the secure gateway',()=>{
 assert.match(html,/function resolveAIMode\(integrations,ai\)/);
 assert.match(html,/resolveAIMode\(db\.integrations,db\.ai\)/);
 assert.match(html,/Preserve any previously saved direct-mode key for rollback\/provider switching/);
});


test('the System QAC action stamps the same project fingerprint before its save handoff',()=>{assert.match(core,/report\.projectFingerprint=typeof wqacFingerprint==='function'\?wqacFingerprint\(pj\):null/);});

test('ordinary saves preserve the last explicit WQAC report and mark it stale after project changes',()=>{
 assert.ok(html.includes('function wqacFingerprint(p)'));
 const lines=html.split(String.fromCharCode(10));
 const persistLine=lines.find(x=>x.startsWith('function persist()'));
 assert.ok(persistLine);
 assert.ok(!persistLine.includes('lastRun=buildWQACReport'),'saving must not impersonate an explicit quality inspection');
 assert.ok(persistLine.includes('prior.stale=true'));
 const runLine=lines.find(x=>x.startsWith('function runWQAC('));
 assert.ok(runLine.includes('report.projectFingerprint=wqacFingerprint(p)'));
 assert.ok(html.includes('q.stale||!q.projectFingerprint'));
});

test('department event ledger supports independent consumer claims, acknowledgements, failures and retries',()=>{
 for(const fragment of ["window.w15ClaimDepartmentEvent=function(consumer,workerId,eventId)","window.w15ResolveDepartmentEvent=function(eventId,consumer,workerId,outcome,message,details={})","delivery.claimedBy!==String(workerId||'')","window.w15RetryDepartmentEvent=function(eventId,consumer)","deliveries:consumers.map(consumer=>({consumer,status:'queued'","syncDepartmentEventStatus(event)"]) assert.ok(core.includes(fragment), 'missing queue lifecycle fragment: '+fragment);
 assert.ok(core.includes("['completed','blocked','failed'].includes(outcome)"));
});

test('System & Progress exposes an honest department task queue with explicit retry control',()=>{
 assert.match(html,/id="w15QueueSummary"/);
 assert.ok(core.includes("window.w15RetryDepartmentEvent=function(eventId,consumer)"));
 assert.ok(core.includes("Task returned to queue. A department worker must still claim and execute it."));
 assert.ok(core.includes("counts.queued"));
});

test('department queue supports expiring worker leases and ownership-safe heartbeats',()=>{
 assert.ok(core.includes("window.w15HeartbeatDepartmentEvent=function(eventId,consumer,workerId)"));
 assert.ok(core.includes("leaseUntil=new Date(Date.now()+5*60*1000)"));
 assert.ok(core.includes("d.status==='running'&&d.leaseUntil&&Date.parse(d.leaseUntil)<=Date.now()"));
});

test('department handoffs create an independent delivery for every routed consumer',()=>{
 assert.ok(core.includes("deliveries:consumers.map(consumer=>({consumer,status:'queued'"));
 assert.ok(core.includes("syncDepartmentEventStatus(event)"));
 assert.ok(core.includes("event.deliveries?.find(d=>d.consumer===String(consumer||''))"));
});

test('department queue supports expiring worker leases and ownership-safe heartbeats',()=>{
 assert.match(core,/window\.w15HeartbeatDepartmentEvent=function\(eventId,consumer,workerId\)/);
 assert.match(core,/leaseUntil=new Date\(Date\.now\(\)\+5\*60\*1000\)/);
 assert.match(core,/d\.status==='running'&&d\.leaseUntil&&Date\.parse\(d\.leaseUntil\)<=Date\.now\(\)/);
});

test('department handoffs create an independent delivery for every routed consumer',()=>{
 assert.match(core,/deliveries:consumers\.map\(consumer=>\(\{consumer,status:'queued'/);
 assert.match(core,/syncDepartmentEventStatus\(event\)/);
 assert.match(core,/event\.deliveries\?\.find\(d=>d\.consumer===String\(consumer\|\|'\'\)\)/);
});

test('department execution requires a registered handler and includes a bounded project-memory handler',()=>{
 assert.match(core,/window\.w15RegisterDepartmentHandler=function\(consumer,handler\)/);
 assert.match(core,/window\.w15RunDepartmentDelivery=async function\(eventId,consumer,workerId=/);
 assert.match(core,/departmentHandlers\['project-memory'\]=function\(event,pj\)/);
 assert.match(core,/requiresImplementation:true/);
 assert.match(core,/departmentInbox/);
});

assert.match(core,/departmentHandlers\['quality-control'\]/);
assert.match(core,/departmentHandlers\['sheriff'\]/);
assert.match(core,/departmentHandlers\['workflow-engine'\]/);
assert.match(core,/workflow15\.lastEvaluation/);
assert.match(core,/departmentHandlers\['dependency-manager'\]/);
assert.match(core,/const DEPENDENCY_GRAPH=/);
assert.match(core,/window\.w15GetDependencyLedger/);



test('Publishing Standards handler matches cached platform/product rules and never certifies compliance',()=>{
 assert.match(core,/departmentHandlers\['publishing-standards'\]/);
 assert.match(core,/status:'review-required'/);
 assert.match(core,/No file inspection, live publisher-rule verification/);
 assert.match(core,/requiresUserInput:true/);
 assert.match(core,/ruleCount:rules\.length/);
});

test('Export department verifies DOCX/EPUB packages and records download requests without claiming saved files',()=>{
 assert.match(core,/departmentHandlers\['export'\]=async function\(event,pj\)/);
 assert.match(core,/\['docx','epub'\]\.includes\(format\)/);
 assert.match(core,/WritheonExport\.verifyPackage\(blob,format\)/);
 assert.match(core,/downloadStatus:'requested-not-confirmed'/);
 assert.match(core,/packageVerified:true/);
 assert.match(core,/window\.w15RequestExport=async function\(format\)/);
 assert.match(core,/case'export':return pj\.core\?\.integrity\?\.lastExport\?\.status==='download-requested'/);
});

test('Next-department handler records a readiness-aware route without claiming downstream execution',()=>{
 assert.match(core,/departmentHandlers\['next-department'\]=function\(event,pj\)/);
 assert.match(core,/nextDepartmentHandoff=record/);
 assert.match(core,/automaticExecution:false/);
 assert.match(core,/blocked-by-prerequisite/);
});

test('Editing and Continuity handler records deterministic review evidence and requires fresh human confirmation',()=>{
 assert.match(core,/departmentHandlers\['editing'\]=function\(event,pj\)/);
 assert.match(core,/function editingFingerprint\(pj\)/);
 assert.match(core,/manualReviewItems/);
 assert.match(core,/CHARACTER_NAME_NOT_FOUND/);
 assert.match(core,/review\.fingerprint!==editingFingerprint\(pj\)/);
 assert.match(core,/No editing pass or continuity approval is implied/);
 assert.match(core,/Editing and Continuity/);
 assert.match(core,/editing:\{department:'Editing and Continuity',consumer:'editing',mode:'registered-handler'\}/);
});

test('all manuscript editing surfaces advance revision evidence and invalidate downstream work',()=>{
 assert.match(html,/function registerManuscriptRevision\(p,reason,details=\{\}\)/);
 assert.match(html,/registerManuscriptRevision\(p,'full-manuscript-editor-save'/);
 assert.match(html,/clearTimeout\(window\.msSaveTimer\);window\.msSaveTimer=null/);
 assert.match(html,/registerManuscriptRevision\(p,'chapter-autosave'/);
 assert.match(html,/registerManuscriptRevision\(p,'ai-writing-assistant'/);
 assert.match(html,/registerManuscriptRevision\(p,'ai-assisted-manuscript-edit'/);
 assert.match(html,/registerManuscriptRevision\(p,'revision-restore'/);
 assert.match(html,/registerManuscriptRevision\(p,'chapter-title-edit'/);
 assert.match(core,/sections:pj\.sections\|\|\{\}/);
});

test('Character Development and Narrative Architecture handlers gate fiction setup on fresh structural reviews',()=>{
 assert.match(core,/departmentHandlers\['character-development'\]=function\(event,pj\)/);
 assert.match(core,/departmentHandlers\['narrative-architecture'\]=function\(event,pj\)/);
 assert.match(core,/MISSING_CHARACTER_FIELD/);
 assert.match(core,/MISSING_NARRATIVE_CONTROL/);
 assert.match(core,/characterReport\.fingerprint!==fingerprintValue\(chars\)/);
 assert.match(core,/narrativeReport\.fingerprint!==narrativeFingerprint/);
 assert.match(core,/character-deleted/);
 assert.match(core,/characters:\{department:'Character Development and Narrative Architecture',consumer:'character-development',mode:'registered-handler',requiredHandlers:\['character-development','narrative-architecture'\]\}/);
 assert.match(core,/quality:\{department:'Quality Control and Sheriff',consumer:'quality-control',mode:'registered-handler',requiredHandlers:\['quality-control','sheriff'\]\}/);
});

test('Book Sections department checks recommended coverage, unresolved placeholders and fresh author confirmation',()=>{
 assert.match(core,/departmentHandlers\['book-sections'\]=function\(event,pj\)/);
 assert.match(core,/function bookSectionsFingerprint\(pj\)/);
 assert.match(core,/RECOMMENDED_SECTION_EMPTY/);
 assert.match(core,/UNRESOLVED_SECTION_PLACEHOLDER/);
 assert.match(core,/report\.fingerprint!==fp/);
 assert.match(core,/case'attest':if\(s\.id==='frontback'\)/);
 assert.match(core,/frontback:\{department:'Book Sections',consumer:'book-sections',mode:'registered-handler'\}/);
 assert.match(core,/book-sections-review-requested/);
 assert.match(core,/stage\.userAttested=false/);
 assert.match(html,/w15EmitDepartmentEvent\('book-section-saved'/);
 assert.match(html,/w15EmitDepartmentEvent\('book-section-deleted'/);
 assert.match(html,/Updated book sections in full manuscript editor/);
 assert.match(html,/saveBookPart\(true,targetPart,snapshot\)/);
 assert.match(html,/partSaveTimers=new Map\(\)/);
 assert.match(html,/partSaveVersions=new Map\(\)/);
 assert.match(html,/partSaveVersions\.get\(targetPart\)!==version/);
 assert.match(html,/partSaveVersions\.set\(selectedPart,\(partSaveVersions\.get\(selectedPart\)\|\|0\)\+1\)/);
 assert.match(html,/partSaveTimers\.set\(targetPart,setTimeout/);
 assert.match(html,/clearTimeout\(partSaveTimers\.get\(key\)\)/);
 assert.match(html,/clearTimeout\(partSaveTimers\.get\(selectedPart\)\)/);
 assert.match(html,/requestBookSectionsReview/);
});

test('Interior Design department checks saved specifications and gates confirmation on fresh evidence',()=>{
 assert.match(core,/departmentHandlers\['interior-design'\]=function\(event,pj\)/);
 assert.match(core,/function interiorDesignFingerprint\(pj\)/);
 assert.match(core,/MISSING_INTERIOR_SPECIFICATION/);
 assert.match(core,/UNSUPPORTED_INTERIOR_SPECIFICATION/);
 assert.match(core,/case'interior':\{/);
 assert.match(core,/editingEvidence:\{reportFingerprint:pj\.core\?\.editing\?\.lastReview\?\.fingerprint\|\|null,stageStatus:editingStage\?\.status\|\|'missing',userAttested:!!editingStage\?\.userAttested\}/);
 assert.match(core,/function interiorDesignFingerprint\(pj\)\{let chapters=[\s\S]*?let editingStage=pj\.core\?\.workflow15\?\.stages\?\.find/);
 assert.match(core,/case'interior':\{let editingStage=pj\.core\?\.workflow15\?\.stages\?\.find/);
 assert.match(core,/requiresEditingSignoff:true/);
 assert.match(core,/'interior-specification':\['interior','pagination','cover','quality','export'\]/);
 assert.match(core,/interior:{department:'Interior Design',consumer:'interior-design',mode:'registered-handler'\}/);
 assert.match(core,/interior-design-review-requested/);
 assert.match(html,/w15MarkDependency\('interior-specification'/);
 assert.match(html,/w15EmitDepartmentEvent\('interior-specification-saved'/);
 assert.match(html,/requestInteriorDesignReview/);
 assert.match(html,/w15InteriorDesignFingerprint/);
});

test('Pagination and Proofing requires current upstream reviews and records a manual proofing checklist',()=>{
 assert.match(core,/departmentHandlers\['pagination'\]=function\(event,pj\)/);
 assert.match(core,/function paginationFingerprint\(pj\)/);
 assert.match(core,/INTERIOR_REVIEW_NOT_CURRENT/);
 assert.match(core,/BOOK_SECTIONS_REVIEW_NOT_CURRENT/);
 assert.match(core,/UNRESOLVED_CHAPTER_PLACEHOLDER/);
 assert.match(core,/if\(s\.id==='pagination'\)\{let interiorStage=pj\.core\?\.workflow15\?\.stages\?\.find/);
 assert.match(core,/Complete and confirm the current Interior Design stage before continuing to Pagination and Proofing/);
 assert.match(core,/pagination:{department:'Pagination and Proofing',consumer:'pagination',mode:'registered-handler'\}/);
 assert.match(core,/pagination-review-requested/);
 assert.match(core,/if\(\['frontback','editing','interior','pagination','cover'\]\.includes\(id\)\)stage\.userAttested=false/);
 assert.match(html,/requestPaginationReview/);
 assert.match(html,/w15PaginationFingerprint/);
 assert.match(html,/paginationReviewSummary/);
});

test('Cover Design department requires saved artwork and current print-production evidence',()=>{
 assert.match(core,/departmentHandlers\['cover-design'\]=function\(event,pj\)/);
 assert.match(core,/function coverDesignFingerprint\(pj\)/);
 assert.match(core,/MISSING_COVER_ARTWORK/);
 assert.match(core,/PAGINATION_REVIEW_NOT_CURRENT/);
 assert.match(core,/INTERIOR_REVIEW_NOT_CURRENT/);
 assert.match(core,/case'cover':\{/);
 assert.match(core,/if\(s\.id==='cover'\)\{let report=pj\.core\?\.coverDesign/);
 assert.match(core,/cover:{department:'Cover Design Studio',consumer:'cover-design',mode:'registered-handler'\}/);
 assert.match(core,/cover-design-review-requested/);
 assert.match(core,/design-saved':\['design-studio','cover-design'/);
 assert.match(core,/w15MarkDependency\('cover-artwork'/);
 assert.match(core,/'cover-artwork':\['cover','quality','export'\]/);
 assert.match(core,/'cover-specification':\['cover','quality','export'\]/);
 assert.match(html,/w15MarkDependency\('cover-specification'/);
 assert.match(html,/w15EmitDepartmentEvent\('cover-specification-saved'/);
 assert.match(html,/requestCoverDesignReview/);
 assert.match(html,/w15CoverDesignFingerprint/);
});

test('QAC and Sheriff reconcile cross-department evidence without claiming publication clearance',()=>{
 assert.match(core,/function productionReadinessFingerprint\(pj\)/);
 assert.match(core,/qacStatus:c\.quality\?\.lastRun\?\.status/);
 assert.match(core,/function buildProductionReadinessReport\(pj,sourceEventId=null\)/);
 assert.match(core,/MISSING_UPSTREAM_REVIEW/);
 assert.match(core,/STALE_UPSTREAM_REVIEW/);
 assert.match(core,/FULL_PLATFORM_VALIDATION_NOT_IMPLEMENTED/);
 assert.match(core,/result\.ok!==true/);
 assert.match(core,/departmentHandlers\['quality-control'\]=function\(event,pj\)/);
 assert.match(core,/let readiness=buildProductionReadinessReport\(pj,event\.id\)/);
 assert.match(core,/qualityStage\.status='needs-review';qualityStage\.userAttested=false;\}\s*let readiness=buildProductionReadinessReport/);
 assert.match(core,/departmentHandlers\['sheriff'\]=function\(event,pj\)/);
 assert.match(core,/readiness\.fingerprint!==productionReadinessFingerprint\(pj\)/);
 assert.match(core,/readiness\.fullPlatformValidation!==true/);
 assert.match(core,/window\.w15BuildProductionReadinessReport=buildProductionReadinessReport/);
 assert.match(core,/Production readiness/);
});

test('user-started department batch runner executes registered handlers and preserves manual work',()=>{
 assert.match(core,/window\.w15RunReadyDepartmentQueue=async function\(options=\{\}\)/);
 assert.match(core,/window\.w15StopReadyDepartmentQueue=function/);
 assert.match(core,/window\.w15HasDepartmentHandler\(delivery\.consumer\)/);
 assert.match(core,/queuedManual:remaining\.manual/);
 assert.match(html,/id="w15AutoRunButton"/);
 assert.match(html,/id="w15AutoRunStop"/);
 assert.match(html,/id="w15AutoRunStatus"/);
 assert.match(html,/plan-to-chapter AutoPilot sequence runs in this browser session/);
 assert.match(html,/eligible Writing Studio chapter-generation tasks can execute server-side/);
 assert.match(html,/does not run the full AutoPilot workflow in the cloud/);
 assert.match(html,/or deliver Android push notifications/);
 assert.match(core,/executionMode='manual'/);
 assert.match(core,/window\.w15SetExecutionMode=function\(mode\)/);
 assert.match(core,/window\.w15DrainAutoDepartmentQueue=async function/);
 assert.match(core,/window\.w15ResumeAutoDepartmentQueue=function/);
 assert.match(core,/function departmentDeliveryClaimable\(delivery\)/);
 assert.match(core,/delivery\?\.status==='running'&&delivery\.leaseUntil&&Date\.parse\(delivery\.leaseUntil\)<=Date\.now\(\)/);
 assert.match(core,/executionMode==='automatic'&&typeof window\.w15ResumeAutoDepartmentQueue/);
 assert.match(core,/c\.workflow15\.executionMode==='automatic'/);
 assert.match(html,/id="w15ExecutionMode"/);
 assert.match(html,/value="hybrid"/);
 assert.match(html,/value="automatic"/);
});

test('personal gateway UI discloses that the browser-held token is not multi-user authentication',()=>{
 assert.match(html,/Personal gateway \(private use\)/);
 assert.match(html,/visible to the browser owner/);
 assert.match(html,/not multi-user authentication/);
 assert.doesNotMatch(html,/secure gateway/i);
});

test('print PDF proof engine is loaded, offline cached and explicitly not publisher-ready',()=>{
 assert.ok(html.includes('writheon-print-pdf-1.0.0.js'));
 assert.ok(html.includes('Download print PDF proof (not publisher-ready)'));
 assert.ok(html.includes('function exportPrintPdf()'));
 assert.ok(sw.includes('writheon-print-pdf-1.0.0.js'));
});

test('semantic manuscript normalizer is a DOM-free, safe allowlist parser loaded in the offline app shell',()=>{
 assert.match(normalizer,/WritheonManuscriptNormalizer/);
 assert.match(normalizer,/const ALLOWED=new Set/);
 assert.match(normalizer,/function normalize\(html\)/);
 assert.match(normalizer,/function blocks\(document\)/);
 assert.match(sw,/writheon-shell-\d+\.\d+\.\d+/);
 assert.match(sw,/\.\/writheon-manuscript-normalizer-1\.0\.0\.js/);
});

test('background task failure and cancellation are wired to deduplicated user notifications', () => {
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /function notifyBackgroundTaskFailure\(record,status\)/);
  assert.match(html, /id:'background:'\+record\.idempotencyKey\+':'\+status/);
  assert.match(html, /notifyBackgroundTaskFailure\(record,task\.status\)/);
  assert.match(html, /Background chapter task failed/);
  assert.match(html, /Background chapter task cancelled/);
});
