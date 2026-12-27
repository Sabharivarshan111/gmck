import { controls } from './touch.js';
import * as T from 'three';
import { installUI } from './villageUI.js';
export function town(ctx) {
  const {
    host,
    data: d,
    api,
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
  } = ctx;
  const canvas = renderer.domElement;
  const gold = 0xffb629,
    ocean = 0x48c9c8,
    rose = 0xf15c55,
    brown = 0x814633,
    blue = 0x338abe;
  const key = (x, z) => x + ',' + z;
  const roofs = [],
    actors = [],
    fixed = [],
    dots = [],
    occupied = new Map();
  let room = false,
    dirty = true,
    mode = null,
    frame,
    clock = 0,
    last = 0,
    route = [],
    arrival = null,
    live = true,
    quality = 1.4;
  const p = make(scene, d.x, 0, d.z);
  const player = make(p, 0, 0, 0);
  function hero() {
    player.traverse(o => {
      if (o.isInstancedMesh) {
        groups.delete(o);
        o.dispose();
      }
    });
    player.clear();
    const fur = [0xffb55f, 0xfff6e4, 0x9a715e, 0x9da0bf][d.coat],
      hat = [teal, rose, blue, 0x835ab8][d.color];
    const h = make(player, 0, 1.12, 0);
    h.rotation.x = -0.38;
    ball(h, fur, 0, 0, 0, 0.64, 0.54, 0.54);
    ball(h, cream, 0, -0.16, 0.26, 0.55, 0.34, 0.32);
    for (let k of [-1, 1]) {
      ball(h, fur, k * 0.41, 0.37, 0, 0.19, 0.36, 0.19).rotation.z = k * 0.33;
      ball(h, 0xff9079, k * 0.42, 0.42, 0.13, 0.111, 0.19, 0.069).rotation.z =
        k * 0.33;
      ball(h, ink, k * 0.24, -0.025, 0.51, 0.056, 0.088, 0.045);
      ball(h, 0xffffff, k * 0.23, 0.01, 0.55, 0.019);
      ball(h, 0xff847a, k * 0.38, -0.13, 0.454, 0.076, 0.042, 0.038);
      ball(player, fur, k * 0.39, 0.54, 0, 0.115, 0.233, 0.15);
    }
    ball(h, ink, 0, -0.118, 0.58, 0.051, 0.039, 0.04);
    ball(h, hat, 0, 0.452, 0.065, 0.39, 0.17, 0.38);
    ball(h, hat, 0, 0.414, 0.322, 0.42, 0.056, 0.23);
    ball(h, gold, 0, 0.626, 0, 0.071);
    ball(player, hat, 0, 0.51, 0, 0.407, 0.44, 0.33);
    ball(player, cream, 0, 0.53, 0.26, 0.24, 0.27, 0.09);
    box(player, 0xdb7342, 0, 0.52, -0.33, 0.61, 0.64, 0.32);
    box(player, 0xffc465, 0, 0.65, -0.51, 0.53, 0.21, 0.08);
    for (let i of [-1, 1])
      ball(player, brown, i * 0.198, 0.15, 0, 0.17, 0.15, 0.24);
    batch(player);
  }
  hero();
  const shadow = make(p, 0, 0, 0);
  shade(shadow, 0, 0, 0.58, 0.41, 0.105, 0x867a4a);
  const world = make(scene, 0, 0, 0),
    interior = make(scene, 0, 0, 0);
  const grounds = make(world, 0, 0, 0),
    furniture = make(scene, 0, 0, 0);
  const way = make(scene, 0, 0, 0);
  ball(way, 0xfffbd5, 0, 0.115, 0, 0.27, 0.02, 0.27);
  const land = (x, z) =>
    Math.abs(x) <= 16 &&
    z >= -19 &&
    z <= 12 &&
    (!(z === -9 || z === -10) || (d.bridge && Math.abs(x) <= 1));
  const size = () => (d.villa ? 5 : 4);
  const allowed = (x, z) =>
    room ? Math.abs(x) <= size() && Math.abs(z) <= 4 : land(x, z);
  const onPath = (x, z) => Math.abs(x) < 1 || z === 0 || z === 6;
  function rocks(g) {
    for (let i = 0; i < 4; i++)
      ball(
        g,
        [0x9997a0, 0xb1aeb3, 0xc6b8ae, 0x87868e][i],
        (i % 2) * 0.53 - 0.22,
        0.21,
        Math.floor(i / 2) * 0.46 - 0.2,
        0.44,
        i === 1 ? 0.68 : 0.39,
        0.45,
      );
  }
  function cottage(g, t, color) {
    let shop = t === 'Market',
      clinic = t === 'Clinic',
      museum = t === 'Gallery';
    shade(g, 0.12, 0.1, 2, 1.72, 0.048);
    box(g, shop ? 0xeb9c4c : cream, 0, 1.03, 0, 3.18, 2.09, 2.32);
    box(g, brown, 0, 0.195, 0, 3.26, 0.36, 2.4);
    box(g, wood, 0.94, 2.78, -0.55, 0.47, 1.52, 0.45);
    box(g, cream, 0.94, 3.53, -0.55, 0.59, 0.19, 0.59);
    for (let s of [-1, 1]) {
      for (let k = -6; k <= 6; k++) {
        const tile = shop && k % 2 ? cream : color;
        box(g, tile, k * 0.298, 2.55, s * 0.75, 0.32, 0.29, 1.97).rotation.x =
          s * 0.597;
        if (s === 1) ball(g, tile, k * 0.298, 2.02, 1.55, 0.156, 0.168, 0.149);
      }
      box(g, wood, s * 1.05, 1.13, 1.186, 0.72, 0.89, 0.132);
      box(g, 0x74d5dc, s * 1.05, 1.13, 1.26, 0.574, 0.74, 0.045);
      for (let k of [0, 1])
        box(
          g,
          cream,
          s * 1.05,
          1.13,
          1.3,
          k ? 0.62 : 0.054,
          k ? 0.055 : 0.77,
          0.045,
        );
      box(g, wood, s * 1.03, 0.723, 1.37, 0.9, 0.2, 0.25);
      for (let k = -1; k < 2; k++)
        flower(g, s * 1.03 + k * 0.29, 1.46, k ? pink : gold, 0.89);
    }
    box(g, color, 0, 3.13, 0, 3.96, 0.29, 0.31);
    box(g, clinic ? teal : brown, 0, 0.83, 1.23, 0.92, 1.69, 0.18);
    ball(g, gold, 0.28, 0.76, 1.348, 0.079);
    box(g, 0xe6b97e, 0, 0.103, 1.51, 1.29, 0.2, 0.59);
    const sign = make(g, 0, 2.67, 1.22);
    sign.rotation.x = -0.69;
    ball(sign, cream, 0, 0, 0, 0.56, 0.56, 0.11);
    if (clinic)
      for (let i of [0, 1])
        box(sign, rose, 0, 0, 0.11, i ? 0.66 : 0.208, i ? 0.208 : 0.66, 0.109);
    else if (shop) {
      ball(sign, rose, 0, -0.05, 0.15, 0.263, 0.252, 0.11);
      ball(sign, leaf, 0.116, 0.219, 0.149, 0.083, 0.159, 0.07).rotation.z =
        -0.98;
    } else if (museum) flower(sign, 0, 0.1, teal, 0);
    else box(sign, color, 0, 0, 0.14, 0.44, 0.44, 0.088).rotation.z = 0.785;
  }
  function model(g, t) {
    if (t === 'Pine' || t === 'Peach')
      tree(0, 0, 0.74, t === 'Pine' ? leaf : 0xf0968c, g);
    else if (t === 'Ore') rocks(g);
    else if (t === 'Shell' || t === 'Fossil') {
      shade(g, 0, 0, 0.48, 0.27, 0.05, 0xd39c62);
      for (let i = -2; i <= 2; i++)
        ball(
          g,
          t === 'Shell' ? 0xfff3d8 : brown,
          i * 0.126,
          0.14,
          0,
          0.103,
          0.106,
          0.31,
        ).rotation.y = i * 0.36;
    } else if (t === 'Butterfly') {
      flower(g, 0, 0, pink);
      for (let s of [-1, 1])
        ball(g, 0x9c55e4, s * 0.18, 0.65, 0, 0.22, 0.27, 0.097).rotation.z =
          -s * 0.61;
      ball(g, ink, 0, 0.58, 0, 0.063, 0.18, 0.062);
    } else if (t === 'Fish') {
      shade(g, 0, 0, 0.62, 0.53, 0.05, 0x8eece0);
      ball(g, 0x288695, 0, 0.1, 0, 0.32, 0.066, 0.48);
      for (let s of [-1, 1])
        ball(
          g,
          0x288695,
          s * 0.12,
          0.096,
          0.43,
          0.115,
          0.056,
          0.24,
        ).rotation.y = s * 0.5;
    } else if (
      ['Clinic', 'Market', 'Cabin', 'Gallery', 'Cafe', 'Lodge'].includes(t)
    )
      cottage(
        g,
        t,
        {
          Clinic: rose,
          Market: teal,
          Gallery: blue,
          Cafe: 0xe77ca1,
          Lodge: 0x9575cf,
          Cabin: [0xff8736, teal, blue, 0xb95a96][d.roof],
        }[t],
      );
    else if (t === 'Lantern') {
      box(g, brown, 0, 0.9, 0, 0.12, 1.8, 0.12);
      box(g, 0xffdf6b, 0, 1.64, 0, 0.45, 0.62, 0.45);
      box(g, teal, 0, 2, 0, 0.58, 0.14, 0.58);
      ball(g, gold, 0, 2.13, 0, 0.11);
    } else if (t === 'Fence' || t === 'Bench') {
      for (let j of [-1, 1])
        box(g, brown, j * 0.38, 0.45, -0.22, 0.135, 0.91, 0.143);
      box(g, wood, 0, 0.69, -0.22, 1, 0.21, 0.15);
      if (t === 'Bench') box(g, 0xffb956, 0, 0.36, 0, 1, 0.19, 0.59);
    } else if (t === 'Path' || t === 'Rug') {
      box(g, t === 'Path' ? 0xf2ca83 : 0xdd7275, 0, 0.051, 0, 1, 0.077, 1);
      if (t === 'Rug') box(g, cream, 0, 0.097, 0, 0.6, 0.04, 0.62);
    } else if (t === 'Bed') {
      box(g, wood, 0, 0.22, 0, 0.96, 0.4, 1);
      box(g, cream, 0, 0.49, -0.29, 0.9, 0.22, 0.35);
      box(g, teal, 0, 0.45, 0.19, 1, 0.22, 0.67);
    } else if (t === 'Table') {
      box(g, brown, 0, 0.36, 0, 0.28, 0.72, 0.28);
      box(g, wood, 0, 0.723, 0, 1, 0.183, 1);
      ball(g, rose, 0, 0.93, 0, 0.15);
    } else if (t === 'Pond' || t === 'Fountain') {
      for (let i = 0; i < 10; i++)
        ball(
          g,
          0x9d9ba0,
          Math.cos(i * 0.628) * 0.435,
          0.16,
          Math.sin(i * 0.628) * 0.435,
          0.158,
        );
      ball(g, ocean, 0, 0.212, 0, 0.46, 0.068, 0.46);
      if (t === 'Fountain') {
        box(g, cream, 0, 0.51, 0, 0.22, 0.9, 0.22);
        ball(g, ocean, 0, 0.98, 0, 0.34, 0.12, 0.34);
        ball(g, gold, 0, 1.19, 0, 0.145);
      }
    } else if (t === 'Bookshelf') {
      box(g, wood, 0, 0.7, 0, 0.99, 1.4, 0.48);
      for (let i = 0; i < 10; i++)
        box(
          g,
          [rose, teal, gold, cream][i % 4],
          (i % 5) * 0.166 - 0.332,
          0.45 + Math.floor(i / 5) * 0.57,
          0.224,
          0.148,
          0.45,
          0.103,
        );
    } else if (t === 'Patch') {
      box(g, 0xb27544, 0, 0.071, 0, 0.96, 0.171, 0.96);
      box(g, 0x73442f, 0, 0.15, 0, 0.82, 0.056, 0.82);
      for (let j of [-1, 1])
        ball(g, leaf, j * 0.09, 0.325, 0, 0.135, 0.2, 0.098).rotation.z =
          -j * 0.66;
    } else {
      box(g, 0xdf7943, 0, 0.23, 0, 0.66, 0.44, 0.65);
      for (let j of [-1, 0, 1]) flower(g, j * 0.21, 0, j ? pink : cream, 0.51);
    }
  }
  function add(t, x, z, actor = false) {
    let a = { t, x, z, r: ['Market', 'Clinic'].includes(t) ? 1 : 0 };
    if (actor) {
      let pal = buddy(
        ['Pip', 'Sunny', 'Maple'].indexOf(t),
        x,
        z,
        t === 'Pip' ? 0.71 : 0.62,
      );
      world.add(pal.root);
      actors.push({ ...pal, ...a });
      return;
    }
    const g = make(grounds, x, 0, z);
    model(g, t);
    fixed.push(a);
  }
  const ground = (x, z, w, h, c, y) => box(grounds, c, x, y - 0.5, z, w, 1, h);
  scene.background = new T.Color(ocean);
  ground(0, -15, 37, 9, grass, -0.033);
  ground(0, 1, 37, 19, grass, -0.032);
  ground(0, 11.2, 37, 3.8, 0xf8d696, -0.06);
  box(grounds, ocean, 0, -0.59, 0, 75, 1, 91);
  for (let i = 0; i < 270; i++) {
    let x = random() * 45 - 23,
      z = random() * 51 - 26;
    if (Math.abs(x) > 18 || z > 13 || z < -20 || Math.abs(z + 9.5) < 1)
      shade(grounds, x, z, 0.12 + random() * 0.8, 0.063, -0.083, 0x8de5d9);
  }
  for (let j = -19; j <= 12; j++)
    for (let i = -16; i <= 16; i++) {
      if (j === -9 || j === -10) continue;
      if (j === -8 || j === -11) {
        shade(grounds, i, j, 0.45, 0.26, 0.04, 0x80bf60);
        continue;
      }
      if (onPath(i, j) && j <= 9) {
        shade(grounds, i, j, 0.97, 0.94, 0.025, 0xf4cb85);
        shade(grounds, i + 0.57, j + 0.39, 0.124, 0.06, 0.051, 0xffe0a1);
      } else if (j < 10) {
        if (random() < 0.5)
          shade(
            grounds,
            i,
            j,
            0.081 + random() * 0.21,
            0.107,
            0,
            random() < 0.5 ? 0x8dc44e : 0xbbe765,
          );
        if (random() < 0.069)
          flower(grounds, i, j, random() < 0.5 ? cream : gold);
      }
    }
  add('Clinic', -3, -3);
  add('Market', 3, -3);
  add('Pip', -2, 0, true);
  add('Sunny', 3, 1, true);
  add('Maple', -5, 6, true);
  for (let x of [-15, -11, -7, -3, 3, 7, 11, 15]) {
    for (let z of [-18, -12, -7, 3, 8]) {
      if ((Math.abs(x) < 5 && z === 3) || (x === 7 && z === 8)) continue;
      add(random() < 0.52 ? 'Pine' : 'Peach', x, z);
    }
  }
  for (let x of [-6, 6]) add('Peach', x, -2);
  for (let [x, z] of [
    [-5, 2],
    [4, 4],
    [-10, 5],
    [9, -4],
    [13, 2],
    [-3, -6],
    [6, -16],
    [-6, -14],
    [-13, -4],
  ])
    add('Ore', x, z);
  for (let x of [-14, -9, -4, 1, 5, 10, 14]) {
    add('Fish', x, 13);
    add('Fish', x === 1 ? 3 : x, -9);
    add('Shell', x - 1, 11);
    add('Butterfly', x + 1, x % 2 ? 2 : -5);
    add('Fossil', x, -15);
  }
  for (let x of [-5, 5]) {
    for (let z of [-3, 0, 3, 6])
      for (let k = 0; k < 5; k++)
        flower(
          grounds,
          x + random() - 0.5,
          z + random() - 0.5,
          k % 2 ? cream : pink,
        );
  }
  for (let x of [-4, 4]) {
    model(make(grounds, x, 0, 0), 'Lantern');
    for (let i = 0; i < 4; i++)
      model(make(grounds, x + Math.sign(x) * (1 + i), 0, 0), 'Fence');
  }
  for (let i = 0; i < 8; i++)
    model(
      make(grounds, Math.sign(i - 3.5) * (1.5 + (i % 4)), 0, 6.8),
      'Flowers',
    );
  batch(grounds);
  const paint = [];
  for (const mesh of grounds.children) {
    const color = new T.Color();
    for (let i = 0; i < mesh.count; i++) {
      mesh.getColorAt(i, color);
      if (
        [
          grass,
          0x8dc44e,
          0xbbe765,
          leaf,
          0x65b948,
          0xf0968c,
          0xffb9ad,
        ].includes(color.getHex())
      )
        paint.push([mesh, i, color.clone()]);
    }
  }
  // Keep the source buffers untouched when compacting the visible portion of the island.
  const scenery = grounds.children.map(mesh => {
    mesh.frustumCulled = false;
    const transforms = mesh.instanceMatrix.array.slice(),
      tints = mesh.instanceColor.array.slice();
    return { mesh, transforms, tints };
  });
  let viewKey = '';
  function cullTerrain(x, z) {
    const cx = Math.round(x / 3) * 3,
      cz = Math.round(z / 3) * 3;
    const stamp = [cx, cz, cam.right, cam.top, season].join(',');
    if (stamp === viewKey || room) return;
    viewKey = stamp;
    // Margin allows for the moving camera, tall roofs, and elevated foliage.
    const limitX = cam.right + 2.5,
      limitZ = cam.top * 1.54 + 2.5;
    for (const { mesh, transforms, tints } of scenery) {
      let count = 0;
      const pos = mesh.instanceMatrix,
        color = mesh.instanceColor;
      for (let i = 0, j = 0; i < transforms.length; i += 16, j += 3) {
        const radius = Math.hypot(
          transforms[i],
          transforms[i + 1],
          transforms[i + 2],
          transforms[i + 4],
          transforms[i + 5],
          transforms[i + 6],
          transforms[i + 8],
          transforms[i + 9],
          transforms[i + 10],
        );
        if (
          Math.abs(transforms[i + 12] - cx) > limitX + radius ||
          Math.abs(transforms[i + 14] - cz - (transforms[i + 13] * 22) / 19) >
            limitZ + radius * 1.55
        )
          continue;
        for (let k = 0; k < 16; k++)
          pos.array[count * 16 + k] = transforms[i + k];
        for (let k = 0; k < 3; k++) color.array[count * 3 + k] = tints[j + k];
        count++;
      }
      mesh.count = count;
      pos.needsUpdate = true;
      color.needsUpdate = true;
    }
  }
  let season = -1;
  function seasons() {
    let n = Math.floor((d.day - 1) / 4) % 4;
    if (season === n) return;
    season = n;
    for (const { mesh, tints } of scenery) mesh.instanceColor.array.set(tints);
    for (let [mesh, i, c] of paint) {
      const ground = [grass, 0x8dc44e, 0xbbe765].includes(c.getHex());
      const shades = ground
        ? [0x93e071, 0x7dc351, 0xedbe65, 0xf1f7ff]
        : [0xf893ae, 0x33934a, 0xe96d26, 0xcceded];
      mesh.setColorAt(
        i,
        n === 0
          ? c
          : c.clone().lerp(new T.Color(shades[n]), n === 1 ? 0.42 : 0.84),
      );
    }
    for (const { mesh, tints } of scenery) tints.set(mesh.instanceColor.array);
  }
  const pins = [teal, rose, gold].map((color, j) => {
    const root = make(world, 1.38 + j * 1.12, 0, 5.99);
    box(root, wood, 0, 0.89, 0, 0.094, 1.8, 0.094);
    const rotor = make(root, 1e-3, 1.76, 0.12);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ball(
        rotor,
        i % 2 ? cream : color,
        0.31 * Math.cos(a),
        0.31 * Math.sin(a),
        0,
        0.267,
        0.143,
        0.079,
      ).rotation.z = a + 0.28;
    }
    ball(rotor, 0xffcc32, 0, 0, 0.093, 0.147);
    batch(rotor);
    return { root, rotor };
  });
  const festival = make(world, 0, 0, 0);
  for (let j = -5; j <= 5; j++) {
    let y = 2.58 + 0.027 * j * j;
    box(festival, brown, j, y, 6, 1.09, 0.048, 0.043).rotation.z = j * 0.052;
    ball(festival, j % 2 ? gold : rose, j, y - 0.23, 6, 0.196, 0.28, 0.196);
  }
  batch(festival);
  const bridge = make(world, 0, 0, -9.5);
  for (let i = -4; i <= 4; i++)
    box(bridge, wood, 0, 0.023, i * 0.325, 3, 0.14, 0.315);
  for (let s of [-1, 1])
    for (let k of [-1, 1])
      box(bridge, brown, s * 1.54, 0.39, k * 1.28, 0.18, 0.94, 0.18);
  batch(bridge);
  const weather = make(scene, 0, 0, 0);
  for (let i = 0; i < 26; i++)
    dots.push(ball(weather, cream, 0, 0, 0, 0.063, 0.042, 0.048));
  batch(weather);
  const flakes = weather.children[0];
  flakes.frustumCulled = false;
  const cursor = make(scene, 0, 0, 0),
    sites = make(scene, 0, 0, 0);
  let focus = null;
  function populate() {
    world.visible = !room;
    interior.visible = room;
    bridge.visible = !!d.bridge;
    occupied.clear();
    function register(a) {
      for (let x = -a.r; x <= a.r; x++)
        for (let z = -a.r; z <= a.r; z++)
          occupied.set(key(a.x + x, a.z + z), a);
    }
    if (!room) for (let a of [...fixed, ...actors]) register(a);
    function clear(g) {
      g.traverse(o => {
        if (o.isInstancedMesh) {
          groups.delete(o);
          o.dispose();
        }
      });
      g.clear();
    }
    clear(furniture);
    clear(interior);
    for (const g of roofs) {
      clear(g);
      g.removeFromParent();
    }
    roofs.length = 0;
    scene.background.set(room ? 0x56404b : ocean);
    festival.visible = !!d.party;
    if (room) {
      let s = size();
      for (let z = -4; z <= 4; z++)
        box(
          interior,
          z % 2 ? 0xf2bc78 : 0xfbd597,
          0,
          -0.132,
          z,
          2 * s + 1,
          0.25,
          0.992,
        );
      box(interior, 0xffdb9a, 0, 1.47, -4.64, 2 * s + 1, 3, 0.25);
      for (let k of [-1, 1]) {
        box(interior, 0xd58548, k * (s + 0.58), 0.44, 0, 0.2, 0.9, 9.4);
        box(interior, wood, k * 2.4, 1.73, -4.422, 2.12, 1.9, 0.16);
        box(interior, 0x8fdede, k * 2.4, 1.73, -4.309, 1.85, 1.66, 0.095);
        box(interior, cream, k * 2.4, 1.73, -4.21, 0.09, 1.66, 0.095);
        box(interior, cream, k * 2.4, 1.73, -4.21, 1.85, 0.09, 0.095);
      }
      for (let k of [-1, 1]) {
        box(interior, wood, k * (s + 0.37), 1.62, -4.33, 0.27, 3.36, 0.29);
        box(interior, teal, k * 2.4, 2.7, -4.14, 2.53, 0.22, 0.25);
        for (let j of [-1, 1])
          box(interior, teal, k * 2.4 + j * 0.99, 1.8, -4.13, 0.28, 1.91, 0.21);
      }
      box(interior, brown, 0, 3, -4.54, 2 * s + 1.4, 0.22, 0.34);
      box(interior, brown, 0, -0.35, 0, 2 * s + 1.4, 0.44, 9.49);
      ball(interior, wood, 0, 1.99, -4.21, 0.69, 0.69, 0.15);
      ball(interior, cream, 0, 1.99, -4.08, 0.58, 0.58, 0.112);
      box(interior, brown, 0, 2.19, -3.97, 0.068, 0.43, 0.047);
      box(interior, brown, 0.139, 1.99, -3.97, 0.34, 0.072, 0.046);
      ball(interior, rose, 0, 1.99, -3.94, 0.079);
      shade(interior, 0, 0, 2.43, 1.95, 0.018, 0x297f79);
      shade(interior, 0, 0, 2.22, 1.76, 0.032, 0xffd9a0);
      shade(interior, 0, 0, 2.09, 1.62, 0.046, 0x5ab69e);
      for (let i = 0; i < 6; i++)
        flower(
          interior,
          Math.sin(i * 1.047) * 1.53,
          Math.cos(i * 1.047) * 1.04,
          cream,
          0.077,
        );
      box(interior, 0xaf6a4f, 0, 0.017, 4.35, 1.75, 0.052, 0.53);
      batch(interior);
    }
    for (let item of d.items.filter(o => o.room === room)) {
      register(item);
      const g = make(furniture, item.x, 0, item.z);
      g.rotation.y = (item.dir * Math.PI) / 2;
      model(g, item.t);
      if (item.r) {
        scene.add(g);
        batch(g);
        roofs.push(g);
      }
      if (item.seed) {
        let ripe = item.at <= Date.now();
        ball(
          g,
          ripe ? [0xff8524, 0x79ce31, rose][item.seed - 1] : leaf,
          0,
          0.411,
          0,
          ripe ? 0.33 : 0.13,
        );
        if (ripe) flower(g, 0, 0, cream, 0.75);
        item.shown = ripe;
      }
    }
    if (furniture.children.length) batch(furniture);
    dirty = true;
  }
  const cell = () => ({
    x: Math.round(p.position.x),
    z: Math.round(p.position.z),
  });
  const free = (x, z) =>
    allowed(x, z) &&
    (!occupied.has(key(x, z)) ||
      ['Path', 'Rug', 'Butterfly', 'Shell', 'Fossil'].includes(
        occupied.get(key(x, z)).t,
      ));
  const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z));
  function approach(x, z, action) {
    cancel();
    let start = cell(),
      goal = { x, z },
      at = occupied.get(key(x, z)),
      r = action ? 1 : 0;
    if (at && action) {
      goal = at;
      r = at.r + 1;
    }
    let queue = [start],
      seen = new Set([key(start.x, start.z)]);
    for (let i = 0; i < queue.length; i++) {
      let b = queue[i];
      if (dist(b, goal) <= r) {
        route = [];
        while (b.prev) {
          route.unshift(b);
          b = b.prev;
        }
        arrival = action;
        way.position.set(x, 0.1, z);
        if (!route.length && arrival) {
          arrival = null;
          action();
        }
        return true;
      }
      for (let [dx, dz] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        let xx = b.x + dx,
          zz = b.z + dz,
          k = key(xx, zz);
        if (!seen.has(k) && free(xx, zz)) {
          seen.add(k);
          queue.push({ x: xx, z: zz, prev: b });
        }
      }
    }
    ui.note('No clear path. Try moving a nearby item.');
    return false;
  }
  function cancel() {
    route = [];
    arrival = null;
  }
  function goInside(inside) {
    cancel();
    if (inside) {
      d.ret = [p.position.x, p.position.z];
      p.position.set(0, 0, 4);
    } else p.position.set(d.ret[0], 0, d.ret[1]);
    room = inside;
    mode = null;
    populate();
    ui.update();
  }
  function canPlace(x, z, r, exclude) {
    if (dist({ x, z }, cell()) <= r) return false;
    for (let i = x - r; i <= x + r; i++)
      for (let j = z - r; j <= z + r; j++) {
        let item = occupied.get(key(i, j));
        if (
          (!room && !d.bridge && j < -10) ||
          (!room &&
            ((Math.abs(i) === 4 && j === 0) ||
              (Math.abs(i) >= 5 && Math.abs(i) <= 8 && j === 0) ||
              (Math.abs(i) <= 5 && j === 7))) ||
          !allowed(i, j) ||
          (item && item !== exclude) ||
          (!room && (j === -9 || j === -10 || (onPath(i, j) && r))) ||
          (room && i === 0 && j === 4)
        )
          return false;
      }
    return true;
  }
  function remember() {
    if (!room) {
      d.x = Math.round(p.position.x);
      d.z = Math.round(p.position.z);
    }
    api.save();
  }
  const ui = installUI({
    ...ctx,
    approach,
    select,
    cell,
    remember,
    goInside,
    populate,
    cancel,
    hero,
    inside: () => room,
    actors,
    fixed,
    build(plan) {
      cancel();
      mode = plan;
      focus = null;
      dirty = true;
    },
    confirm() {
      if (!mode || !focus || !canPlace(focus.x, focus.z, mode.r, mode.move))
        return false;
      mode.done(focus.x, focus.z);
      mode = null;
      focus = null;
      populate();
      remember();
      return true;
    },
    nudge(dx, dz) {
      if (focus) select(focus.x + dx, focus.z + dz);
    },
    zoom() {
      if (room)
        indoorZoom = indoorZoom && indoorZoom > size() * 2 + 2.4 ? 0 : 17;
      else {
        d.wide = !d.wide;
        d.zoom = null;
      }
      resize();
      remember();
    },
  });
  let indoorZoom = 0;
  function resize() {
    let w = host.clientWidth,
      h = host.clientHeight,
      span = room
        ? indoorZoom || size() * 2 + 2.4
        : d.zoom || (d.wide ? 23 : 12.6);
    span = Math.max(span, (10 * w) / h);
    cam.left = -span / 2;
    cam.right = span / 2;
    cam.top = (span * h) / w / 2;
    cam.bottom = -cam.top;
    cam.updateProjectionMatrix();
    const scale = Math.min(
      quality,
      window.devicePixelRatio || 1,
      680 / w,
      1180 / h,
    );
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  function screen(x, y, z) {
    let v = new T.Vector3(x, y, z).project(cam);
    return [
      (host.clientWidth * (1 + v.x)) / 2,
      (host.clientHeight * (1 - v.y)) / 2,
    ];
  }
  const labels = actors.concat(fixed.filter(a => a.r)).map(a => {
    const b = document.createElement('button');
    b.className = 'vname';
    b.textContent = a.t;
    b.onclick = () => visit(a);
    host.append(b);
    return [a, b];
  });
  function visit(a) {
    approach(a.x, a.z, () => ui.interact(a));
  }
  function select(x, z) {
    if (dirty) {
      paintCursor();
      dirty = false;
    }
    focus = { x, z };
    const valid = canPlace(x, z, mode.r, mode.move);
    cursor.children[1].visible = valid;
    ui.preview(valid);
  }
  function hit(e, dragging = false) {
    let rect = canvas.getBoundingClientRect(),
      u = e.clientX - rect.left,
      v = e.clientY - rect.top;
    if (dragging) v -= 50;
    const ray = new T.Raycaster();
    ray.setFromCamera(
      { x: (u / rect.width) * 2 - 1, y: 1 - (v / rect.height) * 2 },
      cam,
    );
    let point = ray.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), 0),
      new T.Vector3(),
    );
    let x = Math.round(point.x),
      z = Math.round(point.z);
    if (mode) {
      select(x, z);
      return;
    }
    const radius = rect.width / (cam.right - cam.left);
    let best = null,
      near = Infinity;
    for (let a of new Set(occupied.values())) {
      const tall = a.r
        ? 1.7
        : ['Pine', 'Peach'].includes(a.t)
          ? 1.45
          : ['Pip', 'Sunny', 'Maple', 'Lantern', 'Bookshelf'].includes(a.t)
            ? 0.94
            : 0.25;
      const house = roofs.find(
        g => g.position.x === a.x && g.position.z === a.z,
      );
      let [sx, sy] = screen(a.x, tall * (house?.scale.y ?? 1), a.z);
      let delta = Math.hypot(sx - u, sy - v) / radius;
      if (
        delta < Math.max(21 / radius, a.r ? 1.69 : tall > 1 ? 1.04 : 0.7) &&
        delta < near
      ) {
        best = a;
        near = delta;
      }
    }
    let item = best || occupied.get(key(x, z));
    if (item) visit(item);
    else if (allowed(x, z)) approach(x, z);
    else ui.note('Try the shore fish or a clear patch of grass.');
  }
  const stick = controls({
    canvas,
    host,
    editing: () => !!mode,
    tap: hit,
    place: e => hit(e, true),
    cancel,
    save: () => ui.update(),
    readZoom: () => 2 * cam.right,
    zoom: width => {
      const span = Math.max(9, Math.min(25, width));
      if (room) indoorZoom = span;
      else {
        d.zoom = span;
        d.wide = span > 17;
      }
      resize();
    },
  });
  function steer(dt) {
    // Split long frames so an obstacle cannot be skipped. Slide along blocked axes.
    let dx = stick.x * dt * 5.5,
      dz = stick.y * dt * 5.5;
    let steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / 0.15);
    for (let i = 0; i < steps; i++) {
      const x = p.position.x + dx / steps,
        z = p.position.z + dz / steps;
      if (free(Math.round(x), Math.round(p.position.z))) p.position.x = x;
      if (free(Math.round(p.position.x), Math.round(z))) p.position.z = z;
    }
    if (steps) player.rotation.y = Math.atan2(dx, dz);
  }
  function paintCursor() {
    cursor.clear();
    sites.traverse(o => {
      if (o.isInstancedMesh) {
        groups.delete(o);
        o.dispose();
      }
    });
    sites.clear();
    if (!mode) return;
    const from = cell();
    for (let x = from.x - 12; x <= from.x + 12; x++)
      for (let z = from.z - 17; z <= from.z + 17; z++) {
        if (canPlace(x, z, mode.r, mode.move)) {
          shade(sites, x, z, 0.39, 0.39, 0.1, 0x278a72);
          for (let j = 0; j < 2; j++) {
            if (!meshes.has('marker'))
              meshes.set('marker', new T.BoxGeometry(1, 1, 1));
            const cross = new T.Mesh(
              meshes.get('marker'),
              colors.get(0xffffff),
            );
            cross.position.set(x, 0.144, z);
            cross.scale.set(j ? 0.26 : 0.085, 0.04, j ? 0.085 : 0.26);
            sites.add(cross);
          }
        }
      }
    if (sites.children.length) batch(sites);
    const width = 2 * mode.r + 1;
    box(cursor, 0xffed77, 0, 0.12, 0, width, 0.054, width);
    let sample = make(cursor, 0, 0.15, 0);
    model(sample, mode.t);
  }
  let lastLabels = '';
  let slow = 0,
    fast = 0;
  const modal = host.querySelector('#vmodal');
  function render(time) {
    if (!live) return;
    frame = requestAnimationFrame(render);
    if (document.hidden || (!modal.hidden && !dirty)) {
      last = time;
      return;
    }
    if (time - last < (route.length || stick.active ? 15 : 32)) return;
    const delta = time - last;
    if (delta > 48) {
      slow++;
      fast = 0;
    } else if (delta < 37) {
      fast++;
      slow = 0;
    }
    if (slow >= 12 && quality > 0.91) {
      quality = Math.max(0.9, quality - 0.2);
      resize();
      slow = 0;
    }
    if (fast >= 180 && quality < 1.4) {
      quality = Math.min(1.4, quality + 0.1);
      resize();
      fast = 0;
    }
    let dt = Math.min(0.1, (time - last) / 1000);
    last = time;
    if (!d.reduceMotion) clock += dt;
    if (dirty) {
      resize();
      paintCursor();
      dirty = false;
    }
    if (stick.active) steer(dt);
    else if (route.length) {
      let next = route[0],
        dx = next.x - p.position.x,
        dz = next.z - p.position.z,
        len = Math.hypot(dx, dz);
      player.rotation.y = Math.atan2(dx, dz);
      if (len <= dt * 5.5) {
        p.position.set(next.x, 0, next.z);
        route.shift();
        if (!route.length) {
          let fn = arrival;
          arrival = null;
          remember();
          ui.update();
          if (fn) fn();
        }
      } else {
        p.position.x += (dx * dt * 5.5) / len;
        p.position.z += (dz * dt * 5.5) / len;
      }
    } else player.rotation.y *= Math.exp(-dt * 7);
    player.position.y =
      0.06 +
      (!d.reduceMotion && (route.length || stick.active)
        ? 0.16 * Math.abs(Math.sin(clock * 13))
        : 0.026 * Math.sin(clock * 3));
    player.rotation.z =
      !d.reduceMotion && (route.length || stick.active)
        ? 0.086 * Math.sin(clock * 13)
        : 0;
    actors.forEach((a, i) => {
      a.p.position.y = 0.05 * Math.sin(clock * 3 + i);
      a.p.rotation.y = 0.25 * Math.sin(clock + i);
    });
    way.visible = route.length > 0;
    cursor.visible = !!(mode && focus);
    if (cursor.visible) cursor.position.set(focus.x, 0, focus.z);
    // Keep enough shore below the player for a fishing tap, but show more of the town.
    const horizontalLimit = Math.max(0, 17 - cam.right * 0.6);
    const margin = Math.min(9, cam.top * 0.8);
    const cx = room
        ? 0
        : T.MathUtils.clamp(p.position.x, -horizontalLimit, horizontalLimit),
      cz = room
        ? -0.5
        : T.MathUtils.clamp(p.position.z - 1.2, -20 + margin, 13 - margin);
    cam.position.set(cx, 19, cz + 22);
    cam.lookAt(cx, 0, cz);
    cam.updateMatrixWorld();
    ui.tour?.point(screen);
    const labelKey = [
      cx,
      cz,
      cam.right,
      cam.top,
      room,
      !!mode,
      !!route.length,
      stick.active,
      host.clientWidth,
    ].join('/');
    if (labelKey !== lastLabels) {
      lastLabels = labelKey;
      for (let [a, b] of labels) {
        b.hidden = room || stick.active || !!mode || !!route.length;
        if (!b.hidden) {
          const [x, y] = screen(a.x, a.r ? 3.82 : 2.42, a.z);
          b.hidden =
            x < 34 ||
            x > host.clientWidth - 34 ||
            y < 125 ||
            y > host.clientHeight - 93;
          b.style.left = x + 'px';
          b.style.top = y + 'px';
        }
      }
    }
    pins.forEach(({ root, rotor }, i) => {
      root.visible = d.trail.stars[i] === 3;
      rotor.rotation.z = clock * (1 + i * 0.2);
    });
    seasons();
    for (let g of roofs) {
      let dx = Math.abs(g.position.x - p.position.x),
        dz = g.position.z - p.position.z;
      let scale = dx < 2.16 && dz >= 1.6 && dz < 5.2 ? 0.29 : 1;
      g.scale.y += (scale - g.scale.y) * Math.min(1, dt * 17);
    }
    const sunset = d.phase === 2,
      night = d.phase === 3;
    sky.color.set(night ? 0x8da9ff : sunset ? 0xffc1ac : 0xfff8ed);
    sun.color.set(night ? 0x879dfa : sunset ? 0xffba78 : 0xfff4d7);
    sun.intensity = night ? 1.14 : 2.03;
    const winter = season === 3;
    weather.visible = !room && !d.reduceMotion;
    dots.forEach((o, i) => {
      o.position.set(
        cx + ((i * 7.71 + clock * 0.48) % 19) - 9.5,
        6 - ((clock * (winter ? 1.1 : 0.58) + i * 2.21) % 6),
        cz + ((i * 8.17) % 36) - 18,
      );
      o.updateMatrix();
      flakes.setMatrixAt(i, o.matrix);
    });
    flakes.instanceMatrix.needsUpdate = true;
    cullTerrain(cx, cz);
    renderer.render(scene, cam);
  }
  if (api.interior && d.ret && d.items.some(item => item.t === 'Cabin')) {
    room = true;
    p.position.set(api.interior.x, 0, api.interior.z);
  }
  populate();
  resize();
  ui.update();
  render(0);
  return () => {
    live = false;
    cancelAnimationFrame(frame);
    observer.disconnect();
    stick.dispose();
    ui.dispose();
    remember();
    groups.forEach(o => o.dispose());
    meshes.forEach(o => o.dispose());
    colors.forEach(o => o.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  };
}
