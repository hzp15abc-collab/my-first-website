/*
 * W2-A1 / G1b laboratory Candidate B ONLY.
 * Independent word rules and time-gated target state. V1.7 frozen source
 * supplies geometry, vector fruit artwork, split/juice artwork and hand trail
 * rendering; its fruit gameplay state, launch logic and scoring are not used.
 * No camera data, network, storage, or audio playback in this engine.
 */
import {FruitGame, FRUIT_TYPES, FRUIT_POINTS, TRACK_GAP_MS, SWIPE_WINDOW_MS,
  COLLISION_HISTORY_MS, pointSegmentDistance, segmentCircleHit, fruitPresentation,
  GAME_LIMITS} from './legacy/game.js';
import {drawObject} from './art.mjs';

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
const clock=()=>globalThis.performance?.now?.()??Date.now();
const APPROVED_FRUIT_HASH=Object.freeze({apple:'e6f53a81b1b1397c8f1cf20f4591d0a2bfb9d179b7646638e23860ba6b9f58f3',watermelon:'346785a17033011fab64d83cf343ffcffc5b63dc2071a35da732c346fd8c3083'});
export const isFruit=f=>f?.word?.fruit===true&&f.type in APPROVED_FRUIT_HASH&&f.word.id===f.type&&f.word.en?.toLowerCase()===f.type&&f.word.image==='assets/cards/'+f.type+'.png'&&f.word.sha256===APPROVED_FRUIT_HASH[f.type];
const noop=()=>{};
const seeded=(seed=917231)=>{
  let a=Number(seed)>>>0;
  return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};
};
function shuffle(list,rng){
  const out=[...list];
  for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
  return out;
}

/** Word selection/scoring owns no geometry, drawing, or audio. */
export class WordRound {
  constructor(words,seed,choices){
    this.rng=seeded(seed);
    const unique=[...new Map(words.filter(w=>w?.id&&w?.en).map(w=>[w.id,w])).values()];
    this.full=Object.freeze(unique);
    // Application rounds take a bounded sample. Small explicit test packs
    // are not padded with other themes or duplicate pseudo words.
    this.pool=Object.freeze((unique.length>12?shuffle(unique,this.rng).slice(0,10):[...unique]));
    this.choices=clamp(Math.round(Number(choices)||2),2,3);
    this.bag=[];
    this.previous=null;
    this.target=null;
    this.options=[];
  }
  next(){
    if(!this.bag.length){
      this.bag=shuffle(this.pool,this.rng);
      if(this.bag.length>1&&this.bag[0].id===this.previous){
        [this.bag[0],this.bag[1]]=[this.bag[1],this.bag[0]];
      }
    }
    this.target=this.bag.shift()??null;
    this.previous=this.target?.id??null;
    return this.target;
  }
  question(){
    // Never ask the child to distinguish known visually/semantically
    // confusable pictures. Check both directions, including new A/Q pairs.
    const list=w=>Array.isArray(w?.confusable)?w.confusable:String(w?.confusable??'').split(/[,;，；]/).map(x=>x.trim()).filter(Boolean);
    const confused=(a,b)=>list(a).includes(b.id)||list(b).includes(a.id);
    for(let attempt=0;attempt<this.pool.length;attempt++){
      const target=this.next();if(!target)break;
      const local=shuffle(this.pool.filter(w=>w.id!==target.id&&!confused(target,w)),this.rng);
      const extra=shuffle(this.full.filter(w=>w.id!==target.id&&!local.includes(w)&&!confused(target,w)),this.rng);
      const distinct=[];
      for(const w of [...local,...extra]){
        if(distinct.every(other=>!confused(w,other)))distinct.push(w);
        if(distinct.length>=this.choices-1)break;
      }
      if(distinct.length>=this.choices-1){
        this.options=shuffle([target,...distinct],this.rng);return target;
      }
    }
    this.options=[];this.target=null;return null;
  }
  accepts(word){
    return this.target?.id===word.id;
  }
}

/** Frozen V1.7 hand validity / same-sample-time swept collision interpretation,
 *  separated from targets. The port deliberately keeps the thresholds and
 *  interpolation rules rather than widening the blade or guessing future
 *  target/hand positions. First selection ends a stroke, including a wrong
 *  selection (so a single swipe cannot answer multiple picture options).
 */
