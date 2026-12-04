/** W11: camera-visible waiting/restart, reusing V1.6 pose evidence.
 * No camera acquisition or frame storage. Only detached, time-stamped landmarks
 * from the existing single-pose detector are received here.
 */
import {StartGestureGate,MAX_AGE_MS,MAX_GAP_MS} from './legacy/start-gesture.js';
import {mapCameraPoint} from './legacy/camera-layout.js';

export const RELEASE_MS=350;
export const COUNTDOWN_MS=3000;
export const WAIT_MS=75000;
export const MAX_ROUNDS=8;
export const MAX_SESSION_MS=20*60*1000;
const sides=['left','right'];
const waiting=s=>s==='ready'||s==='replay';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const validMs=t=>Number.isFinite(t);

function observed(point,layout,min){return point?.confidence>=min?mapCameraPoint(point,layout):null;}
function layoutKey(g,p){
 return [p?.source,g?.sourceWidth,g?.sourceHeight,g?.left,g?.top,g?.width,g?.height,g?.visible?.left,g?.visible?.top,g?.visible?.right,g?.visible?.bottom].join(':');
}
/** A real lowered posture, never inferred merely from failure to detect a
 * raised posture. Require visible head, shoulders, elbows, wrists and palms,
 * matching source dimensions and plausible same-body proportions.
 */
export function evaluateReleasePose({pose,hands,geometry:g}){
 const v=g?.visible;
 if(!v||v.width<120||v.height<120||!pose||!['mediapipe','movenet'].includes(pose.source)||pose.width!==g.sourceWidth||pose.height!==g.sourceHeight)return null;
 const floor=pose.source==='movenet'?.35:.50;
 const arm={};
 for(const side of sides){
  const p=pose[side];
  arm[side]={shoulder:observed(p?.shoulder,g,floor),elbow:observed(p?.elbow,g,floor),wrist:observed(p?.wrist,g,.45),palm:observed(hands?.[side],g,.45)};
  if(Object.values(arm[side]).some(p=>!p))return null;
 }
 const l=arm.left,r=arm.right,span=distance(l.shoulder,r.shoulder),orientation=Math.sign(l.shoulder.x-r.shoulder.x);
 if(!orientation||span<Math.max(10,14*g.scale)||Math.abs(l.shoulder.y-r.shoulder.y)>.65*span)return null;
 const center={x:(l.shoulder.x+r.shoulder.x)/2,y:(l.shoulder.y+r.shoulder.y)/2};
 const nose=observed(pose.nose,g,pose.source==='movenet'?.35:.45);
 if(!nose||Math.abs(nose.x-center.x)>.95*span||nose.y>center.y+.12*span||nose.y<center.y-1.8*span)return null;
 const lengths=[];
 for(const side of sides){
  const {shoulder,elbow,wrist,palm}=arm[side],upper=distance(shoulder,elbow)/span,fore=distance(elbow,wrist)/span;
  if(upper<.12||upper>1.65||fore<.1||fore>1.65||distance(wrist,shoulder)>2.55*span||distance(palm,wrist)>.88*span||
     Math.abs(wrist.x-center.x)>2.35*span||Math.abs(palm.x-center.x)>2.55*span)return null;
  lengths.push(upper,fore);
 }
 if(distance(l.wrist,r.wrist)<.23*span||distance(l.palm,r.palm)<.23*span||orientation*(l.wrist.x-center.x)<-.28*span||-orientation*(r.wrist.x-center.x)<-.28*span)return null;
 for(let j=0;j<2;j++)if(Math.max(lengths[j],lengths[j+2])>1.8*Math.min(lengths[j],lengths[j+2]))return null;
 const strong=sides.every(s=>arm[s].wrist.confidence>=.55&&arm[s].palm.confidence>=.55);
 const lowered=strong&&sides.every(s=>arm[s].wrist.y>=arm[s].shoulder.y+.07*span&&arm[s].palm.y>=arm[s].shoulder.y+.07*span);
 return {lowered,center,span,orientation};
}
const coherent=(a,b)=>!a||!b||(a.orientation===b.orientation&&distance(a.center,b.center)<=.36*Math.max(a.span,b.span)&&Math.max(a.span,b.span)<=1.28*Math.min(a.span,b.span));

