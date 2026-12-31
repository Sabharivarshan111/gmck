const { chromium } = require('playwright'),
  assert = require('node:assert');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    let errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto(
      (process.env.ARCADE_URL || 'http://localhost:3000/') + '?village=1',
    );
    const shot = async n => {
      if (process.env.SHOTS)
        await p.screenshot({ path: 'output/touch' + n + '.png' });
    };
    const c = await p.context().newCDPSession(p);
    const touch = (type, ...coords) =>
      c.send('Input.dispatchTouchEvent', {
        type: 'touch' + type,
        touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
      });
    const tap = (x, y) => p.touchscreen.tap(x, y);
    const state = () => p.evaluate(() => stats.village);
    await p.waitForSelector('#vbar');
    await p.waitForTimeout(650);
    await shot('start');
    await p.locator('#vbar button:nth-child(2)').tap();
    await p.locator('#vbody button').filter({ hasText: 'Cabin' }).first().tap();
    await tap(101, 480);
    await shot('build');
    await p.locator('#vnudge [aria-label="Move up"]').tap();
    await p.locator('#vbar .ok').tap();
    console.log('placed', (await state()).items);
    assert.deepEqual(
      (await state()).items.map(x => [x.x, x.z]),
      [[-3, 3]],
    );
    await touch('Start', [67, 619]);
    await touch('Move', [130, 619]);
    await p.waitForTimeout(650);
    await shot('steer');
    await touch('End');
    await p.waitForTimeout(280);
    const after = await state();
    console.log('walk', after.x, after.z);
    assert(after.x > 0);
    await touch('Start', [116, 465], [260, 465]);
    await touch('Move', [156, 465], [232, 465]);
    await touch('End');
    await p.waitForTimeout(520);
    console.log('zoom', (await state()).zoom);
    assert((await state()).zoom > 17);
    assert.equal((await state()).x, after.x);
    await touch('Start', [155, 512]);
    await touch('Move', [150, 455]);
    await touch('Cancel');
    await p.waitForTimeout(250);
    assert(await p.locator('.vpad').isHidden());
    for (let [width, height] of [
      [320, 568],
      [375, 667],
      [412, 896],
      [844, 390],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(380);
      let sizes = await p.evaluate(() => [
        document.body.scrollWidth,
        document.body.scrollHeight,
        ...[
          ...document.querySelectorAll('#vbar button,#vtop button,#vgoal'),
        ].map(b => Math.min(b.offsetWidth, b.offsetHeight)),
      ]);
      console.log(width, sizes);
      assert(
        sizes[0] <= width &&
          sizes[1] <= height &&
          Math.min(...sizes.slice(2)) >= 44,
      );
      await shot('size' + width);
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
