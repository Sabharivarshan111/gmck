const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 372, height: 699 },
      hasTouch: true,
      isMobile: true,
    });
    p.setDefaultTimeout(22000);
    let errors = [];
    p.on('pageerror', e => {
      console.log(e.message);
      errors.push(e.message);
    });
    const url = process.env.ARCADE_URL || 'http://localhost:3000/';
    const tap = s => p.locator(s).first().tap();
    const pick = t =>
      p.locator('#vbody button').filter({ hasText: t }).first().tap();
    const shot = async name => {
      if (process.env.SHOTS) {
        await p.waitForTimeout(480);
        await p.screenshot({ path: 'output/guide' + name + '.png' });
      }
    };
    const save = () => p.evaluate(() => JSON.stringify(stats.village));
    await p.goto(url + '?village=1');
    await p.waitForSelector('#vinvite');
    await shot('Welcome');
    await tap('#vsettings');
    await shot('Settings');
    await pick('Mute sounds');
    await pick('Reduce motion');
    await p.evaluate(() => {
      Object.assign(stats.village, { x: 4, z: 12, coins: 58 });
      save();
    });
    await p.reload();
    await p.waitForSelector('#vsettings');
    assert(await p.locator('#vinvite').isHidden());
    await shot('Beach');
    await tap('#vsettings');
    assert.equal(
      await p.locator('#vbody button[aria-pressed=true]').count(),
      2,
    );
    let before = await save();
    await pick('Play tutorial');
    await p.waitForSelector('#coachMark');
    await shot('Walk');
    await tap('#coachMark');
    await tap('#vbar .spotlight');
    await pick('Cabin');
    await shot('Site');
    await tap('#coachMark');
    await shot('Preview');
    await tap('#vbar .spotlight');
    await tap('#vgoal.spotlight');
    await pick('Collect');
    await tap('#vbar .spotlight');
    await pick('Woodland');
    await p.waitForSelector('#vbody .ok');
    await shot('End');
    await pick('Return to my village');
    await p.waitForSelector('#vsettings');
    assert.equal(await save(), before);
    console.log('Completed tutorial, preserved beach save');
    await p.setViewportSize({ width: 320, height: 568 });
    await tap('#vsettings');
    await pick('Play tutorial');
    await tap('#coach button');
    assert.equal(await save(), before);
    await shot('Small');
    await p.goto(url + '?tutorial=1');
    await p.waitForSelector('#coachMark');
    await tap('#coach button');
    await p.waitForSelector('#vsettings');
    assert.equal(await save(), before);
    await p.setViewportSize({ width: 844, height: 390 });
    await p.evaluate(() => {
      stats.village.items.push({
        t: 'Cabin',
        x: -3,
        z: 4,
        r: 1,
        room: false,
        dir: 0,
      });
      stats.village.x = -1;
      stats.village.z = 4;
      save();
    });
    await p.reload();
    await tap('#vbar button:first-child');
    await pick('Cabin');
    await pick('Go inside');
    await tap('#vsettings');
    await pick('Play tutorial');
    await tap('#coachMark');
    await tap('#vbar .spotlight');
    await pick('Cabin');
    await tap('#coachMark');
    await tap('#coach button');
    await p.waitForSelector('#vsettings');
    assert.match(await p.locator('#vday').textContent(), /My cabin/);
    console.log('Landscape and cabin return passed');
    assert.deepEqual(errors, []);
    console.log('Replay, skip and direct link passed');
  } finally {
    await browser.close();
  }
})();
