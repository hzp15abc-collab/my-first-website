/**
 * Drawing what the pipeline is thinking.
 *
 * This is a debugging tool that earned a place in the interface. Gesture control
 * fails silently and mysteriously from the player's side: nothing moves and
 * there is no way to tell whether the problem is the light, the background, the
 * distance or the hand. Drawing the outline, the rubber band around it and the
 * valleys it found turns every one of those into something a person can see and
 * correct in about two seconds.
 *
 * @module ui/overlay
 */

const INK = "#0b0f0c";
const OUTLINE = "#7ef29a";
const HULL = "#ffd166";
const VALLEY = "#ff5d73";

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ width: number, height: number }} source Frame size the readings are in.
 */
export function createOverlay(canvas, source) {
  const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  const scaleX = canvas.width / source.width;
  const scaleY = canvas.height / source.height;

  /**
   * @param {import("../core/segment.js").Frame|null} frame
   * @param {import("../core/pipeline.js").Reading|null} reading
   * @param {boolean} showTracking
   */
  function draw(frame, reading, showTracking) {
    context.fillStyle = INK;
    context.fillRect(0, 0, canvas.width, canvas.height);

    if (frame) {
      // The sampled frame is already mirrored, so it can be drawn as it is.
      const image = new ImageData(new Uint8ClampedArray(frame.data), frame.width, frame.height);
      context.putImageData(image, 0, 0);
      if (scaleX !== 1 || scaleY !== 1) {
        context.save();
        context.imageSmoothingEnabled = false;
        context.drawImage(canvas, 0, 0, frame.width, frame.height, 0, 0, canvas.width, canvas.height);
        context.restore();
      }
    }

    if (!reading || !showTracking) return;

    if (reading.contour.length > 1) {
      context.strokeStyle = OUTLINE;
      context.lineWidth = 1.5;
      context.beginPath();
      reading.contour.forEach((point, index) => {
        const x = point.x * scaleX;
        const y = point.y * scaleY;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      context.stroke();
    }

    if (reading.hull.length > 2) {
      context.strokeStyle = HULL;
      context.lineWidth = 2;
      context.beginPath();
      reading.hull.forEach((point, index) => {
        const x = point.x * scaleX;
        const y = point.y * scaleY;
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.closePath();
      context.stroke();
    }

    // The valleys, each drawn as the line it dips away from and the floor it
    // reaches. Counting these circles is counting fingers minus one.
    context.strokeStyle = VALLEY;
    context.fillStyle = VALLEY;
    context.lineWidth = 1;
    for (const defect of reading.defects) {
      context.beginPath();
      context.moveTo(defect.start.x * scaleX, defect.start.y * scaleY);
      context.lineTo(defect.deepest.x * scaleX, defect.deepest.y * scaleY);
      context.lineTo(defect.end.x * scaleX, defect.end.y * scaleY);
      context.stroke();

      context.beginPath();
      context.arc(defect.deepest.x * scaleX, defect.deepest.y * scaleY, 3.5, 0, Math.PI * 2);
      context.fill();
    }
  }

  return { draw };
}
