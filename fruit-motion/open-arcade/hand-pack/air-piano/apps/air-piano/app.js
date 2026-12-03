import {
  createHandLandmarker, startCamera, stopCamera, mirrorX, LM,
  viewportSize, fitCanvasToViewport, watchViewportResize,
} from "../../shared/handtrack.js";

// ---------------------------------------------------------------------------
// DOM
// ---------------------------------------------------------------------------
const video = document.getElementById("webcam");
const stage = document.getElementById("stage");
const ctx = stage.getContext("2d");

const startScreen = document.getElementById("startScreen");
const startBtn = document.getElementById("startBtn");
const permError = document.getElementById("permError");

const toolbar = document.getElementById("toolbar");
const modeBtn = document.getElementById("modeBtn");
const gestureHint = document.getElementById("gestureHint");
const touchBtn = document.getElementById("touchBtn"), endBtn = document.getElementById("endBtn");
let session=0, active=false, pending=false, touchMode=false, pointerHeld=false;

// ---------------------------------------------------------------------------
// Canvas sizing
// ---------------------------------------------------------------------------
function resizeCanvas() {
  fitCanvasToViewport(stage, ctx);
}
watchViewportResize(resizeCanvas);
const viewSize = viewportSize;

// ---------------------------------------------------------------------------
// Audio
// ---------------------------------------------------------------------------
let audioCtx = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

function playNote(freq) {
  try {
    const c = ensureAudio();
    const t0 = c.currentTime;
    const master = c.createGain();
    master.gain.setValueAtTime(0.0001, t0);
    master.gain.exponentialRampToValueAtTime(0.18, t0 + 0.008);
    master.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.65);
    master.connect(c.destination);

    const osc1 = c.createOscillator();
    osc1.type = "sine";
    osc1.frequency.value = freq;
    osc1.connect(master);

    const osc2 = c.createOscillator();
    osc2.type = "triangle";
    osc2.frequency.value = freq * 2;
    const g2 = c.createGain();
    g2.gain.value = 0.25;
    osc2.connect(g2).connect(master);

    osc1.start(t0); osc2.start(t0);
    osc1.stop(t0 + 0.7); osc2.stop(t0 + 0.7);
  } catch (e) { /* audio best-effort */ }
}

let thereminOsc = null, thereminGain = null, thereminFilter = null;
function startTheremin() {
  const c = ensureAudio();
  thereminOsc = c.createOscillator();
  thereminOsc.type = "sawtooth";
  thereminFilter = c.createBiquadFilter();
  thereminFilter.type = "lowpass";
  thereminFilter.frequency.value = 1800;
  thereminFilter.Q.value = 1;
  thereminGain = c.createGain();
  thereminGain.gain.value = 0;
  thereminOsc.connect(thereminFilter).connect(thereminGain).connect(c.destination);
  thereminOsc.start();
}
function stopTheremin() {
  if (!thereminOsc) return;
  const c = ensureAudio();
  thereminGain.gain.setTargetAtTime(0, c.currentTime, 0.05);
  thereminOsc.stop(c.currentTime + 0.2);
  thereminOsc = null; thereminGain = null; thereminFilter = null;
}
function updateTheremin(freq, gain) {
  if (!thereminOsc) return;
  const c = ensureAudio();
  thereminOsc.frequency.setTargetAtTime(freq, c.currentTime, 0.02);
  thereminGain.gain.setTargetAtTime(gain, c.currentTime, 0.05);
}

// ---------------------------------------------------------------------------
// Notes / keys
// ---------------------------------------------------------------------------
const NOTES = [
  { name: "C", freq: 261.63, color: "#ff5e7e" },
  { name: "D", freq: 293.66, color: "#ff9f43" },
  { name: "E", freq: 329.63, color: "#ffd45e" },
  { name: "F", freq: 349.23, color: "#7bed9f" },
  { name: "G", freq: 392.00, color: "#5ef1ff" },
  { name: "A", freq: 440.00, color: "#7c8dff" },
  { name: "B", freq: 493.88, color: "#a55eea" },
  { name: "C5", freq: 523.25, color: "#ff6b9d" },
];

let keyFlash = NOTES.map(() => 0); // last-triggered timestamp (ms)
let keyLastPlayed = NOTES.map(() => -9999);
let particles = [];

