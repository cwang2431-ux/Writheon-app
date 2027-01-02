
import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const inlineScripts = [...source.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
const js = inlineScripts.map(match => match[1]).find(code => code.includes('function buildWQACReport')) || '';

function getFunction(name, extra={}) {
  const line = js.split('\n').find(x => x.startsWith(`function ${name}(`));
  assert.ok(line, `function ${name} exists in app source`);
  const context = vm.createContext({ ...extra, Date, Object, String, Number, Math, Array });
  return vm.runInContext(`${line}; ${name}`, context);
}

test('WQAC baseline blocks a project with no planned chapters', () => {
  const check = getFunction('buildWQACReport');
  const result = check({ title:'Test', author:'Author', audience:'Readers', chapters:[], sections:{}, sources:[] });
  assert.equal(result.status, 'blocked');
  assert.ok(result.findings.some(x => x.code === 'NO_CHAPTERS'));
});

test('WQAC baseline flags missing audience as a major review item', () => {
  const check = getFunction('buildWQACReport');
  const result = check({ title:'Test', author:'Author', audience:'', chapters:[{title:'Chapter 1',body:'A completed draft.'}], sections:{}, sources:[] });
  assert.equal(result.status, 'needs-review');
  assert.ok(result.findings.some(x => x.code === 'AUDIENCE'));
});

test('WQAC baseline only reports baseline-passed when no major/critical structural finding remains', () => {
  const check = getFunction('buildWQACReport');
  const result = check({ title:'Test', author:'Author', audience:'Readers', chapters:[{title:'Chapter 1',body:'Completed chapter text.'}], sections:{copyright:{body:'Copyright details supplied by author.'}}, sources:[] });
  assert.equal(result.status, 'baseline-passed');
  assert.ok(result.findings.every(x => x.severity === 'informational'));
});

test('WQAC rejects unsafe source URL schemes and flags duplicate source links',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Test',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'A sufficiently complete chapter draft with several sentences for review.'}],sections:{copyright:{body:'Author supplied copyright notice.'}},sources:[{title:'Unsafe source',url:'javascript:alert(1)'}]};
 const unsafe=check(base);
 assert.ok(unsafe.findings.some(x=>x.code==='INVALID_SOURCE_URL'&&x.severity==='major'));
 const duplicate=check({...base,sources:[{title:'Source one',url:'https://example.org/source'},{title:'Source two',url:'https://example.org/source/'}]});
 assert.ok(duplicate.findings.some(x=>x.code==='DUPLICATE_SOURCE_URL'&&x.severity==='review'));
});
test('WQAC marks very short drafts as informational and catches FIXME placeholders',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Test',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'A short draft.'}],sections:{copyright:{body:'Author supplied copyright notice.'}},sources:[]};
 const short=check(base);
 assert.equal(short.status,'baseline-passed');
 assert.ok(short.findings.some(x=>x.code==='SHORT_DRAFT'&&x.severity==='informational'));
 const placeholder=check({...base,chapters:[{title:'Chapter 1',body:'FIXME: verify this claim.'}]});
 assert.ok(placeholder.findings.some(x=>x.code==='UNRESOLVED_PLACEHOLDER'&&x.severity==='major'));
});
test('secure AI routing maps Groq paths to the configured Worker and strips the provider secret', () => {
  const state = { ai:{ key:'must-not-be-sent', model:'test-model' }, integrations:{ aiMode:'worker', gatewayUrl:'https://worker.example', gatewayToken:'personal-token' } };
  const route = getFunction('aiEndpoint', { db:state });
  const options = getFunction('aiRequestOptions', { db:state, Headers });
  assert.equal(route('https://api.groq.com/openai/v1/chat/completions'), 'https://worker.example/api/groq/openai/v1/chat/completions');
  const prepared = options({ headers:{ Authorization:'Bearer must-not-be-sent', 'Content-Type':'application/json' } });
  const h = new Headers(prepared.headers);
  assert.equal(h.has('Authorization'), false);
  assert.equal(h.get('X-Writheon-Token'), 'personal-token');
});

test('direct AI mode retains the direct provider Authorization header', () => {
  const state = { ai:{ key:'direct-test-key' }, integrations:{ aiMode:'direct' } };
  const options = getFunction('aiRequestOptions', { db:state, Headers });
  const prepared = options({ headers:{ Authorization:'Bearer direct-test-key' } });
  assert.equal(new Headers(prepared.headers).get('Authorization'), 'Bearer direct-test-key');
});

const coreSource = await readFile(new URL('../writheon-core-1.5.0.js', import.meta.url), 'utf8');

test('orchestration module parses as valid JavaScript before browser execution',()=>{
 try { new vm.Script(coreSource,{filename:'writheon-core-1.5.0.js'}); }
 catch(error) { throw new Error(error.stack); }
});
function getCoreFunction(name, extra={}) {
  const line = coreSource.split('\n').find(x => x.startsWith(`function ${name}(`));
  assert.ok(line, `function ${name} exists in core source`);
  const context = vm.createContext({ ...extra, Date, Object, String, Number, Math, Array });
  return vm.runInContext(`${line}; ${name}`, context);
}

