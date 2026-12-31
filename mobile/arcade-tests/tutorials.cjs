const { chromium } = require('playwright'),
  assert = require('node:assert/strict');
require('node:fs').mkdirSync('output', { recursive: true });
(async () => {
  const browser = await chromium.launch({
    executablePath: '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 360, height: 720 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(20000);
    const errors = [];
    p.on('pageerror', e => {
      console.error(e);
      errors.push(e.message);
    });
    p.on('console', e => {
      if (/SCRIPT ERROR|Parse Error/.test(e.text())) errors.push(e.text());
    });
    const tap = async (sel, n = 0) => p.locator(sel).nth(n).tap();
    const shot = name =>
      p.screenshot({ path: 'output/lesson' + name + '.png' });
    const fits = async () =>
      assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    await p.goto(process.env.ARCADE_URL || 'http://localhost:3000/');
    await tap('.learnLink');
    await shot('hub');
    assert.equal(await p.locator('#lessons button').count(), 10);
    const data = () => p.evaluate(() => JSON.stringify(localStorage));
    const save = await data();
    for (const i of [8, 6, 7, 0, 1, 2, 3, 4, 5]) {
      console.log('playing', i);
      await tap('#lessons button', [0, 8, 9, 6, 7, 1, 2, 3, 4, 5].indexOf(i));
      await fits();
      if (i === 6 || i === 7) {
        const f = p.frames().at(-1);
        await f.waitForSelector('#status', { state: 'hidden', timeout: 50000 });
        await p.waitForTimeout(2100);
        await shot(i);
        const r = await p.locator('iframe').boundingBox();
        await p.touchscreen.tap(
          r.x + r.width / 2,
          r.y + (r.height * 739) / 820,
        );
        await p.waitForTimeout(2400);
        await shot(i + 'live');
        await tap('.back');
        assert.equal(await data(), save);
        continue;
      }
      await shot(i);
      const answer = async n => {
        await tap('.pairs button', n);
        await tap('.go');
      };
      if (i === 0) {
        for (const k of [0, 2, 1, 2]) await tap('.drivePad button', k);
        for (
          let tries = 0;
          tries < 3 && (await p.locator('.timing').count());
          tries++
        ) {
          await p.locator('.timing i').evaluate(el => {
            const anim = el.getAnimations()[0];
            anim.pause();
            anim.currentTime = 850;
          });
          await tap('.go');
        }
      }
      if (i === 1) {
        await tap('.pairs button', 0);
        await shot('wrong');
        assert.match(await p.locator('.reply').innerText(), /−10.*Heart/);
        await tap('.go');
        await answer(1);
        await answer(3);
      }
      if (i === 2) {
        await tap('.wire button');
        await answer(1);
        await tap('.wire button');
        await tap('.go');
      }
      if (i === 3) {
        await answer(2);
        await shot('3');
        await answer(2);
      }
      if (i === 4) {
        await answer(1);
        await answer(0);
      }
      if (i === 5) {
        await tap('.units button');
        await tap('.learnField button');
        await tap('.go');
        await tap('.go');
        await tap('.go');
        await answer(1);
      }
      if (i === 8) {
        await tap('.seeds button');
        await tap('.bed');
        await tap('.bed');
        await p.waitForSelector('button[aria-label^="Pick Carrot"]', {
          timeout: 18000,
        });
        await tap('.bed');
        await tap('#deliver');
        await answer(1);
      }
      await p.waitForSelector('.learnWin');
      await fits();
      await tap('.again');
      await tap('.back');
      assert.equal(await data(), save);
    }
    await tap('.back');
    await p.setViewportSize({ width: 320, height: 568 });
    for (let i = 0; i < 9; i++) {
      await p.evaluate(i => configure(i), i);
      await fits();
      if (i === 6 || i === 7) continue;
      await tap('.learnButtons button');
      await fits();
      await tap('.back');
      await p.waitForSelector('.choose');
    }
    assert.deepEqual(errors, []);
    console.log('passed');
  } finally {
    await browser.close();
  }
})();
