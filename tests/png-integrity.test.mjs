import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const APPROVED_LOGO_SHA256 = '89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c';

test('approved Writheon artwork is byte-for-byte intact and all PWA icon assets are valid PNGs', async () => {
  const index = await readFile('index.html', 'utf8');
  const manifest = JSON.parse(await readFile('manifest.webmanifest', 'utf8'));
  const serviceWorker = await readFile('service-worker.js', 'utf8');
  const logo = await readFile('assets/writheon-logo-master.png');
  assert.equal(createHash('sha256').update(logo).digest('hex'), APPROVED_LOGO_SHA256);
  assert.deepEqual([logo.readUInt32BE(16),logo.readUInt32BE(20)],[500,500]);
  assert.match(index,/assets\/writheon-logo-master\.png/);
  assert.match(index,/FINAL_HOME_ICON_APPROVED=true/);
  assert.equal(manifest.icons.length,3);
  assert.ok(manifest.icons.some(icon=>icon.purpose==='maskable'));
  for (const icon of manifest.icons) {
    const path = icon.src.replace(/^\.\//,'');
    const png = await readFile(path);
    assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10],path+' must have a PNG signature');
    const expected = Number(icon.sizes.split('x')[0]);
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[expected,expected],path+' dimensions must match the manifest');
    assert.ok(serviceWorker.includes('./'+path),'offline app shell must cache '+path);
  }
});
