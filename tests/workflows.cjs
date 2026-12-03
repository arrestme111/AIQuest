// Optional development checks. The published app itself has no dependencies.
const { chromium } = require(process.env.AIQUEST_PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
(async () => {
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.AIQUEST_BROWSER ? { executablePath: process.env.AIQUEST_BROWSER } : {}),
  });
  try {
    const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(4500);
    const errors = [],
      requests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => requests.push(r.url()));
    const action = (a) =>
      page
        .locator('[data-act="' + a + '"]')
        .first()
        .click();
    const field = (k, v) => page.locator('[data-field="' + k + '"]').selectOption(String(v));
    const slider = (k, v) =>
      page.locator('[data-field="' + k + '"]').evaluate((e, v) => {
        e.value = v;
        e.dispatchEvent(new Event('change', { bubbles: true }));
      }, String(v));
    const step = () => action('step');
    const lab = async (n) => {
      await page.locator('nav a[href="#lab/' + n + '"]').click();
      await page.waitForFunction(n=>document.querySelector('.lab-title .eyebrow')?.textContent.includes('Laboratory '+String(n).padStart(2,'0')),n);
    };
    const completed = (n) =>
      page.evaluate(
        (n) => JSON.parse(localStorage.getItem('aiquest-workbench-v1')).goals[n].every(Boolean),
        n,
      );
    const snap = async (name) => {
      if (process.env.AIQUEST_SCREENSHOTS) {
        fs.mkdirSync(process.env.AIQUEST_SCREENSHOTS, { recursive: true });
        await page.screenshot({ path: path.join(process.env.AIQUEST_SCREENSHOTS, name + '.png') });
      }
    };
    await page.goto(url);
    await page.waitForSelector('.hero img');
    await page.evaluate(() => Promise.all([...document.images].map((img) => img.decode())));
    assert.equal(await page.locator('.labcard').count(), 8);
    await snap('mission-control');
    await page.click('[data-demo]');
    await page.click('[data-demo-depth="7"]');
    assert.match(await page.locator('dialog').innerText(), /Unseen accuracy/);
    await page.keyboard.press('Escape');
    await page.selectOption('#level-filter', 'Advanced');
    assert.equal(await page.locator('.labcard').count(), 2);
    await page.click('[data-layout="list"]');
    assert.match(await page.locator('.cards').getAttribute('class'), /list/);
    await page.selectOption('#level-filter', 'All levels');
    await page.click('[data-layout="grid"]');
    await page.click('.hero a');
    await page.click('[data-hint="0"]');
    assert.match(await page.locator('dialog').innerText(), /Pick Amber or Mint/);
    await page.keyboard.press('Escape');
    await page.locator('[data-plot="ml"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await action('train');
    await action('test');
    await action('compare');
    assert(await completed(1));
    assert.equal(await page.locator('.inspectbody tr').count(), 5);
    await page.click('[data-term="Decision boundary"]');
    assert(await page.locator('dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.click('[data-bonus]');
    await page.click('[data-confirm-reset="bonus"]');
    assert.match(await page.locator('main').innerText(), /Hidden islands is loaded/);
    await page.click('[data-reset]');
    await page.click('[data-confirm-reset="base"]');
    await action('train');
    await action('test');
    await snap('classifier');
    console.log(
      'PASS dashboard, labeling, train/test, depth comparison, glossary dialog, bonus and replay',
    );
    await lab(2);
    await page.locator('[data-act="param"]').first().click();
    await step();
    await step();
    await step();
    const loss = await page.locator('.metric').nth(1).innerText();
    await action('batch');
    assert(await completed(2));
    assert.notEqual(await page.locator('.metric').nth(1).innerText(), loss);
    const numeric = await page.evaluate(() => {
      const n = networkInit(),
        d = circuits(false),
        g = gradients(n, d, 'Tanh');
      const eps = 1e-5;
      n.w[1] += eps;
      const plus = gradients(n, d, 'Tanh').loss;
      n.w[1] -= 2 * eps;
      const minus = gradients(n, d, 'Tanh').loss;
      return Math.abs(g.w[1] - (plus - minus) / (2 * eps));
    });
    assert(numeric < 1e-7);
    await lab(3);
    await page.locator('[data-field="text"]').fill('A kitten rides!');
    await action('split');
    assert.equal(await page.locator('.tokens button').count(), 4);
    await field('word', 'dog');
    await action('search');
    assert(await completed(3));
    assert.match(await page.locator('.inspectbody').innerText(), /cat/);
    console.log('PASS neural training and numerical gradient, tokenization and cosine search');
    await lab(4);
    await page.locator('[data-act="attention"]').first().click();
    await slider('temp', 1.5);
    await action('sample');
    assert(await completed(4));
    await action('corpus');
    assert(await page.locator('dialog').isVisible());
    await page.keyboard.press('Escape');
    await lab(5);
    await step();
    await step();
    assert.match(await page.locator('.response p').innerText(), /blue/);
    await action('truth');
    await field('policy', 'Evidence only');
    await step();
    await step();
    assert.match(await page.locator('.response p').innerText(), /need/);
    assert(await completed(5));
    await lab(6);
    await action('index');
    await action('retrieve');
    await action('chunk');
    await action('answer');
    assert.match(await page.locator('.inspectbody .note').last().innerText(), /amber dock/);
    await action('citation');
    assert.match(await page.locator('dialog').innerText(), /rover/i);
    await page.keyboard.press('Escape');
    assert(await completed(6));
    await page
      .locator('#doc-import')
      .setInputFiles({
        name: 'comet.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('The comet cabin contains a silver sundial.'),
      });
    await page.waitForSelector('.doc:nth-child(4)');
    await page.locator('[data-field="query"]').fill('What does the comet cabin contain?');
    await action('answer');
    assert.match(await page.locator('.inspectbody').innerText(), /silver sundial/);
    await page.reload();
    await action('citation');
    assert.match(await page.locator('dialog').innerText(), /silver sundial/);
    await page.keyboard.press('Escape');
    await snap('retrieval');
    console.log(
      'PASS attention, sampling, missing evidence, abstention, real retrieval and file import',
    );
    await lab(7);
    await page.locator('[data-act="out"][data-v="sense"]').click();
    await page.locator('[data-act="in"][data-v="remember"]').click();
    for (let i = 0; i < 5; i++) await step();
    assert.match(await page.locator('.trace').innerText(), /Permission denied/);
    await field('permission', 'Allow watering');
    for (let i = 0; i < 20; i++) {
      await step();
      if ((await page.locator('.trace').innerText()).includes('Final observation')) break;
    }
    assert(await completed(7));
    const node = page.locator('[data-node="0"]'),
      box = await node.boundingBox();
    const before = await node.locator('rect').getAttribute('x');
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 20, box.y + box.height / 2 + 19, { steps: 4 });
    await page.mouse.up();
    assert.notEqual(await page.locator('[data-node="0"] rect').getAttribute('x'), before);
    await snap('agents');
    await lab(8);
    await page.click('[data-act="member"][data-v="Reviewer"]');
    await field('owner2', 'Reviewer');
    await step();
    await step();
    assert.match(await page.locator('.trace').innerText(), /private notebook/);
    await field('channel', 'Shared channel');
    await step();
    await step();
    await step();
    assert(await completed(8));
    assert.match(await page.locator('.inspectbody').innerText(), /21.0 °C/);
    await lab(9);
    for (const p of ['Retrieve', 'Ground', 'Review'])
      await page.click('[data-act="part"][data-v="' + p + '"]');
    await field('router', 'Neural network');
    for (let i = 0; i < 5; i++) await step();
    assert(await completed(9));
    assert.match(await page.locator('.inspectbody').innerText(), /Released/);
    console.log(
      'PASS agent wiring, drag, permission failure and recovery, team handoff, integrated final mission',
    );
    await page.reload();
    assert.match(await page.locator('.xp').innerText(), /900/);
    for (let n=1;n<=9;n++) {
      await lab(n);
      await page.click('[data-bonus]');
      await page.click('[data-confirm-reset="bonus"]');
      assert.match(await page.locator('main').innerText(), /is loaded/);
      await page.click('[data-mode="sandbox"]');
      await step();
      await page.click('[data-mode="guided"]');
    }
    await action('run');
    await page.waitForFunction(()=>document.querySelector('.trace')?.textContent.includes('permission denied'));
    await field('access','Archive allowed');
    await action('run');
    await page.waitForFunction(()=>document.querySelector('.trace')?.textContent.includes('no citation'));
    assert.doesNotMatch(await page.locator('.inspectbody').innerText(),/Released ·/);
    console.log('PASS all bonus experiments, saved imported citation, capstone permission and evidence failures');
    await page.click('nav a[href="#missions"]');
    await page.waitForSelector('.missionlist a');
    assert.equal(await page.locator('.missionlist a').count(), 9);
    await page.click('nav a[href="#glossary"]');
    await page.fill('#gloss-q', 'backpropagation');
    assert.equal(await page.locator('.gloss-card').count(), 1);
    await page.click('.gloss-card summary');
    await page.click('.gloss-card details a');
    await page.waitForSelector('.bench');
    assert.match(await page.locator('h1').innerText(), /Neural/);
    await action('run');
    await page.waitForFunction(() =>
      document.querySelector('[data-act=run]')?.textContent.includes('Pause'),
    );
    await action('run');
    const state = await page.locator('.runbar').innerText();
    await page.waitForTimeout(950);
    assert.equal(await page.locator('.runbar').innerText(), state);
    await page.click('[data-mode="sandbox"]');
    assert.match(await page.locator('main').innerText(), /objectives are paused/);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.click('[data-mobile]');
    await page.click('nav a[href="#home"]');
    await page.waitForSelector('.hero');
    await snap('mobile');
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await page.locator('.labcard').count(), 8);
    for (const width of [320,768,1280]) {
      await page.setViewportSize({width,height:800});
      for (let n=1;n<=9;n++) {
        await page.goto(url+'#lab/'+n);
        await page.waitForFunction(n=>location.hash==='#lab/'+n && document.querySelector('.eyebrow')?.textContent.includes(String(n).padStart(2,'0')),n);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at lab '+n+', width '+width);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.click('[data-mobile]');
    await page.click('nav a[href="#missions"]');
    await page.click('[data-clear]');
    await page.click('[data-confirm-clear]');
    assert.match(await page.locator('.xp').innerText(), /^0 XP/);
    assert.deepEqual(errors, []);
    assert.deepEqual(
      requests.filter((s) => /^https?:/.test(s)),
      [],
    );
    console.log(
      'PASS persistence, mission log, search, pause, sandbox, mobile, reset, offline assets and browser errors',
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
