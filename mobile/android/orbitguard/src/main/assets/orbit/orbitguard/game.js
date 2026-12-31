    function dive() {
      const f = document.createElement("iframe");
      f.title = games[game][0];
      f.className = "world3d";
      f.src =
        "3d/index.html?" +
        "guard" +
        (isBoss ? "&boss" : "");
      $("#play").append(f);
    }
    window.addEventListener("message", (e) => {
      if (
        game < 6 ||
        !$(".world3d") ||
        e.source !== $(".world3d").contentWindow ||
        e.origin !== location.origin ||
        e.data?.type !== "orbit3dWin" ||
        ended
      )
        return;
      ended = true;
      score = Number(e.data.score) || 0;
      $(".world3d").remove();
      resolveLevel();
    });