function lineY() { return viewSize().h * 0.55; }

// ---------------------------------------------------------------------------
// Hand tracking
// ---------------------------------------------------------------------------
let handLandmarker = null;
let lastVideoTime = -1;
let mode = "piano"; // "piano" | "theremin"
let prevTips = [];

function keyIndexForX(x) {
  const { w } = viewSize();
  const keyW = w / NOTES.length;
  return Math.max(0, Math.min(NOTES.length - 1, Math.floor(x / keyW)));
}

function triggerKey(i, x, y) {
  const now = performance.now();
  if (now - keyLastPlayed[i] < 150) return;
  keyLastPlayed[i] = now;
  keyFlash[i] = now;
  playNote(NOTES[i].freq);
  for (let p = 0; p < 10; p++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 60,
      vy: -80 - Math.random() * 80,
      age: 0,
      life: 0.8 + Math.random() * 0.3,
      color: NOTES[i].color,
    });
  }
}

function detectHand(now) {
  if (!active || touchMode || !handLandmarker || video.readyState < 2) return;
  if (video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;

  let result;
  try{result = handLandmarker.detectForVideo(video, now);}
  catch(error){stopSession();permError.textContent="手势识别已停止，可重新开启相机或触屏试玩。";permError.classList.remove("hidden");return;}
  const { w, h } = viewSize();
  const tips = [];

  if (result.landmarks && result.landmarks.length > 0) {
    result.landmarks.forEach((lm, i) => {
      const tip = lm[LM.INDEX_TIP];
      const x = mirrorX(tip.x, w);
      const y = tip.y * h;
      tips.push({ x, y });

      if (mode === "piano") {
        const prev = prevTips[i];
        const line = lineY();
        if (prev && prev.y < line && y >= line) {
          triggerKey(keyIndexForX(x), x, line);
        }
      }
    });
  }

  if (mode === "theremin") {
    if (tips.length > 0) {
      const t = tips[0];
      const freq = 160 + (t.x / w) * 760;
      const gain = Math.max(0, Math.min(0.2, (1 - t.y / h) * 0.24 - 0.02));
      updateTheremin(freq, gain);
    } else {
      updateTheremin(0, 0);
    }
  }

  prevTips = tips;
  lastFrameTips = tips;
}

let lastFrameTips = [];

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------
function draw(now) {
  const { w, h } = viewSize();
  ctx.clearRect(0, 0, w, h);

  if (mode === "piano") {
    const keyW = w / NOTES.length;
    const line = lineY();

    // strike line glow
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,0.85)";
    ctx.shadowColor = "rgba(94,241,255,0.9)";
    ctx.shadowBlur = 16;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, line);
    ctx.lineTo(w, line);
    ctx.stroke();
    ctx.restore();

    NOTES.forEach((note, i) => {
      const x0 = i * keyW;
      const flashAge = (now - keyFlash[i]) / 250;
      const flashAmt = flashAge < 1 ? 1 - flashAge : 0;

      ctx.fillStyle = hexToRgba(note.color, 0.12 + flashAmt * 0.35);
      ctx.fillRect(x0 + 2, line - h * 0.32, keyW - 4, h * 0.32);

      if (i > 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.15)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0, line - h * 0.32);
        ctx.lineTo(x0, line);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "600 16px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(note.name, x0 + keyW / 2, line - 10);
    });
  } else {
    // theremin visualization: glowing vertical bar tracking hand
    if (lastFrameTips.length > 0) {
      const t = lastFrameTips[0];
      const grad = ctx.createRadialGradient(t.x, t.y, 0, t.x, t.y, 90);
      grad.addColorStop(0, "rgba(124,141,255,0.55)");
      grad.addColorStop(1, "rgba(124,141,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 90, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(t.x, t.y, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // fingertip cursors (both modes)
  for (const t of lastFrameTips) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.beginPath();
    ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // note particles
  const dt = 1 / 60;
  for (const p of particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 40 * dt;
    const a = 1 - p.age / p.life;
    ctx.globalAlpha = Math.max(a, 0);
    ctx.fillStyle = p.color;
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♪", p.x, p.y);
  }
  ctx.globalAlpha = 1;
  particles = particles.filter((p) => p.age < p.life);
}

function hexToRgba(hex, alpha) {
  const bigint = parseInt(hex.slice(1), 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function loop(now) {
  detectHand(now);
  draw(now);
  requestAnimationFrame(loop);
}

// ---------------------------------------------------------------------------
// UI wiring
// ---------------------------------------------------------------------------
modeBtn.addEventListener("click", () => {
  if (mode === "piano") {
    mode = "theremin";
    modeBtn.textContent = "〰️ 滑音";
    gestureHint.textContent = "左右移动变音高，上下移动变音量";
    startTheremin();
  } else {
    mode = "piano";
    modeBtn.textContent = "🎹 钢琴";
    gestureHint.textContent = touchMode ? "点击任意琴键弹音符" : "手指向下划过横线，弹出音符";
    stopTheremin();
  }
});

function stopSession() {
  session++;active=false;pending=false;pointerHeld=false;
  stopCamera(video);
  if(handLandmarker){try{handLandmarker.close()}catch(_){}handLandmarker=null;}
  stopTheremin();if(audioCtx)audioCtx.suspend().catch(()=>{});
  prevTips=[];lastFrameTips=[];lastVideoTime=-1;mode="piano";modeBtn.textContent="🎹 钢琴";
  startScreen.classList.remove("hidden");toolbar.classList.add("hidden");
  gestureHint.classList.add("hidden");
  startBtn.disabled=false;touchBtn.disabled=false;startBtn.textContent="▶ 开启摄像头";
}
function startPlaying(useTouch) {
  touchMode=useTouch;active=true;pending=false;
  startScreen.classList.add("hidden");toolbar.classList.remove("hidden");
  gestureHint.classList.remove("hidden");
  gestureHint.textContent=useTouch?"点击任意琴键弹音符":"手指向下划过横线，弹出音符";
  startBtn.disabled=false;touchBtn.disabled=false;
}
startBtn.addEventListener("click",async()=>{
  if(pending)return;
  const id=++session;pending=true;
  startBtn.disabled=true;touchBtn.disabled=true;startBtn.textContent="准备手部模型…";
  permError.classList.add("hidden");
  ensureAudio().resume().catch(()=>{});
  let landmark=null;
  try{
    landmark=await createHandLandmarker({numHands:2});
    if(id!==session||document.hidden){landmark.close();return;}
    await startCamera(video,()=>session===id);
    if(id!==session||document.hidden){landmark.close();stopCamera(video);return;}
    handLandmarker=landmark;startPlaying(false);
  }catch(err){
    if(landmark)try{landmark.close()}catch(_){}
    if(id!==session)return;
    stopSession();
    permError.textContent="相机或手部模型未就绪。可触屏试玩，请检查网络及相机权限。";
    permError.classList.remove("hidden");
  }
});
touchBtn.addEventListener("click",()=>{
  if(pending)return;
  ensureAudio().resume().catch(()=>{});
  startPlaying(true);
});
endBtn.addEventListener("click",stopSession);
stage.addEventListener("pointerdown",e=>{
  if(!active||!touchMode)return;
  ensureAudio().resume().catch(()=>{});pointerHeld=true;
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
  if(mode==="piano"){ triggerKey(keyIndexForX(e.clientX),e.clientX,lineY()); }
  else { touchSlide(e); }
});
function touchSlide(e) {
  const {w,h}=viewSize(),t={x:e.clientX,y:e.clientY};
  lastFrameTips=[t];updateTheremin(160+(t.x/w)*760,Math.max(0,Math.min(0.2,(1-t.y/h)*0.24-0.02)));
}
stage.addEventListener("pointermove",e=>{if(active&&touchMode&&pointerHeld&&mode==="theremin")touchSlide(e);});
function liftPointer(){pointerHeld=false;if(touchMode&&mode==="theremin"){lastFrameTips=[];updateTheremin(0,0);}}
stage.addEventListener("pointerup",liftPointer);stage.addEventListener("pointercancel",liftPointer);
window.addEventListener("pagehide",stopSession);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopSession();});
document.querySelector(".backBtn").addEventListener("click",stopSession);
requestAnimationFrame(loop);
