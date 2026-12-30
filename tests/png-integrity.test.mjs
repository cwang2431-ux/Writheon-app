import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('damaged, unverified emblem PNG is not referenced or shipped', async () => {
  const index = await readFile('index.html', 'utf8');
  const manifest = JSON.parse(await readFile('manifest.webmanifest', 'utf8'));
  const serviceWorker = await readFile('service-worker.js', 'utf8');
  assert.doesNotMatch(index, /writheon-emblem\\.png/i, 'HTML must not reference the damaged emblem');
  assert.doesNotMatch(serviceWorker, /writheon-emblem\\.png/i, 'offline cache must not include the damaged emblem');
  assert.deepEqual(manifest.icons, [], 'no unapproved or damaged install icon is shipped');
  await assert.rejects(readFile('writheon-emblem.png'), { code: 'ENOENT' });
});
