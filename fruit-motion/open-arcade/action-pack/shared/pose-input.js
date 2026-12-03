// Same-origin PoseLandmarker adapter for the imported full-screen AR games.
// The existing fruit-motion platform supplies the unchanged MediaPipe 0.10.35
// runtime, WASM and official Lite pose model (Apache-2.0, notices in assets/vision).
const RUNTIME = new URL("../../../assets/vision/vision_bundle.mjs", import.meta.url).href;
const WASM = new URL("../../../assets/vision/wasm/", import.meta.url).href.replace(/\/$/, "");
const MODEL = new URL("../../../assets/models/pose_landmarker_lite.task", import.meta.url).href;
const clamp = v => Math.min(1, Math.max(0, v));
const quality = p => p && Number.isFinite(p.x) && Number.isFinite(p.y) &&
  p.x >= -0.08 && p.x <= 1.08 && p.y >= -0.08 && p.y <= 1.08 &&
  (p.visibility == null || p.visibility >= .42) &&
  (p.presence == null || p.presence >= .42);
export function mirroredHands(landmarks, previous = new Map()) {
  if (!landmarks) { previous.clear(); return []; }
  const result = [];
  for (const [id, wrist, finger, pinky] of [["左手",15,19,17],["右手",16,20,18]]) {
    const w = landmarks[wrist], a = landmarks[finger], b = landmarks[pinky];
    if (!quality(w)) { previous.delete(id); continue; }
    let x=w.x, y=w.y;
    let distal = [a,b].filter(p=>quality(p) && Math.hypot(p.x-w.x,p.y-w.y)<.16);
    if (distal.length) {x=.67*w.x+.33*distal.reduce((v,p)=>v+p.x,0)/distal.length;y=.67*w.y+.33*distal.reduce((v,p)=>v+p.y,0)/distal.length;}
    x=clamp(1-x); y=clamp(y);
    let p=previous.get(id);
    if(p) {const k=Math.hypot(x-p.x,y-p.y)>.16?.85:.58; x=p.x+(x-p.x)*k; y=p.y+(y-p.y)*k;}
    let v={id,x,y,confidence:w.visibility??1};
    previous.set(id,v); result.push(v);
  }
  return result;
}

let filesetPromise;
async function makeDetector(active) {
  const {FilesetResolver,PoseLandmarker}=await import(RUNTIME);
  if (!active()) throw Error("cancelled");
  if (!filesetPromise) filesetPromise=FilesetResolver.forVisionTasks(WASM).catch(e=>{filesetPromise=null;throw e;});
  const vision=await filesetPromise;
  if (!active()) throw Error("cancelled");
  const options=delegate=>({baseOptions:{modelAssetPath:MODEL,delegate},runningMode:"VIDEO",numPoses:1,
    minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.4});
  try {return await PoseLandmarker.createFromOptions(vision,options("GPU"));}
  catch(e) {if(!active()) throw e; return PoseLandmarker.createFromOptions(vision,options("CPU"));}
}
export class PoseCamera {
  constructor(video,{onHands,onSize,onError}={}){this.video=video;this.onHands=onHands||(()=>{});this.onSize=onSize||(()=>{});this.onError=onError||(()=>{});this.epoch=0;this.previous=new Map();}
  async start() {
    this.stop(); const turn=++this.epoch, alive=()=>this.epoch===turn && !document.hidden;
    this.previous.clear();
    let stream, detector;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Error("请用 HTTPS 的 Safari 打开页面");
      stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:"user"},width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}}});
      if(!alive()) {stream.getTracks().forEach(t=>t.stop());return false;}
      this.stream=stream; this.video.muted=true; this.video.playsInline=true;
      this.video.srcObject=stream;
      await this.video.play();
      if(!alive()) return false;
      this.onSize(this.video.videoWidth||640,this.video.videoHeight||480);
      detector=await makeDetector(alive);
      if(!alive()){detector.close();return false;}
      this.detector=detector;
      let last=0,videoTime=-1,err=0;
      const tick=now=>{
        if(!alive()) return;
        if(this.video.readyState>=2 && now-last>=32 && this.video.currentTime!==videoTime) {
          last=now; videoTime=this.video.currentTime;
          try {
            const res=detector.detectForVideo(this.video,now);
            const points=mirroredHands(res.landmarks?.[0],this.previous);
            this.onHands(points,now);err=0;
          }catch(e){
            this.previous.clear();this.onHands([],now);
            if(++err>8){this.stop();this.onError(Error("姿态识别暂时出错，请重新开始"));return;}
          }
        }
        this.raf=requestAnimationFrame(tick);
      };
      this.raf=requestAnimationFrame(tick);return true;
    } catch (e) {
      if(detector && this.detector!==detector) try{detector.close();}catch(_){}
      if(!alive()){if(stream)stream.getTracks().forEach(t=>t.stop());return false;}
      this.stop();throw e;
    }
  }
  stop() {
    ++this.epoch;
    if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;
    if(this.stream) this.stream.getTracks().forEach(t=>t.stop());this.stream=null;
    try{this.video.pause();}catch(_){};this.video.srcObject=null;
    if(this.detector)try{this.detector.close();}catch(_){};this.detector=null;
    this.previous.clear(); this.onHands([],performance.now());
  }
}
