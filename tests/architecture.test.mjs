
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
const core=fs.readFileSync(new URL('../writheon-core-1.5.0.js',import.meta.url),'utf8');
const sw=fs.readFileSync(new URL('../service-worker.js',import.meta.url),'utf8');
const normalizer=fs.readFileSync(new URL('../writheon-manuscript-normalizer-1.0.0.js',import.meta.url),'utf8');
const guide=fs.readFileSync(new URL('../USER_GUIDE.md',import.meta.url),'utf8');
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
test('Character Bible and POV/Narrative Architecture are separate required workflow pages',()=>{
 assert.match(html,/id="page-characters"/);
 assert.match(html,/id="page-narrative"/);
 assert.match(html,/data-page="characters"/);
 assert.match(html,/data-page="narrative"/);
 assert.match(html,/onclick="w15RunCharacterReview\(\)"/);
 assert.match(html,/onclick="w15RunNarrativeReview\(\)"/);
 assert.match(core,/id:'characters',label:'Character Personality and Character Bible'/);
 assert.match(core,/id:'narrative',label:'POV and Narrative Architecture'/);
});
test('recovery engine is loaded, offline-cached and connected to the System & Progress error panel',()=>{
 assert.ok(html.includes('writheon-recovery-1.0.0.js'));
 assert.ok(sw.includes('./writheon-recovery-1.0.0.js'));
 assert.match(html,/id="w15ErrorPanel"/);
 assert.match(html,/function recordWritheonError/);
 assert.match(html,/function handleLatestWritheonError/);
});
test('chapter progress engine is loaded in the app and cached for offline use',()=>{
 assert.match(html,/writheon-progress-1\.0\.0\.js/);
 assert.match(sw,/\.\/writheon-progress-1\.0\.0\.js/);
 assert.match(html,/id="chapterBatchProgress"/);
 assert.match(html,/id="w15ManuscriptProgressCard"/);
 assert.match(html,/function isChapterDraftComplete/);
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

test('manuscript house-style defaults to Georgia 12.5pt with approximately 16.5pt line spacing',()=>{
 assert.ok(html.includes('<option value="16.67" selected>12.5 pt'));
 assert.ok(html.includes('<option value="1.32" selected>1.32×'));
 assert.ok(html.includes("p.manuscriptStyle?.size||'16.67'"));
 assert.ok(html.includes("p.manuscriptStyle?.line||'1.32'"));
 assert.ok(html.includes("Number(p.manuscriptStyle?.size||16.67)*.75"));
});
test('premium workspace and manuscript house-style changes advance the offline shell cache',()=>{
 assert.match(sw,/writheon-shell-1\.6\.\d+/);
 assert.doesNotMatch(sw,/\.\/writheon-emblem\.png/);
 assert.match(sw,/writheon-premium-layout-1\.0\.0\.css/);
});
test('Cover Design Studio binds pointer drag handlers and persists moved layer coordinates',()=>{
 assert.match(core,/window\.w15EnableCoverDrag=function\(c\)/);
 assert.match(core,/c\.addEventListener\('pointerdown'/);
 assert.match(core,/c\.addEventListener\('pointermove'/);
 assert.match(core,/c\.setPointerCapture\(event\.pointerId\)/);
 assert.match(core,/persist15\(\);log\(pj,'cover-layer-moved'/);
 assert.match(core,/c\.style\.touchAction='none'/);
});
test('layered Cover Design Studio supports reordering and duplicating selected text layers',()=>{
 assert.match(html,/w15MoveSelectedLayer\(-1\)/);
 assert.match(html,/w15MoveSelectedLayer\(1\)/);
 assert.match(html,/w15DuplicateSelectedLayer\(\)/);
 assert.match(core,/window\.w15MoveSelectedLayer=function\(direction\)/);
 assert.match(core,/layers\.splice\(target,0,layer\)/);
 assert.match(core,/window\.w15DuplicateSelectedLayer=function\(\)/);
 assert.match(core,/Copy of /);
});
test('layered Cover Design Studio exposes a tracked JPEG ebook-cover export',()=>{
 assert.match(html,/w15ExportCoverJpg\(\)/);
 assert.match(core,/window\.w15ExportCoverJpg=function\(\)/);
 assert.match(core,/toBlob\(blob=>[\s\S]*?'image\/jpeg',0\.92\)/);
 assert.match(core,/kind:'ebook-front-cover-jpg'/);
 assert.match(core,/ebook-front-cover\.jpg/);
});
test('Design Studio exports a separate front-cover JPG for ebook profile workflows',()=>{
 assert.match(html,/downloadCoverArtworkJpg\(\)/);
 assert.match(html,/Download JPG \(ebook cover\)/);
 assert.match(html,/toDataURL\('image\/jpeg',0\.92\)/);
 assert.match(html,/_ebook-cover\.jpg/);
 assert.match(html,/not a publisher-certified cover/);
});
test('production readiness reports cached publisher rules that require manual review',()=>{
 assert.match(core,/PUBLISHING_RULES_REQUIRE_REVIEW/);
 assert.match(core,/additionalReviewCount\+' cached publisher rules require manual review/);
 assert.match(core,/this checklist is not a compliance pass/);
});
test('publishing standards registry routes IngramSpark and Lulu ebook profiles to review-required rules',()=>{
 assert.match(core,/destination==='ingramspark'\|\|destination==='lulu'/);
 assert.match(core,/platform=destination==='ingramspark'\?'IngramSpark':'Lulu'/);
 assert.match(core,/id:'ingram-ebook-files'.*product:'Ebook'/);
 assert.match(core,/id:'lulu-ebook-epub'.*product:'Ebook'/);
 assert.match(core,/EPUBCheck v5/);
 assert.match(core,/destination==='ingramspark'\|\|destination==='lulu'/);
});
test('publishing destination choices enforce matching IngramSpark and Lulu print formats',()=>{
 assert.match(html,/value="ingramspark">IngramSpark/);
 assert.match(html,/value="lulu">Lulu/);
 assert.match(html,/IngramSpark paperback/);
 assert.match(html,/IngramSpark hardcover/);
 assert.match(html,/IngramSpark ebook/);
 assert.match(html,/Lulu paperback/);
 assert.match(html,/Lulu hardcover/);
 assert.match(html,/Lulu ebook/);
 assert.match(html,/destination==='ingramspark'.*!publishingProfile\.selectedOutputFormat\.startsWith\('IngramSpark '\)/);
 assert.match(html,/destination==='lulu'.*!publishingProfile\.selectedOutputFormat\.startsWith\('Lulu '\)/);
 assert.match(core,/destination==='ingramspark'.*!profile\.selectedOutputFormat\.startsWith\('IngramSpark '\)/);
 assert.match(core,/destination==='lulu'.*!profile\.selectedOutputFormat\.startsWith\('Lulu '\)/);
});
test('Lulu publishing profile requires an explicit channel and applies ISBN rules conditionally',()=>{
 assert.match(html,/id="promptLuluChannel"/);
 assert.match(html,/Lulu Bookstore only \(ISBN not required\)/);
 assert.match(html,/Lulu Retail Distribution \(ISBN required\)/);
 assert.match(html,/LULU_DISTRIBUTION_CHANNEL_REQUIRED/);
 assert.match(html,/profile.destination==='lulu'&&profile.luluDistributionChannel==='retail-distribution'/);
 assert.match(html,/LULU_COPYRIGHT_METADATA_INCOMPLETE/);
 assert.match(core,/profile.destination==='lulu'&&!\['bookstore-only','retail-distribution'\].includes\(profile.luluDistributionChannel\)/);
});
test('publishing profile captures ISBN, publisher and copyright metadata and WQAC validates ISBN',()=>{
 assert.match(html,/id="promptISBN" inputmode="text" maxlength="17"/);
 assert.match(html,/IngramSpark distribution and Lulu Retail Distribution require a valid ISBN; Lulu Bookstore-only sales do not/);
 assert.match(html,/id="promptPublisher"/);
 assert.match(html,/id="promptCopyrightYear"/);
 assert.match(html,/isbn10=/);
 assert.match(html,/isbn13=/);
 assert.match(html,/ISBN_REQUIRED_OR_INVALID/);
 assert.match(html,/ISBN_INVALID/);
 assert.match(html,/Choose an IngramSpark ebook, paperback or hardcover format/);
 assert.match(html,/Choose a Lulu ebook, paperback or hardcover format/);
});
test('WQAC UI accurately labels the current check as a structural baseline, not an independent auditor',()=>{
 assert.match(html,/WQAC structural baseline inspection/);
 assert.match(html,/It is not an independent auditor/);
});
test('WQAC Integrity Charter is visible and establishes non-overridable fail-closed release authority',()=>{
 const start=html.indexOf('id="wqacIntegrityCharter"');
 const end=html.indexOf('</div></div>',start);
 const charter=html.slice(start,end>start?end:start+6000);
 assert.ok(start>=0,'WQAC charter must be present');
 for(const phrase of ['WQAC is the final internal authority','Truth before completion','Provenance for claims','Originality and rights','Author control','Traceable decisions','Fail closed','Specialist boundaries','Platform specificity','Invalidate stale evidence','Separate workflow from approval','withhold publication clearance']) assert.ok(charter.includes(phrase),'Missing charter rule: '+phrase);
});
test('WQAC adds source URL, duplicate-source and short-draft checks without claiming semantic validation',()=>{
 assert.match(html,/INVALID_SOURCE_URL/);
 assert.match(html,/DUPLICATE_SOURCE_URL/);
 assert.match(html,/SHORT_DRAFT/);
 assert.match(html,/FIXME/);
 assert.match(html,/truth, originality, plagiarism, legal rights, specialist accuracy, accessibility or publisher acceptance/);
 assert.match(core,/full platform-specific QAC validation is not implemented/);
});
test('User Guide accurately documents voice, install and QAC release limitations',()=>{
 assert.ok(guide.includes('The app header now uses the exact owner-approved 500 × 500 Writheon logo'));
 assert.ok(guide.includes('installable PWA preview'));
 assert.ok(guide.includes('does not provide a general Android TTS permission prompt'));
 assert.ok(guide.includes('withholds the final completion and publication-clearance state until full platform-specific QAC validation is implemented and passed'));
 assert.ok(guide.includes('Georgia at 12.5 pt'));
});
test('Writheon header uses the exact owner-approved brand artwork',()=>{
 const header=html.match(/<header class="app-header">[\s\S]*?<\/header>/)?.[0]||'';
 assert.ok(header,'Writheon header must exist');
 assert.match(header,/brand-emblem-slot/);
 assert.match(header,/src="assets\/writheon-logo-master\.png"/);
 assert.doesNotMatch(header,/writheon-emblem\.png|writheon-symbol\.svg/);
 assert.match(html,/FINAL_HOME_ICON_APPROVED=true/);
});
test('PWA manifest and offline shell include the approved brand artwork and install icons',()=>{
 const manifest=JSON.parse(fs.readFileSync(new URL('../manifest.webmanifest',import.meta.url),'utf8'));
 assert.equal(manifest.display,'standalone');
 assert.equal(manifest.icons.length,3);
 assert.ok(manifest.icons.some(icon=>icon.purpose==='maskable'));
 assert.match(sw,/writheon-shell-\d+\.\d+\.\d+/);
 assert.match(sw,/assets\/writheon-logo-master\.png/);
 assert.match(sw,/icons\/writheon-icon-192\.png/);
 assert.match(sw,/icons\/writheon-icon-maskable-512\.png/);
 assert.doesNotMatch(sw,/writheon-emblem\.png/);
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

test('workflow pages receive functional Save Progress and Save & Continue controls',()=>{
 assert.match(core,/id='w15StageActionBar'/);
 assert.match(core,/saveCurrentStageData\(stage,false\)/);
 assert.match(core,/saveCurrentStageData\(stage,true\)/);
 assert.match(core,/textContent='Save progress'/);
 assert.match(core,/textContent='Save & Continue'/);
 assert.match(core,/window\.w15Continue\(\)/);
 assert.match(core,/if\(result\.continue===false\)/);
 assert.match(core,/wrappedShowPage/);
 assert.match(core,/function renderStageActionBar\(\)/);
});


test('Prompt-to-Publishing enforces a hard 30,000-word plan ceiling and stops safely on draft overrun',()=>{
 assert.match(html,/Math\.min\(30000,Math\.max\(1000,Number\(document\.getElementById\('promptWords'\)\.value\)\|\|30000\)\)/);
 assert.match(html,/maximumWords:cap/);
 assert.match(html,/if\(currentWords>Number\(p\.production\.maximumWords\|\|p\.wordTarget\|\|30000\)\)/);
 assert.match(html,/word-limit-review/);
 assert.match(html,/stopped rather than deleting or silently truncating text/);
});
test('Voice Studio uses only installed device voices and does not expose simulated voice-style presets',()=>{
 assert.match(html,/(?:speechSynthesis|synth)\.getVoices\(\)/,'voice choices must come directly from the browser/Android device TTS engine');
  assert.match(html,/voiceURI\|\|v\.name/,'selected voices must be stored by their stable device voice URI when available');
  assert.match(html,/synth\.speak\(utterance\)/,'narration must use the native speech synthesis engine');
 assert.match(html,/voiceschanged/);
 assert.match(html,/Refresh voices from my phone/);
 const voiceStart=html.indexOf('<section id="page-voice"');
 const voiceEnd=html.indexOf('</section>',voiceStart);
 const voiceSection=html.slice(voiceStart,voiceEnd);
 assert.ok(voiceStart>=0&&voiceEnd>voiceStart,'Voice Studio section must exist');
 assert.doesNotMatch(voiceSection,/voiceStyle|saveVoiceStyle/);
 assert.doesNotMatch(html,/function directionPrefix\(/);
 assert.doesNotMatch(html,/utterance\.pitch=/);
 assert.match(html,/db\.bookVoicePreference/);
 assert.match(html,/db\.guideVoicePreference/);
 // Legacy projects may contain old voice identities only in the migration guard; they are normalized to the neutral device default.
 assert.match(html,/\['autumn','diana','hannah','austin','daniel','troy'\]\.includes\(p\.voice\.name\)\)p\.voice\.name='system-default'/);
 assert.doesNotMatch(core,/provider:'groq-orpheus'|name:'hannah'|name:'autumn'|name:'diana'/);
});

test('every app button is actionable and install waits for browser readiness',()=>{
 const buttons=[...html.matchAll(/<button\b([^>]*)>/gi)].map(match=>match[1]);
 const unhandled=buttons.filter(attrs=>!/\bonclick\s*=/.test(attrs)&&!/\btype\s*=\s*["']submit["']/i.test(attrs)&&!/\bid\s*=\s*["']installAppBtn["']/i.test(attrs));
 assert.deepEqual(unhandled,[],'no active button is missing an inline action');
 const install=buttons.find(attrs=>/\bid\s*=\s*["']installAppBtn["']/i.test(attrs));
 assert.ok(install,'the PWA install control is present');
 assert.match(install,/\bdisabled\b/,'install control starts disabled until the browser reports install readiness');
 assert.match(install,/onclick="installWritheon\(\)"/,'install control must invoke its working prompt handler when enabled');
 assert.match(html,/FINAL_HOME_ICON_APPROVED=true/,'the install gate is enabled only after approved artwork is embedded');
 assert.match(html,/beforeinstallprompt/,'the app waits for the browser install event before enabling the button');
 const runtime=html+'\n'+core;
 const defined=new Set([...runtime.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\(/g)].map(match=>match[1]));
 for(const match of runtime.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g))defined.add(match[1]);
 for(const match of runtime.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=/g))defined.add(match[1]);
 const nativeRoots=new Set(['document','location','window','event','this','WritheonNotifications']);
 for(const attrs of buttons){
  const handler=attrs.match(/\bonclick\s*=\s*["']([^"']*)["']/i)?.[1];
  if(!handler)continue;
  const first=handler.trim().match(/^([A-Za-z_$][\w$]*)\s*\(/);
  if(first&&!nativeRoots.has(first[1]))assert.ok(defined.has(first[1]),'button handler '+first[1]+' must resolve to a loaded app/core function');
 }
});
