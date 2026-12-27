    function portrait(i) {
      const skin = ["#dc9063", "#ffcb99", "#99593c", "#ffceaa"][i];
      const hair = ["#412844", "#b75e47", "#291f36", "#726c89"][i];
      const cloth = ["#5eddd9", "#bd9afa", "#ff9985", "#85aafe"][i];
      let detail = "";
      if (i === 0) detail = dot(109, 31, 13, hair);
      if (i === 1)
        detail =
          '<path d="M60 47h18v10q-8 9-18 0ZM82 47h18v10q-8 9-18 0ZM78 51h4" fill="none" stroke="#47304e" stroke-width="2.5"/>';
      if (i === 2)
        detail = Array.from({ length: 6 }, (_, j) =>
          dot(
            80 + 24 * Math.cos(3.42 + 0.51 * j),
            53 + 30 * Math.sin(3.42 + 0.51 * j),
            11,
            hair,
          ),
        ).join("");
      if (i === 3)
        detail = '<path d="M70 31Q80 11 100 30Q92 42 70 31" fill="#b0accf"/>';
      return svg(
        rect(14, 24, 132, 88, 18, "#9d96c6") +
          rect(18, 27, 124, 81, 16, "#dfdaf5") +
          rect(25, 33, 110, 52, 18, "#fff4e8") +
          face(skin, hair) +
          detail +
          rect(12, 74, 136, 41, 12, cloth) +
          rect(14, 75, 132, 7, 4, "#ffffff70") +
          rect(30, 90, 100, 8, 4, "#18113f19") +
          dot(41, 81, 7, skin) +
          dot(119, 81, 7, skin) +
          rect(9, 101, 142, 16, 7, "#e4dff9") +
          rect(53, 106, 54, 6, 3, "#9b9bc2"),
        "0 0 160 122",
      );
    }
    function night() {
      const cards = Array.from(
        { length: 12 },
        (_, i) => focusDeck[i % focusDeck.length],
      );
      const stages = ["Evening rounds", "Midnight rounds", "Dawn rounds"];
      const ward = document.querySelector("#play");
      let index = 0,
        correct = 0,
        lives = 3,
        streak = 0,
        bonus = 0,
        answered = false,
        beds = [];
      const total = isBoss ? 12 : Math.min(12, Math.max(4, focusDeck.length));
      const stage = () => Math.floor(index / 4);
      const clock = () => [15, 12, 9][stage()];
      ward.innerHTML =
        "<style>" +
        "#rounds{border-radius:22px;overflow:hidden;background:#1b2039;margin-bottom:12px}" +
        "#skyline{position:relative;padding:14px 15px;display:flex;flex-direction:column;justify-content:center;min-height:82px;isolation:isolate;background:linear-gradient(120deg,#271d4b,var(--sky))}" +
        "#skyline svg{position:absolute;height:100%;right:0;bottom:0;z-index:-2}" +
        '#skyline:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#251f48 28%,transparent 85%);z-index:-1}' +
        "#skyline strong{font-size:clamp(17px,4.8vw,21px)}" +
        "#chart{padding:14px 16px;font-size:clamp(16px,4.4vw,19px);line-height:1.35;overflow-wrap:anywhere}" +
        "#chart .row{margin-bottom:7px;font-size:13px;color:#c8c6eb}" +
        "#wardtimer{height:5px;background:#363958}#wardtimer div{background:#ffcd86;height:100%;transform-origin:left}" +
        "#wardbeds{gap:10px}#wardbeds button{padding:7px 7px 12px;border:1px solid #474563;border-radius:19px;background:linear-gradient(155deg,#393454,#1d223a);display:flex;flex-direction:column;align-items:center}" +
        "#wardbeds svg{height:clamp(65px,13dvh,112px);width:100%;margin-bottom:6px}" +
        "#wardbeds b{font-size:clamp(14px,3.9vw,17px);overflow-wrap:anywhere;width:100%;margin:auto 0;line-height:1.18}" +
        "#wardbeds .matched{background:#143c42;border-color:#65f2cd;color:#a4ffe7;opacity:1}" +
        "#wardbeds .missed{background:#59253f;border-color:#f8909e;color:#ffc6d7;opacity:1}" +
        "#review{margin-top:12px}#review p{color:#e8e8fa;margin-top:6px}" +
        "@media(max-height:700px){#skyline{min-height:62px;padding:8px 13px}#chart{padding:10px 12px}#wardbeds svg{height:68px}}" +
        '</style><div id="rounds"><div id="skyline"></div><div id="chart"><div class="row"><span id="chartnum"></span><span id="lives"></span></div><div id="clue"></div></div><div id="wardtimer"><div></div></div></div><div class="grid" id="wardbeds"></div>' +
        '<div id="review" aria-live="polite"></div>' +
        hud("0 pts", "Bonus +15");
      function show() {
        answered = false;
        bonus = clock();
        const round = stage();
        const sun = [32, 21, 49][round];
        const sky = $("#skyline");
        if (index % 4 === 0) {
          sky.style.setProperty(
            "--sky",
            ["#ae507e", "#47349c", "#c76d59"][round],
          );
          sky.innerHTML =
            svg(
              Array.from({ length: 17 }, (_, j) =>
                dot(
                  (j * 43) % 210,
                  (j * 73) % 61,
                  (j % 3) * 0.5 + 0.5,
                  "#ffffff8f",
                ),
              ).join("") +
                dot(161, sun, 27, "#ffd49c27") +
                dot(161, sun, 17, "#ffe9ab") +
                Array.from({ length: 10 }, (_, j) => {
                  const y = 42 + ((j * 19) % 26);
                  return (
                    rect(22 * j, y, 24, 48, 1, "#30264e") +
                    Array.from({ length: 6 }, (_, k) =>
                      rect(
                        22 * j + 4 + (k % 3) * 6,
                        y + 5 + Math.floor(k / 3) * 9,
                        3,
                        4,
                        0.5,
                        (j + k) % 3 ? "#ffd88b" : "#655487",
                      ),
                    ).join("")
                  );
                }).join("") +
                rect(57, 28, 48, 61, 3, "#332552") +
                rect(78, 34, 6, 18, 1, "#ff758c") +
                rect(72, 40, 18, 6, 1, "#ff758c"),
              "0 0 220 82",
            ) +
            "<small>Ward " +
            (round + 1) +
            " / 3</small><strong>" +
            stages[round] +
            "</strong>";
        }
        $("#chartnum").textContent = "Chart " + (index + 1) + " / " + total;
        $("#lives").textContent =
          lives + " " + (lives === 1 ? "life" : "lives");
        $("#clue").textContent = cards[index].q;
        $("#wardtimer div").style.transform = "scaleX(1)";
        $("#b").textContent = "Bonus +" + clock();
        beds = shuffle([cards[index], ...distractors(cards[index], 3)]);
        $("#wardbeds").innerHTML = beds
          .map(
            (c, i) =>
              "<button>" + portrait((i + round) % 4) + "<b></b></button>",
          )
          .join("");
        all("#wardbeds button").forEach((b, i) => {
          b.querySelector("b").textContent = beds[i].a;
          b.onclick = () => match(i);
        });
        $("#review").innerHTML =
          '<p class="center">Tap the bed with the matching answer.</p>';
        window.scrollTo(0, 0);
      }
      function match(i) {
        if (answered || paused || !active || ended) return;
        answered = true;
        const card = cards[index],
          right = beds[i] === card;
        recordAnswer(card, right);
        let points = 0;
        if (right) {
          correct++;
          points = 20 + Math.ceil(bonus) + Math.min(20, streak * 5);
          score += points;
          streak++;
          tone(550 + Math.min(6, streak) * 72);
        } else {
          lives--;
          score -= 10;
          streak = 0;
          tone(155);
        }
        $("#lives").textContent =
          lives + " " + (lives === 1 ? "life" : "lives");
        $("#a").textContent = score + " pts";
        $("#b").textContent = streak + " in a row";
        all("#wardbeds button").forEach((b, j) => {
          b.disabled = true;
          if (beds[j] === card) b.classList.add("matched");
          else if (i === j) b.classList.add("missed");
        });
        const over = !lives || index + 1 === total;
        const review = $("#review");
        review.innerHTML =
          '<div class="card"><strong></strong><p></p><button class="cta">' +
          (over
            ? "View results"
            : (index + 1) % 4
              ? "Next chart"
              : "Enter next ward") +
          "</button></div>";
        review.querySelector("strong").textContent = right
          ? "Matched! +" + points + " pts"
          : "−10 pts · Correct answer · " + card.a;
        review.querySelector("strong").style.color = right
          ? "#7af5d6"
          : "#ffa6b5";
        review.querySelector("p").textContent = card.why;
        review.querySelector("button").onclick = () => {
          index++;
          if (over)
            finish(
              lives ? "Shift complete" : "Shift ended",
              correct + " of " + index + " charts matched",
            );
          else show();
        };
        review.scrollIntoView({ block: "nearest" });
      }
      show();
      overlay(
        "Night Shift",
        "Match charts to beds before the shift ends. Earn speed bonuses and streak points. Three mistakes end your shift.",
        "Clock in",
        () => {
          $("#overlay").remove();
          animate((dt) => {
            if (answered || bonus <= 0) return;
            const before = Math.ceil(bonus);
            bonus = Math.max(0, bonus - dt);
            if (before !== Math.ceil(bonus))
              $("#b").textContent = "Bonus +" + Math.ceil(bonus);
            $("#wardtimer div").style.transform =
              "scaleX(" + bonus / clock() + ")";
          });
        },
      );
    }

