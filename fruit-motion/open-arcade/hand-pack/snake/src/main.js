/**
 * Composition root.
 *
 * Two clocks run here and they are deliberately separate. The game steps on an
 * interval that shortens with the score, because that is the difficulty curve.
 * The camera is read on its own slower schedule, because a gesture does not
 * change in sixteen milliseconds and reading every frame would spend the whole
 * budget on segmentation.
 *
 * The keyboard is not a fallback that gets switched off when the camera works.
 * It is always live. A game that can only be played by people with a working
 * webcam, good light and a plain background is a demo, not a game.
 *
 * @module main
 */

import { read } from "./core/pipeline.js";
import { createStabiliser } from "./core/gesture.js";
import { createGame, start, step, stepInterval, togglePause, turn } from "./core/snake.js";
import { createBoard } from "./ui/board.js";
import { createCamera } from "./ui/camera.js";
import { createOverlay } from "./ui/overlay.js";

/** How often the camera is read, in milliseconds. */
const VISION_INTERVAL = 70;
const BEST_KEY = "heyson.open-arcade.snake.best";

/** @type {Record<string, import("./core/snake.js").Direction>} */
const KEYS = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right",
  W: "up", S: "down", A: "left", D: "right"
};

const element = (/** @type {string} */ id) => {
  const found = document.getElementById(id);
  if (!found) throw new Error(`missing element: #${id}`);
  return found;
};

const board = createBoard(/** @type {HTMLCanvasElement} */ (element("board")));
const camera = createCamera(/** @type {HTMLVideoElement} */ (element("feed")));
const overlay = createOverlay(/** @type {HTMLCanvasElement} */ (element("vision")), camera.size);
const stabiliser = createStabiliser({ agreeFrames: 3, cooldownMs: 260 });

let game = createGame({ cols: 24, rows: 18, best: readBest() });
let lastStep = 0;
let lastVision = 0;
let showTracking = true;
/** @type {import("./core/pipeline.js").Reading|null} */
let reading = null;

wire();
render();
requestAnimationFrame(tick);

function wire() {
  element("startBtn").addEventListener("click", () => {
    if (game.phase === "over") game = createGame({ cols: 24, rows: 18, best: game.best });
    game = start(game);
    stabiliser.reset();
    render();
  });

  element("visionBtn").addEventListener("click", toggleCamera);
  // Integration: on-screen fallback and stop camera when leaving or hiding.
  document.querySelectorAll("[data-direction]").forEach(b => b.addEventListener("click", () => {
    if (game.phase === "ready" || game.phase === "over") game = restartOrStart();
    game = turn(game, b.dataset.direction);
    render();
  }));
  element("touchPause").addEventListener("click", () => {
    game = game.phase === "ready" || game.phase === "over" ? restartOrStart() : togglePause(game);
    render();
  });
  function suspend() {
    camera.stop();
    reading = null;
    const b = element("visionBtn");
    b.disabled = false; b.textContent = "打开摄像头"; b.setAttribute("aria-pressed", "false");
    element("reading").hidden = true;
    element("cameraNote").hidden = false; element("cameraNote").textContent = "摄像头已关闭，继续时请重新开启。";
    overlay.draw(null, null, false);
    if (game.phase === "playing") game = togglePause(game);
    render();
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) suspend(); });
  window.addEventListener("pagehide", suspend);

  /** @type {HTMLInputElement} */ (element("debugToggle")).addEventListener("change", (event) => {
    showTracking = /** @type {HTMLInputElement} */ (event.target).checked;
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === " ") {
      event.preventDefault();
      game = game.phase === "ready" || game.phase === "over" ? restartOrStart() : togglePause(game);
      render();
      return;
    }

    const direction = KEYS[event.key];
    if (!direction) return;
    event.preventDefault();
    if (game.phase === "ready") game = start(game);
    game = turn(game, direction);
    render();
  });
}

