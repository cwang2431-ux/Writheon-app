import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Writheon loads, renders its approved identity and reopens from the offline shell on a phone-sized viewport', async () => {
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
    assert.match(await page.title(),/Writheon/);
    assert.equal((await page.locator('.brand-word').innerText()).split('\n')[0],'Writheon');
    assert.equal(await page.locator('.header-emblem').getAttribute('src'),'writheon-symbol.svg');
    assert.equal(await page.locator('#page-dashboard').isVisible(),true);
    if (await page.locator('#guidePanel').isVisible()) await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    await page.locator('nav button').filter({hasText:'User Guide'}).click();
    assert.equal(await page.locator('#guidePanel').isVisible(),true,'User Guide opens on demand; page errors: '+pageErrors.join(' | '));
    await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    assert.equal(await page.locator('#guidePanel').isVisible(),false,'welcome guide can be dismissed');
    const mobileWidth = await page.evaluate(() => ({viewport:window.innerWidth,document:document.documentElement.scrollWidth}));
    assert.ok(mobileWidth.document <= mobileWidth.viewport + 1, `mobile layout overflows horizontally: ${mobileWidth.document}px > ${mobileWidth.viewport}px`);
    await page.getByRole('button',{name:/Create New Project/}).click();
    const savedBeforeReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedBeforeReload.projects.length,1,'new project is saved locally');
    assert.equal(savedBeforeReload.projects[0].title,'Untitled project');
    const preflightCodes = await page.evaluate(() => {
      const report = window.WritheonPreflight.extend({
        title:'Preflight fixture',author:'Test Author',audience:'Adult readers',type:'Fiction',
        chapters:[
          {title:'Opening',body:'TODO [INSERT final passage] lorem ipsum sample text.'},
          {title:'Opening',body:'A second deliberately short chapter for review.'}
        ],
        sources:[{}],publishingProfile:{destination:'Amazon KDP'}
      });
      return {codes:report.findings.map(item=>item.code),status:report.status,checks:report.checks};
    });
    for (const code of ['EDITORIAL_TODO','BRACKETED_INSTRUCTION','LOREM_IPSUM','DUPLICATE_CHAPTER_TITLES','INCOMPLETE_PUBLISHING_PROFILE','INCOMPLETE_SOURCE_RECORD']) assert.ok(preflightCodes.codes.includes(code), 'preflight detects '+code);
    assert.equal(preflightCodes.status,'needs-review');
    assert.ok(preflightCodes.checks > 11,'preflight adds deterministic checks to the baseline');
    const navSteps = await page.locator('nav button[data-step]').evaluateAll(buttons => buttons.map(button => button.dataset.step));
    assert.deepEqual(navSteps,['create-project','book-planning','character-profiles','story-blueprint','manuscript-editor','editing-revisions','book-design','cover-studio','quality-checks','publishing-preparation','export-download']);
    for (const step of navSteps) {
      await page.locator('nav button[data-step="'+step+'"]').click();
      const active = await page.locator('nav button[data-step="'+step+'"]').getAttribute('class');
      assert.match(active||'',/active/,'selected workflow step is highlighted: '+step);
      const pageId = await page.locator('nav button[data-step="'+step+'"]').getAttribute('data-page');
      await page.waitForFunction(id => {
        const section = document.getElementById('page-'+id);
        return !!section && !section.classList.contains('hidden');
      }, pageId);
    }
    await page.locator('nav button[data-page="publishing"]').click();
    assert.equal(await page.locator('#publishingProfileCard').isVisible(),true,'publishing profile is moved into its own manual workflow page');
    await page.locator('nav button[data-page="promptStudio"]').click();
    assert.equal(await page.locator('#publishingProfileCard').isVisible(),true,'the same publishing profile remains available in Prompt-to-Publish');
    await page.locator('nav button[data-page="publishing"]').click();
    assert.equal(await page.locator('#publishingProfileCard').isVisible(),true,'the publishing profile returns to the manual preparation page');
    await page.locator('nav button[data-page="settings"]').click();
    await page.locator('#aiConnectionMode').selectOption('direct');
    await page.locator('#apiKey').fill('gsk_test_persistent_placeholder');
    await page.locator('#modelId').fill('test-model-id');
    await page.locator('#uiTheme').selectOption('light');
    await page.locator('#uiFontScale').fill('1.15');
    await page.locator('#globalVoiceRate').fill('1.1');
    await page.locator('#globalDeviceVoice').selectOption('');
    await page.getByRole('button',{name:'Save Settings'}).click();
    await page.waitForFunction(() => document.getElementById('allSettingsStatus')?.textContent.includes('Settings saved'));
    let savedSettings = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedSettings.settings.theme,'light','theme is saved');
    assert.equal(savedSettings.settings.fontScale,1.15,'font size is saved');
    assert.equal(savedSettings.settings.voiceRate,1.1,'device voice reading speed is saved');
    assert.equal(savedSettings.ai.key,'gsk_test_persistent_placeholder','direct-mode API key is retained in local storage');
    assert.equal(savedSettings.ai.model,'test-model-id','AI model preference is retained');
    assert.equal(await page.locator('body').getAttribute('data-theme'),'light','light theme applies immediately');
    await page.reload({waitUntil:'networkidle'});
    assert.equal(await page.evaluate(()=>!!project()),true,'the last active project is restored for dashboard resume');
    await page.locator('nav button[data-page="settings"]').click();
    assert.equal(await page.locator('#uiTheme').inputValue(),'light','saved theme reloads');
    assert.equal(await page.locator('#uiFontScale').inputValue(),'1.15','saved font scale reloads');
    assert.equal(await page.locator('#globalVoiceRate').inputValue(),'1.1','saved voice speed reloads');
    await context.grantPermissions(['microphone']);
    await page.getByRole('button',{name:'Allow microphone access'}).click();
    await page.waitForFunction(() => {const s=document.getElementById('microphonePermissionStatus')?.textContent||'';return s&&!s.includes('has not been requested')&&!s.includes('Requesting');});
    const microphoneResult=await page.locator('#microphonePermissionStatus').innerText();
    assert.match(microphoneResult,/permission granted|permission was not granted|unavailable/i,'microphone permission request returns a clear supported or unavailable status');
    await page.locator('nav button[data-step="manuscript-editor"]').click();
    assert.equal(await page.locator('.manuscript-jump-rail').count(),1,'manuscript navigation rail is present');
    await page.locator('.manuscript-jump-rail button[aria-label="Jump to top"]').click();
    await page.locator('nav button[data-page="cover"]').click();
    await page.locator('#page-cover').waitFor({state:'visible',timeout:5000}).catch(async error=>{const visible=await page.locator('main section').evaluateAll(nodes=>nodes.filter(n=>!n.classList.contains('hidden')).map(n=>n.id));throw new Error('Cover Studio did not open after sidebar selection. Page errors: '+pageErrors.join(' | ')+'; visible sections: '+visible.join(', '));});
    await page.locator('#coverPlatform').selectOption('Amazon KDP');
    await page.locator('#coverEdition').selectOption('Paperback');
    await page.locator('#coverSpineCalculator').waitFor({state:'visible'});
    await page.locator('#coverPageCount').fill('300');
    await page.locator('#coverPaper').selectOption('bw-white');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('12.926 × 9.250 in'));
    let spineResult = await page.locator('#coverSpineResult').innerText();
    assert.match(spineResult,/300 formatted pages/);
    assert.match(spineResult,/0\.676 in \(17\.16 mm\)/);
    assert.match(spineResult,/12\.926 × 9\.250 in/);
    await page.locator('#coverPaper').selectOption('bw-cream');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('0.750 in'));
    spineResult = await page.locator('#coverSpineResult').innerText();
    assert.match(spineResult,/0\.750 in \(19\.05 mm\)/);
    await page.locator('#coverPageCount').fill('79');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('Calculation uses 80 formatted pages'));
    spineResult = await page.locator('#coverSpineResult').innerText();
    assert.match(spineResult,/KDP even-page rounding applied/);
    assert.match(spineResult,/Spine text may be used/);
    const savedCover = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects[0].cover);
    assert.equal(savedCover.pageCount,79,'the entered final page count is saved');
    assert.equal(savedCover.paper,'bw-cream','the selected paper type is saved');
    await page.locator('#coverPaper').selectOption('color-standard');
    await page.locator('#coverPageCount').fill('71');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('at least 72 formatted pages'));
    await page.locator('#coverPageCount').fill('300');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('0.676 in'));
    await page.locator('#coverPaper').selectOption('color-premium');
    await page.waitForFunction(() => document.getElementById('coverSpineResult')?.textContent.includes('0.704 in'));

    await page.locator('nav button[data-step="manuscript-editor"]').click();
    await page.waitForFunction(() => document.getElementById('msEditor')?.isContentEditable);
    await page.waitForFunction(() => document.getElementById('msFont')?.value === 'Georgia' && document.getElementById('msFontSize')?.value === '12.5' && document.getElementById('msLine')?.value === '16.5');
    assert.equal(await page.locator('#msFont').inputValue(),'Georgia','manuscript default font is Georgia');
    assert.equal(await page.locator('#msFontSize').inputValue(),'12.5','manuscript default type size is 12.5pt');
    assert.equal(await page.locator('#msLine').inputValue(),'16.5','manuscript default leading is 16.5pt');
    const manuscriptStyle = await page.locator('#msEditor').evaluate(el => ({font: getComputedStyle(el).fontFamily,size: getComputedStyle(el).fontSize,line: getComputedStyle(el).lineHeight}));
    assert.match(manuscriptStyle.font,/Georgia/);
    assert.ok(Math.abs(parseFloat(manuscriptStyle.size)-16.6667)<0.02,'12.5pt is applied as a physical point size');
    assert.equal(manuscriptStyle.line,'22px','16.5pt leading is applied as a physical point size');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects[0].manuscriptStyle?.size==='12.5');
    const savedStyle = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects[0].manuscriptStyle);
    assert.equal(savedStyle.size,'12.5','manuscript type size is saved in points');
    assert.equal(savedStyle.line,'16.5','manuscript leading is saved in points');

    await page.evaluate(() => { db.projects[0].chapters=[{title:'Chapter One',body:'Original chapter text.'}]; persist(); openManuscript(); });
    const chapterEditor=page.locator('#msEditor [data-chapter="0"]');
    await chapterEditor.waitFor({state:'visible'});
    await chapterEditor.fill('Edited chapter text survives navigation and reload.');
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects[0].chapters[0].body==='Edited chapter text survives navigation and reload.');
    await page.locator('nav button[data-page="dashboard"]').click();
    await page.locator('nav button[data-step="manuscript-editor"]').click();
    await page.waitForFunction(() => document.querySelector('#msEditor [data-chapter="0"]')?.innerText.includes('Edited chapter text survives navigation and reload.'));
    assert.match(await page.locator('#msEditor [data-chapter="0"]').innerText(),/Edited chapter text survives navigation and reload\./,'edited chapter text is restored after leaving and reopening the manuscript editor');

    await page.locator('nav button[data-page="export"]').click();
    await page.evaluate(() => { db.projects[0].chapters = [{title:'Chapter One',body:'A short sample chapter for validating manuscript exports.'}]; persist(); });
    const docxDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button',{name:'Download editable Word document (.docx)'}).click();
    const docxDownload = await docxDownloadPromise;
    assert.match(docxDownload.suggestedFilename(),/\.docx$/);
    const docxPath = await docxDownload.path();
    assert.ok(docxPath,'DOCX download completed');
    assert.equal(fs.readFileSync(docxPath).readUInt32LE(0),0x04034b50,'DOCX is a ZIP-based Office package');
    const epubDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button',{name:'Download reflowable ebook (.epub)'}).click();
    const epubDownload = await epubDownloadPromise;
    assert.match(epubDownload.suggestedFilename(),/\.epub$/);
    const epubPath = await epubDownload.path();
    assert.ok(epubPath,'EPUB download completed');
    assert.equal(fs.readFileSync(epubPath).readUInt32LE(0),0x04034b50,'EPUB is a ZIP-based ebook package');
    const backupDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button',{name:'Download project backup (.json)'}).click();
    const backupDownload = await backupDownloadPromise;
    const backupPath = await backupDownload.path();
    assert.ok(backupPath,'project backup download completed');
    const exportedBackup = JSON.parse(fs.readFileSync(backupPath,'utf8'));
    assert.equal(exportedBackup.projects.length,1,'backup contains the saved project');
    assert.equal(exportedBackup.projects[0].title,'Untitled project');
    await page.evaluate(() => localStorage.removeItem('writheon_foundation_v01'));
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#page-dashboard').isVisible(),true,'app reopens after local project data is cleared');
    if (await page.locator('#guidePanel').isVisible()) {
      await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    }
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#dashboardImport').setInputFiles(backupPath);
    await page.waitForFunction(() => {
      const restored = JSON.parse(localStorage.getItem('writheon_foundation_v01') || 'null');
      return Array.isArray(restored?.projects) && restored.projects.length === 1;
    });
    const restoredBackup = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(restoredBackup.projects[0].title,'Untitled project','backup restores the original project after local data loss');
    const manifest = await page.evaluate(async () => await (await fetch('./manifest.webmanifest')).json());
    assert.equal(manifest.display,'standalone');
    assert.ok(manifest.icons.some(icon => icon.src === './writheon-app-icon.svg'));
    for (const iconPath of ['./writheon-icon-192.png','./writheon-icon-512.png','./writheon-icon-maskable-512.png']) {
      assert.ok(manifest.icons.some(icon => icon.src === iconPath), `manifest includes ${iconPath}`);
      assert.equal((await page.request.get(`http://localhost:${address.port}/${iconPath.slice(2)}`)).status(),200,`${iconPath} is served`);
    }
    const iconResponse = await page.request.get(`http://localhost:${address.port}/writheon-app-icon.svg`);
    assert.equal(iconResponse.status(),200);
    assert.match(await iconResponse.text(),/Writheon app icon/);
    assert.equal(await page.locator('#updateBanner').count(),1,'update notice is present for service-worker upgrades');
    assert.equal(await page.locator('#updateBanner').isVisible(),false,'update notice stays hidden until a new service worker takes control');
    const workerSource = await page.evaluate(async () => await (await fetch('./service-worker.js')).text());
    assert.match(workerSource,/writheon-shell-1\.5\.11/,'service-worker cache version is bumped for the new update experience');
    await page.evaluate(() => {
      const p=project();p.production=p.production||{};p.production.mode='assisted';
      p.production.decisions=[{topic:'Point of view',recommended:'Third-person limited',reason:'Keeps the reader close to the lead character.',alternatives:['First person','Third-person omniscient'],status:'pending',selected:'',source:'Writheon recommendation'}];
      p.production.decisionLog=[];p.production.assumptions=['Chapter titles are provisional and can be revised.'];
      p.narrativePlan={pov:'Third-person limited',tense:'Past tense'};
      persist();showPage('promptStudio');renderPromptStudio();
    });
    await page.locator('#promptDecisionGate').waitFor({state:'visible'});
    assert.equal(await page.locator('#promptDecisionCount').innerText(),'1 pending');
    assert.equal(await page.locator('#promptAssumptions').isVisible(),true);
    await page.locator('#approvePromptDecisionsBtn').click();
    assert.equal(await page.evaluate(()=>project().production.decisions[0].status),'pending','AutoPilot does not approve a recommendation without an explicit user selection');
    await page.locator('#promptDecisionChoice0').selectOption('First person');
    await page.locator('#approvePromptDecisionsBtn').click();
    await page.waitForFunction(()=>project().production.decisionLog.length===1);
    const approved=await page.evaluate(()=>({pov:project().narrativePlan.pov,decision:project().production.decisions[0],history:project().production.decisionLog[0]}));
    assert.equal(approved.pov,'First person','the approved choice updates the story blueprint');
    assert.equal(approved.decision.status,'approved','the decision is no longer pending');
    assert.equal(approved.history.selected,'First person','the user choice is recorded');
    assert.equal(approved.history.source,'user-choice','the decision log records the choice source');
    assert.equal(await page.locator('#promptDecisionHistory').isVisible(),true,'approved decisions remain visible in history');
    await page.locator('nav button[data-page="dashboard"]').click();
    assert.equal(await page.locator('#page-dashboard').isVisible(),true);
    assert.equal(await page.locator('.header-wordmark .brand-tagline').innerText(),'CREATE ☆ WRITE ☆ PUBLISH');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null,{timeout:10000});
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.match(await page.title(),/Writheon/);
    assert.equal(await page.locator('#page-dashboard').isVisible(),true);
    const savedAfterReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedAfterReload.projects.length,1,'saved project survives offline reload');
    assert.deepEqual(pageErrors,[]);
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});


