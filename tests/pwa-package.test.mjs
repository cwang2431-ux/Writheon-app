import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('release packager creates a clean, directly deployable PWA folder', async () => {
  const temp = await mkdtemp(join(tmpdir(), 'writheon-pwa-test-'));
  const output = join(temp, 'Writheon-PWA');
  try {
    const run = spawnSync('bash', ['scripts/package-pwa.sh', output], {
      cwd: process.cwd(), encoding: 'utf8'
    });
    assert.equal(run.status, 0, run.stdout + run.stderr);
    const names = await readdir(output);
    for (const file of [
      'index.html', 'manifest.webmanifest', 'service-worker.js',
      'writheon-core-1.5.0.js', 'writheon-logo.svg', 'writheon-symbol.svg',
      'writheon-app-icon.svg', 'writheon-icon-192.png', 'writheon-icon-512.png',
      'writheon-icon-maskable-512.png', 'INSTALL-ON-ANDROID.txt', 'README.md'
    ]) assert.ok(names.includes(file), 'Missing release file: ' + file);
    assert.ok(!names.includes('tests'));
    assert.ok(!names.includes('.github'));
    assert.ok(!names.includes('.git'));
    assert.ok(!names.includes('writheon-temporary-emblem.svg'));
    assert.ok(!names.includes('writheon-temporary-lockup.svg'));

    const manifest = JSON.parse(await readFile(join(output, 'manifest.webmanifest'), 'utf8'));
    assert.equal(manifest.display, 'standalone');
    assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));

    const html = await readFile(join(output, 'index.html'), 'utf8');
    const sw = await readFile(join(output, 'service-worker.js'), 'utf8');
    const references = [
      ...[...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(match => match[1]),
      ...[...sw.matchAll(/["']\.\/(.*?)["']/g)].map(match => match[1]).filter(Boolean),
      ...manifest.icons.map(icon => icon.src.replace(/^\.\//, ''))
    ];
    for (const file of new Set(references)) {
      assert.ok((await stat(join(output, file))).isFile(), 'Missing PWA asset: ' + file);
    }
    assert.match(await readFile(join(output, 'INSTALL-ON-ANDROID.txt'), 'utf8'), /HTTPS/);
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
