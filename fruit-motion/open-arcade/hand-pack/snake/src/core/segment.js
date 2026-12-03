/**
 * Step one of the pipeline: decide which pixels are skin.
 *
 * Skin is a poor thing to detect in RGB, because RGB mixes colour and
 * brightness together and a hand in shadow stops matching a hand in light.
 * Converting to YCbCr separates luma from the two chroma channels, and human
 * skin occupies a famously narrow band in chroma regardless of tone: the
 * differences between people show up mostly in Y, which is the channel this
 * throws away.
 *
 * The thresholds are the widely used ones from the face detection literature,
 * Cb in [77, 127] and Cr in [133, 173], plus a luma floor to reject near black
 * pixels where chroma is meaningless noise.
 *
 * Everything here is a pure function over typed arrays, so the whole pipeline
 * can be tested in Node against synthetic frames with no camera and no browser.
 *
 * @module core/segment
 */

/** @typedef {{ data: Uint8ClampedArray, width: number, height: number }} Frame */

export const SKIN = Object.freeze({
  cbMin: 77,
  cbMax: 127,
  crMin: 133,
  crMax: 173,
  lumaMin: 40
});

/**
 * BT.601 luma. The coefficients are not arbitrary: they weight green most
 * because the eye is most sensitive to it.
 *
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @returns {number}
 */
export function luma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/**
 * Blue and red chroma, offset to the unsigned range the thresholds are quoted
 * in.
 *
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @returns {{ y: number, cb: number, cr: number }}
 */
export function toYCbCr(r, g, b) {
  const y = luma(r, g, b);
  return {
    y,
    cb: 128 + (b - y) * 0.564,
    cr: 128 + (r - y) * 0.713
  };
}

/**
 * @param {number} r
 * @param {number} g
 * @param {number} b
 * @param {typeof SKIN} [limits]
 * @returns {boolean}
 */
export function isSkin(r, g, b, limits = SKIN) {
  const { y, cb, cr } = toYCbCr(r, g, b);
  return (
    y >= limits.lumaMin &&
    cb >= limits.cbMin &&
    cb <= limits.cbMax &&
    cr >= limits.crMin &&
    cr <= limits.crMax
  );
}

/**
 * Turn a frame into a one byte per pixel mask, 1 for skin and 0 for everything
 * else.
 *
 * @param {Frame} frame RGBA, as `getImageData` returns it.
 * @param {typeof SKIN} [limits]
 * @returns {Uint8Array}
 */
export function segment(frame, limits = SKIN) {
  const mask = new Uint8Array(frame.width * frame.height);

  for (let i = 0, p = 0; i < mask.length; i += 1, p += 4) {
    mask[i] = isSkin(frame.data[p], frame.data[p + 1], frame.data[p + 2], limits) ? 1 : 0;
  }

  return mask;
}

/**
 * Erode with a 3x3 square: a pixel survives only if all eight neighbours are
 * set. This is what removes the single pixel speckle that any colour threshold
 * produces, and it also thins the blob, which is why a dilate follows.
 *
 * Border pixels are cleared rather than guessed at, so a hand touching the edge
 * of the frame loses its edge column instead of growing an artefact.
 *
 * @param {Uint8Array} mask
 * @param {number} width
 * @param {number} height
 * @returns {Uint8Array}
 */
export function erode(mask, width, height) {
  const out = new Uint8Array(mask.length);

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x;
      if (mask[i] === 0) continue;

      const keep =
        mask[i - 1] && mask[i + 1] &&
        mask[i - width] && mask[i + width] &&
        mask[i - width - 1] && mask[i - width + 1] &&
        mask[i + width - 1] && mask[i + width + 1];

      out[i] = keep ? 1 : 0;
    }
  }

  return out;
}

/**
 * Dilate with a 3x3 square: a pixel is set if any neighbour is set. Closes the
 * pinholes that skin thresholding leaves over knuckles and nails, which
 * otherwise split one hand into several blobs.
 *
 * @param {Uint8Array} mask
 * @param {number} width
 * @param {number} height
 * @returns {Uint8Array}
 */
export function dilate(mask, width, height) {
  const out = new Uint8Array(mask.length);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = y * width + x;
      if (mask[i] === 0) continue;

      for (let dy = -1; dy <= 1; dy += 1) {
        const ny = y + dy;
        if (ny < 0 || ny >= height) continue;
        for (let dx = -1; dx <= 1; dx += 1) {
          const nx = x + dx;
          if (nx < 0 || nx >= width) continue;
          out[ny * width + nx] = 1;
        }
      }
    }
  }

  return out;
}

/**
 * Opening then closing: remove speckle, then fill holes. The order matters. Fill
 * first and the speckle becomes blobs that survive everything after it.
 *
 * @param {Uint8Array} mask
 * @param {number} width
 * @param {number} height
 * @param {number} [rounds]
 * @returns {Uint8Array}
 */
export function clean(mask, width, height, rounds = 1) {
  let current = mask;
  for (let i = 0; i < rounds; i += 1) current = erode(current, width, height);
  for (let i = 0; i < rounds * 2; i += 1) current = dilate(current, width, height);
  for (let i = 0; i < rounds; i += 1) current = erode(current, width, height);
  return current;
}
