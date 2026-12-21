// Home-specific decoration is independent of the player clock.
(() => {
  const q = (id) => document.getElementById(id);
  const hero = document.querySelector("#home .hero");
  if (window.cover)
    hero.style.setProperty("--cover", 'url("' + window.cover + '")');
  const paths = [
    "M3 17q5 0 7-4l2-6 5 5 4 2v4a2 2 0 0 1-2 2H3zM4 17h15M3 11h4M5 7h3",
    "M2 12h5l3-8 4 16 3-8h5",
    "M5 6v12M8 8v8M16 8v8M19 6v12M8 12h8M2 12h3M19 12h3",
    "M19 13a8 8 0 1 1-8-8 8 8 0 0 1 8 8ZM9 2h4M11 9v4l3 2M17 7l2-2",
    "M4 16C4 8 11 6 20 4c0 11-4 16-12 15M3 21l12-10",
    "M2 10h11a3 3 0 1 0-3-3M4 14h14a3 3 0 1 1-3 3M17 10h2a2 2 0 1 0-2-2",
    "M17 5a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM6 10l3-3 5 1 3 4h4M14 8l-4 6 5 2-1 6M10 14l-3 4H2",
    "M3 6h5m4 0h9M3 12h10m4 0h4M3 18h4m4 0h10M8 4v4M17 10v4M7 16v4",
  ];
  const wave = document.querySelector(".waveform");
  [6, 10, 18, 13, 22, 9, 15, 8, 11, 21, 16, 7, 12, 17, 10, 6].forEach((h) => {
    const bar = document.createElement("i");
    bar.style.height = h + "px";
    wave.appendChild(bar);
  });
  function decorate() {
    for (const id of ["sets", "dur", "place"]) {
      q(id)
        .querySelectorAll("button")
        .forEach((button, i) => {
          button.setAttribute("aria-pressed", button.classList.contains("on"));
          if (id === "sets" && button.querySelector("i")) {
            const icon = button.querySelector("i");
            icon.removeAttribute("style");
            icon.innerHTML =
              '<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="' +
              paths[i] +
              '"/></svg>';
          }
        });
    }
    const atHome = q("place").lastElementChild.classList.contains("on");
    q("goalTitle").textContent = atHome ? "户外慢跑" : "通勤骑行";
    q("goalValue").textContent = atHome
      ? "一次 20 分钟示例"
      : "单程 25 分钟示例";
    if (window.appliedMoveGoal)
      q("goalValue").textContent = "参考 " + window.appliedMoveGoal + " 分钟";
  }
  new MutationObserver(decorate).observe(q("sets"), { childList: true });
  new MutationObserver(() => {
    wave.classList.toggle("playing", q("listen").textContent.includes("停止"));
  }).observe(q("listen"), { childList: true });
})();
