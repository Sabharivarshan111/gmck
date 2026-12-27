import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { town } from './town.js';
export function village(host, data, api) {
  return garden(host, null, null, { data, api });
}
export function garden(host, tap, pet, villageMode) {
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-5, 5, 5.8, -5.8, 0.1, 80);
  cam.position.set(0, 18, 18);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setSize(680, 789, false);
  host.prepend(renderer.domElement);
  scene.background = new T.Color(0x9bdb70);
  const sky = new T.HemisphereLight(0xfff8ed, 0xffd6cd, 1.86);
  scene.add(sky);
  const sun = new T.DirectionalLight(0xfff4d7, 2.03);
  sun.position.set(-6, 9, 3);
  scene.add(sun);
  let seed = 129;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const groups = new Set(),
    meshes = new Map(),
    colors = new Map();
  const make = (parent, x, y, z) => {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const base = make(scene, 0, 0, 0);
  function shape(p, key, c, x, y, z, w, h, d, geo) {
    if (!meshes.has(key)) meshes.set(key, geo());
    if (!colors.has(c)) colors.set(c, new T.MeshLambertMaterial({ color: c }));
    let o = new T.Mesh(meshes.get(key), colors.get(c));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    p.add(o);
    return o;
  }
  const ball = (p, c, x, y, z, w, h = w, d = w) =>
    shape(
      p,
      villageMode && Math.max(w, h, d) <= 0.21 ? 'detail' : 's',
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      () =>
        villageMode && Math.max(w, h, d) <= 0.21
          ? new T.SphereGeometry(1, 7, 4)
          : new T.SphereGeometry(
              1,
              villageMode ? 10 : 16,
              villageMode ? 7 : 12,
            ),
    );
  const box = (p, c, x, y, z, w, h, d) =>
    shape(
      p,
      'b',
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      () => new RoundedBoxGeometry(1, 1, 1, villageMode ? 1 : 2, 0.115),
    );
  const grass = 0x96d460,
    leaf = 0x419a51,
    cream = 0xfff1cc,
    wood = 0xa7673d,
    pink = 0xff797b,
    teal = 0x229a91,
    ink = 0x41233a;
  function shade(p, x, z, r, d = r, y = 0.02, c = 0x75b756) {
    if (villageMode) {
      shape(p, 'disc', c, x, y + 0.012, z, r, 1, d, () =>
        new T.CircleGeometry(1, 14).rotateX(-Math.PI / 2),
      );
    } else ball(p, c, x, y, z, r, 0.018, d);
  }
  // Combine repeated geometry in each moving or static group into instanced draws.
  function batch(g) {
    g.updateWorldMatrix(true, true);
    let inv = g.matrixWorld.clone().invert(),
      batches = new Map();
    g.traverse(o => {
      if (!o.isMesh) return;
      let k = o.geometry;
      if (!batches.has(k)) batches.set(k, []);
      batches.get(k).push(o);
    });
    g.clear();
    for (let [geo, items] of batches) {
      let obj = new T.InstancedMesh(geo, colors.get(0xffffff), items.length);
      items.forEach((o, i) => {
        obj.setMatrixAt(i, inv.clone().multiply(o.matrixWorld));
        obj.setColorAt(i, o.material.color);
      });
      g.add(obj);
      groups.add(obj);
    }
  }
  colors.set(0xffffff, new T.MeshLambertMaterial());
  if (villageMode)
    return town({
      host,
      ...villageMode,
      scene,
      cam,
      renderer,
      sky,
      sun,
      base,
      random,
      make,
      ball,
      box,
      shade,
      flower,
      batch,
      buddy,
      tree,
      groups,
      meshes,
      colors,
      grass,
      leaf,
      cream,
      wood,
      pink,
      teal,
      ink,
    });
  box(base, grass, 0, -0.54, 0, 22, 1, 25);
  for (let i = 0; i < 230; i++) {
    const x = random() * 12 - 6,
      z = random() * 17 - 8;
    shade(
      base,
      x,
      z,
      random() * 0.21 + 0.035,
      0.07,
      0,
      i % 2 ? 0xa9df69 : 0x8ac955,
    );
  }
  for (let i = 0; i < 17; i++)
    shade(
      base,
      Math.sin(i * 0.4) * 0.7,
      i * 0.84 - 6,
      1.9,
      0.93,
      0.037,
      0xf3ce85,
    );
  for (let i = 0; i < 45; i++)
    shade(
      base,
      random() * 3 - 1.5,
      random() * 12 - 5,
      0.09,
      0.055,
      0.06,
      0xffdf9e,
    );
  function flower(g, x, z, c, y = 0.14) {
    for (let i = 0; i < 5; i++)
      ball(
        g,
        c,
        x + 0.112 * Math.sin(i * 1.257),
        y,
        z + 0.112 * Math.cos(i * 1.257),
        0.097,
        0.065,
        0.099,
      );
    ball(g, 0xffb624, x, y + 0.06, z, 0.085);
  }
  function tree(x, z, s, c, parent = base) {
    let p = make(parent, x, 0, z);
    p.scale.setScalar(s);
    shade(p, 0.18, 0.24, 1.6, 1.25);
    box(p, wood, 0, 0.94, 0, 0.62, 2, 0.62);
    for (let [a, b, r] of [
      [0, 2, 1.35],
      [-0.63, 1.82, 0.78],
      [0.67, 1.85, 0.88],
      [0, 2.95, 1.04],
    ]) {
      ball(p, c, a, b, 0, r, r * 0.9, r * 0.87);
      ball(
        p,
        c === leaf ? 0x65b948 : 0xffb9ad,
        a - 0.25,
        b + 0.42,
        0.28,
        r * 0.73,
        r * 0.69,
        r * 0.69,
      );
    }
    for (let j = 0; j < 6; j++) {
      let x = Math.sin(j * 5) * 0.91;
      ball(
        p,
        c === leaf ? 0xff9341 : 0xffeee5,
        x,
        2 + (j % 3) * 0.42,
        0.98 - Math.abs(x) * 0.33,
        0.169,
      );
    }
  }
  for (let i = -3; i <= 3; i++)
    tree(i * 2.5, -8.4, 0.95, i % 2 ? leaf : 0xf89096);
  for (let k of [-1, 1]) {
    tree(k * 4.44, -4.3, 1.04, k === 1 ? leaf : 0xf89096);
    tree(k * 5.23, 1.23, 0.83, leaf);
    tree(k * 5.25, 8.37, 0.88, 0xf89096);
    for (let i = 0; i < 5; i++) {
      box(base, cream, k * (1.98 + i * 0.7), 0.48, -1.92, 0.23, 0.9, 0.23);
      ball(base, cream, k * (1.98 + i * 0.7), 0.98, -1.92, 0.16);
    }
    box(base, cream, k * 3.55, 0.54, -1.99, 3.5, 0.26, 0.2);
    for (let i = 0; i < 18; i++) {
      let x = k * (random() * 1.92 + 2.45),
        z = random() * 1.4 - 1.86;
      ball(base, i % 2 ? 0x56b952 : 0x80c943, x, 0.25, z, 0.47, 0.39, 0.42);
      flower(base, x, z, i % 2 ? cream : 0xff8193, 0.62);
    }
    for (let i = 0; i < 21; i++)
      flower(
        base,
        k * (3.74 + random() * 1.2),
        random() * 6 + 1.65,
        [cream, pink, 0xffce3a][i % 3],
      );
  }
  // The dispensary, with curved terracotta tiles and a mint door.
  const home = make(base, 0, 0, -4.84);
  shade(home, 0, 0.36, 2.85, 2.2);
  box(home, cream, 0, 1.21, 0, 4.69, 2.4, 3.16);
  box(home, 0xba623c, 0, 0.2, 0, 4.8, 0.37, 3.2);
  box(home, wood, 1.48, 2.98, -0.51, 0.61, 1.78, 0.63);
  box(home, cream, 1.48, 3.91, -0.51, 0.76, 0.33, 0.78);
  for (let j of [-1, 1]) {
    for (let i = -8; i <= 8; i++) {
      let o = box(
        home,
        [0xeb5552, 0xfb6a56, 0xed5951][(i + 9) % 3],
        i * 0.322,
        2.96,
        j * 1.01,
        0.35,
        0.35,
        2.61,
      );
      o.rotation.x = j * 0.55;
    }
    box(home, wood, j * 1.54, 1.27, 1.59, 0.98, 1.18, 0.21);
    box(home, 0x74cad5, j * 1.54, 1.31, 1.71, 0.78, 0.88, 0.1);
    for (let k of [0, 1])
      box(
        home,
        cream,
        j * 1.54,
        1.31,
        1.79,
        k ? 0.87 : 0.09,
        k ? 0.09 : 1,
        0.065,
      );
    box(home, 0xba653d, j * 1.54, 0.76, 1.85, 1.15, 0.31, 0.41);
    for (let k = -2; k <= 2; k++)
      flower(home, j * 1.54 + k * 0.196, 1.94, k % 2 ? pink : cream, 0.96);
  }
  box(home, 0xff9166, 0, 3.68, 0, 5.5, 0.31, 0.32);
  box(home, teal, 0, 1, 1.68, 1.35, 2, 0.26);
  ball(home, 0xffcb43, 0.41, 0.92, 1.88, 0.107);
  for (let i = 0; i < 2; i++)
    box(home, cream, 0, 0.15 + i * 0.16, 2.4 - i * 0.32, 1.86, 0.22, 0.53);
  let sign = make(home, 0, 3.16, 1.54);
  sign.rotation.x = -0.78;
  ball(sign, cream, 0, 0, 0, 0.74, 0.74, 0.18);
  for (let i = 0; i < 2; i++)
    box(sign, 0xed4b50, 0, 0, 0.2, i ? 0.88 : 0.29, i ? 0.29 : 0.88, 0.14);
  // Six raised beds with an individual hit area.
  const beds = [];
  for (let i = 0; i < 6; i++) {
    let x = ((i % 3) - 1) * 2.43,
      z = 2.66 + Math.floor(i / 3) * 2.57;
    box(base, 0xb97c46, x, 0.11, z, 2.32, 0.42, 2.42);
    box(base, 0xf4bc72, x, 0.23, z, 2.28, 0.38, 2.38);
    box(base, 0x955237, x, 0.356, z, 2.07, 0.26, 2.14);
    for (let j = 0; j < 7; j++)
      ball(
        base,
        0xc17953,
        x + random() * 1.76 - 0.88,
        0.48,
        z + random() * 1.7 - 0.85,
        0.068,
        0.037,
        0.049,
      );
    beds.push({ x, z });
  }
  batch(base);
  function buddy(type, x, z, scale) {
    let root = make(scene, x, 0.1, z);
    root.scale.setScalar(scale);
    shade(root, 0, 0, 1, 0.68, 0.001, 0xcf9b60);
    let p = make(root, 0, 0, 0),
      h = make(p, 0, 1.45, 0);
    h.rotation.x = -0.52;
    let bunny = type === 0,
      c = bunny ? 0xffedd8 : type === 1 ? 0xffc644 : 0xcd854b;
    ball(p, c, 0, 0.74, 0, 0.77, 0.76, 0.64);
    ball(p, teal, 0, 0.81, 0, 0.78, 0.55, 0.68);
    for (let s of [-1, 1]) {
      ball(p, c, s * 0.42, 0.24, 0.33, 0.31, 0.23, 0.39);
      ball(p, c, s * 0.74, 0.84, 0.25, 0.236, 0.39, 0.23).rotation.z = s * 0.44;
      if (type !== 1) {
        ball(
          h,
          c,
          s * 0.57,
          0.85,
          0,
          0.32,
          bunny ? 0.79 : 0.32,
          0.26,
        ).rotation.z = -s * 0.26;
        ball(
          h,
          0xffac9f,
          s * 0.6,
          0.9,
          0.196,
          0.172,
          bunny ? 0.57 : 0.17,
          0.09,
        ).rotation.z = -s * 0.26;
      }
    }
    ball(h, c, 0, 0, 0, 1.05, 0.89, 0.83);
    for (let s of [-1, 1]) {
      ball(h, ink, s * 0.389, 0.036, 0.789, 0.091, 0.137, 0.062);
      ball(h, 0xffffff, s * 0.37, 0.088, 0.846, 0.029);
      ball(
        h,
        0xff928c,
        s * 0.638,
        -0.144,
        0.647,
        0.155,
        0.078,
        0.039,
      ).rotation.y = s * 0.6;
      if (type !== 1)
        ball(h, 0xfff9eb, s * 0.086, -0.128, 0.827, 0.133, 0.11, 0.063);
    }
    ball(
      h,
      type === 1 ? 0xff8535 : ink,
      0,
      -0.05,
      0.908,
      type === 1 ? 0.28 : 0.075,
      type === 1 ? 0.122 : 0.05,
      0.1,
    );
    if (bunny) {
      box(h, 0xffffff, 0, 0.745, 0.441, 0.88, 0.5, 0.356);
      for (let k of [0, 1])
        box(
          h,
          0xf34950,
          0,
          0.765,
          0.631,
          k ? 0.302 : 0.103,
          k ? 0.103 : 0.302,
          0.054,
        );
    } else
      for (let s of [-1, 1])
        ball(h, leaf, s * 0.149, 0.96, 0, 0.123, 0.263, 0.105).rotation.z =
          -s * 0.92;
    batch(p);
    return { root, p, x, z };
  }
  const pals = [
    buddy(0, -0.2, -0.02, 1.04),
    buddy(1, 2.14, 0.09, 0.64),
    buddy(2, -2.21, 0.04, 0.67),
  ];
  const crops = [];
  for (let i = 0; i < 3; i++) {
    let p = make(scene, 0, 0, 0);
    shade(p, 0.09, 0.11, 0.74, 0.64, 0.002, 0x733f2c);
    for (let k = 0; k < 8; k++) {
      let a = (k * Math.PI) / 4;
      let stem = make(p, 0, 0, 0);
      stem.rotation.y = a;
      ball(
        stem,
        i === 1 ? (k % 2 ? 0x34ac5d : 0x62cc53) : 0x48ae45,
        0,
        i === 1 ? 0.52 : 1.08,
        i === 1 ? 0.414 : 0.263,
        0.19,
        i === 1 ? 0.51 : 0.32,
        0.12,
      ).rotation.x = i === 1 ? 0.83 : 1.15;
    }
    if (i !== 1) {
      ball(p, i === 0 ? 0xff8326 : 0xe83a49, 0, 0.54, 0, 0.61, 0.62, 0.61);
      if (i === 2)
        for (let k = 0; k < 12; k++)
          ball(
            p,
            0xffe291,
            0.6 * Math.sin(k * 2.4),
            0.36 + (k % 3) * 0.18,
            0.6 * Math.cos(k * 2.4),
            0.042,
            0.071,
            0.043,
          );
      if (!i)
        for (let k = 0; k < 3; k++)
          box(
            p,
            0xd95312,
            k % 2 ? 0.19 : -0.12,
            0.37 + k * 0.17,
            0.59,
            0.31,
            0.049,
            0.04,
          );
    } else ball(p, 0x8ada43, 0, 0.55, 0, 0.34, 0.46, 0.34);
    batch(p);
    scene.remove(p);
    crops.push(p);
  }
  const sprouts = make(scene, 0, 0, 0);
  for (let s of [-1, 1])
    ball(sprouts, 0x95e238, s * 0.16, 0.28, 0, 0.14, 0.33, 0.14).rotation.z =
      -s * 0.71;
  batch(sprouts);
  scene.remove(sprouts);
  const clouds = [];
  for (let j = 0; j < 12; j++)
    clouds.push(
      ball(scene, j % 2 ? cream : 0xff95aa, 0, 0, 0, 0.084, 0.034, 0.061),
    );
  const sparks = Array.from({ length: 10 }, () =>
    ball(scene, 0xffe364, 0, 0, 0, 0.068),
  );
  const hearts = make(scene, 0, 0, 0);
  hearts.rotation.x = -Math.PI / 4;
  for (let k of [-1, 1])
    ball(hearts, 0xff4066, k * 0.103, 0, 0, 0.138, 0.238, 0.105).rotation.z =
      -k * 0.67;
  let petTime = -5,
    friend = 0;
  let burst = -2,
    bx = 0,
    bz = 0,
    bounce = -2,
    last = 0,
    frame,
    clock = 0;
  function animate(t) {
    frame = requestAnimationFrame(animate);
    if (t - last < 32) return;
    clock += Math.min(60, t - last) * 0.001;
    last = t;
    pals.forEach(({ p }, j) => {
      p.position.y =
        0.037 * Math.sin(clock * 3 + j) +
        0.45 * Math.sin(Math.PI * Math.min(1, (clock - bounce) * 2));
      p.rotation.y =
        0.12 * Math.sin(clock * 1.8 + j) - 0.16 * j * (j === 2 ? -1 : 1);
      p.rotation.z = 0.042 * Math.sin(clock * 2 + j);
    });
    let f = (clock - petTime) * 0.9;
    hearts.visible = f < 1;
    if (f < 1) {
      let pal = pals[friend];
      pal.p.position.y += 0.27 * Math.abs(Math.sin(f * 6.28)) * (1 - f);
      hearts.position.set(pal.x, 2.35 * pal.root.scale.y + f * 1.5, -0.7);
      hearts.scale.setScalar(1.1 * (1 - f * f));
    }
    clouds.forEach((o, i) => {
      o.position.set(
        ((i * 2.89 + clock * 0.34) % 13) - 6.5,
        2.6 + Math.cos(i + clock),
        ((i * 5.9 + clock * 0.5) % 17) - 6,
      );
      o.rotation.y = clock + i;
    });
    sparks.forEach((o, i) => {
      let f = (clock - burst) * 1.6;
      o.visible = f < 1;
      if (o.visible) {
        o.position.set(
          bx + Math.sin(i * 2.4) * f,
          1 + f * 2,
          bz + Math.cos(i * 2.4) * f,
        );
        o.scale.setScalar(0.12 * (1 - f));
      }
    });
    renderer.render(scene, cam);
  }
  function redraw(plots, orders, dusk) {
    sky.color.set(dusk ? 0xffcabf : 0xfff8ed);
    sky.groundColor.set(dusk ? 0x9b73c9 : 0xffd6cd);
    sun.color.set(dusk ? 0xffc081 : 0xfff4d7);
    sun.position.set(dusk ? 7 : -6, dusk ? 4 : 9, 3);
    pals[2].button.hidden = orders < 2;
    pals[2].root.visible = orders >= 2;
    beds.forEach((b, i) => {
      const value = plots[i];
      if (b.value === value) return;
      if (b.obj) {
        scene.remove(b.obj);
        b.obj.traverse(x => {
          if (x.isInstancedMesh) x.dispose();
        });
      }
      b.value = value;
      b.obj = null;
      if (value === null) return;
      let obj = (value < 0 ? sprouts : crops[value]).clone();
      scene.add(obj);
      b.obj = obj;
      obj.position.set(b.x, 0.51, b.z);
    });
  }
  function pos(x, y, z) {
    let v = new T.Vector3(x, y, z).project(cam);
    return 'left:' + (v.x + 1) * 50 + '%;top:' + (1 - v.y) * 50 + '%';
  }
  pals.forEach((pal, i) => {
    const btn = document.createElement('button');
    btn.className = 'pet';
    btn.setAttribute('aria-label', 'Pet ' + ['Pip', 'Sunny', 'Maple'][i]);
    btn.style.cssText = pos(pal.x, 1.35, pal.z);
    btn.onclick = () => {
      friend = i;
      petTime = clock;
      pet(i);
    };
    host.append(btn);
    pal.button = btn;
  });
  beds.forEach((b, i) => {
    let el = document.createElement('button');
    el.className = 'bed';
    el.style.cssText = pos(b.x, 0.6, b.z);
    el.onclick = () => {
      if (tap(i)) {
        bx = b.x;
        bz = b.z;
        burst = clock;
        bounce = clock;
      }
    };
    host.append(el);
  });
  animate(0);
  return {
    redraw,
    dispose() {
      cancelAnimationFrame(frame);
      scene.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
      });
      groups.forEach(o => o.dispose());
      meshes.forEach(o => o.dispose());
      colors.forEach(o => o.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export { fresh } from './villageUI.js';
