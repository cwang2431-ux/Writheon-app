import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Create New Project works from Project Home and My Projects, saves, and survives reload',async()=>{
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
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>{closeGuide();showPage('home');});
  await page.getByRole('button',{name:/Create new project/i}).click();
  await page.waitForFunction(()=>document.getElementById('page-director')&&!document.getElementById('page-director').classList.contains('hidden'));
  const first=await page.evaluate(()=>({id:project()?.id,count:db.projects.length,active:db.active,wizard,stored:JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects.length}));
  assert.ok(first.id,'Project Home creates a project record');
  assert.equal(first.count,1);
  assert.equal(first.active,first.id);
  assert.equal(first.stored,1,'new project is persisted before the Book Director opens');
  assert.equal(first.wizard,1,'new project starts at Book Director step one');
  await page.locator('#pTitle').fill('Project Home Creation Test');
  await page.locator('#pIdea').fill('Verify the create-project workflow end to end.');
  await page.evaluate(()=>{saveBrief(true);showPage('projects');});
  await page.getByRole('button',{name:/New project/i}).click();
  await page.waitForFunction(()=>document.getElementById('page-director')&&!document.getElementById('page-director').classList.contains('hidden'));
  const second=await page.evaluate(()=>({id:project()?.id,count:db.projects.length,active:db.active,stored:JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects.length}));
  assert.ok(second.id&&second.id!==first.id,'My Projects creates a distinct project');
  assert.equal(second.count,2);
  assert.equal(second.active,second.id);
  assert.equal(second.stored,2,'second project is persisted');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Array.isArray(db?.projects)&&db.projects.length===2);
  const restored=await page.evaluate(()=>({count:db.projects.length,active:project()?.id,titles:db.projects.map(p=>p.title)}));
  assert.equal(restored.count,2,'both projects survive a browser reload');
  assert.ok(restored.titles.includes('Project Home Creation Test'),'the first project title survives reload');
  assert.deepEqual(errors,[],'project creation and reload produce no uncaught browser errors');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
});
