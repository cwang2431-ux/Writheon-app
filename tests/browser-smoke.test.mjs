import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Writheon loads the dashboard, renders its temporary identity placeholder and reopens from the offline shell on a phone-sized viewport', async () => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) { res.writeHead(403); res.end('Forbidden'); return; }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'allow'});
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  try {
    await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
    await page.waitForFunction(() => document.readyState === 'complete');
    await page.evaluate(() => closeGuide());
    assert.match(await page.title(),/Writheon/);
    assert.equal((await page.locator('.brand-word').innerText()).split('\n')[0],'Writheon');
    assert.equal(await page.locator('.header-emblem').getAttribute('src'),'writheon-symbol.svg');
    assert.equal(await page.locator('#page-dashboard').isVisible(),true,'new sessions open the dashboard');
    const mobileWidth = await page.evaluate(() => ({viewport:window.innerWidth,document:document.documentElement.scrollWidth}));
    assert.ok(mobileWidth.document <= mobileWidth.viewport + 1, `mobile layout overflows horizontally: ${mobileWidth.document}px > ${mobileWidth.viewport}px`);
    await page.evaluate(() => newProject());
    const savedBeforeReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedBeforeReload.projects.length,1,'new project is saved locally');
    assert.equal(savedBeforeReload.projects[0].title,'Untitled project');
    assert.equal(await page.evaluate(() => w15VerifyLocalSave()),true,'the WQAC persistence verifier reads back and confirms the active project snapshot');
    assert.equal(await page.locator('#w15StageActionBar').isVisible(),true,'the active project brief has working stage-level save controls');
    await page.locator('#w15StageActionBar button').filter({hasText:'Save progress'}).click();
    assert.match(await page.locator('#w15StageSaveFeedback').innerText(),/Select a publishing destination and output format/,'the save control reports missing required inputs instead of claiming the stage is saved');
    const failedStageSave = await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key,value) {
        if(key==='writheon_foundation_v01') throw new DOMException('Quota exceeded','QuotaExceededError');
        return original.call(this,key,value);
      };
      try {
        document.getElementById('pTitle').value='Quota Failure Title';
        const wizardBefore=wizard;
        const result = w15SaveCurrentStageData({id:'plan',label:'Book Blueprint'});
        return {ok:result.ok,message:result.message,wizardBefore,wizardAfter:wizard};
      } finally {
        Storage.prototype.setItem = original;
      }
    });
    assert.equal(failedStageSave.ok,false,'a stage save is never reported successful when browser storage rejects the write');
    assert.equal(failedStageSave.wizardAfter,failedStageSave.wizardBefore,'a failed Book Director save does not advance the setup wizard');
    assert.match(failedStageSave.message,/could not be verified in browser storage/i,'failed persistence gives a specific recovery instruction');
    await page.evaluate(() => showPage('promptStudio'));
    await page.locator('#promptDestination').selectOption('amazon-kdp');
    await page.locator('#promptOutputFormat').selectOption({label:'Amazon KDP paperback'});
    const briefStageSave = await page.evaluate(() => w15SaveCurrentStageData({id:'brief',label:'Project brief'}));
    assert.equal(briefStageSave.ok,true,'the brief stage saves and verifies a valid publishing profile');
    const savedPublishingProfile = await page.evaluate(() => project().publishingProfile);
    assert.equal(savedPublishingProfile.destination,'amazon-kdp');
    assert.equal(savedPublishingProfile.selectedOutputFormat,'Amazon KDP paperback');
    await page.evaluate(() => showPage('director'));
    await page.locator('#pTitle').fill('Dependency Title Test');
    await page.locator('#wizardNext').click();
    await page.locator('#wizardNext').click();
    await page.locator('#wizardNext').click();
    await page.locator('#pAuthor').fill('Dependency Author Test');
    await page.locator('#pExtra').click();
    const identityDependencies = await page.evaluate(() => project().core.registry.dependencies.filter(item=>['title','author'].includes(item.kind)).map(item=>({kind:item.kind,change:item.detail?.change})));
    assert.deepEqual(identityDependencies.map(item=>item.kind).sort(),['author','title'],'Book Director title and author edits invalidate downstream publishing work');
    assert.ok(identityDependencies.every(item=>item.change==='book-director-title-saved'||item.change==='book-director-author-saved'),'identity invalidation records the source edit');
    const pdfProof = await page.evaluate(() => {
      const result = WritheonPrintPdf.create({title:'Browser Proof',author:'Test Author',design:{trim:'6 × 9 in'},sections:{},chapters:[{title:'Chapter One',body:'A browser-generated PDF proof.'}]});
      return {type:result.blob.type,size:result.blob.size,productionReady:result.report.productionReady,pageCount:result.report.pageCount};
    });
    assert.equal(pdfProof.type,'application/pdf','browser loads the print PDF engine');
    assert.ok(pdfProof.size>500,'browser engine creates a non-empty PDF');
    assert.equal(pdfProof.productionReady,false,'browser exposes the proof-only status honestly');
    assert.equal(pdfProof.pageCount,2,'browser proof paginates title and chapter pages');

    await page.evaluate(() => showPage('control'));
    assert.equal(await page.locator('#page-control').isVisible(),true,'System & Progress page is visible before interacting with its queue');
    const queuedEvent = await page.evaluate(() => w15EmitDepartmentEvent('qac-run','quality-control','Browser queue lifecycle smoke test'));
    assert.equal(await page.locator('#w15QueueSummary').count(),1,'System & Progress contains a department task queue panel');
    assert.equal(queuedEvent.status,'queued','new department work starts queued');
    await page.locator('#w15QueueSummary button').filter({hasText:'Run project-memory'}).first().click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='project-memory')?.status==='completed',queuedEvent.id);
    const memoryDelivery = await page.evaluate(id => w15GetDepartmentEvents(100).find(event=>event.id===id).deliveries.find(delivery=>delivery.consumer==='project-memory'),queuedEvent.id);
    assert.equal(memoryDelivery.status,'completed','System & Progress Run control executes the registered project-memory handler');
    const inboxEntry = await page.evaluate(id => { const state=JSON.parse(localStorage.getItem('writheon_foundation_v01'));const project=state.projects.find(item=>item.id===state.active);return project.core.metadata.departmentInbox.find(item=>item.eventId===id); },queuedEvent.id);
    assert.ok(inboxEntry,'department event is written into shared project memory');
    const asyncEvent = await page.evaluate(() => {
      w15RegisterDepartmentHandler('async-success-department', async event => {
        await Promise.resolve();
        return {status:'completed',message:'Async handler completed.',details:{eventId:event.id,async:true}};
      });
      return w15EmitDepartmentEvent('async-handler-test','async-success-department','Async handler smoke test');
    });
    const asyncResult = await page.evaluate(async id => await w15RunDepartmentDelivery(id,'async-success-department','async-worker'),asyncEvent.id);
    assert.equal(asyncResult.status,'completed','async department handler is awaited before acknowledgement');
    assert.equal(asyncResult.details.async,true,'async handler result details are retained');
    const blockedEvent = await page.evaluate(() => {
      w15RegisterDepartmentHandler('async-blocked-department', async () => ({status:'blocked',message:'Needs human approval.'}));
      return w15EmitDepartmentEvent('async-handler-test','async-blocked-department','Blocked handler smoke test');
    });
    const blockedResult = await page.evaluate(async id => await w15RunDepartmentDelivery(id,'async-blocked-department','async-worker'),blockedEvent.id);
    assert.equal(blockedResult.status,'blocked','async handler can explicitly return a blocked outcome');
    const rejectedEvent = await page.evaluate(() => {
      w15RegisterDepartmentHandler('async-failed-department', async () => { throw new Error('Async worker failed.'); });
      return w15EmitDepartmentEvent('async-handler-test','async-failed-department','Rejected async handler smoke test');
    });
    const rejectedResult = await page.evaluate(async id => await w15RunDepartmentDelivery(id,'async-failed-department','async-worker'),rejectedEvent.id);
    assert.equal(rejectedResult.status,'failed','async handler exceptions become failed retryable deliveries');
    assert.equal(rejectedResult.reason,'handler-exception','async exception is reported as a handler failure');
    const qacTask = await page.evaluate(() => w15EmitDepartmentEvent('qac-run','quality-control','Run structural QAC from the department queue'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Run structural QAC from the department queue'}).locator('button').filter({hasText:'Run quality-control'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='quality-control')?.status==='completed',qacTask.id);
    const qacState = await page.evaluate(() => ({report:project().core.quality?.lastRun,delivery:w15GetDepartmentEvents(100).find(event=>event.type==='qac-run'&&event.message==='Run structural QAC from the department queue')?.deliveries.find(d=>d.consumer==='quality-control')}));
    assert.ok(qacState.report,'quality-control handler stores a QAC report in project state');
    assert.equal(qacState.delivery.status,'completed','quality-control delivery acknowledges execution after saving its report');
    assert.equal(typeof qacState.report.checks,'number','QAC report includes the executed check count');
    const sheriffTask = await page.evaluate(() => w15EmitDepartmentEvent('sheriff-audit','sheriff','Run independent local audit from queue'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Run independent local audit from queue'}).locator('button').filter({hasText:'Run sheriff'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='sheriff')?.status==='completed',sheriffTask.id);
    const sheriffState = await page.evaluate(() => project().core.auditMeta?.sheriffLastRun);
    assert.ok(sheriffState && ['audit-clear','intervention-required'].includes(sheriffState.status),'Sheriff handler stores an explicit independent audit outcome');
    const workflowTask = await page.evaluate(() => w15EmitDepartmentEvent('stage-completed','workflow-engine','Reconcile the next workflow action'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Reconcile the next workflow action'}).locator('button').filter({hasText:'Run workflow-engine'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='workflow-engine')?.status==='completed',workflowTask.id);
    const workflowState = await page.evaluate(() => ({evaluation:project().core.workflow15.lastEvaluation,current:project().core.workflow15.current,first:project().core.workflow15.stages.find(stage=>stage.id==='brief')}));
    assert.ok(workflowState.evaluation,'Workflow Engine stores a persisted reconciliation report');
    assert.equal(workflowState.evaluation.nextStage,'brief','Workflow Engine identifies the first incomplete stage');
    assert.equal(workflowState.evaluation.readiness[0].status,'blocked','Workflow Engine explains why an incomplete stage is not ready');
    assert.equal(workflowState.first.status,'pending','Workflow Engine does not falsely complete a stage on behalf of the user');
    const routeTask = await page.evaluate(() => w15EmitDepartmentEvent('stage-completed','workflow-engine','Determine the next department from the saved workflow'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Determine the next department from the saved workflow'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',routeTask.id);
    const nextRoute = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(nextRoute.stageId,'brief','next-department identifies the first incomplete workflow stage');
    assert.equal(nextRoute.consumer,'book-director','next-department selects the appropriate manual department');
    assert.equal(nextRoute.readiness,'blocked-by-prerequisite','routing exposes missing prerequisites instead of claiming readiness');
    assert.equal(nextRoute.automaticExecution,false,'routing recommendation does not falsely claim that the next department executed');
    const editingTask = await page.evaluate(() => {
      const p=project();
      p.title='Editing Review Sample';
      p.chapters=[{title:'Chapter One',body:'Mara Venn entered the old station before sunrise. She carried the letter that her brother had left behind. The platform was empty, and the clocks had stopped. She wondered whether the message would change what she knew about the family.'}];
      p.characterBible={characters:[{name:'Mara Venn'},{name:'Missing Character'}]};
      p.narrativePlan={pov:'Third person limited',tense:'Past tense',narrator:'Mara',sceneAssignments:'Mara only',knowledgeScope:'Mara knows only what she observes'};
      return w15EmitDepartmentEvent('dependency-invalidated','dependency-manager','Prepare Editing and Continuity review');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:'Prepare Editing and Continuity review'}).locator('button').filter({hasText:'Run editing'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='editing')?.status==='completed',editingTask.id);
    const editingReport = await page.evaluate(() => project().core.editing?.lastReview);
    assert.equal(editingReport.status,'review-required','editing handler records a review-required result, never a pass');
    assert.equal(editingReport.chapterCount,1,'editing report counts the saved chapters');
    assert.ok(editingReport.totalWords>0,'editing report calculates manuscript word count');
    assert.equal(editingReport.manualReviewItems.length,8,'editing report supplies the human continuity checklist');
    assert.ok(editingReport.findings.some(item=>item.code==='CHARACTER_NAME_NOT_FOUND'),'editing report flags a Character Bible name absent from the manuscript for human review');
    assert.match(editingReport.scope,/does not rewrite text/,'editing report discloses that it does not perform semantic editing');
    const editingRefreshTask = await page.evaluate(() => {
      const p=project(),stage=p.core.workflow15.stages.find(item=>item.id==='editing');
      stage.status='needs-review';
      stage.userAttested=true;
      p.chapters[0].body+=' The next morning she returned to the station.';
      return w15EmitDepartmentEvent('dependency-invalidated','dependency-manager','Refresh Editing report after manuscript change');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:'Refresh Editing report after manuscript change'}).locator('button').filter({hasText:'Run editing'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='editing')?.status==='completed',editingRefreshTask.id);
    const refreshedEditing = await page.evaluate(() => ({report:project().core.editing.lastReview,stage:project().core.workflow15.stages.find(item=>item.id==='editing')}));
    assert.notEqual(refreshedEditing.report.fingerprint,editingReport.fingerprint,'manuscript changes produce a new editing evidence fingerprint');
    assert.equal(refreshedEditing.stage.userAttested,false,'a changed manuscript invalidates the previous editing attestation');
    assert.equal(refreshedEditing.stage.status,'needs-review','a changed manuscript cannot remain marked as editing-complete');

    await page.evaluate(() => {
      const p=project();
      p.type='Fiction';
      p.characterBible={characters:[]};
      p.narrativePlan={};
      showPage('characters');
    });
    await page.locator('#w15CharName').fill('Mara Venn');
    await page.locator('#w15CharPersonality').fill('Observant, restrained and decisive under pressure.');
    await page.locator('#w15CharFlaws').fill('She withholds information when afraid of losing control.');
    await page.locator('#w15CharMotivations').fill('She wants to uncover why her brother disappeared.');
    await page.locator('#w15CharBoundaries').fill('She will not knowingly endanger a child.');
    await page.locator('#w15CharLimits').fill('She has no specialist training and cannot infer facts without evidence.');
    await page.locator('#page-characters button').filter({hasText:'Save character to Character Bible'}).click();
    const characterTask = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='character-saved'&&event.message.includes('Mara Venn')));
    await page.evaluate(() => showPage('narrative'));
    await page.locator('#w15Narrator').fill('Close third-person narrator following Mara Venn.');
    await page.locator('#w15POV').selectOption({label:'Third person limited'});
    await page.locator('#w15Tense').selectOption({label:'Past tense'});
    await page.locator('#w15ScenePOV').fill('Chapter 1 — Mara Venn, third person limited.');
    await page.locator('#w15KnowledgeScope').fill('The narration may reveal only what Mara perceives, remembers or reasonably infers.');
    await page.locator('#page-narrative button').filter({hasText:'Save narrative architecture'}).click();
    const narrativeTask = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='narrative-plan-saved'));
    await page.evaluate(() => showPage('control'));
    await page.locator('#w15QueueSummary .item').filter({hasText:characterTask.message}).locator('button').filter({hasText:'Run character-development'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='character-development')?.status==='completed',characterTask.id);
    await page.locator('#w15QueueSummary .item').filter({hasText:narrativeTask.message}).locator('button').filter({hasText:'Run narrative-architecture'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='narrative-architecture')?.status==='completed',narrativeTask.id);
    const characterNarrativeReports = await page.evaluate(() => ({
      character:project().core.characterDevelopment.lastReview,
      narrative:project().core.narrativeArchitecture.lastReview
    }));
    assert.equal(characterNarrativeReports.character.status,'review-required','Character Development records a review state, not a psychological-quality pass');
    assert.equal(characterNarrativeReports.character.blockingFindingCount,0,'the supplied core character fields satisfy the structural gate');
    assert.ok(characterNarrativeReports.character.findingCount>0,'optional profile gaps remain visible for human review');
    assert.equal(characterNarrativeReports.narrative.status,'review-required','Narrative Architecture records a review state, not a semantic continuity pass');
    assert.equal(characterNarrativeReports.narrative.blockingFindingCount,0,'the saved POV, narrator, tense and knowledge scope satisfy the structural gate');
    const characterRouteTask = await page.evaluate(() => {
      const p=project();
      p.core.workflow15.stages.find(stage=>stage.id==='brief').status='completed';
      p.core.workflow15.stages.find(stage=>stage.id==='plan').status='completed';
      p.core.workflow15.stages.find(stage=>stage.id==='characters').status='pending';
      return w15EmitDepartmentEvent('stage-completed','workflow-engine','Route to Character Development');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:'Route to Character Development'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',characterRouteTask.id);
    const readyCharacterHandoff = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(readyCharacterHandoff.stageId,'characters','router selects the fiction Character stage after the saved plan');
    assert.equal(readyCharacterHandoff.department,'Character Development and Narrative Architecture','router identifies both required fiction-stage departments');
    assert.deepEqual(readyCharacterHandoff.requiredHandlers,['character-development','narrative-architecture'],'handoff exposes both required executable handlers');
    assert.deepEqual(readyCharacterHandoff.missingHandlers,[],'both required handlers are registered');
    assert.equal(readyCharacterHandoff.allHandlersRegistered,true,'compound handler availability is explicit');
    assert.equal(readyCharacterHandoff.readiness,'ready','fresh character and narrative reports satisfy the structural stage gate');
    const staleCharacterRouteTask = await page.evaluate(() => {
      project().characterBible.characters[0].personality='Changed after the last Character Development review.';
      return w15EmitDepartmentEvent('stage-completed','workflow-engine','Recheck stale Character Development evidence');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:'Recheck stale Character Development evidence'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',staleCharacterRouteTask.id);
    const staleCharacterHandoff = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(staleCharacterHandoff.readiness,'blocked-by-prerequisite','changed Character Bible data invalidates the previous structural review evidence');

    const dependencyResult = await page.evaluate(() => {
      const p=project();
      ['editing','interior','pagination','cover','quality','export'].forEach(id=>{const stage=p.core.workflow15.stages.find(item=>item.id===id);stage.status='completed';});
      return w15MarkDependency('manuscript',{chapterIndex:0,revision:2});
    });
    assert.equal(dependencyResult.ok,true,'known source dependency creates a durable ledger entry');
    assert.deepEqual(dependencyResult.affected,['editing','interior','pagination','cover','quality','export'],'manuscript change invalidates every configured downstream completed stage');
    const dependencyEvent = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='dependency-invalidated'&&event.details?.dependencyId));
    assert.ok(dependencyEvent,'dependency invalidation publishes a department event');
    await page.locator('#w15QueueSummary .item').filter({hasText:'Change to manuscript requires downstream review'}).locator('button').filter({hasText:'Run dependency-manager'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='dependency-manager')?.status==='completed',dependencyEvent.id);
    const dependencyState = await page.evaluate(() => ({report:project().core.registry.dependencyEvaluation,stages:project().core.workflow15.stages.filter(stage=>['editing','interior','pagination','cover','quality','export'].includes(stage.id))}));
    assert.equal(dependencyState.report.pendingChanges,5,'Dependency Manager retains the earlier title, author, Character Bible and narrative invalidations alongside the new manuscript change');
    assert.equal(dependencyState.report.stageReviews.length,6,'Dependency Manager reports all invalidated stages for review');
    assert.ok(dependencyState.stages.every(stage=>stage.status==='needs-review'),'dependency changes never leave stale completed stages marked complete');
    assert.equal((await page.evaluate(() => w15MarkDependency('unknown-source',{}))).reason,'unknown-dependency','unknown dependency types are rejected rather than silently ignored');
    const standardsTask = await page.evaluate(() => {
      const p=project();
      p.publishingProfile={destination:'amazon-kdp',selectedOutputFormat:'Amazon KDP paperback',formats:['Amazon KDP paperback']};
      return w15EmitDepartmentEvent('publishing-profile-saved','publishing-standards','Review Amazon KDP paperback standards');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:'Review Amazon KDP paperback standards'}).locator('button').filter({hasText:'Run publishing-standards'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='publishing-standards')?.status==='completed',standardsTask.id);
    const standardsReport = await page.evaluate(() => project().core.registry.publishingStandardsReview);
    assert.equal(standardsReport.status,'review-required','standards handler records a review state rather than falsely certifying compliance');
    assert.equal(standardsReport.platform,'Amazon KDP','standards review resolves the saved publishing destination');
    assert.ok(standardsReport.ruleCount>0,'KDP paperback profile matches cached product-specific rules');
    assert.ok(standardsReport.rules.every(rule=>rule.platform==='Amazon KDP'),'review contains only rules for the selected platform');
    assert.match(standardsReport.scope,/No file inspection/,'report clearly discloses the limits of the standards review');
    const unsupportedStandardsTask = await page.evaluate(() => {
      project().publishingProfile={destination:'undecided',selectedOutputFormat:'Multiple formats — decide later'};
      return w15EmitDepartmentEvent('publishing-profile-saved','publishing-standards','Check unsupported undecided publishing profile');
    });
    const unsupportedStandardsResult = await page.evaluate(async id => await w15RunDepartmentDelivery(id,'publishing-standards','standards-smoke-worker'),unsupportedStandardsTask.id);
    assert.equal(unsupportedStandardsResult.status,'blocked','standards handler blocks an undecided destination rather than guessing');
    const unsupportedExport = await page.evaluate(async () => await w15RequestExport('pdf'));
    assert.equal(unsupportedExport.status,'blocked','export handler refuses formats it cannot generate');
    await page.evaluate(() => { project().title='Export Test Book';project().author='Test Author';project().chapters=[{title:'Chapter One',body:'This is a complete sample chapter for export verification.'}]; });
    const [docxDownload,docxResult] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(async () => await w15RequestExport('docx'))
    ]);
    assert.equal(docxResult.status,'completed','DOCX export handler completes after package verification');
    assert.match(docxDownload.suggestedFilename(),/Export-Test-Book\.docx/,'DOCX download uses a safe project filename');
    const docxEvidence = await page.evaluate(() => project().core.integrity.lastExport);
    assert.equal(docxEvidence.format,'docx','DOCX export format is recorded');
    assert.equal(docxEvidence.packageVerified,true,'DOCX archive structure and CRC integrity are verified before the download request');
    assert.ok(docxEvidence.archiveEntryCount>=6,'DOCX evidence records the verified archive entry count');
    assert.ok(docxEvidence.verificationChecks.includes('document-body'),'DOCX evidence records required document structure checks');
    assert.equal(docxEvidence.status,'download-requested','export record distinguishes a browser request from a confirmed save');
    assert.equal(docxEvidence.downloadStatus,'requested-not-confirmed','Writheon does not falsely claim that the file was saved');
    const [epubDownload,epubResult] = await Promise.all([
      page.waitForEvent('download'),
      page.evaluate(async () => await w15RequestExport('epub'))
    ]);
    assert.equal(epubResult.status,'completed','EPUB export handler completes after package verification');
    assert.match(epubDownload.suggestedFilename(),/Export-Test-Book\.epub/,'EPUB download uses a safe project filename');
    const epubEvidence = await page.evaluate(() => project().core.integrity.lastExport);
    assert.equal(epubEvidence.format,'epub','latest EPUB export replaces the previous export evidence');
    assert.equal(epubEvidence.packageVerified,true,'EPUB archive structure and CRC integrity are verified before the download request');
    assert.ok(epubEvidence.archiveEntryCount>=7,'EPUB evidence records the verified archive entry count');
    assert.ok(epubEvidence.verificationChecks.includes('manifest-resources-present'),'EPUB evidence records manifest resource checks');

    const leaseTask = await page.evaluate(() => w15EmitDepartmentEvent('lease-test','quality-control','Exercise an independent worker lease lifecycle'));
    const claimedEvent = await page.evaluate(id => w15ClaimDepartmentEvent('quality-control','smoke-worker',id),leaseTask.id);
    assert.equal(claimedEvent.claimedDelivery.status,'running','eligible consumer can claim its routed delivery');
    const heartbeat = await page.evaluate(id => w15HeartbeatDepartmentEvent(id,'quality-control','smoke-worker'),leaseTask.id);
    assert.equal(heartbeat.ok,true,'active worker can renew its consumer-specific lease');
    await page.evaluate(id => { const event=w15GetDepartmentEvents(100).find(item=>item.id===id);const delivery=event.deliveries.find(item=>item.consumer==='quality-control');delivery.leaseUntil=new Date(Date.now()-1000).toISOString(); },leaseTask.id);
    const expiredHeartbeat = await page.evaluate(id => w15HeartbeatDepartmentEvent(id,'quality-control','smoke-worker'),leaseTask.id);
    assert.equal(expiredHeartbeat.reason,'lease-expired','an expired worker cannot renew a lease before recovery');
    const expiredResolve = await page.evaluate(id => w15ResolveDepartmentEvent(id,'quality-control','smoke-worker','completed','expired worker should not resolve'),leaseTask.id);
    assert.equal(expiredResolve.reason,'lease-expired','an expired worker cannot acknowledge work before recovery');
    const reclaimedEvent = await page.evaluate(id => w15ClaimDepartmentEvent('quality-control','replacement-worker',id),leaseTask.id);
    assert.equal(reclaimedEvent.claimedDelivery.claimedBy,'replacement-worker','expired delivery lease can be reclaimed by another worker');
    assert.equal(reclaimedEvent.claimedDelivery.attempts,2,'lease recovery increments the consumer delivery attempt count');
    const rejectedClaim = await page.evaluate(id => w15ResolveDepartmentEvent(id,'quality-control','smoke-worker','completed','stale worker should not resolve'),leaseTask.id);
    assert.equal(rejectedClaim.reason,'claim-mismatch','a worker whose lease was reclaimed cannot acknowledge the delivery');
    const resolvedEvent = await page.evaluate(id => w15ResolveDepartmentEvent(id,'quality-control','replacement-worker','completed','smoke test complete'),leaseTask.id);
    assert.equal(resolvedEvent.ok,true,'claim owner can acknowledge its delivery');
    const persistedEvent = await page.evaluate(id => w15GetDepartmentEvents(100).find(event => event.id === id),leaseTask.id);
    assert.equal(persistedEvent.deliveries.find(delivery=>delivery.consumer==='quality-control').status,'completed','consumer delivery lifecycle survives persistence');
    const qacPersistedEvent = await page.evaluate(id => w15GetDepartmentEvents(100).find(event => event.id === id),qacTask.id);
    assert.ok(qacPersistedEvent.deliveries.some(delivery=>delivery.consumer==='sheriff'&&delivery.status==='queued'),'other QAC-routed consumers retain independent queued work');
    const failedEvent = await page.evaluate(() => w15EmitDepartmentEvent('design-saved','cover-design','Retry lifecycle smoke test'));
    const failedClaim = await page.evaluate(id => w15ClaimDepartmentEvent('cover-design','smoke-worker'),failedEvent.id);
    assert.equal(failedClaim.claimedDelivery.status,'running','consumer claims its own delivery');
    const failedResult = await page.evaluate(id => w15ResolveDepartmentEvent(id,'cover-design','smoke-worker','failed','simulated transient failure'),failedEvent.id);
    assert.equal(failedResult.status,'failed','worker can report delivery failure');
    const beforeRetryClaim = await page.evaluate(() => w15ClaimDepartmentEvent('cover-design','smoke-worker-2'));
    assert.notEqual(beforeRetryClaim?.id,failedEvent.id,'failed delivery is not silently retried');
    await page.locator('#w15QueueSummary button').filter({hasText:'Retry cover-design'}).click();
    const retryResult = await page.evaluate(id => w15GetDepartmentEvents(100).find(event => event.id === id),failedEvent.id);
    assert.equal(retryResult.deliveries.find(delivery=>delivery.consumer==='cover-design').status,'queued','visible retry control must explicitly re-queue the failed consumer delivery');
    const retriedClaim = await page.evaluate(id => w15ClaimDepartmentEvent('cover-design','smoke-worker-2'),failedEvent.id);
    assert.equal(retriedClaim.id,failedEvent.id,'explicitly retried delivery can be claimed again');
    assert.equal(retriedClaim.claimedDelivery.attempts,2,'retry increments the consumer delivery attempt count');

    await page.evaluate(() => {
      const p=project();
      p.chapters=[{title:'Editor Save Test',body:'Original chapter text for the full manuscript editor.'}];
      p.sections={};
      p.revisions=[];
      p.core.content=p.core.content||{};
      p.core.content.manuscriptRevision=0;
      showPage('manuscript');
      openManuscript();
    });
    await page.locator('#msEditor [data-chapter="0"]').fill('Updated chapter text saved through the full manuscript editor.');
    await page.evaluate(() => saveManuscript());
    const fullEditorSave = await page.evaluate(() => ({
      body:project().chapters[0].body,
      revision:project().core.content.manuscriptRevision,
      dependency:w15GetDependencyLedger(20).find(item=>item.kind==='manuscript'&&item.detail?.change==='full-manuscript-editor-save')
    }));
    assert.match(fullEditorSave.body,/Updated chapter text/,'full manuscript editor persists the changed chapter');
    assert.equal(fullEditorSave.revision,1,'full manuscript editor advances the shared manuscript revision');
    assert.ok(fullEditorSave.dependency,'full manuscript editor save invalidates downstream manuscript dependencies');
    await page.evaluate(() => {
      window.confirm=()=>true;
      const p=project();
      p.revisions=[{id:'restore-smoke',chapterIndex:0,chapterTitle:'Editor Save Test',before:'Restored original chapter text.',after:p.chapters[0].body,created:new Date().toISOString()}];
      restoreManuscriptRevision(0);
    });
    const restoredManuscript = await page.evaluate(() => ({
      body:project().chapters[0].body,
      revision:project().core.content.manuscriptRevision,
      dependency:w15GetDependencyLedger(20).find(item=>item.kind==='manuscript'&&item.detail?.change==='revision-restore')
    }));
    assert.equal(restoredManuscript.body,'Restored original chapter text.','revision restore replaces the chapter with the selected original');
    assert.equal(restoredManuscript.revision,2,'revision restore advances the shared manuscript revision');
    assert.ok(restoredManuscript.dependency,'revision restore invalidates downstream manuscript dependencies');

    await page.evaluate(() => showPage('parts'));
    await page.locator('#partSelect').selectOption('dedication');
    await page.locator('#partBody').fill('A dedication that must survive a quick section switch.');
    await page.locator('#partSelect').selectOption('introduction');
    await page.waitForTimeout(900);
    const switchedSectionAutosave = await page.evaluate(() => ({body:project().sections.dedication?.body,event:w15GetDepartmentEvents(100).find(event=>event.type==='book-section-saved'&&event.details?.section==='dedication')}));
    assert.equal(switchedSectionAutosave.body,'A dedication that must survive a quick section switch.','debounced autosave saves the original section even after the user switches editors');
    assert.ok(switchedSectionAutosave.event,'switch-safe autosave publishes the correct Book Sections event');
    await page.locator('#partSelect').selectOption('titlePage');
    await page.locator('#partBrief').fill('Prepare a clean title page.');
    await page.locator('#partFacts').fill('Use the saved project title and author.');
    await page.locator('#partBody').fill('A TEST BOOK\\nBy Test Author\\n[AUTHOR TO COMPLETE]');
    await page.waitForTimeout(900);
    const stageSectionSave = await page.evaluate(() => w15SaveCurrentStageData({id:'frontback',label:'Front and Back Matter'}));
    assert.equal(stageSectionSave.ok,true,'the front/back matter stage save invokes the Book Sections save handler and verifies persistence');
    await page.locator('#page-parts button').filter({hasText:'Save section'}).click();
    let sectionTask = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='book-section-saved'&&event.details?.section==='titlePage'));
    assert.ok(sectionTask,'saving a book section publishes a department event');
    assert.ok(sectionTask.deliveries.some(delivery=>delivery.consumer==='book-sections'),'Book Sections receives the saved-section task');
    await page.evaluate(() => {
      const p=project();
      ['brief','plan','characters','narrative','manuscript'].forEach(id=>{let stage=p.core.workflow15.stages.find(item=>item.id===id);if(stage)stage.status='completed';});
      const stage=p.core.workflow15.stages.find(item=>item.id==='frontback');
      stage.status='pending';stage.userAttested=false;
      showPage('control');
    });
    await page.locator('#w15QueueSummary .item').filter({hasText:sectionTask.message}).locator('button').filter({hasText:'Run book-sections'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='book-sections')?.status==='completed',sectionTask.id);
    const initialSectionReport = await page.evaluate(() => project().core.bookSections.lastReview);
    assert.equal(initialSectionReport.status,'review-required','Book Sections produces review evidence, not a certification');
    assert.equal(initialSectionReport.blockingFindingCount,1,'unresolved author placeholders block section-stage approval');
    assert.ok(initialSectionReport.findings.some(item=>item.code==='UNRESOLVED_SECTION_PLACEHOLDER'),'report identifies the unresolved author placeholder');
    const blockedSectionRoute = await page.evaluate(() => w15EmitDepartmentEvent('stage-completed','workflow-engine','Check Book Sections readiness'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Check Book Sections readiness'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',blockedSectionRoute.id);
    const blockedBookSectionsHandoff = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(blockedBookSectionsHandoff.stageId,'frontback','the router is evaluating the front/back matter stage');
    assert.equal(blockedBookSectionsHandoff.readiness,'blocked-by-prerequisite','unresolved section placeholders block the Book Sections workflow handoff');

    await page.evaluate(() => showPage('parts'));
    await page.locator('#partSelect').selectOption('titlePage');
    await page.locator('#partBody').fill('A TEST BOOK\\nBy Test Author\\nApproved title page.');
    await page.locator('#page-parts button').filter({hasText:'Save section'}).click();
    sectionTask = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='book-section-saved'&&event.details?.section==='titlePage'));
    await page.evaluate(() => showPage('control'));
    await page.locator('#w15QueueSummary .item').filter({hasText:sectionTask.message}).locator('button').filter({hasText:'Run book-sections'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='book-sections')?.status==='completed',sectionTask.id);
    const clearedSectionReport = await page.evaluate(() => project().core.bookSections.lastReview);
    assert.equal(clearedSectionReport.blockingFindingCount,0,'removing the placeholder clears the blocking structural finding');
    assert.ok(clearedSectionReport.fingerprint,'Book Sections stores a fingerprint for freshness checks');
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    const attestedSectionStage = await page.evaluate(() => {
      const stage=project().core.workflow15.stages.find(item=>item.id==='frontback');
      return {status:stage.status,userAttested:stage.userAttested};
    });
    assert.equal(attestedSectionStage.status,'completed','the front/back matter stage can be completed after a current report and author confirmation');
    assert.equal(attestedSectionStage.userAttested,true,'stage completion records explicit author confirmation');
    await page.evaluate(() => showPage('parts'));
    await page.locator('#partSelect').selectOption('titlePage');
    await page.locator('#partBody').fill('A TEST BOOK\\nBy Test Author\\nA revised title page.');
    await page.locator('#page-parts button').filter({hasText:'Save section'}).click();
    const invalidatedSectionStage = await page.evaluate(() => {
      const stage=project().core.workflow15.stages.find(item=>item.id==='frontback');
      return {status:stage.status,userAttested:stage.userAttested};
    });
    assert.equal(invalidatedSectionStage.status,'needs-review','editing a saved section invalidates a completed front/back matter stage');
    assert.equal(invalidatedSectionStage.userAttested,false,'section changes revoke the previous author confirmation');
    await page.evaluate(() => {window.confirm=()=>true;deleteBookPart();});
    const deletedSectionEvent = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='book-section-deleted'&&event.details?.section==='titlePage'));
    assert.ok(deletedSectionEvent,'clearing a saved section publishes a deletion handoff');
    const immediateDeleteState = await page.evaluate(() => ({exists:!!project().sections.titlePage,selected:document.getElementById('partSelect').value,selectedPart,queuedTimers:[...partSaveTimers.keys()]}));
    assert.equal(immediateDeleteState.exists,false,'delete removes the selected section immediately');
    assert.equal(await page.evaluate(() => project().core.workflow15.stages.find(item=>item.id==='frontback').userAttested),false,'deleting a section cannot preserve an earlier author confirmation');
    await page.waitForTimeout(900);
    const postDeleteState = await page.evaluate(() => ({exists:!!project().sections.titlePage,section:project().sections.titlePage,selectedPart,queuedTimers:[...partSaveTimers.keys()],versions:[...partSaveVersions.entries()],recentEvents:w15GetDepartmentEvents(100).filter(event=>['book-section-saved','book-section-deleted'].includes(event.type)&&event.details?.section==='titlePage').slice(0,8).map(event=>({type:event.type,id:event.id,details:event.details}))}));
    assert.equal(postDeleteState.exists,false,'a cancelled autosave cannot recreate a section after the author clears it: '+JSON.stringify(postDeleteState));
    await page.locator('#page-parts button').filter({hasText:'Run review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='book-sections-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='book-sections')?.status==='completed'));
    assert.match(await page.locator('#bookSectionsReviewSummary').textContent(),/Latest review:/,'Book Sections page displays the current review summary');
    assert.ok(await page.locator('#bookSectionsReviewDetails').textContent().then(text=>text.includes('Author review checklist')),'Book Sections page displays the human review checklist');

    const finalEditingTask = await page.evaluate(() => w15EmitDepartmentEvent('dependency-invalidated','dependency-manager','Prepare final Editing and Continuity sign-off before Interior Design'));
    await page.evaluate(() => showPage('control'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Prepare final Editing and Continuity sign-off before Interior Design'}).locator('button').filter({hasText:'Run editing'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='editing')?.status==='completed',finalEditingTask.id);
    const finalEditingState = await page.evaluate(() => {
      const p=project();
      ['brief','plan','characters','manuscript','frontback'].forEach(id=>{const stage=p.core.workflow15.stages.find(item=>item.id===id);if(stage)stage.status='completed';});
      const stage=p.core.workflow15.stages.find(item=>item.id==='editing');
      stage.status='pending';stage.userAttested=false;
      window.confirm=()=>true;
      w15Continue();
      const savedStage=p.core.workflow15.stages.find(item=>item.id==='editing');
      return {report:p.core.editing.lastReview,stage:{status:savedStage.status,userAttested:savedStage.userAttested},next:p.core.workflow15.stages.find(item=>item.status!=='completed')?.id};
    });
    assert.equal(finalEditingState.report.fingerprint,await page.evaluate(() => w15EditingFingerprint(project())),'final Editing report matches the latest manuscript, sections and narrative controls');
    assert.equal(finalEditingState.stage.status,'completed','editing sign-off is explicitly recorded before Interior Design');
    assert.equal(finalEditingState.stage.userAttested,true,'author editing confirmation is required before Interior Design');
    assert.equal(finalEditingState.next,'interior','the actual Continue action advances from Editing to Interior Design');

    await page.evaluate(() => showPage('design'));
    await page.locator('#trim').selectOption({label:'6 × 9 in'});
    await page.locator('#binding').selectOption({label:'Paperback'});
    await page.locator('#interior').selectOption({label:'Black & white, cream paper'});
    await page.locator('#designStyle').selectOption({label:'Modern nonfiction'});
    await page.evaluate(() => {window.alert=()=>{};saveDesign();});
    const interiorSpecEvent = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='interior-specification-saved'));
    assert.ok(interiorSpecEvent,'saving the interior design brief publishes a dependency-aware handoff');
    await page.locator('#page-design button').filter({hasText:'Run Interior Design review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='interior-design-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='interior-design')?.status==='completed'));
    const interiorReport = await page.evaluate(() => project().core.interiorDesign.lastReview);
    assert.equal(interiorReport.status,'review-required','Interior Design report is review evidence, not a print-ready certification');
    assert.equal(interiorReport.blockingFindingCount,0,'supported trim, binding, paper and design selections satisfy the structural specification gate');
    assert.equal(interiorReport.specifications.trim,'6 × 9 in');
    assert.equal(interiorReport.specifications.binding,'Paperback');
    assert.ok(interiorReport.contentMetrics.wordCount>0,'report measures saved manuscript and section words');
    assert.ok(interiorReport.contentMetrics.roughPageRange,'report provides a clearly labelled rough page estimate');
    assert.ok(interiorReport.manualReviewItems.length>=8,'report provides a production review checklist');
    assert.match(await page.locator('#interiorReviewSummary').textContent(),/Latest review:/,'Book Design page displays the current Interior Design report');
    assert.ok(await page.locator('#interiorReviewDetails').textContent().then(text=>text.includes('Production review checklist')),'Book Design page displays the human production checklist');

    await page.evaluate(() => {
      const p=project();
      ['brief','plan','characters','manuscript','frontback','editing'].forEach(id=>{let stage=p.core.workflow15.stages.find(item=>item.id===id);if(stage)stage.status='completed';});
      const stage=p.core.workflow15.stages.find(item=>item.id==='interior');
      stage.status='pending';stage.userAttested=false;
      showPage('control');
    });
    const interiorRouteTask = await page.evaluate(() => w15EmitDepartmentEvent('stage-completed','workflow-engine','Route to Interior Design'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Route to Interior Design'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',interiorRouteTask.id);
    const interiorHandoff = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(interiorHandoff.stageId,'interior','router selects the Interior Design workflow stage');
    assert.equal(interiorHandoff.department,'Interior Design','router identifies the Interior Design department');
    assert.equal(interiorHandoff.readiness,'needs-user-confirmation','fresh specification evidence still requires author confirmation');
    assert.equal(interiorHandoff.handlerRegistered,true,'Interior Design handler is registered');
    const interiorSignoffState = await page.evaluate(() => {
      const p=project(),editing=p.core.workflow15.stages.find(item=>item.id==='editing'),interior=p.core.workflow15.stages.find(item=>item.id==='interior');
      editing.status='completed';editing.userAttested=true;interior.status='pending';interior.userAttested=false;
      return {editing:{status:editing.status,userAttested:editing.userAttested,reportFresh:p.core.editing.lastReview?.fingerprint===w15EditingFingerprint(p)},interiorReportFresh:p.core.interiorDesign?.lastReview?.fingerprint===w15InteriorDesignFingerprint(p),interiorGate:w15CheckStage('interior'),firstIncomplete:p.core.workflow15.stages.find(item=>item.status!=='completed')?.id};
    });
    assert.deepEqual(interiorSignoffState.editing,{status:'completed',userAttested:true,reportFresh:true},'editing report and explicit sign-off remain current immediately before Interior Design confirmation');
    assert.equal(interiorSignoffState.interiorReportFresh,true,'Interior Design evidence fingerprint still matches the current editing sign-off and project inputs');
    assert.equal(interiorSignoffState.interiorGate.ok,null,"Interior Design is awaiting only the author's confirmation: "+JSON.stringify(interiorSignoffState.interiorGate));
    assert.equal(interiorSignoffState.firstIncomplete,'interior','Interior Design is the next incomplete stage after editing sign-off');
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    const interiorCompletionState = await page.evaluate(() => {const stage=project().core.workflow15.stages.find(item=>item.id==='interior');return {status:stage.status,userAttested:stage.userAttested,next:project().core.workflow15.stages.find(item=>item.status!=='completed')?.id,gate:w15CheckStage('interior'),message:document.getElementById('sysMessage')?.textContent||''};});
    assert.equal(interiorCompletionState.status,'completed','author confirmation completes the reviewed Interior Design stage: '+JSON.stringify(interiorCompletionState));
    await page.locator('#page-design button').filter({hasText:'Run Pagination and Proofing review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='pagination-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='pagination')?.status==='completed'));
    const paginationReport = await page.evaluate(() => project().core.pagination.lastReview);
    assert.equal(paginationReport.status,'review-required','Pagination and Proofing report is a review aid, not actual pagination');
    assert.equal(paginationReport.blockingFindingCount,0,'current Book Sections and Interior Design evidence plus complete chapter text satisfy the structural pagination gate');
    assert.ok(paginationReport.contentMetrics.roughPageRange,'pagination report carries only the clearly labelled rough page estimate');
    assert.ok(paginationReport.manualReviewItems.length>=8,'pagination report supplies a manual proofing checklist');
    assert.match(await page.locator('#paginationReviewSummary').textContent(),/Latest review:/,'Book Design page displays the Pagination and Proofing report');
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    assert.equal(await page.evaluate(() => project().core.workflow15.stages.find(item=>item.id==='pagination').status),'completed','author confirmation completes the current Pagination and Proofing stage');
    await page.evaluate(() => showPage('design'));
    await page.locator('#designStyle').selectOption({label:'Academic / reference'});
    await page.evaluate(() => {window.alert=()=>{};saveDesign();});
    const invalidatedInterior = await page.evaluate(() => {const stage=project().core.workflow15.stages.find(item=>item.id==='interior');return {status:stage.status,userAttested:stage.userAttested};});
    assert.equal(invalidatedInterior.status,'needs-review','changing the interior specification invalidates the completed Interior Design stage');
    assert.equal(invalidatedInterior.userAttested,false,'changing the interior specification revokes the previous author confirmation');
    const invalidatedPagination = await page.evaluate(() => {const stage=project().core.workflow15.stages.find(item=>item.id==='pagination');return {status:stage.status,userAttested:stage.userAttested};});
    assert.equal(invalidatedPagination.status,'needs-review','changing the interior specification also invalidates downstream Pagination and Proofing');
    assert.equal(invalidatedPagination.userAttested,false,'changing the interior specification revokes downstream proofing confirmation');

    await page.evaluate(() => showPage('design'));
    await page.locator('#page-design button').filter({hasText:'Run Interior Design review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='interior-design-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='interior-design')?.status==='completed'));
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    assert.equal(await page.evaluate(() => project().core.workflow15.stages.find(item=>item.id==='interior').status),'completed','fresh Interior Design review permits reconfirmation before downstream proofing');
    await page.locator('#page-design button').filter({hasText:'Run Pagination and Proofing review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='pagination-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='pagination')?.status==='completed'));
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    assert.equal(await page.evaluate(() => project().core.workflow15.stages.find(item=>item.id==='pagination').status),'completed','fresh Pagination and Proofing review permits reconfirmation after Interior Design sign-off');

    await page.evaluate(() => showPage('cover'));
    await page.locator('#coverEdition').selectOption({label:'Paperback'});
    await page.locator('#coverPlatform').selectOption({label:'Amazon KDP'});
    await page.locator('#coverTrim').selectOption({label:'6 × 9 in'});
    await page.locator('#coverPageCount').fill('240');
    await page.locator('#coverPaperType').selectOption({label:'White'});
    await page.evaluate(() => saveCoverSettings());
    assert.equal(await page.evaluate(() => calculateCoverSpecifications()),true,'KDP paperback cover planner calculates supported inputs');
    const kdpCoverEstimate = await page.evaluate(() => project().cover.printSpecCalculation);
    assert.equal(kdpCoverEstimate.status,'planning-estimate-only');
    assert.ok(Math.abs(kdpCoverEstimate.spineWidthInches-0.54048)<0.000001,'KDP white-paper spine uses the documented per-page factor');
    assert.ok(Math.abs(kdpCoverEstimate.spreadWidthInches-12.79048)<0.000001,'KDP spread width includes both trim panels, spine and outside bleed');
    assert.ok(Math.abs(kdpCoverEstimate.spreadHeightInches-9.25)<0.000001,'KDP spread height includes trim height and outside bleed');
    await page.locator('#coverPageCount').fill('241');
    await page.evaluate(() => saveCoverSettings());
    assert.equal(await page.evaluate(() => project().cover.printSpecCalculation),null,'changing the final page count invalidates the previous cover estimate');
    assert.match(await page.locator('#coverSpecResult').innerText(),/recalculate/i,'the interface tells the author to recalculate changed print specifications');
    await page.locator('#coverPageCount').fill('240');
    await page.evaluate(() => saveCoverSettings());
    await page.evaluate(() => calculateCoverSpecifications());
    await page.locator('#coverPlatform').selectOption({label:'Lulu'});
    assert.equal(await page.evaluate(() => calculateCoverSpecifications()),true,'Lulu paperback uses its published paperback formula');
    const luluCoverEstimate = await page.evaluate(() => project().cover.printSpecCalculation);
    assert.ok(Math.abs(luluCoverEstimate.spineWidthInches-((240/444)+0.06))<0.000001,'Lulu paperback spine formula is applied accurately');
    await page.locator('#coverPlatform').selectOption({label:'IngramSpark'});
    assert.equal(await page.evaluate(() => calculateCoverSpecifications()),false,'unsupported printer formula is not guessed');
    assert.match(await page.locator('#coverSpecResult').innerText(),/exact current cover template/i,'unsupported printers are directed to their current template');
    await page.locator('#coverPlatform').selectOption({label:'Amazon KDP'});
    await page.locator('#coverEdition').selectOption({label:'Hardcover'});
    assert.equal(await page.evaluate(() => calculateCoverSpecifications()),false,'hardcover dimensions are not guessed from paperback formulas');
    assert.match(await page.locator('#coverSpecResult').innerText(),/limited to paperback/i,'hardcover users are told why this calculator does not apply');
    await page.locator('#coverEdition').selectOption({label:'Paperback'});
    await page.evaluate(() => calculateCoverSpecifications());
    await page.evaluate(() => showPage('designStudio'));
    await page.locator('#w15Title').fill('Writheon Test Book');
    await page.locator('#w15Author').fill('Test Author');
    await page.evaluate(() => {w15DrawCover();w15SaveDesign();});
    const savedCoverArtwork = await page.evaluate(() => ({image:!!project().cover.imageData,width:project().core.designStudio.width,height:project().core.designStudio.height}));
    assert.equal(savedCoverArtwork.image,true,'saving the manual composition persists a front-cover PNG');
    assert.equal(savedCoverArtwork.width,1600);
    assert.equal(savedCoverArtwork.height,2560);
    await page.evaluate(() => showPage('cover'));
    await page.locator('#page-cover button').filter({hasText:'Run Cover Design review'}).click();
    await page.waitForFunction(() => w15GetDepartmentEvents(100).some(event=>event.type==='cover-design-review-requested'&&event.deliveries.find(delivery=>delivery.consumer==='cover-design')?.status==='completed'));
    const coverReport = await page.evaluate(() => project().core.coverDesign.lastReview);
    assert.equal(coverReport.status,'review-required','Cover Design report is a review aid, not a print-wrap certification');
    assert.equal(coverReport.blockingFindingCount,0,'saved front-cover composition with current Interior Design and Pagination reports satisfies structural cover review');
    assert.equal(coverReport.cover.edition,'Paperback');
    assert.equal(coverReport.cover.fullWrapAvailable,false,'report explicitly distinguishes a front cover from a validated print wrap');
    assert.ok(coverReport.manualReviewItems.length>=8,'Cover Design report provides a rights and print checklist');
    assert.match(await page.locator('#coverDesignReviewSummary').textContent(),/Latest review:/,'Cover Studio page displays the current Cover Design report');
    await page.evaluate(() => showPage('control'));
    const coverRouteTask = await page.evaluate(() => w15EmitDepartmentEvent('stage-completed','workflow-engine','Route to Cover Design'));
    await page.locator('#w15QueueSummary .item').filter({hasText:'Route to Cover Design'}).locator('button').filter({hasText:'Run next-department'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='next-department')?.status==='completed',coverRouteTask.id);
    const coverHandoff = await page.evaluate(() => project().core.workflow15.nextDepartmentHandoff);
    assert.equal(coverHandoff.stageId,'cover','router selects the Cover Design workflow stage');
    assert.equal(coverHandoff.department,'Cover Design Studio','router identifies the Cover Design department');
    assert.equal(coverHandoff.readiness,'needs-user-confirmation','fresh cover evidence still requires author confirmation');
    assert.equal(coverHandoff.handlerRegistered,true,'Cover Design handler is registered');
    await page.evaluate(() => {window.confirm=()=>true;w15Continue();});
    assert.equal(await page.evaluate(() => project().core.workflow15.stages.find(item=>item.id==='cover').status),'completed','author confirmation completes the reviewed Cover Design stage');
    await page.evaluate(() => showPage('cover'));
    await page.locator('#coverSubtitle').fill('A revised subtitle that changes the cover specification.');
    await page.evaluate(() => saveCoverSettings());
    const invalidatedCover = await page.evaluate(() => {const stage=project().core.workflow15.stages.find(item=>item.id==='cover');return {status:stage.status,userAttested:stage.userAttested};});
    assert.equal(invalidatedCover.status,'needs-review','changing cover specifications invalidates the completed Cover Design stage');
    assert.equal(invalidatedCover.userAttested,false,'changing cover specifications revokes the previous author confirmation');

    await page.evaluate(() => showPage('control'));
    await page.evaluate(() => w15RunQAC());
    const qacEvent = await page.evaluate(() => w15GetDepartmentEvents(100).find(event=>event.type==='qac-run'));
    assert.ok(qacEvent,'QAC run publishes a cross-department audit task');
    await page.locator(`#w15QueueSummary .item[data-event-id="${qacEvent.id}"]`).getByRole('button',{name:'Run quality-control',exact:true}).click();
    await page.waitForFunction(id => ['completed','failed','blocked'].includes(w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='quality-control')?.status),qacEvent.id);
    const qacDelivery = await page.evaluate(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='quality-control'),qacEvent.id);
    assert.equal(qacDelivery.status,'completed','QAC delivery completes successfully: '+(qacDelivery.resultMessage||'no handler result message'));
    const readinessReport = await page.evaluate(() => project().core.quality.productionReadiness);
    assert.ok(readinessReport,'QAC handler stores a cross-department production-readiness report');
    assert.equal(readinessReport.fullPlatformValidation,false,'the local structural audit does not claim full platform validation');
    assert.equal(readinessReport.publicationClearance,'not-approved','structural checks cannot approve publication');
    assert.ok(readinessReport.findings.some(item=>item.code==='FULL_PLATFORM_VALIDATION_NOT_IMPLEMENTED'),'report states the missing full validation capability');
    await page.locator('#w15QueueSummary .item').filter({hasText:'QAC inspection completed'}).locator('button').filter({hasText:'Run sheriff'}).click();
    await page.waitForFunction(id => ['completed','failed','blocked'].includes(w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='sheriff')?.status),qacEvent.id);
    const sheriffDelivery = await page.evaluate(id => w15GetDepartmentEvents(100).find(event=>event.id===id)?.deliveries.find(delivery=>delivery.consumer==='sheriff'),qacEvent.id);
    assert.equal(sheriffDelivery.status,'completed','Sheriff delivery completes successfully: '+(sheriffDelivery.resultMessage||'no handler result message'));
    const sheriffReport = await page.evaluate(() => project().core.auditMeta.sheriffLastRun);
    assert.equal(sheriffReport.status,'intervention-required','Sheriff refuses to clear the project while full platform validation is unavailable');
    assert.ok(sheriffReport.issues.some(issue=>issue.includes('Full platform-specific validation is not implemented')),'Sheriff explains why publication clearance remains unavailable');
    assert.match(await page.locator('#w15AuditSummary').textContent(),/Production readiness/,'System & Progress exposes the cross-department readiness report');

    assert.equal(await page.locator('#w15ExecutionMode').inputValue(),'manual','new projects default to manual execution');
    assert.equal(await page.locator('#w15AutoRunButton').isDisabled(),true,'manual mode leaves batch execution disabled');

    const manualWorkspaceEvent = await page.evaluate(() => w15EmitDepartmentEvent('manual-workspace-task','book-director','Leave this Book Director task for manual work'));
    await page.waitForTimeout(100);
    let manualDeliveryState = await page.evaluate(id => {const event=w15GetDepartmentEvents(100).find(item=>item.id===id);return {projectMemory:event.deliveries.find(item=>item.consumer==='project-memory')?.status,bookDirector:event.deliveries.find(item=>item.consumer==='book-director')?.status};},manualWorkspaceEvent.id);
    assert.equal(manualDeliveryState.projectMemory,'queued','manual mode does not automatically execute registered handlers');
    await page.locator('#w15QueueSummary .item').filter({hasText:'Leave this Book Director task for manual work'}).locator('button').filter({hasText:'Run project-memory'}).click();
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(item=>item.id===id)?.deliveries.find(delivery=>delivery.consumer==='project-memory')?.status==='completed',manualWorkspaceEvent.id);
    manualDeliveryState = await page.evaluate(id => {const event=w15GetDepartmentEvents(100).find(item=>item.id===id);return {projectMemory:event.deliveries.find(item=>item.consumer==='project-memory')?.status,bookDirector:event.deliveries.find(item=>item.consumer==='book-director')?.status};},manualWorkspaceEvent.id);
    assert.equal(manualDeliveryState.projectMemory,'completed','manual mode permits one-at-a-time task execution');
    assert.equal(manualDeliveryState.bookDirector,'queued','manual workspace remains queued');

    await page.evaluate(() => w15SetExecutionMode('hybrid'));
    assert.equal(await page.locator('#w15ExecutionMode').inputValue(),'hybrid','hybrid mode is saved for this project');
    assert.equal(await page.locator('#w15AutoRunButton').isDisabled(),false,'hybrid mode enables the user-started batch runner');
    const hybridEvent = await page.evaluate(() => w15EmitDepartmentEvent('manual-workspace-task','book-director','Leave this hybrid Book Director task for manual work'));
    await page.waitForTimeout(100);
    const hybridBefore = await page.evaluate(id => w15GetDepartmentEvents(100).find(item=>item.id===id).deliveries.find(delivery=>delivery.consumer==='project-memory')?.status,hybridEvent.id);
    assert.equal(hybridBefore,'queued','hybrid mode waits for the user to start the batch');
    const autoRunResult = await page.evaluate(async id => await w15RunReadyDepartmentQueue({eventId:id,maxTasks:5}),hybridEvent.id);
    assert.equal(autoRunResult.executed,1,'hybrid batch runner executes the registered Project Memory handler');
    assert.equal(autoRunResult.completed,1,'hybrid registered handler completed successfully');
    assert.equal(autoRunResult.queuedManual,1,'hybrid mode leaves Book Director manual-workspace task queued');
    assert.equal(autoRunResult.queuedAutomated,0,'hybrid batch completed all registered handlers for the selected event');
    const runnerDeliveryState = await page.evaluate(id => {
      const event=w15GetDepartmentEvents(100).find(item=>item.id===id);
      return {projectMemory:event.deliveries.find(item=>item.consumer==='project-memory')?.status,bookDirector:event.deliveries.find(item=>item.consumer==='book-director')?.status,running:w15QueueRunnerState.running,status:document.getElementById('w15AutoRunStatus').textContent};
    },hybridEvent.id);
    assert.equal(runnerDeliveryState.projectMemory,'completed','runner records the actual registered handler completion');
    assert.equal(runnerDeliveryState.bookDirector,'queued','runner never pretends to execute the manual Book Director workspace');
    assert.equal(runnerDeliveryState.running,false,'runner reports that the in-session batch has stopped');
    assert.match(runnerDeliveryState.status,/manual-workspace task\(s\) remain queued/,'runner explains what remains for the user');

    await page.evaluate(() => w15SetExecutionMode('automatic'));
    assert.equal(await page.locator('#w15ExecutionMode').inputValue(),'automatic','automatic mode is saved for this project');
    const automaticEvent = await page.evaluate(() => w15EmitDepartmentEvent('manual-workspace-task','book-director','Leave this automatic Book Director task for manual work'));
    await page.waitForFunction(id => w15GetDepartmentEvents(100).find(item=>item.id===id)?.deliveries.find(delivery=>delivery.consumer==='project-memory')?.status==='completed',automaticEvent.id);
    const automaticDeliveryState = await page.evaluate(id => {const event=w15GetDepartmentEvents(100).find(item=>item.id===id);return {projectMemory:event.deliveries.find(item=>item.consumer==='project-memory')?.status,bookDirector:event.deliveries.find(item=>item.consumer==='book-director')?.status};},automaticEvent.id);
    assert.equal(automaticDeliveryState.projectMemory,'completed','automatic mode executes registered handlers when a new event is queued');
    assert.equal(automaticDeliveryState.bookDirector,'queued','automatic mode still leaves manual workspace tasks for the user');
    await page.evaluate(() => w15SetExecutionMode('hybrid'));
    const resumeEvent = await page.evaluate(() => w15EmitDepartmentEvent('manual-workspace-task','book-director','Resume this automatic task after reopening Writheon'));
    await page.waitForTimeout(100);
    const beforeResume = await page.evaluate(id => w15GetDepartmentEvents(100).find(item=>item.id===id).deliveries.find(delivery=>delivery.consumer==='project-memory')?.status,resumeEvent.id);
    assert.equal(beforeResume,'queued','hybrid mode leaves the selected task queued until the user starts a batch');
    await page.evaluate(() => w15SetExecutionMode('automatic'));
    const beforeRestart = await page.evaluate(id => w15GetDepartmentEvents(100).find(item=>item.id===id).deliveries.find(delivery=>delivery.consumer==='project-memory')?.status,resumeEvent.id);
    assert.equal(beforeRestart,'queued','switching modes does not silently auto-run an existing hybrid queue');

    const manifest = await page.evaluate(async () => await (await fetch('./manifest.webmanifest')).json());
    assert.equal(manifest.display,'standalone');
    assert.ok(manifest.icons.some(icon => icon.src === './writheon-app-icon.svg'));
    for (const iconPath of ['./writheon-icon-192.png','./writheon-icon-512.png','./writheon-icon-maskable.svg']) {
      assert.ok(manifest.icons.some(icon => icon.src === iconPath), `manifest includes ${iconPath}`);
      assert.equal((await page.request.get(`http://localhost:${address.port}/${iconPath.slice(2)}`)).status(),200,`${iconPath} is served`);
    }
    const iconResponse = await page.request.get(`http://localhost:${address.port}/writheon-app-icon.svg`);
    assert.equal(iconResponse.status(),200);
    assert.match(await iconResponse.text(),/Writheon app icon/);
    assert.equal(await page.locator('#updateBanner').count(),1,'update notice is present for service-worker upgrades');
    assert.equal(await page.locator('#updateBanner').isVisible(),false,'update notice stays hidden until a new service worker takes control');
    const workerSource = await page.evaluate(async () => await (await fetch('./service-worker.js')).text());
    assert.match(workerSource,/writheon-shell-\d+\.\d+\.\d+/,'service-worker cache version is bumped for the new update experience');
    assert.equal(await page.evaluate(() => typeof WritheonManuscriptNormalizer?.normalize),'function','semantic manuscript normalizer is loaded in the app shell');
    assert.equal((await page.request.get(`http://localhost:${address.port}/writheon-manuscript-normalizer-1.0.0.js`)).status(),200,'semantic manuscript normalizer is served for offline caching');
    await page.evaluate(() => showPage('designStudio'));
    await page.waitForFunction(() => document.querySelectorAll('#w15LayerList button').length === 3);
    await page.evaluate(() => w15AddTextLayer());
    assert.equal(await page.locator('#w15LayerList button').count(),4,'Design Studio adds a custom editable text layer');
    await page.locator('#w15LayerText').fill('Custom subtitle layer');
    await page.evaluate(() => w15SaveDesign());
    const layeredDesign = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('writheon_foundation_v01'));
      return state.projects.find(p => p.id === state.active)?.core?.designStudio?.layers || [];
    });
    assert.ok(layeredDesign.some(layer => layer.text === 'Custom subtitle layer'),'custom layer text is saved in the project');
    await page.evaluate(() => showPage('dashboard'));
    assert.equal(await page.locator('#page-dashboard').isVisible(),true);
    assert.equal(await page.locator('#page-dashboard .dash-brand img').getAttribute('src'),'writheon-symbol.svg');
    const resumeProjectId = await page.evaluate(() => project().id);
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null,{timeout:10000});
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => typeof w15GetDepartmentEvents==='function'&&typeof w15ResumeAutoDepartmentQueue==='function');
    assert.match(await page.title(),/Writheon/);
    await page.evaluate(id => activate(id),resumeProjectId);
    await page.waitForFunction(id => {if(typeof w15GetDepartmentEvents!=='function')return false;const event=w15GetDepartmentEvents(100).find(item=>item.id===id);return event?.deliveries.find(delivery=>delivery.consumer==='project-memory')?.status==='completed';},resumeEvent.id,{timeout:8000}).catch(()=>null);
    const resumedDeliveryState = await page.evaluate(id => {const event=w15GetDepartmentEvents(500).find(item=>item.id===id);return {projectMemory:event?.deliveries.find(delivery=>delivery.consumer==='project-memory')?.status,bookDirector:event?.deliveries.find(delivery=>delivery.consumer==='book-director')?.status,mode:project()?.core.workflow15.executionMode,started:window.w15AutoResumeStartedAt||null,lastScan:window.w15AutoResumeLastResult||null,pending:[...(window.w15AutoRunPendingEventIds||[])],runner:window.w15QueueRunnerState};},resumeEvent.id);
    assert.equal(resumedDeliveryState.projectMemory,'completed','Automatic mode resumes persisted registered-handler work after the app is reopened. Recovery diagnostics: '+JSON.stringify(resumedDeliveryState));
    assert.equal(resumedDeliveryState.bookDirector,'queued','automatic recovery leaves manual-workspace tasks queued');
    assert.equal(resumedDeliveryState.mode,'automatic','project execution mode survives online reload');
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.match(await page.title(),/Writheon/);
    assert.equal(await page.locator('#page-dashboard').isVisible(),true,'the dashboard remains the saved startup workspace after an offline reload');
    const savedAfterReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedAfterReload.projects.length,1,'saved project survives offline reload');
    await page.setViewportSize({width:844,height:390});
    const landscapeLayout=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
    assert.ok(landscapeLayout.document<=landscapeLayout.viewport+1,'landscape layout has no horizontal page overflow: '+JSON.stringify(landscapeLayout));
    assert.deepEqual(pageErrors,[]);
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
