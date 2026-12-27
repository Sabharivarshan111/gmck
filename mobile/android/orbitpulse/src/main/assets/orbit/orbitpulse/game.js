    function race() {
      const route = focusDeck.slice(0, isBoss ? 5 : focusDeck.length),
        goal = isBoss ? 4 : 3;
      let index = 0,
        health = 3,
        cargo = 0,
        lane = 1,
        x = 180,
        objects = [],
        mode = "parked",
        elapsed = 0,
        miles = 0,
        combo = 0,
        charge = 0,
        flare = 0,
        shield = 0,
        invincible = 0,
        notice = "",
        noticeUntil = 0,
        particles = [],
        lastLane = 1;
      const blue = "#69e9ff",
        green = "#50ffbc",
        orange = "#ffbd62",
        pink = "#ff5676";
      const view = $("#play");
      view.innerHTML =
        '<div id="run"><div class="dash"><b id="hearts"></b><b id="delivery"></b><b id="runscore"></b></div><div class="street"><canvas width="540" height="720" aria-label="Ambulance route. Swipe or tap the lane you want."></canvas><div id="toast" aria-live="polite"></div></div><div id="supply"><span id="objective"></span><b id="crates"></b></div><div id="wheel"><button aria-label="Move left"><i></i></button><button id="siren"><strong>Siren</strong><span></span></button><button aria-label="Move right"><i></i></button></div><div id="mission"></div></div>';
      const cv = $("#run canvas"),
        ctx = cv.getContext("2d"),
        dash = $(".dash"),
        message = $("#toast"),
        mission = $("#mission"),
        siren = $("#siren"),
        wheel = $("#wheel");
      ctx.scale(1.5, 1.5);
      let c = ctx;
      const lanes = [104, 180, 256];
      function box(x, y, w, h, f, r = 0) {
        c.fillStyle = f;
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fill();
      }
      function circle(x, y, r, f) {
        c.fillStyle = f;
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
      function glow(x, y, r, col) {
        let g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col);
        g.addColorStop(1, col.slice(0, 7) + "00");
        circle(x, y, r, g);
      }
      function line(points, w, col) {
        c.strokeStyle = col;
        c.lineCap = "round";
        c.lineJoin = "round";
        c.lineWidth = w;
        c.beginPath();
        for (let p of points) c.lineTo(...p);
        c.stroke();
      }
      function cross(x, y, r, col) {
        box(x - r, y - r * 0.32, r * 2, r * 0.64, col, 2);
        box(x - r * 0.32, y - r, r * 0.64, r * 2, col, 2);
      }
      function icon(kind, x, y, col) {
        c.save();
        c.translate(x, y);
        if (kind === 0) cross(0, 0, 11, col);
        if (kind === 1) {
          c.rotate(-0.72);
          box(-10, -3, 20, 6, col);
          for (let k of [-1, 1])
            for (let j of [-1, 1]) circle(k * 10, j * 3, 3.6, col);
        }
        if (kind === 2) {
          line(
            [
              [-12, 1],
              [-6, 1],
              [-3, -9],
              [2, 9],
              [6, -2],
              [9, 1],
              [12, 1],
            ],
            3,
            col,
          );
        }
        if (kind === 3) {
          c.rotate(0.7);
          box(-6, -13, 12, 26, col, 6);
          box(-4, 0, 8, 10, "#27335e", 3);
        }
        c.restore();
      }
      function target() {
        let s = (
          subject +
          " " +
          route[index].q +
          " " +
          route[index].a
        ).toLowerCase();
        if (
          /bone|joint|skull|cartilage|ossification|fracture|sesamoid|syndesmosis/.test(
            s,
          )
        )
          return 1;
        if (/cardia|heart|artery|blood|ecg/.test(s)) return 2;
        if (/pharm|drug|tablet|antibiotic/.test(s)) return 3;
        return 0;
      }
      const kitNames = [
        "First aid",
        "Bone repair",
        "Heart monitor",
        "Medicine",
      ];
      function makeStreet() {
        const layer = document.createElement("canvas");
        layer.width = 540;
        layer.height = 1440;
        c = layer.getContext("2d");
        c.scale(1.5, 1.5);
        box(0, 0, 360, 960, "#16213f");
        for (let k = 0; k < 3; k++)
          box(67 + k * 76, 0, 74, 960, k === 1 ? "#243154" : "#212e50");
        for (let i = 0; i < 480; i++)
          box(
            ((i * 71) % 226) + 67,
            (i * 113) % 960,
            2 + (i % 8),
            1,
            "#bcd8ff09",
          );
        for (let i = 0; i < 960; i += 40)
          for (let x of [141, 217]) box(x, i, 3, 18, "#c5ddff99", 1);
        for (let j = 0; j < 2; j++) {
          c.save();
          if (j) {
            c.translate(360, 0);
            c.scale(-1, 1);
          }
          box(0, 0, 65, 960, ["#0a102b", "#14364c", "#2d1e47"][index % 3]);
          box(42, 0, 20, 960, "#354465");
          box(62, 0, 3, 960, "#70d9ff");
          for (let y = 0; y < 960; y += 32) {
            box(42, y, 20, 1, "#18284b");
            box(58, y, 4, 15, "#ccd7ee");
          }
          for (let i = 0; i < 8; i++) {
            let y = i * 120,
              accent = [blue, "#ff76bd", "#b49cff", green][(i + j + index) % 4];
            if (index % 3 === 1) {
              for (let a = 0; a < 5; a++)
                line(
                  [
                    [5, y + a * 21],
                    [17, y + a * 21 + 4],
                    [34, y + a * 21],
                  ],
                  2,
                  "#26759b",
                );
              box(33, y, 5, 120, "#5395a5");
              box(38, y + 8, 23, 6, green, 2);
              glow(39, y + 10, 34, "#65ffda7a");
              continue;
            }
            if (index % 3 === 2) {
              for (let a = 0; a < 3; a++) {
                circle(20, y + 23 + a * 39, 19, "#172640");
                circle(20, y + 21 + a * 39, 17, "#435489");
                circle(18, y + 18 + a * 39, 13, "#7d6ba0");
                circle(14, y + 15 + a * 39, 7, "#ca92ca");
              }
              box(34, y + 4, 24, 6, orange, 2);
              glow(49, y + 7, 32, "#ffb94a92");
              continue;
            }
            box(-7, y + 9, 49, 99, "#0a1431", 3);
            box(-6, y, 43, 96, "#343766", 4);
            box(-3, y + 3, 37, 72, "#484e7f", 4);
            box(-4, y + 6, 35, 65, "#282951", 2);
            for (let l = 0; l < 3; l++)
              for (let k = 0; k < 4; k++)
                box(
                  l * 10,
                  y + 10 + k * 15,
                  6,
                  10,
                  (l + k * i + j) % 3 === 0 ? accent : "#424f82",
                  1,
                );
            box(-4, y + 78, 38, 3, accent);
            box(34, y + 11, 3, 53, accent);
            if (i % 2 === 0) {
              box(10, y + 24, 36, 36, "#111c39", 7);
              box(13, y + 27, 30, 30, "#713265", 6);
              cross(28, y + 42, 10, "#ffb9db");
              glow(27, y + 42, 32, "#ff386832");
            }
            circle(46, y + 95, 14, "#0b1835");
            circle(46, y + 92, 13, "#0f5665");
            circle(42, y + 87, 9, "#168783");
            circle(49, y + 91, 6, "#22a593");
            box(47, y + 9, 17, 4, "#7388b5", 2);
            box(58, y + 6, 8, 9, "#ecffff", 2);
            glow(65, y + 10, 39, "#30dfff68");
          }
          c.restore();
        }
        for (let y of [164, 644]) {
          box(66, y, 228, 3, "#aecfff66");
          for (let j = 0; j < 13; j++)
            box(72 + j * 17, y + 8, 9, 22, "#c7dbff44");
          box(66, y + 35, 228, 2, "#aecfff66");
        }
        c = ctx;
        return layer;
      }
      let street = makeStreet();
      function vehicle(px, py, hero, type = 0, tilt = 0) {
        c.save();
        c.translate(px, py);
        c.rotate(tilt);
        let hue = hero ? "#f3f6ff" : ["#ff7a54", "#b398ff", "#ffcc6b"][type];
        if (hero) {
          if (shield > 0) {
            glow(0, 2, 69, "#34eeffbb");
            circle(0, 0, 49, "#57ffff31");
          }
          for (let s of [-1, 1]) {
            glow(14 * s, -42, 34, "#b4eeff66");
            line(
              [
                [s * 14, 33],
                [s * 14, 54 + 10 * Math.sin(elapsed * 14)],
              ],
              5,
              shield > 0 ? green : "#ff4b7166",
            );
          }
        }
        if (hero && rigSprite.naturalWidth) {
          box(-22, -28, 48, 71, "#03091fa1", 10);
          c.drawImage(rigSprite, -32, -55, 64, 104);
          for (let k of [-1, 1])
            glow(
              11 * k,
              -28,
              17,
              (k < 0 ? "#ff246d" : "#21faff") +
                (lowMotion || Math.sin(elapsed * 9) * k > 0 ? "d9" : "55"),
            );
          c.restore();
          return;
        }
        box(-24, -30, 49, 75, "#06091d99", 12);
        for (let s of [-22, 16])
          for (let j of [-26, 15]) box(s, j, 7, 16, "#0a1027", 2);
        box(-21, -36, 42, 74, hero ? "#8ba5ce" : "#632d54", 10);
        box(-20, -38, 40, 70, hue, 9);
        box(-17, -36, 34, 3, "#ffffff99", 2);
        box(-17, -24, 34, 16, "#101934", 5);
        box(-14, -21, 28, 5, "#45629b", 2);
        for (let s of [-17, 10]) {
          box(s, -36, 7, 4, "#fffbd0", 2);
          box(s, 30, 7, 5, "#ff3158", 2);
        }
        if (hero) {
          box(-20, 7, 40, 9, "#ff375e");
          box(-15, -2, 30, 29, "#fff", 4);
          cross(0, 12, 10, "#f32e5b");
          box(-19, -12, 38, 9, "#2a395d", 4);
          for (let k of [-1, 1]) {
            let col = k < 0 ? "#ff3257" : "#2ecaff";
            box(10 * k - 7, -11, 14, 7, col, 2);
            if (lowMotion || Math.sin(elapsed * 10) * k > 0)
              glow(10 * k, -8, 26, col + "9a");
          }
        } else {
          box(-15, -4, 30, 20, "#ffffff33", 4);
          box(-16, 17, 32, 11, "#171730", 4);
          box(-11, 31, 22, 3, "#2c2042", 2);
        }
        c.restore();
      }
      function item(o) {
        let px = lanes[o.l],
          py = o.y;
        if (o.car) {
          vehicle(px, py, false, o.type);
          return;
        }
        let col = o.kind === target() ? green : orange;
        glow(px, py, 39, col + "6a");
        box(px - 20, py - 18, 40, 40, "#081731", 11);
        box(px - 20, py - 21, 40, 40, col, 11);
        box(px - 17, py - 18, 34, 34, "#11324b", 9);
        icon(o.kind, px, py - 1, col);
        if (o.kind !== target()) {
          line(
            [
              [px - 5, py - 36],
              [px + 5, py - 26],
            ],
            3,
            orange,
          );
          line(
            [
              [px + 5, py - 36],
              [px - 5, py - 26],
            ],
            3,
            orange,
          );
        }
        if (o.kind === target())
          line(
            [
              [px - 6, py - 30],
              [px, py - 25],
              [px + 6, py - 30],
            ],
            3,
            col,
          );
      }
      function draw() {
        let off = Math.floor(miles % 960);
        c.drawImage(street, 0, off - 960, 360, 960);
        c.drawImage(street, 0, off, 360, 960);
        if (flare > 0) box(0, 0, 360, 480, "#ff4b652f");
        for (let o of objects) item(o);
        for (let p of particles) circle(p.x, p.y, p.life * 6, p.col);
        if (invincible <= 0 || lowMotion || Math.floor(elapsed * 11) % 3)
          vehicle(x, 386, true, 0, lowMotion ? 0 : (lanes[lane] - x) * 0.0027);
        if (mode === "pulse") {
          box(0, 0, 360, 480, "#080e27cf");
          box(16, 108, 328, 252, "#0b172f", 20);
          for (let i = 0; i < 10; i++) box(30 + i * 33, 168, 1, 115, "#253855");
          for (let i = 0; i < 5; i++) box(30, 168 + i * 28, 300, 1, "#253855");
          const center = 55 + zone * 250;
          box(center - band, 166, band * 2, 122, "#1ba98570", 8);
          line(
            [
              [30, 234],
              [center - 31, 234],
              [center - 15, 249],
              [center, 180],
              [center + 10, 269],
              [center + 24, 234],
              [330, 234],
            ],
            3,
            green,
          );
          const pos = 55 + cursor() * 250;
          line(
            [
              [pos, 161],
              [pos, 294],
            ],
            4,
            "white",
          );
          circle(pos, 294, 6, "white");
          c.fillStyle = "white";
          c.font = "900 19px OrbitRound";
          c.textAlign = "center";
          c.fillText("Pulse lock", 180, 144);
          c.font = "900 15px OrbitRound";
          c.fillText("Tap when the line enters green", 180, 327);
        }
      }
      let timer = 0,
        zone = 0.5,
        band = 34,
        phase = 0,
        spawnCount = 0,
        lockout = 0;
      function cursor() {
        return (1 - Math.cos(phase)) * 0.5;
      }
      function say(text, col) {
        message.textContent = text;
        message.style.color = col;
        message.hidden = false;
        noticeUntil = elapsed + 1.28;
      }
      function updateHud() {
        $("#hearts").textContent = "♥".repeat(health) + "♡".repeat(3 - health);
        $("#delivery").textContent =
          (isBoss ? "Convoy " : "Rescue ") + (index + 1) + " / " + route.length;
        $("#runscore").textContent = score + " pts";
        $("#crates").textContent = cargo + " / " + goal;
        $("#objective").textContent = kitNames[target()] + " kits";
        siren.disabled = charge < 2 || shield > 0;
        siren.querySelector("span").textContent =
          shield > 0 ? "Active" : charge === 2 ? "Ready" : charge + " / 2";
      }
      function spark(px, py, col) {
        if (lowMotion) return;
        for (let j = 0; j < 12; j++) {
          let a = (j * Math.PI) / 6;
          particles.push({
            x: px,
            y: py,
            vx: Math.cos(a) * 100,
            vy: Math.sin(a) * 90,
            life: 0.4,
            col,
          });
        }
      }
      function spawn(y) {
        let seq = shuffle([0, 1, 2]);
        if (seq[0] === lastLane && spawnCount % 3 !== 0) seq.unshift(seq.pop());
        lastLane = seq[0];
        spawnCount++;
        objects.push({ y, l: seq[0], kind: target() });
        objects.push({ y, l: seq[1], car: true, type: pick(3) });
        if (isBoss && spawnCount % 2 === 0)
          objects.push({ y, l: seq[2], car: true, type: pick(3) });
        else if (spawnCount % 3 === 0)
          objects.push({ y, l: seq[2], kind: (target() + 1 + pick(3)) % 4 });
      }
      function steer(d) {
        if (active && !paused && mode === "drive") {
          lane = Math.max(0, Math.min(2, lane + d));
          tone(280 + lane * 50);
        }
      }
      press = steer;
      wheel.firstElementChild.onclick = () => steer(-1);
      wheel.lastElementChild.onclick = () => steer(1);
      siren.onclick = () => {
        if (mode !== "drive" || paused || charge < 2) return;
        shield = 3;
        charge = 0;
        tone(880);
        say("Road clear · 3 seconds", blue);
        updateHud();
      };
      let down = null;
      cv.onpointerdown = (e) => {
        if (mode === "drive") {
          down = e.clientX;
          cv.setPointerCapture(e.pointerId);
        }
      };
      cv.onpointerup = (e) => {
        if (mode === "pulse" && !paused) {
          $("#syncPulse").click();
          return;
        }
        if (down === null || paused || mode !== "drive") return;
        const dx = e.clientX - down;
        down = null;
        if (Math.abs(dx) > 20) steer(Math.sign(dx));
        else {
          const r = cv.getBoundingClientRect();
          lane = Math.max(
            0,
            Math.min(
              2,
              Math.round((((e.clientX - r.left) * 360) / r.width - 104) / 76),
            ),
          );
        }
      };
      cv.onpointercancel = () => {
        down = null;
      };
      function report() {
        mode = "review";
        message.hidden = true;
        wheel.hidden = true;
        const card = route[index];
        const fact =
          '<div class="closingArt">' +
          art(0) +
          "</div><small>" +
          esc(subject) +
          " · " +
          esc(chapter) +
          '</small><p class="source">' +
          esc(card.q) +
          "</p><h2>" +
          esc(card.a) +
          "</h2><p>" +
          esc(card.why) +
          "</p>";
        $("#objective").textContent = "Rescue complete";
        $("#crates").textContent = "+100 pts";
        mission.innerHTML =
          '<div class="casefile">' +
          fact +
          '<button class="cta" id="nextCall">' +
          (index + 1 === route.length ? "Finish route" : "Next rescue") +
          "</button></div>";
        $("#nextCall").onclick = () => {
          if (paused || mode !== "review") return;
          if (index + 1 < route.length) {
            index++;
            resetRoad();
            return;
          }
          active = false;
          ended = true;
          records[0] = Math.max(records[0], score);
          try {
            localStorage.setItem("orbit-v1-0", records[0]);
          } catch {}
          resolveLevel();
        };
        window.scrollTo(0, 0);
      }
      function pulse() {
        mode = "pulse";
        timeGate();
        objects = [];
        wheel.hidden = true;
        message.hidden = true;
        mission.innerHTML =
          '<button class="cta" id="syncPulse">Lock pulse</button><p class="center">Arcade timing challenge · Miss −10 pts</p>';
        $("#syncPulse").onclick = () => {
          if (paused || mode !== "pulse" || elapsed < lockout) return;
          if (Math.abs(cursor() - zone) * 250 <= band + 6) {
            score += 100;
            updateHud();
            tone(980);
            report();
          } else {
            score -= 10;
            combo = 0;
            tone(135);
            say("−10 · Aim for the green zone", pink);
            lockout = elapsed + 0.45;
            updateHud();
          }
        };
        function timeGate() {
          phase = 0;
          zone = 0.27 + Math.random() * 0.46;
          band = lowMotion ? 52 : isBoss ? 26 : 38;
          lockout = elapsed + 0.35;
        }
      }
      function resetRoad() {
        mode = "drive";
        cargo = 0;
        objects = [];
        particles = [];
        flare = 0;
        invincible = 0;
        spawnCount = 0;
        lane = 1;
        x = 180;
        shield = 0;
        down = null;
        timer = 3;
        wheel.hidden = false;
        message.hidden = true;
        mission.innerHTML =
          "<p>" +
          ["Hospital district", "Harbour bridge", "Garden road"][index % 3] +
          " · Follow the chevrons. Avoid the ×.</p>";
        street = makeStreet();
        spawn(132);
        spawn(-42);
        updateHud();
        draw();
        window.scrollTo(0, 0);
      }
      function hit(o) {
        let px = lanes[o.l];
        if (o.car && shield > 0) {
          spark(px, o.y, blue);
          return;
        }
        if (o.car || o.kind !== target()) {
          if (invincible > 0) return;
          health--;
          score -= 10;
          combo = 0;
          invincible = 0.7;
          flare = 0.18;
          tone(120);
          spark(px, o.y, pink);
          say(o.car ? "Crash  −10 pts" : "Wrong kit  −10 pts", pink);
          updateHud();
          if (health <= 0) {
            mode = "lost";
            active = false;
            ended = true;
            overlay(
              "Ambulance down",
              score +
                " pts · " +
                index +
                " rescues completed<br>Collect the mint kits marked with a chevron.",
              "Retry route",
              () => openGame(0),
            );
          }
          return;
        }
        cargo++;
        combo++;
        charge = Math.min(2, charge + 1);
        let pts = 10 * Math.min(5, combo);
        score += pts;
        spark(px, o.y, green);
        tone(490 + (combo % 5) * 85);
        say("+" + pts + " pts  ·  ×" + Math.min(combo, 5), green);
        updateHud();
        if (cargo === goal) pulse();
      }
      let redraw = 0;
      function tick(dt) {
        if (mode !== "drive" && mode !== "pulse") return;
        elapsed += dt;
        if (elapsed > noticeUntil) message.hidden = true;
        if (mode === "pulse") {
          phase += dt * (lowMotion ? 1.55 : isBoss ? 3.2 : 2.5);
        } else {
          let speed = Math.min(
            193,
            115 + index * 9 + Math.min(20, combo * 2) + (isBoss ? 27 : 0),
          );
          const travel = dt * speed;
          miles += travel;
          timer += travel;
          if (timer >= 184) {
            timer -= 184;
            spawn(-45);
          }
          x += (lanes[lane] - x) * Math.min(1, dt * 16);
          if (shield > 0) {
            shield -= dt;
            if (shield <= 0) updateHud();
            else
              siren.querySelector("span").textContent =
                shield.toFixed(1) + " s";
          }
          invincible -= dt;
          flare -= dt;
          for (let o of objects) {
            o.y += travel;
            if (shield > 0 && o.car && o.y > 170) {
              o.gone = true;
              spark(lanes[o.l], o.y, blue);
              continue;
            }
            if (
              o.y > 417 &&
              !o.gone &&
              !o.missed &&
              !o.car &&
              o.kind === target()
            ) {
              combo = 0;
              o.missed = true;
            }
            if (o.y > 526) o.gone = true;
            if (
              !o.gone &&
              Math.abs(o.y - 386) < (o.car ? 46 : 34) &&
              Math.abs(lanes[o.l] - x) < (o.car ? 29 : 38)
            ) {
              if (
                o.car &&
                lane !== o.l &&
                Math.abs(lanes[o.l] - x) > 12 &&
                o.y < 377
              )
                continue;
              o.gone = true;
              hit(o);
              if (mode !== "drive") break;
            }
          }
          objects = objects.filter((o) => !o.gone);
          for (let p of particles) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= dt;
          }
          particles = particles.filter((p) => p.life > 0);
        }
        redraw += dt;
        if (redraw >= 1 / 35 || mode === "lost") {
          redraw %= 1 / 35;
          draw();
        }
      }
      resetRoad();
      mode = "parked";
      overlay(
        isBoss ? "Emergency convoy" : "Pulse Run",
        esc(chapter) +
          " · " +
          route.length +
          " rescues<br><br>Collect mint kits. Dodge traffic and amber decoys. Two kits charge your siren. Time the pulse to finish each stop.",
        "Start engine",
        () => {
          $("#overlay").remove();
          mode = "drive";
          animate(tick);
        },
      );
    }

