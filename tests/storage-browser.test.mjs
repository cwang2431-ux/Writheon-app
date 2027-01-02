import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json', '.png':'image/png' };

test('corrupt local project storage is preserved, downloadable and never silently overwritten', async () => {
  const raw = '{"projects":[broken recovery test';
  const server = http.createServer((req,res) => {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root,relative);
    if (!file.startsWith(root+path.sep) && file !== path.join(root,'index.html')) { res.writeHead(403);res.end('Forbidden');return; }
    fs.readFile(file,(error,data) => {
      if(error){res.writeHead(404);res.end('Not found');return;}
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address=server.address();
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow',acceptDownloads:true});
  await context.addInitScript(value=>localStorage.setItem('writheon_foundation_v01',value),raw);
  await context.addInitScript(()=>{
    window.__writheonRecoveryDownloads=[];
    const nativeClick=HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click=function(){
      if(this.download)window.__writheonRecoveryDownloads.push({href:this.href,filename:this.download});
      return nativeClick.call(this);
    };
  });
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    await page.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await page.waitForSelector('#storageRecoveryNotice:not(.hidden)');
    assert.match(await page.locator('#storageRecoveryNotice').innerText(),/Saved project data needs recovery/);
    const state=await page.evaluate(()=>{
      const key=Object.keys(localStorage).find(item=>item.startsWith('writheon_foundation_v01_recovery_'));
      return {
        recoveryKey:key||null,
        recoveryRaw:key?localStorage.getItem(key):null,
        database:JSON.parse(localStorage.getItem('writheon_foundation_v01'))
      };
    });
    assert.ok(state.recoveryKey,'a separate recovery copy is stored');
    assert.equal(state.recoveryRaw,raw,'the original corrupt value is preserved byte-for-byte');
    assert.deepEqual(state.database.projects,[],'the app starts with a safe empty working database');

    await page.getByRole('button',{name:'Download original recovery data'}).click();
    const download=await page.evaluate(()=>window.__writheonRecoveryDownloads[0]||null);
    assert.ok(download,'the recovery action creates and clicks a browser download link');
    assert.match(download.href,/^blob:/,'the recovery file is delivered from a generated Blob URL');
    assert.match(download.filename,/writheon-storage-recovery-/);

    page.once('dialog',dialog=>dialog.accept());
    await page.getByRole('button',{name:'Start with a fresh workspace'}).click();
    await page.waitForFunction(()=>document.getElementById('storageRecoveryNotice').classList.contains('hidden'));
    const finalState=await page.evaluate(()=>({
      projects:JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects,
      recoveryKeys:Object.keys(localStorage).filter(key=>key.startsWith('writheon_foundation_v01_recovery_'))
    }));
    assert.deepEqual(finalState.projects,[]);
    assert.equal(finalState.recoveryKeys.length,0,'the downloaded recovery copy is removed only after the user confirms a fresh workspace');
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
});


test('storage quota failures never report a save and preserve the last durable project snapshot', async () => {
  const server = http.createServer((req,res) => {
    const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root,relative);
    if (!file.startsWith(root+path.sep) && file !== path.join(root,'index.html')) { res.writeHead(403);res.end('Forbidden');return; }
    fs.readFile(file,(error,data) => {
      if(error){res.writeHead(404);res.end('Not found');return;}
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const address=server.address();
  const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  const page=await context.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    await page.goto('http://localhost:'+address.port+'/',{waitUntil:'networkidle'});
    await page.evaluate(()=>{closeGuide();showPage('home');});
    await page.getByRole('button',{name:/Create new project/i}).click();
    await page.waitForFunction(()=>project()?.id);
    const baseline=await page.evaluate(()=>JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    await page.evaluate(()=>{
      const nativeSetItem=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==='writheon_foundation_v01')throw new DOMException('Synthetic storage quota exceeded','QuotaExceededError');
        return nativeSetItem.call(this,key,value);
      };
      project().title='Unsaved title after simulated quota failure';
      persist();
    });
    const result=await page.evaluate(()=>({
      status:document.getElementById('saveStatus')?.textContent||'',
      durable:JSON.parse(localStorage.getItem('writheon_foundation_v01')),
      inMemoryTitle:project()?.title||''
    }));
    assert.match(result.status,/Save failed/,'the UI clearly reports the failed durable write');
    assert.doesNotMatch(result.status,/Saved locally/,'the UI must not claim the edit was saved');
    assert.equal(result.durable.projects[0].title,baseline.projects[0].title,'the prior durable snapshot remains intact');
    assert.equal(result.inMemoryTitle,'Unsaved title after simulated quota failure','the failed edit remains visible in the current session');
    assert.deepEqual(errors,[],'the quota failure is handled without an uncaught browser exception');
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve=>server.close(resolve));
  }
});
