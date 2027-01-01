const { chromium } = require('playwright'),
  assert = require('node:assert');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 360, height: 730 },
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    p.on('pageerror', e => {
      errors.push(e.message);
      console.log(e.message);
    });
    await p.goto(
      (process.env.ARCADE_URL || 'http://localhost:3000/') + '?village=1',
    );
    const shot = async n => {
      if (process.env.SHOTS)
        await p.screenshot({ path: 'output/trail' + n + '.png' });
    };
    const tap = async s => p.locator(s).tap();
    const state = () => p.evaluate(() => stats.village.trail);
    await tap('#vstars');
    await shot('menu');
    for (let i = 0; i < 3; i++) {
      await p.locator('#vbody button').nth(i).tap();
      for (let r = 0; r < 3; r++) {
        const pick = async t =>
          p.locator('#vbody button').filter({ hasText: t }).first().tap();
        if (i === 0) {
          if (!r) {
            await shot('pulse');
            await p.evaluate(() => {
              const [beats, time] = document
                .querySelector('.trace svg')
                .getAttribute('aria-label')
                .match(/\d+/g)
                .map(Number);
              Array.from(document.querySelectorAll('#vbody button'))
                .find(el => parseInt(el.textContent) !== (beats * 60) / time)
                .click();
            });
            assert.equal((await state()).score, -10);
            await shot('wrong');
            await pick('Try again');
          }
          const [beats, time] = (
            await p.locator('.trace svg').getAttribute('aria-label')
          )
            .match(/\d+/g)
            .map(Number);
          await pick(new RegExp('^' + (beats * 60) / time + ' bpm'));
        } else if (i === 1) {
          if (!r) await shot('food');
          await pick(['Carrot', 'Spinach', 'Orange'][r]);
        } else {
          let route = [
            [
              'Tricuspid valve',
              'Right ventricle',
              'Pulmonary valve',
              'Pulmonary trunk',
            ],
            [
              'Pulmonary veins',
              'Left atrium',
              'Mitral valve',
              'Left ventricle',
            ],
            [
              'Aortic valve',
              'Aorta',
              'Systemic arteries',
              'Tissue capillaries',
            ],
          ][r];
          for (let t of route) {
            await pick(t);
            if (t === 'Right ventricle') await shot('flow');
          }
        }
        assert.equal((await state()).stars[i], r + 1);
        await tap('#vbody .ok');
      }
    }
    assert.equal((await state()).score, 260);
    await p.reload();
    await p.waitForSelector('#vstars');
    assert.equal(await p.locator('#vstars').textContent(), '★ 9/9');
    await p.waitForTimeout(750);
    await shot('complete');
    assert.deepEqual(errors, []);
    console.log(await state());
  } finally {
    await b.close();
  }
})();
