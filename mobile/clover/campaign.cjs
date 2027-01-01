const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  });
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 836 } });
    page.on('console', m => console.log(m.text().slice(0, 135)));
    page.on('pageerror', e => console.log(e.message));
    await page.goto(process.env.ARCADE_URL || 'http://localhost:3000/');
    // Skip rasterization only. Test the shipped game logic and camera with a stepped clock.
    await page.evaluate(() => {
      window.requestAnimationFrame = cb => {
        window.frameCb = cb;
        return 1;
      };
      let t = 0;
      window.step = (n = 1) => {
        for (let i = 0; i < n; i++) window.frameCb((t += 100));
      };
      const gl = WebGL2RenderingContext.prototype;
      for (let m of [
        'drawElements',
        'drawElementsInstanced',
        'drawArrays',
        'drawArraysInstanced',
      ])
        gl[m] = () => {};
      village();
      step();
    });
    await page.evaluate(async () => {
      const d = stats.village;
      const el = s => document.querySelector(s);
      function btn(s) {
        let b = el(s);
        if (!b || b.disabled) throw Error('missing ' + s);
        b.click();
        step();
      }
      function pick(t) {
        let b = [...document.querySelectorAll('#vbody button')].find(b =>
          b.textContent.startsWith(t),
        );
        if (!b || b.disabled)
          throw Error(t + ' missing ' + el('#vbody').textContent.slice(0, 200));
        b.click();
        step();
      }
      const walk = n => {
        btn('#vbar button:first-child');
        pick(n);
        step(86);
      };
      function place(t, x, z, room = false) {
        btn('#vbar button:nth-child(2)');
        pick(t);
        step();
        let u = room ? 10.4 : d.wide ? 23 : 12.6;
        const px = 195 + ((room ? x : x - d.x) * 390) / u,
          py =
            418 +
            ((((room ? z + 0.5 : z - d.z + 1.2) * 390) / u) * 19) /
              Math.hypot(19, 22);
        if (px < 0 || px >= 390 || py < 109 || py > 730)
          throw Error('offscreen ' + t + ' ' + px + ' ' + py);
        const cv = el('#village canvas');
        cv.dispatchEvent(new MouseEvent('click', { clientX: px, clientY: py }));
        if (el('#vbar .ok').disabled)
          throw Error('bad site ' + t + ' ' + x + ' ' + z);
        btn('#vbar .ok');
      }
      function reward() {
        btn('#vgoal');
        pick('Collect');
        console.log('cleared', d.stage, d.coins, d.x, d.z);
      }
      function sleep() {
        btn('#vday');
        pick('Sleep');
      }
      function give(n) {
        walk(n);
        pick('Give');
      }
      function close() {
        btn('#vheading button');
      }
      place('Cabin', -3, 4);
      reward();
      walk('Woodland');
      walk('Stone quarry');
      reward();
      give('Pip');
      reward();
      walk('Cabin');
      pick('Go inside');
      place('Bed', -2, -2, true);
      place('Rug', 0, 0, true);
      place('Table', 2, 1, true);
      reward();
      walk('Leave cabin');
      place('Patch', 2, 3);
      function tap(x, z) {
        el('#village canvas').dispatchEvent(
          new MouseEvent('click', {
            clientX: 195 + ((x - d.x) * 390) / 12.6,
            clientY: 418 + (((z - d.z + 1.2) * 390) / 12.6) * 0.654 - 5,
          }),
        );
        step(70);
      }
      tap(2, 3);
      pick('Plant Carrot');
      sleep();
      tap(2, 3);
      pick('Harvest');
      reward();
      walk('Woodland');
      btn('#vbar button:nth-child(2)');
      pick('Repair');
      reward();
      walk('Fossil');
      walk('Fishing spot');
      for (let k = 0; k < 38 && !el('#vbody').textContent.includes('now!'); k++)
        await new Promise(r => setTimeout(r, 100));
      pick('Reel');
      reward();
      walk('Butterfly');
      walk('Shell');
      for (let j = 0; j < 10; j++) walk('Woodland');
      for (let j = 0; j < 6; j++) walk('Stone quarry');
      walk('Market');
      while (d.bag.Peach < 4) pick('Buy Peach');
      close();
      console.log(JSON.stringify(d.bag));
      walk('Pip');
      close();
      btn('#vtop button:last-child');
      place('Gallery', -9, -3);
      for (let i = 0; i < 4; i++) {
        walk('Gallery');
        pick('Donate');
      }
      reward();
      walk('Market');
      close();
      place('Cafe', 12, -3);
      for (let i = 0; i < 3; i++) {
        walk('Cafe');
        pick('Peach tart');
      }
      reward();
      walk('Cabin');
      pick('Expand');
      reward();
      give('Sunny');
      give('Maple');
      sleep();
      walk('Shell');
      give('Pip');
      sleep();
      give('Sunny');
      give('Maple');
      place('Lodge', -13, 3);
      reward();
      walk('Pip');
      close();
      for (let i = 0; i < 3; i++) place('Lantern', 1 + i, -1);
      walk('Lodge');
      pick('Light');
      pick('Stay');
      reward();
      if (d.stage !== 12) throw Error('incomplete');
      console.log('complete');
    });
  } finally {
    await b.close();
  }
})();
