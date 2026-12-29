import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');

function setup({ fetchImpl = async () => { throw new Error('offline'); }, cacheNames = [], clientList = [] } = {}) {
  const handlers = {};
  const deleted = [];
  const added = [];
  const appCache = {
    match: async request => request === './index.html' ? new Response('cached app shell') : undefined,
    addAll: async files => { added.push(...files); },
    put: async () => {}
  };
  const caches = {
    open: async () => appCache,
    keys: async () => cacheNames,
    delete: async key => { deleted.push(key); return true; }
  };
  const shown = [];
  const opened = [];
  const self = {
    location: { origin: 'https://writheon.example' },
    registration: { scope:'https://writheon.example/app/', showNotification:async (title,options)=>{shown.push({title,options});} },
    clients: { claim: async () => {}, matchAll:async()=>clientList, openWindow:async url=>{opened.push(url);} },
    skipWaiting: async () => {},
    addEventListener: (name, callback) => { handlers[name] = callback; }
  };
  vm.runInNewContext(source, { self, caches, fetch: fetchImpl, URL, Response, Promise });
  return { handlers, deleted, added, shown, opened };
}

test('activation deletes only older Writheon caches and preserves unrelated app caches', async () => {
  const { handlers, deleted } = setup({ cacheNames: ['writheon-shell-1.4.0', 'another-app-cache', 'writheon-shell-1.5.6', 'writheon-shell-1.5.7', 'writheon-shell-1.5.9', 'writheon-shell-1.5.10'] });
  let pending;
  handlers.activate({ waitUntil: promise => { pending = promise; } });
  await pending;
  assert.deepEqual(deleted, ['writheon-shell-1.4.0','writheon-shell-1.5.6','writheon-shell-1.5.7','writheon-shell-1.5.9','writheon-shell-1.5.10']);
});

test('offline image requests do not receive the HTML app-shell fallback', async () => {
  const { handlers } = setup();
  let pending;
  handlers.fetch({
    request: { method: 'GET', url: 'https://writheon.example/missing.png', destination: 'image', mode: 'no-cors' },
    respondWith: promise => { pending = promise; }
  });
  const response = await pending;
  assert.equal(response.status, 503);
  assert.match(await response.text(), /unavailable while Writheon is offline/);
});

test('offline navigation may use the cached index.html fallback', async () => {
  const { handlers } = setup();
  let pending;
  handlers.fetch({
    request: { method: 'GET', url: 'https://writheon.example/books/one', destination: 'document', mode: 'navigate' },
    respondWith: promise => { pending = promise; }
  });
  const response = await pending;
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'cached app shell');
});


test('install pre-caches the storage recovery module with the app shell', async () => {
  const { handlers, added } = setup();
  let pending;
  handlers.install({ waitUntil: promise => { pending = promise; } });
  await pending;
  assert.ok(added.includes('./writheon-storage-1.0.0.js'));
  assert.ok(added.includes('./writheon-notifications-1.0.0.js'));
});


test('push events show a notification and constrain navigation to the installed app scope',async()=>{
 const {handlers,shown}=setup();
 let pending;
 handlers.push({data:{json:()=>({title:'Chapter ready',body:'Review the recovered chapter.',url:'https://evil.example/phishing'})},waitUntil:promise=>{pending=promise;}});
 await pending;
 assert.equal(shown.length,1);
 assert.equal(shown[0].title,'Chapter ready');
 assert.equal(shown[0].options.data.url,'https://writheon.example/app/');
});
test('notification clicks focus an existing Writheon window and keep its destination in scope',async()=>{
 let focused=false,navigated='';
 const client={url:'https://writheon.example/app/index.html',focus:async()=>{focused=true;},navigate:async url=>{navigated=url;}};
 const {handlers,opened}=setup({clientList:[client]});
 let pending,closed=false;
 handlers.notificationclick({notification:{data:{url:'https://evil.example/'},close:()=>{closed=true;}},waitUntil:promise=>{pending=promise;}});
 await pending;
 assert.equal(closed,true);
 assert.equal(focused,true);
 assert.equal(navigated,'https://writheon.example/app/');
 assert.deepEqual(opened,[]);
});
