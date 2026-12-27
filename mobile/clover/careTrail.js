// Short visual practice stops. Only first clears award currency.
export const trailNames = ['Pulse studio', 'Market baskets', 'Blood flow'];
const places = ['Clinic', 'Market', 'Pip'];
const crops = [
  ['Carrot', 'Spinach', 'Strawberry', 'Brown rice', 'Egg', 'Orange'],
  ['#f78225', '#579b3c', '#ef5356', '#cf8d51', '#f9f4df', '#ffb32d'],
];
const questions = [
  [
    'Pick the orange root that supplies beta-carotene.',
    0,
    'The body can convert beta-carotene into vitamin A, which supports vision.',
  ],
  [
    'Choose the leafy green rich in folate.',
    1,
    'Folate is needed for DNA synthesis.',
  ],
  [
    'Which citrus fruit helps the body absorb iron from lentils?',
    5,
    'Vitamin C improves absorption of non-haem iron.',
  ],
];
const paths = [
  [
    'Right atrium',
    [
      'Tricuspid valve',
      'Right ventricle',
      'Pulmonary valve',
      'Pulmonary trunk',
    ],
    'Blood leaves the right ventricle through the pulmonary valve on its way to the lungs.',
  ],
  [
    'Lungs',
    ['Pulmonary veins', 'Left atrium', 'Mitral valve', 'Left ventricle'],
    'Pulmonary veins return oxygenated blood to the left atrium. It then crosses the mitral valve.',
  ],
  [
    'Left ventricle',
    ['Aortic valve', 'Aorta', 'Systemic arteries', 'Tissue capillaries'],
    'The left ventricle ejects blood through the aortic valve into the systemic circulation.',
  ],
];
function crop(i) {
  const c = crops[1][i];
  const fruit = [
    '<path d="M14 21Q29 7 45 21L30 54Q27 59 25 53Z"/><path fill="#fff" opacity=".55" d="M17 26h14v3H18zm10 10h9v3h-9z"/>',
    '<ellipse cx="30" cy="29" rx="14" ry="22"/><ellipse cx="18" cy="32" rx="10" ry="20" transform="rotate(-30 18 32)"/><ellipse cx="42" cy="32" rx="10" ry="20" transform="rotate(30 42 32)"/><path stroke="#caed68" stroke-width="3" d="M30 55V18M30 46 15 29m15 16 16-15"/>',
    '<path d="M9 25C9 5 51 5 51 25Q46 45 30 54Q14 45 9 25"/><path stroke="#ffd567" stroke-width="4" stroke-linecap="round" d="M20 27v1m10 9v1m9-12v1"/>',
    '<ellipse cx="30" cy="30" rx="25" ry="12"/><path fill="#237c6b" d="M4 30h52Q51 54 30 54T4 30"/><path stroke="#ffe3bb" stroke-width="3" stroke-linecap="round" d="M18 26l3-1m4-2 4 1m6 1 3-2m4 4 2-1"/>',
    '<ellipse cx="30" cy="31" rx="19" ry="23" stroke="#cda666" stroke-width="2"/><circle cx="30" cy="34" r="11" fill="#ffbd32"/>',
    '<circle cx="30" cy="33" r="21"/><ellipse fill="#ffe098" cx="20" cy="25" rx="4" ry="6"/>',
  ];
  return (
    '<svg aria-hidden="true" viewBox="0 0 60 60"><g fill="' +
    c +
    '">' +
    fruit[i] +
    '</g>' +
    ([0, 2, 5].includes(i)
      ? '<path fill="#449a53" d="M30 17Q9 15 12 4Q27 2 30 14Q35 0 49 4Q47 18 30 17"/>'
      : '') +
    '</svg>'
  );
}
function strip(beats, seconds) {
  const span = 300 / beats;
  let path = 'M0 49';
  for (let k = 0; k < beats; k++) {
    let x = span * (k + 0.5);
    path += ' H' + (x - 8) + ' l3 2 2 6 3 -38 4 45 3 -15';
  }
  let grid = '';
  for (let x = 0; x <= 300; x += 10) grid += 'M' + x + ' 0v80';
  for (let y = 0; y <= 80; y += 10) grid += 'M0 ' + y + 'h300';
  return (
    '<div class="trace"><strong>Practice strip · ' +
    seconds +
    ' seconds</strong><svg role="img" aria-label="' +
    beats +
    ' tall peaks in ' +
    seconds +
    ' seconds" viewBox="-2 0 304 81"><path d="' +
    grid +
    '" stroke="#336b61"/><path d="' +
    path +
    ' H300" stroke="#83ffd6" stroke-width="2.2" stroke-linejoin="round" fill="none"/></svg></div>'
  );
}
function mix(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function careTrail({
  data: d,
  menu,
  btn,
  text,
  body,
  update,
  populate,
  api,
}) {
  const progress = (d.trail ??= { stars: [0, 0, 0], score: 0 });
  const total = () => progress.stars.reduce((a, b) => a + b, 0);
  function index() {
    menu(
      'Care Trail',
      'Earn three stars at each stop. Every completed stop adds a flower pinwheel to the village square.',
    );
    text('★ ' + total() + ' / 9   ·   ' + progress.score + ' pts');
    trailNames.forEach((name, i) => {
      const n = progress.stars[i];
      btn(
        name +
          '<small>' +
          places[i] +
          '　' +
          '★'.repeat(n) +
          '☆'.repeat(3 - n) +
          (n === 3 ? '　Replay' : '') +
          '</small>',
        () => start(i),
      );
    });
  }
  function start(i, r = progress.stars[i] % 3) {
    menu(trailNames[i]);
    let locked = false;
    const meta = text(
      places[i] +
        '   ·   ' +
        (r + 1) +
        ' of 3   ·   ' +
        progress.score +
        ' pts',
    );
    meta.className = 'trailMeta';
    function check(ok, answer, why) {
      if (locked) return;
      locked = true;
      for (let b of body.querySelectorAll('button')) b.disabled = true;
      let first = progress.stars[i] === r;
      if (first) {
        progress.score += ok ? 30 : -10;
        if (ok) {
          progress.stars[i]++;
          d.coins += 5;
          if (r === 2) populate();
        }
      }
      update();
      api.tone(ok ? 810 : 200);
      meta.textContent =
        places[i] +
        '   ·   ' +
        (r + 1) +
        ' of 3   ·   ' +
        progress.score +
        ' pts';
      const result = text(
        (ok
          ? first
            ? '★ +30 pts · 5 coins'
            : 'Correct'
          : (first ? '−10 pts · ' : '') + 'Correct answer') +
          ' — ' +
          answer +
          '. ' +
          why,
      );
      result.className = 'trailResult ' + (ok ? 'success' : '');
      result.setAttribute('role', 'status');
      btn(
        ok ? (r === 2 ? 'View Care Trail' : 'Next activity') : 'Try again',
        () => (ok ? (r === 2 ? index() : start(i, r + 1)) : start(i, r)),
        'ok',
      );
      body.scrollTop = body.scrollHeight;
    }
    if (i === 0) {
      const seconds = [6, 10, 5][r],
        beats = [7, 12, 8][r] + Math.floor(Math.random() * 3),
        factor = 60 / seconds,
        bpm = beats * factor;
      body.insertAdjacentHTML('beforeend', strip(beats, seconds));
      text('Count the tall peaks. What is the estimated rate per minute?');
      for (let v of mix([bpm, bpm - factor, bpm + factor]))
        btn(v + ' bpm', () =>
          check(
            v === bpm,
            bpm + ' bpm',
            beats +
              ' beats × (60 ÷ ' +
              seconds +
              ') = ' +
              bpm +
              ' beats per minute.',
          ),
        );
    } else if (i === 1) {
      const [q, right, why] = questions[r];
      text(q);
      let group = document.createElement('div');
      group.className = 'trailCrops';
      body.append(group);
      for (let k of mix(
        [
          [0, 1, 3],
          [2, 1, 4],
          [5, 4, 3],
        ][r],
      ))
        btn(
          crop(k) + crops[0][k],
          () => check(k === right, crops[0][right], why),
          '',
          group,
        );
    } else {
      const [from, steps, why] = paths[r];
      text('Trace the blood’s route. Tap the next four stops in order.');
      const line = text(from + ' → ?');
      line.className = 'trailRoute';
      let next = 0;
      for (let name of mix(steps)) {
        let button = btn(name, () => {
          if (name !== steps[next])
            return check(false, from + ' → ' + steps.join(' → '), why);
          button.disabled = true;
          button.textContent = '✓ ' + name;
          next++;
          line.textContent =
            [from, ...steps.slice(0, next)].join(' → ') +
            (next < 4 ? ' → ?' : '');
          if (next === 4) check(true, 'Route complete', why);
          else api.tone(410 + 70 * next);
        });
      }
    }
  }
  return { index, start, total };
}
