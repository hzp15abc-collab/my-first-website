import {Duel} from './arena.js';
import {obstacles} from './plaza.js';
import {fitViewport,monitorViewport} from './viewport.js';
import {studio} from './studio.js';
// Game shell uses original embedded media only. Material loader never executes remote HTML.
const $=s=>document.getElementById(s);
const by=(s,q)=>$(s).querySelector(q),all=s=>Array.from(document.querySelectorAll(s));
const assets=['putianguang','baoyuefang','yongli'],stages=['蒲天光 · 雨夜','宝悦坊 · 晴昼','永利饭店 · 夜宴'],levels=['easy','normal','hard','expert'],difficulties=['容易','普通','困难','高手'];
const roster=window.KofCharacters.roster;
const selected=['linghun','jiba'],char=id=>roster.find(h=>h.id===id),pic=id=>window.KofAssets['portrait_'+id];
let sound,world,active=0,stage=0,diff=0,mode='home',paused=false,low=matchMedia('(prefers-reduced-motion: reduce)').matches,gamepad=false;
const app=$('app');
const options=new URLSearchParams(location.search);
let street=options.get('mode')==='street';
if(['0','1','2'].includes(options.get('stage')))stage=Number(options.get('stage'));
const engine=new Duel(roster,{onEvent:onBattle});
function fail(err){
  console.error(err);
  $('loading').hidden=false;
  $('loadingtext').textContent=/WebGL/i.test(err.message)?'当前浏览器未启用 WebGL 2，请在 Safari 或 Chrome 中打开。':'暂时无法启动 · '+err.message;
  $('loadingtext').append(document.createElement('br'),button('重新载入',()=>location.reload()),button('打开原版',()=>location.href='https://hzp15abc-collab.github.io/my-first-website/kof95-guangzhou/'));
}
function button(text,fn,cls=''){const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=text;el.onclick=fn;return el}
async function boot(){
 try{
  if(!window.KofAssets){
    const raw=await fetch('../kof95-guangzhou/index.html',{cache:'force-cache'});
    if(!raw.ok)throw Error('素材读取失败 '+raw.status);
    const orig=await raw.text(), match=orig.match(/window\.KofAssets\s*=\s*(\{[\s\S]*?\n\});/);
    if(!match)throw Error('请检查原版素材');
    window.KofAssets=JSON.parse(match[1]);
  }
  await import('./sprites.js');await import('./audio.js');
  sound=new window.ArcadeSound();
  sound.setScene('title');
  document.addEventListener('pointerdown',()=>{if(sound.enabled&&!paused&&mode==='home')unlock()},{once:true,capture:true});
  const inspect=options.get('inspect');
  if(char(inspect))selected[0]=inspect;
  setupHome();setupPad();refresh();
  await Promise.all([document.fonts.ready,...selected.map(id=>{const i=new Image();i.src=pic(id);return i.decode().catch(()=>{})})]);
  $('loading').hidden=true;
  if(char(inspect)){
    view(inspect,true);close=true;$('closer').textContent='全身'
  }
 }catch(e){fail(e)}
}
function unlock(){if(sound.ctx?.state!=='running'||sound._suspended)sound.init()}
function selectSound(){unlock();sound.setScene('select',{fighters:selected});sound.play('select')}
function setupHome(){
  function choose(st){
    street=st;app.dataset.battle=st?'street':'classic';
    $('classic').setAttribute('aria-pressed',String(!st));
    $('streetmode').setAttribute('aria-pressed',String(st));
  }
  choose(street);
  $('classic').onclick=()=>{choose(false);selectSound()};
  $('streetmode').onclick=()=>{choose(true);selectSound()};
  $('lock').onclick=()=>{
    const s=engine.arena;if(!s)return;
    if(s.free||s.linger)s.lock();else s.free=true;
    tip(s.free?'自由视角 · 拖动画面转向':'已锁定对手')
  };
  roster.forEach(c=>{
    const p=button('',()=>{selected[active]=c.id;selectSound();refresh()},'pick');
    p.dataset.id=c.id;p.setAttribute('aria-label',c.name);p.style.backgroundImage='url('+pic(c.id)+')';
    p.innerHTML='<span>'+c.short+'</span><b></b>';$('players').append(p)
  });
  difficulties.forEach((name,i)=>by('levels','div').append(button(name,()=>{diff=i;selectSound();refresh()})));
  ['left','right'].forEach((s,i)=>{$(s).onclick=$('tab'+i).onclick=()=>{active=i;selectSound();refresh()}});
  $('swap').onclick=()=>{selected.reverse();selectSound();refresh()};
  $('arena').onclick=()=>{selectSound();dialog('今晚去边度？',...stages.map((s,i)=>{
     const b=button((stage===i?'✓　':'')+s,()=>{stage=i;refresh();resume()},'stageChoice');
     b.style.backgroundImage='linear-gradient(90deg,#060c18cc,transparent),url('+KofAssets[assets[i]]+')';return b
  }))};
  $('go').onclick=()=>start();$('help').onclick=()=>settings();
  $('audio').onclick=()=>{unlock();sound.enabled=!sound.enabled;refresh()};
  $('gallery').onclick=()=>view(selected[active]);
  $('pause').onclick=()=>pausing();$('next').onclick=()=>{unlock();const id=sound.nextFightMusic();tip('♫ '+sound.library.music[id].title)};
  $('guide').onclick=()=>settings();
  $('leave').onclick=home;$('prev').onclick=()=>cycle(-1);$('forward').onclick=()=>cycle(1);
  $('spin').onclick=()=>{spin=!spin;$('spin').classList.toggle('bright',spin)};
  $('closer').onclick=()=>{close=!close;$('closer').textContent=close?'全身':'近看'};
  $('rotate').onclick=()=>{autoRotate=!autoRotate;syncLayout()};
  $('game').addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='fight')pausing();tip('画面恢复中')});
}
function refresh(){
 ['left','right'].forEach((s,i)=>{
    const c=char(selected[i]);
    const p=by(s,'img');if(p.dataset.id!==c.id){p.src=getWorld().bust(c.id);p.dataset.id=c.id}
    by(s,'strong').textContent=c.short;by(s,'span').textContent=c.specialName+' · '+c.superName;
    $('tab'+i).classList.toggle('on',active===i);
 });
 all('.pick').forEach((b)=>{
    const [a,c]=selected.map(id=>b.dataset.id===id);
    b.classList.toggle('marked',a||c);b.style.setProperty('--p',a&&c?'#ffce58':a?'var(--blue)':'var(--red)');
    b.querySelector('b').textContent=a&&c?'1P / CPU':a?'1P':c?'CPU':'';
 });
 all('#levels button').forEach((b,i)=>b.classList.toggle('on',i===diff));
 $('tagline').textContent=char(selected[active]).quote;
 if($('arena').dataset.id!==assets[stage]){
   const url='url('+KofAssets[assets[stage]]+')';
   $('matchup').style.backgroundImage=url;
   $('arena').style.backgroundImage='linear-gradient(90deg,#080d1ae8,#09132d55),'+url;
   $('arena').dataset.id=assets[stage];by('arena','b').textContent=stages[stage]
 }
 $('audio').textContent=sound.enabled?'♫':'静音';
}
let autoRotate=true,rotated=false,angle=-.6,spin=false,close=false,viewId,viewer=null;
let accum=0,last=0,until=0,moveEnd=0,fxIntensity=0;
const step=1/60, reader=new window.KofMotionInput();
let pending={},held=new Map(),stick=null;
let layoutKey='';
function syncLayout(){
 const {width:innerWidth,height:innerHeight}=fitViewport($('viewport'));
 rotated=autoRotate&&mode==='fight'&&innerWidth<innerHeight;
 app.classList.toggle('rotated',rotated);
 const w=rotated?innerHeight:innerWidth,h=rotated?innerWidth:innerHeight;
 app.style.setProperty('--s',Math.min(h*.01,w*.0063)+'px');
 app.style.setProperty('--w',w+'px');app.style.setProperty('--h',h+'px');
 $('rotate').hidden=innerWidth>=innerHeight;
 const key=[mode,rotated,Math.round(w),Math.round(h)].join();
 if(key!==layoutKey){layoutKey=key;clearInputs();if(mode!=='home')world?.resize()}
}
function change(next){
 mode=next;app.dataset.screen=next;
 $('shade').hidden=true;
 paused=false;last=0;accum=0;
 clearInputs();syncLayout();
}
function getWorld(){
 if(!world)world=studio($('game'));
 return world;
}
function start(){
 try{
   sound.reset();sound.init();sound.setScene('fight',{fighters:selected});
   change('fight');getWorld();
   engine.setDifficulty(levels[diff]);engine.reducedMotion=low;
   engine.setArena(street?obstacles(stage):null);
   engine.start(...selected);world.setup(engine,stage);
   setupHealth();populateSkills();
   $('tip').textContent='';until=moveEnd=0;fxIntensity=0;
   if(street)tip('摇杆走位 · 拖动转向',2.6);
   drawHUD();world.draw(engine,0,{low});
   last=0;
 }catch(e){fail(e)}
}
function home(){
 change('home');sound.reset();sound.init();sound.setScene('select');refresh()
}
function view(id,silent=false){
 try{
   if(!silent)selectSound();change('view');viewId=id;
   viewer=new window.KofEngine(roster);viewer.start(id,'linghun');
   viewer.phase='fight';
   getWorld().setup(viewer,stage,true);
   const c=char(id);
   $('showname').textContent=c.name;
   $('showmoves').textContent=(c.skills?.map(s=>s.name).join('　·　')||c.specialName)+'　 /　'+c.superName;
   $('showbio').textContent=window.KofCharacterProfiles[id].background;angle=-.6;
 }catch(e){fail(e)}
}
function cycle(n){view(roster[(roster.findIndex(h=>h.id===viewId)+n+roster.length)%roster.length].id)}
let drag=null;
function axis(e){return rotated?e.clientY:e.clientX}
$('game').onpointerdown=e=>{
 if(drag||paused)return;
 if(mode==='view'){spin=false;$('spin').classList.remove('bright')}
 else if(mode==='fight'&&engine.arena)engine.arena.dragging=true;
 else return;
 drag={id:e.pointerId,last:axis(e)};$('game').setPointerCapture(e.pointerId)
};
$('game').onpointermove=e=>{
 if(drag?.id!==e.pointerId||paused)return;
 const d=axis(e)-drag.last;drag.last=axis(e);
 if(mode==='view')angle+=d*.013;
 else if(mode==='fight')engine.arena?.pan(-d*.009)
};
$('game').onlostpointercapture=e=>{
 if(drag?.id!==e.pointerId)return;
 drag=null;if(engine.arena)engine.arena.dragging=false
};
function tip(text,sec=1.75){$('tip').textContent=text;until=engine.elapsed+sec}
function onBattle(e){
 sound.play(e.type,{...e,round:engine.round});
 world?.event(e);
 if(e.type==='special'||e.type==='super'){
   $('move').textContent=(e.who===0?'1P　':'CPU　')+e.moveName;
   $('move').style.color=e.who===0?'var(--blue)':'#ff917d';moveEnd=engine.elapsed+1.35;
 }
 if(e.type==='hit'||e.type==='superrelease')fxIntensity=.09;
 if(e.type==='superfinisher'&&!e.blocked)fxIntensity=.23;
 if(e.type==='round')clearInputs();
}
function setupHealth(){
 selected.forEach((id,i)=>{
   const c=char(id);
   $('health'+i).innerHTML='<div class="line"><div class="avatar"></div><b>'+(i?'CPU':'1P')+'</b><strong>'+c.name+'</strong><span></span></div><div class="hp"><i></i><em></em></div><div class="power"><i></i><b></b></div>';
   by('health'+i,'.avatar').style.backgroundImage='url('+pic(id)+')'
 })
}
function set(el,s){if(el.textContent!==s)el.textContent=s}
function drawHUD(){
 const t=engine.elapsed,ph=engine.phase,pt=engine.phaseTime;
 set(by('clock','strong'),String(Math.ceil(engine.timeLeft)).padStart(2,'0'));
 set(by('clock','small'),'ROUND '+engine.round);
 engine.fighters.forEach((f,i)=>{
   const h=$('health'+i);
   const val='scaleX('+Math.max(0,f.hp*.01)+')';
   h.querySelector('.hp i').style.transform=val;h.querySelector('.hp em').style.transform=val;
   h.querySelector('.power i').style.transform='scaleX('+f.power*.01+')';
   h.querySelector('.power').classList.toggle('full',f.power>=99.9);
   set(h.querySelector('.power b'),f.power>=99.9?'MAX':Math.floor(f.power)+'%');
   set(h.querySelector('.line span'),'◆'.repeat(engine.roundWins[i])+'◇'.repeat(Math.max(0,2-engine.roundWins[i])));
   set($('combo'+i),f.combo>1?f.combo+' HIT':'');
 });
 by('keys','[data-act="super"]').classList.toggle('full',engine.fighters[0].power>=99.9);
 if(engine.arena){
   const s=engine.arena;
   set($('lock'),s.free||s.linger?'回正':'自由视角');
   set($('range'),s.dist.toFixed(1)+' m')
 }
 const scene=engine.superScene;
 const msg=ph==='intro'?(pt<1.18?'ROUND '+engine.round:pt<1.72?'READY':'FIGHT!'):ph==='ko'?(engine.roundWinner<0?'DRAW':engine.timeLeft<=0?'TIME!':'K.O.'):scene?.phase==='prelude'?scene.name:'';
 const el=$('callout');
 $('hud').classList.toggle('cinematic',scene?.phase==='prelude');
 if(scene?.phase==='prelude'){
    el.style.setProperty('--tech',scene.color||'#ffca59');
    el.dataset.player=scene.owner===0?'1P':'CPU';
 }
 const inputTrail=reader.getHistory(performance.now(),7).map(i=>i.arrow).filter(a=>a!=='·').join(' ');
 set($('direction'),inputTrail);
 if(el.textContent!==msg){
    el.textContent=msg;el.className=scene?.phase==='prelude'?'ultimate':'';
    if(msg&&!low)el.animate([{transform:'translate(-50%,-50%) scale(1.7) skew(-10deg)',opacity:0},{transform:'translate(-50%,-50%) scale(1) skew(-10deg)',opacity:1}],{duration:200,easing:'ease-out'});
 }
 $('tip').hidden=t>=until;$('move').hidden=t>=moveEnd||!!msg;
 $('impact').style.opacity=low?0:fxIntensity;
}
function result(){
 paused=true;clearInputs();
 const winner=char(selected[engine.winner]);
 const desc=document.createElement('div');desc.className='score';
 desc.textContent=engine.roundWins.join('  :  ')+'　'+winner.name+' 胜出';
 const meta=document.createElement('p');meta.textContent=winner.quote+'　最高连击 '+engine.fighters[0].maxCombo;
 dialog(engine.winner===0?'胜利！':'惜败',desc,meta,button('再战一局',start,'primary'),button('返回选人',home));
}
function loop(now){
 requestAnimationFrame(loop);
 if(mode==='home'||paused||document.hidden){last=0;return}
 const dt=last?Math.min((now-last)*.001,.20):0;last=now;
 try{
   if(mode==='view'){
     if(spin)angle+=dt*.85;
     viewer.elapsed+=dt;viewer.fighters[0].stateTime+=dt;
     world.draw(viewer,dt,{angle,close});return;
   }
   accum+=dt;
   while(accum+1e-9>=step){
     engine.update(step,readInput());accum-=step;fxIntensity*=.72;
     if(engine.phase==='result')break;
   }
   sound.tick(engine.phase!=='result',engine);
   world.draw(engine,dt,{low});drawHUD();
   if(engine.phase==='result')result();
 }catch(e){paused=true;fail(e)}
}
function dialog(title,...els){
 const h=document.createElement('h2');h.textContent=title;
 const d=$('dialog');d.replaceChildren(h,...els);
 if(engine.phase!=='result'||mode!=='fight'){
   const b=button('×',resume,'dismiss');b.setAttribute('aria-label','关闭');d.append(b);
 }
 $('shade').hidden=false;d.scrollTop=0;
}
function freeze(){
 paused=true;clearInputs();sound.suspend();last=0;
}
function pausing(){
 if(mode!=='fight'||engine.phase==='result')return;
 freeze();dialog('对战暂停',button('继续对战',resume,'primary'),button('招式与设置',settings),button('重新开始',start),button('返回选人',home));
}
function resume(){
 $('shade').hidden=true;paused=false;unlock();last=0;refresh();
}
function settings(){
 if(mode==='fight')freeze();else unlock();
 const c=char(selected[0]);
 const content=document.createElement('div');
 const moves=(c.skills||[{name:c.specialName,description:window.KofCharacterProfiles[c.id]?.playstyle}]).map((x,i)=>'<p><b>'+(c.skills?i+1+'　':'')+x.name+'</b>　'+x.description+'</p>').join('');
 content.innerHTML='<div class="commands"><b>'+c.name+'　/　超杀 · '+c.superName+'</b>'+moves+'<p>'+(street?'摇杆或 WASD 前后左右走位，拖动画面可绕看。点自由视角保持方向，点回正锁定对手。跳 E、蹲 Q，后退格挡。':'移动方向键或 WASD。向上跳跃，向下蹲伏，后退可格挡。')+'拳 J、腿 K、必杀 U、超杀 I、防御 L、蓄气 O、闪避空格。暂停 P。</p><p>'+(street?'街战按摇杆方向输入，':'面向右时，')+'↓↘→＋拳 发招，↓↙←＋拳 反击，→↓↘＋拳 迎击。'+(street?'':'左右换边后方向反转。')+'满气后按超杀，或 ↓↘→↓↘→＋拳。'+(c.skills?'数字 1–4 直接出招，反击和迎击分别使用第二、第三招。':'')+'</p></div>';
 function setting(label,control){const line=document.createElement('label');line.append(label,control);content.append(line)}
 const list=document.createElement('select');
 sound.getMusicOptions().forEach(o=>list.add(new Option(o.title,o.id)));
 list.value=sound.getDiagnostics().fightMode;list.onchange=()=>sound.setFightMusic(list.value);
 setting('战斗音乐',list);
 for(const [name,key] of [['音乐','musicVolume'],['音效','effectsVolume'],['语音','voiceVolume']]){
   const s=document.createElement('input');s.type='range';s.min=0;s.max=1;s.step=.02;s.value=sound[key];s.oninput=()=>sound[key]=+s.value;setting(name,s)
 }
 function check(label,value,fn){const a=document.createElement('input');a.type='checkbox';a.checked=value;a.onchange=()=>fn(a.checked);setting(label,a)}
 check('开启声音',sound.enabled,b=>sound.enabled=b);
 check('减弱闪光与镜头晃动',low,b=>engine.reducedMotion=low=b);
 check('十字方向键',!gamepad,b=>{gamepad=!b;$('stick').classList.toggle('cross',b)});
 const cr=document.createElement('small');cr.textContent='广州老友版原有素材　·　Juhani Junkala / SubspaceAudio、MintoDog、Kenney 及原版录音。战斗曲目沿用原版。';content.append(cr);
 dialog('招式与设置',content,button(mode==='fight'?'继续对战':'完成',resume,'primary'));
}

