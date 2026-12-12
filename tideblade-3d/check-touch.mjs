import {createRequire} from 'module';const {createCanvas,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas');
import assert from 'node:assert/strict';
const actions={},listeners={};
const dom=()=>({style:{},addEventListener:(n,f)=>(listeners[n]??=[]).push(f)});
const mkCanvas=()=>{const c=Object.assign(createCanvas(1,1),dom()),ctx=c.getContext('2d');c.getContext=n=>n==='2d'?ctx:null;return c};
const ids={view:mkCanvas(),hud:mkCanvas(),boot:dom(),playfield:dom(),safe:dom(),nav:{replaceChildren(){for (const k in actions)delete actions[k]},appendChild(n){actions[n.dataset.action]=n.style.cssText.match(/-?[\d.]+/g).map(Number)}}};
let tick,now=0,pad=[59,59,0,21];
const call=(n,e)=>{for(const f of listeners[n]??[])f(e)};
Object.assign(globalThis,{window:globalThis,Path2D,document:{...dom(),createElement:n=>n==='canvas'?mkCanvas():{dataset:{},style:{},addEventListener(){},setAttribute(){}},getElementById:k=>ids[k]},...dom(),innerWidth:852,innerHeight:393,devicePixelRatio:3,getComputedStyle:()=>Object.fromEntries(['Left','Right','Top','Bottom'].map((d,i)=>['padding'+d,pad[i]])),requestAnimationFrame:f=>tick=f});
await import('./sound.js'); await import('./app.js');
function frame(){tick(now+=100)}
function ptr(type,i,x,y){const rot=innerHeight>innerWidth;call(type,{type,pointerId:i,button:0,preventDefault(){},clientX:rot?innerWidth-y:x,clientY:rot?x:y})}
function action(k,i=1,tap=true){
 assert(actions[k],k+' missing '+Object.keys(actions));
 const [x,y,w,h]=actions[k];
 assert(w>43.99&&h>43.99,k+' small');
 ptr('pointerdown',i,x+w/2,y+h/2);if(tap){ptr('pointerup',i,x+w/2,y+h/2);frame()}
}
for(const [w,h,ss] of [[852,393,[59,59,0,21]],[393,852,[0,0,59,34]],[667,288,[0,0,0,0]],[812,321,[44,44,0,21]]]){
 innerWidth=w;innerHeight=h;pad=ss;call('resize');frame();
 action('help');action('back');action('sound');action('story');frame();
 ptr('pointerdown',2,115,Math.min(w,h)-96);ptr('pointermove',2,115,Math.min(w,h)-150);
 action('sword',3,false);action('jump',4);action('cannon',5);action('dash',4);
 ptr('pointercancel',2,50,50);ptr('lostpointercapture',3,300,300);
 action('center');action('pause');action('help');action('back');action('resume');call('blur');frame();action('home');
 for(const k of ['boss','endless']){action(k);action('pause');action('restart');action('pause');action('home')}
 console.log(w,h,'PASS');
}
