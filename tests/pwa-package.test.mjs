import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('release packager creates a directly deployable PWA folder without repository or Wrangler cache files', async () => {
  const destination = await mkdtemp(join(tmpdir(), 'writheon-release-test-'));
  const output = join(destination, 'Writheon-PWA');
  try {
    const run = spawnSync('bash', ['scripts/package-pwa.sh', output], {
      cwd: process.cwd(), encoding: 'utf8'
    });
    assert.equal(run.status, 0, run.stdout + run.stderr);
    const names = await readdir(output);
    for (const file of [
      'index.html','writheon-premium-layout-1.0.0.css','manifest.webmanifest','service-worker.js',
      'writheon-core-1.5.0.js','writheon-export-1.6.0.js',
      'writheon-manuscript-normalizer-1.0.0.js','writheon-print-pdf-1.0.0.js',
      'writheon-notifications-1.0.0.js','writheon-navigation-1.0.0.js',
      'INSTALL-ON-ANDROID.txt','DEPLOYMENT.md'
    ]) assert.ok(names.includes(file), 'Missing release file: ' + file);

    assert.ok(!names.includes('.wrangler'));
    assert.ok(!names.includes('.git'));
    assert.ok(!names.includes('tests'));
    assert.ok(!names.includes('.github'));

    const workerDir = await readdir(join(output, 'cloudflare-groq-gateway'));
    assert.deepEqual(workerDir.sort(), ['worker.js','wrangler.toml']);
    const manifest = JSON.parse(await readFile(join(output,'manifest.webmanifest'),'utf8'));
    assert.equal(manifest.display,'standalone');
    assert.deepEqual(manifest.icons,[],'no unapproved or damaged app icon is shipped');
    const indexHtml = await readFile(join(output,'index.html'),'utf8');
    assert.match(indexHtml,/class="brand-emblem-slot brand-wordmark"/);
    assert.match(indexHtml,/Installation is paused until the approved Writheon app artwork is embedded/);
    assert.doesNotMatch(indexHtml,/writheon-emblem\.png/);
    const index = await readFile(join(output,'index.html'),'utf8');
    const serviceWorker = await readFile(join(output,'service-worker.js'),'utf8');
    const referenced = [
      ...[...index.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(match=>match[1]),
      ...[...serviceWorker.matchAll(/["']\.\/(.*?)["']/g)].map(match=>match[1]).filter(Boolean),
      ...manifest.icons.map(icon=>icon.src.replace(/^\.\//,''))
    ];
    for (const file of new Set(referenced)) {
      assert.ok((await stat(join(output,file))).isFile(), 'Missing PWA asset: '+file);
    }
    const installGuide = await readFile(join(output,'INSTALL-ON-ANDROID.txt'),'utf8');
    assert.match(installGuide,/THIS BUILD IS NOT YET READY FOR HOME-SCREEN INSTALLATION/);
    assert.match(installGuide,/manifest intentionally ships with no app icons/);
    assert.match(installGuide,/INSTALLATION INSTRUCTIONS WILL BE UPDATED AFTER THE APPROVED EMBLEM/);
    assert.doesNotMatch(installGuide,/choose Chrome menu > Install app/i);
    assert.match(installGuide,/HTTPS/);
    const deploymentGuide = await readFile(join(output,'DEPLOYMENT.md'),'utf8');
    assert.match(deploymentGuide,/Preview Deployment/);
    assert.match(deploymentGuide,/Do not expect or test home-screen installation in this build/);
    assert.doesNotMatch(deploymentGuide,/Chrome offers Install app\/Add to Home screen/);
  } finally {
    await rm(destination,{recursive:true,force:true});
  }
});
