import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Groq Whisper dictation records, securely submits audio, inserts transcript and saves the open chapter',async()=>{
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
  await page.addInitScript(()=>{
   window.__audioTrackStops=0;
   window.__transcriptionRequest=null;
   window.__transcriptionRequests=0;
   window.__recorders=[];
   Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>({getTracks:()=>[{stop:()=>window.__audioTrackStops++}]})}});
   window.MediaRecorder=class{
    static isTypeSupported(type){return type==='audio/webm;codecs=opus';}
    constructor(stream,options){this.stream=stream;this.mimeType=options.mimeType;this.state='inactive';this.ondataavailable=null;this.onstop=null;this.onerror=null;window.__recorders.push(this);}
    start(){this.state='recording';}
    stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['fake recorded audio'],{type:this.mimeType})});this.onstop?.();}
    fail(){this.state='inactive';this.onerror?.({error:{message:'synthetic recorder failure'}});this.onstop?.();}
   };
   const realFetch=window.fetch.bind(window);
   window.fetch=async(url,options={})=>{
    if(String(url).endsWith('/api/groq/openai/v1/audio/transcriptions')){
     window.__transcriptionRequests++;
     const file=options.body.get('file');
     window.__transcriptionRequest={url:String(url),method:options.method,token:options.headers.get('X-Writheon-Token'),model:options.body.get('model'),filename:file.name,type:file.type,size:file.size};
     return new Response(JSON.stringify({text:'A verified Groq speech transcript.'}),{status:200,headers:{'Content-Type':'application/json'}});
    }
    return realFetch(url,options);
   };
  });
  await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
  await page.evaluate(()=>{
   newProject();
   const p=project();
   p.title='Whisper Dictation Test';
   p.chapters=[{title:'Chapter 1',body:''}];
   selectedChapter=0;
   db.integrations={aiMode:'worker',gatewayUrl:'https://worker.example',gatewayToken:'browser-test-token'};
   persist();
   showPage('voice');
  });
  const waitForRecordingStart=async()=>{
   await page.waitForFunction(()=>{
    const button=document.getElementById('groqDictationBtn');
    const status=document.getElementById('voiceDictationStatus')?.textContent||'';
    return button?.textContent==='Stop recording'||/Microphone recording requires|browser does not support audio recording|Connect Groq first|Direct Groq mode needs|Requesting microphone access|Microphone access/i.test(status);
   },null,{timeout:90000});
   const state=await page.evaluate(()=>({button:document.getElementById('groqDictationBtn')?.textContent,status:document.getElementById('voiceDictationStatus')?.textContent||''}));
   assert.equal(state.button,'Stop recording','Groq recorder did not enter recording state: '+state.status+' · browser errors: '+errors.join(' | '));
  };
  await page.getByRole('button',{name:'Start Groq voice dictation'}).click();
  await waitForRecordingStart();
  await page.getByRole('button',{name:'Stop recording'}).click();
  await page.waitForFunction(()=>{const text=document.getElementById('voiceDictationStatus')?.textContent||'';return text.includes('Groq Whisper transcription complete')||text.includes('Groq dictation did not complete')||text.includes('No audio was captured')||text.includes('recording limit');},null,{timeout:8000}).catch(async error=>{const diagnostic=await page.evaluate(()=>({status:document.getElementById('voiceDictationStatus')?.textContent||'',button:document.getElementById('groqDictationBtn')?.textContent||'',requests:window.__transcriptionRequests,requestSeen:!!window.__transcriptionRequest,recorderStates:window.__recorders.map(r=>r.state)}));throw new Error(error.message+' · transcription diagnostics: '+JSON.stringify(diagnostic)+' · browser errors: '+errors.join(' | '));});
  const result=await page.evaluate(()=>({status:document.getElementById('voiceDictationStatus').textContent,text:document.getElementById('chapterBody').value,saved:project().chapters[0].body,stops:window.__audioTrackStops,request:window.__transcriptionRequest,button:document.getElementById('groqDictationBtn').textContent}));
  assert.match(result.status,/Groq Whisper transcription complete/,result.status+' · browser errors: '+errors.join(' | '));
  assert.match(result.text,/A verified Groq speech transcript/);
  assert.equal(result.saved,result.text,'transcript is saved into the active chapter');
  assert.equal(result.stops,1,'microphone track is stopped after recording');
  assert.equal(result.request.method,'POST');
  assert.equal(result.request.token,'browser-test-token');
  assert.equal(result.request.model,'whisper-large-v3-turbo');
  assert.equal(result.request.type,'audio/webm;codecs=opus');
  assert.ok(result.request.size>0);
  assert.equal(result.button,'Start Groq voice dictation');
  await page.getByRole('button',{name:'Start Groq voice dictation'}).click();
  await waitForRecordingStart();
  const failed=await page.evaluate(()=>{
   const recorder=window.__recorders.at(-1);
   recorder.fail();
   return {
    status:document.getElementById('voiceDictationStatus')?.textContent||'',
    text:document.getElementById('chapterBody')?.value||'',
    saved:project().chapters[0].body,
    stops:window.__audioTrackStops,
    requests:window.__transcriptionRequests,
    button:document.getElementById('groqDictationBtn')?.textContent||''
   };
  });
  assert.match(failed.status,/Audio recording failed:.*incomplete recording will be discarded/i,'recorder error status is visible: '+failed.status);
  assert.equal(failed.text,result.text,'a failed recording does not alter the visible chapter');
  assert.equal(failed.saved,result.saved,'a failed recording does not alter saved chapter text');
  assert.equal(failed.stops,2,'microphone track is also released after a recorder error');
  assert.equal(failed.requests,1,'incomplete audio is not uploaded after a recorder error');
  assert.equal(failed.button,'Start Groq voice dictation');
  assert.deepEqual(errors,[],'recording and transcription produce no uncaught browser errors');
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
});