test('corrupt local project storage is preserved and can be downloaded before a fresh workspace is saved', async () => {
  const raw = '{broken saved project JSON';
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
  await context.addInitScript(value => localStorage.setItem('writheon_foundation_v01', value), raw);
  const page = await context.newPage();
  try {
    await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
    if (await page.locator('#guidePanel').isVisible()) await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    const notice = page.locator('#storageRecoveryNotice');
    await notice.waitFor({state:'visible',timeout:10000});
    assert.match(await notice.innerText(),/Saved project data needs recovery/);
    const recoveryKey = await page.evaluate(() => Object.keys(localStorage).find(key => key.startsWith('writheon_foundation_v01_recovery_')));
    assert.ok(recoveryKey,'raw recovery copy is saved separately when browser storage permits');
    assert.equal(await page.evaluate(key => localStorage.getItem(key), recoveryKey), raw);
    assert.equal(await page.evaluate(() => localStorage.getItem('writheon_foundation_v01')), raw,'corrupt source is not overwritten before the user downloads it');

    const downloadPromise = page.waitForEvent('download');
    await notice.getByRole('button',{name:'Download original recovery data'}).click();
    const download = await downloadPromise;
    const downloadPath = await download.path();
    assert.equal(fs.readFileSync(downloadPath,'utf8'), raw,'download contains the exact original raw data');

    page.once('dialog', dialog => dialog.accept());
    await notice.getByRole('button',{name:'Start with a fresh workspace'}).click();
    await page.waitForFunction(() => document.getElementById('storageRecoveryNotice')?.classList.contains('hidden'));
    const fresh = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.deepEqual(fresh.projects,[]);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), recoveryKey), null,'recovery key is removed only after the raw data has been downloaded');
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