/**
 * @returns {import("./core/snake.js").GameState}
 */
function restartOrStart() {
  if (game.phase === "over") return start(createGame({ cols: 24, rows: 18, best: game.best }));
  return start(game);
}

async function toggleCamera() {
  const button = /** @type {HTMLButtonElement} */ (element("visionBtn"));
  const note = element("cameraNote");

  if (camera.running) {
    camera.stop();
    reading = null;
    button.textContent = "打开摄像头";
    button.setAttribute("aria-pressed", "false");
    element("reading").hidden = true;
    note.hidden = false;
    note.textContent = "摄像头关闭。请开启相机或用触屏方向键。";
    overlay.draw(null, null, false);
    return;
  }

  button.disabled = true;
  button.textContent = "等待授权…";
  const result = await camera.start();
  button.disabled = false;

  if (!result.ok) {
    button.textContent = "打开摄像头";
    note.hidden = false;
    note.textContent = result.reason;
    return;
  }

  button.textContent = "关闭摄像头";
  button.setAttribute("aria-pressed", "true");
  element("reading").hidden = false;
  note.hidden = true;
}

/**
 * @param {number} now
 */
function tick(now) {
  if (camera.running && now - lastVision >= VISION_INTERVAL) {
    lastVision = now;
    const frame = camera.grab();
    if (frame) {
      reading = read(frame);
      overlay.draw(frame, reading, showTracking);
      showReading(reading);

      const intent = stabiliser.push(reading.gesture, now);
      if (intent === "pause") {
        if (game.phase === "playing" || game.phase === "paused") game = togglePause(game);
      } else if (intent) {
        if (game.phase === "ready") game = start(game);
        game = turn(game, intent);
      }
    }
  }

  if (game.phase === "playing" && now - lastStep >= stepInterval(game.score)) {
    lastStep = now;
    const before = game.phase;
    game = step(game);
    if (before === "playing" && game.phase === "over") saveBest(game.best);
    render();
  }

  board.draw(game);
  requestAnimationFrame(tick);
}

/**
 * @param {import("./core/pipeline.js").Reading} current
 */
function showReading(current) {
  element("gestureName").textContent = ({none:"未识别到手",left:"向左",right:"向右",up:"向上",down:"向下",pause:"暂停"})[current.gesture] || current.gesture;
  element("fingerCount").textContent =
    current.gesture === "none" ? "请把手伸近镜头" : `${current.fingers} 根手指`;
}

function render() {
  element("score").textContent = String(game.score);
  element("best").textContent = String(game.best);
  element("liveScore").textContent = `score ${game.score}, best ${game.best}`;

  const overlayBox = element("overlay");
  const kicker = element("overlayKicker");
  const title = element("overlayTitle");
  const body = element("overlayBody");
  const button = /** @type {HTMLButtonElement} */ (element("startBtn"));

  if (game.phase === "playing") {
    overlayBox.hidden = true;
    return;
  }

  overlayBox.hidden = false;

  if (game.phase === "ready") {
    kicker.textContent = "准备";
    title.textContent = "手势贪吃蛇";
    body.textContent = "1 根向左，2 根向右，3 根向上，握拳向下，张开手掌暂停。";
    button.textContent = "开始";
  } else if (game.phase === "paused") {
    kicker.textContent = "暂停";
    title.textContent = "暂停啦";
    body.textContent = "张开手掌或点击继续按钮。";
    button.textContent = "继续";
  } else {
    kicker.textContent = "再来一次";
    title.textContent = `${game.score} 分`;
    body.textContent = game.score >= game.best && game.score > 0 ? "新纪录！" : `最高分：${game.best}。`;
    button.textContent = "再玩一次";
  }
}

/** @returns {number} */
function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

/** @param {number} best */
function saveBest(best) {
  try {
    localStorage.setItem(BEST_KEY, String(best));
  } catch {
    // Private browsing, or site data blocked. The score still counts today.
  }
}
