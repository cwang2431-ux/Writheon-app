import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};

test('Writheon loads, renders its approved identity and reopens from the offline shell on a phone-sized viewport', async () => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) { res.writeHead(403); res.end('Forbidden'); return; }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'allow'});
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  try {
    await page.goto(`http://localhost:${address.port}/`,{waitUntil:'networkidle'});
    await page.waitForFunction(() => document.readyState === 'complete');
    assert.match(await page.title(),/Writheon/);
    assert.equal((await page.locator('.brand-word').innerText()).split('\n')[0],'Writheon');
    assert.equal(await page.locator('.header-emblem').getAttribute('src'),'writheon-symbol.svg');
    assert.equal(await page.locator('#page-home').isVisible(),true);
    assert.equal(await page.locator('#guidePanel').isVisible(),true,'first-run welcome guide is shown');
    await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    assert.equal(await page.locator('#guidePanel').isVisible(),false,'welcome guide can be dismissed');
    const mobileWidth = await page.evaluate(() => ({viewport:window.innerWidth,document:document.documentElement.scrollWidth}));
    assert.ok(mobileWidth.document <= mobileWidth.viewport + 1, `mobile layout overflows horizontally: ${mobileWidth.document}px > ${mobileWidth.viewport}px`);
    await page.getByRole('button',{name:/Create new project/}).click();
    const savedBeforeReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedBeforeReload.projects.length,1,'new project is saved locally');
    assert.equal(savedBeforeReload.projects[0].title,'Untitled project');
    await page.locator('nav button[data-page="export"]').click();
    const backupDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button',{name:'Download project backup (.json)'}).click();
    const backupDownload = await backupDownloadPromise;
    const backupPath = await backupDownload.path();
    assert.ok(backupPath,'project backup download completed');
    const exportedBackup = JSON.parse(fs.readFileSync(backupPath,'utf8'));
    assert.equal(exportedBackup.projects.length,1,'backup contains the saved project');
    assert.equal(exportedBackup.projects[0].title,'Untitled project');
    await page.evaluate(() => localStorage.removeItem('writheon_foundation_v01'));
    await page.reload({waitUntil:'domcontentloaded'});
    assert.equal(await page.locator('#page-home').isVisible(),true,'app reopens after local project data is cleared');
    if (await page.locator('#guidePanel').isVisible()) {
      await page.locator('#guidePanel').getByRole('button',{name:'Close'}).click();
    }
    page.once('dialog', dialog => dialog.accept());
    await page.locator('#homeImport').setInputFiles(backupPath);
    await page.waitForFunction(() => {
      const restored = JSON.parse(localStorage.getItem('writheon_foundation_v01') || 'null');
      return Array.isArray(restored?.projects) && restored.projects.length === 1;
    });
    const restoredBackup = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(restoredBackup.projects[0].title,'Untitled project','backup restores the original project after local data loss');
    const manifest = await page.evaluate(async () => await (await fetch('./manifest.webmanifest')).json());
    assert.equal(manifest.display,'standalone');
    assert.ok(manifest.icons.some(icon => icon.src === './writheon-app-icon.svg'));
    for (const iconPath of ['./writheon-icon-192.png','./writheon-icon-512.png','./writheon-icon-maskable-512.png']) {
      assert.ok(manifest.icons.some(icon => icon.src === iconPath), `manifest includes ${iconPath}`);
      assert.equal((await page.request.get(`http://localhost:${address.port}/${iconPath.slice(2)}`)).status(),200,`${iconPath} is served`);
    }
    const iconResponse = await page.request.get(`http://localhost:${address.port}/writheon-app-icon.svg`);
    assert.equal(iconResponse.status(),200);
    assert.match(await iconResponse.text(),/Writheon app icon/);
    assert.equal(await page.locator('#updateBanner').count(),1,'update notice is present for service-worker upgrades');
    assert.equal(await page.locator('#updateBanner').isVisible(),false,'update notice stays hidden until a new service worker takes control');
    const workerSource = await page.evaluate(async () => await (await fetch('./service-worker.js')).text());
    assert.match(workerSource,/writheon-shell-1\.5\.4/,'service-worker cache version is bumped for the new update experience');
    await page.locator('nav button[data-page="dashboard"]').click();
    assert.equal(await page.locator('#page-dashboard').isVisible(),true);
    assert.equal(await page.locator('#page-dashboard .dash-brand img').getAttribute('src'),'writheon-symbol.svg');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null,{timeout:10000});
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    assert.match(await page.title(),/Writheon/);
    assert.equal(await page.locator('#page-home').isVisible(),true);
    const savedAfterReload = await page.evaluate(() => JSON.parse(localStorage.getItem('writheon_foundation_v01')));
    assert.equal(savedAfterReload.projects.length,1,'saved project survives offline reload');
    assert.deepEqual(pageErrors,[]);
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
