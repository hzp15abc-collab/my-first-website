/**
 * Step two: find the hand among whatever else in the room is skin coloured.
 *
 * A face, an arm, a wooden door and a cardboard box all pass a skin threshold.
 * The hand is picked out by being the largest connected region, which is true
 * whenever it is the thing nearest the camera, and that is the whole premise of
 * holding your hand up to play.
 *
 * Labelling is one pass of flood fill over four connected neighbours, driven by
 * an explicit stack rather than recursion. A hand at the working resolution is
 * a few thousand pixels, and a recursive fill on a region that size overflows
 * the call stack in every browser.
 *
 * @module core/blob
 */

/**
 * @typedef {object} Blob
 * @property {number} area          Pixel count.
 * @property {number} cx            Centroid x, in mask coordinates.
 * @property {number} cy            Centroid y.
 * @property {number} minX
 * @property {number} minY
 * @property {number} maxX
 * @property {number} maxY
 * @property {Uint8Array} mask      The blob alone, everything else cleared.
 */

/**
 * Largest four connected region in a binary mask, or null when the mask is
 * empty or nothing in it is big enough to be a hand.
 *
 * @param {Uint8Array} mask
 * @param {number} width
 * @param {number} height
 * @param {number} [minArea] Regions smaller than this are noise, not hands.
 * @returns {Blob|null}
 */
export function largestBlob(mask, width, height, minArea = 1) {
  const seen = new Uint8Array(mask.length);
  const stack = new Int32Array(mask.length);

  /** @type {Blob|null} */
  let best = null;

  for (let start = 0; start < mask.length; start += 1) {
    if (mask[start] === 0 || seen[start] === 1) continue;

    let top = 0;
    stack[top++] = start;
    seen[start] = 1;

    let area = 0;
    let sumX = 0;
    let sumY = 0;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;
    /** @type {number[]} */
    const pixels = [];

    while (top > 0) {
      const index = stack[--top];
      const x = index % width;
      const y = (index - x) / width;

      area += 1;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      pixels.push(index);

      if (x > 0 && mask[index - 1] && !seen[index - 1]) { seen[index - 1] = 1; stack[top++] = index - 1; }
      if (x < width - 1 && mask[index + 1] && !seen[index + 1]) { seen[index + 1] = 1; stack[top++] = index + 1; }
      if (y > 0 && mask[index - width] && !seen[index - width]) { seen[index - width] = 1; stack[top++] = index - width; }
      if (y < height - 1 && mask[index + width] && !seen[index + width]) { seen[index + width] = 1; stack[top++] = index + width; }
    }

    if (area < minArea || (best !== null && area <= best.area)) continue;

    const isolated = new Uint8Array(mask.length);
    for (const index of pixels) isolated[index] = 1;

    best = {
      area,
      cx: sumX / area,
      cy: sumY / area,
      minX,
      minY,
      maxX,
      maxY,
      mask: isolated
    };
  }

  return best;
}

/**
 * Trace the outer boundary of a blob, clockwise, starting from its topmost then
 * leftmost pixel.
 *
 * This is Moore neighbour tracing with Jacob's stopping criterion: walk the ring
 * of eight neighbours from where the previous step came from, take the first set
 * pixel, and stop on returning to the start pixel travelling in the direction
 * first used to leave it. Stopping merely on reaching the start again is the
 * classic bug, and it cuts a shape with a narrow neck in half.
 *
 * @param {Uint8Array} mask A mask holding one blob.
 * @param {number} width
 * @param {number} height
 * @returns {Array<{x: number, y: number}>} Empty when the mask holds nothing.
 */
export function traceContour(mask, width, height) {
  let start = -1;
  for (let i = 0; i < mask.length; i += 1) {
    if (mask[i]) { start = i; break; }
  }
  if (start === -1) return [];

  // Clockwise from the pixel to the left, which is the order that makes the
  // "backtrack" index below simply the neighbour we came from.
  const ring = [
    [-1, 0], [-1, -1], [0, -1], [1, -1],
    [1, 0], [1, 1], [0, 1], [-1, 1]
  ];

  const startX = start % width;
  const startY = (start - startX) / width;

  /** @type {Array<{x: number, y: number}>} */
  const contour = [{ x: startX, y: startY }];

  let cx = startX;
  let cy = startY;
  let entry = 0;
  let firstStep = -1;

  // A boundary can be no longer than the number of pixels, doubled for the
  // degenerate one pixel wide shapes that are walked twice.
  const limit = width * height * 2;

  for (let step = 0; step < limit; step += 1) {
    let moved = false;

    for (let k = 0; k < 8; k += 1) {
      const direction = (entry + k) % 8;
      const nx = cx + ring[direction][0];
      const ny = cy + ring[direction][1];
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (!mask[ny * width + nx]) continue;

      if (firstStep === -1) firstStep = direction;
      else if (cx === startX && cy === startY && direction === firstStep) return contour;

      cx = nx;
      cy = ny;
      contour.push({ x: cx, y: cy });
      // Re-enter the ring just past the pixel we came from.
      entry = (direction + 5) % 8;
      moved = true;
      break;
    }

    // An isolated pixel has no neighbours to walk to.
    if (!moved) return contour;
    if (cx === startX && cy === startY && contour.length > 2) return contour;
  }

  return contour;
}
