// Deployment adapter. The imported games keep their own tracking rules.
// Reuse the version-pinned, already published MediaPipe Tasks Vision 0.10.35
// runtime and WASM in fruit-motion/assets/vision; don't load any CDN scripts.
// Only the public model bytes may be fetched externally, never video.
const RUNTIME = new URL("../../../assets/vision/vision_bundle.mjs", import.meta.url).href;
const WASM = new URL("../../../assets/vision/wasm/", import.meta.url).href.replace(/\/$/, "");
const MODEL_URLS = [
  "https://cdn.jsdelivr.net/gh/abouchedidxcode/open-source-hands@dd79fb7b3a9d2e9868e433611e6b8737dfca3936/public/models/hand_landmarker.task",
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
];
const MODEL_SIZE = 7819105;
const MODEL_GIT_BLOB = "0d53faf3786146e95c5bc010c48029ff16b7fa59";
let modelPromise = null;
async function fetchModel() {
  // Both URLs refer to the same publicly licensed Google model: verify its exact
  // Git blob hash (content provenance) before passing bytes to the local runtime.
  for (const url of MODEL_URLS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 18000);
    try {
      const resp = await fetch(url, {credentials:"omit",referrerPolicy:"no-referrer",cache:"force-cache",signal:ctrl.signal});
      if (!resp.ok) throw new Error("模型下载错误");
      const bytes = new Uint8Array(await resp.arrayBuffer());
      if (bytes.length !== MODEL_SIZE) throw new Error("模型大小异常");
      if (globalThis.crypto?.subtle) {
        const hdr = new TextEncoder().encode("blob " + bytes.length + "\0");
        const data = new Uint8Array(hdr.length + bytes.length);
        data.set(hdr); data.set(bytes, hdr.length);
        const digest = new Uint8Array(await crypto.subtle.digest("SHA-1", data));
        const hex = [...digest].map(b => b.toString(16).padStart(2,"0")).join("");
        if(hex !== MODEL_GIT_BLOB) throw new Error("模型校验失败");
      }
      return bytes;
    } catch (err) {
      // A second approved source is tried only for ordinary download failure.
    } finally { clearTimeout(timer); }
  }
  throw new Error("手部模型下载未成功，请检查网络，或使用触屏试玩。");
}
function getModel() {
  if (!modelPromise) modelPromise = fetchModel().catch(error => { modelPromise = null; throw error; });
  return modelPromise;
}
export async function createHandLandmarker({numHands=1}={}) {
  const [{HandLandmarker, FilesetResolver}, model] = await Promise.all([import(RUNTIME), getModel()]);
  const fs = await FilesetResolver.forVisionTasks(WASM);
  const options = delegate => ({
    baseOptions: {modelAssetBuffer: model, delegate},
    runningMode:"VIDEO", numHands,
  });
  try { return await HandLandmarker.createFromOptions(fs, options("GPU")); }
  catch (err) { return HandLandmarker.createFromOptions(fs, options("CPU")); }
}
export function stopVideo(video) {
  const stream = video.srcObject;
  if (stream) stream.getTracks().forEach(t => t.stop());
  video.srcObject = null;
}
export async function openVideo(video, active = () => true, resolution = {width:{ideal:640},height:{ideal:480}}) {
  if (!active() || document.hidden) throw new Error("游戏已暂停");
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("当前浏览器没有摄像头权限；请用 HTTPS Safari 打开。");
  const stream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",...resolution},audio:false});
  if (!active() || document.hidden) { stream.getTracks().forEach(t=>t.stop()); throw new Error("游戏已暂停"); }
  video.srcObject = stream;
  video.muted = true; video.playsInline = true;
  try { await video.play(); } catch (e) { stopVideo(video); throw e; }
  if (!active() || document.hidden) { stopVideo(video); throw new Error("游戏已暂停"); }
  return stream;
}
