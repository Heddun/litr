import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const baseUrl = process.env.LITR_TEST_URL || 'http://127.0.0.1:4175/';
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const outputDir = process.env.LITR_TEST_OUTPUT || path.resolve(import.meta.dirname, '../../..', 'output');
fs.mkdirSync(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true, executablePath: chromePath });
const errors = [];

try {
  for (const viewport of [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'tablet', width: 768, height: 1024 },
    { name: 'desktop', width: 1440, height: 900 }
  ]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    page.on('console', message => {
      if (message.type() === 'error') errors.push(`${viewport.name}: ${message.text()}`);
    });
    page.on('pageerror', error => errors.push(`${viewport.name}: ${error.message}`));

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    await page.locator('.tube').first().waitFor();

    assert.equal(await page.title(), 'LITR — Color Sort Puzzle');
    assert.equal(await page.locator('.brandName').innerText(), 'LITR');
    assert.ok(await page.locator('.tube').count() >= 5);
    assert.equal(await page.locator('#resetConfirm').isVisible(), false);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const transitionDuration = await page.locator('.tube-body').first().evaluate(element => getComputedStyle(element).transitionDuration);
    assert.match(transitionDuration, /(?:0\.00001|1e-05)s/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });

    await page.screenshot({
      path: path.join(outputDir, `litr-${viewport.name}.png`),
      fullPage: true
    });

    if (viewport.name === 'mobile') {
      const tubes = page.locator('.tube');
      await tubes.first().focus();
      await page.keyboard.press('Enter');
      assert.equal(await tubes.first().getAttribute('aria-pressed'), 'true');
      await tubes.last().focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('#moveCount')?.textContent === '1');

      await page.locator('#progressBtn').click();
      assert.equal(await page.locator('#progressOverlay').isVisible(), true);
      await page.locator('#closeProgressBtn').click();
      assert.equal(await page.locator('#progressOverlay').isVisible(), false);

      await page.locator('#resetProgressBtn').click();
      assert.equal(await page.locator('#resetConfirm').isVisible(), true);
      await page.locator('#resetNo').click();
      assert.equal(await page.locator('#resetConfirm').isVisible(), false);

      assert.ok(await page.evaluate(() => localStorage.getItem('pourit:progress')));
      const manifest = await page.evaluate(async () => {
        const response = await fetch('/manifest.webmanifest');
        return { status: response.status, body: await response.json() };
      });
      assert.equal(manifest.status, 200);
      assert.equal(manifest.body.short_name, 'LITR');

      await page.evaluate(() => navigator.serviceWorker.ready);
      await page.reload({ waitUntil: 'networkidle' });
      await context.setOffline(true);
      await page.goto(baseUrl, { waitUntil: 'domcontentloaded' });
      assert.equal(await page.locator('.brandName').innerText(), 'LITR');
      await context.setOffline(false);
    }

    await context.close();
  }

  assert.deepEqual(errors, []);
  console.log('LITR browser checks passed on mobile, tablet and desktop, including offline mode.');
} finally {
  await browser.close();
}
