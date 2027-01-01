import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('paperback full-wrap PDF uses saved KDP geometry and fails closed for invalid inputs',async()=>{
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
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 try{
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>closeGuide());
  const configure=async(overrides={})=>page.evaluate(overrides=>{
   if(!project())newProject();
   const pj=project();
   pj.title='Full Wrap Regression';
   pj.author='Test Author';
   const source=document.createElement('canvas');
   source.width=overrides.sourceWidth||1800;
   source.height=overrides.sourceHeight||2700;
   const sourceContext=source.getContext('2d');
   sourceContext.fillStyle='#263b56';sourceContext.fillRect(0,0,source.width,source.height);
   sourceContext.fillStyle='#ffffff';sourceContext.font='bold 90px Georgia';sourceContext.fillText('Full Wrap Test',80,180);
   const sourceImageData=overrides.noArtwork?null:source.toDataURL('image/png');
   const spine=120*0.002252;
   const cover={
    platform:'Amazon KDP',edition:'Paperback',printPageCount:120,trim:'5 × 8 in',printPaper:'White',
    back:'A concise back-cover description for a regression test.',
    bio:'Test author biography.',
    printSpecCalculation:{
     status:'planning-estimate-only',platform:'Amazon KDP',edition:'Paperback',pages:120,trim:'5 × 8 in',paper:'White',
     spineWidthInches:spine,bleedInches:0.125,spreadWidthInches:10+spine+0.25,spreadHeightInches:8.25,
     spineTextDraftAllowed:true
    }
   };
   Object.assign(cover,overrides.cover||{});
   if(overrides.stalePages)cover.printPageCount=121;
   pj.cover=cover;
   pj.core.designStudio={
    orientation:'portrait',width:1600,height:2560,bg:'#17233b',textColor:'#ffffff',
    title:pj.title,subtitle:'',author:pj.author,titleSize:90,fit:'cover',layers:[],
    sourceImageData:overrides.savedCompositionOnly?null:sourceImageData,
    imageData:overrides.savedCompositionOnly?sourceImageData:null,
    updated:overrides.savedCompositionOnly?Date.now():0
   };
   persist();
   showPage('designStudio');
   return {title:pj.title,cover:pj.cover,sourceWidth:source.width,sourceHeight:source.height};
  },overrides);
  const valid=await configure();
  const built=await page.evaluate(async()=>{const r=await window.w15BuildFullWrapPdf();if(!r.ok)return {ok:false,message:r.message};return {ok:true,filename:r.filename,widthInches:r.widthInches,heightInches:r.heightInches,spineWidthInches:r.spineWidthInches,ppi:r.pixelsPerInch,certified:r.certified,bytes:Array.from(new Uint8Array(await r.blob.arrayBuffer()))};});
  assert.equal(built.ok,true,built.message||'valid paperback full-wrap draft should build');
  assert.ok(Math.abs(built.widthInches-10.52024)<1e-9,'full-wrap width matches the KDP formula');
  assert.ok(Math.abs(built.heightInches-8.25)<1e-9,'full-wrap height matches trim plus bleed');
  assert.ok(Math.abs(built.spineWidthInches-0.27024)<1e-9,'spine width matches 120 white-paper pages');
  assert.equal(built.ppi,300);
  assert.equal(built.certified,false,'formula-based draft must never claim printer certification');
  const pdf=new TextDecoder('latin1').decode(Uint8Array.from(built.bytes));
  assert.match(pdf,/\/Type \/Page\b/,'output contains a PDF page');
  assert.match(pdf,/\/Width 3156 \/Height 2475\b/,'raster artwork is generated at the expected 300-PPI pixel dimensions');
  const mediaBox=pdf.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
  assert.ok(mediaBox,'PDF page has an explicit MediaBox');
  assert.ok(Math.abs(Number(mediaBox[1])-10.52024*72)<0.0051,'PDF width matches the calculated wrap spread');
  assert.ok(Math.abs(Number(mediaBox[2])-8.25*72)<0.0051,'PDF height matches trim plus bleed');
  assert.ok(valid.sourceWidth/5>=300&&valid.sourceHeight/8>=300,'fixture source image meets the app resolution gate');

  await configure({savedCompositionOnly:true});
  const savedCompositionBefore=await page.evaluate(()=>project().core.designStudio.imageData);
  const savedCompositionBuild=await page.evaluate(async()=>{
   const r=await window.w15BuildFullWrapPdf();
   return {ok:r.ok,message:r.message||'',saved:project().core.designStudio.imageData};
  });
  assert.equal(savedCompositionBuild.ok,true,savedCompositionBuild.message||'a saved flattened composition should remain exportable after reopening');
  assert.equal(savedCompositionBuild.saved,savedCompositionBefore,'export must not overwrite a saved flattened cover with a blank canvas');

  const luluSpine=Number((120/444+0.06).toFixed(6));
  await configure({cover:{platform:'Lulu',printSpecCalculation:{
   status:'planning-estimate-only',platform:'Lulu',edition:'Paperback',pages:120,trim:'5 × 8 in',paper:'White',
   spineWidthInches:luluSpine,bleedInches:0.125,spreadWidthInches:10+luluSpine+0.25,spreadHeightInches:8.25,
   spineTextDraftAllowed:true
  }}});
  const luluBuild=await page.evaluate(async()=>{const r=await window.w15BuildFullWrapPdf();return {ok:r.ok,message:r.message||'',spineWidthInches:r.spineWidthInches};});
  assert.equal(luluBuild.ok,true,luluBuild.message||'valid Lulu paperback spine formula should build');
  assert.equal(luluBuild.spineWidthInches,luluSpine,'Lulu paperback formula is independently verified');

  const unsupported=await configure({cover:{platform:'IngramSpark'}});
  const unsupportedResult=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(unsupportedResult.ok,false);
  assert.match(unsupportedResult.message,/Choose Amazon KDP or Lulu paperback/);

  await configure({stalePages:true});
  const stale=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(stale.ok,false);
  assert.match(stale.message,/missing or stale/);

  await configure();
  await page.evaluate(()=>{const calc=project().cover.printSpecCalculation;calc.spineWidthInches+=0.03;calc.spreadWidthInches+=0.03;persist();});
  const tamperedSpine=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(tamperedSpine.ok,false,'a self-consistent spread with an altered spine must still be rejected');
  assert.match(tamperedSpine.message,/does not match the selected printer/);

  await configure({cover:{back:'   '}});
  const noBack=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(noBack.ok,false);
  assert.match(noBack.message,/back-cover description/);

  await configure({noArtwork:true});
  const noArtwork=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(noArtwork.ok,false);
  assert.match(noArtwork.message,/Save a front-cover composition/);

  await configure({sourceWidth:1200,sourceHeight:1800});
  const lowResolution=await page.evaluate(()=>window.w15BuildFullWrapPdf());
  assert.equal(lowResolution.ok,false);
  assert.match(lowResolution.message,/below 300 PPI/);

  assert.deepEqual(errors,[],'full-wrap creation and rejection paths produce no uncaught browser errors');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
});
