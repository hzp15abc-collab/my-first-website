/**
 * The whole vision pipeline, in one call.
 *
 *   pixels -> skin mask -> clean -> largest blob -> contour -> hull
 *          -> valleys -> finger count -> gesture
 *
 * Composing it here rather than in the view has one purpose: a frame of pixels
 * can be handed to this function in Node, with no camera and no canvas, and the
 * gesture it produces can be asserted. Every test in `test/pipeline.test.js`
 * does exactly that, against hands drawn as rectangles.
 *
 * It also returns the intermediate shapes, because the debug overlay draws them
 * and because a pipeline you cannot see inside is a pipeline you cannot tune.
 *
 * @module core/pipeline
 */

import { clean, segment } from "./segment.js";
import { largestBlob, traceContour } from "./blob.js";
import { convexHull, distance, findDefects } from "./hull.js";
import { countFingers, gestureFor } from "./gesture.js";

/**
 * @typedef {import("./hull.js").Point} Point
 * @typedef {import("./gesture.js").Gesture} Gesture
 */

/**
 * @typedef {object} Reading
 * @property {Gesture} gesture
 * @property {number} fingers
 * @property {number} area
 * @property {{ x: number, y: number }|null} centre  Centroid, normalised to 0..1.
 * @property {Point[]} contour
 * @property {Point[]} hull
 * @property {import("./hull.js").Defect[]} defects
 * @property {number} confidence  0..1, how much of the frame the hand fills.
 */

/** Below this share of the frame, whatever was found is not a hand held up. */
const MIN_AREA_SHARE = 0.01;

/** @type {Reading} */
const NOTHING = Object.freeze({
  gesture: "none",
  fingers: 0,
  area: 0,
  centre: null,
  contour: [],
  hull: [],
  defects: [],
  confidence: 0
});

/**
 * @param {import("./segment.js").Frame} frame
 * @param {object} [options]
 * @param {number} [options.minDepth]     Valley depth, in pixels at frame scale.
 * @param {number} [options.maxAngle]
 * @param {number} [options.reachThreshold]
 * @param {number} [options.cleanRounds]
 * @returns {Reading}
 */
export function read(frame, options = {}) {
  const { width, height } = frame;
  const pixels = width * height;

  const mask = clean(segment(frame), width, height, options.cleanRounds ?? 1);
  const blob = largestBlob(mask, width, height, Math.floor(pixels * MIN_AREA_SHARE));
  if (!blob) return NOTHING;

  const contour = traceContour(blob.mask, width, height);
  if (contour.length < 8) return NOTHING;

  const hull = convexHull(contour);

  // Valley depth scales with the hand, not with the frame. A hand close to the
  // camera has deeper gaps between its fingers in absolute pixels than the same
  // hand further away, and a fixed threshold would count fingers on one and not
  // the other.
  const span = Math.max(blob.maxX - blob.minX, blob.maxY - blob.minY);
  const minDepth = options.minDepth ?? Math.max(4, span * 0.12);

  const defects = findDefects(contour, hull, { minDepth, maxAngle: options.maxAngle ?? 90 });

  const centre = { x: blob.cx, y: blob.cy };
  let maxRadius = 0;
  for (const point of contour) {
    const radius = distance(point, centre);
    if (radius > maxRadius) maxRadius = radius;
  }

  const fingers = countFingers({
    defects: defects.length,
    maxRadius,
    area: blob.area,
    reachThreshold: options.reachThreshold
  });

  return {
    gesture: gestureFor(fingers),
    fingers,
    area: blob.area,
    centre: { x: blob.cx / width, y: blob.cy / height },
    contour,
    hull,
    defects,
    confidence: Math.min(1, blob.area / (pixels * 0.25))
  };
}
