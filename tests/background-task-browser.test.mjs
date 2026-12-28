import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { randomUUID } from 'node:crypto';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('chapter AI tasks continue server-side and recover safely after Writheon is reopened', async () => {
  const tasks = new Map();
  let resolveCreated, resolveNextTask = null;
  const created = new Promise(resolve => { resolveCreated = resolve; });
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
  await context.route('https://gateway.test/**', async route => {
    const request = route.request();
    const origin = request.headers().origin || 'http://localhost';
    const cors = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'content-type, x-writheon-token','Access-Control-Max-Age':'600','Cache-Control':'no-store'};
    if (request.method() === 'OPTIONS') { await route.fulfill({status:204,headers:cors,body:''}); return; }
    const url = new URL(request.url());
    if (url.pathname === '/api/tasks' && request.method() === 'POST') {
      const body = request.postDataJSON();
      const task = {
        id: randomUUID(), idempotencyKey:body.idempotencyKey, type:body.type,
        status:'queued', attempts:0, maxAttempts:body.maxAttempts || 3,
        createdAt:Date.now(), updatedAt:Date.now(), providerStatus:null,
        result:null, contentType:'application/json', error:null, outcomeUnknown:false
      };
      tasks.set(task.idempotencyKey, task);
      if(resolveCreated){resolveCreated(task.idempotencyKey);resolveCreated=null;}
      if(resolveNextTask){resolveNextTask(task.idempotencyKey);resolveNextTask=null;}
      const resultText = tasks.size===1 ? 'Recovered chapter text from the durable task executor.' : 'Late background result must not replace the manual edit.';
      setTimeout(() => {
        task.status = 'completed';
        task.providerStatus = 200;
        task.result = JSON.stringify({choices:[{message:{content:resultText}}]});
        task.updatedAt = Date.now();
      }, 650);
      await route.fulfill({status:202,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({task,deduplicated:false})});
      return;
    }
    const byKey = url.pathname.match(/^\/api\/tasks\/by-key\/([A-Za-z0-9._:-]{8,128})$/);
    if (byKey && request.method() === 'GET') {
      const task = tasks.get(byKey[1]);
      await route.fulfill({status:task?200:404,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify(task?{task}:{error:{message:'Task not found.'}})});
      return;
    }
    const byId = url.pathname.match(/^\/api\/tasks\/([A-Za-z0-9-]{8,64})$/);
    if (byId && request.method() === 'GET') {
      const task = [...tasks.values()].find(x => x.id === byId[1]);
      await route.fulfill({status:task?200:404,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify(task?{task}:{error:{message:'Task not found.'}})});
      return;
    }
    await route.fulfill({status:404,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({error:{message:'Unknown test route.'}})});
  });

  try {
    const page = await context.newPage();
    await page.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await page.evaluate(() => {
      closeGuide();
      newProject();
      const p = project();
      p.title = 'Background Recovery Test';
      p.chaptersTarget = 1;
      p.wordTarget = 100;
      p.outlineData = {chapters:[{title:'Chapter One',summary:'A short test chapter.'}]};
      p.chapters = [{title:'Chapter One',outline:'A short test chapter.',targetWords:100,status:'Planned',body:''}];
      db.integrations = {aiMode:'worker',gatewayUrl:'https://gateway.test',gatewayToken:'test-personal-token'};
      db.ai.model = 'openai/gpt-oss-120b';
      selectedChapter = 0;
      persist();
      showPage('writer');
      selectChapter(0,false);
      document.getElementById('aiInstruction').value = 'Write a concise test chapter.';
    });
    const projectId = await page.evaluate(() => project().id);
    await page.evaluate(() => { void runAI(); return true; });
    const key = await Promise.race([
      created,
      new Promise((_,reject) => setTimeout(() => reject(new Error('Background task was not submitted.')),10000))
    ]);
    await page.waitForFunction(() => {
      const state = JSON.parse(localStorage.getItem('writheon_foundation_v01'));
      const p = state.projects.find(x => x.id === state.active);
      return !!p?.core?.backgroundTasks?.[0]?.taskId;
    },null,{timeout:10000});
    // Simulate the app closing before it could save the server task ID; recovery must use the idempotency key.
    await page.evaluate(() => { const p=project(); const task=p.core.backgroundTasks[0]; task.taskId=null; task.status='submission-uncertain'; persist(); });
    await page.close();
    await new Promise(resolve => setTimeout(resolve,900));
    assert.equal(tasks.get(key).status,'completed','the server task completes after the writing page is closed');

    const reopened = await context.newPage();
    await reopened.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await reopened.evaluate(id => {
      db.active = id;
      selectedChapter = 0;
      persist();
      showPage('writer');
    },projectId);
    await reopened.waitForFunction(id => {
      const state = JSON.parse(localStorage.getItem('writheon_foundation_v01'));
      const p = state.projects.find(x => x.id === id);
      return p?.core?.backgroundTasks?.[0]?.status === 'applied' && p.chapters[0].body.includes('Recovered chapter text');
    },projectId,{timeout:15000});
    const recovered = await reopened.evaluate(id => {
      const state = JSON.parse(localStorage.getItem('writheon_foundation_v01'));
      const p = state.projects.find(x => x.id === id);
      return {body:p.chapters[0].body,status:p.core.backgroundTasks[0].status};
    },projectId);
    assert.equal(recovered.status,'applied');
    assert.match(recovered.body,/Recovered chapter text/);
    await reopened.close();

    // A second task verifies that a newer manual edit is never overwritten by late AI output.
    const secondCreated = new Promise(resolve => { resolveNextTask = resolve; });
    const secondPage=await context.newPage();
    await secondPage.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await secondPage.evaluate(id=>{db.active=id;selectedChapter=0;persist();showPage('writer');document.getElementById('aiInstruction').value='Generate another chapter revision.';},projectId);
    await secondPage.evaluate(()=>{void runAI();return true;});
    const secondKey=await Promise.race([secondCreated,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Second task was not submitted.')),10000))]);
    await secondPage.evaluate(key=>{window.__testSecondTaskKey=key;},secondKey);
    await secondPage.waitForFunction(()=>{const state=JSON.parse(localStorage.getItem('writheon_foundation_v01'));const p=state.projects.find(x=>x.id===state.active);return !!p?.core?.backgroundTasks?.find(t=>t.idempotencyKey===window.__testSecondTaskKey&&t.taskId);},null,{timeout:10000});
    await secondPage.evaluate(()=>{let p=project(),chapter=p.chapters[0];let expected=backgroundTaskSourceHash(chapter.title+'\\n'+(chapter.outline||'')+'\\n'+chapter.body);document.getElementById('chapterBody').value='Unsaved editor text changed while the task was running.';window.__unsavedEditorGuard=!backgroundTaskSourceMatches(p,0,chapter,expected);document.getElementById('chapterBody').value='New manual text written after the AI request started.';saveChapter();persist();});
    await secondPage.close();
    await new Promise(resolve=>setTimeout(resolve,900));
    const finalPage=await context.newPage();
    await finalPage.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await finalPage.evaluate(id=>{db.active=id;selectedChapter=0;persist();showPage('writer');},projectId);
    await finalPage.waitForFunction(id=>{const state=JSON.parse(localStorage.getItem('writheon_foundation_v01'));const p=state.projects.find(x=>x.id===id);return p?.core?.backgroundTasks?.some(t=>t.idempotencyKey&&t.status==='completed-review-required');},projectId,{timeout:15000});
    const guarded=await finalPage.evaluate(id=>{const state=JSON.parse(localStorage.getItem('writheon_foundation_v01'));const p=state.projects.find(x=>x.id===id);const t=p.core.backgroundTasks.find(x=>x.status==='completed-review-required');return {body:p.chapters[0].body,output:t?.output,error:t?.error};},projectId);
    assert.equal(guarded.body,'New manual text written after the AI request started.','newer user writing is preserved');
    const unsavedGuard = await finalPage.evaluate(() => window.__unsavedEditorGuard);
    assert.equal(unsavedGuard,true,'unsaved editor text is also detected before persistence');
    assert.match(guarded.output,/Late background result/,'late AI output is preserved for manual review');
    assert.match(guarded.error,/did not overwrite newer writing/);
    assert.ok(tasks.has(secondKey));
    await finalPage.close();
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
