
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../writheon-core-1.5.0.js',import.meta.url),'utf8');
const preflight=fs.readFileSync(new URL('../writheon-preflight-1.0.0.js',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
test('1.5.0 retains the legacy local project store key and upgrades schema additively',()=>{
 assert.match(html,/const STORE='writheon_foundation_v01'/);
 assert.match(html,/const WRITHEON_SCHEMA_VERSION='1\.5\.0'/);
});
test('workflow engine refuses to complete a different stage from the one currently open',()=>{
 assert.match(core,/window\.writheonWorkflowStep&&s\.navStep&&window\.writheonWorkflowStep!==s\.navStep/);
 assert.match(core,/The next required stage is '\+s\.label/);
 assert.match(core,/showWorkflowPage\(route\(s\),s\.navStep\)/);
});
test('Settings exposes one shared AI connection test for either configured mode',()=>{
 const start=html.indexOf('id="page-settings"');
 const end=html.indexOf('</section>',start);
 const settings=html.slice(start,end);
 assert.equal((settings.match(/onclick="testAI\(\)"/g)||[]).length,1);
 assert.match(settings,/id="globalDeviceVoice"/);
 assert.match(settings,/id="microphonePermissionStatus"/);
 assert.match(settings,/onclick="saveAllSettings\(\)"/);
});
test('the active sidebar matches the approved eleven-step manual workflow',()=>{
 const nav=html.slice(html.indexOf('<nav>'),html.indexOf('</nav>'));
 const steps=[...nav.matchAll(/data-step="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(steps,['create-project','book-planning','character-profiles','story-blueprint','manuscript-editor','editing-revisions','book-design','cover-studio','quality-checks','publishing-preparation','export-download']);
 for(const id of ['dashboard','promptStudio','settings','publishing'])assert.match(nav,new RegExp('data-page="'+id+'"'));
 for(const id of ['research','voice','control','designStudio'])assert.doesNotMatch(nav,new RegExp('data-page="'+id+'"'));
 assert.match(nav,/onclick="guideCurrentStage\(\)"/);
 assert.match(html,/id="page-publishing"/);
 assert.match(html,/relocatePublishingProfile/);
});
test('offline cache includes the 1.5.0 orchestration module',()=>{
 assert.match(sw,/writheon-shell-1\.5\.11/); assert.match(sw,/\.\/writheon-core-1\.5\.0\.js/); assert.match(sw,/\.\/writheon-storage-1\.0\.0\.js/);
});
test('QAC gate does not treat a structural baseline as full platform approval',()=>{
 assert.match(core,/fullPlatformValidation!==true/);
 assert.match(core,/status==='passed'/);
 assert.match(core,/structural baseline/);
});
test('KDP starter registry distinguishes ebook, paperback and hardcover',()=>{
 for(const label of ['Kindle ebook','Paperback','Hardcover']) assert.ok(core.includes(label));
 assert.match(core,/kdp-pb-bleed/); assert.match(core,/kdp-pb-gutter/); assert.match(core,/kdp-hc-wrap/);
});
test('workflow places the cover after interior design and before quality checks',()=>{
 const interior=core.indexOf("id:'interior'"),cover=core.indexOf("id:'cover'"),quality=core.indexOf("id:'quality'");
 assert.ok(interior>0&&cover>interior&&quality>cover);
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
test('fiction-only workflow stages exclude non-fiction book types',()=>{
 assert.match(core,/non\[-\\s\]\?fiction\|nonfiction/);
 assert.match(core,/non\[-\\s\]\?fiction|nonfiction/);
});
test('boot preserves a valid active project for dashboard resume',()=>{
 assert.match(html,/if\(!db\.projects\.some\(p=>p\.id===db\.active\)\)db\.active=db\.projects\[0\]\?\.id\|\|null/);
 assert.doesNotMatch(html,/function boot\(\)\{\s*db\.active=null/);
});
test('new installations default to a larger readable interface scale',()=>{
 assert.match(html,/id="uiFontScale" type="range"[^>]*value="1.1"/);
 assert.match(html,/<b id="uiFontScaleLabel">110%<\/b>/);
 assert.match(html,/fontScale:1\.1/);
});
test('manuscript scroll position tracks native scrolling and the phone rail reserves reading space',()=>{
 assert.match(html,/function updateManuscriptScrollPosition\(\)/);
 assert.match(html,/addEventListener\('scroll',updateManuscriptScrollPosition/);
 assert.match(html,/#page-manuscript \.ms-paper\{margin-left:0!important;margin-right:50px!important/);
});
test('Book Planning saves without calling the chapter editor when no chapter exists yet',()=>{
 assert.match(html,/page==='page-writer'\)\{let p=project\(\);if\(p\?\.chapters\?\.\[selectedChapter\]/);
 assert.match(html,/else persist\(\);\}else if\(page==='page-manuscript'\)/);
});
test('Manuscript Editor and Editing & Revisions receive their own bottom Save & Continue control',()=>{
 assert.match(html,/const pages=\['page-director','page-writer','page-characters','page-manuscript','page-design'/);
 assert.match(html,/else if\(page==='page-manuscript'\)\{saveManuscript\(\);\}/);
 assert.match(html,/data-step="manuscript-editor"/);
 assert.match(html,/data-step="editing-revisions"/);
});
test('workflow Continue controls are installed only when a page does not already have one',()=>{
 assert.match(html,/function installWorkflowContinueControls\(\)[\s\S]*?querySelector\('\.workflow-continue'\)/);
 assert.match(html,/id="page-characters"/);
 assert.match(html,/id="page-publishing"/);
 assert.match(html,/id="page-export"/);
});
test('new and reopened projects highlight the Create Project workflow step',()=>{
 assert.match(html,/function newProject\(\)[\s\S]*?showWorkflowPage\('director','create-project'\)/);
 assert.match(html,/function openDirector\(\)[\s\S]*?showWorkflowPage\('director','create-project'\)/);
});
test('Dashboard is the opening workspace and its tracker uses the shared 11-stage workflow',()=>{
 assert.match(html,/data-page="dashboard" onclick="showPage\('dashboard'\)">⌂ Dashboard/);
 assert.match(html,/showPage\('dashboard'\);renderStorageRecoveryNotice\(\);/);
 assert.match(html,/function dashboardWorkflowStages\(p\)/);
 assert.match(html,/p\?\.core\?\.workflow15\?\.stages/);
 assert.match(html,/The tracker follows the same manual workflow shown in the sidebar/);
 assert.doesNotMatch(html,/const WORKFLOW_STAGES=/);
});
test('WQAC baseline review can advance to publishing preparation but cannot certify final release',()=>{
 assert.match(core,/status==='baseline-passed'\?\{ok:true,msg:'WQAC structural baseline passed/);
 assert.match(core,/pj\.core\.quality\?\.fullPlatformValidation!==true/);
 assert.match(core,/Final approval pending/);
 assert.match(core,/full platform-specific validation is not certified/);
});
test('Character Profiles can reset the editor to create a new profile after editing',()=>{
 assert.match(html,/onclick="w15NewCharacterProfile\(\)">New Profile/);
 assert.match(core,/window\.w15NewCharacterProfile=function\(\)/);
 assert.match(core,/window\.w15EditingCharacterName=null/);
});
test('Character Profiles retains editable age and story-role fields without changing legacy storage keys',()=>{
 assert.match(html,/id="w15CharAge"/);
 assert.match(html,/id="w15CharRole"/);
 assert.match(core,/window\.w15EditCharacter=function\(i\)/);
 assert.match(core,/age:\$\('w15CharAge'\)\.value,role:\$\('w15CharRole'\)\.value/);
 assert.match(html,/character_profiles.*age.*role/s);
 assert.match(html,/age:String\(c\.age\|\|''\),role:String\(c\.role\|\|''\)/);
 assert.match(core,/characterData\(pj\)\.characters\[i\]/);
 assert.match(core,/window\.w15EditingCharacterName/);
 assert.match(core,/characterBible/);
});
test('Prompt-to-Publish refuses incomplete fiction profiles and fills Story Blueprint defaults',()=>{
 assert.match(html,/fictionProject&&!characterProfiles\.length\)throw Error/);
 assert.match(html,/Protagonist \(first-person narrator\)/);
 assert.match(html,/sceneAssignments:String\(storyBlueprint\.scene_assignments/);
 assert.match(html,/narration stays close to the focal character/);
});
test('Prompt-to-Publish does not re-ask when the recommended creative choice is stated in the prompt',()=>{
 assert.match(html,/prompt\.toLowerCase\(\)\.includes\(d\.recommended\.toLowerCase\(\)\)/);
 assert.match(html,/d\.source='user-prompt'/);
 assert.match(html,/d\.requiresApproval=false/);
});
test('Prompt-to-Publish continues to render the saved title, audience and chapter-plan preview',()=>{
 assert.match(html,/promptPlanPreview'\)\.innerHTML='<h3>'\+esc\(p\.title\)/);
 assert.match(html,/p\.chapters\.map\(c=>'<li><b>'\+esc\(c\.title\)/);
});
test('approved Prompt-to-Publish decisions are included in later chapter drafting context',()=>{
 const start=html.indexOf('function briefPrompt');
 const end=html.indexOf('function ',start+20);
 const brief=html.slice(start,end);
 assert.match(brief,/APPROVED PROMPT-TO-PUBLISH STORY DIRECTION/);
 assert.match(brief,/APPROVED CREATIVE DECISIONS/);
 assert.match(brief,/p\.production\?\.decisionLog/);
});
test('automatic manuscript editing uses the configured AI gateway rather than a browser-only API key',()=>{
 const start=html.indexOf('async function autoEditManuscript');
 const end=html.indexOf('\nfunction ',start+40);
 const editor=html.slice(start,end);
 assert.match(editor,/brainFetch\('https:\/\/api\.groq\.com\/openai\/v1\/chat\/completions'/);
 assert.doesNotMatch(editor,/Authorization['"]\s*:\s*['"]Bearer\s*['"]\s*\+\s*db\.ai\.key/);
});
test('Prompt-to-Publish has a persisted creative decision approval gate',()=>{
 assert.match(html,/id="promptDecisionGate"/);
 assert.match(html,/function renderPromptDecisionGate\(\)/);
 assert.match(html,/function approvePromptDecisions\(\)/);
 assert.match(html,/decision_recommendations/);
 assert.match(html,/decisionLog/);
 assert.match(html,/pendingDecisions>0/);
});
test('device TTS voice selection is centralized in Settings',()=>{
 assert.equal([...html.matchAll(/id="globalDeviceVoice"/g)].length,1);
 assert.doesNotMatch(html,/id="deviceVoiceChoice"/);
 assert.match(html,/speechSynthesis\.getVoices\(\)/);
 assert.match(html,/previewSettingsVoice\(\)/);
});
test('fiction workflow has separate Character Profiles and Story Blueprint stages',()=>{
 assert.match(html,/id="page-characters"/); assert.match(html,/id="characterProfilesCard"/); assert.match(html,/id="storyBlueprintCard"/); assert.match(html,/w15CharPersonality/); assert.match(html,/w15CharBehavioralLimits|w15CharLimits/);
 assert.match(html,/Alternating first person/); assert.match(html,/Third person omniscient/);
 assert.match(core,/character-development/); assert.match(core,/id:'narrative'/); assert.match(core,/id:'publishing'/);
});
test('offline publishing profile can be saved without starting AI generation',()=>{
 assert.match(html,/id="page-publishing"/); assert.match(html,/Save Publishing Preparation/);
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
 assert.ok(manifest.icons.some(icon=>icon.src==='./writheon-icon-maskable-512.png'&&icon.purpose==='maskable'));
 assert.match(sw,/writheon-shell-1\.5\.11/);
 assert.match(sw,/\.\/writheon-app-icon\.svg/);
});

test('manual stage confirmation reads workflow stages from the nested project core',()=>{
 assert.match(core,/window\.w15ConfirmStage=function\(id\)\{let pj=p\(\);if\(!pj\)return;let s=ensure\(pj\)\.core\.workflow15\.stages\.find/);
});

test('Nonfiction is not misclassified as fiction in outline or front/back matter logic',()=>{
 assert.match(html,/function isFictionProject\(p\)\{return \/\(\^\|\[\^a-z\]\)fiction/);
 assert.match(html,/let fiction=isFictionProject\(p\)/);
 assert.match(html,/fiction=isFictionProject\(p\)/);
 assert.doesNotMatch(html,/fiction=\/fiction\|novel/);
});

test('release report result and interpretation counts stay consistent in both report copies',()=>{
 const report=fs.readFileSync(new URL('../RELEASE_TEST_REPORT.txt',import.meta.url),'utf8');
 const versioned=fs.readFileSync(new URL('../RELEASE_TEST_REPORT_1.5.0.txt',import.meta.url),'utf8');
 const readme=fs.readFileSync(new URL('../README.md',import.meta.url),'utf8');
 const featureStatus=fs.readFileSync(new URL('../FEATURE_STATUS.txt',import.meta.url),'utf8');
 for(const text of [report,versioned]){
  const result=text.match(/Result:\s*(\d+)\s+tests passed,\s*(\d+)\s+failed/i);
  const interpretation=text.match(/The\s+(\d+)\s+passing tests(?:\s+in the verified run\s+\d+)?\s+verify/i);
  assert.ok(result&&interpretation,'both reported test counts must be present');
  assert.equal(Number(interpretation[1]),Number(result[1]),'interpretation count must match result count');
  assert.equal(Number(result[2]),0,'release report must record zero failed tests');
 }
 assert.equal(report,versioned,'both release report copies must remain identical');
 assert.match(readme,/runs \d+ automated tests, including a 390×844 mobile-viewport browser smoke test/);
 assert.match(featureStatus,/\d+ automated tests passed in GitHub Actions run \d+/);
});

test('new projects and prompt-created books do not invent an author identity',()=>{
 const newProjectStart=html.indexOf('function newProject(){');
 const newProjectEnd=html.indexOf('function startIfNone()',newProjectStart);
 const promptPlanStart=html.indexOf('async function planFromPrompt()');
 const promptPlanEnd=html.indexOf('async function startPromptAutoPilot()',promptPlanStart);
 assert.ok(newProjectStart>=0&&newProjectEnd>newProjectStart,'newProject function is present');
 assert.ok(promptPlanStart>=0&&promptPlanEnd>promptPlanStart,'planFromPrompt function is present');
 const newProject=html.slice(newProjectStart,newProjectEnd);
 const promptPlan=html.slice(promptPlanStart,promptPlanEnd);
 assert.match(newProject,/author:''/);
 assert.match(promptPlan,/author:''/);
 assert.doesNotMatch(newProject,/author:'Karl Wong'/);
 assert.doesNotMatch(promptPlan,/author:'Karl Wong'/);
});
test('AutoPilot remains resumable when every chapter is drafted but some copyedits remain',()=>{
 assert.match(html,/needsCopyedit=\(p\?\.chapters\|\|\[\]\)\.some\(\(c,i\)=>c\.body\?\.trim\(\)&&!editedIndexes\.has\(i\)\)/);
 assert.match(html,/\(!hasUnwritten&&!needsCopyedit\)/);
 assert.match(html,/Resume automatic copyedit/);
 assert.match(html,/awaiting automatic copyedit/);
});
test('Prompt-to-Publish can pause between automatic copyedit chapters without losing checkpoints',()=>{
 const start=html.indexOf('async function autoEditManuscript');
 const end=html.indexOf('\nfunction ',start+40);
 const editor=html.slice(start,end);
 assert.match(editor,/if\(automatic&&promptPauseRequested\)break/);
 assert.match(editor,/paused=automatic&&promptPauseRequested/);
 assert.match(editor,/return \{ok:automatic\?remaining===0:completed>0,paused,completed,skipped,remaining\}/);
});
test('Prompt-to-Publish normalizes AI chapter allocations that exceed the requested word cap',()=>{
 const start=html.indexOf('async function planFromPrompt()');
 const end=html.indexOf('async function startPromptAutoPilot()',start);
 const plan=html.slice(start,end);
 assert.match(plan,/let allocatedWords=data\.chapters\.reduce/);
 assert.match(plan,/if\(allocatedWords>cap\)/);
 assert.match(plan,/target_words:target/);
});
test('Prompt-to-Publish enforces its word ceiling across front matter, back matter and chapters',()=>{
 const start=html.indexOf('async function startPromptAutoPilot()');
 const end=html.indexOf('finally{promptAutoPilotRunning=false',start);
 const autoPilot=html.slice(start,end);
 assert.match(autoPilot,/Object\.values\(p\.sections\|\|\{\}\)\.map\(x=>x\?\.body\|\|''\)/);
 assert.match(autoPilot,/p\.production\.maximumWords\|\|p\.wordTarget\|\|30000/);
});
test('Prompt-to-Publish runs checkpointed automatic copyediting after all chapters are drafted',()=>{
 const start=html.indexOf('async function startPromptAutoPilot()');
 const end=html.indexOf('finally{promptAutoPilotRunning=false',start);
 const autoPilot=html.slice(start,end);
 assert.match(autoPilot,/p\.production\.status='editing'/);
 assert.match(autoPilot,/await autoEditManuscript\(\{automatic:true,kind:'copy',category:'auto'\}\)/);
 assert.match(autoPilot,/p\.production\.status='copyedited'/);
 assert.match(autoPilot,/Original chapter text is retained in revision history/);
});
test('AutoPilot records each saved chapter progress checkpoint once',()=>{
 const start=html.indexOf('async function startPromptAutoPilot()');
 const end=html.indexOf('finally{promptAutoPilotRunning=false',start);
 assert.ok(start>=0&&end>start,'AutoPilot function is present');
 const autoPilot=html.slice(start,end);
 assert.equal((autoPilot.match(/brainReport\('Writing in progress'/g)||[]).length,1);
});


test('manuscript typography preserves saved point units across navigation and legacy migration',()=>{
 assert.match(html,/unit:'pt'/);
 assert.match(html,/p\.manuscriptStyle\?\.unit==='pt'/);
 assert.match(html,/savedSize===18\?12\.5/);
});
test('every authored button has an action handler or is explicitly disabled',()=>{
 const buttons=[...html.matchAll(/<button\b([^>]*)>/gi)].map(match=>match[1]);
 const unhandled=buttons.filter(attrs=>!/\bonclick\s*=/.test(attrs)&&!(/\bdisabled\b/.test(attrs)));
 assert.deepEqual(unhandled,[]);
});

test('startup uses the recovery loader and guards every main database write',()=>{
 const storageScript=html.indexOf('<script src="writheon-storage-1.0.0.js"></script>');
 const mainScript=html.indexOf('<script>');
 assert.ok(storageScript>=0&&storageScript<mainScript,'storage module must load before the main application script');
 assert.match(html,/WritheonStorage\.loadDatabase/);
 assert.match(html,/function renderStorageRecoveryNotice/);
 const writes=[...html.matchAll(/localStorage\.setItem\(\s*STORE\s*,/g)];
 assert.equal(writes.length,1,'the only direct STORE write must be inside the guarded writer');
 assert.ok(writes[0].index>html.indexOf('function writeDatabaseSafely'));
});

test('saved prompt controls handle unavailable browser storage without crashing',()=>{
 const saveStart=html.indexOf('function savePromptTemplate()'),saveEnd=html.indexOf('function loadSavedPrompt()',saveStart);
 const loadStart=saveEnd,loadEnd=html.indexOf('let guideLastText=',loadStart);
 assert.ok(saveStart>=0&&saveEnd>saveStart&&loadEnd>loadStart);
 assert.match(html.slice(saveStart,saveEnd),/try\{/);
 assert.match(html.slice(loadStart,loadEnd),/catch\(error\)/);
});

test('DOCX and EPUB export controls load the verified manuscript export engine',()=>{
 assert.match(html,/onclick="exportDocx\(\)"/);
 assert.match(html,/onclick="exportEpub\(\)"/);
 assert.match(html,/<script src="writheon-export-1\.6\.0\.js"><\/script>/);
 assert.match(html,/async function exportValidatedDocument\(format\)/);
 assert.match(html,/verifyPackage\(blob,format\)/);
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/writheon-shell-1\.5\.11/);
 assert.match(sw,/\.\/writheon-export-1\.6\.0\.js/);
});


test('persistent chapter tasks are wired to the Writer without changing direct-provider behavior',()=>{
 assert.match(html,/id="backgroundTaskInbox"/);
 assert.match(html,/function backgroundTaskEndpoint\(\)/);
 assert.match(html,/async function brainQueuedFetch\(/);
 assert.match(html,/async function resumePendingBackgroundTasks\(/);
 assert.match(html,/async function cancelBackgroundTask\(/);
 assert.match(html,/taskContext\?\.kind==='chapter-writing'/);
 assert.match(html,/p\.core\.backgroundTasks=p\.core\.backgroundTasks\|\|\[\]/);
 assert.match(html,/completed-review-required/);
 assert.match(html,/did not overwrite newer writing/);
});
test('background task Worker uses authenticated SQLite Durable Object persistence and safe retry semantics',()=>{
 const worker=fs.readFileSync(new URL('../cloudflare-groq-gateway/worker.js',import.meta.url),'utf8');
 const config=fs.readFileSync(new URL('../cloudflare-groq-gateway/wrangler.toml',import.meta.url),'utf8');
 assert.match(worker,/export class WritheonTaskQueue/);
 assert.match(worker,/CREATE TABLE IF NOT EXISTS tasks/);
 assert.match(worker,/idempotency_key TEXT NOT NULL UNIQUE/);
 assert.match(worker,/request\.headers\.get\('X-Writheon-Token'\) !== env\.WRITHEON_GATEWAY_TOKEN/);
 assert.match(worker,/provider may have processed this request/);
 assert.match(config,/name = "TASK_QUEUE"/);
 assert.match(config,/new_sqlite_classes = \[ "WritheonTaskQueue" \]/);
});


test('Web Push controls and local notification history are wired into Settings',()=>{
 assert.match(html,/<script src="writheon-notifications-1\.0\.0\.js"><\/script>/);
 assert.match(html,/id="notificationHistory"/);
 assert.match(html,/async function enableWritheonPush\(/);
 assert.match(html,/async function disableWritheonPush\(/);
 assert.match(html,/async function refreshWritheonPushStatus\(/);
 assert.match(html,/\/api\/push\/vapid-public-key/);
 assert.match(html,/WritheonNotifications\.notify/);
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/addEventListener\('push'/);
 assert.match(sw,/addEventListener\('notificationclick'/);
});


test('optional VAPID deployment is secret-only and never committed into frontend code',()=>{
 const workflow=fs.readFileSync(new URL('../.github/workflows/deploy-personal-groq-gateway.yml',import.meta.url),'utf8');
 const keygen=fs.readFileSync(new URL('../scripts/generate-vapid-keys.mjs',import.meta.url),'utf8');
 assert.match(workflow,/secrets\.VAPID_PUBLIC_KEY/);
 assert.match(workflow,/secrets\.VAPID_PRIVATE_KEY/);
 assert.match(workflow,/secrets\.VAPID_SUBJECT/);
 assert.match(workflow,/Configure all three VAPID secrets together or leave all three empty/);
 assert.match(keygen,/Nothing is written to disk/);
 assert.doesNotMatch(html,/VAPID_PRIVATE_KEY\s*=/);
});

test('manuscript typography uses physical point sizes and preserves the requested production defaults',()=>{
 assert.match(html,/Type size \(pt\)/);
 assert.match(html,/Line spacing \(pt\)/);
 assert.match(html,/selected>12\.5</);
 assert.match(html,/selected>16\.5</);
 assert.match(html,/root\.style\.fontSize=document\.getElementById\('msFontSize'\)\.value\+'pt'/);
 assert.match(html,/root\.style\.lineHeight=document\.getElementById\('msLine'\)\.value\+'pt'/);
 assert.match(html,/font-size:\$\{Number\(p\.manuscriptStyle\?\.size\|\|12\.5\)\}pt;line-height:\$\{Number\(p\.manuscriptStyle\?\.line\|\|16\.5\)\}pt/);
 assert.match(html,/savedSize===18\?12\.5/);
});

test('KDP paperback spine calculator uses the official paper factors and requires the complete formatted page count',()=>{
 assert.match(html,/id="coverPageCount"/);
 assert.match(html,/id="coverPageCount"[^>]*oninput="saveCoverSettings\(\)"/,'spine dimensions and saved settings update while the page count is entered');
 assert.match(html,/including all front and back matter/);
 assert.match(html,/function kdpPaperbackCoverCalculation\(/);
 assert.match(html,/bw-white':0\.002252/);
 assert.match(html,/bw-cream':0\.0025/);
 assert.match(html,/bw-groundwood':0\.00235/);
 assert.match(html,/color-standard':0\.002252/);
 assert.match(html,/color-premium':0\.002347/);
 assert.match(html,/standard color paper requires at least 72 formatted pages/);
 assert.match(html,/KDP even-page rounding applied/);
 assert.match(html,/coverWidthInches:trimWidth\*2\+spine\+0\.25/);
 assert.match(html,/KDP requires more than 79 pages/);
 assert.match(html,/Hardcover and other platforms require their own specifications/);
});


test('manuscript preflight extends WQAC with deterministic editorial and publishing checks',()=>{
 assert.match(html,/<script src="writheon-preflight-1\.0\.0\.js"><\/script>/);
 assert.match(preflight,/window\.buildWQACReport=extend/);
 assert.match(preflight,/EDITORIAL_TODO/);
 assert.match(preflight,/BRACKETED_INSTRUCTION/);
 assert.match(preflight,/LOREM_IPSUM/);
 assert.match(preflight,/DUPLICATE_CHAPTER_TITLES/);
 assert.match(preflight,/INCOMPLETE_PUBLISHING_PROFILE/);
 assert.match(preflight,/INCOMPLETE_SOURCE_RECORD/);
 assert.match(preflight,/baseline-passed/);
 assert.match(preflight,/does not claim factual, legal, originality, accessibility or publisher certification/);
 const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
 assert.match(sw,/writheon-shell-1\.5\.11/);
 assert.match(sw,/\.\/writheon-preflight-1\.0\.0\.js/);
});


test('settings centralize persistent device voice, microphone permission and appearance controls',()=>{
 assert.match(html,/id="globalDeviceVoice"/);
 assert.match(html,/function saveAllSettings\(\)/);
 assert.match(html,/function applySavedAppearance\(\)/);
 assert.match(html,/function requestWritheonMicrophonePermission\(\)/);
 assert.match(html,/db\.settings\.deviceVoice/);
 assert.match(html,/db\.settings\.voiceRate/);
 assert.match(html,/db\.settings\.theme/);
 assert.match(html,/db\.settings\.fontScale/);
 assert.match(html,/navigator\.mediaDevices\.getUserMedia/);
 assert.match(html,/window\.speechSynthesis\.getVoices/);
 assert.match(html,/preferred=db\.settings\?\.deviceVoice/);
 assert.doesNotMatch(html,/<button[^>]*>Continue<\/button>[^<]*<button[^>]*>User Guide/);
});
test('workflow navigation exposes the approved manual steps without unrelated internal departments',()=>{
 const nav=html.slice(html.indexOf('<nav>'),html.indexOf('</nav>'));
 const steps=[...nav.matchAll(/data-step="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(steps,['create-project','book-planning','character-profiles','story-blueprint','manuscript-editor','editing-revisions','book-design','cover-studio','quality-checks','publishing-preparation','export-download']);
 for(const id of ['home','research','voice','control','designStudio'])assert.doesNotMatch(nav,new RegExp('data-page="'+id+'"'));
 for(const id of ['dashboard','director','promptStudio','writer','manuscript','design','cover','quality','publishing','export','settings'])assert.match(nav,new RegExp('data-page="'+id+'"'));
 assert.match(html,/CREATE ☆ WRITE ☆ PUBLISH/);
 assert.match(html,/class="header-history"/);
});
test('manuscript editor includes persistent jump-to-top and directional navigation controls',()=>{
 assert.match(html,/class="manuscript-jump-rail"/);
 assert.match(html,/function scrollManuscript\(direction\)/);
 assert.match(html,/scrollManuscript\('top'\)/);
 assert.match(html,/scrollManuscript\('bottom'\)/);
});