class TimestampSweptInput {
  constructor(engine){this.e=engine;this.hands=new Map();this.frames=[];}
  clear(){this.hands.clear();}
  reset(){this.clear();this.frames=[];}
  expire(){
    const t=clock();
    for(const [key,h] of this.hands)if(t-h.point.t>TRACK_GAP_MS)this.hands.delete(key);
  }
  record(timestamp=clock()){
    const e=this.e;
    if(!e.accepting||!Number.isFinite(timestamp))return;
    const last=this.frames.at(-1);
    if(last&&timestamp<=last.t)return;
    const targets=new Map();
    for(const f of e.fruits){
      targets.set(f,{x:f.x,y:f.y,r:f.r*fruitPresentation(f,e.shouldReduceMotion).scale});
    }
    this.frames.push({t:timestamp,targets});
    const cutoff=timestamp-COLLISION_HISTORY_MS;
    while(this.frames.length>2&&(this.frames[1].t<cutoff||this.frames.length>40))this.frames.shift();
  }
  point(id,p,timestamp=clock(),{force=false,receivedAt}={}){
    const e=this.e,key=`${force?'sim':'hand'}:${String(id)}`;
    if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.y)){this.hands.delete(key);return;}
    if(!e.accepting)return;
    const t=Number.isFinite(timestamp)?timestamp:clock();
    const next={x:clamp(p.x,-e.width,e.width*2),y:clamp(p.y,-e.height,e.height*2),t};
    const prevState=this.hands.get(key),prev=prevState?.point;
    const gap=prev?t-prev.t:Infinity;
    const dist=prev?Math.hypot(next.x-prev.x,next.y-prev.y):0;
    const jumped=dist>Math.hypot(e.width,e.height)*.56;
    const timely=force||!Number.isFinite(receivedAt)||receivedAt-t<=COLLISION_HISTORY_MS;
    const connected=prev&&gap>0&&gap<=TRACK_GAP_MS&&(!jumped||force)&&timely&&prevState?.timely!==false;
    const stroke=connected?[...prevState.stroke.filter(p=>t-p.t<210),next].slice(-14):[next];
    const pending=connected?[...(prevState.pending??[prev]).filter(p=>t-p.t<=SWIPE_WINDOW_MS),next].slice(-16):[next];
    const state={point:next,stroke,force,pending,timely};
    this.hands.set(key,state);
    if(force){this._direct(connected?prev:next,next);return;}
    if(!connected)return;
    const threshold=clamp(Math.min(e.width,e.height)*.020,12,13);
    let length=0,first=-1;
    for(let i=pending.length-2;i>=0;i--){
      const a=pending[i],b=pending[i+1];
      length+=Math.hypot(b.x-a.x,b.y-a.y);
      const net=Math.hypot(next.x-a.x,next.y-a.y),ms=next.t-a.t;
      if(ms>0&&net>=threshold&&net*1000/ms+1e-6>=65&&net>=length*.70&&
        (pending.length-i>=3||net>=threshold*1.55))first=i;
    }
    if(first<0)return;
    for(let i=first;i<pending.length-1;i++){
      if(!e.accepting)break;
      const selected=Number.isFinite(receivedAt)
        ?this._historical(pending[i],pending[i+1],receivedAt)
        :this._direct(pending[i],pending[i+1]);
      if(selected)break;
    }
    state.pending=[next];
  }
  _direct(a,b){
    const e=this.e,bladeRadius=clamp(Math.min(e.width,e.height)*.026,8,18);
    const {left,right,top,bottom}=e.playArea;
    for(const target of [...e.fruits]){
      const visibleRadius=target.r*fruitPresentation(target,e.shouldReduceMotion).scale;
      if(target.y<top||target.y>bottom||target.x<left||target.x>right||
         !segmentCircleHit(a,b,{...target,r:visibleRadius},bladeRadius))continue;
      if(e._select(target,a,b))return true;
    }
    return false;
  }
  _historical(a,b,receivedAt){
    const e=this.e;
    if(!this.frames.length||b.t<=a.t)return false;
    const start=Math.max(a.t,receivedAt-COLLISION_HISTORY_MS),end=Math.min(b.t,receivedAt);
    if(end<start)return false;
    const bladeRadius=clamp(Math.min(e.width,e.height)*.026,8,18);
    const area=e.playArea;
    const handAt=t=>{const f=(t-a.t)/(b.t-a.t);return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f)}};
    for(const target of [...e.fruits]){
      for(let i=0;i<this.frames.length;i++){
        const frame=this.frames[i],after=this.frames[i+1],from=frame.targets.get(target);
        if(!from)continue;
        const until=after?.t??receivedAt,t0=Math.max(start,frame.t),t1=Math.min(end,until);
        if(t1<t0)continue;
        const to=after&&after.t-frame.t<=80?after.targets.get(target)??from:from;
        const at=t=>{
          const f=until>frame.t?clamp((t-frame.t)/(until-frame.t),0,1):0;
          return {x:mix(from.x,to.x,f),y:mix(from.y,to.y,f),r:mix(from.r,to.r,f)};
        };
        const p=at(t0),q=at(t1);
        // Only the portion of the trajectory present in the displayed area.
        let low=0,high=1;
        for(const [k,min,max] of [['x',area.left,area.right],['y',area.top,area.bottom]]){
          const delta=q[k]-p[k];
          if(Math.abs(delta)<1e-8){if(p[k]<min||p[k]>max){low=1;high=0;}continue;}
          const f0=(min-p[k])/delta,f1=(max-p[k])/delta;
          low=Math.max(low,Math.min(f0,f1));high=Math.min(high,Math.max(f0,f1));
        }
        if(high<low)continue;
        const u=mix(t0,t1,low),v=mix(t0,t1,high),c=at(u),d=at(v),h=handAt(u),j=handAt(v);
        if(pointSegmentDistance(0,0,h.x-c.x,h.y-c.y,j.x-d.x,j.y-d.y)<=Math.min(c.r,d.r)+bladeRadius){
          if(e._select(target,a,b))return true;
        }
      }
    }
    return false;
  }
}

