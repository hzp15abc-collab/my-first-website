/**
 * The camera, and the frames it produces.
 *
 * Two things happen here that matter to the rest of the app.
 *
 * Frames are sampled small. The pipeline runs at 160 by 120 rather than at the
 * camera's own resolution, because every stage of it is linear in pixel count
 * and nothing in a hand gesture needs more detail than that. A full resolution
 * frame costs about twenty times as much for no better answer.
 *
 * Frames are mirrored. A camera shows you your right hand on the left of the
 * frame, which makes any gesture feel backwards. Flipping horizontally at the
 * sampling step means everything downstream, including the debug overlay, is
 * already in the coordinates a person expects.
 *
 * @module ui/camera
 */

const SAMPLE_WIDTH = 160;
const SAMPLE_HEIGHT = 120;

/**
 * @param {HTMLVideoElement} video
 */
export function createCamera(video) {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_WIDTH;
  canvas.height = SAMPLE_HEIGHT;
  const context = /** @type {CanvasRenderingContext2D} */ (
    canvas.getContext("2d", { willReadFrequently: true })
  );

  /** @type {MediaStream|null} */
  let stream = null;
  let epoch = 0;

  return {
    get running() {
      return stream !== null;
    },

    /**
     * Ask for the camera. The browser will not grant this without a gesture from
     * the person, which is why it hangs off a button rather than running at load.
     *
     * @returns {Promise<{ ok: true } | { ok: false, reason: string }>}
     */
    async start() {
      if (stream) return { ok: true };
      const id = ++epoch;

      if (!navigator.mediaDevices?.getUserMedia) {
        return { ok: false, reason: "此浏览器无法访问摄像头，请使用 Safari HTTPS 页面。" };
      }

      try {
        const obtained = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" },
          audio: false
        });
        if (id !== epoch || document.hidden) {
          obtained.getTracks().forEach(t => t.stop());
          return {ok:false, reason:"已暂停，摄像头关闭。"};
        }
        stream = obtained;
      } catch (error) {
        return { ok: false, reason: describe(error) };
      }

      video.srcObject = stream;
      try { await video.play(); } catch (error) {
        this.stop();
        return { ok: false, reason: describe(error) };
      }
      if(id !== epoch || document.hidden){
        this.stop(); return {ok:false,reason:"已暂停，摄像头关闭。"};
      }
      return { ok: true };
    },

    stop() {
      epoch++;
      for (const track of stream?.getTracks() ?? []) track.stop();
      stream = null;
      video.srcObject = null;
    },

    /**
     * One frame, small and mirrored, or null before the stream has any pixels.
     *
     * @returns {import("../core/segment.js").Frame|null}
     */
    grab() {
      if (!stream || video.readyState < 2 || video.videoWidth === 0) return null;

      context.save();
      context.translate(SAMPLE_WIDTH, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
      context.restore();

      const image = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT);
      return { data: image.data, width: image.width, height: image.height };
    },

    get size() {
      return { width: SAMPLE_WIDTH, height: SAMPLE_HEIGHT };
    }
  };
}

/**
 * Turn a getUserMedia rejection into something worth reading. The distinction
 * that matters to a person is whether they refused, whether there is no camera,
 * or whether something else has it.
 *
 * @param {unknown} error
 * @returns {string}
 */
function describe(error) {
  const name = error instanceof Error ? error.name : "";

  switch (name) {
    case "NotAllowedError":
    case "SecurityError":
      return "摄像头未授权，也能使用触屏方向键。";
    case "NotFoundError":
    case "OverconstrainedError":
      return "未找到摄像头。";
    case "NotReadableError":
      return "摄像头正在被其他应用使用。";
    default:
      return "无法开启摄像头。";
  }
}
