/*
 Port of David Choo's MIT-licensed hole-in-the-wall-game @ 88c6a0c363d219d3f804457761347ba5723801b9.
 Original game: randomly selected sample pose, a pose wall growing toward the viewer,
 compare pose similarity, award a point or record a miss at the end. Actual upstream samplePoses.js retained.
 Site adapter: same-origin PoseLandmarker, child-size upper-body patterns, fixed seconds,
 locally implemented cosine of segment vectors instead of remote pose-similarity package.
*/
import {setupGame,label,drawOutline} from "../common/pose-host.js";
import {samplePoses} from "./samplePoses.js";
const lessons=[
  {i:0,hint:"双臂向下轻轻打开"},
  {i:2,hint:"双臂舒适举成小 V"},
  {i:3,hint:"一臂向上伸，另一臂自然弯曲"},
  {i:5,hint:"双臂自然向下弯曲"},
  {i:8,hint:"双臂平伸，像小鸟"}
];
const limbs=[[5,7],[7,9],[6,8],[8,10]];
let round=0,score=0,miss=0,counter=0,hold=0,matched=false,feedback="";
function point(k){return k.position}
function segmentCos(actual,expected,i,j){
  const a=actual[i].position,b=actual[j].position,c=expected[i].position,d=expected[j].position;
  const ax=b.x-a.x,ay=b.y-a.y,bx=d.x-c.x,by=d.y-c.y;
  const len=Math.hypot(ax,ay)*Math.hypot(bx,by);
  return len>1e-6?Math.max(-1,Math.min(1,(ax*bx+ay*by)/len)):-1;
}
export function armSimilarity(actual,expected){
  if(![5,6,7,8,9,10].every(i=>actual[i].score>.45))return null;
  return limbs.reduce((sum,[i,j])=>sum+(segmentCos(actual,expected,i,j)+1)/2,0)/limbs.length;
}
function drawWall(ctx,template,actual,w,h,p){
  const shoulderOk=actual[5].score>.5&&actual[6].score>.5;
  const left=template[5].position,right=template[6].position;
  const mid={x:(left.x+right.x)/2,y:(left.y+right.y)/2};
  const center=shoulderOk?{x:(actual[5].position.x+actual[6].position.x)/2,y:(actual[5].position.y+actual[6].position.y)/2}:{x:w*.5,y:h*.42};
  const actualWidth=shoulderOk?Math.abs(actual[5].position.x-actual[6].position.x):w*.20;
  const scale=Math.min(2.8,Math.max(.2,actualWidth/Math.max(20,Math.abs(left.x-right.x))))*(.56+.44*p);
  const projected=k=>({x:center.x+(k.position.x-mid.x)*scale,y:center.y+(k.position.y-mid.y)*scale});
  // The approaching wall is a translucent open frame, not an opaque background.
  ctx.save();ctx.strokeStyle="rgba(220,249,255,.8)";ctx.lineWidth=Math.max(3,w*.007);
  let bw=Math.min(w*.94,w*(.47+.45*p)),bh=Math.min(h*.79,h*(.42+.36*p));
  ctx.strokeRect((w-bw)/2,(h-bh)/2,bw,bh);
  ctx.strokeStyle="rgba(255,216,92,.83)";ctx.lineWidth=Math.max(14,w*.023);ctx.lineCap="round";ctx.lineJoin="round";
  for(const [i,j] of [[5,6],...limbs]){const a=projected(template[i]),b=projected(template[j]);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}
  ctx.fillStyle="rgba(255,250,227,.86)";
  for(const i of [5,6,7,8,9,10]){let q=projected(template[i]);ctx.beginPath();ctx.arc(q.x,q.y,Math.max(7,w*.01),0,2*Math.PI);ctx.fill()}
  ctx.restore();
}
function reset(api){round=score=miss=counter=hold=0;matched=false;feedback="";api.score(0)}
setupGame({hint:"舒适地模仿黄色手臂轮廓",reset,frame({ctx,w,h,dt,keypoints,api}){
  let lesson=lessons[round],current=samplePoses[lesson.i].keypoints;
  const sim=armSimilarity(keypoints,current);
  if(sim!==null){
    counter+=dt;
    if(sim>.89&&counter>=1.2){hold+=dt;if(hold>=.45)matched=true}else hold=0;
    if(counter>=5.4){
      if(matched){score++;api.score(score);feedback="做对啦！"}
      else{miss++;feedback="下一次也可以！"}
      round++;counter=hold=0;matched=false;
      if(round>=lessons.length||miss>=3){api.end("完成 "+round+" 个动作墙，获得 "+score+" 颗星星！");return}
      lesson=lessons[round];current=samplePoses[lesson.i].keypoints;
    }
  }
  drawOutline(ctx,keypoints,{legs:false,color:"rgba(164,255,220,.65)"});
  drawWall(ctx,current,keypoints,w,h,Math.min(1,counter/5.4));
  label(ctx,lesson.hint,w*.5,h*.14,{size:Math.max(23,w*.041),color:"#fff6bf"});
  label(ctx,"动作 "+(round+1)+"/5 · "+Math.max(1,Math.ceil(5.4-counter))+" 秒",w*.5,h*.23,{size:Math.max(17,w*.028)});
  if(matched)label(ctx,"✓ 很像了！",w*.5,h*.32,{color:"#b5ffbc",size:Math.max(22,w*.04)});
  else if(counter<.9&&feedback)label(ctx,feedback,w*.5,h*.32,{size:Math.max(20,w*.034)});
  api.hint(sim===null?"让肩膀和双手都在镜像画面中":"站稳，跟着黄色轮廓舒展双臂");
}});
