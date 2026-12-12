// Tideblade | multi-touch, responsive display and local progression.
(() => {
  'use strict';
  const canvas=document.getElementById('view'),c=canvas.getContext('2d',{alpha:false}), safe=document.getElementById('safe');
  const nav=document.getElementById('nav'),images={},frame=Frame(c,images);
  const key='tideblade-1';
  let save={mute:false,best:{},run:null};
  try{const v=JSON.parse(localStorage.getItem(key));if(v&&v.best)save=v}catch{}
  function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
  if(save.mute)Snd.mute(true);
  let state='title',back='title',g=null,layout,buttons=[],lastNav='',last=0,time=0,acc=0,delay=0,down='',started=false;
  let startOptions,anchor,priorOrientation=null,quality=1,slow=0,fast=0;
  const pointers=new Map(),keyboard=new Set(),held={};
  const controls=['left','right','jump','sword','dash','cannon'];
  const code={ArrowLeft:'left',ArrowRight:'right',KeyA:'left',KeyD:'right',Space:'jump',KeyW:'jump',ArrowUp:'jump',KeyK:'jump',KeyL:'dash',ShiftLeft:'dash',KeyJ:'sword',KeyI:'cannon',KeyU:'cannon'};
  function reset(){
    pointers.clear();keyboard.clear();down='';acc=0;
    for(const k of controls)held[k]=false;
    if(g){g.keys={};for(const k in g.buffer)g.buffer[k]=0}
  }
  function resize() {
    const width=innerWidth,height=innerHeight,vertical=height>width;
    const portrait=vertical&&state==='title',rot=vertical&&!portrait;
    const w=rot?height:width,h=rot?width:height;
    const css=getComputedStyle(safe);
    let [l,r,t,b]=['Left','Right','Top','Bottom'].map(side=>parseFloat(css['padding'+side])||0);
    if(rot)[l,r,t,b]=[t,b,r,l];
    const S=portrait?Math.min(w/444,h/730):Math.min(h/500,w/770);
    const W=w/S,H=portrait?h/S:500,off=portrait?0:(h-H*S)/2;
    const dpr=Math.min(window.devicePixelRatio||1.5,2.35,Math.sqrt(1950000/(w*h)))*(state==='game'?quality:1);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
      canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    }
    layout={w,h,W,H,S,L:l/S,R:r/S,T:Math.max(0,t-off)/S,B:Math.max(0,b-off)/S,rot,portrait,off,dpr,
      u:Math.min(1.16,Math.max(1,.83/S)),width,height};
    lastNav='';
    if(priorOrientation!==null&&vertical!==priorOrientation){
      if(state==='game'&&g?.time>.6)pause();else reset();
    }
    priorOrientation=vertical;
  }
  function set(next) {
    reset();state=next;buttons=[];lastNav='';resize();
    if(started)paint(0);
  }
  function initGame(mode,opts={}){
    startOptions={stage:opts.stage||1,score:opts.startScore??opts.score??0,crystals:opts.startCrystals??opts.crystals??0,perks:opts.perks||[]};
    anchor={...startOptions,...opts};
    g=Sea.create(mode,startOptions.stage,opts);
    if(mode==='story'){save.run=anchor;store()}
    reset();state='game';resize();
    frame.init(g,layout.W);
    if(g.beacon?.lit)frame.notice('从潮灯继续  ·  '+g.name,1.6);
    else if(g.stage===2&&mode==='story')frame.notice('幽月回廊  ·  用炮击追踪飞鳐',2.4);
    else if(g.stage===3&&mode==='story')frame.notice('赤潮王座  ·  跳过红色地浪',2.4);
    Snd.sleep(false);Snd.scene('stage'+g.stage);Snd.fx('start');paint(0);
  }
  function pause(){if(state==='game'){set('pause');Snd.sleep(true)}}
  function events(){
    for(const e of g.events){
      frame.effect(e);
      if(e.type==='boss')Snd.scene('boss');
      if(e.type==='wave')Snd.scene('stage2');
      if(e.type==='checkpoint'){
        anchor={...startOptions,startScore:startOptions.score,startCrystals:startOptions.crystals,score:g.score,crystals:g.crystals,checkpoint:true};
        save.run=anchor;store();
      }
      if(!['open','wave','land'].includes(e.type))Snd.fx(e.type,e.combo||1);
    }
    g.events.length=0;
  }
  function finish(){
    delay=g.status==='dead'?.53:.66;set('ending');
    save.best[g.mode]=Math.max(save.best[g.mode]||0,g.score);
    if(g.status==='clear'){
      Snd.scene('clear');
      if(g.mode==='story'&&g.stage===3)save.run=null;
    }
    store();
  }
  function act(id){
    Snd.unlock();
    if(id!=='sound'&&id!=='pause')Snd.fx('ui');
    switch(id){
      case 'sound':save.mute=!save.mute;Snd.mute(save.mute);Snd.fx('ui');store();break;
      case 'help':back=state;set('help');break;
      case 'back':set(back);break;
      case 'home':g=null;Snd.scene('menu');Snd.sleep(false);set('title');break;
      case 'pause':pause();break;
      case 'resume':Snd.sleep(false);set('game');break;
      case 'story':initGame('story',save.run||{});break;
      case 'boss':case 'endless':initGame(id);break;
      case 'retry':initGame(g.mode,anchor);break;
      case 'restart':initGame(g.mode,startOptions);break;
      case 'again':initGame('story');break;
      case 'perk':set('perk');break;
      case 'life':case 'wind':case 'fire':case 'edge':
        initGame('story',{stage:g.stage+1,perks:[...g.perk,id],score:g.score,crystals:g.crystals});break;
    }
  }
  function updateKeys(){
    for(const k of controls){
      const pressed=keyboard.has(k)||Array.from(pointers.values()).some(p=>p.id===k);
      if(pressed&&!held[k]&&state==='game')Sea.press(g,k);
      held[k]=pressed;
    }
  }
  function locate(e){
    const {rot,width,off,S}=layout;
    const x=(rot?e.clientY:e.clientX)/S,y=((rot?width-e.clientX:e.clientY)-off)/S;
    let found='',dist=Infinity;
    for(const b of buttons){
      const dx=Math.abs(b.x+b.w*.5-x),dy=Math.abs(b.y+b.h*.5-y);
      const d=dx*dx+dy*dy;
      if(dx<=b.w/2&&dy<=b.h/2&&d<dist){found=b.id;dist=d}
    }
    return {id:found,x,y};
  }
  document.addEventListener('pointerdown',e=>{
    if(!started||e.button>0)return;
    e.preventDefault();Snd.unlock();
    const pos=locate(e);
    if(!pos.id)return;
    try{canvas.setPointerCapture(e.pointerId)}catch{}
    pointers.set(e.pointerId,pos);
    if(controls.includes(pos.id))updateKeys();
    else down=pos.id;
  },{passive:false});
  document.addEventListener('pointermove',e=>{
    const p=pointers.get(e.pointerId),at=locate(e);
    if(!p)return;
    if(state==='game'&&(p.id==='left'||p.id==='right')){
      const b=buttons.find(b=>b.id==='right');
      if(b&&Math.abs(at.x-b.x)>3)p.id=at.x<b.x?'left':'right';
      updateKeys();
    }else if(controls.includes(p.id)&&controls.includes(at.id)&&at.id!=='left'&&at.id!=='right'&&at.id!==p.id){
      p.id=at.id;updateKeys()
    }
  });
  function release(e){
    const p=pointers.get(e.pointerId);
    if(!p)return;
    pointers.delete(e.pointerId);updateKeys();down='';
    if(e.type==='pointerup'&&!controls.includes(p.id)&&locate(e).id===p.id)act(p.id);
  }
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(evt,release);
  for(const evt of ['contextmenu','gesturestart','touchmove','selectstart'])document.addEventListener(evt,e=>e.preventDefault(),{passive:false});
  document.addEventListener('keydown',e=>{
    if(!started||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.target.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
    if(e.code==='Escape'||e.code==='KeyP'){
      if(e.repeat)return;
      if(state==='game')pause();else if(state==='pause')act('resume');else if(state==='help')act('back');return;
    }
    if(e.code==='Enter'&&!e.repeat){
      const id={title:'story',pause:'resume',dead:'retry',help:'back',clear:g?.mode==='story'?(g.stage===3?'again':'perk'):'retry'}[state];
      if(id)act(id);return;
    }
    const k=code[e.code];
    if(k&&state==='game'){e.preventDefault();keyboard.add(k);updateKeys()}
  });
  document.addEventListener('keyup',e=>{keyboard.delete(code[e.code]);updateKeys()});
  function suspend(){pause();reset();Snd.sleep(true);last=0}
  function restore(){if(!document.hidden&&state!=='pause'&&!(state==='help'&&back==='pause'))Snd.sleep(false);last=0}
  window.addEventListener('blur',suspend);window.addEventListener('focus',restore);
  window.addEventListener('pagehide',suspend);window.addEventListener('pageshow',restore);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():restore());
  window.addEventListener('resize',resize);
  window.visualViewport?.addEventListener('resize',resize);
  function navSync(){
    const id=state+buttons.map(b=>b.id).join('');
    if(lastNav===id)return;
    const {rot,width,off,S}=layout;
    nav.replaceChildren();
    for(const b of buttons){
      const btn=document.createElement('button');
      btn.type='button';btn.ariaLabel=b.label;btn.setAttribute('aria-label',b.label);
      btn.dataset.action=b.id;
      let x=b.x*S,y=b.y*S+off,w=b.w*S,h=b.h*S;
      if(rot)[x,y,w,h]=[width-y-h,x,h,w];
      btn.style.cssText='left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px';
      btn.addEventListener('click',e=>{
        if(e.detail===0){
          if(!controls.includes(b.id))act(b.id);
          else if(g&&state==='game')Sea.press(g,b.id);
        }
      });
      nav.appendChild(btn);
    }
    lastNav=id;
  }
  function paint(delta){
    const {width,height,rot,dpr,off,S}=layout;
    c.setTransform(dpr,0,0,dpr,0,0);
    if(off>0){c.fillStyle='#031427';c.fillRect(0,0,width,height)}
    if(rot){c.translate(width,0);c.rotate(Math.PI/2)}
    c.translate(0,off);c.scale(S,S);
    if(off>0){c.save();c.beginPath();c.rect(0,0,layout.W,layout.H);c.clip()}
    buttons=frame.draw(state,g,layout,{held,down,save},time,delta);
    if(off>0)c.restore();
    navSync()
  }
  function tick(now){
    const elapsed=last?Math.min(.12,Math.max(0,(now-last)/1000)):0;
    // Render the title at half rate. World movement always uses a 120 Hz physics clock.
    if(state!=='game'&&state!=='ending'&&last&&elapsed<.031){requestAnimationFrame(tick);return}
    // Sustained frame pressure can lower the backing resolution, never the logical
    // layout, hit targets or game speed. Ignore one-off spikes and recover slowly.
    if(state==='game'&&last&&elapsed>0){
      slow=elapsed>.026?slow+1:Math.max(0,slow-1);
      fast=elapsed<.019?fast+1:0;
      if(slow>20&&quality>.65){quality=Math.max(.65,quality-.175);slow=fast=0;resize()}
      else if(fast>240&&quality<1){quality=Math.min(1,quality+.175);fast=slow=0;resize()}
    }
    last=now;time+=elapsed;
    if(state==='game'){
      acc+=elapsed;
      while(acc>=1/120&&g.status==='play'){
        Sea.step(g,1/120,held);acc-=1/120;
        if(g.events.length)events();
      }
      if(g.status!=='play')finish();
    }else if(state==='ending'&&(delay-=elapsed)<=0)set(g.status);
    paint(elapsed);requestAnimationFrame(tick);
  }
  const load=name=>new Promise(resolve=>{
    const img=images[name]=new Image();img.onload=resolve;img.onerror=resolve;img.src=name+'.webp';
  });
  resize();
  const cover=load('cover');load('depth');load('realms');
  Promise.race([cover,new Promise(r=>setTimeout(r,2800))]).then(()=>{
    started=true;paint(0);document.getElementById('boot').remove();requestAnimationFrame(tick);
  });
})();
