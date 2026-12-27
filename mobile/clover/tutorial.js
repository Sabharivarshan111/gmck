// Only the highlighted task and the exit are interactive in the practice town.
export function tutorial({ host, api, approach, select, menu, btn, text }) {
  const card = document.createElement('aside');
  card.id = 'coach';
  card.innerHTML =
    '<div><strong></strong><button>Exit</button></div><progress value="1" max="6"></progress><p role="status"></p>';
  const marker = document.createElement('button');
  marker.id = 'coachMark';
  host.append(card, marker);
  host.classList.add('learning');
  const end = () => api.returnHome();
  card.querySelector('button').onclick = end;
  const messages = {
    walk: [1, 'Tap the footprints to walk down the path.'],
    moving: [1, 'On the way… In your village, you can also drag to walk.'],
    build: [2, 'Tap Build, then choose the free Cabin kit.'],
    site: [3, 'Tap the highlighted + to preview your cabin on clear land.'],
    place: [4, 'Check the preview. Tap Place here to build.'],
    claim: [5, 'Tap the green project button to collect 15 practice coins.'],
    map: [6, 'Tap Map and choose Woodland to gather wood.'],
    gathering: [
      6,
      'Walking to the woodland… Trees give wood. Grey rocks give stone.',
    ],
  };
  let step;
  function show(name) {
    step = name;
    const [number, message] = messages[name];
    card.querySelector('strong').textContent = 'Practice · ' + number + ' of 6';
    card.querySelector('progress').value = number;
    card.querySelector('p').textContent = message;
    const target = {
      build: '#vbar button:nth-child(2)',
      place: '#vbar .ok',
      claim: '#vgoal',
      map: '#vbar button:first-child',
    }[name];
    host.querySelectorAll('#vbar button,#vgoal').forEach(b => {
      const active = !!target && b.matches(target);
      b.classList.toggle('spotlight', active);
      b.inert = !active;
    });
    marker.hidden = name !== 'walk' && name !== 'site';
    marker.setAttribute(
      'aria-label',
      name === 'walk' ? 'Walk to the footprints' : 'Preview cabin here',
    );
    marker.innerHTML =
      name === 'walk'
        ? '<svg viewBox="0 0 26 26" fill="currentColor"><ellipse cx="7" cy="10" rx="4" ry="6" transform="rotate(-15 7 10)"/><circle cx="9" cy="20" r="3"/><ellipse cx="19" cy="7" rx="4" ry="6" transform="rotate(15 19 7)"/><circle cx="17" cy="17" r="3"/></svg>'
        : '+';
  }
  function point(project) {
    if (marker.hidden) return;
    const [x, y] = project(step === 'walk' ? 0 : -3, 0.15, 4);
    marker.style.left = x + 'px';
    marker.style.top = y + 'px';
  }
  marker.onclick = () => {
    if (step === 'walk') {
      show('moving');
      approach(0, 4, () => show('build'));
    } else if (step === 'site') {
      select(-3, 4);
      show('place');
    }
  };
  function complete() {
    card.hidden = true;
    menu('Your first day is complete');
    text(
      'You built a cabin, claimed a reward and gathered wood. Your own village is unchanged.',
    );
    text(
      'Use the star button for the Care Trail. Tap the day to rest, or visit the clinic for MBBS chapters.',
    );
    btn('Return to my village', end, 'ok');
    btn('Practice again', api.tutorial);
  }
  for (const el of host.querySelectorAll('#vtop,#vstars,canvas'))
    el.inert = true;
  show('walk');
  return { show, point, complete };
}
