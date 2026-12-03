/* MIT: ikhsank6/animal-move-game @ 2c05575fd03e1e0d5ef0b74bea3a539671eb2349.
   Original animal movements and hold/score logic preserved via movements.js.
   Port replaces old CDN MediaPipe Pose, translates UI, uses a full mirrored camera and sequential safe activities.
*/
import {setupGame,label,drawOutline} from "../common/pose-host.js";
import {ANIMALS,detectHandsUp,detectArmSpread,detectWalk} from "./movements.js";
const course=["penguin","monkey","bird","penguin","monkey","bird"];
let index=0,score=0,progress=0,hold=0,steps=0,prev=null,lastStep=-Infinity,validTime=0,celebration=0;
function reset(api){index=score=progress=hold=steps=validTime=celebration=0;prev=null;lastStep=-Infinity;api.score(0)}
function resetAnimal(){progress=hold=steps=0;prev=null;lastStep=-Infinity;}
function drawBar(ctx,w,h,progress){
  const x=w*.26,y=h*.275,width=w*.48;
  ctx.save();ctx.fillStyle="rgba(0,20,12,.58)";ctx.fillRect(x,y,width,Math.max(13,h*.02));ctx.fillStyle="#aaff9e";ctx.fillRect(x,y,width*Math.min(1,progress),Math.max(13,h*.02));ctx.restore();
}
setupGame({hint:"像小动物一样做动作",reset,frame({ctx,w,h,dt,now,landmarks,keypoints,fresh,api}){
  const kind=course[index],a=ANIMALS[kind],pose=landmarks?{landmarks}:null;
  const required=kind==="penguin"?[23,24,25,26,27,28]:[11,12,13,14,15,16],has=!!landmarks&&required.every(i=>landmarks[i]&&(landmarks[i].visibility??landmarks[i].presence??1)>.48);
  if(has){
    validTime+=dt;let completed=false;
    if(celebration>0){celebration-=dt;if(celebration<=0){index++;if(index>=course.length){api.end("六个动物动作都完成啦！获得 "+score+" 颗星星！");return}resetAnimal()}}
    else if(kind==="penguin"){
      if(fresh){
        const result=detectWalk(pose,prev);
        if(result.detected&&now-lastStep>430){steps++;lastStep=now}
        prev=pose;
      }
      progress=Math.min(1,steps/4);completed=steps>=4;
    }else{
      const r=kind==="monkey"?detectHandsUp(pose):detectArmSpread(pose);
      if(r.detected)hold+=dt*1000;else hold=Math.max(0,hold-dt*1800);
      progress=Math.max(r.progress*.35,Math.min(1,hold/a.requiredHoldTime));completed=r.detected&&hold>=a.requiredHoldTime;
    }
    if(completed&&celebration<=0){score++;progress=1;celebration=1.1;api.score(score)}
  }else{prev=null;hold=0}
  if(validTime>70){api.end("这轮完成了 "+score+" 个动物动作。休息一下吧！");return}
  drawOutline(ctx,keypoints,{legs:kind==="penguin",color:"rgba(145,235,199,.7)"});
  const emoji=ANIMALS[course[index]].emoji;
  label(ctx,emoji,w*.5,h*.12,{size:Math.max(38,w*.078)});
  label(ctx,ANIMALS[course[index]].instruction,w*.5,h*.21,{size:Math.max(18,w*.034),color:"#fff7c3"});
  drawBar(ctx,w,h,progress);
  if(celebration>0)label(ctx,"✓ 成功啦！",w*.5,h*.34,{size:Math.max(21,w*.044),color:"#bdffba"});
  api.hint(has?(kind==="penguin"?"轻轻抬脚，原地走四小步":"舒适伸手，保持一下"):"请站进画面，让相机看到需要活动的身体部位");
}});
