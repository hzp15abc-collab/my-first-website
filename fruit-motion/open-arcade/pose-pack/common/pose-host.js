/* Site-side camera lifecycle & PoseLandmarker adapter. MIT game-specific sources are credited in their separate directories. */
const MEDIA_ROOT=new URL("../../../assets/",import.meta.url);
const PARTS=["nose","leftEye","rightEye","leftEar","rightEar","leftShoulder","rightShoulder","leftElbow","rightElbow","leftWrist","rightWrist","leftHip","rightHip","leftKnee","rightKnee","leftAnkle","rightAnkle"];
const MAP=[0,2,5,7,8,11,12,13,14,15,16,23,24,25,26,27,28];
const $=id=>document.getElementById(id);
const connections=[[5,6],[5,7],[7,9],[6,8],[8,10],[5,11],[6,12],[11,12],[11,13],[12,14],[13,15],[14,16]];
export function poseNetPoints(landmarks,w,h){return MAP.map((id,i)=>{const p=landmarks?.[id];return {part:PARTS[i],score:p?(p.visibility??p.presence??1):0,position:{x:p?(1-p.x)*w:0,y:p?p.y*h:0}}})}
export function drawOutline(ctx,keypoints,{color="#91ebc7",legs=true}={}){
  ctx.save();ctx.lineWidth=Math.max(2.6,ctx.canvas.width*.004);ctx.lineCap="round";ctx.strokeStyle=color;ctx.fillStyle="#fff";
  for(const [i,j] of connections){if(!legs&&i>=11)continue;const a=keypoints[i],b=keypoints[j];if(a.score<.55||b.score<.55)continue;ctx.beginPath();ctx.moveTo(a.position.x,a.position.y);ctx.lineTo(b.position.x,b.position.y);ctx.stroke()}
  for(let i=5;i<keypoints.length;i++){if(!legs&&i>=11)continue;const p=keypoints[i];if(p.score<.55)continue;ctx.beginPath();ctx.arc(p.position.x,p.position.y,Math.max(3,ctx.canvas.width*.0045),0,2*Math.PI);ctx.fill()}
  ctx.restore()
}
export function label(ctx,text,x,y,opts={}){ctx.save();const size=opts.size||Math.max(21,ctx.canvas.width*.043);ctx.font="800 "+size+"px system-ui,-apple-system,sans-serif";ctx.textAlign=opts.align||"center";ctx.textBaseline="middle";ctx.strokeStyle="rgba(0,25,15,.82)";ctx.lineJoin="round";ctx.lineWidth=Math.max(3,size*.18);ctx.strokeText(text,x,y);ctx.fillStyle=opts.color||"#fff";ctx.fillText(text,x,y);ctx.restore()}
export function setupGame(spec){
  const video=$("camera"),canvas=$("screen"),ctx=canvas.getContext("2d",{alpha:true}),stage=$("stage"),intro=$("intro"),start=$("start"),stop=$("stop"),status=$("status"),hint=$("hint"),score=$("score"),loading=$("loading");
  let running=false,session=0,stream=null,task=null,raf=0,lastPose=null,lastVideo=-1,lastInfer=-1,lastFrame=-1,started=0,ending=false;
  function setHint(s){hint.textContent=s||"";hint.hidden=!s}
  const api={score(v){score.textContent=String(v)},hint:setHint,end(s){if(ending)return;ending=true;finish(s||"做得真棒！")},get canvas(){return canvas}};
  async function makeModel(){
    const {FilesetResolver,PoseLandmarker}=await import(new URL("vision/vision_bundle.mjs",MEDIA_ROOT).href);
    const vision=await FilesetResolver.forVisionTasks(new URL("vision/wasm/",MEDIA_ROOT).href.replace(/\/$/,""));
    const opts={runningMode:"VIDEO",numPoses:1,minPoseDetectionConfidence:.45,minPosePresenceConfidence:.45,minTrackingConfidence:.45};
    const modelAssetPath=new URL("models/pose_landmarker_lite.task",MEDIA_ROOT).href;
    try{return await PoseLandmarker.createFromOptions(vision,{...opts,baseOptions:{modelAssetPath,delegate:"GPU"}})}
    catch(e){return PoseLandmarker.createFromOptions(vision,{...opts,baseOptions:{modelAssetPath,delegate:"CPU"}})}
  }
  function release(){
    session++;running=false;cancelAnimationFrame(raf);raf=0;
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}
    video.pause();video.srcObject=null;
    if(task){try{task.close()}catch{}task=null}
    lastPose=null;lastVideo=lastInfer=lastFrame=-1;
    ctx.clearRect(0,0,canvas.width,canvas.height);stage.classList.remove("live");
    loading.hidden=true;stop.hidden=true;setHint("");
  }
  function finish(msg=""){
    release();intro.hidden=false;status.textContent=msg;start.disabled=false;start.textContent=msg?"再玩一次 · 开启相机":"开始 · 开启相机";
  }
  function loop(now,id){
    if(!running||id!==session)return;
    if(!video.videoWidth||video.readyState<2){raf=requestAnimationFrame(t=>loop(t,id));return}
    const w=video.videoWidth,h=video.videoHeight;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;spec.resize?.(w,h)}
    let fresh=false;
    if(video.currentTime!==lastVideo&&(lastInfer<0||now-lastInfer>=64)){
      try{lastPose=task.detectForVideo(video,now).landmarks?.[0]||null;lastVideo=video.currentTime;lastInfer=now;fresh=true}
      catch(e){finish("动作识别暂时失败，请退出后重试。");return}
    }
    const dt=lastFrame<0?0:Math.min(.06,Math.max(0,(now-lastFrame)/1000));lastFrame=now;
    const keypoints=poseNetPoints(lastPose,w,h);
    ctx.clearRect(0,0,w,h);
    try{spec.frame({ctx,w,h,now,dt,elapsed:(now-started)/1000,landmarks:lastPose,keypoints,fresh,api})}
    catch(e){console.error(e);finish("游戏暂时无法继续，请重试。");return}
    if(running&&id===session)raf=requestAnimationFrame(t=>loop(t,id));
  }
  async function begin(){
    release();const id=session;ending=false;
    if(!navigator.mediaDevices?.getUserMedia){status.textContent="当前浏览器不支持相机，请在 Safari 中打开 HTTPS 网页。";return}
    start.disabled=true;intro.hidden=true;loading.hidden=false;stop.hidden=false;loading.querySelector("b").textContent="正在开启前置相机…";
    try{
      const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:"user",width:{ideal:960},height:{ideal:540}}});
      if(id!==session){s.getTracks().forEach(t=>t.stop());return}
      stream=s;video.srcObject=s;video.muted=true;video.playsInline=true;await video.play();
      if(id!==session)return;
      stage.classList.add("live");
      loading.querySelector("b").textContent="正在载入本地动作模型…";
      const m=await makeModel();
      if(id!==session){m.close();return}
      task=m;running=true;started=performance.now();score.textContent="0";spec.reset?.(api);
      if(video.videoWidth){canvas.width=video.videoWidth;canvas.height=video.videoHeight;spec.resize?.(canvas.width,canvas.height)}
      start.disabled=false;loading.hidden=true;setHint(spec.hint||"将身体放入镜像画面");
      raf=requestAnimationFrame(t=>loop(t,id))
    }catch(e){if(id===session){console.error(e);finish("未能开启相机或本地识别模型。请检查相机权限、网络后重试。")}}
  }
  start.addEventListener("click",begin);stop.addEventListener("click",()=>finish("已暂停并关闭相机。"));
  $("back").addEventListener("click",release);document.addEventListener("visibilitychange",()=>{if(document.hidden&&(running||stream||start.disabled))finish("已暂停并关闭相机。")});
  window.addEventListener("pagehide",release);window.addEventListener("pageshow",e=>{if(e.persisted)finish("相机已关闭，点击开始继续。")});
  window.addEventListener("keydown",e=>{if(e.key==="Escape"&&(running||start.disabled))finish("已暂停并关闭相机。")});
  setHint("");
}
