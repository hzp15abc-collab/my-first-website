/**
 * Step four: turn a shape into an intention.
 *
 * Counting valleys gives fingers, fingers give a gesture, and a gesture gives a
 * direction. The step that needs care is not the counting, it is the stability:
 * a camera delivers thirty noisy readings a second, and a snake that changes
 * direction on every one of them is unplayable. So a gesture has to be agreed on
 * for several consecutive frames before it counts, and a direction cannot fire
 * again until a cooldown has passed.
 *
 * @module core/gesture
 */

/**
 * @typedef {"fist"|"one"|"two"|"three"|"four"|"open"|"none"} Gesture
 * @typedef {"up"|"down"|"left"|"right"|"pause"|null} Intent
 */

/**
 * What each hand shape asks for. One and two fingers are the easiest shapes to
 * hold steadily, so they take left and right, which a player uses most.
 *
 * @type {Record<Gesture, Intent>}
 */
export const INTENTS = Object.freeze({
  one: "left",
  two: "right",
  three: "up",
  four: "up",
  fist: "down",
  open: "pause",
  none: null
});

/**
 * A fist and a single raised finger both show zero valleys, so the valley count
 * alone cannot separate them. Reach does: the distance from the centre of the
 * hand to its furthest point, measured against the radius of a disc of the same
 * area. A fist is nearly that disc and scores near one. A finger sticking out of
 * a fist pushes the furthest point well past it.
 *
 * @param {number} maxRadius Furthest contour point from the centroid.
 * @param {number} area      Blob area in pixels.
 * @returns {number}
 */
export function reachRatio(maxRadius, area) {
  if (area <= 0) return 0;
  const equivalentRadius = Math.sqrt(area / Math.PI);
  return maxRadius / equivalentRadius;
}

/**
 * How many fingers are up.
 *
 * @param {object} input
 * @param {number} input.defects   Valleys that passed the depth and angle tests.
 * @param {number} input.maxRadius
 * @param {number} input.area
 * @param {number} [input.reachThreshold]
 * @returns {number} 0 to 5
 */
export function countFingers(input) {
  const threshold = input.reachThreshold ?? 1.6;

  if (input.defects > 0) {
    // Four valleys is a fully open hand, and five is noise on the outline.
    return Math.min(5, input.defects + 1);
  }

  return reachRatio(input.maxRadius, input.area) >= threshold ? 1 : 0;
}

/**
 * @param {number} fingers
 * @returns {Gesture}
 */
export function gestureFor(fingers) {
  switch (fingers) {
    case 0: return "fist";
    case 1: return "one";
    case 2: return "two";
    case 3: return "three";
    case 4: return "four";
    case 5: return "open";
    default: return "none";
  }
}

/**
 * The stabiliser.
 *
 * Two independent guards, because they fix two different problems. Agreement
 * across frames rejects a single misread frame, which is what makes the reading
 * trustworthy. The cooldown stops a held gesture from firing over and over,
 * which is what makes it playable. A gesture that changes still has to win the
 * agreement vote, so switching direction stays responsive.
 *
 * @param {{ agreeFrames?: number, cooldownMs?: number }} [options]
 */
export function createStabiliser(options = {}) {
  const agreeFrames = options.agreeFrames ?? 3;
  const cooldownMs = options.cooldownMs ?? 300;

  /** @type {Gesture} */
  let candidate = "none";
  let agreed = 0;
  /** @type {Gesture} */
  let committed = "none";
  let lastFired = -Infinity;

  return {
    /**
     * @param {Gesture} gesture What this frame saw.
     * @param {number} now Milliseconds, from any monotonic clock.
     * @returns {Intent} The direction to act on, or null.
     */
    push(gesture, now) {
      if (gesture === candidate) agreed += 1;
      else {
        candidate = gesture;
        agreed = 1;
      }

      if (agreed < agreeFrames) return null;
      if (candidate === "none") return null;

      // A held gesture repeats, but only as fast as the cooldown allows. A new
      // gesture fires the moment it is believed.
      const isNew = candidate !== committed;
      if (!isNew && now - lastFired < cooldownMs) return null;

      committed = candidate;
      lastFired = now;
      return INTENTS[candidate];
    },

    /** For tests and for restarting a round. */
    reset() {
      candidate = "none";
      agreed = 0;
      committed = "none";
      lastFired = -Infinity;
    },

    get state() {
      return { candidate, agreed, committed };
    }
  };
}
