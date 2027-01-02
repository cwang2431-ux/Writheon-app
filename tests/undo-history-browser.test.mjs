import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('Undo and Redo restore project data and the visible Book Director field', async () => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
      res.writeHead(403); res.end('Forbidden'); return;
    }
    fs.readFile(file, (error, data) => {
      if (error) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(file);
      const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.png':'image/png'};
      res.writeHead(200, {'Content-Type':types[ext] || 'application/octet-stream','Cache-Control':'no-store'});
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  try {
    await page.goto(`http://localhost:${address.port}/`, {waitUntil:'networkidle'});
    await page.evaluate(() => { db.guideAutoAnnounce=false; db.guideMuted=true; newProject(); closeGuide(); });
    await page.locator('#pTitle').fill('Undo regression edited title');
    await page.locator('button[onclick="saveBrief()"]').click();
    await page.waitForFunction(() => document.getElementById('undoBtn') && !document.getElementById('undoBtn').disabled);
    const beforeUndo = await page.evaluate(() => ({undo:undoState.undo.map(raw=>JSON.parse(raw).title),last:JSON.parse(undoState.last||'null')?.title,current:project()?.title}));
    const diff = await page.evaluate(() => {const a=JSON.parse(undoState.undo.at(-1)||'null'),b=JSON.parse(undoState.undo.at(-2)||'null');if(!a||!b)return null;return Object.keys({...a,...b}).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>({key:k,previous:b[k],latest:a[k]}));});
    console.log('UNDO BEFORE', JSON.stringify(beforeUndo));
    console.log('UNDO SNAPSHOT DIFF', JSON.stringify(diff));
    await page.locator('#undoBtn').click();
    const undone = await page.evaluate(() => ({
      title: project()?.title,
      field: document.getElementById('pTitle').value,
      redoEnabled: !document.getElementById('redoBtn').disabled,
      stored: JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects.find(p => p.id === db.active)?.title
    }));
    console.log('UNDO AFTER', JSON.stringify(undone));
    assert.equal(undone.title, 'Untitled project');
    assert.equal(undone.field, 'Untitled project');
    assert.equal(undone.stored, 'Untitled project');
    assert.equal(undone.redoEnabled, true);
    await page.locator('#redoBtn').click();
    const redone = await page.evaluate(() => ({
      title: project()?.title,
      field: document.getElementById('pTitle').value,
      stored: JSON.parse(localStorage.getItem('writheon_foundation_v01')).projects.find(p => p.id === db.active)?.title
    }));
    assert.equal(redone.title, 'Undo regression edited title');
    assert.equal(redone.field, 'Undo regression edited title');
    assert.equal(redone.stored, 'Undo regression edited title');
    assert.deepEqual(pageErrors, []);
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
