import { PoseCamera } from "./pose-input.js";
const $=id=>document.getElementById(id);
const STEP=1/60;
export function createARGame({reset,update,render,onAudioStart,onPause}={}) {
  const canvas=$("gameCanvas"), ctx=canvas.getContext("2d",{alpha:true}), video=$("camera");
  const stage=$("stage"), overlay=$("overlay"), start=$("start"), pause=$("pause"), title=$("overlayTitle"), text=$("overlayText"), hint=$("trackingHint");
  let mode="idle", epoch=0, raf=0, hands=[], seenAt=0, elapsed=0, last=0, carry=0, resumable=false;
  const ctxInfo={canvas,ctx,w:canvas.width,h:canvas.height,hands:[],elapsed:0,
    hud:(s)=>{$("hud").textContent=s;},finish:(s)=>finish(s)};
  const camera=new PoseCamera(video,{
    onHands:(p,now)=>{hands=p;seenAt=now;},
    onSize:(w,h)=>{stage.style.setProperty("--ratio",String(w/h));},
    onError:e=>fail(e)
  });
  const setOverlay=(heading,detail,btn)=>{
    overlay.hidden=false;title.textContent=heading;text.textContent=detail;start.textContent=btn;start.disabled=false;start.hidden=false;
  };
  function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;hands=[];ctxInfo.hands=[];cancelPending();camera.stop();pause.hidden=true;if(onPause)onPause();}
  function cancelPending(){++epoch;}
  function finish(result){
    if(mode!=="playing")return;
    mode="ended";resumable=false;stopLoop();
    hint.textContent="本轮结束 · 相机已关闭";
    setOverlay("🎉 运动完成！",String(result||"休息一下，再来一轮。"),"再来一轮");
  }
  function fail(e){
    mode="idle";resumable=false;stopLoop();
    hint.textContent="相机未开启";
    setOverlay("暂时无法启动","请确保使用 Safari、允许前置摄像头，并连接到原游戏网站。"+(e?.name==="NotAllowedError"?"相机权限未授权。":"本机模型或相机未就绪。"),"重新启动");
  }
  function pauseGame(){
    if(mode!=="playing"&&mode!=="loading")return;
    resumable=mode==="playing";
    mode="paused";stopLoop();hint.textContent="已暂停 · 相机已关闭";
    setOverlay("⏸️ 暂停","相机已关闭，准备好再点继续。",resumable?"继续运动":"开始游戏");
  }
  function frame(now){
    if(mode!=="playing")return;
    if(!last)last=now;
    const dt=Math.min(.083,Math.max(0,(now-last)/1000));last=now;
    const valid=now-seenAt<650?hands:[];
    ctxInfo.hands=valid.map(p=>({...p,x:p.x*canvas.width,y:p.y*canvas.height}));
    if(ctxInfo.hands.length) {
      hint.textContent="真人镜像 · 动作识别中";
      carry+=dt;
      for(let n=0;carry>=STEP&&n<5&&mode==="playing";n++){
        elapsed+=STEP;ctxInfo.elapsed=elapsed;carry-=STEP;update(ctxInfo,STEP);
      }
    } else {carry=0;hint.textContent="站在画面里，把双手放到镜头中";}
    if(mode==="playing"){render(ctxInfo);raf=requestAnimationFrame(frame);}
  }
  async function begin(){
    if(mode==="loading"||mode==="playing")return;
    const preserve=resumable;
    const e=++epoch;mode="loading";start.disabled=true;pause.hidden=true;
    title.textContent="📷 正在打开真人镜像";text.textContent="请允许前置相机，加载本站现有的姿态模型…";hint.textContent="等待前置摄像头";
    if(onAudioStart)try{onAudioStart();}catch(_){}
    try{
      const ok=await camera.start();if(e!==epoch||mode!=="loading"||!ok)return;
      if(!preserve){elapsed=0;ctxInfo.elapsed=0;reset(ctxInfo);}resumable=false;
      last=0;carry=0;mode="playing";overlay.hidden=true;pause.hidden=false;hint.textContent="请把手放入画面";
      render(ctxInfo);raf=requestAnimationFrame(frame);
    }catch(err){if(e===epoch&&mode==="loading")fail(err);}
  }
  start.addEventListener("click",begin);
  pause.addEventListener("click",pauseGame);
  $("exit").addEventListener("click",()=>{mode="idle";stopLoop();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden)pauseGame();});
  window.addEventListener("pagehide",()=>{mode="idle";stopLoop();});
  window.addEventListener("beforeunload",()=>{mode="idle";stopLoop();});
  return {finish,pause:pauseGame,start:begin};
}
export function chooseHand(hands,previousId) {
  return hands.find(h=>h.id===previousId) || hands.slice().sort((a,b)=>a.y-b.y||b.confidence-a.confidence)[0] || null;
}
export function ring(ctx,p,r=28,color="#9FE5FF") {
  if(!p)return;ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fillStyle="rgba(112,235,255,.12)";ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();ctx.restore();
}
