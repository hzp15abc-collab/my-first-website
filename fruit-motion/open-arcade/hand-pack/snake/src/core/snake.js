/**
 * The game.
 *
 * Pure, deterministic and free of any notion of a canvas or a clock. A state
 * goes in, a direction goes in, a new state comes out. Randomness arrives as an
 * argument rather than from `Math.random`, so a whole game can be replayed
 * exactly, which is what makes "it ate itself on the third turn" a test rather
 * than an anecdote.
 *
 * @module core/snake
 */

/**
 * @typedef {{ x: number, y: number }} Cell
 * @typedef {"up"|"down"|"left"|"right"} Direction
 * @typedef {"ready"|"playing"|"paused"|"over"} Phase
 */

/**
 * @typedef {object} GameState
 * @property {Cell[]} snake      Head first.
 * @property {Direction} heading Where it is travelling now.
 * @property {Direction} queued  Where it will travel at the next step.
 * @property {Cell} food
 * @property {number} score
 * @property {number} best
 * @property {Phase} phase
 * @property {number} cols
 * @property {number} rows
 * @property {number} grew       Cells still owed from the last meal.
 */

/** @type {Record<Direction, Cell>} */
const STEPS = Object.freeze({
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 }
});

/** @type {Record<Direction, Direction>} */
const OPPOSITE = Object.freeze({
  up: "down",
  down: "up",
  left: "right",
  right: "left"
});

/** How many cells the snake gains per meal. */
const GROWTH = 3;

/**
 * A new game, centred and pointing right.
 *
 * @param {object} [options]
 * @param {number} [options.cols]
 * @param {number} [options.rows]
 * @param {number} [options.best]
 * @param {() => number} [options.random]
 * @returns {GameState}
 */
export function createGame(options = {}) {
  const cols = options.cols ?? 24;
  const rows = options.rows ?? 18;
  const random = options.random ?? Math.random;

  const startX = Math.floor(cols / 3);
  const startY = Math.floor(rows / 2);
  const snake = [
    { x: startX, y: startY },
    { x: startX - 1, y: startY },
    { x: startX - 2, y: startY }
  ];

  return {
    snake,
    heading: "right",
    queued: "right",
    food: spawnFood(snake, cols, rows, random),
    score: 0,
    best: options.best ?? 0,
    phase: "ready",
    cols,
    rows,
    grew: 0
  };
}

/**
 * Put food on a free cell.
 *
 * Rejection sampling would loop forever once the snake fills the board, so this
 * builds the list of free cells and picks from it. At the board sizes in play
 * that is a few hundred cells, which costs nothing and cannot hang.
 *
 * @param {Cell[]} snake
 * @param {number} cols
 * @param {number} rows
 * @param {() => number} random
 * @returns {Cell}
 */
export function spawnFood(snake, cols, rows, random) {
  const taken = new Set(snake.map((cell) => `${cell.x},${cell.y}`));
  /** @type {Cell[]} */
  const free = [];

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }

  if (free.length === 0) return { x: snake[0].x, y: snake[0].y };
  return free[Math.min(free.length - 1, Math.floor(random() * free.length))];
}

/**
 * Ask the snake to turn.
 *
 * A reversal is refused rather than fatal: a player waving a hand at a camera
 * will produce the opposite of what they meant often enough that killing them
 * for it feels broken. The turn is queued rather than applied, so two turns
 * inside one step cannot fold the snake back through its own neck.
 *
 * @param {GameState} state
 * @param {Direction} direction
 * @returns {GameState}
 */
export function turn(state, direction) {
  if (!(direction in STEPS)) return state;
  if (direction === OPPOSITE[state.heading]) return state;
  if (direction === state.queued) return state;
  return { ...state, queued: direction };
}

/**
 * Advance one step.
 *
 * @param {GameState} state
 * @param {() => number} [random]
 * @returns {GameState}
 */
export function step(state, random = Math.random) {
  if (state.phase !== "playing") return state;

  const heading = state.queued;
  const delta = STEPS[heading];
  const head = { x: state.snake[0].x + delta.x, y: state.snake[0].y + delta.y };

  if (head.x < 0 || head.y < 0 || head.x >= state.cols || head.y >= state.rows) {
    return { ...state, heading, phase: "over", best: Math.max(state.best, state.score) };
  }

  // The tail cell vacates on this same step unless the snake is still growing,
  // so following your own tail is legal. Checking against the whole body would
  // make it fatal, which reads as a bug to anyone who has played this before.
  const body = state.grew > 0 ? state.snake : state.snake.slice(0, -1);
  if (body.some((cell) => cell.x === head.x && cell.y === head.y)) {
    return { ...state, heading, phase: "over", best: Math.max(state.best, state.score) };
  }

  const ate = head.x === state.food.x && head.y === state.food.y;
  const grew = ate ? state.grew + GROWTH : state.grew;

  const snake = [head, ...state.snake];
  if (grew > 0) {
    // Keep the tail this step, spend one of the owed cells.
    return {
      ...state,
      snake,
      heading,
      grew: grew - 1,
      score: ate ? state.score + 1 : state.score,
      food: ate ? spawnFood(snake, state.cols, state.rows, random) : state.food
    };
  }

  snake.pop();
  return {
    ...state,
    snake,
    heading,
    grew: 0,
    score: ate ? state.score + 1 : state.score,
    food: ate ? spawnFood(snake, state.cols, state.rows, random) : state.food
  };
}

/**
 * @param {GameState} state
 * @returns {GameState}
 */
export function start(state) {
  if (state.phase === "playing") return state;
  if (state.phase === "over") return state;
  return { ...state, phase: "playing" };
}

/**
 * @param {GameState} state
 * @returns {GameState}
 */
export function togglePause(state) {
  if (state.phase === "playing") return { ...state, phase: "paused" };
  if (state.phase === "paused") return { ...state, phase: "playing" };
  return state;
}

/**
 * Speed rises with the score, which is what turns a score into a difficulty
 * rather than a counter. The floor stops it becoming unplayable.
 *
 * @param {number} score
 * @returns {number} milliseconds between steps
 */
export function stepInterval(score) {
  return Math.max(70, 200 - score * 4);
}
