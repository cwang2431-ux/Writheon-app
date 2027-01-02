import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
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
      'writheon-manuscript-normalizer-1.0.0.js','writheon-print-pdf-1.0.0.js','writheon-print-pdf-2.0.0.js',
      'writheon-notifications-1.0.0.js','writheon-navigation-1.0.0.js',
      'assets','icons','vendor','THIRD_PARTY_NOTICES.md','INSTALL-ON-ANDROID.txt','DEPLOYMENT.md'
    ]) assert.ok(names.includes(file), 'Missing release file: ' + file);

    assert.ok(!names.includes('.wrangler'));
    assert.ok(!names.includes('.git'));
    assert.ok(!names.includes('tests'));
    assert.ok(!names.includes('.github'));

    const workerDir = await readdir(join(output, 'cloudflare-groq-gateway'));
    assert.deepEqual(workerDir.sort(), ['worker.js','wrangler.toml']);
    const manifest = JSON.parse(await readFile(join(output,'manifest.webmanifest'),'utf8'));
    assert.equal(manifest.display,'standalone');
    assert.equal(manifest.icons.length,3,'all approved install icons are shipped');
    assert.ok(manifest.icons.some(icon=>icon.purpose==='maskable'));
    const logo = await readFile(join(output,'assets/writheon-logo-master.png'));
    assert.equal(createHash('sha256').update(logo).digest('hex'),'89d08ac0c33398609a3d81d16d7f13e73326870660d07c20fe36fb92fc170b0c','master logo is byte-for-byte identical to the approved source');
    assert.deepEqual([logo.readUInt32BE(16),logo.readUInt32BE(20)],[500,500]);
    const iconNames = await readdir(join(output,'icons'));
    assert.deepEqual(iconNames.sort(),['writheon-icon-192.png','writheon-icon-512.png','writheon-icon-maskable-512.png']);
    const fonts = await readdir(join(output,'assets/fonts'));
    for (const file of ['NotoSerif-Regular.ttf','NotoSerif-Bold.ttf','NotoSerif-Italic.ttf','NotoSerif-BoldItalic.ttf','OFL.txt','BUILD-MANIFEST.json']) assert.ok(fonts.includes(file),'Missing offline font asset: '+file);
    const vendor = await readdir(join(output,'vendor'));
    assert.deepEqual(vendor.sort(),['LICENSE-fontkit.txt','LICENSE-pdf-lib.txt','pdf-lib-1.17.1.min.js','pdf-lib-fontkit-1.1.1.umd.min.js']);
    const indexHtml = await readFile(join(output,'index.html'),'utf8');
    assert.match(indexHtml,/src="assets\/writheon-logo-master\.png"/);
    assert.match(indexHtml,/const FINAL_HOME_ICON_APPROVED=true/);
    assert.match(indexHtml,/href="icons\/writheon-icon-192\.png"/);
    assert.doesNotMatch(indexHtml,/writheon-emblem\.png/);
    const index = await readFile(join(output,'index.html'),'utf8');
    const serviceWorker = await readFile(join(output,'service-worker.js'),'utf8');
    assert.ok(serviceWorker.includes("url.pathname.endsWith('.ttf')"),'font fetches must be intercepted for offline export');
    const referenced = [
      ...[...index.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map(match=>match[1]),
      ...[...serviceWorker.matchAll(/["']\.\/(.*?)["']/g)].map(match=>match[1]).filter(Boolean),
      ...manifest.icons.map(icon=>icon.src.replace(/^\.\//,''))
    ];
    for (const file of new Set(referenced)) {
      assert.ok((await stat(join(output,file))).isFile(), 'Missing PWA asset: '+file);
    }
    const installGuide = await readFile(join(output,'INSTALL-ON-ANDROID.txt'),'utf8');
    assert.match(installGuide,/installable Progressive Web App/);
    assert.match(installGuide,/Install app or Add to Home screen/);
    assert.match(installGuide,/Physical Samsung-device acceptance/);
    assert.doesNotMatch(installGuide,/THIS BUILD IS NOT YET READY FOR HOME-SCREEN INSTALLATION/);
    assert.match(installGuide,/HTTPS/);
    const deploymentGuide = await readFile(join(output,'DEPLOYMENT.md'),'utf8');
    assert.match(deploymentGuide,/Preview Deployment/);
    assert.match(deploymentGuide,/Install app or Add to Home screen/);
    assert.doesNotMatch(deploymentGuide,/Do not expect or test home-screen installation in this build/);
  } finally {
    await rm(destination,{recursive:true,force:true});
  }
});