function heldState(){const out={};for(const keys of held.values())for(const k of keys)out[k]=true;return out}
function sample(){
 const h=heldState();if(engine.fighters[0])reader.update(street?{...h,up:h.forward,down:h.back||h.down}:{...h,up:h.jump},engine.fighters[0].facing,performance.now())
}
function inputDown(token,act){
 if(mode!=='fight'||paused)return;
 held.set(token,[act]);sample();
 if(act==='punch'||act==='kick'){
   const command=reader.recognize(act,performance.now());
   if(command){held.delete(token);pending.command=command;delete pending.kick;delete pending.punch;tip(command.label);return}
 }
 if(act==='super'&&engine.fighters[0].power<99.9)tip('超杀需要满气，按住「蓄」充能');
 pending[act]=true;
}
function readInput(){
 sample();const f={...heldState(),...pending};pending={};return f
}
function inputUp(token){held.delete(token);sample();if(stick===token){stick=null;by('stick','b').style.transform=''}}
function clearInputs(){
 drag=null;if(engine.arena)engine.arena.dragging=false;
 held.clear();pending={};reader.reset();stick=null;
 by('stick','b').style.transform='';all('#pad .held').forEach(b=>b.classList.remove('held'));
}
function populateSkills(){
 const list=$('skillrow');list.replaceChildren();
 const id=selected[0];
 engine.getSkills(id).forEach((s,i)=>{
    const b=button(s.name,()=>{});b.onpointerdown=e=>{e.preventDefault();cast(i)};list.append(b)
 });highlightSkill()
}
function highlightSkill(){
 const c=char(selected[0]);const k=engine.skillChoices?.[c.id]??c.defaultSkill;
 all('#skillrow button').forEach((b,i)=>b.classList.toggle('chosen',i===k))
}
function cast(index){
 if(mode==='fight'&&!paused&&engine.chooseSkill(selected[0],index)){highlightSkill();pending.special=true}
}
function setupPad(){
 const pad=$('stick');pad.classList.toggle('cross',!gamepad);
 function move(e){
   if(stick!==e.pointerId||paused)return;
   const r=pad.getBoundingClientRect();let x=2*(e.clientX-r.left)/r.width-1,y=2*(e.clientY-r.top)/r.height-1;
   if(rotated)[x,y]=[y,-x];
   const len=Math.hypot(x,y),div=Math.max(1,len);
   pad.querySelector('b').style.transform='translate('+x*76/div+'%,'+y*76/div+'%)';
   const keys=[];
   if(len>.19){
     const cutoff=gamepad?.38:.48;
     if(Math.abs(x/len)>cutoff)keys.push(x<0?'left':'right');
     if(Math.abs(y/len)>cutoff)keys.push(street?(y<0?'forward':'back'):(y<0?'jump':'down'))
   }
   if(keys.includes('jump')&&!held.get(stick)?.includes('jump'))pending.jump=true;held.set(stick,keys);sample();
 }
 pad.onpointerdown=e=>{e.preventDefault();if(stick!==null)return;stick=e.pointerId;pad.setPointerCapture(stick);move(e)};
 pad.onpointermove=move;
 pad.onlostpointercapture=e=>inputUp(e.pointerId);
 all('#keys button,#extra button').forEach(b=>{
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('held');inputDown(e.pointerId,b.dataset.act)};
   b.onlostpointercapture=e=>{b.classList.remove('held');inputUp(e.pointerId)}
 });
 window.addEventListener('keydown',e=>{
   if(e.target.matches('select,input'))return;
   if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')){
      if(!$('shade').hidden){if(engine.phase==='result'&&mode==='fight')home();else resume()}
      else if(mode==='view')home();else if(mode==='fight')pausing();
      return
   }
   if(!$('shade').hidden)return;
   if(mode==='home'){if(e.code==='Enter'&&!e.repeat&&!e.target.matches('button')){e.preventDefault();start()}return}
   if(mode!=='fight'||paused)return;
   const alt={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyE:'jump',KeyQ:'down'};
   const act=(street&&alt[e.code])||KofSettings.keyMap[e.code];if(act){e.preventDefault();if(!e.repeat)inputDown(e.code,act)}
   if(/^Digit[1-4]$/.test(e.code)&&!e.repeat)cast(+e.code.slice(-1)-1)
 });
 window.addEventListener('keyup',e=>inputUp(e.code));

 window.addEventListener('blur',()=>{clearInputs();if(mode==='fight'&&!paused)pausing()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='fight'&&!paused)pausing();else sound.suspend()}else if(!paused&&sound.ctx)unlock()});
 window.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('kof-audio-error',e=>{if(mode==='fight')tip('声音加载未完成，请重新开启声音')});
 monitorViewport(syncLayout);
 window.duel={engine,sound,start,view,home,world:()=>world,state:()=>({mode,paused,selected,stage,diff,rotated,angle,street}),reader};
 requestAnimationFrame(loop)
}
fitViewport($('viewport'));boot()