/** Geometry and presentation use the unchanged V1.7 FruitGame class only
 *  as a composition adapter; its game start/update/hit/spawn never execute.
 */
class ArtAdapter {
  constructor(canvas){this.k=new FruitGame({canvas});this.k.difficulty='active';}
  draw(engine){
    const k=this.k,ctx=k.ctx;
    k.running=engine.running;k.paused=engine.paused;
    k.fruits=engine.fruits.filter(isFruit);
    k.halves=engine.halves;k.particles=engine.particles;k.popups=[];
    k.hands=new Map();
    k.draw();
    const area=engine.playArea;
    ctx.save();ctx.beginPath();ctx.rect(area.left,area.top,area.width,area.height);ctx.clip();
    for(const t of engine.fruits){
      if(isFruit(t))continue;
      const {scale,opacity}=fruitPresentation(t,engine.shouldReduceMotion);
      const r=t.r;
      const word=t.word??engine.wordById.get(t.type);
      ctx.save();ctx.translate(t.x,t.y);ctx.scale(scale,scale);ctx.globalAlpha=opacity;
      ctx.beginPath();ctx.arc(0,0,r*.95,0,Math.PI*2);
      const fill=ctx.createRadialGradient(-r*.24,-r*.34,r*.08,0,0,r*1.08);
      fill.addColorStop(0,'#fcfffb');fill.addColorStop(.72,'#d2f7f4');fill.addColorStop(1,'#8dd4d5');
      ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=Math.max(2,r*.04);ctx.stroke();
      drawObject(ctx,word,0,r*.04,r*.86);
      ctx.restore();
    }
    // Local, positive or retry-only halo. Never cover the whole child image.
    for(const h of engine.halos){
      const t=h.life/h.maxLife;
      ctx.save();ctx.globalAlpha=clamp(t,0,1)*.74;
      ctx.beginPath();ctx.arc(h.x,h.y,h.r*(1+(1-t)*.6),0,Math.PI*2);
      ctx.strokeStyle=h.wrong?'#ffe1a5':'#f5ffb7';ctx.lineWidth=3.5;ctx.stroke();ctx.restore();
    }
    ctx.restore();
    k.hands=engine.input.hands;
    if(!engine.paused)k.drawHands();
    // Do not let the legacy kernel own, mutate or respawn targets on resize.
    k.running=false;k.fruits=[];k.hands=new Map();k.halves=[];k.particles=[];
  }
  celebrate(engine,target,a,b){
    if(engine.shouldReduceMotion){engine.halos.push({x:target.x,y:target.y,r:target.r,life:.42,maxLife:.42});return;}
    if(isFruit(target)){
      const k=this.k;
      k.halves=engine.halves;k.particles=engine.particles;
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      // Keep exactly the legacy halves/fruit juice art and particle budget.
      k.split({vx:0,vy:0,rot:0,...target},angle);
      k.burst(target,false);
      k.halves=[];k.particles=[];
    }else{
      // Concept/animal/etc. never split; reward is a short, gentle star ring.
      const r=target.r;
      for(let i=0;i<12;i++){
        const theta=Math.PI*2*i/12,life=.57;
        const speed=r*(1.4+i%3*.27);
        engine.particles.push({x:target.x,y:target.y,vx:Math.cos(theta)*speed,vy:Math.sin(theta)*speed,
          r:r*.055,life,maxLife:life,star:true,color:i%2?'#ffed9f':'#c3f9ed'});
      }
      if(engine.particles.length>GAME_LIMITS.particles)engine.particles.splice(0,engine.particles.length-GAME_LIMITS.particles);
      engine.halos.push({x:target.x,y:target.y,r,life:.5,maxLife:.5});
    }
  }
}

