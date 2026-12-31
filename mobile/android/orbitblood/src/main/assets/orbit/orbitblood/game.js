    const types = ["O−", "A−", "B−", "AB−", "O+", "A+", "B+", "AB+"];
    function blood() {
      $("#play").innerHTML = '<div class="panel">' + art(3) + "</div>";
      let rounds = 0,
        correct = 0,
        streak = 0;
      function deal() {
        const card = focusDeck[rounds % focusDeck.length];
        quiz(card, "Lab challenge · +20 points", (bonus) => {
          if (bonus) score += 20;
          matchBlood();
        });
      }
      let lastRecipient;
      function matchBlood() {
        let recipient = lastRecipient ?? pick(7),
          right = shuffle(
            types.map((_, i) => i).filter((i) => (i & recipient) === i),
          )[0];
        let wrong = shuffle(
          types.map((_, i) => i).filter((i) => (i & recipient) !== i),
        );
        let options = shuffle([right, ...wrong.slice(0, 3)]);
        $("#play").innerHTML =
          hud(
            "Round " + ++rounds + "/" + Math.min(10, focusDeck.length),
            score + " pts",
          ) +
          '<div class="panel"><small>Recipient</small><div>' +
          svg(bag()).replace("<svg", '<svg style="height:100px"') +
          "</div><h1>" +
          types[recipient] +
          '</h1></div><h2 class="center">Which red cells match?</h2><p class="hint">Use ABO and RhD only. This is a study game.<br>Real transfusions require compatibility testing.</p><div class="grid">' +
          options
            .map(
              (i) =>
                '<button class="bag">' + svg(bag()) + types[i] + "</button>",
            )
            .join("") +
          '</div><div id="reason"></div>';
        all(".bag").forEach(
          (b, j) =>
            (b.onclick = () => {
              let ok = options[j] === right;
              if (ok) {
                correct++;
                score += 10 + 5 * streak++;
                tone(790);
              } else {
                streak = 0;
                score -= 10;
                tone(155);
              }
              $("#b").textContent = score + " pts";
              all(".bag").forEach((el, k) => {
                el.disabled = true;
                if (options[k] === right) {
                  el.style.background = "#146a61";
                  el.style.opacity = 1;
                }
              });
              let mismatch = ["A", "B", "RhD"]
                .filter((_, k) => options[j] & ~recipient & (1 << k))
                .join(", ");
              $("#reason").innerHTML =
                '<p class="hint">' +
                (ok
                  ? "Correct! " +
                    types[right] +
                    " adds no new A, B or RhD antigens."
                  : "−10 pts · Mismatch for " +
                    mismatch +
                    ". Choose " +
                    types[right] +
                    " here.") +
                '</p><button class="cta">' +
                (!ok
                  ? "Retry recipient"
                  : rounds === Math.min(10, focusDeck.length)
                    ? "Results"
                    : "Next recipient") +
                "</button>";
              lastRecipient = ok ? null : recipient;
              $("#reason button").onclick = () =>
                !ok
                  ? (rounds--, matchBlood())
                  : rounds === Math.min(10, focusDeck.length)
                    ? finish(
                        correct + " / " + rounds + " correct",
                        "Red cell matching",
                      )
                    : deal();
              $("#reason").scrollIntoView({ block: "nearest" });
            }),
        );
        window.scrollTo(0, 0);
      }
      deal();
    }
