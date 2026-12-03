/* Adapted from Neelayaswanth/camera-touch-game @ 1b99ee3e3974a5d9eea210a1539108a82615a08e. MIT declared in upstream README.
   Original level configs, star shape, bouncing-wall update and distance collision are preserved.
   Port: local PoseLandmarker, mirrored camera, wrist targets instead of chasing with the head, gentle reach zone. */
import {setupGame,label} from "../common/pose-host.js";
export class CameraGame {
  constructor(){
    this.levelConfigs={
      1:{speed:2,color:"#ffff00"},
      2:{speed:3,color:"#ffa500"},
      3:{speed:4,color:"#ffdc73"},
      4:{speed:5,color:"#bd9bff"},
      5:{speed:6,color:"#00ffff"}
    };
    this.star={x:100,y:100,dx:2,dy:2,radius:25,color:"#ffff00"};
    this.player={x:0,y:0,detected:false,confidence:0};
    this.currentLevel=1;this.started=false;this.cooldown=0;this.elapsed=0;
  }
  reset(api){this.currentLevel=1;this.started=false;this.cooldown=0;this.elapsed=0;this.ready=false;api.score(0)}
  resize(w,h){
    this.w=w;this.h=h;this.star.radius=Math.max(23,Math.min(w,h)*.059);
    this.bounds={left:w*.18,right:w*.82,top:h*.16,bottom:h*.76};
    this.updateStarConfig();this.resetStar();this.ready=true;
  }
  updateStarConfig(){
    const c=this.levelConfigs[this.currentLevel],v=c.speed*Math.max(.75,this.w/960)*.8;
    this.star.color=c.color;this.star.dx=v;this.star.dy=v;
  }
  resetStar(){
    const b=this.bounds;
    this.star.x=b.left+Math.random()*(b.right-b.left);
    this.star.y=b.top+Math.random()*(b.bottom-b.top);
    this.star.dx=(Math.random()>.5?1:-1)*Math.abs(this.star.dx);
    this.star.dy=(Math.random()>.5?1:-1)*Math.abs(this.star.dy);
    this.cooldown=.55;
  }
  updateStar(dt){
    // Original per-frame bounce physics, time-normalized; constrain to comfortable reach.
    const b=this.bounds,star=this.star;
    star.x+=star.dx*dt*60;star.y+=star.dy*dt*60;
    if(star.x<=b.left||star.x>=b.right){star.dx*=-1;star.x=Math.max(b.left,Math.min(b.right,star.x))}
    if(star.y<=b.top||star.y>=b.bottom){star.dy*=-1;star.y=Math.max(b.top,Math.min(b.bottom,star.y))}
  }
  checkCollision(){
    if(!this.player.detected||this.player.confidence<.3)return false;
    const distance=Math.sqrt(Math.pow(this.player.x-this.star.x,2)+Math.pow(this.player.y-this.star.y,2));
    const collisionRadius=this.star.radius+Math.max(20,this.w*.027);
    return distance<collisionRadius;
  }
  drawStar(x,y,radius,color){
    // Original 10-vertex star rendering.
    const ctx=this.ctx;ctx.fillStyle=color;ctx.beginPath();
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5,r=i%2===0?radius:radius*.5,px=x+r*Math.cos(angle),py=y+r*Math.sin(angle);
      if(i===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.shadowColor=color;ctx.shadowBlur=11;ctx.fill();ctx.shadowBlur=0;
    ctx.strokeStyle="#fff8d9";ctx.lineWidth=3;ctx.stroke();
  }
  frame({ctx,w,h,dt,keypoints,api}){
    this.ctx=ctx;if(!this.ready)this.resize(w,h);
    const hands=[keypoints[9],keypoints[10]].filter(p=>p.score>=.50);
    this.player.detected=false;
    if(hands.length){
      // Check both wrists; the closest real wrist drives the original collision check.
      hands.sort((a,b)=>Math.hypot(a.position.x-this.star.x,a.position.y-this.star.y)-Math.hypot(b.position.x-this.star.x,b.position.y-this.star.y));
      let p=hands[0];this.player={...p.position,detected:true,confidence:p.score};
      this.started=true;this.elapsed+=dt;this.cooldown=Math.max(0,this.cooldown-dt);this.updateStar(dt);
      if(this.cooldown===0&&this.checkCollision()){
        api.score(this.currentLevel);
        if(this.currentLevel===5){api.end("太棒了！五颗会移动的星星全部抓到啦！");return}
        this.currentLevel++;this.updateStarConfig();this.resetStar();
      }
    }
    if(this.elapsed>65){api.end("这轮结束了，抓到了 "+(this.currentLevel-1)+" 颗星星。休息一下吧！");return}
    for(const kp of hands){let p=kp.position;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(12,w*.018),0,2*Math.PI);ctx.fillStyle="rgba(123,255,179,.21)";ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle="#a8ffd2";ctx.stroke()}
    this.drawStar(this.star.x,this.star.y,this.star.radius,this.star.color);
    label(ctx,"关卡 "+this.currentLevel+"/5",w*.5,h*.11,{size:Math.max(20,w*.032),color:"#fff6b5"});
    api.hint(hands.length?"伸出任意一只手，轻轻碰星星":"站入镜像画面，让相机看清双手");
  }
}
const game=new CameraGame();
setupGame({hint:"轻轻用手触碰移动星星",reset:api=>game.reset(api),resize:(w,h)=>game.resize(w,h),frame:f=>game.frame(f)});
