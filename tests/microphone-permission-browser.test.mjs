import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('microphone permission gates both dictation paths, releases the probe stream and starts recognition only after permission',async()=>{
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
 await context.grantPermissions(['microphone'],{origin:`http://localhost:${address.port}`});
 const page=await context.newPage();
 try{
  await page.addInitScript(()=>{
   window.__micMode='denied';
   window.__micProbeStops=0;
   window.__recognizers=[];
   Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{
    getUserMedia:async()=>{
     if(window.__micMode==='denied')throw new DOMException('Permission denied','NotAllowedError');
     return {getTracks:()=>[{stop:()=>{window.__micProbeStops++;}}]};
    }
   }});
   window.SpeechRecognition=class{
    constructor(){this.started=false;window.__recognizers.push(this);}
    start(){this.started=true;}
    stop(){}
   };
  });
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>closeGuide());

  const denied=await page.evaluate(async()=>{
   await guideListen();
   return {status:document.getElementById('guideStatus').textContent,recognizers:window.__recognizers.length};
  });
  assert.match(denied.status,/permission was not granted/i);
  assert.equal(denied.recognizers,0,'guide dictation must not start recognition after denied permission');

  const guideGranted=await page.evaluate(async()=>{
   window.__micMode='granted';
   await guideListen();
   return {status:document.getElementById('guideStatus').textContent,stops:window.__micProbeStops,started:window.__recognizers.at(-1)?.started===true};
  });
  assert.equal(guideGranted.stops,1,'temporary permission-check microphone track is released');
  assert.equal(guideGranted.started,true,'guide speech recognition starts after permission is granted');

  const chapterGranted=await page.evaluate(async()=>{
   await dictate();
   return {status:document.getElementById('voiceStatus').textContent,stops:window.__micProbeStops,started:window.__recognizers.at(-1)?.started===true};
  });
  assert.equal(chapterGranted.stops,2,'chapter dictation also releases its temporary permission-check track');
  assert.equal(chapterGranted.started,true,'chapter speech recognition starts after permission is granted');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
});