export class SelfPlaySession{
 constructor(){this.gate=new StartGestureGate();this.stop();}
 stop(){
  this.state='idle';this.rounds=0;this.startedAt=Infinity;this.deadline=Infinity;this.countdownUntil=Infinity;
  this.armed=false;this.reason='idle';this.progress=0;this.lastTimestamp=-Infinity;this.lastReceived=-Infinity;
  this.releaseFirst=null;this.releaseLast=null;this.releaseCount=0;this.releaseAnchor=null;this.releaseOrigin=null;this.layout='';
 }
 _wait(state,now){
  this.state=state;this.deadline=Math.min(now+WAIT_MS,this.startedAt+MAX_SESSION_MS);this.countdownUntil=Infinity;
  this.invalidate(now);return this.status(now);
 }
 begin(now){this.stop();this.startedAt=now;return this._wait('ready',now);}
 resumePlaying(now){this.stop();this.startedAt=now;this.rounds=1;this.state='playing';this.reason='playing';return this.status(now);}
 enterReplay(now){
  if(this.state!=='playing'||this.rounds>=MAX_ROUNDS||now>=this.startedAt+MAX_SESSION_MS){this.stop();return false;}
  this._wait('replay',now);return true;
 }
 invalidate(now){
  if(!waiting(this.state))return;
  this.armed=this.state==='ready';this.progress=0;this.lastTimestamp=-Infinity;this.lastReceived=-Infinity;
  this.releaseFirst=null;this.releaseLast=null;this.releaseCount=0;this.releaseAnchor=null;this.releaseOrigin=null;this.layout='';
  this.notBefore=now;
  this.reason=this.armed?'raise':'lower';
  this.gate.begin(now);
 }
 _wipe(now){
  // Reset all evidence including release authorization after a stale/broken
  // stream. Evidence from a previously visible person cannot carry over.
  const prior=this.lastTimestamp;
  this.invalidate(now);this.lastTimestamp=prior;
 }
 _enterCountdown(now){
  if(!waiting(this.state))return this.status(now);
  this.state='countdown';this.progress=1;this.reason='confirmed';
  this.countdownUntil=now+COUNTDOWN_MS;
  this.deadline=this.startedAt+MAX_SESSION_MS;
  return this.status(now);
 }
 manualStart(now){
  if(!waiting(this.state))return this.status(now);
  if(now>=this.deadline)return this.tick(now);
  return this._enterCountdown(now);
 }
 observe(sample){
  const {active,timestamp,now,geometry,pose}=sample;
  if(!waiting(this.state))return this.status(now);
  if(now>=this.deadline)return this.tick(now);
  if(active!==true||!validMs(timestamp)||!validMs(now)||timestamp<this.notBefore||timestamp<=this.lastTimestamp||timestamp>now+1||now-timestamp>MAX_AGE_MS){
   this._wipe(validMs(now)?now:this.notBefore);return this.status(now);
  }
  const key=layoutKey(geometry,pose),body=evaluateReleasePose(sample);
  if(!body){this._wipe(now);return this.status(now);}
  if(this.layout&&(key!==this.layout||timestamp-this.lastTimestamp>MAX_GAP_MS||now-this.lastReceived>MAX_GAP_MS||!coherent(body,this.releaseAnchor)))this._wipe(timestamp);
  this.lastTimestamp=timestamp;this.lastReceived=now;this.layout=key;this.releaseAnchor=body;
  if(!this.armed){
   if(!body.lowered){this.releaseFirst=null;this.releaseLast=null;this.releaseCount=0;this.releaseOrigin=null;this.progress=0;this.reason='lower';return this.status(now);}
   if(!this.releaseOrigin||!coherent(body,this.releaseOrigin)){this.releaseFirst=timestamp;this.releaseCount=0;this.releaseOrigin=body;}
   if(this.releaseFirst===null)this.releaseFirst=timestamp;
   this.releaseLast=timestamp;this.releaseCount++;
   this.progress=Math.min(.98,(timestamp-this.releaseFirst)/RELEASE_MS);this.reason='lower-hold';
   if(timestamp-this.releaseFirst>=RELEASE_MS&&this.releaseCount>=3){
    this.armed=true;this.progress=0;this.reason='raise';this.gate.begin(now);
   }
   return this.status(now);
  }
  const g=this.gate.update(sample);
  this.progress=g.progress;this.reason=g.reason;
  if(g.triggered)return this._enterCountdown(now);
  return this.status(now);
 }
 tick(now){
  if((waiting(this.state)||this.state==='countdown')&&now>=this.deadline){
   this.state='expired';this.progress=0;this.reason='timeout';return this.status(now,'expired');
  }
  if(waiting(this.state)&&this.lastReceived!==-Infinity&&now-this.lastReceived>MAX_GAP_MS)this._wipe(now);
  if(this.state==='countdown'&&now>=this.countdownUntil){
   this.state='playing';this.rounds++;this.reason='playing';return this.status(now,'start');
  }
  return this.status(now);
 }
 status(now,event=null){
  return {state:this.state,rounds:this.rounds,progress:this.progress,armed:this.armed,reason:this.reason,seconds:this.state==='countdown'?Math.max(1,Math.ceil((this.countdownUntil-now)/1000)):0,event};
 }
}
