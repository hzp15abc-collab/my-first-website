/**
 * Step three: the convex hull of the hand, and the dents in it.
 *
 * A hand with fingers up is a star. Its convex hull is a rubber band stretched
 * around the fingertips, and the gaps between the band and the outline are the
 * valleys between fingers. Count the valleys and you have counted the fingers,
 * without a model, a training set or a megabyte of weights.
 *
 * The hull is Andrew's monotone chain: sort the points, sweep once for the lower
 * boundary and once for the upper, keeping only left turns. It is O(n log n) and
 * about thirty lines, which is why it is here rather than a dependency.
 *
 * @module core/hull
 */

/** @typedef {{ x: number, y: number }} Point */

/**
 * Cross product of OA and OB. Positive when O, A, B turn counter clockwise,
 * zero when the three are in a line. Every decision in this module is this
 * function in disguise.
 *
 * @param {Point} o
 * @param {Point} a
 * @param {Point} b
 * @returns {number}
 */
export function cross(o, a, b) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * Convex hull, counter clockwise, without repeating the first point at the end.
 * Collinear points are dropped, so three points in a line yield the two ends.
 *
 * @param {Point[]} points
 * @returns {Point[]}
 */
export function convexHull(points) {
  if (points.length < 3) return [...points];

  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);

  /** @param {Point[]} source @returns {Point[]} */
  const halfHull = (source) => {
    /** @type {Point[]} */
    const chain = [];
    for (const point of source) {
      while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) {
        chain.pop();
      }
      chain.push(point);
    }
    chain.pop();
    return chain;
  };

  return [...halfHull(sorted), ...halfHull([...sorted].reverse())];
}

/**
 * @param {Point} a
 * @param {Point} b
 * @returns {number}
 */
export function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Perpendicular distance from a point to the line through two others. This is
 * the depth of a valley: how far the outline dips away from the rubber band.
 *
 * @param {Point} point
 * @param {Point} a
 * @param {Point} b
 * @returns {number}
 */
export function distanceToLine(point, a, b) {
  const length = distance(a, b);
  if (length === 0) return distance(point, a);
  return Math.abs(cross(a, b, point)) / length;
}

/**
 * Interior angle at `vertex`, in degrees, between the rays to `a` and `b`.
 *
 * @param {Point} vertex
 * @param {Point} a
 * @param {Point} b
 * @returns {number}
 */
export function angleAt(vertex, a, b) {
  const ax = a.x - vertex.x;
  const ay = a.y - vertex.y;
  const bx = b.x - vertex.x;
  const by = b.y - vertex.y;
  const magnitude = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (magnitude === 0) return 180;
  const cosine = Math.min(1, Math.max(-1, (ax * bx + ay * by) / magnitude));
  return (Math.acos(cosine) * 180) / Math.PI;
}

/**
 * @typedef {object} Defect
 * @property {Point} start   Hull point the valley runs from, a fingertip.
 * @property {Point} end     Hull point it runs to, the next fingertip.
 * @property {Point} deepest The floor of the valley, the web between fingers.
 * @property {number} depth  How far the floor sits from the line between tips.
 * @property {number} angle  Degrees at the floor, between the two tips.
 */

/**
 * Find the valleys between consecutive hull points.
 *
 * Two filters separate a finger gap from noise on the outline. Depth, because a
 * ragged edge dips by a pixel and a finger gap dips by a fifth of a hand. And
 * angle, because the wedge between two fingers is sharp, under about ninety
 * degrees, while the shallow sweep along the side of a palm is not.
 *
 * @param {Point[]} contour Outline, in order.
 * @param {Point[]} hull    Its convex hull.
 * @param {{ minDepth?: number, maxAngle?: number, minProminence?: number }} [options]
 * @returns {Defect[]}
 */
