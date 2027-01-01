import { tutorial } from './tutorial.js';
import { careTrail, trailNames } from './careTrail.js';
export function fresh() {
  return {
    day: 1,
    phase: 0,
    x: 0,
    z: 2,
    color: 0,
    coat: 0,
    roof: 0,
    coins: 40,
    bag: { Wood: 5, Stone: 4, Peach: 2 },
    items: [],
    friend: { Pip: 0, Sunny: 0, Maple: 0 },
    found: [],
    gifts: {},
    taken: {},
    stage: 0,
    counts: {},
    donations: [],
    letters: [],
  };
}
const recipes = {
  Cabin: [0, 0, 0, 'Your first home • free kit'],
  Path: [0, 0, 0, 'Walkable paving'],
  Fence: [1, 0, 0],
  Bench: [2, 0, 0],
  Flowers: [0, 0, 3],
  Lantern: [1, 1, 0],
  Patch: [1, 0, 0, 'Grow crops for the clinic'],
  Pond: [0, 3, 0],
  Fountain: [0, 5, 15],
  Pine: [0, 0, 8],
  Peach: [0, 0, 12],
  Bed: [2, 0, 0],
  Rug: [0, 0, 4],
  Table: [2, 0, 0],
  Bookshelf: [3, 0, 4],
  Gallery: [5, 5, 20, 'Donate your discoveries'],
  Cafe: [6, 3, 35, 'Earn from food orders'],
  Lodge: [7, 5, 50, 'Host a village supper'],
};
const houses = ['Cabin', 'Gallery', 'Lodge', 'Cafe'];
const names = ['Pip', 'Sunny', 'Maple'],
  food = ['Carrot', 'Spinach', 'Strawberry'];
const goods = {
  Wood: 3,
  Stone: 4,
  Peach: 6,
  Shell: 7,
  Fossil: 15,
  Butterfly: 9,
  Fish: 12,
  Carrot: 8,
  Spinach: 8,
  Strawberry: 9,
};
const kinds = {
  Fish: ['Silver barb', 'Golden carp', 'Sun perch', 'Moon loach'],
  Butterfly: ['Glasswing', 'Blue swallowtail', 'Painted lady', 'Luna moth'],
  Shell: ['Spiral shell', 'Sun scallop', 'Pink conch', 'Pearl oyster'],
  Fossil: ['Fern imprint', 'Coral fossil', 'Amber leaf', 'Spiral fossil'],
};
const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'],
  phases = ['Morning', 'Noon', 'Dusk', 'Night'];
const icons = {
  Map: 'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3zM9 2v17m6-14v17',
  Build: 'M3 20l9-10 3 3-9 9zM9 6l4-4q5 0 9 7l-3 3-4-4-2 2z',
  Bag: 'M4 8h16l1 13H3zM8 10V6a4 4 0 018 0v4M9 15h6',
  Journal: 'M4 3h14q2 0 2 2v16H6q-2 0-2-2zM4 18h16M8 3v15M12 8h4m-4 4h3',
  Style: 'M8 3L2 7l3 5 2-1v10h10V11l2 1 3-5-6-4a4 4 0 01-8 0z',
  Back: 'M15 5l-7 7 7 7',
  Settings:
    'M10 2h4l.6 2.8 1.8.8 2.4-1.5 2.9 3-1.6 2.4.7 1.8 2.2.6v3.4l-2.5.5-.9 1.6 1.4 2.3-2.8 2.4-2.5-1.6-1.6.6-.7 2.2h-3.5l-.6-2.5-1.8-.8-2.4 1.4-2.6-2.8 1.7-2.4-.7-1.8-2.5-.6v-3.6l2.8-.6.8-1.6-1.5-2.5 2.8-2.6L8 5.6l1.6-.7z M15.8 12.4a3.8 3.8 0 1 1-7.6 0 3.8 3.8 0 1 1 7.6 0',
  Zoom: 'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5',
};
const icon = k =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  icons[k] +
  '"/></svg>';
