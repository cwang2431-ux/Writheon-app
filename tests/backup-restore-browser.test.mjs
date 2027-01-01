import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('project backup exports, strips provider secrets, restores project data and preserves local credentials',async()=>{
 const server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  const relative=pathname==='/'?'index.html':pathname.slice(1);
  const file=path.resolve(root,relative);
  if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html')){res.writeHead(403);res.end('Forbidden');return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const address=server.address();
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 let importAlert='';
 page.on('pageerror',error=>errors.push(error.message));
 page.on('dialog',async dialog=>{if(dialog.type()==='confirm'||dialog.type()==='alert'){if(dialog.type()==='alert')importAlert=dialog.message();await dialog.accept();}});
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'writheon-backup-'));
 try{
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>{
   closeGuide();
   newProject();
   const p=project();
   p.title='Backup Round Trip — Original';
   p.author='Karl Wong';
   p.idea='A saved project that must survive export and restore.';
   p.chapters=[{title:'Chapter One',body:'The original manuscript text must return after restoring the backup.',status:'Drafted'}];
   p.core=p.core||{};
   db.ai={...(db.ai||{}),key:'local-ai-secret-for-test',model:'openai/gpt-oss-120b'};
   db.integrations={...(db.integrations||{}),aiMode:'worker',gatewayUrl:'https://worker.example',gatewayToken:'local-gateway-secret-for-test'};
   persist();
  });
  const before=await page.evaluate(()=>({id:project().id,title:project().title,body:project().chapters[0].body,stored:JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects.length}));
  assert.equal(before.title,'Backup Round Trip — Original');
  assert.equal(before.stored,1,'the source project is durably stored before export');
  await page.evaluate(()=>showPage('export'));
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download project backup (.json)'}).click();
  const download=await downloadPromise;
  const backupPath=path.join(temp,'writheon-backup.json');
  await download.saveAs(backupPath);
  const backup=JSON.parse(fs.readFileSync(backupPath,'utf8'));
  assert.equal(backup.projects.length,1);
  assert.equal(backup.projects[0].id,before.id);
  assert.equal(backup.projects[0].chapters[0].body,before.body);
  assert.ok(!backup.ai?.key,'exported backup must not contain the local AI API key');
  assert.ok(!backup.integrations?.gatewayToken,'exported backup must not contain the personal gateway token');
  await page.evaluate(()=>{
   newProject();
   const p=project();
   p.title='Temporary Replacement Project';
   persist();
   showPage('home');
  });
  assert.equal(await page.evaluate(()=>db.projects.length),2,'test establishes a different local state before restore');
  await page.locator('#homeImport').setInputFiles(backupPath);
  await page.waitForFunction(()=>document.getElementById('saveStatus')?.textContent?.includes('Backup imported'));
  const after=await page.evaluate(()=>({
   count:db.projects.length,
   active:project()?.id,
   title:project()?.title,
   body:project()?.chapters?.[0]?.body,
   aiKey:db.ai?.key,
   gatewayToken:db.integrations?.gatewayToken,
   gatewayUrl:db.integrations?.gatewayUrl,
   mode:db.integrations?.aiMode
  }));
  assert.equal(after.count,1,'restore replaces the local project set only after validation');
  assert.equal(after.active,before.id,'restored project becomes active');
  assert.equal(after.title,before.title);
  assert.equal(after.body,before.body);
  assert.equal(after.aiKey,'local-ai-secret-for-test','restore keeps the current device AI key');
  assert.equal(after.gatewayToken,'local-gateway-secret-for-test','restore keeps the current device gateway token');
  assert.equal(after.gatewayUrl,'https://worker.example','restore keeps the current device gateway URL');
  assert.equal(after.mode,'worker','restore keeps the current execution mode');
  assert.match(importAlert,/Backup imported successfully/i,'the UI confirms successful restore');
  await page.reload({waitUntil:'domcontentloaded'});
  try{
   await page.waitForFunction(expectedId=>Array.isArray(db?.projects)&&db.projects.length===1&&db.active===expectedId&&project()?.id===expectedId,before.id,{timeout:10000});
  }catch(error){
   const diagnostics=await page.evaluate(()=>({
    href:location.href,
    readyState:document.readyState,
    database:typeof db==='undefined'?'undefined':{active:db.active,projectIds:db.projects?.map(p=>p.id),titles:db.projects?.map(p=>p.title)},
    storageKeys:Object.keys(localStorage),
    storedDatabase:(()=>{try{const x=JSON.parse(localStorage.getItem('writheon_foundation_v01'));return x&&{active:x.active,projectIds:x.projects?.map(p=>p.id),titles:x.projects?.map(p=>p.title)}}catch(e){return String(e)}})(),
    saveStatus:document.getElementById('saveStatus')?.textContent
   }));
   error.message+='\\nReload diagnostics: '+JSON.stringify(diagnostics);
   throw error;
  }
  assert.equal(await page.evaluate(()=>project().title),before.title,'restored project survives a subsequent browser reload');
  assert.deepEqual(errors,[],'backup export and restore produce no uncaught browser errors');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
  fs.rmSync(temp,{recursive:true,force:true});
 }
});
