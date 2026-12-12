// Headless input integration. Run with `node check-touch.mjs`.
// Optional: set SHOT_DIR to an existing folder to keep sample frames.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas');
const root=new URL('.',import.meta.url);
const screens=[
 [852,393,[59,59,0,21]], [393,756,[0,0,59,34]], [667,288,[0,0,0,0]], [812,321,[44,44,0,21]],
 [375,557,[0,0,44,34]], [320,500,[0,0,0,0]], [1024,768,[0,0,0,20]], [390,680,[0,0,47,34]]
];
const listeners={},actions={},buttons=new Map(),storage=new Map();
let seed=988;
Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const dom=()=>({style:{},addEventListener(type,f){(listeners[type]??=[]).push(f)}});
const emit=(type,event={})=>{
  for(const f of listeners[type]??[])f({type,preventDefault(){},...event})
};
function makeCanvas(){
  const canvas=Object.assign(createCanvas(1,1),dom()),ctx=canvas.getContext('2d');
  canvas.getContext=kind=>kind==='2d'?ctx:null;
  return canvas
}
const ids={
  view:makeCanvas(),hud:makeCanvas(),art:await loadImage(fs.readFileSync(new URL('gate.webp',root))),
  boot:dom(),playfield:dom(),safe:dom(),nav:{
    replaceChildren(){buttons.clear();for(const k in actions)delete actions[k]},
    appendChild(node){
      buttons.set(node.dataset.action,node);
      actions[node.dataset.action]=node.style.cssText.match(/-?[\d.]+(?=px)/g).map(Number)
    }
  }
};
let now=0,tick,insets=screens[0][2];
Object.assign(globalThis,{
  window:globalThis,Path2D,...dom(),innerWidth:852,innerHeight:393,devicePixelRatio:3,
  getComputedStyle:()=>Object.fromEntries(['Left','Right','Top','Bottom'].map((d,i)=>['padding'+d,insets[i]+'px'])),
  requestAnimationFrame:f=>tick=f,
  localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  document:{...dom(),createElement:n=>n==='canvas'?makeCanvas():{
    dataset:{},style:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this[k]=v}
  },getElementById:k=>ids[k]}
});
// Expose read access to the running application in this process only.
const source=fs.readFileSync(new URL('app.js',root),'utf8').replaceAll("'./","'"+root.href);
const diagnostic=source+'\nexport const peek=()=>({renderer,view,state,camera,g,layout,buttons,axis,pointers,held,fly,mode,spawn,outfit,save});';
await import('./audio.js');
const {peek}=await import('data:text/javascript;base64,'+Buffer.from(diagnostic).toString('base64'));
const {renderer,camera}=peek(),draw3D=renderer.render;
// Retain real scene updates. Rasterize only the selected frames below.
renderer.render=()=>{};
const frame=(ms=100)=>tick(now+=ms);
const state=name=>assert.equal(peek().state,name);
function size(w,h,pad){
  innerWidth=w;innerHeight=h;insets=pad;
  emit('resize');frame()
}
function ptr(type,pointerId,x,y){
  const r=innerHeight>innerWidth;
  emit(type,{pointerId,button:0,clientX:r?innerWidth-y:x,clientY:r?x:y})
}
function action(k,i=1,tap=true){
  assert.ok(actions[k],peek().state+' lacks '+k+'; found '+Object.keys(actions));
  const [x,y,w,h]=actions[k];
  ptr('pointerdown',i,x+w/2,y+h/2);
  if(tap){ptr('pointerup',i,x+w/2,y+h/2);frame()}
}
function safe(){
  const {layout:{W,H,S,L,R,T,B},state}=peek();
  for(const [k,[x,y,w,h]] of Object.entries(actions)){
    const id=state+' '+k+' '+innerWidth+'x'+innerHeight+' '+[x,y,w,h].map(Math.round);
    assert.ok(buttons.get(k)['aria-label'],'Missing accessible name: '+id);
    assert(w>=43.99&&h>=43.99,'Target below 44 CSS px: '+id);
    assert(x>=L*S-.5&&y>=T*S-.5&&x+w<=(W-R)*S+.5&&y+h<=(H-B)*S+.5,'Unsafe bounds: '+id)
  }
}
function snap(label=peek().state){
  const {view,layout:{w,h},state}=peek();
  if(view&&state!=='title')draw3D(view.scene,camera);
  assert.ok(ids.hud.width>0&&ids.hud.height>0&&w&&h);
  if(!process.env.SHOT_DIR)return;
  const out=createCanvas(w,h),c=out.getContext('2d');
  c.drawImage(ids.view,0,0,w,h);c.drawImage(ids.hud,0,0,w,h);
  fs.writeFileSync(process.env.SHOT_DIR+'/cm-ui-'+innerWidth+'-'+label+'.png',out.toBuffer('image/png'))
}
function intro(pause=false){
  state('intro');
  let count=0;
  while(peek().state==='intro'){
    assert.ok(++count<60,'Intro stalled');
    frame(50);
    assert.ok(camera.fov>48&&camera.fov<72,'Intro field of view drift');
    if(pause&&count===12){
      const progress=peek().fly;
      emit('blur');frame();state('pause');emit('focus');action('resume');state('intro');
      assert.equal(peek().fly,progress,'Simulation advanced in background')
    }
  }
  state('game');frame(20)
}
for(const [i,[width,height,pad]] of screens.entries()){
  const mode=i%2,spawn=i%4,outfit=i%3;
  size(width,height,pad);frame();frame();
  state('title');safe();snap();
  action('help');safe();snap();action(i%2?'backHelp':'back');action('sound');
  // The synthetic click that follows a pointerup must not toggle a second time.
  const muted=peek().save.mute;
  buttons.get('sound').click({detail:1});frame();assert.equal(peek().save.mute,muted);
  buttons.get('sound').click({detail:0});frame();assert.equal(peek().save.mute,!muted);
  action('sound');
  action(mode?'siege':'battle');assert.equal(peek().mode,mode);
  action('robe');state('robe');safe();
  action('cloth'+outfit);frame();assert.equal(peek().outfit,outfit);snap();
  action('back');action('ports');state('ports');safe();
  action('point'+spawn);frame();assert.equal(peek().spawn,spawn);snap();
  if(i%3===0)action('back');
  action('start');intro(true);safe();snap();
  const {g,view,layout:{W,H,S,L,B,u}}=peek();
  assert.deepEqual([g.mode,g.spawn,g.p.outfit],[mode,spawn,outfit]);
  const saved=JSON.parse(storage.get('forbidden-night-1'));
  assert.deepEqual([saved.mode,saved.spawn,saved.outfit],[mode,spawn,outfit]);
  const a=g.p.x,b=g.p.z,xx=(L+105*u)*S,yy=(H-B-100*u)*S;
  ptr('pointerdown',2,xx,yy);ptr('pointermove',2,xx,yy-65);
  action('fire',3,false);frame(40);
  assert.ok(peek().held.fire&&peek().axis.z<-.98);
  const x=W*.58*S,y=H*.55*S,goal=view.follow.goal,pitch=view.follow.pitch;
  ptr('pointerdown',4,x,y);ptr('pointermove',4,x+39,y+19);frame(40);
  assert.ok(view.follow.goal<goal-.06&&view.follow.pitch>pitch+.023,'Concurrent camera drag failed');
  for(const k of ['jump','swap','dash','heal'])action(k,5);
  assert.ok(g.p.gun&&Math.hypot(g.p.x-a,g.p.z-b)>1);
  ptr('pointercancel',2,50,50);ptr('lostpointercapture',3,300,300);ptr('pointerup',4,x+39,y+19);frame(40);
  assert.ok(!peek().held.fire&&!peek().axis.z&&!peek().pointers.size);
  const [fx,fy,fw,fh]=actions.fire;
  action('fire',22,false);
  for(let j=0;j<42;j++){
    ptr('pointermove',22,fx+fw/2+(j%2*.3),fy+fh/2+.5);frame(36)
  }
  assert.equal(view.follow.manual,0,'Finger jitter interrupted tracking');
  ptr('pointermove',22,fx+fw/2+14,fy+fh/2+10);
  assert.ok(view.follow.manual>1,'Deliberate drag ignored');snap('active');
  action('center');action('map');state('map');safe();snap();
  assert.ok(!peek().pointers.size&&!peek().held.fire);
  action('back');state('game');action('map');action('resume');state('game');
  action('pause');safe();snap();action('help');action('back');state('pause');action('resume');
  emit('blur');frame();emit('focus');frame();state('pause');
  action('leave');safe();action('resume');action('pause');action('leave');action('home');state('title');
  if(i<2||i===4){
    action('start');intro();
    emit('keydown',{target:{},code:'KeyW'});frame();frame();
    assert.ok(peek().g.p.speed>1);
    size(height,width,pad[2]?[59,59,0,21]:[0,0,44,34]);state('pause');
    assert.ok(!peek().axis.z);size(width,height,pad);
    action('resume');state('game');
    action('fire',3,false);document.hidden=true;emit('visibilitychange');frame();
    assert.ok(!peek().held.fire);document.hidden=false;emit('visibilitychange');frame();
    state('pause');action('resume');
    action('fire',3,false);emit('webglcontextlost');frame();
    state('pause');assert.ok(!peek().held.fire&&!peek().pointers.size);
    assert.equal(ids.boot.style.display,'flex');
    emit('webglcontextrestored');frame();assert.equal(ids.boot.style.display,'none');
    state('pause');action('resume');state('game');
    // Results are isolated UI fixtures. Natural match outcomes are checked by verify.mjs.
    for(const result of ['dead','win']){
      peek().g.status=result;frame();frame();frame();frame();state(result);safe();snap();
      if(result==='dead'){action('again');intro();assert.equal(peek().g.mode,mode)}
      else action('home')
    }
    state('title');assert.ok(peek().save[mode?'clears':'wins']>0);
  }
  console.log(width,height,'mode',mode,'spawn',spawn,'outfit',outfit,'PASS')
}