export function installUI({
  host,
  data: d,
  api,
  approach,
  select,
  cell,
  remember,
  goInside,
  populate,
  cancel,
  hero,
  inside,
  actors,
  fixed,
  build,
  confirm,
  nudge,
  zoom,
}) {
  const $ = s => host.querySelector(s);
  const ui = document.createElement('div');
  ui.innerHTML =
    '<div id="vtop"><button aria-label="Back">' +
    icon('Back') +
    '</button><button id="vday"></button><button id="vmoney"></button><button id="vsettings" aria-label="Settings" title="Settings">' +
    icon('Settings') +
    '</button><button aria-label="Zoom">' +
    icon('Zoom') +
    '</button></div><button id="vgoal"></button><button id="vstars" aria-label="Care Trail"></button><div id="vtoast" role="status"></div><div id="vbar"></div><div id="vmodal" hidden><section><div id="vheading"><h2></h2><button aria-label="Close">×</button></div><div id="vbody"></div></section></div>';
  host.append(ui);
  let tour;
  let delay,
    gameTimer,
    editing = false,
    closed = false;
  const count = k => d.bag[k] || 0,
    earn = (k, n = 1) => (d.bag[k] = count(k) + n);
  const bump = k => (d.counts[k] = (d.counts[k] || 0) + 1);
  const find = t => d.items.find(a => a.t === t);
  const total = () => Object.values(d.friend).reduce((a, b) => a + b, 0);
  const goals = [
    [
      'Place your cabin',
      'Build a cabin on a clear 3 × 3 lawn. Try the open area just below the clinic.',
      () => find('Cabin'),
      15,
    ],
    [
      'Stock the workshop',
      'Tap trees for wood and grey rocks for stone.',
      () => d.counts.Wood && d.counts.Stone,
      12,
    ],
    [
      'Meet the neighbors',
      'Give one gift to any animal. Use the map to visit a friend.',
      () => total() > 0,
      16,
    ],
    [
      'Settle in',
      'Enter your cabin and place three pieces of furniture.',
      () => d.items.filter(i => i.room).length >= 3,
      25,
    ],
    [
      'Start a kitchen garden',
      'Build a patch. Tap it to plant, then harvest a crop.',
      () => d.counts.harvest,
      20,
    ],
    [
      'Repair the footbridge',
      'Use Build to repair the crossing north of the clinic.',
      () => d.bridge,
      30,
    ],
    [
      'Survey the far bank',
      'Dig up a fossil north of the river and reel in a fish.',
      () => d.counts.Fossil && d.counts.Fish,
      35,
    ],
    [
      'Open a gallery',
      'Build the Gallery and donate four different discoveries.',
      () => d.donations.length >= 4,
      45,
    ],
    [
      'Run the village café',
      'Build a Cafe and serve three meals.',
      () => d.counts.meals >= 3,
      50,
    ],
    [
      'A bigger home',
      'Visit your cabin to expand the floor plan.',
      () => d.villa,
      40,
    ],
    [
      'A place for everyone',
      'Earn at least two hearts with each neighbor. Build the Lodge.',
      () => find('Lodge') && names.every(n => d.friend[n] >= 2),
      70,
    ],
    [
      'Lantern supper',
      'Build three outdoor lanterns, then visit the Lodge for the supper.',
      () => d.party,
      100,
    ],
  ];
  const goal = () => goals[d.stage];
  function note(text) {
    if (api.practice) return;
    clearTimeout(delay);
    $('#vtoast').textContent = text;
    $('#vtoast').hidden = false;
    delay = setTimeout(() => ($('#vtoast').hidden = true), 3100);
  }
  const trail = careTrail({
    data: d,
    menu,
    btn,
    text,
    body: $('#vbody'),
    update,
    populate,
    api,
  });
  $('#vstars').onclick = trail.index;
  function update() {
    $('#vstars').textContent = '★ ' + trail.total() + '/9';
    $('#vday').innerHTML =
      '<b>' +
      seasons[Math.floor((d.day - 1) / 4) % 4] +
      ' · Day ' +
      d.day +
      '</b><span>' +
      phases[d.phase] +
      ' · ' +
      (inside()
        ? 'My cabin'
        : d.z < -9
          ? 'Fern ridge'
          : d.z > 8
            ? 'Shell beach'
            : 'Clover Bay') +
      '</span>';
    $('#vmoney').innerHTML = '<i>✦</i> ' + d.coins;
    $('#vgoal').textContent = goal()
      ? (goal()[2]() ? '✓ Claim · ' : '') + goal()[0] + '  ›'
      : '✦  Village life · ' + d.found.length + ' / 16 finds';
    if (!editing && !$('#vbar svg')) bar();
    remember();
  }
  function btn(label, fn, cls = '', parent = $('#vbody')) {
    const b = document.createElement('button');
    b.innerHTML = label;
    b.className = cls;
    b.onclick = fn;
    parent.append(b);
    return b;
  }
  function bar() {
    const el = $('#vbar');
    el.replaceChildren();
    for (let [k, f] of Object.entries({
      Map: map,
      Build: catalog,
      Bag: () => bag(),
      Journal: journal,
      Style: style,
    }))
      btn(icon(k) + '<span>' + k + '</span>', f, '', el);
  }
  function close() {
    clearInterval(gameTimer);
    $('#vmodal').hidden = true;
    $('#vbody').replaceChildren();
  }
  function menu(title, desc) {
    if (editing) stopEdit();
    cancel();
    close();
    $('#vtoast').hidden = true;
    $('#vmodal').hidden = false;
    $('#vheading h2').textContent = title;
    if (desc) text(desc);
    $('#vbody').scrollTop = 0;
  }
  function text(msg) {
    let p = document.createElement('p');
    p.textContent = msg;
    $('#vbody').append(p);
    return p;
  }
  function finish(msg) {
    close();
    update();
    api.tone(690);
    note(msg);
  }
  function stopEdit() {
    editing = false;
    build(null);
    host.classList.remove('planning');
    bar();
    update();
  }
  function start(t, move) {
    close();
    editing = true;
    host.classList.add('planning');
    const r = houses.includes(t) ? 1 : 0;
    build({
      t,
      move,
      r,
      done(x, z) {
        if (move) Object.assign(move, { x, z });
        else {
          pay(t);
          d.items.push({ t, x, z, r, dir: 0, room: inside() });
        }
      },
    });
    const bar = $('#vbar');
    bar.replaceChildren();
    btn('Cancel', stopEdit, '', bar);
    btn(
      'Tap a site',
      () => {
        if (confirm()) {
          stopEdit();
          finish(t + ' placed. Tap to use or move it.');
          tour?.show('claim');
        }
      },
      'ok',
      bar,
    ).disabled = true;
    const arrows = document.createElement('div');
    arrows.id = 'vnudge';
    arrows.hidden = true;
    bar.append(arrows);
    for (let [title, symbol, x, z] of [
      ['Left', '←', -1, 0],
      ['Up', '↑', 0, -1],
      ['Down', '↓', 0, 1],
      ['Right', '→', 1, 0],
    ]) {
      const b = btn(symbol, () => nudge(x, z), '', arrows);
      b.setAttribute('aria-label', 'Move ' + title.toLowerCase());
    }
    tour?.show('site');
    note(t + ' · Tap a green + or drag to preview.');
  }
  function preview(ok) {
    $('#vtoast').hidden = true;
    $('#vnudge').hidden = false;
    let b = $('#vbar .ok');
    b.disabled = !ok;
    b.textContent = ok ? 'Place here' : 'Choose clear land';
  }
  function pay(t, refund = 1) {
    let [w, s, c] = recipes[t];
    earn('Wood', -w * refund);
    earn('Stone', -s * refund);
    d.coins -= c * refund;
  }
  function catalog() {
    if (tour) {
      menu(
        'Choose a building',
        'Cabins need a clear 3 × 3 space. Green plus signs show where the cabin fits.',
      );
      btn('Cabin<small>Free starter kit</small>', () => start('Cabin'), 'ok');
      return;
    }
    menu(
      inside() ? 'Furnish your home' : 'Build in Clover Bay',
      count('Wood') +
        ' wood   ·   ' +
        count('Stone') +
        ' stone   ·   ' +
        d.coins +
        ' coins. Tap any placed item to move it or recover its materials.',
    );
    if (!inside() && !d.bridge)
      btn('Repair bridge · 5 wood + 3 stone', () => {
        if (count('Wood') < 5 || count('Stone') < 3)
          return note('Gather wood from trees and stone from rocks.');
        earn('Wood', -5);
        earn('Stone', -3);
        d.bridge = true;
        populate();
        finish('The northern trail is open!');
      });
    for (let [t, [w, s, c, info]] of Object.entries(recipes)) {
      if (
        inside() &&
        [...houses, 'Patch', 'Path', 'Pond', 'Peach', 'Pine', 'Fence'].includes(
          t,
        )
      )
        continue;
      const price =
        [w && w + ' wood', s && s + ' stone', c && c + ' coins']
          .filter(Boolean)
          .join(' · ') || 'Free';
      if (houses.includes(t) && find(t)) {
        btn(t + ' · Visit', () => visit(find(t)));
        continue;
      }
      const b = btn(
        t + '<small>' + price + (info ? ' · ' + info : '') + '</small>',
        () => start(t),
      );
      b.disabled = w > count('Wood') || s > count('Stone') || c > d.coins;
    }
  }
  function journal() {
    menu(
      'Village journal',
      d.stage +
        ' / ' +
        goals.length +
        ' projects · ' +
        d.found.length +
        ' / 16 discoveries',
    );
    if (goal()) {
      let [name, desc, ready, prize] = goal();
      text(name + ' — ' + desc);
      if (d.stage === 0 && !ready())
        btn('Preview my free cabin', () => start('Cabin'), 'ok');
      if (ready())
        btn(
          'Collect ' + prize + ' coins',
          () => {
            d.coins += prize;
            d.stage++;
            tour?.show('map');
            finish(
              goal()
                ? 'Next project · ' + goal()[0]
                : 'Clover Bay is thriving. Stay and play!',
            );
          },
          'ok',
        );
    } else
      text(
        'The town is thriving. Keep designing, trading and filling your gallery.',
      );
    if (tour) return;
    btn('Play tutorial', launchTutorial);
    btn('Field guide · ' + d.found.length + '/16', guide);
    btn('Neighbor notes · ' + total() + ' hearts', friends);
    btn('Project history', () => {
      menu('Village projects');
      goals.forEach(([n, desc], i) =>
        text((i < d.stage ? '✓ ' : '') + n + ' — ' + desc),
      );
    });
    btn('How to play', help);
  }
  function help() {
    menu(
      'Life in Clover Bay',
      'Drag anywhere to steer. Release to stop. Pinch to zoom or tap the ground to walk. Tap a tree, a rock, a neighbor or a building to walk over and interact. Use Map to find them from anywhere.',
    );
    text(
      'Use Build to preview a site and place a building. A cabin needs nine clear squares away from main roads. Tap a building to enter or move it.',
    );
    text(
      'Tap the day to change time. Restock resources by sleeping. Four days make a season. Plants grow while you are away. Your town stays on this device.',
    );
    text(
      'Visit the clinic for your saved garden or an MBBS chapter. Studying is optional.',
    );
  }
  function friends() {
    menu('Neighbors');
    for (let n of names)
      btn(n + ' · ' + d.friend[n] + ' ♥', () =>
        visit(actors.find(a => a.t === n)),
      );
    for (let l of d.letters.slice(-6).reverse()) text(l);
  }
  function guide() {
    menu(
      'Field guide',
      'New species depend on season, time and location. Donate records at your gallery.',
    );
    for (let [t, arr] of Object.entries(kinds))
      text(
        t +
          ' · ' +
          arr
            .map(n =>
              d.donations.includes(n)
                ? '✓ ' + n
                : d.found.includes(n)
                  ? n
                  : '?',
            )
            .join('  /  '),
      );
  }
  function visit(a) {
    if (!a) return;
    close();
    if (inside()) goInside(false);
    approach(a.x, a.z, () => interact(a));
  }
  function map() {
    if (tour) {
      menu(
        'Find materials',
        'Your character walks to the nearest available tree and gathers wood for you.',
      );
      btn(
        'Woodland',
        () => {
          tour.show('gathering');
          visit(
            fixed
              .filter(a => a.t === 'Pine' && a.z >= 0)
              .sort(
                (a, b) => Math.hypot(a.x, a.z - 4) - Math.hypot(b.x, b.z - 4),
              )[0],
          );
        },
        'ok',
      );
      return;
    }
    menu('Around Clover Bay', 'Choose a destination to walk there.');
    let chart = document.createElement('div');
    chart.className = 'chart';
    const dot = (x, z, c, r) =>
      '<circle cx="' +
      (x + 17) +
      '" cy="' +
      (z + 20) +
      '" r="' +
      r +
      '" fill="' +
      c +
      '" stroke="#fff7d8" stroke-width=".12"/>';
    chart.innerHTML =
      '<svg viewBox="0 0 34 35"><rect width="34" height="35" fill="#9cce6a"/><path d="M0 30h34v3H0z" fill="#f7d495"/><path d="M0 10h34v2H0zM0 33h34v2H0z" fill="#52bbce"/><path d="M17 1v9M17 12v18M0 20h34M0 26h34" stroke="#f7d495" stroke-width="1.1"/>' +
      (d.bridge ? '<path d="M16 9h2v4h-2z" fill="#b57846"/>' : '') +
      fixed
        .map(a =>
          dot(
            a.x,
            a.z,
            a.r ? '#bb4636' : a.t === 'Fish' ? '#178fba' : '#53894f',
            a.r ? 1.32 : 0.31,
          ),
        )
        .join('') +
      d.items
        .filter(a => !a.room)
        .map(a => dot(a.x, a.z, '#a46b3b', a.r ? 1.32 : 0.39))
        .join('') +
      actors.map(a => dot(a.x, a.z, '#f4818c', 0.65)).join('') +
      dot(d.x, d.z, '#47376e', 0.82) +
      '</svg>';
    $('#vbody').append(chart);
    text('Purple · You     Pink · Friends     Brown · Your builds');
    if (inside())
      btn(
        'Leave cabin',
        () => {
          close();
          goInside(false);
        },
        'ok',
      );
    for (let a of [
      ...fixed.filter(o => o.r),
      ...d.items.filter(o => o.r),
      ...actors,
    ])
      btn(a.t, () => visit(a));
    for (let t of ['Fish', 'Pine', 'Ore', 'Butterfly', 'Shell', 'Fossil']) {
      const items = fixed.filter(
        a => a.t === t && (d.bridge || a.z > -10) && available(a),
      );
      items.sort(
        (a, b) =>
          Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z),
      );
      let b = btn(
        {
          Pine: 'Woodland',
          Ore: 'Stone quarry',
          Fish: 'Fishing spot',
          Fossil: 'Fossil ridge',
        }[t] || t,
        () => visit(items[0]),
      );
      b.disabled = !items.length;
    }
  }
  function time() {
    menu(
      'Day ' + d.day + ' · ' + phases[d.phase],
      'Take your time. Resting refreshes trees, rocks and neighbor requests. No crops wither.',
    );
    btn('Wait until ' + phases[(d.phase + 1) % 4], () =>
      advance(d.phase === 3),
    );
    btn('Sleep until morning', () => advance(true), 'ok');
  }
  function advance(sleep) {
    if (sleep) {
      d.day++;
      d.phase = 0;
      d.taken = {};
      d.gifts = {};
      for (let a of d.items) if (a.seed) a.at = Date.now();
      populate();
    } else d.phase++;
    finish(
      sleep
        ? 'Good morning! The village has restocked.'
        : phases[d.phase] + ' in Clover Bay',
    );
  }
  function bag(sell = false) {
    menu(
      sell ? 'Market stall' : 'My bag',
      d.coins +
        ' coins · ' +
        (sell
          ? 'Choose an item to sell one.'
          : 'Sell at the market or use your materials in Build.'),
    );
    if (sell) btn(trailNames[1] + ' · Care Trail', () => trail.start(1), 'ok');
    for (let [t, price] of Object.entries(goods))
      if (count(t)) {
        if (sell)
          btn(t + ' × ' + count(t) + '   ·  Sell for ' + price, () => {
            earn(t, -1);
            d.coins += price;
            update();
            bag(true);
          });
        else text(t + ' × ' + count(t));
      }
    if (sell)
      for (let t of ['Wood', 'Stone', 'Peach'])
        btn('Buy ' + t + ' · 8 coins', () => {
          d.coins -= 8;
          earn(t);
          update();
          bag(true);
        }).disabled = d.coins < 8;
    else
      btn('Visit market', () => visit(fixed.find(o => o.t === 'Market')), 'ok');
  }
  function style() {
    menu('Personal touches', 'Choose a look for your traveling caretaker.');
    for (let [label, k, values] of [
      ['Fur', 'coat', ['Marmalade', 'Ivory', 'Cocoa', 'Silver']],
      ['Cap & coat', 'color', ['Mint', 'Cherry', 'Ocean', 'Plum']],
      ['Cabin roof', 'roof', ['Apricot', 'Mint', 'Ocean', 'Berry']],
    ]) {
      btn(label + ' · ' + values[d[k]] + '  ›', () => {
        d[k] = (d[k] + 1) % 4;
        hero();
        populate();
        update();
        style();
      });
    }
    btn('Done', close, 'ok');
  }
  const spot = a => a.x + ',' + a.z;
  function available(a) {
    return (d.taken[spot(a)] || 0) <= Date.now();
  }
  function collect(a) {
    if (!available(a))
      return note('This spot needs a rest. Try another or sleep.');
    const t = a.t,
      tree = ['Pine', 'Peach'].includes(t);
    const item = tree ? 'Wood' : t === 'Ore' ? 'Stone' : t;
    const n = tree || t === 'Ore' ? 3 : 1;
    let message = '+' + n + ' ' + item;
    if (kinds[t]) {
      const species =
        kinds[t][
          Math.abs(a.x + 2 * a.z + d.phase + Math.floor((d.day - 1) / 4)) % 4
        ];
      if (!d.found.includes(species)) {
        d.found.push(species);
        message = 'New find · ' + species;
      }
    }
    if (t === 'Peach') {
      earn('Peach', 2);
      message += ' · +2 peaches';
    }
    earn(item, n);
    bump(item);
    d.taken[spot(a)] = Date.now() + 35000;
    finish(message);
    if (tour && item === 'Wood') tour.complete();
  }
  function fishing(a) {
    menu('Along the shore', 'Watch the float. Reel in when the fish bites.');
    const float = text('〰　🎣　〰');
    float.className = 'vfish';
    let biting = false;
    let b = btn(
      'Reel in',
      () => {
        if (biting) collect(a);
        else finish('Too soon! Tap the fish for another cast.');
      },
      'ok',
    );
    gameTimer = setTimeout(
      () => {
        biting = true;
        float.textContent = 'A bite!';
        b.textContent = 'Reel in now!';
        api.tone(810);
        gameTimer = setTimeout(
          () => finish('The fish slipped away. Cast again.'),
          2800,
        );
      },
      1100 + Math.random() * 1800,
    );
  }
  function talk(n) {
    let i = names.indexOf(n),
      f = d.friend[n],
      wish = [
        ['Peach', 'Carrot', 'Shell'],
        ['Wood', 'Peach', 'Spinach'],
        ['Stone', 'Shell', 'Strawberry'],
      ][i][(d.day - 1) % 3];
    const hello = [
      [
        'I press a flower for every new visitor. Yours is the first in my book.',
        'My clinic garden grows even when the shutters are closed.',
        'I saved a spot by the window just for you.',
      ],
      [
        'I want to build a tiny boat and follow the current.',
        'Fish gather along the south shore. Wait for the bite!',
        'I named my boat after you. Come by at dusk.',
      ],
      [
        'I collect odd little things the tide leaves behind.',
        'I found a fossil beyond the river. I wonder how old it is.',
        'The whole village feels like home now.',
      ],
    ];
    menu(n + ' · ' + f + ' ♥', hello[i][Math.min(f, 2)]);
    if (d.gifts[n]) text('Thanks for today’s gift. Come back tomorrow!');
    else {
      text('Could you bring me a ' + wish.toLowerCase() + '?');
      btn(
        'Give ' + wish + ' · ' + count(wish) + ' in bag',
        () => {
          earn(wish, -1);
          d.friend[n]++;
          d.gifts[n] = true;
          d.coins += 15;
          d.letters.push(
            n + ' · Day ' + d.day + ' — ' + hello[i][Math.min(f + 1, 2)],
          );
          finish(n + ' · +1 heart and 15 coins');
        },
        'ok',
      ).disabled = !count(wish);
    }
    if (i === 0)
      btn(trailNames[2] + ' · Care Trail', () => trail.start(2), 'ok');
    if (i === 0) btn('Visit the clinic', () => visit(fixed[0]));
  }
  function interact(a) {
    let t = a.t;
    if (t === 'Clinic') {
      menu(
        'Clover Clinic',
        'Tend the kitchen garden, or choose a year and subject for clinical cases. Your village is saved.',
      );
      btn(trailNames[0] + ' · Care Trail', () => trail.start(0), 'ok');
      btn('Tend the garden', () => api.clinic(true), 'ok');
      btn('Choose MBBS chapter', () => api.clinic(false));
      const credits = api.clinicWins() - (d.claimed || 0);
      if (credits > 0)
        btn('Claim study grant · ' + credits * 20 + ' coins', () => {
          d.claimed = api.clinicWins();
          d.coins += credits * 20;
          finish('Clinic grant received · +' + credits * 20 + ' coins');
        });
      else
        text(
          'Every new Clover Clinic level you clear earns a 20-coin village grant.',
        );
      const [produce, request, why] = [
        [
          'Carrot',
          'A source of beta-carotene for the school lunch',
          'Beta-carotene can be converted to vitamin A, needed for vision.',
        ],
        [
          'Spinach',
          'A leafy source of folate for the canteen',
          'Folate helps cells make DNA.',
        ],
        [
          'Strawberry',
          'A fruit to serve with lentils',
          'Vitamin C helps the body absorb non-haem iron.',
        ],
      ][(d.day - 1) % 3];
      if (d.round !== d.day) {
        text('Today’s pantry request · ' + request);
        for (let foodName of food)
          btn('Offer ' + foodName + ' · ' + count(foodName) + ' in bag', () => {
            const right = foodName === produce;
            if (right) {
              d.round = d.day;
              earn(produce, -1);
              d.coins += 16;
              update();
            }
            menu(
              right
                ? 'Pantry stocked · +16 coins'
                : 'Try ' + produce.toLowerCase(),
              why,
            );
            btn('Back to clinic', () => interact(a), 'ok');
          }).disabled = !count(foodName);
      }
      btn('Pack a produce basket · 24 coins', () => {
        food.forEach(f => earn(f, -1));
        d.coins += 24;
        finish('Basket delivered to Pip · +24 coins');
      }).disabled = food.some(f => !count(f));
      return;
    }
    if (t === 'Market') return bag(true);
    if (names.includes(t)) return talk(t);
    if (a.room === undefined) {
      if (t === 'Fish' && available(a)) return fishing(a);
      return collect(a);
    }
    menu(t);
    if (t === 'Cabin') {
      btn(
        'Go inside',
        () => {
          close();
          goInside(true);
          note('Use Build to furnish your room. Map takes you outside.');
        },
        'ok',
      );
      if (!d.villa)
        btn('Expand · 60 coins + 5 wood', () => {
          d.coins -= 60;
          earn('Wood', -5);
          d.villa = true;
          finish('Your cabin has more room!');
        }).disabled = d.coins < 60 || count('Wood') < 5;
    }
    if (t === 'Bed') btn('Sleep until morning', () => advance(true));
    if (t === 'Peach' || t === 'Pine')
      btn('Gather wood', () => collect(a)).disabled = !available(a);
    if (t === 'Patch') {
      if (!a.seed)
        food.forEach((f, i) =>
          btn('Plant ' + f, () => {
            a.seed = i + 1;
            a.at = Date.now() + 18000;
            populate();
            finish('Ready in 18 seconds. Try gathering nearby.');
          }),
        );
      else if (a.at > Date.now())
        text(
          food[a.seed - 1] +
            ' · ready in ' +
            Math.ceil((a.at - Date.now()) / 1000) +
            ' seconds',
        );
      else
        btn(
          'Harvest ' + food[a.seed - 1],
          () => {
            let f = food[a.seed - 1];
            earn(f, 2);
            delete a.seed;
            bump('harvest');
            populate();
            finish('+2 ' + f);
          },
          'ok',
        );
    }
    if (t === 'Gallery') {
      text(
        d.donations.length +
          ' / 16 exhibits · Donate a field record for 14 coins.',
      );
      for (let n of d.found)
        if (!d.donations.includes(n))
          btn('Donate ' + n, () => {
            d.donations.push(n);
            d.coins += 14;
            finish('New exhibit · ' + n);
          });
      btn('View field guide', guide);
    }
    if (t === 'Cafe') {
      text((d.counts.meals || 0) + ' meals served. Choose a recipe.');
      for (let [dish, ingredient] of [
        ['Peach tart', 'Peach'],
        ['Garden soup', 'Carrot'],
        ['Leaf wrap', 'Spinach'],
        ['Berry parfait', 'Strawberry'],
      ]) {
        btn(dish + ' · 1 ' + ingredient + ' → 18 coins', () => {
          earn(ingredient, -1);
          d.coins += 18;
          bump('meals');
          finish(dish + ' served · +18 coins');
        }).disabled = !count(ingredient);
      }
    }
    if (t === 'Lodge') {
      text(
        'Gather your friends for supper with two hearts each and three outdoor lanterns.',
      );
      btn('Light the lanterns', () => {
        d.party = true;
        d.phase = 2;
        populate();
        update();
        menu(
          'The lantern supper',
          'Pip brings wildflowers. Sunny launches a tiny boat. Maple sets a place for you. Your home by the bay has become a village.',
        );
        btn('Stay in Clover Bay', close, 'ok');
      }).disabled =
        names.some(n => d.friend[n] < 2) ||
        d.items.filter(i => i.t === 'Lantern' && !i.room).length < 3;
    }
    if (!a.r)
      btn('Rotate', () => {
        a.dir = (a.dir + 1) % 4;
        populate();
        finish('Rotated');
      });
    btn('Move', () => start(t, a));
    if (!a.r && !a.seed)
      btn('Pack up · recover cost', () => {
        pay(t, -1);
        d.items.splice(d.items.indexOf(a), 1);
        populate();
        finish('Materials returned');
      });
  }
  function launchTutorial() {
    d.tourAsked = true;
    remember();
    api.tutorial(inside() ? cell() : null);
  }
  function settings() {
    menu('Settings');
    btn(
      'Play tutorial<small>Practice walking, building and gathering in a separate village.</small>',
      launchTutorial,
      'ok',
    );
    btn('Controls & tips', help);
    for (const [label, k] of [
      ['Mute sounds', 'muted'],
      ['Reduce motion', 'reduceMotion'],
    ]) {
      const b = btn('', () => {
        d[k] = !d[k];
        remember();
        refresh();
      });
      function refresh() {
        b.textContent = label + ' · ' + (d[k] ? 'On' : 'Off');
        b.setAttribute('aria-pressed', !!d[k]);
      }
      refresh();
    }
    btn('Done', close);
  }
  $('#vsettings').onclick = settings;
  $('#vheading button').onclick = close;
  $('#vmodal').onclick = e => {
    if (e.target === $('#vmodal')) close();
  };
  $('#vtop button').onclick = api.exit;
  $('#vtop button:last-child').onclick = zoom;
  $('#vmoney').onclick = () => bag();
  $('#vday').onclick = time;
  $('#vgoal').onclick = journal;
  const growth = setInterval(() => {
    if (
      !closed &&
      d.items.some(
        a => a.room === inside() && a.seed && !a.shown && a.at <= Date.now(),
      )
    )
      populate();
  }, 1000);
  if (api.practice) {
    bar();
    tour = tutorial({ host, api, approach, select, menu, btn, text });
    $('#vheading button').setAttribute('aria-label', 'Exit tutorial');
    $('#vheading button').onclick = api.returnHome;
    $('#vmodal').onclick = null;
  } else if (!d.tourAsked) {
    const invite = document.createElement('div');
    invite.id = 'vinvite';
    btn('Play tutorial', launchTutorial, '', invite);
    btn('×', dismiss, '', invite).setAttribute(
      'aria-label',
      'Dismiss tutorial',
    );
    host.append(invite);
    function dismiss() {
      invite.remove();
      d.tourAsked = true;
      api.save();
      host.removeEventListener('pointerdown', outside, true);
    }
    function outside(e) {
      if (!invite.contains(e.target)) dismiss();
    }
    host.addEventListener('pointerdown', outside, true);
  }
  return {
    tour,
    note,
    update,
    preview,
    interact,
    dispose() {
      closed = true;
      clearInterval(growth);
      clearTimeout(delay);
      clearTimeout(gameTimer);
    },
  };
}
