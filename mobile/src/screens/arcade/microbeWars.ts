export const html = String.raw`<!doctype html>
<html lang="en">
  <meta charset="utf-8" /><meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  /><title>Microbe Wars • Orbit</title>
  <!-- Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito) Nunito-Italic[wght].ttf: Copyright 2014 The Nunito Project Authors (https://github.com/googlefonts/nunito)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
 -->
  <style>
    @font-face {
      font-family: OrbitRound;
      font-weight: 900;
      src: url(data:font/woff2;base64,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);
    }
    * {
      margin: 0;
    }
    body {
      background: #061126;
      height: 100dvh;
      display: grid;
      place-items: center;
    }
    canvas {
      width: min(100vw, 50dvh);
      touch-action: none;
      cursor: pointer;
    }

    #exam {
      position: fixed;
      inset: 0;
      background: #040d20d9;
      overflow: auto;
      font:
        900 16px OrbitRound,
        sans-serif;
      color: white;
      display: grid;
      align-items: center;
    }
    #exam:empty {
      display: none;
    }
    #exam article {
      overflow-wrap:anywhere;
      margin: 12px auto;
      padding: 20px;
      background: #122341;
      border: 1px solid #284163;
      border-radius: 26px;
      width: min(80vw, 340px);
    }
    #exam p {
      font-size: 14px;
      color: #83ffe2;
      line-height: 1.5;
    }
    #exam h2 {
      margin: 14px 0;
      font-size: 19px;
      line-height: 1.3;
    }
    #exam button {
      font: inherit;
      display: block;
      color: inherit;
      width: 100%;
      background: #243f65;
      border: 0;
      padding: 12px 10px;
      min-height: 48px;
      border-radius: 15px;
      margin: 8px 0;
    }
    #exam button.correct {
      background: #12685e;
    }
    #exam button.wrong {
      background: #8b3249;
    }
    #exam button.go {
      background: #62ffdb;
      color: #07172e;
    }
  </style>
  <canvas
    width="800"
    height="1600"
    aria-label="Microbe Wars. Choose a cell and tap a plus to defend the heart."
  ></canvas>
  <div id="exam"></div>
  <script>
    const canvas = document.querySelector("canvas"),
      ctx = canvas.getContext("2d"),
      PI = Math.PI,
      TAU = 2 * PI;
    const scale = Math.min(navigator.deviceMemory<=4?1.4:2, Math.max(1, devicePixelRatio || 1));
    canvas.width = 400 * scale;
    canvas.height = 800 * scale;
    ctx.scale(scale, scale);
    const waveLimit=window.isBoss===false?3:5;const stage =
      Number.isInteger(window.stageIndex) &&
      window.stageIndex >= 0 &&
      window.stageIndex < 5
        ? window.stageIndex
        : 0;
    const bossNames = [
      "Crimson Dash",
      "Mist Warden",
      "Spore Queen",
      "Shell King",
      "Phantom Core",
    ];
    const traits = [
      "Speed bursts",
      "Immune to freeze",
      "Hatches spores",
      "Armored shell",
      "Phases out",
    ];
    const deckCards = Array.isArray(window.deck) ? window.deck.slice() : [];
    const exam = document.getElementById("exam");
    function randomize(list) {
      for (let i = list.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    }
    // Parent orders cards for the chosen chapter.
    function quiz() {
      if (deckCards.length < 2) return;
      let card = deckCards[(wave - 1) % (window.focusCount || deckCards.length)];
      let other = randomize(
        [...new Set(deckCards.map((q) => q.a))].filter((a) => a !== card.a),
      ).slice(0, 2);
      if (!other.length) return;
      let panel = document.createElement("article");
      function write(tag, content, cls = "") {
        let node = document.createElement(tag);
        node.textContent = content;
        node.className = cls;
        panel.append(node);
        return node;
      }
      exam.append(panel);
      write("p", "WAVE " + wave + " CLEARED    •    +20 COINS");
      write("h2", card.q);
      let blurb = write("p", "Answer correctly for 25 extra coins.");
      for (let ans of randomize([card.a, ...other])) {
        let btn = write("button", ans);
        btn.onclick = () => {
          let ok = ans === card.a;
          window.parent.postMessage({ type: "answer", id: card.id, ok }, "*");
          cash += ok ? 25 : -10;
          for (let b of panel.querySelectorAll("button")) {
            b.disabled = true;
            if (b.textContent === card.a) b.className = "correct";
          }
          if (!ok) btn.className = "wrong";
          blurb.textContent = ok
            ? "Correct! +25 bonus coins"
            : "−10 coins · Correct answer: " + card.a;
          sound(ok ? 870 : 190);
          if (card.why) write("p", card.why);
          write(
            "button",
            wave === 4 ? "Prepare for " + bossNames[stage] : "Continue",
            "go",
          ).onclick = () => {
            exam.replaceChildren();
            paint();
          };
        };
      }
    }
    let c = ctx,
      t = 0,
      seed = 72;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    function disk(x, y, r, color, h = r) {
      c.beginPath();
      c.ellipse(x, y, r, h, 0, 0, TAU);
      c.fillStyle = color;
      c.fill();
    }
    function box(x, y, w, h, r, color) {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      c.fillStyle = color;
      c.fill();
    }
    function line(x, y, X, Y, w, color) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(X, Y);
      c.lineCap = "round";
      c.strokeStyle = color;
      c.lineWidth = w;
      c.stroke();
    }
    function label(s, x, y, size, color = "white", weight = 900) {
      c.font = weight + " " + size + "px OrbitRound,Arial,sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillStyle = color;
      c.fillText(s, x, y);
    }
    function ring(x, y, r, col, w = 2) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
    function glow(x, y, r, col) {
      let g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      disk(x, y, r, g);
    }
    function pearl(x, y, r, a, b) {
      let g = c.createRadialGradient(x - r * 0.35, y - r * 0.5, 1, x, y, r);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.28, a);
      g.addColorStop(0.93, b);
      g.addColorStop(1, a);
      disk(x, y, r, g);
    }
    const mint = "#62ffdb",
      gold = "#ffe677",
      ink = "#07172e",
      colors = [mint, "#90ddff", gold, "#dcff65", "#ff96ea", "#ff9569"],
      shade = [
        "#009c9c",
        "#4960df",
        "#f18313",
        "#69aa14",
        "#ae2ac1",
        "#da2841",
      ];
    colors[5] = ["#ff9569", "#9df4ff", "#ffe781", "#97ffda", "#e7a4ff"][stage];
    shade[5] = ["#da2841", "#125fb8", "#dc6016", "#118671", "#7c29bf"][stage];
    function cell(x, y, i, r, phase = 0) {
      c.save();
      c.translate(x, y + Math.sin(t * 3 + phase) * 2);
      c.scale(r / 20, r / 20);
      c.rotate(0.08 * Math.sin(t * 4 + phase));
      let a = colors[i],
        b = shade[i];
      disk(0, 6, 22, "#18082966", 18);
      const limbs = i === 5 ? [10, 6, 8, 6, 5][stage] : 10;
      for (let j = 0; j < limbs; j++) {
        c.rotate(TAU / limbs);
        let d = 21 + Math.sin(j * 7 + t * 4) * 2;
        if (i === 5 && stage === 1) {
          c.fillStyle = a;
          c.fill(new Path2D("M-7 14 L0 29 L7 14 Z"));
        } else if (i === 5 && stage === 2) pearl(0, d, 7, a, b);
        else if (i === 5 && stage === 3) box(-10, 11, 20, 12, 5, a);
        else if (i === 5 && stage === 4) {
          line(0, 12, 0, d + 4, 3, b);
          ring(0, d + 4, 4, a);
        } else if (i >= 3) {
          line(0, 14, 0, d, 4, b);
          pearl(0, d, 3.7, a, b);
        } else if (i == 1) {
          line(0, 14, 0, 24, 6, b);
          line(0, 16, 0, 23, 3, a);
        } else pearl(0, 16, i == 0 ? 6 : 4, a, b);
      }
      pearl(0, 0, 19, a, b);
      if (i === 5) {
        if (stage === 3) ring(0, 0, 18, "#e8fff0", 3);
        if (stage === 4) {
          disk(0, -10, 4, ink);
          disk(0, -10, 2, "white");
        }
        if (stage === 2) {
          c.fillStyle = "#fff1a1";
          c.fill(
            new Path2D(
              "M-10 -13 L-11 -24 L-5 -19 L0 -27 L5 -19 L11 -24 L10 -13 Z",
            ),
          );
        }
        if (stage === 0) {
          c.fillStyle = "#ffeb96";
          c.fill(
            new Path2D("M-4 -19 L5 -19 L1 -14 L5 -14 L-4 -7 L-1 -13 L-7 -13 Z"),
          );
        }
      }
      if (i == 2) {
        ring(0, 0, 16, "#fff5ac", 2);
      }
      for (let k of [-1, 1]) {
        disk(k * 7, 1, 5, "white", 6);
        disk(k * 6, 2, 3.6, ink, 4.6);
        disk(k * 6 - 1, 0, 1.2, "white");
        if (i >= 3) line(k * 12, -6, k * 3, -2, 3, ink);
        else disk(k * 12, 7, 3, "#ff809d", 1.6);
      }
      c.beginPath();
      c.arc(0, 7, 3, 0, PI);
      c.lineWidth = 2;
      c.strokeStyle = ink;
      c.stroke();
      disk(-7, -12, 4, "#ffffffaa", 2);
      c.restore();
    }
    const routes = [
      "M-20 149 H272 C394 149 394 305 272 305 H128 C6 305 6 468 128 468 H270 C375 468 375 601 270 601 H184",
      "M55 70 V525 C55 626 200 626 200 525 V220 C200 117 345 117 345 220 V595",
      "M425 158 H125 Q50 158 50 233 V507 Q50 589 132 589 H268 Q350 589 350 507 V380 Q350 305 275 305 H220 Q145 305 145 380 Q145 452 222 452 H252",
      "M-25 155 H262 Q355 155 355 241 Q355 317 277 317 H234 Q156 317 156 391 Q156 459 234 459 H285 Q355 459 355 527 Q355 594 272 594 H128 Q50 594 50 515 V305",
      "M420 146 H132 C54 146 45 202 108 252 L305 405 C394 476 340 591 236 591 H117 C40 591 17 508 81 448 L313 243",
    ];
    const track = new Path2D(routes[stage]);
    let path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", routes[stage]);
    let end = Math.floor(path.getTotalLength()),
      pts = Array.from({ length: end + 1 }, (_, i) => path.getPointAtLength(i));
    const bg = document.createElement("canvas");
    bg.width = canvas.width;
    bg.height = canvas.height;
    c = bg.getContext("2d");
    c.scale(scale, scale);
    const hue = [348, 196, 31, 159, 267][stage];
    seed += stage * 199;
    box(0, 0, 400, 800, 0, "hsl(" + ((hue + 236) % 360) + " 54% 13%)");
    for (let i = 0; i < 100; i++) {
      let x = rand() * 400,
        y = rand() * 680;
      glow(
        x,
        y,
        80,
        ["#11589b46", "#1c7ea846", "#9546223a", "#08666b46", "#4c1b9246"][
          stage
        ],
      );
    }
    for (let i = 0; i < 245; i++) {
      let x = rand() * 400,
        y = rand() * 660,
        r = rand() ** 5 * 19 + 1;
      disk(x, y, r, "#4ef5ff15");
      if (r > 6) {
        ring(x, y, r, "#56edff30", 1);
        disk(x - r * 0.4, y - r * 0.4, r * 0.25, "#70faff30");
      }
    }
    for (const [w, l] of [
      [84, 14],
      [76, 68],
      [70, 46],
      [63, 30],
      [54, 21],
      [42, 17],
    ]) {
      c.lineWidth = w;
      c.strokeStyle = "hsl(" + hue + " 66% " + l + "%)";
      c.stroke(track);
    }
    for (let i = 0; i < 180; i++) {
      let p = pts[Math.floor(rand() * end)];
      c.save();
      c.translate(p.x + rand() * 32 - 16, p.y + rand() * 32 - 16);
      c.rotate(rand() * PI);
      let r = rand() * 7 + 2;
      disk(0, 0, r, "hsl(" + hue + " 86% 66% / .31)", r * 0.65);
      disk(0, 0, r * 0.56, "#09162b60", r * 0.33);
      c.restore();
    }
    c = ctx;
    const slots = [
        [
          [78, 226],
          [209, 227],
          [144, 385],
          [286, 385],
          [70, 554],
          [220, 535],
        ],
        [
          [124, 176],
          [126, 336],
          [128, 493],
          [275, 257],
          [273, 404],
          [271, 552],
        ],
        [
          [122, 249],
          [261, 229],
          [345, 231],
          [114, 503],
          [214, 528],
          [286, 377],
        ],
        [
          [59, 226],
          [206, 239],
          [267, 388],
          [99, 469],
          [303, 527],
          [94, 393],
        ],
        [
          [55, 308],
          [195, 224],
          [331, 341],
          [149, 500],
          [273, 485],
          [68, 404],
        ],
      ][stage],
      cost = [35, 45, 65],
      names = ["Neutrophil", "Chill cell", "Blast cell"];
    let pulse,
      frozen = 0,
      wave,
      hp,
      cash,
      mode,
      mobs,
      towers,
      fx,
      choice,
      clock,
      left,
      msg,
      until,
      kills,
      paused,
      ac;
    function reset() {
      wave = 0;
      hp = 5;
      cash = 100;
      mode = "ready";
      mobs = [];
      towers = [];
      fx = [];
      choice = 0;
      kills = 0;
      paused = false;
      until = 0;
    }
    reset();
    function tip(s) {
      msg = s;
      until = t + 2;
    }
    function sound(n) {
      if (!ac) return;
      let o = ac.createOscillator(),
        g = ac.createGain();
      o.frequency.value = n;
      o.connect(g);
      g.connect(ac.destination);
      g.gain.value = 0.05;
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
      o.start();
      o.stop(ac.currentTime + 0.17);
    }
    function start() {
      pulse = true;
      frozen = 0;
      mode = "battle";
      wave++;
      clock = 0;
      left = 5 + wave * 2;
      until = 0;
      sound(600);
    }
    function burst(x, y, col) {
      for (let j = 0; j < 12; j++) {
        let a = (j * TAU) / 12;
        fx.push({
          x,
          y,
          col,
          life: 0.4,
          dx: 100 * Math.cos(a),
          dy: 100 * Math.sin(a),
        });
      }
    }
    function tick(dt) {
      if (paused) return;
      t += dt;
      fx = fx.filter((f) => (f.life -= dt) > 0);
      if (mode != "battle") return;
      clock -= dt;
      if (left && clock <= 0) {
        let boss = wave === 5 && left === 1,
          i = boss ? 5 : left % 3 === 0 ? 4 : 3,
          max = boss
            ? [158, 175, 180, 204, 228][stage]
            : 5 + wave * 3 + stage * 0.45;
        mobs.push({
          age: 0,
          brood: 0,
          d: 0,
          i,
          h: max,
          max,
          slow: 0,
          x: -20,
          y: 149,
        });
        left--;
        clock = 0.9 - wave * 0.06;
      }
      for (let m of mobs) {
        let boss = m.i === 5;
        m.age += dt;
        m.phase = boss && stage === 4 && m.age % 4 > 3.25;
        m.dash = boss && stage === 0 && m.age % 3.5 > 2.7;
        m.armor = boss && stage === 3 && m.age % 4 < 2;
        m.iced = frozen > t && !(boss && stage === 1);
        if (boss && stage === 2 && m.age > 2.5 + m.brood * 3 && m.brood < 4) {
          m.brood++;
          mobs.push({
            age: 0,
            d: m.d,
            i: 4,
            h: 8,
            max: 8,
            slow: 0,
            x: m.x,
            y: m.y,
          });
          burst(m.x, m.y, gold);
        }
        m.d +=
          (m.iced ? 0 : dt) *
          (boss ? (m.dash ? 105 : 51) : m.i == 4 ? 115 : 84) *
          (m.slow > 0 ? 0.52 : 1);
        m.slow -= dt;
        if (m.d >= end) {
          hp = Math.max(0, hp - (m.i === 5 ? 5 : 1));
          m.h = 0;
          burst(m.x, m.y, "#ff7386");
          sound(95);
          continue;
        }
        let p = pts[Math.floor(m.d)];
        m.x = p.x;
        m.y = p.y;
      }
      for (let u of towers) {
        if ((u.cd -= dt) > 0) continue;
        let m = mobs
          .filter(
            (m) =>
              !m.phase && m.h > 0 && Math.hypot(m.x - u.x, m.y - u.y) < 125,
          )
          .sort((a, b) => b.d - a.d)[0];
        if (!m) continue;
        u.cd = [0.39, 0.68, 1][u.i];
        fx.push({
          x: u.x,
          y: u.y,
          X: m.x,
          Y: m.y,
          col: colors[u.i],
          life: 0.14,
        });
        for (let v of mobs)
          if (
            !v.phase &&
            v.h > 0 &&
            (v === m || (u.i === 2 && Math.hypot(m.x - v.x, m.y - v.y) < 79))
          ) {
            v.h -= [2, 2, v.i === 5 ? 7 : 5][u.i] * u.lv * (v.armor ? 0.5 : 1);
            if (u.i === 1) v.slow = 1.8;
            if (v.h <= 0) {
              kills++;
              cash += 3;
              burst(v.x, v.y, colors[v.i]);
              sound(390 + (kills % 5) * 65);
            }
          }
      }
      mobs = mobs.filter((m) => m.h > 0);
      if (!hp) mode = "lost";
      else if (!left && !mobs.length) {
        cash += 20;
        mode = wave === waveLimit ? "won" : "ready";
        sound(880);
        if (mode === "won")
          window.parent.postMessage(
            { type: "stageClear", stageIndex: stage },
            "*",
          );
        else quiz();
      }
    }
    function heart(x, y, r) {
      c.save();
      c.translate(x, y);
      c.scale(r / 20, r / 20);
      c.fillStyle = "#ff5274";
      c.fill(
        new Path2D(
          "M0 18 Q-31 -3 -16 -14 Q-8 -20 0 -11 Q11 -22 18 -11 Q26 0 0 18",
        ),
      );
      disk(-10, -10, 4, "#ffbdc5", 2);
      c.restore();
    }
    function coin(x, y, r = 10) {
      disk(x, y, r, "#fba329");
      disk(x, y - 1, r - 1, gold);
      ring(x, y - 1, r * 0.6, "#eda125", 1.6);
    }
    function paint() {
      c.save();
      c.translate(0, -34);
      c.drawImage(bg, 0, 0, 400, 800);
      for (let j = (t * 31) % 72; j < end - 20; j += 72) {
        let p = pts[j | 0],
          q = pts[(j + 8) | 0];
        c.save();
        c.translate(p.x, p.y);
        c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
        line(-3, -5, 2, 0, 3, "#ffb5ab77");
        line(-3, 5, 2, 0, 3, "#ffb5ab77");
        c.restore();
      }
      glow(pts[end].x, pts[end].y, 61, "#ff3d78");
      disk(pts[end].x, pts[end].y, 33, ink);
      ring(pts[end].x, pts[end].y, 32, "#ffa3a9", 3);
      heart(pts[end].x, pts[end].y, 21 + Math.sin(t * 5) * 2);
      for (let [x, y] of slots) {
        let u = towers.find((u) => u.x === x);
        disk(x, y + 4, 30, "#020d24");
        disk(x, y, 29, "#103555");
        ring(x, y, 28, u ? colors[u.i] : "#78ddeb", 2);
        if (u) {
          cell(x, y, u.i, 22, x);
          for (let j = 0; j < u.lv; j++)
            disk(x + (j - (u.lv - 1) / 2) * 9, y + 27, 3.5, colors[u.i]);
        } else {
          c.setLineDash([5, 5]);
          ring(x, y, 22, "#59bac9", 1);
          c.setLineDash([]);
          line(x - 8, y, x + 8, y, 4, mint);
          line(x, y - 8, x, y + 8, 4, mint);
        }
      }
      for (let m of mobs) {
        let r = m.i === 5 ? 32 : 17;
        if (m.i === 5) {
          glow(m.x, m.y, 64, colors[5] + "99");
          if (m.armor || m.dash) ring(m.x, m.y, 42, m.armor ? mint : gold, 3);
        }
        if (m.phase) c.globalAlpha = 0.45;
        cell(m.x, m.y, m.i, r, m.d * 0.04);
        c.globalAlpha = 1;
        if (m.iced) ring(m.x, m.y, r + 4, mint);
        box(
          m.x - r,
          Math.max(101, m.y - r - (m.i === 5 ? 18 : 11)),
          r * 2,
          5,
          2,
          ink,
        );
        box(
          m.x - r,
          Math.max(101, m.y - r - (m.i === 5 ? 18 : 11)),
          (r * 2 * m.h) / m.max,
          5,
          2,
          colors[m.i],
        );
      }
      for (let f of fx)
        if (f.X !== undefined) {
          line(f.x, f.y, f.X, f.Y, 7, f.col + "66");
          line(f.x, f.y, f.X, f.Y, 2, "white");
          glow(f.X, f.Y, 24, f.col);
        } else
          disk(
            f.x + f.dx * (0.4 - f.life),
            f.y + f.dy * (0.4 - f.life),
            f.life * 9,
            f.col,
          );
      c.restore();
      const round = Math.min(5, wave + (mode === "ready" ? 1 : 0));
      box(0, 0, 400, 65, 0, "#08142b");
      box(14, 13, 81, 39, 19, "#281d39");
      heart(35, 33, 12);
      label(hp + "/5", 69, 33, 16, "#ffbac7");
      box(105, 13, 88, 39, 19, "#262639");
      coin(126, 33);
      label(cash, 162, 33, 18, gold);
      label(round === 5 ? "Boss wave" : "Wave " + round + " of "+waveLimit, 268, 24, 16);
      for (let i = 0; i < waveLimit; i++)
        box(217 + i * 21, 41, 17, 5, 3, i < round ? mint : "#294367");
      box(342, 11, 44, 44, 15, "#1e3553");
      for (let x of [359, 369]) line(x, 27, x, 39, 4, "white");
      box(0, 610, 400, 190, 0, ink);
      label(
        t < until
          ? msg
          : round === 5
            ? bossNames[stage] + "  ·  " + traits[stage]
            : !towers.length
              ? "Tap a + to place your first defender"
              : mode === "ready"
                ? "Tap a defender to upgrade · 50 coins"
                : left +
                  mobs.length +
                  " incoming     /     " +
                  kills +
                  " stopped",
        200,
        627,
        15,
        "#c4dafa",
      );
      for (let i = 0; i < 3; i++) {
        let x = 14 + i * 127,
          mid = x + 59;
        box(x, 645, 118, 90, 17, i === choice ? colors[i] : "#284160");
        let g = c.createLinearGradient(0, 645, 0, 734);
        g.addColorStop(0, ["#16545c", "#223f78", "#604124"][i]);
        g.addColorStop(1, "#12213c");
        box(x + 2, 647, 114, 86, 15, g);
        glow(mid, 665, 39, colors[i] + "44");
        cell(mid, 668, i, 16, i);
        label(names[i], mid, 697, 15);
        coin(mid - 13, 718, 7);
        label(cost[i], mid + 9, 718, 15, gold);
        if (i === choice) {
          disk(x + 101, 661, 9, colors[i]);
          line(x + 97, 661, x + 100, 664, 2, ink);
          line(x + 100, 664, x + 105, 658, 2, ink);
        }
      }
      let live = mode === "battle",
        button = live ? (pulse ? "#a9dfff" : "#264362") : mint;
      box(14, 746, 372, 46, 17, live ? "#36668e" : "#129688");
      box(14, 744, 372, 44, 16, button);
      label(
        live
          ? pulse
            ? round === 5 && stage === 1
              ? "Freeze minions  ·  2 seconds"
              : "Freeze enemies  ·  2 seconds"
            : "Freeze used this wave"
          : mode === "won" || mode === "lost"
            ? "Run complete"
            : wave === 4
              ? "Face " + bossNames[stage]
              : "Start wave " + (wave + 1),
        200,
        766,
        18,
        live && !pulse ? "#d7e9fa" : ink,
      );
      if (paused || ["won", "lost"].includes(mode)) {
        box(0, 0, 400, 800, 0, "#020d24cc");
        box(30, 242, 340, 312, 32, "#112949");
        cell(200, 293, paused ? 1 : hp ? 0 : 5, 32);
        label(
          paused ? "Paused" : hp ? "Heart protected!" : "Heart overrun",
          200,
          365,
          30,
        );
        label(kills + " microbes stopped", 200, 405, 17, mint);
        box(65, 454, 270, 58, 20, mint);
        label(paused ? "Resume" : "Play again", 200, 483, 21, ink);
        if (window.parent !== window) label("Level map", 200, 532, 16, mint);
      }
    }
    canvas.onpointerdown = (e) => {
      let rect = canvas.getBoundingClientRect(),
        x = ((e.clientX - rect.left) * 400) / rect.width,
        y = ((e.clientY - rect.top) * 800) / rect.height;
      if (!ac && window.AudioContext) ac = new AudioContext();
      if (paused || mode === "won" || mode === "lost") {
        if (y > 514 && y < 558 && x > 110 && x < 290)
          window.parent.postMessage({ type: "stageMenu" }, "*");
        if (x > 65 && x < 335 && y > 454 && y < 512) {
          if (paused) paused = false;
          else reset();
        }
        return;
      }
      if (x > 330 && y < 62) {
        paused = true;
        return;
      }
      if (y > 642 && y < 745) {
        choice = Math.min(2, Math.floor(x / 133));
        tip(
          ["Rapid fire", "Slows one target", "Hits nearby microbes"][choice] +
            "  •  Tap a +",
        );
        sound(460);
        return;
      }
      if (y >= 745 && mode === "battle" && pulse && mobs.length) {
        pulse = false;
        frozen = t + 2;
        tip(
          stage === 1 ? "Mist Warden resists freeze" : "Frozen for 2 seconds",
        );
        sound(960);
        return;
      }
      if (y >= 745 && mode === "ready") {
        if (towers.length) start();
        else tip("Place a defender on a + first");
        return;
      }
      for (let [X, Y] of slots)
        if (Math.hypot(x - X, y + 34 - Y) < 36) {
          let u = towers.find((u) => u.x === X),
            price = u ? 50 : cost[choice];
          if (u && u.lv === 3) return tip("Fully upgraded");
          if (cash < price)
            return tip("Need " + (price - cash) + " more coins");
          cash -= price;
          if (u) u.lv++;
          else towers.push({ x: X, y: Y, i: choice, lv: 1, cd: 0 });
          until = 0;
          burst(X, Y, mint);
          sound(720);
        }
    };
    document.onvisibilitychange = () => {
      if (document.hidden && mode === "battle") paused = true;
    };
    let last = 0;
    function loop(now) {
      if (exam.firstChild || document.hidden || now - last < 1000 / 32) {
        requestAnimationFrame(loop);
        return;
      }
      tick(Math.min(0.07, (now - last) / 1000));
      last = now;
      paint();
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</html>
`;
