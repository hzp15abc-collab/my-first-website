// Deployment adaptation; the original hand landmark helper functions are kept.
import {createHandLandmarker,openVideo,stopVideo} from "../../shared/hand-model.js";
export {createHandLandmarker};
export function startCamera(videoEl,active=()=>true) {
  return openVideo(videoEl,active,{width:{ideal:640},height:{ideal:480}});
}
export function stopCamera(videoEl) { stopVideo(videoEl); }

// Video is mirrored via CSS (scaleX(-1)); flip normalized x to match screen space.
export function mirrorX(normX, width) {
  return (1 - normX) * width;
}

// ---------------------------------------------------------------------------
// Responsive canvas sizing — keeps every app's game surface matched to the
// actual viewport (desktop, tablet, or phone), including mid-session
// orientation changes and mobile browsers resizing the viewport as their
// address bar shows/hides.
// ---------------------------------------------------------------------------
export function viewportSize() {
  return { w: window.innerWidth, h: window.innerHeight };
}

export function fitCanvasToViewport(canvas, ctx) {
  const { w, h } = viewportSize();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Calls `handler` immediately and on every viewport-size change (window
// resize, orientation change, and mobile address-bar show/hide via
// visualViewport where available).
export function watchViewportResize(handler) {
  handler();
  window.addEventListener("resize", handler);
  window.addEventListener("orientationchange", handler);
  if (window.visualViewport) window.visualViewport.addEventListener("resize", handler);
}

export const LM = {
  WRIST: 0,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_TIP: 20,
};

export function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// scale-invariant reference length for a given hand
export function handScale(lm) {
  return dist(lm[LM.WRIST], lm[LM.INDEX_MCP]) || 0.0001;
}

export function isPinching(lm, thresholdRatio = 0.45) {
  return dist(lm[LM.THUMB_TIP], lm[LM.INDEX_TIP]) < handScale(lm) * thresholdRatio;
}

export function isFist(lm, thresholdRatio = 1.15) {
  const scale = handScale(lm);
  const tips = [LM.INDEX_TIP, LM.MIDDLE_TIP, LM.RING_TIP, LM.PINKY_TIP];
  const mcps = [LM.INDEX_MCP, LM.MIDDLE_MCP, LM.RING_MCP, LM.PINKY_MCP];
  let curled = 0;
  for (let i = 0; i < tips.length; i++) {
    if (dist(lm[tips[i]], lm[LM.WRIST]) < dist(lm[mcps[i]], lm[LM.WRIST]) * thresholdRatio) curled++;
  }
  return curled >= 3;
}

export function isOpenPalm(lm) {
  return !isFist(lm) && !isPinching(lm);
}

// standard 21-point MediaPipe hand skeleton connections, for drawing overlays
export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];
