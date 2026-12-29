import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {
  '.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8',
  '.svg':'image/svg+xml',
  '.webmanifest':'application/manifest+json',
  '.png':'image/png'
};

test('every primary Writheon navigation destination opens without a browser runtime error', async () => {
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, 'index.html')) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': mime[path.extname(file)] || 'application/octet-stream',
        'Cache-Control': 'no-store'
      });
      res.end(data);
    });
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const browser = await chromium.launch({headless:true,args:['--no-sandbox']});
  const context = await browser.newContext({
    viewport:{width:390,height:844},
    deviceScaleFactor:2,
    serviceWorkers:'allow'
  });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  try {
    await page.goto(`http://localhost:${address.port}/`, {waitUntil:'networkidle'});
    await page.waitForFunction(() => document.readyState === 'complete');
    assert.equal(await page.evaluate(() => document.body.classList.contains('theme-light')), true, 'new installations default to the readable light theme');
    assert.equal(await page.locator('#writheonThemeToggle').isVisible(), true, 'theme switch is available in the main header');
    const headerText = await page.locator('header.app-header').innerText();
    assert.doesNotMatch(headerText, /Settings|User Guide|Continue/i, 'settings, guide and workflow Continue controls are not crowded into the header');
    assert.equal(await page.locator('link[rel="stylesheet"][href="writheon-premium-layout-1.0.0.css"]').count(), 1, 'the approved responsive design system is loaded');
    await page.locator('nav[aria-label="Writheon workspace navigation"] > button[data-page="settings"]').click();
    await page.locator('#themeDarkBtn').click();
    assert.equal(await page.evaluate(() => document.body.classList.contains('theme-dark') && localStorage.getItem('writheon_theme') === 'dark'), true, 'Dark mode selection applies and persists');
    await page.locator('#themeLightBtn').click();
    assert.equal(await page.evaluate(() => document.body.classList.contains('theme-light') && localStorage.getItem('writheon_theme') === 'light'), true, 'Light mode selection applies and persists');
    await page.evaluate(() => {
      closeGuide();
      db.guideMuted = true;
      db.guideAutoAnnounce = false;
    });

    const navigation = await page.locator('nav[aria-label="Writheon workspace navigation"] > button[data-page]').evaluateAll(buttons =>
      buttons.map(button => ({
        page: button.dataset.page,
        label: button.innerText.trim()
      }))
    );
    assert.equal(navigation.length, 19, 'all 19 primary workspace destinations are present; User Guide is a working modal action');

    for (const item of navigation) {
      await page.locator(`nav[aria-label="Writheon workspace navigation"] > button[data-page="${item.page}"]`).click();
      await page.waitForFunction(pageId => {
        const section = document.getElementById('page-' + pageId);
        return !!section && !section.classList.contains('hidden');
      }, item.page);
      assert.equal(
        await page.locator(`#page-${item.page}`).isVisible(),
        true,
        `${item.label} opens its matching workspace`
      );
    }

    await page.locator('nav[aria-label="Writheon workspace navigation"] > button[data-page="settings"]').click();
    const settingsHelp = await page.locator('#page-settings').innerText();
    assert.match(settingsHelp, /eligible chapter-generation tasks for server-side execution/);
    assert.match(settingsHelp, /can register this device for Web Push/);
    assert.match(settingsHelp, /real-device acceptance testing/);
    assert.match(settingsHelp, /does not provide cloud project storage or cross-device synchronization/);
    assert.doesNotMatch(settingsHelp, /does not add cloud project storage, background jobs/);

    await page.locator('nav[aria-label="Writheon workspace navigation"] > button[data-page="promptStudio"]').click();
    const autoPilotHelp = await page.locator('#page-promptStudio').innerText();
    assert.match(autoPilotHelp, /plan-to-chapter AutoPilot sequence runs in this browser session/);
    assert.match(autoPilotHelp, /eligible Writing Studio chapter-generation tasks can execute server-side/);
    assert.match(autoPilotHelp, /does not run the full AutoPilot workflow in the cloud/);
    assert.match(autoPilotHelp, /or deliver Android push notifications/);

    const saved = await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('writheon_foundation_v01'));
      return {
        projectCount: state.projects.length,
        activeProject: state.active,
        activePage: state.projects.find(project => project.id === state.active)?.lastPage
      };
    });
    assert.equal(saved.projectCount, 1, 'Book Director creates and saves the initial project');
    assert.ok(saved.activeProject, 'the new project becomes the active project');
    assert.equal(saved.activePage, 'promptStudio', 'the last visited workspace is recorded');

    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth
    }));
    assert.ok(
      dimensions.document <= dimensions.viewport + 1,
      'the complete navigation flow does not introduce horizontal overflow'
    );
    assert.deepEqual(pageErrors, [], 'no uncaught JavaScript errors occur while opening the workspaces');
  } finally {
    await context.close();
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
});
