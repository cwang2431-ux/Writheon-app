import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('Vercel publishes only the clean PWA output folder', async () => {
  const config = JSON.parse(await readFile(new URL('vercel.json', root), 'utf8'));
  assert.equal(config.framework, null);
  assert.equal(config.buildCommand, 'bash scripts/package-pwa.sh');
  assert.equal(config.outputDirectory, 'dist/Writheon-PWA');
  const serviceWorker = config.headers.find(item => item.source === '/service-worker.js');
  assert.ok(serviceWorker);
  assert.ok(serviceWorker.headers.some(header => header.key === 'Cache-Control' && header.value.includes('no-store')));
});

test('deployment instructions preserve main-branch and provider-secret protections', async () => {
  const guide = await readFile(new URL('DEPLOYMENT.md', root), 'utf8');
  assert.match(guide, /Production Branch set to `main`/);
  assert.match(guide, /Preview Deployment from `writheon-complete-build`/);
  assert.match(guide, /Do not merge PR #3/);
  assert.match(guide, /Do not add provider secrets to Vercel frontend environment variables/);
});