export class Engine{
  constructor({canvas,words=[],onHit=noop,onEnd=noop,onScore=noop,onTime=noop,onWrong=noop,onPrompt=noop,onUnavailable=noop}={}){
    this.canvas=canvas;
    this.art=new ArtAdapter(canvas);
    this.input=new TimestampSweptInput(this);
    this.words=Array.from(words??[]);
    this.wordById=new Map(this.words.map(w=>[w.id,w]));
    this.onHit=onHit;this.onEnd=onEnd;this.onScore=onScore;this.onTime=onTime;this.onWrong=onWrong;this.onPrompt=onPrompt;this.onUnavailable=onUnavailable;
    this.running=false;this.paused=false;this.phase='ended';this.mode='explore';
    this.score=0;this.remaining=0;this.lastTime=0;this.elapsed=0;
    this.nextId=1;this.targetWord=null;this.fruits=[];this.halves=[];this.particles=[];this.halos=[];
    this.round=null;this.launchOrdinal=0;this.launchRng=seeded();
    this.spawnIn=0;
  }
  get width(){return this.art.k.width;}
  get height(){return this.art.k.height;}
  get dpr(){return this.art.k.dpr;}
  get playArea(){return this.art.k.playArea;}
  get targetRadius(){return this.art.k.targetRadius;}
  get shouldReduceMotion(){return this.art.k.shouldReduceMotion;}
  get accepting(){return this.running&&!this.paused&&this.phase==='playing';}
  get hands(){return this.input.hands;}
  get frameHistory(){return this.input.frames;}
  setReducedMotion(value=null){this.art.k.setReducedMotion(value);}
  start({mode='explore',words=this.words,duration=75,choices=2,seed=917231}={}){
    this.stop();
    this.mode=mode==='find'?'find':'explore';
    const source=Array.isArray(words)?words:this.words;
    this.wordById=new Map(source.map(w=>[w.id,w]));
    this.round=new WordRound(source,seed,choices);
    this.launchRng=seeded((Number(seed)^0x29b3d7f5)>>>0);
    const d=Number(duration);
    this.remaining=Number.isFinite(d)?Math.max(1,d):75;
    this.lastTime=Math.ceil(this.remaining);this.elapsed=0;
    this.running=true;this.paused=false;this.score=0;this.nextId=1;this.launchOrdinal=0;this.targetWord=null;
    this.onScore(0);this.onTime(this.lastTime);
    if(!this.round.pool.length){this._end();return;}
    if(this.mode==='find')this._nextQuestion();
    else{
      this.phase='playing';this._launch(this.round.next());
    }
  }
  _nextQuestion(){
    this.input.reset();this.fruits=[];
    this.targetWord=this.round.question();
    this.phase='prompt';
    if(this.targetWord)this.onPrompt(this.targetWord);
    else {this.stop();this.onUnavailable('当前主题无法组成安全、清晰的听音配对。请选择其他主题或自由探索。');}
  }
  enableChoices(){
    if(!this.running||this.paused||this.mode!=='find'||this.phase!=='prompt')return false;
    this.input.reset();this.phase='playing';this._layoutChoices();return true;
  }
  replayPrompt(){
    if(!this.running||this.paused||this.mode!=='find'||!['playing','prompt'].includes(this.phase)||!this.targetWord)return false;
    this.phase='prompt';this.fruits=[];this.input.reset();this.onPrompt(this.targetWord);return true;
  }
  _placeForLaunch(r){
    const k=this.art.k,area=this.playArea,bounds=k.activeBounds(r);
    const r1=this.launchRng();
    const leftFirst=this.launchOrdinal%2===0;
    const x=mix(bounds.minX,bounds.maxX,leftFirst?.20:.80);
    const drift=Math.min(this.width*.06,(bounds.maxX-bounds.minX)*.2);
    const endX=clamp(x+(leftFirst?drift:-drift),bounds.minX,bounds.maxX);
    const y=area.bottom+r*1.02;
    const peak=mix(bounds.minY,bounds.maxY,.32+.24*r1);
    const gravity=Math.max(120,area.height*.9);
    const vy=-Math.sqrt(2*gravity*Math.max(1,y-peak));
    const flight=(-vy+Math.sqrt(vy*vy+2*gravity*r*.48))/gravity;
    if(this.shouldReduceMotion)return {x,y:peak,r,g:0,vy:0,vx:0,minX:bounds.minX,maxX:bounds.maxX,rot:0,vr:0};
    return {x,y,r,g:gravity,vy,vx:(endX-x)/Math.max(.1,flight),minX:bounds.minX,maxX:bounds.maxX,
      rot:(this.launchRng()-.5)*.48,vr:this.shouldReduceMotion?0:(this.launchRng()-.5)*.84};
  }
  _make(word,fields){
    return {id:this.nextId++,type:word.id,word,...fields};
  }
  _launch(word){
    if(!word)return;
    this.targetWord=word;
    const r=this.targetRadius;
    this.fruits=[this._make(word,this._placeForLaunch(r))];
    this.launchOrdinal++;this.spawnIn=0;
  }
  _layoutChoices(){
    const all=this.round.options;
    if(!all.length)return;
    const k=this.art.k,area=this.playArea,n=all.length;
    // Fit two or three separate touchable pictures inside measured reach
    // as well as the visible camera bounds. Tight layouts use smaller art
    // rather than overlapping or placing an invisible choice.
    let r=Math.min(this.targetRadius,(area.width-12)/(n*2.55),area.height*.18);
    if(k.reachZone){
      const hspan=(k.reachZone.maxX-k.reachZone.minX)*this.width;
      r=Math.min(r,Math.max(20,hspan/(n*2.2)));
    }
    r=Math.max(15,r);
    let b=k.activeBounds(r);
    if(b.maxX-b.minX<r*2.25*(n-1)){
      r=Math.min(r,Math.max(14,(b.maxX-b.minX)/(2.25*Math.max(1,n-1))));
      b=k.activeBounds(r);
    }
    const y=(b.minY+b.maxY)/2;
    const center=(b.minX+b.maxX)/2;
    const spread=Math.min((b.maxX-b.minX)/Math.max(1,n-1),r*3.2);
    this.fruits=all.map((w,i)=>this._make(w,{x:center+(i-(n-1)/2)*spread,y,r,g:0,vx:0,vy:0,rot:0,vr:0}));
  }
  /** Called only after shell has presented/played its full answer feedback. */
  finishFeedback(){
    if(!this.running||this.paused||this.phase!=='feedback')return false;
    this.input.reset();
    if(this.mode==='find')this._nextQuestion();
    else {this.phase='playing';this._launch(this.round.next());}
    return true;
  }
  _select(target,a,b){
    if(!this.accepting||!this.fruits.includes(target))return false;
    const w=target.word??this.wordById.get(target.type);
    if(!w)return false;
    if(this.mode==='find'&&!this.round.accepts(w)){
      // Remain playable for an explicit retry. Do not carry this stroke or
      // any simultaneous pointer's history into the retry.
      this.halos.push({x:target.x,y:target.y,r:target.r,wrong:true,life:.35,maxLife:.35});
      if(this.halos.length>8)this.halos.shift();
      this.input.reset();this.onWrong(w);
      return true;
    }
    // Set phase / remove all selectable objects before any callback. This
    // makes duplicate same-frame two-hand collisions and reentrance inert.
    this.phase='feedback';
    this.fruits=[];this.input.reset();
    this.score+=FRUIT_POINTS;
    this.art.celebrate(this,target,a,b);
    this.onScore(this.score);
    this.onHit(w,{entityId:target.id,x:target.x,y:target.y,mode:this.mode,score:this.score});
    return true;
  }
  update(dtSeconds){
    if(!this.running||this.paused||!Number.isFinite(dtSeconds)||dtSeconds<=0)return;
    const dt=Math.min(dtSeconds,.075);
    // Prompt/feedback time is education, not a countdown punishment.
    if(this.phase==='playing'){
      this.elapsed+=dtSeconds;
      this.remaining=Math.max(0,this.remaining-dtSeconds);
      const sec=Math.ceil(this.remaining);
      if(sec!==this.lastTime){this.lastTime=sec;this.onTime(sec);}
      if(this.remaining<=0){this._end();return;}
      if(this.mode==='explore'){
        const area=this.playArea;
        for(const f of this.fruits){
          f.x=clamp(f.x+(f.vx??0)*dtSeconds,f.minX??0,f.maxX??this.width);
          f.y+=(f.vy??0)*dtSeconds+.5*(f.g??0)*dtSeconds*dtSeconds;
          f.vy=(f.vy??0)+(f.g??0)*dtSeconds;
          f.rot=(f.rot??0)+(f.vr??0)*dtSeconds;
        }
        const had=this.fruits.length>0;
        this.fruits=this.fruits.filter(f=>(f.vy??0)<0||f.y<area.bottom+f.r*1.5);
        if(had&&!this.fruits.length){this.spawnIn=.18;this.input.reset();}
        else if(!this.fruits.length){
          this.spawnIn-=dtSeconds;
          if(this.spawnIn<=0)this._launch(this.round.next());
        }
      }
    }
    for(const h of this.halves){h.x+=h.vx*dt;h.y+=h.vy*dt;h.vy+=(h.g||420)*dt;h.rot+=h.vr*dt;h.life-=dt;}
    for(const p of this.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=350*dt;p.life-=dt;}
    for(const h of this.halos)h.life-=dt;
    this.halves=this.halves.filter(h=>h.life>0);
    this.particles=this.particles.filter(p=>p.life>0);
    this.halos=this.halos.filter(h=>h.life>0);
    this.input.expire();
  }
  _end(){
    if(!this.running)return;
    this.running=false;this.paused=false;this.phase='ended';this.fruits=[];
    this.halves=[];this.particles=[];this.halos=[];this.input.reset();
    this.onEnd({score:this.score});
  }
  pause(){if(this.running){this.paused=true;this.input.reset();}}
  resume(){if(this.running){this.paused=false;this.input.reset();}}
  stop(){
    this.running=false;this.paused=false;this.phase='ended';this.fruits=[];
    this.halves=[];this.particles=[];this.halos=[];this.targetWord=null;this.input.reset();
  }
  resize(){
    const k=this.art.k,w=k.width,h=k.height,oldDpr=k.dpr;
    k.running=false;k.resize();
    if(w===k.width&&h===k.height&&oldDpr===k.dpr)return;
    this._onGeometryChanged();
  }
  setCameraBounds(rect=null){
    this.art.k.running=false;
    const changed=this.art.k.setCameraBounds(rect);
    if(changed)this._onGeometryChanged();
    return changed;
  }
  setReachZone(zone=null){
    const k=this.art.k,old=k.reachZone,updated=k.setReachZone(zone);
    // The shell normally calibrates once; don't regenerate on tiny frame
    // jitter if a continuous input adapter updates the measured reach.
    const changed=(!old)!==(!updated)||!!(old&&updated&&['minX','maxX','minY','maxY'].some(i=>Math.abs((old[i]??0)-(updated[i]??0))>.04));
    if(changed)this._onGeometryChanged();
    return updated;
  }
  _onGeometryChanged(){
    this.input.reset();this.halves=[];this.particles=[];this.halos=[];
    if(!this.running||this.phase!=='playing')return;
    if(this.mode==='find')this._layoutChoices();
    else if(this.targetWord)this._launch(this.targetWord);
  }
  clearHands(){this.input.clear();}
  resetInputHistory(){this.input.reset();}
  setHand(id,point,t,options){this.input.point(id,point,t,options);}
  recordFrame(t){this.input.record(t);}
  draw(){this.art.draw(this);}
}
