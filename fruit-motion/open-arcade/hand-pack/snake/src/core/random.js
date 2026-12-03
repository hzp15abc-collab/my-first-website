/**
 * A seeded random number generator.
 *
 * `Math.random` cannot be seeded, so a game that uses it cannot be replayed and
 * a test that uses it cannot assert where the food landed. This is mulberry32:
 * one multiply, a few shifts, and a period long enough that no round of snake
 * will ever reach the end of it.
 *
 * @module core/random
 */

/**
 * @param {number} seed
 * @returns {() => number} values in [0, 1)
 */
export function createRandom(seed) {
  let state = seed >>> 0;

  return function random() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
