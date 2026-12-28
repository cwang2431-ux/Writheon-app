import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../service-worker.js', import.meta.url), 'utf8');

function setup({ fetchImpl = async () => { throw new Error('offline'); }, cacheNames = [] } = {}) {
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
  const self = {
    location: { origin: 'https://writheon.example' },
    clients: { claim: async () => {} },
    skipWaiting: async () => {},
    addEventListener: (name, callback) => { handlers[name] = callback; }
  };
  vm.runInNewContext(source, { self, caches, fetch: fetchImpl, URL, Response, Promise });
  return { handlers, deleted, added };
}

test('activation deletes only older Writheon caches and preserves unrelated app caches', async () => {
  const { handlers, deleted } = setup({ cacheNames: ['writheon-shell-1.4.0', 'another-app-cache', 'writheon-shell-1.5.6', 'writheon-shell-1.5.7'] });
  let pending;
  handlers.activate({ waitUntil: promise => { pending = promise; } });
  await pending;
  assert.deepEqual(deleted, ['writheon-shell-1.4.0','writheon-shell-1.5.6']);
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
