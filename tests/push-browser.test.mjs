import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Settings can register and remove a device Web Push subscription through the personal Worker',async()=>{
 let subscription=null;
 const subscriptions=new Map();
 const subscriptionId='a'.repeat(32);
 const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const relative=pathname==='/'?'index.html':pathname.slice(1);
  const file=path.resolve(root,relative);
  if(!file.startsWith(root+path.sep)&&file!==path.join(root,'index.html')){res.writeHead(403);res.end('Forbidden');return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end('Not found');return;}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);});
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
 await context.route('https://gateway.test/**',async route=>{
  const request=route.request(),url=new URL(request.url()),origin=request.headers().origin||'http://localhost';
  const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'GET, POST, DELETE, OPTIONS','Access-Control-Allow-Headers':'content-type, x-writheon-token','Cache-Control':'no-store'};
  if(request.method()==='OPTIONS'){await route.fulfill({status:204,headers:cors,body:''});return;}
  if(url.pathname==='/api/push/vapid-public-key'&&request.method()==='GET'){
   await route.fulfill({status:200,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({publicKey:Buffer.alloc(65).toString('base64url'),enabled:true})});return;
  }
  if(url.pathname==='/api/push/subscriptions'&&request.method()==='POST'){
   const body=request.postDataJSON();
   assert.equal(body.endpoint,'https://push.example/subscription');
   subscriptions.set(subscriptionId,{id:subscriptionId});
   await route.fulfill({status:201,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({subscription:{id:subscriptionId},registered:true})});return;
  }
  if(url.pathname==='/api/push/subscriptions'&&request.method()==='GET'){
   await route.fulfill({status:200,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({subscriptions:[...subscriptions.values()]})});return;
  }
  if(url.pathname==='/api/push/status'&&request.method()==='GET'){
   await route.fulfill({status:200,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({configured:true,subscriptions:subscriptions.size,deliveries:{sent:0}})});return;
  }
  if(url.pathname==='/api/push/subscriptions/'+subscriptionId&&request.method()==='DELETE'){
   subscriptions.delete(subscriptionId);
   await route.fulfill({status:200,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({removed:true})});return;
  }
  await route.fulfill({status:404,headers:{...cors,'Content-Type':'application/json'},body:JSON.stringify({error:{message:'Unknown push test route.'}})});
 });
 try{
  const page=await context.newPage();
  await page.addInitScript(()=>{
   let activeSubscription=null;
   const manager={
    getSubscription:async()=>activeSubscription,
    subscribe:async options=>{
     activeSubscription={
      options:{applicationServerKey:options.applicationServerKey},
      toJSON:()=>({endpoint:'https://push.example/subscription',expirationTime:null,keys:{p256dh:'AQIDBA',auth:'BQYHCA'}}),
      unsubscribe:async()=>{activeSubscription=null;return true;}
     };
     return activeSubscription;
    }
   };
   const registration={pushManager:manager,showNotification:async()=>{}};
   Object.defineProperty(navigator.serviceWorker,'ready',{configurable:true,value:Promise.resolve(registration)});
   Object.defineProperty(window,'PushManager',{configurable:true,value:function PushManager(){}});
   class TestNotification{static permission='default';static async requestPermission(){this.permission='granted';return 'granted';}}
   Object.defineProperty(window,'Notification',{configurable:true,value:TestNotification});
  });
  await page.goto('http://localhost:'+server.address().port+'/',{waitUntil:'networkidle'});
  await page.evaluate(()=>{
   closeGuide();
   db.integrations={aiMode:'worker',gatewayUrl:'https://gateway.test',gatewayToken:'test-personal-token'};
   persist();
   showPage('settings');
  });
  const enabled=await page.evaluate(()=>enableWritheonPush());
  assert.equal(enabled,true);
  const status=await page.locator('#pushDeliveryStatus').textContent();
  assert.match(status,/This device is registered/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('writheon-push-subscription-id')),subscriptionId);
  const disabled=await page.evaluate(()=>disableWritheonPush());
  assert.equal(disabled,true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('writheon-push-subscription-id')),null);
  assert.equal(subscriptions.size,0);
  await page.close();
 }finally{
  await context.close();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
 }
});