export function findDefects(contour, hull, options = {}) {
  const minDepth = options.minDepth ?? 8;
  const maxAngle = options.maxAngle ?? 90;
  if (contour.length < 3 || hull.length < 3) return [];

  // Where each hull point sits on the outline, so a valley can be searched for
  // between one hull point and the next rather than over the whole contour.
  const indexOf = new Map();
  contour.forEach((point, index) => {
    const key = `${point.x},${point.y}`;
    if (!indexOf.has(key)) indexOf.set(key, index);
  });

  const minProminence = options.minProminence ?? minDepth * 0.5;

  /** @type {Defect[]} */
  const defects = [];

  for (let h = 0; h < hull.length; h += 1) {
    const start = hull[h];
    const end = hull[(h + 1) % hull.length];
    const from = indexOf.get(`${start.x},${start.y}`);
    const to = indexOf.get(`${end.x},${end.y}`);
    if (from === undefined || to === undefined) continue;

    // Walk forward around the ring, so a span that wraps past the end of the
    // contour is still walked in one direction.
    const span = (to - from + contour.length) % contour.length;
    if (span < 3) continue;

    /** @type {Point[]} */
    const walk = [];
    /** @type {number[]} */
    const depths = [];
    for (let step = 1; step < span; step += 1) {
      const point = contour[(from + step) % contour.length];
      walk.push(point);
      depths.push(distanceToLine(point, start, end));
    }

    // Every valley under this hull edge, not only the deepest.
    //
    // One defect per hull edge is the usual shortcut, and it is wrong exactly
    // when a finger is shorter than both its neighbours: its tip never reaches
    // the hull, so the valleys either side of it share a single edge and one of
    // them is discarded. The ring finger does this on most hands.
    //
    // Reading the depths along the edge as a signal turns that into a peak
    // finding problem, and prominence is what separates two real valleys from
    // one valley with a ragged floor: a peak counts only if it rises clear of
    // the dip that separates it from its neighbour.
    for (const peak of findPeaks(depths, { minHeight: minDepth, minProminence })) {
      const deepest = walk[peak.index];
      const angle = angleAt(deepest, start, end);
      if (angle > maxAngle) continue;
      defects.push({ start, end, deepest, depth: peak.value, angle });
    }
  }

  return defects;
}

/**
 * @typedef {object} Peak
 * @property {number} index
 * @property {number} value
 * @property {number} prominence How far the peak rises above the higher of the
 *   two saddles that separate it from anything taller.
 */

/**
 * Local maxima of a one dimensional signal, filtered by height and prominence.
 *
 * Prominence is the measure that matters here and height alone is not enough. A
 * ragged contour produces a row of tall neighbouring samples that are all above
 * any height threshold but are plainly one feature; prominence says so, because
 * the dip between them is tiny. Two genuine valleys are separated by a
 * fingertip, and that dip is deep.
 *
 * Plateaus count once, reported at their middle, so a flat valley floor is one
 * valley rather than forty.
 *
 * @param {number[]} values
 * @param {{ minHeight?: number, minProminence?: number }} [options]
 * @returns {Peak[]}
 */
export function findPeaks(values, options = {}) {
  const minHeight = options.minHeight ?? 0;
  const minProminence = options.minProminence ?? 0;

  /** @type {Array<{ index: number, value: number }>} */
  const candidates = [];

  for (let i = 0; i < values.length; i += 1) {
    if (values[i] < minHeight) continue;

    let right = i + 1;
    while (right < values.length && values[right] === values[i]) right += 1;

    const risesFromLeft = i === 0 || values[i - 1] < values[i];
    const fallsToRight = right >= values.length || values[right] < values[i];
    if (risesFromLeft && fallsToRight) {
      candidates.push({ index: Math.floor((i + right - 1) / 2), value: values[i] });
    }

    i = right - 1;
  }

  // Tallest first, because prominence is only well defined against something
  // already established as a summit. Without an order, two equally tall bumps
  // each measure their prominence past the other, both come out enormous, and a
  // ragged top reads as several features.
  const order = [...candidates].sort((a, b) => b.value - a.value || a.index - b.index);

  /** @type {Set<number>} */
  const accepted = new Set();
  /** @type {Peak[]} */
  const peaks = [];

  for (const candidate of order) {
    // Walk out each way to the lowest point before the ground rises above this
    // peak, or reaches a summit already accepted. Running off the end counts as
    // reaching sea level.
    let saddleLeft = candidate.value;
    for (let j = candidate.index; j >= 0; j -= 1) {
      if (values[j] > candidate.value) break;
      if (j !== candidate.index && accepted.has(j) && values[j] === candidate.value) break;
      saddleLeft = Math.min(saddleLeft, values[j]);
    }

    let saddleRight = candidate.value;
    for (let j = candidate.index; j < values.length; j += 1) {
      if (values[j] > candidate.value) break;
      if (j !== candidate.index && accepted.has(j) && values[j] === candidate.value) break;
      saddleRight = Math.min(saddleRight, values[j]);
    }

    const prominence = candidate.value - Math.max(saddleLeft, saddleRight);
    if (prominence < minProminence) continue;

    accepted.add(candidate.index);
    peaks.push({ index: candidate.index, value: candidate.value, prominence });
  }

  return peaks.sort((a, b) => a.index - b.index);
}
