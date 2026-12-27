// One pointer owns a tap or stick. A second pointer cancels it until both lift.
export function controls({
  host,
  canvas,
  editing,
  tap,
  place,
  zoom,
  readZoom,
  cancel,
  save,
}) {
  const stick = { active: false, x: 0, y: 0 };
  const pad = document.createElement('div');
  pad.className = 'vpad';
  pad.innerHTML = '<i></i>';
  pad.hidden = true;
  host.append(pad);
  const pointers = new Map();
  let origin = null,
    pinch = null,
    drag = false;
  const distance = () => {
    let [a, b] = pointers.values();
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  };
  const signal = new AbortController(),
    opt = { signal: signal.signal };
  function release() {
    if (stick.active) save();
    stick.active = false;
    stick.x = 0;
    stick.y = 0;
    drag = false;
    pad.hidden = true;
  }
  function reset() {
    pointers.clear();
    pinch = null;
    origin = null;
    release();
  }
  canvas.addEventListener(
    'pointerdown',
    e => {
      if (e.button !== 0 || pointers.size >= 2) return;
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, e);
      if (pointers.size === 2) {
        cancel();
        release();
        pinch = { distance: Math.max(1, distance()), span: readZoom() };
        return;
      }
      origin = e;
    },
    opt,
  );
  canvas.addEventListener(
    'pointermove',
    e => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, e);
      if (pinch) {
        if (pointers.size === 2)
          zoom((pinch.span * pinch.distance) / Math.max(distance(), 1));
        return;
      }
      let x = e.clientX - origin.clientX,
        y = e.clientY - origin.clientY;
      const len = Math.hypot(x, y);
      if (!drag && len < 9) return;
      drag = true;
      if (editing()) {
        place(e);
        return;
      }
      if (!stick.active) {
        cancel();
        const rect = canvas.getBoundingClientRect();
        pad.style.left = origin.clientX - rect.left + 'px';
        pad.style.top = origin.clientY - rect.top + 'px';
        pad.hidden = false;
        stick.active = true;
      }
      const power = Math.min(1, Math.max(0, (len - 7) / 39));
      stick.x = (power * x) / Math.max(1, len);
      stick.y = (power * y) / Math.max(1, len);
      pad.firstChild.style.transform =
        'translate(' + stick.x * 32 + 'px,' + stick.y * 32 + 'px)';
    },
    opt,
  );
  canvas.addEventListener(
    'pointerup',
    e => {
      if (!pointers.delete(e.pointerId)) return;
      if (!pinch) {
        if (!drag) tap(e);
        else if (editing()) place(e);
      }
      if (!pointers.size) {
        if (pinch) save();
        reset();
      }
    },
    opt,
  );
  for (const ev of ['pointercancel', 'lostpointercapture'])
    canvas.addEventListener(
      ev,
      e => {
        if (pointers.has(e.pointerId)) reset();
      },
      opt,
    );
  // Keep keyboard and programmatic click support without replaying a finger release.
  canvas.addEventListener(
    'click',
    e => {
      if (!e.detail) tap(e);
    },
    opt,
  );
  window.addEventListener('blur', reset, opt);
  document.addEventListener('visibilitychange', reset, opt);
  host.addEventListener(
    'pointerdown',
    e => {
      if (e.target !== canvas) reset();
    },
    { ...opt, capture: true },
  );
  return Object.assign(stick, {
    dispose() {
      signal.abort();
      reset();
    },
  });
}