test('WQAC validates supplied ISBN-10/13 checksums for IngramSpark and Lulu profiles',async()=>{
 const indexSource=await readFile(new URL('../index.html',import.meta.url),'utf8');
 const scripts=[...indexSource.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(match=>match[1]);
 const script=scripts.find(value=>value.includes('function buildWQACReport'));
 assert.ok(script,'WQAC inline script exists');
 const line=script.split('\n').find(value=>value.startsWith('function buildWQACReport('));
 const check=new Function(line+'; return buildWQACReport;')();
 const base={title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter',body:'A short chapter draft.'}],sections:{copyright:{body:'Copyright.'}},sources:[],publishingProfile:{destination:'ingramspark',selectedOutputFormat:'IngramSpark ebook'}};
 const valid13=check({...base,publishingProfile:{...base.publishingProfile,isbn:'978-0-306-40615-7'}});
 const invalid13=check({...base,publishingProfile:{...base.publishingProfile,isbn:'978-0-306-40615-8'}});
 const valid10=check({...base,publishingProfile:{...base.publishingProfile,destination:'lulu',selectedOutputFormat:'Lulu ebook',isbn:'0-306-40615-2'}});
 assert.equal(valid13.findings.some(item=>item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 assert.equal(invalid13.findings.some(item=>item.code==='ISBN_REQUIRED_OR_INVALID'),true);
 assert.equal(valid10.findings.some(item=>item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 const luluBase={...base,publishingProfile:{destination:'lulu',selectedOutputFormat:'Lulu ebook',luluDistributionChannel:'bookstore-only',isbn:''}};
 const bookstore=check(luluBase);
 assert.equal(bookstore.findings.some(item=>item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 assert.equal(bookstore.findings.some(item=>item.code==='LULU_DISTRIBUTION_CHANNEL_REQUIRED'),false);
 const noChannel=check({...luluBase,publishingProfile:{...luluBase.publishingProfile,luluDistributionChannel:''}});
 assert.equal(noChannel.findings.some(item=>item.code==='LULU_DISTRIBUTION_CHANNEL_REQUIRED'),true);
 const retailProfile={destination:'lulu',selectedOutputFormat:'Lulu ebook',luluDistributionChannel:'retail-distribution',isbn:'978-0-306-40615-7',publisherName:'Example Press',copyrightYear:'2026'};
 const retail=check({...base,publishingProfile:retailProfile,sections:{copyright:{body:'Copyright 2026 Example Press. ISBN: 978-0-306-40615-7'}}});
 assert.equal(retail.findings.some(item=>item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 assert.equal(retail.findings.some(item=>item.code==='LULU_COPYRIGHT_METADATA_INCOMPLETE'),false);
});
test('Production Readiness reports cached publisher rules requiring manual review',()=>{
 const start=coreSource.indexOf('function buildProductionReadinessReport(pj,sourceEventId=null){');
 const end=coreSource.indexOf('\nwindow.w15BuildProductionReadinessReport',start);
 assert.ok(start>=0&&end>start,'production readiness report builder is present');
 const fingerprint=()=> 'stable';
 const activeStages=()=>[];
 const ensure=project=>({core:project.core});
 const build=new Function('ensure','bookSectionsFingerprint','editingFingerprint','interiorDesignFingerprint','paginationFingerprint','coverDesignFingerprint','activeStages','stageCheck','productionReadinessFingerprint','now',coreSource.slice(start,end)+'; return buildProductionReadinessReport;')(ensure,fingerprint,fingerprint,fingerprint,fingerprint,fingerprint,activeStages,()=>({ok:true,msg:'ok'}),fingerprint,()=> '2026-12-30T00:00:00.000Z');
 const project={publishingProfile:{destination:'ingramspark',selectedOutputFormat:'IngramSpark ebook'},core:{quality:{lastRun:{status:'baseline-passed',projectFingerprint:'stable'}},bookSections:{lastReview:{fingerprint:'stable',blockingFindingCount:0}},editing:{lastReview:{fingerprint:'stable',blockingFindingCount:0}},interiorDesign:{lastReview:{fingerprint:'stable',blockingFindingCount:0}},pagination:{lastReview:{fingerprint:'stable',blockingFindingCount:0}},coverDesign:{lastReview:{fingerprint:'stable',blockingFindingCount:0}},registry:{publishingStandardsReview:{destination:'ingramspark',selectedOutputFormat:'IngramSpark ebook',staleRuleCount:0,additionalReviewCount:2}}}};
 const report=build(project);
 assert.equal(report.status,'review-required');
 assert.ok(report.findings.some(item=>item.code==='PUBLISHING_RULES_REQUIRE_REVIEW'&&item.severity==='review'));
 assert.ok(report.findings.some(item=>item.message.includes('2 cached publisher rules require manual review')));
});
test('Publishing Standards handler routes IngramSpark and Lulu ebook profiles to ebook rules',()=>{
 const start=coreSource.indexOf("departmentHandlers['publishing-standards']=function(event,pj){");
 const end=coreSource.indexOf("\ndepartmentHandlers['character-development']",start);
 assert.ok(start>=0&&end>start,'publishing standards handler is present');
 const rules=[
  {id:'ingram-ebook-files',platform:'IngramSpark',product:'Ebook',status:'official-cached-review-required',verified:'2026-12-30',source:'https://www.ingramspark.com/plan-your-book/ebooks',requirement:'EPUB and JPG.'},
  {id:'lulu-ebook-epub',platform:'Lulu',product:'Ebook',status:'official-cached-review-required',verified:'2026-12-30',source:'https://help.lulu.com/en/support/solutions/articles/64000255463',requirement:'EPUBCheck v5.'}
 ];
 const handlers={};
 const ensure=project=>{project.core=project.core||{};project.core.registry=project.core.registry||{};return {core:project.core};};
 const now=()=> '2026-12-30T00:00:00.000Z';
 const handler=new Function('departmentHandlers','ensure','RULES','now',coreSource.slice(start,end)+'; return departmentHandlers[\'publishing-standards\'];')(handlers,ensure,rules,now);
 for(const [destination,format] of [['ingramspark','IngramSpark ebook'],['lulu','Lulu ebook']]){
  const project={publishingProfile:{destination,selectedOutputFormat:format},core:{}};
  const result=handler({id:'test-'+destination},project);
  assert.equal(result.status,'completed');
  assert.deepEqual(result.details.products,['Ebook']);
  assert.equal(result.details.ruleCount,1);
 }
});
test('workflow ensure safely repairs a project with a missing stages array', () => {
  const ensure = getCoreFunction('ensure', {
    VERSION:'1.5.0',
    STAGES:[{id:'brief',label:'Brief',page:'brief',kind:'brief'}],
    RULES:[],
    now:()=> '2026-12-26T00:00:00.000Z'
  });
  const project = { core:{ workflow15:{ current:'brief' } } };
  ensure(project);
  assert.equal(project.core.workflow15.stages.length, 1);
  assert.equal(project.core.workflow15.stages[0].id, 'brief');
  assert.deepEqual(Object.keys(project.core.integrity), []);
  assert.deepEqual(Object.keys(project.core.metadata), [], 'metadata is initialized for offline publishing-profile saves');
});


test('department event routing targets executable teams while dependencies track manuscript changes',()=>{
 const route=getCoreFunction('departmentConsumers');
 assert.ok(route('stage-completed','workflow-engine').includes('next-department'));
 assert.ok(route('character-saved','character-development').includes('character-development'));
 assert.ok(route('character-saved','character-development').includes('narrative-architecture'));
 assert.ok(route('character-saved','character-development').includes('manuscript'),'manuscript is explicitly tracked as a manual workspace assignment');
 assert.ok(route('character-deleted','character-development').includes('editing'));
 assert.ok(route('publishing-profile-saved','publishing-standards').includes('export'));
 assert.ok(route('qac-run','QAC').includes('sheriff'));
});
test('department event publication creates a sequenced, bounded handoff record in project memory',()=>{
 const stages=[{id:'brief',label:'Brief',page:'brief',kind:'brief'}];
 const ensure=getCoreFunction('ensure',{VERSION:'1.5.0',STAGES:stages,RULES:[],now:()=> '2026-12-26T00:00:00.000Z'});
 const publish=getCoreFunction('publishDepartmentEvent',{ensure,now:()=> '2026-12-26T00:00:00.000Z',departmentConsumers: getCoreFunction('departmentConsumers')});
 const project={};
 const event=publish(project,'manuscript.chapter.saved','manuscript','Chapter saved',{chapterId:'c1'});
 assert.equal(event.sequence,1);
 assert.equal(event.status,'queued');
 assert.ok(event.deliveries.length>0);
 assert.ok(event.deliveries.every(delivery=>delivery.status==='queued'));
 assert.ok(event.consumers.includes('project-memory'));
 assert.equal(project.core.departmentNetwork.events[0].id,event.id);
});


test('audit logging writes to the nested project core and records a department event',()=>{
 const stages=[{id:'brief',label:'Brief',page:'brief',kind:'brief'}];
 const ensure=getCoreFunction('ensure',{VERSION:'1.5.0',STAGES:stages,RULES:[],now:()=> '2026-12-26T00:00:00.000Z'});
 const consumers=getCoreFunction('departmentConsumers');
 const publish=getCoreFunction('publishDepartmentEvent',{ensure,now:()=> '2026-12-26T00:00:00.000Z',departmentConsumers:consumers});
 const log=getCoreFunction('log',{ensure,now:()=> '2026-12-26T00:00:00.000Z',departmentConsumers:consumers,publishDepartmentEvent:publish});
 const project={};
 log(project,'stage-completed','workflow-engine','Brief completed');
 assert.equal(project.core.registry.audit.length,1);
 assert.equal(project.core.departmentNetwork.events.length,1);
 assert.equal(project.core.departmentNetwork.events[0].message,'Brief completed');
 assert.ok(project.core.departmentNetwork.events[0].deliveries.length>0);
 assert.ok(project.core.departmentNetwork.events[0].deliveries.every(delivery=>delivery.status==='queued'));
 assert.equal(project.core.departmentNetwork.events[0].details.auditEntryId,project.core.registry.audit[0].id);
});

test('activeStages reads the nested workflow record and initializes a new project safely',()=>{
 const stages=[{id:'brief',label:'Brief',page:'brief',kind:'brief'},{id:'characters',label:'Characters',page:'characters',kind:'characters'}];
 const ensure=getCoreFunction('ensure',{VERSION:'1.5.0',STAGES:stages,RULES:[],now:()=> '2026-12-26T00:00:00.000Z'});
 const activeStages=getCoreFunction('activeStages',{ensure,STAGES:stages});
 const project={type:'Nonfiction book',idea:''};
 const active=activeStages(project);
 assert.equal(active.length,1);
 assert.equal(active[0].id,'brief');
 assert.equal(project.core.workflow15.stages.length,2);
 const fictionProject={type:'Fiction book',idea:''};
 assert.equal(activeStages(fictionProject).length,2,'fiction projects retain the character stage');
});


test('legacy saved Groq key selects direct mode when no connection mode was previously saved',()=>{
 const resolve=getFunction('resolveAIMode');
 assert.equal(resolve({}, {key:'legacy-groq-key'}),'direct');
 assert.equal(resolve({}, {key:''}),'worker');
});

test('an explicitly saved gateway or direct mode is respected during migration',()=>{
 const resolve=getFunction('resolveAIMode');
 assert.equal(resolve({aiMode:'worker'}, {key:'legacy-groq-key'}),'worker');
 assert.equal(resolve({aiMode:'direct'}, {key:''}),'direct');
});


test('WQAC flags unresolved drafting placeholders and repeated long paragraphs',()=>{
 const check=getFunction('buildWQACReport');
 const repeated='This is a deliberately long paragraph that appears twice in the manuscript and should be reviewed for accidental duplication.';
 const result=check({title:'Test',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:repeated+'\n\n'+repeated+'\n\nTODO: add the missing example.'}],sections:{copyright:{body:'Copyright details supplied by author.'}},sources:[]});
 assert.ok(result.findings.some(x=>x.code==='UNRESOLVED_PLACEHOLDER'));
 assert.ok(result.findings.some(x=>x.code==='DUPLICATE_PARAGRAPH'));
 assert.ok(result.checks>11);
});

test('WQAC flags duplicate chapter titles and incomplete source records',()=>{
 const check=getFunction('buildWQACReport');
 const result=check({title:'Test',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'A complete first chapter.'},{title:'Chapter 1',body:'A complete second chapter.'}],sections:{copyright:{body:'Copyright details supplied by author.'}},sources:[{author:'Author'}]});
 assert.ok(result.findings.some(x=>x.code==='DUPLICATE_CHAPTER_TITLE'));
 assert.ok(result.findings.some(x=>x.code==='INCOMPLETE_SOURCE_RECORD'));
});


test('character and narrative changes invalidate all downstream review stages',()=>{
 const graphMatch=coreSource.match(/const DEPENDENCY_GRAPH=(\{[\s\S]*?\n\});/);
 assert.ok(graphMatch,'dependency graph is present');
 const graph=vm.runInNewContext('('+graphMatch[1]+')');
 assert.deepEqual(Array.from(graph['character-bible']),['characters','manuscript','editing','interior','pagination','cover','quality','export']);
 assert.deepEqual(Array.from(graph['narrative-architecture']),['characters','manuscript','editing','interior','pagination','cover','quality','export']);
 assert.match(coreSource,/w15MarkDependency\('character-bible',\{/);
 assert.match(coreSource,/w15MarkDependency\('narrative-architecture',\{/);
 const stages=['characters','manuscript','editing','interior','pagination','cover','quality','export'].map(id=>({id,status:'completed',userAttested:true}));
 const project={core:{workflow15:{stages},registry:{dependencies:[],dependencySequence:0},departmentNetwork:{sequence:0,events:[]}}};
 const sandbox={window:{},Date,Math,JSON,String,Number,Array, p:()=>project,ensure:p=>{p.core.registry.dependencies??=[];p.core.departmentNetwork??={sequence:0,events:[]};return p;},now:()=> '2026-12-27T00:00:00.000Z',log:()=>{},persist15:()=>{},render:()=>{}};
 const markSource=coreSource.match(/window\.w15MarkDependency=function\(kind,detail\)\{[\s\S]*?\n\};/);
 assert.ok(markSource,'dependency invalidation entry point is present');
 vm.runInNewContext(graphMatch[0]+'\n'+markSource[0],sandbox);
 const result=sandbox.window.w15MarkDependency('character-bible',{change:'test'});
 assert.equal(result.ok,true);
 assert.deepEqual(Array.from(result.affected),['characters','manuscript','editing','interior','pagination','cover','quality','export']);
 assert.ok(stages.every(stage=>stage.status==='needs-review'));
 assert.ok(stages.every(stage=>stage.userAttested===false || !['frontback','editing','interior','pagination','cover'].includes(stage.id)));
});


test('every declared dependency invalidation call maps to a registered dependency graph key',()=>{
 const graphMatch=coreSource.match(/const DEPENDENCY_GRAPH=(\{[\s\S]*?\n\});/);
 assert.ok(graphMatch,'dependency graph is present');
 const graph=vm.runInNewContext('('+graphMatch[1]+')');
 const callKinds=[...source.matchAll(/w15MarkDependency\(['"]([^'"]+)['"]/g),...coreSource.matchAll(/w15MarkDependency\(['"]([^'"]+)['"]/g)].map(match=>match[1]);
 assert.ok(callKinds.length>0,'dependency invalidation call sites are present');
 for(const kind of callKinds) assert.ok(Array.isArray(graph[kind]),'dependency type '+kind+' must have an explicit downstream graph');
});


test('final completion gate accepts the QAC engine successful baseline status',()=>{
 const notices=[];
 const completion=getCoreFunction('w15Completion',{
  hasFullPlatformQacApproval:getCoreFunction('hasFullPlatformQacApproval'),
  activeStages:()=>[{id:'brief',status:'completed'},{id:'quality',status:'completed'}],
  notify:(title,message)=>notices.push({title,message}),
  log:()=>{},
  persist15:()=>{},
  render:()=>{},
  now:()=> '2026-12-27T00:00:00.000Z'
 });
 const project={core:{quality:{lastRun:{status:'baseline-passed'},fullPlatformValidation:true},workflow15:{completionNotified:false}}};
 completion(project);
 assert.equal(project.core.workflow15.completionNotified,true,'baseline-passed is the successful status emitted by buildWQACReport');
 assert.equal(project.core.workflow15.completedAt,'2026-12-27T00:00:00.000Z');
 assert.ok(notices.some(item=>item.title==='Project completed'),'successful final gate announces completion');
});

test('final completion gate remains blocked until full platform validation exists',()=>{
 const notices=[];
 const completion=getCoreFunction('w15Completion',{
  hasFullPlatformQacApproval:getCoreFunction('hasFullPlatformQacApproval'),
  activeStages:()=>[{id:'brief',status:'completed'}],
  notify:(title,message)=>notices.push({title,message}),
  log:()=>{},
  persist15:()=>{},
  render:()=>{},
  now:()=> '2026-12-27T00:00:00.000Z'
 });
 const project={core:{quality:{lastRun:{status:'baseline-passed'},fullPlatformValidation:false},workflow15:{completionNotified:false}}};
 completion(project);
 assert.equal(project.core.workflow15.completionNotified,false,'structural baseline alone cannot claim publication readiness');
 assert.ok(notices.some(item=>item.title==='Final approval unavailable'));
});


test('shared QAC release predicate requires the actual baseline status and full platform validation',()=>{
 const approved=getCoreFunction('hasFullPlatformQacApproval');
 assert.equal(approved({quality:{lastRun:{status:'baseline-passed'},fullPlatformValidation:true}}),true);
 assert.equal(approved({quality:{lastRun:{status:'baseline-passed'},fullPlatformValidation:false}}),false,'structural baseline is not platform approval');
 assert.equal(approved({quality:{lastRun:{status:'passed'},fullPlatformValidation:true}}),false,'unknown status must not be treated as the QAC engine success state');
 assert.equal(approved({quality:{lastRun:{status:'needs-review'},fullPlatformValidation:true}}),false);
 assert.equal(approved({}),false);
});


test('quality workflow stage uses the shared full-platform QAC approval rule',()=>{
 const check=getCoreFunction('stageCheck',{hasFullPlatformQacApproval:core=>core?.quality?.lastRun?.status==='baseline-passed'&&core?.quality?.fullPlatformValidation===true});
 const project={core:{quality:{lastRun:{status:'baseline-passed'},fullPlatformValidation:true}}};
 const stage={kind:'quality'};
 assert.equal(check(project,stage).ok,true);
 project.core.quality.fullPlatformValidation=false;
 assert.equal(check(project,stage).ok,false,'a structural baseline alone cannot complete the quality stage');
});


test('department event routing accepts registered handlers and explicit manual workspaces only',()=>{
 const functionMatch=coreSource.match(/function departmentConsumers\(type,actor\)\{([\s\S]*?)\nfunction syncDepartmentEventStatus/);
 assert.ok(functionMatch,'department consumer routing function exists');
 const mapMatch=functionMatch[1].match(/let map=(\{[\s\S]*?\});/);
 assert.ok(mapMatch,'department consumer routing map exists');
 const fallbackMatch=functionMatch[1].match(/return map\[type\]\|\|([^;]+);/);
 assert.ok(fallbackMatch,'department consumer fallback exists');
 const manualMatch=coreSource.match(/const MANUAL_WORKSPACE_CONSUMERS=new Set\((\[[\s\S]*?\])\)/);
 assert.ok(manualMatch,'manual workspace consumers are explicitly registered');
 const map=vm.runInNewContext('('+mapMatch[1]+')');
 const manual=vm.runInNewContext(manualMatch[1]);
 const registered=[...coreSource.matchAll(/departmentHandlers\[['"]([^'"]+)['"]\]\s*=/g)].map(item=>item[1]);
 for(const [eventType,consumers] of Object.entries(map)){
  for(const consumer of consumers) assert.ok(registered.includes(consumer)||manual.includes(consumer),eventType+' must route only to an executable handler or an explicit manual workspace: '+consumer);
 }
 assert.match(fallbackMatch[1],/departmentHandlers\[consumer\]/,'fallback routing accepts dynamically registered executable handlers');
 assert.match(fallbackMatch[1],/MANUAL_WORKSPACE_CONSUMERS\.has\(consumer\)/,'fallback routing accepts only registered manual workspaces');
});


test('unknown event types route registered handlers and manual workspaces but reject unknown actors',()=>{
 const handlers=Object.create(null);handlers['runtime-department']=async()=>({status:'completed'});
 const manual=new Set(['book-director']);
 const route=getCoreFunction('departmentConsumers',{departmentHandlers:handlers,MANUAL_WORKSPACE_CONSUMERS:manual});
 assert.deepEqual(Array.from(route('runtime-custom-event','runtime-department')),['runtime-department','project-memory']);
 assert.deepEqual(Array.from(route('runtime-custom-event','book-director')),['book-director','project-memory']);
 assert.deepEqual(Array.from(route('runtime-custom-event','unregistered-department')),['project-memory']);
 assert.deepEqual(Array.from(route('runtime-custom-event','project-memory')),['project-memory'],'project memory is never duplicated');
});


test('next-department handoffs disclose every required handler for compound stages',()=>{
 const handlerMatch=coreSource.match(/departmentHandlers\['next-department'\]=(function\(event,pj\)\{[\s\S]*?\n\});\ndepartmentHandlers\['project-memory'\]/);
 assert.ok(handlerMatch,'next-department handler is available for direct contract testing');
 const handlers=Object.create(null);
 for(const id of ['character-development','narrative-architecture','quality-control','sheriff'])handlers[id]=()=>({});
 const handler=vm.runInNewContext('('+handlerMatch[1]+')',{
  ensure:project=>({core:project.core}),
  activeStages:project=>project.core.workflow15.stages,
  stageCheck:()=>({ok:true,msg:'All stage prerequisites are present.'}),
  hasFullPlatformQacApproval:()=>false,
  departmentHandlers:handlers,
  now:()=> '2026-12-27T00:00:00.000Z'
 });
 for(const item of [
  {id:'characters',expected:['character-development','narrative-architecture']},
  {id:'quality',expected:['quality-control','sheriff']}
 ]){
  const project={core:{workflow15:{stages:[{id:item.id,label:item.id,status:'pending'}]}}};
  const result=handler({id:'event-'+item.id,type:'stage-completed'},project);
  assert.equal(result.status,'completed');
  assert.deepEqual(Array.from(result.details.requiredHandlers),item.expected);
  assert.deepEqual(Array.from(result.details.missingHandlers),[]);
  assert.equal(result.details.allHandlersRegistered,true);
  assert.equal(result.details.readiness,'ready');
 }
});


test('pagination approval requires a completed author-confirmed Interior Design stage',()=>{
 const check=getCoreFunction('stageCheck',{
  paginationFingerprint:()=> 'pagination-fingerprint',
  interiorDesignFingerprint:()=> 'interior-fingerprint',
  coverDesignFingerprint:()=> 'cover-fingerprint',
  editingFingerprint:()=> 'editing-fingerprint',
  bookSectionsFingerprint:()=> 'sections-fingerprint',
  hasFullPlatformQacApproval:()=>false
 });
 const project={chapters:[{title:'Chapter 1',body:'Text'}],core:{workflow15:{stages:[{id:'interior',status:'pending',userAttested:false}]},pagination:{lastReview:{fingerprint:'pagination-fingerprint',blockingFindingCount:0}}}};
 const stage={id:'pagination',kind:'attest',userAttested:true};
 const blocked=check(project,stage);
 assert.equal(blocked.ok,false);
 assert.match(blocked.msg,/confirm the current Interior Design stage/);
 project.core.workflow15.stages[0].status='completed';
 project.core.workflow15.stages[0].userAttested=true;
 assert.equal(check(project,stage).ok,true);
});

test('cover approval requires a completed author-confirmed Pagination stage',()=>{
 const check=getCoreFunction('stageCheck',{
  paginationFingerprint:()=> 'pagination-fingerprint',
  interiorDesignFingerprint:()=> 'interior-fingerprint',
  coverDesignFingerprint:()=> 'cover-fingerprint',
  editingFingerprint:()=> 'editing-fingerprint',
  bookSectionsFingerprint:()=> 'sections-fingerprint',
  hasFullPlatformQacApproval:()=>false
 });
 const project={chapters:[{title:'Chapter 1',body:'Text'}],core:{workflow15:{stages:[{id:'pagination',status:'needs-review',userAttested:false}]},coverDesign:{lastReview:{fingerprint:'cover-fingerprint',blockingFindingCount:0}}}};
 const stage={id:'cover',kind:'cover',userAttested:true};
 const blocked=check(project,stage);
 assert.equal(blocked.ok,false);
 assert.match(blocked.msg,/confirm the current Pagination and Proofing stage/);
 project.core.workflow15.stages[0].status='completed';
 project.core.workflow15.stages[0].userAttested=true;
 assert.equal(check(project,stage).ok,true);
});

test('pagination and cover evidence fingerprints change when upstream author sign-off is revoked',()=>{
 const fingerprintValue=getCoreFunction('fingerprintValue');
 const pagination=getCoreFunction('paginationFingerprint',{fingerprintValue});
 const cover=getCoreFunction('coverDesignFingerprint',{fingerprintValue});
 const project={title:'Test',author:'Author',chapters:[],sections:{},core:{workflow15:{stages:[{id:'interior',status:'completed',userAttested:true},{id:'pagination',status:'completed',userAttested:true}]},designStudio:{},interiorDesign:{lastReview:{fingerprint:'interior-report'}},pagination:{lastReview:{fingerprint:'pagination-report'}},coverDesign:{lastReview:{fingerprint:'cover-report'}}}};
 const paginationBefore=pagination(project),coverBefore=cover(project);
 project.core.workflow15.stages.find(stage=>stage.id==='interior').userAttested=false;
 assert.notEqual(pagination(project),paginationBefore,'pagination evidence must include Interior Design sign-off');
 project.core.workflow15.stages.find(stage=>stage.id==='interior').userAttested=true;
 project.core.workflow15.stages.find(stage=>stage.id==='pagination').status='needs-review';
 project.core.workflow15.stages.find(stage=>stage.id==='pagination').userAttested=false;
 assert.notEqual(cover(project),coverBefore,'cover evidence must include Pagination sign-off');
});

test('pagination and cover department handlers independently enforce upstream stage confirmation',()=>{
 const paginationStart=coreSource.indexOf("departmentHandlers['pagination']=function(event,pj){");
 const paginationEnd=coreSource.indexOf("\ndepartmentHandlers['cover-design']",paginationStart);
 const coverStart=paginationEnd;
 const coverEnd=coreSource.indexOf("\ndepartmentHandlers['editing']",coverStart);
 assert.ok(paginationStart>=0&&paginationEnd>paginationStart,'pagination handler is present');
 assert.ok(coverEnd>coverStart,'cover handler is present');
 const paginationHandler=coreSource.slice(paginationStart,paginationEnd);
 const coverHandler=coreSource.slice(coverStart,coverEnd);
 assert.match(paginationHandler,/INTERIOR_STAGE_NOT_CONFIRMED/);
 assert.match(paginationHandler,/interiorStage\.status==='completed'&&interiorStage\.userAttested===true/);
 assert.match(coverHandler,/PAGINATION_STAGE_NOT_CONFIRMED/);
 assert.match(coverHandler,/paginationStage\.status==='completed'&&paginationStage\.userAttested===true/);
});

test('WQAC blocks manuscripts over 30000 words including saved book sections',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:Array(29999).fill('word').join(' ')}],sections:{preface:{body:'one two'}},sources:[]};
 const report=check(base);
 assert.equal(report.status,'needs-review');
 assert.equal(report.wordCount,30001);
 assert.ok(report.findings.some(item=>item.code==='MANUSCRIPT_WORD_LIMIT'&&item.severity==='major'));
});

test('WQAC detects numbered citations without a source register and citations beyond the register',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'This claim is supported by a published study [1].'}],sections:{copyright:{body:'Copyright.'}},sources:[]};
 const missing=check(base);
 assert.ok(missing.findings.some(item=>item.code==='NUMBERED_CITATIONS_WITHOUT_REGISTER'&&item.severity==='major'));
 const mapped=check({...base,sources:[{title:'Study one',url:'https://example.org/one'}]});
 assert.equal(mapped.findings.some(item=>item.code==='NUMBERED_CITATIONS_WITHOUT_REGISTER'),false);
 assert.equal(mapped.findings.some(item=>item.code==='UNMAPPED_NUMBERED_CITATION'),false);
 const unmapped=check({...base,chapters:[{title:'Chapter 1',body:'This claim cites sources [1] and [2].'}],sources:[{title:'Study one',url:'https://example.org/one'}]});
 assert.ok(unmapped.findings.some(item=>item.code==='UNMAPPED_NUMBERED_CITATION'&&item.severity==='major'));
});

test('WQAC detects repeated long paragraphs across chapter and saved-section boundaries',()=>{
 const check=getFunction('buildWQACReport');
 const repeated='This is a deliberately repeated paragraph long enough to exceed the review threshold and demonstrate duplicated manuscript content across separate sections.';
 const report=check({title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:repeated},{title:'Chapter 2',body:repeated}],sections:{copyright:{body:'Copyright.'}},sources:[]});
 assert.ok(report.findings.some(item=>item.code==='DUPLICATE_PARAGRAPH'&&item.severity==='major'));
});

test('WQAC flags citation-needed, needs-source and verification placeholders',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'A statement requiring review.'}],sections:{copyright:{body:'Copyright.'}},sources:[]};
 const citation=check({...base,chapters:[{title:'Chapter 1',body:'A claim [CITATION NEEDED].'}]});
 assert.ok(citation.findings.some(item=>item.code==='SOURCE_PLACEHOLDER'&&item.severity==='major'));
 const source=check({...base,chapters:[{title:'Chapter 1',body:'A claim [NEEDS SOURCE].'}]});
 assert.ok(source.findings.some(item=>item.code==='SOURCE_PLACEHOLDER'&&item.severity==='major'));
 const verify=check({...base,chapters:[{title:'Chapter 1',body:'[VERIFY] this statement before release.'}]});
 assert.ok(verify.findings.some(item=>item.code==='UNRESOLVED_PLACEHOLDER'&&item.severity==='major'));
});
test('Prompt-to-Publishing preflights the manuscript budget and preserves saved text on an over-limit response',()=>{
 const draftStart=source.indexOf('async function draftNextChapter()');
 const runStart=source.indexOf('async function runAI()',draftStart);
 assert.ok(draftStart>=0&&runStart>draftStart,'chapter generation and AI apply functions are present');
 const draft=source.slice(draftStart,runStart);
 assert.match(draft,/remainingWords<=0/,'generation stops before starting another AI batch when the manuscript has no remaining budget');
 assert.match(draft,/Math\.min\(plan\.batchTargets\[batchIndex\],batchBudget\.remainingWords\)/,'each batch is clamped to the remaining manuscript word budget');
 const runEnd=source.indexOf('function queueChapterAutosave',runStart);
 assert.ok(runEnd>runStart,'AI chapter apply path is bounded');
 const apply=source.slice(runStart,runEnd);
 const guard=apply.indexOf('if(budget&&!budget.allowed)');
 const assignment=apply.indexOf('c.body=candidateBody');
 assert.ok(guard>=0&&assignment>guard,'the manuscript ceiling is checked before the saved chapter body is replaced');
 assert.match(apply,/previously saved chapter text is preserved/);
 assert.doesNotMatch(apply,/candidateBody\.slice\(/,'over-limit output is rejected, not silently truncated');
});

test('WQAC flags duplicate chapter titles after whitespace and case normalization',()=>{
 const check=getFunction('buildWQACReport');
 const report=check({title:'Book',author:'Author',audience:'Readers',chapters:[
  {title:'Chapter One',body:'First chapter text.'},
  {title:' chapter   one ',body:'Second chapter text.'}
 ],sections:{copyright:{body:'Copyright.'}},sources:[]});
 assert.ok(report.findings.some(item=>item.code==='DUPLICATE_CHAPTER_TITLE'&&item.severity==='major'));
});


test('WQAC reports duplicate chapter titles once without duplicating the same finding',()=>{
 const check=getFunction('buildWQACReport');
 const result=check({title:'Test',author:'Author',audience:'Readers',chapters:[{title:'Repeated',body:'First chapter draft.'},{title:'Repeated',body:'Second chapter draft.'}],sections:{copyright:{body:'Copyright.'}},sources:[]});
 const matches=result.findings.filter(item=>item.code==='DUPLICATE_CHAPTER_TITLE');
 assert.equal(matches.length,1);
 assert.equal(matches[0].severity,'major');
});


test('WQAC validates ISBN checksums and reports one actionable finding for an invalid required ISBN',()=>{
 const check=getFunction('buildWQACReport');
 const base={title:'Book',author:'Author',audience:'Readers',chapters:[{title:'Chapter 1',body:'Manuscript text.'}],sections:{copyright:{body:'Copyright.'}},sources:[]};
 const valid13=check({...base,publishingProfile:{destination:'ingramspark',isbn:'978-0-306-40615-7'}});
 assert.equal(valid13.findings.some(item=>item.code==='ISBN_INVALID'||item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 const valid10=check({...base,publishingProfile:{destination:'ingramspark',isbn:'0-8044-2957-X'}});
 assert.equal(valid10.findings.some(item=>item.code==='ISBN_INVALID'||item.code==='ISBN_REQUIRED_OR_INVALID'),false);
 const invalidRequired=check({...base,publishingProfile:{destination:'ingramspark',isbn:'978-0-306-40615-8'}});
 const isbnFindings=invalidRequired.findings.filter(item=>item.code==='ISBN_INVALID'||item.code==='ISBN_REQUIRED_OR_INVALID');
 assert.equal(isbnFindings.length,1);
 assert.equal(isbnFindings[0].code,'ISBN_REQUIRED_OR_INVALID');
 const invalidOptional=check({...base,publishingProfile:{destination:'kdp',isbn:'978-0-306-40615-8'}});
 assert.ok(invalidOptional.findings.some(item=>item.code==='ISBN_INVALID'));
});
