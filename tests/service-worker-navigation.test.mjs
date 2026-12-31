import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function serviceWorkerHarness(scope) {
  const handlers = new Map();
  const opened = [];
  let shown;
  const self = {
    location: { origin: new URL(scope).origin },
    registration: {
      scope,
      showNotification: async (title, options) => { shown = { title, options }; }
    },
    clients: {
      matchAll: async () => [],
      openWindow: async url => { opened.push(url); }
    },
    addEventListener: (name, handler) => handlers.set(name, handler),
    skipWaiting: async () => {},
    clientsClaimed: false
  };
  const source = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  vm.runInNewContext(source, { self, URL, Response, caches: {}, fetch: async () => { throw new Error('unexpected fetch'); } });
  return { handlers, opened, get shown() { return shown; } };
}

async function dispatchPush(harness, payload) {
  let pending;
  harness.handlers.get('push')({
    data: { json: () => payload },
    waitUntil: promise => { pending = promise; }
  });
  await pending;
  return harness.shown;
}

async function dispatchClick(harness, data) {
  let pending;
  let closed = false;
  harness.handlers.get('notificationclick')({
    notification: { data, close: () => { closed = true; } },
    waitUntil: promise => { pending = promise; }
  });
  await pending;
  assert.equal(closed, true);
}

test('notification click opens the registered PWA subpath rather than the origin root', async () => {
  const harness = serviceWorkerHarness('https://cwang2431-ux.github.io/Writheon-app/');
  const notification = await dispatchPush(harness, { title: 'Writheon task finished', url: './' });
  assert.equal(notification.options.data.url, 'https://cwang2431-ux.github.io/Writheon-app/');
  await dispatchClick(harness, notification.options.data);
  assert.deepEqual(harness.opened, ['https://cwang2431-ux.github.io/Writheon-app/']);
});

test('notification destinations outside the registered PWA scope fall back safely to that scope', async () => {
  const harness = serviceWorkerHarness('https://cwang2431-ux.github.io/Writheon-app/');
  for (const url of ['https://attacker.example/collect', '/outside-app/', '../outside-app/']) {
    const notification = await dispatchPush(harness, { url });
    assert.equal(notification.options.data.url, 'https://cwang2431-ux.github.io/Writheon-app/');
    await dispatchClick(harness, notification.options.data);
  }
  assert.deepEqual(harness.opened, [
    'https://cwang2431-ux.github.io/Writheon-app/',
    'https://cwang2431-ux.github.io/Writheon-app/',
    'https://cwang2431-ux.github.io/Writheon-app/'
  ]);
});

test('service-worker shell cache version advances for the Groq Whisper application update', () => {
  const source = fs.readFileSync(new URL('../service-worker.js', import.meta.url), 'utf8');
  assert.match(source, /const CACHE_NAME = 'writheon-shell-1\\.6\\.67';/);
});
