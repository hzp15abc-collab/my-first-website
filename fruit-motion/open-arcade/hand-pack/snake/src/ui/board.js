/**
 * Drawing the game.
 *
 * Nothing here knows the rules. It takes a state and paints it, which is what
 * lets the rules be tested without a canvas and the canvas be changed without
 * touching the rules.
 *
 * @module ui/board
 */

const GROUND = "#0b0f0c";
const GRID = "rgba(126, 242, 154, 0.07)";
const SNAKE = "#7ef29a";
const HEAD = "#d9ffe6";
const FOOD = "#ff5d73";

/**
 * @param {HTMLCanvasElement} canvas
 */
export function createBoard(canvas) {
  const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));

  /**
   * @param {import("../core/snake.js").GameState} state
   */
  function draw(state) {
    const cell = Math.floor(Math.min(canvas.width / state.cols, canvas.height / state.rows));
    const originX = Math.floor((canvas.width - cell * state.cols) / 2);
    const originY = Math.floor((canvas.height - cell * state.rows) / 2);

    context.fillStyle = GROUND;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.strokeStyle = GRID;
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 0; x <= state.cols; x += 1) {
      context.moveTo(originX + x * cell + 0.5, originY);
      context.lineTo(originX + x * cell + 0.5, originY + state.rows * cell);
    }
    for (let y = 0; y <= state.rows; y += 1) {
      context.moveTo(originX, originY + y * cell + 0.5);
      context.lineTo(originX + state.cols * cell, originY + y * cell + 0.5);
    }
    context.stroke();

    // Food pulses, because a still dot on a grid of still dots is hard to find.
    const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 220);
    const inset = cell * (0.18 + 0.06 * pulse);
    context.fillStyle = FOOD;
    context.beginPath();
    context.arc(
      originX + state.food.x * cell + cell / 2,
      originY + state.food.y * cell + cell / 2,
      cell / 2 - inset,
      0,
      Math.PI * 2
    );
    context.fill();

    state.snake.forEach((segment, index) => {
      const x = originX + segment.x * cell;
      const y = originY + segment.y * cell;
      const pad = index === 0 ? 1 : 2;

      context.fillStyle = index === 0 ? HEAD : SNAKE;
      // The body fades along its length, so which end is the head is obvious at
      // a glance rather than only when it moves.
      context.globalAlpha = index === 0 ? 1 : Math.max(0.35, 1 - index / (state.snake.length + 6));
      context.fillRect(x + pad, y + pad, cell - pad * 2, cell - pad * 2);
      context.globalAlpha = 1;
    });
  }

  return { draw };
}
