const {chromium} = require('@playwright/test');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(120000);
    const errors = [], models = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => {
      if (response.url().endsWith('.glb')) models.push({status: response.status(), encoding: response.headers()['content-encoding']});
    });
    await page.goto(process.env.MODEL_TEST_URL || 'http://127.0.0.1:3210');
    const ready = page.getByRole('status').filter({hasText: 'Visible systems ready'});
    await ready.waitFor();
    assert.equal(models.length, 1, 'Only skin is loaded initially');
    await page.getByRole('button', {name: 'Show all', exact: true}).click();
    await page.waitForFunction(() => document.querySelectorAll('.region-select').length === 1016);
    await ready.waitFor();
    assert.equal(models.length, 14);
    assert.ok(models.every(model => model.status === 200 && ['br', 'gzip'].includes(model.encoding)));
    await page.getByText('Browse structures', {exact: true}).click();
    const selection = page.locator('.region-select').first();
    await selection.click();
    assert.equal(await selection.getAttribute('aria-pressed'), 'true');
    await page.getByRole('button', {name: 'Reset systems', exact: true}).click();
    await ready.waitFor();
    assert.equal(await page.locator('.region-select').count(), 1);
    assert.deepEqual(errors, []);
    console.log('PASS: compressed loading of all 14 body assets, lazy initial loading, 1016 selectable meshes, selection, reset and no browser page errors.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
