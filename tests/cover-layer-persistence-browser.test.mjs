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

test('manual cover layer typography and effects survive save, reload and backup restore',async()=>{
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
 page.on('pageerror',error=>errors.push(error.message));
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'writheon-cover-roundtrip-'));
 try{
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>{closeGuide();newProject();showPage('designStudio')});
  const imagePath=path.join(temp,'imported-cover.png');
  fs.writeFileSync(imagePath,Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNgAAAAAgABSK+kcQAAAABJRU5ErkJggg==','base64'));
  await page.locator('#w15CoverImage').setInputFiles(imagePath);
  await page.waitForFunction(()=>{const state=JSON.parse(localStorage.getItem('writheon_foundation_v01')||'{}');return Boolean(state.projects?.[0]?.core?.designStudio?.sourceImageData?.startsWith('data:image/png'));});
  const importedImage=await page.evaluate(()=>project().core.designStudio.sourceImageData);
  assert.ok(importedImage.startsWith('data:image/png'),'imported cover image must persist immediately without Save editable design');
  await page.getByRole('button',{name:'Add text layer'}).click();
  await page.locator('#w15LayerText').fill('Layer round-trip proof');
  await page.locator('#w15LayerX').fill('42');
  await page.locator('#w15LayerY').fill('57');
  await page.locator('#w15LayerSize').fill('64');
  await page.locator('#w15LayerWeight').selectOption('bold');
  await page.locator('#w15LayerStyle').selectOption('italic');
  await page.locator('#w15LayerSpacing').fill('138');
  await page.locator('#w15LayerOpacity').fill('63');
  await page.locator('#w15LayerShadow').selectOption('strong');
  await page.locator('#w15LayerColor').evaluate((element,value)=>{element.value=value;element.dispatchEvent(new Event('change',{bubbles:true}));},'#e8c477');
  await page.locator('#w15LayerAlign').selectOption('left');
  const operations=await page.evaluate(()=>{
   const originalId=w15GetSelectedLayerId();
   w15DuplicateSelectedLayer();
   const duplicateId=w15GetSelectedLayerId();
   w15MoveSelectedLayer(-1);
   const orderAfterMove=project().core.designStudio.layers.map(layer=>layer.id);
   w15DeleteSelectedLayer();
   w15SelectLayer(originalId);
   return {originalId,duplicateId,orderAfterMove,layers:project().core.designStudio.layers.map(layer=>({id:layer.id,text:layer.text}))};
  });
  assert.ok(operations.orderAfterMove.indexOf(operations.duplicateId)<operations.orderAfterMove.indexOf(operations.originalId),'Move down must change the duplicated layer stacking order.');
  assert.ok(operations.layers.some(layer=>layer.id===operations.originalId),'Deleting a duplicate must preserve the original layer.');
  assert.ok(!operations.layers.some(layer=>layer.id===operations.duplicateId),'Deleted duplicate must be removed from the project model.');
  const crudSaved=await page.evaluate(()=>JSON.parse(localStorage.getItem('writheon_foundation_v01')||'{}').projects?.[0]?.core?.designStudio?.layers||[]);
  const autoSaved=crudSaved.find(layer=>layer.id===operations.originalId);
  assert.ok(autoSaved,'layer property edits must persist before the manual Save editable design action.');
  assert.deepEqual(
   {text:autoSaved.text,x:autoSaved.x,y:autoSaved.y,fontSize:autoSaved.fontSize,weight:autoSaved.weight,style:autoSaved.style,lineSpacing:autoSaved.lineSpacing,opacity:autoSaved.opacity,shadow:autoSaved.shadow,color:autoSaved.color,align:autoSaved.align},
   {text:'Layer round-trip proof',x:42,y:57,fontSize:64,weight:'bold',style:'italic',lineSpacing:138,opacity:63,shadow:'strong',color:'#e8c477',align:'left'},
   'selected-layer edits must be durable immediately after the control change'
  );
  assert.ok(crudSaved.some(layer=>layer.id===operations.originalId),'add/duplicate/reorder/delete operations must persist their final state.');
  assert.ok(!crudSaved.some(layer=>layer.id===operations.duplicateId),'deleted layer must not remain in persisted project state.');
  await page.getByRole('button',{name:'Save editable design'}).click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('writheon_foundation_v01')||'{}').projects?.[0]?.core?.designStudio?.layers?.some(layer=>layer.text==='Layer round-trip proof'));
  const saved=await page.evaluate(()=>{
   const p=JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects[0];
   return p.core.designStudio.layers.find(layer=>layer.text==='Layer round-trip proof');
  });
  assert.deepEqual(
   {x:saved.x,y:saved.y,fontSize:saved.fontSize,weight:saved.weight,style:saved.style,lineSpacing:saved.lineSpacing,opacity:saved.opacity,shadow:saved.shadow,color:saved.color,align:saved.align},
   {x:42,y:57,fontSize:64,weight:'bold',style:'italic',lineSpacing:138,opacity:63,shadow:'strong',color:'#e8c477',align:'left'},
   'all editable typography/effect properties must be stored in the project model'
  );
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>Array.isArray(db?.projects)&&db.projects.length===1);
  assert.equal(await page.evaluate(()=>project().core.designStudio.sourceImageData),importedImage,'imported artwork source must survive browser reload');
  await page.evaluate(()=>showPage('designStudio'));
  await page.evaluate(()=>w15SelectLayer(project().core.designStudio.layers.find(layer=>layer.text==='Layer round-trip proof').id));
  const restored=await page.evaluate(()=>({
   layer:project().core.designStudio.layers.find(layer=>layer.text==='Layer round-trip proof'),
   controls:{
    weight:document.getElementById('w15LayerWeight').value,
    style:document.getElementById('w15LayerStyle').value,
    lineSpacing:Number(document.getElementById('w15LayerSpacing').value),
    opacity:Number(document.getElementById('w15LayerOpacity').value),
    shadow:document.getElementById('w15LayerShadow').value
   }
  }));
  assert.equal(restored.layer.text,'Layer round-trip proof');
  assert.deepEqual(restored.controls,{weight:'bold',style:'italic',lineSpacing:138,opacity:63,shadow:'strong'},'layer selection must restore saved settings into the editor controls');
  await page.evaluate(()=>showPage('export'));
  const downloadPromise=page.waitForEvent('download');
  await page.getByRole('button',{name:'Download project backup (.json)'}).click();
  const download=await downloadPromise;
  const backupPath=path.join(temp,'cover-roundtrip.json');
  await download.saveAs(backupPath);
  const backup=JSON.parse(fs.readFileSync(backupPath,'utf8'));
  const backupLayer=backup.projects[0].core.designStudio.layers.find(layer=>layer.text==='Layer round-trip proof');
  assert.ok(backupLayer,'backup must include editable cover layer data');
  assert.equal(backupLayer.style,'italic');
  assert.equal(backupLayer.lineSpacing,138);
  assert.equal(backupLayer.opacity,63);
  assert.equal(backupLayer.shadow,'strong');
  assert.deepEqual(errors,[],'cover save/reload/backup flow must not produce uncaught browser errors');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
  fs.rmSync(temp,{recursive:true,force:true});
 }
});
