    function net() {
      let moves = 0,
        level = 1;
      const neighbor = (i, d) =>
          [i - 4, i % 4 === 3 ? -1 : i + 1, i + 4, i % 4 ? i - 1 : -1][d],
        rotate = (m) => ((m << 1) & 15) | (m >> 3);
      function build() {
        let gates = new Set([5, 10]),
          gateNumber = 0;
        let size = 12 + level * 4,
          tiles = Array(size).fill(0),
          seen = [0];
        while (seen.length < size) {
          let edges = [];
          for (let i of seen)
            for (let d = 0; d < 4; d++) {
              let n = neighbor(i, d);
              if (n >= 0 && n < size && !seen.includes(n))
                edges.push([i, d, n]);
            }
          let [i, d, n] = edges[pick(edges.length)];
          tiles[i] |= 1 << d;
          tiles[n] |= 1 << ((d + 2) % 4);
          seen.push(n);
        }
        let solution = tiles.slice();
        tiles = tiles.map((m) => {
          for (let i = pick(4); i; i--) m = rotate(m);
          return m;
        });
        if (tiles[0] === solution[0]) tiles[0] = rotate(tiles[0]);
        $("#play").innerHTML =
          hud("Circuit " + level + (isBoss ? "/3" : "/1"), "0 turns") +
          '<div id="circuitPrompt"><small>' +
          esc(subject) +
          '</small>Tap pink nodes to unlock the circuit.</div><div class="net"></div><div class="row hud"><span id="lit"></span><button class="mini" id="hint">Hint · +3 turns</button></div><p class="hint">Rotate a tile to carry the signal from the gold node to every neuron.</p>';
        function draw() {
          let lit = new Set([0]);
          for (let i of lit)
            for (let d = 0; d < 4; d++) {
              let n = neighbor(i, d);
              if (tiles[i] & (1 << d) && tiles[n] & (1 << ((d + 2) % 4)))
                lit.add(n);
            }
          $(".net").innerHTML = tiles
            .map((m, i) => {
              let color = lit.has(i) ? "#68ffda" : "#8393b7",
                s = "";
              for (let d = 0; d < 4; d++)
                if (m & (1 << d))
                  s +=
                    '<g transform="rotate(' +
                    d * 90 +
                    ' 40 40)">' +
                    rect(35, -3, 10, 46, 4, color) +
                    "</g>";
              return (
                '<button aria-label="Rotate ' +
                (i + 1) +
                '" class="' +
                (lit.has(i) ? "on" : "") +
                '">' +
                svg(
                  s +
                    dot(40, 40, 16, "#0d2035") +
                    (gates.has(i)
                      ? dot(40, 40, 17, "#ff82a5") +
                        '<text x="40" y="48" font-size="23" fill="#132040" text-anchor="middle">?</text>'
                      : dot(40, 40, 12, i === 0 ? "#ffcb62" : color) +
                        dot(37, 36, 4, "white")),
                  "0 0 80 80",
                ) +
                "</button>"
              );
            })
            .join("");
          all(".net button").forEach(
            (b, i) =>
              (b.onclick = () => {
                if (gates.has(i)) {
                  const card =
                    focusDeck[
                      ((level - 1) * 2 + gateNumber++) % focusDeck.length
                    ];
                  quiz(card, "Unlock a neuron", (ok) => {
                    if (ok) {
                      gates.delete(i);
                      tiles[i] = solution[i];
                      score += 30;
                    } else {
                      gateNumber--;
                      moves += 3;
                    }
                    draw();
                  });
                  return;
                }
                tiles[i] = rotate(tiles[i]);
                moves++;
                tone(330);
                draw();
              }),
          );
          $("#b").textContent = moves + (moves === 1 ? " turn" : " turns");
          $("#lit").textContent = lit.size + " / " + size + " lit";
          if (!gates.size)
            $("#circuitPrompt").textContent = "Unlocked · Connect every neuron";
          if (lit.size === size && !gates.size) {
            score += Math.max(10, size * 10 - moves * 2);
            if (level === (isBoss ? 3 : 1))
              finish("Fully wired", moves + " turns");
            else
              overlay(
                "Circuit online",
                score + " points",
                "Next circuit",
                () => {
                  $("#overlay").remove();
                  level++;
                  build();
                },
              );
          }
        }
        $("#hint").onclick = () => {
          if (gates.size) {
            all(".net button")[[...gates][0]].click();
            return;
          }
          let i = tiles.findIndex((m, i) => solution[i] !== m);
          if (i >= 0) {
            tiles[i] = solution[i];
            moves += 3;
            draw();
          }
        };
        draw();
      }
      build();
    }
