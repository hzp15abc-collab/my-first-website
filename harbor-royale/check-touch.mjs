import {createRequire} from 'module';const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas');
import assert from 'node:assert/strict';
const actions={},listeners={};
let seed=2342;
Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const dom=()=>({style:{},addEventListener:(n,f)=>(listeners[n]??=[]).push(f)});
const mkCanvas=()=>{const c=Object.assign(createCanvas(1,1),dom()),ctx=c.getContext('2d');c.getContext=n=>n==='2d'?ctx:null;return c};
const ids={view:mkCanvas(),hud:mkCanvas(),boot:dom(),playfield:dom(),safe:dom(),nav:{replaceChildren(){for (const k in actions)delete actions[k]},appendChild(n){actions[n.dataset.action]=n.style.cssText.match(/-?[\d.]+/g).map(Number)}}};
let tick,now=0,pad=[59,59,0,21];
const call=(n,e)=>{for(const f of listeners[n]??[])f(e)};
Object.assign(globalThis,{window:globalThis,Path2D,document:{...dom(),createElement:n=>n==='canvas'?mkCanvas():{dataset:{},style:{},addEventListener(){},setAttribute(){}},getElementById:k=>ids[k]},...dom(),innerWidth:852,innerHeight:393,devicePixelRatio:3,getComputedStyle:()=>Object.fromEntries(['Left','Right','Top','Bottom'].map((d,i)=>['padding'+d,pad[i]])),requestAnimationFrame:f=>tick=f});
import fs from 'node:fs';
// Bind the diagnostic view only inside this process. No game file changes.
const root=new URL('.',import.meta.url).href;
const app=fs.readFileSync(new URL('app.js',root),'utf8').replaceAll("'./","'"+root);
const diagnostic=app+'\nexport const peek=()=>({renderer,view,state,camera,g,buttons,axis,pointers,held,layout,spawn,fly});';
await import('./sound.js');
const {peek}=await import('data:text/javascript;base64,'+Buffer.from(diagnostic).toString('base64'));
const {renderer,view,camera}=peek(),render=renderer.render;
renderer.render=()=>{};
function frame(dt=100){tick(now+=dt)}
function ptr(type,i,x,y){const rot=innerHeight>innerWidth;call(type,{type,pointerId:i,button:0,preventDefault(){},clientX:rot?innerWidth-y:x,clientY:rot?x:y})}
function action(k,i=1,tap=true){
 assert(actions[k],k+' missing '+Object.keys(actions));
 const [x,y,w,h]=actions[k];
 assert(w>43.99&&h>43.99,k+' small');
 ptr('pointerdown',i,x+w/2,y+h/2);if(tap){ptr('pointerup',i,x+w/2,y+h/2);frame()}
}
function snap(){
 const {layout:{w,h}}=peek();
 render(view.scene,camera);
 assert.ok(w>0&&h>0&&ids.view.width&&ids.view.height);
}
for(const [spawn,[w,h,ss]] of [[852,393,[59,59,0,21]],[393,756,[0,0,59,34]],[667,288,[0,0,0,0]],[812,321,[44,44,0,21]],[375,557,[0,0,44,34]],[320,500,[0,0,0,0]]].entries()){
 innerWidth=w;innerHeight=h;pad=ss;call('resize');frame();frame();frame();
 if([852,667,375].includes(w))snap('title');
 action('help');action('back');action('sound');action('ports');frame();
 action('point'+spawn%4);
 if(w===852||w===375)snap('ports');
 action('start');
 assert.equal(peek().g.spawn,spawn%4);assert.equal(peek().state,'drop');
 let count=0,prev=null;
 while(peek().state==='drop'){
   assert.ok(count<60,'Stalled during landing');
   frame(50);count++;
   if([7,44].includes(count)&&w===852)snap('drop'+count);
   if(count===14){call('blur');frame();assert.equal(peek().state,'pause');call('focus');action('resume');assert.equal(peek().state,'drop');frame(50)}
   if(peek().state==='game')console.log('landing',w,'cam jump',camera.position.distanceTo(prev.pos).toFixed(2),'angle',Math.round(57*camera.quaternion.angleTo(prev.q)),'fov',camera.fov-prev.fov,'fade',view.follow.fade)
   prev={pos:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov};
 }
 assert.equal(peek().state,'game');frame(20);
 snap('game');
 const {g,layout:{W,H,S,L,R,B,u}}=peek();
 const a=g.p.x,b=g.p.z,yaw=view.follow.yaw;
 const [hx,,hw]=actions.heal;
 const width=W-L-R;
 assert.ok(hx+hw-.5<=((W+L-R)/2-Math.min(218,width*.248)*.5+1)*S,'Health and heal overlap');
 for(const [k,[x,y,bw,bh]] of Object.entries(actions))if(x<L*S-.5||y<0||x+bw>(W-R)*S+.5||y+bh>(H-B)*S+.5)assert.fail('Unsafe '+w+' '+k+' '+[x,y,bw,bh]);
 const xx=(L+110*u)*S,yy=(H-B-110*u)*S;
 ptr('pointerdown',2,xx,yy);ptr('pointermove',2,xx,yy-50);
 action('fire',3,false);frame(40);
 assert.ok(peek().held.fire);assert.ok(peek().axis.z<=-.98);
 let x=(W*.58)*S,y=(H*.55)*S;
 ptr('pointerdown',4,x,y);ptr('pointermove',4,x+39,y+19);frame(40);
 assert.ok(view.follow.yaw<yaw-.05);assert.ok(view.follow.pitch>.29);
 action('jump',5);action('swap',6);action('dash',6);action('heal',6);
 assert.ok(g.p.gun);assert.ok(Math.hypot(g.p.x-a,g.p.z-b)>1);
 ptr('pointercancel',2,50,50);ptr('lostpointercapture',3,300,300);ptr('pointerup',4,x+39,y+19);frame(40);
 assert.ok(!peek().held.fire&&!peek().axis.z&&!peek().pointers.size);
 const [fx,fy,fw,fh]=actions.fire;
 action('fire',22,false);
 for(let i=0;i<42;i++){
   ptr('pointermove',22,fx+fw/2+(i%2*.3),fy+fh/2+.5);
   frame(36);
 }
 assert.equal(view.follow.manual,0);assert.ok(view.follow.manual<.7,'Micro movement interrupted tracking');
 ptr('pointermove',22,fx+fw/2+14,fy+fh/2+10);
 assert.ok(view.follow.manual>1);
 action('center');action('map');if(w===852)snap('map');assert.ok(!peek().pointers.size&&!peek().held.fire);action('back');assert.equal(peek().state,'game');action('map');action('resume');action('pause');action('help');action('back');action('resume');call('blur');frame();call('focus');frame();action('leave');action('resume');action('pause');action('leave');action('home');
 assert.equal(peek().state,'title');
 if([852,375].includes(w)){
   action('start');for(let i=0;i<32&&peek().state==='drop';i++)frame(91);assert.equal(peek().state,'game');
   const game=peek().g;
   call('keydown',{target:{},code:'KeyW',preventDefault(){}});frame();frame();
   assert.ok(game.p.speed>1);
   innerWidth=h;innerHeight=w;pad=ss[2]?[59,59,0,21]:[0,0,44,34];
   call('resize');frame();
   assert.equal(peek().state,'pause');assert.ok(!peek().axis.z);
   innerWidth=w;innerHeight=h;pad=ss;call('resize');frame();
   action('resume');game.status='dead';frame();frame();frame();frame();
   snap('dead');action('again');
   for(let i=0;i<32&&peek().state==='drop';i++)frame(91);assert.equal(peek().state,'game');
   peek().g.status='win';frame();frame();frame();frame();
   snap('win');action('home');
   call('webglcontextlost',{preventDefault(){}});frame();
   assert.equal(ids.boot.style.display,'flex');
   call('webglcontextrestored');frame();
   assert.equal(ids.boot.style.display,'none');
 }
 console.log(w,h,'PASS');
}
