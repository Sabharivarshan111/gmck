    function links() {
      let seen = 0,
        mistakes = 0,
        correct = 0;
      const termSet = Array.from(
        new Map(focusDeck.map((d) => [d.a.toLowerCase(), d])).values(),
      );
      const total = Math.min(12, termSet.length);
      function round() {
        const cards = termSet.slice(seen, Math.min(seen + 6, total));
        let choices = shuffle([
          ...cards,
          ...Array.from(
            new Map(
              deck
                .filter(
                  (d) =>
                    !cards.some((c) => c.a.toLowerCase() === d.a.toLowerCase()),
                )
                .map((d) => [d.a.toLowerCase(), d]),
            ).values(),
          ).slice(0, 6 - cards.length),
        ]);
        let combo = 0;
        $("#play").innerHTML =
          hud("", "0 pts") +
          '<div id="pairing" class="panel"></div><div id="matches"></div><div id="explain" class="card"></div>';
        $("#matches").innerHTML = choices
          .map((o) => "<button>" + esc(o.a) + "</button>")
          .join("");
        function turn() {
          const current = termSet[seen];
          $("#pairing").innerHTML =
            "<span>" +
            esc(subject.toUpperCase()) +
            '</span><div class="fact">' +
            esc(current.q) +
            "</div>";
          $("#a").textContent = "Link " + (seen + 1) + " / " + total;
          $("#b").textContent = score + " pts";
          $("#explain").innerHTML =
            "<p>Connect the clue to its term. Each linked term leaves the board.</p>";
          const buttons = all("#matches button");
          buttons.forEach((b, i) => {
            if (b.classList.contains("found")) return;
            b.className = "";
            b.disabled = false;
            b.onclick = () => {
              const ok = choices[i] === current;
              recordAnswer(current, ok);
              if (ok) {
                correct++;
                score += 20 + 5 * combo++;
                tone(680 + 40 * combo);
              } else {
                mistakes++;
                score -= 10;
                combo = 0;
                tone(140);
                b.className = "wrong";
              }
              buttons.forEach((el, k) => {
                el.disabled = true;
                if (choices[k] === current) el.className = "found";
              });
              seen++;
              $("#b").textContent = score + " pts";
              $("#explain").innerHTML =
                '<b style="color:var(--pop)">' +
                (ok
                  ? "Linked · " + combo + " in a row"
                  : "−10 pts · Correct answer · " + esc(current.a)) +
                "</b><p>" +
                esc(current.why) +
                '</p><button id="nextLink" class="cta">' +
                (seen === total
                  ? "See results"
                  : seen % 6 === 0
                    ? "New board"
                    : "Next clue") +
                "</button>";
              $("#nextLink").onclick = () => {
                window.scrollTo(0, 0);
                if (seen === total)
                  finish(
                    mistakes ? "Board complete" : "Perfect links",
                    correct + " of " + total + " correct",
                  );
                else if (seen % 6 === 0) round();
                else turn();
              };
              $("#nextLink").scrollIntoView({ block: "nearest" });
            };
          });
        }
        turn();
      }
      round();
    }

