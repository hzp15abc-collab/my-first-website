(function () {
  'use strict';
  const G=Hunt, {icon:I,sticker}=Ink, {face,cast}=HeroArt, A=GameAudio;
  const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
  const app=$('#app'), layers=$('#layers'), fx=$('#fx'), toast=$('#toast');
  const el=(tag,cls,parent)=>{const v=document.createElement(tag);v.className=cls;parent.appendChild(v);return v;};
  const label = (id) => cast.get(id)?.name || '';
  const fmt=sec=>G.pad(Math.floor(sec/60))+':'+G.pad(Math.floor(sec%60));
  const esc=str=>String(str).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const button=(action,content,cls='',title='',attr='')=>`<button type="button" class="${cls}" data-act="${action}" ${title?`aria-label="${esc(title)}" title="${esc(title)}"`:''} ${attr}>${content}</button>`;
  const iconBtn=(action,icon,title,extra='')=>button(action,I(icon),'square '+extra,title);
  const wallet=()=>button('shop',`${I('chip')}<b data-balance>${p.coins}</b>${I('plus')}`,'wallet','能量商店，现有 '+p.coins+' 枚能量币');
  const pill=(str)=>`<span class="pill">${str}</span>`;
  const colors=['粉色','黄色','绿色','蓝色','紫色','橙色','青色','红色','墨蓝色','棕色'];
  const notice={daily:'零失误找齐所有英雄',weekly:'零失误，最多用一次提示',master:'限时 3 分钟，零失误且独立完成'};
  const modeText={daily:'每天零点换题。可用提示，翻错一格就要重新挑战。',weekly:'每周一换题。只能使用一次提示，翻错一格就要重来。',master:'每天零点换题。3 分钟内零失误找齐英雄，不能使用道具。'};
  let screen='home', run=null, b=null, lineup=[], queue=[], problem=null, scan=false, lastTap=null, pointer=null;
  let startedAt=0,clockSecond=-1,timer=0, result=null, slowSave=0, toastTimer=0, memoryOnly=false, storageMessage=false;
  let p;
  try{ p=G.resume(localStorage.getItem(G.KEY)); }catch{p=G.fresh();memoryOnly=true;}

  const limited=matchMedia('(prefers-reduced-motion: reduce)');
  const anim=()=>p.options.motion&&!limited.matches;
  const started = () => screen==='play' && run && !run.settled;
  const playSfx=key=>A.play(key);
  const prefs=p.options;
  const narrate=str=>{const area=$('#live');if(area)area.textContent=str;};
  function tip(text,duration=2200) {
    clearTimeout(toastTimer);
    toast.textContent=text;toast.classList.add('visible');
    toastTimer=setTimeout(()=>toast.classList.remove('visible'),duration);
  }
  function save() {
    if(started())G.saveRun(p,run);
    if(!memoryOnly) {
      try{localStorage.setItem(G.KEY,JSON.stringify(p));}catch{memoryOnly=true;}
    }
    if(memoryOnly&&!storageMessage){storageMessage=true;tip('浏览器无法保存，新进度仅在本页有效',4200);}
  }
  function applyOptions(){
    document.body.classList.toggle('no-motion',!anim());
    document.body.classList.toggle('no-pattern',!prefs.pattern);
    document.body.classList.toggle('lefty',prefs.lefty);
    A.setMusic(prefs.music); A.setSfx(prefs.sfx);
    A.setMusicVolume(prefs.musicVolume); A.setSfxVolume(prefs.sfxVolume);
  }
  function buzz(ms){if(prefs.haptics&&navigator.vibrate) navigator.vibrate(ms);}
  function setScreen(key,html){
    screen=key;document.body.dataset.screen=key;
    app.innerHTML=html;app.scrollTop=0;
    $('body').classList.remove('covered');
    fx.innerHTML='';
  }
  function heading(text,aside=''){
    return `<div class="section-title"><h2>${text}</h2><span></span>${aside}</div>`;
  }
  const logo=`<svg class="marvel" viewBox="0 0 182 74" role="img" aria-label="MARVEL">
    <rect width="182" height="74" fill="#ed1c2c"/><g fill="#fff" fill-rule="evenodd">
    <path d="M6 68V6h12l5 31 5-31h12v62H30V35l-4.5 33h-6L15 35v33Z"/>
    <path d="M38 68 48 6h14l9 62H60l-1.6-10h-8L49 68Zm14-20h5l-2.5-23Z"/>
    <path d="M69 68V6h14q15 0 15 19 0 12-7 16l9 27H88l-8-25v25Zm11-52v18q7 0 7-9t-7-9Z"/>
    <path d="M95 6h11l5.5 40L117 6h11l-11 62h-12Z"/>
    <path d="M126 6h23v11h-12v14h11v10h-11v16h12v11h-23ZM151 6h11v51h14v11h-25Z"/></g></svg>`;
  function titleBlock(){
    const chars=`<span>英雄</span><em>寻踪</em>`;
    return `<div class="brand">${logo}<h1 aria-label="英雄寻踪"><i aria-hidden="true">${chars}</i><b aria-hidden="true">${chars}</b></h1></div>`;
  }
  function teamIds(){
    return [p.star,114,6,44,3,61,8].filter((id,i,a)=>a.indexOf(id)===i).slice(0,3);
  }
  function bannerArt(){
    const [leader,left,right]=teamIds();
    const player=(id,at)=>button('pose:'+id,face(id,'live'),'stage-player '+at,'和'+label(id)+'打招呼');
    return `<div class="cover"><div class="art"></div>
      <div class="ink-lines" aria-hidden="true"></div><div class="halftone"></div>
      <div class="line-up">${player(left,'support-a')}${player(right,'support-b')}${player(leader,'lead')}</div>
      <div class="brand-area">${titleBlock()}<div class="slogan"><span>每行、每列、每种颜色各藏一位英雄</span></div></div></div>`;
  }
  function challengeTile(mode) {
    const date=G.dateTag(mode), record=p.challenges[mode+'-'+date];
    const locked=mode==='master'&&p.cleared<20;
    const message=locked?'第 21 关解锁':record?'已通关 '+fmt(record.time):p.runs[mode+'-'+date]?'继续挑战':({daily:'零失误',weekly:'至多一次提示',master:'限时 3 分钟'})[mode];
    return button('challenge:'+mode,`<span class="tile-graphic">${sticker(mode)}${locked?I('lock','badge-lock'):record?I('check','badge-lock'):''}</span>
      <b>${G.names[mode]}</b><small>${message}</small>`,'challenge '+mode+(locked?' locked':''),G.names[mode]+'，'+message);
  }
  function home() {
    stopClock();closeAll();pointerClear();
    run=b=problem=result=null; scan=false;lastTap=null;
    A.scene('home');
    const level=G.forHome(p), res=p.runs['classic-'+level];
    const playing=!!res, complete=p.cleared===G.TOTAL;
    const newCard=G.next(p);
    const feature = [61,8,2];
    const info=level===1&&!p.seenTutorial?'新手教学':Puzzle.getLevel(level).size+' × '+Puzzle.getLevel(level).size+' 棋盘';
    setScreen('home',`<div class="splash">
      ${bannerArt()}

      <div class="menu">
        <div class="hud">${wallet()}<div class="hud-actions">${soundBtn()}${iconBtn('settings','gear','游戏设置')}</div></div>
        <div class="menu-body">
          <div class="action-row">
          ${button('start',`<span class="start-circle">${I('play')}</span><span><b>${playing?'继续闯关':complete?'再玩一局':'开始闯关'}</b><small>第 ${level} 关 · ${playing?G.found(res)+' / '+Puzzle.getLevel(level).size+' 已找到':info}</small></span>${I('go')}`,'start',playing?'继续闯关':'开始闯关')}
          ${button('levels',I('grid')+'<b>选关</b>','level-pick','选择关卡')}
          </div>
          ${heading('限时挑战',p.last?button('last','上局结算'+I('next'),'last-link'):'')}
          <div class="challenges">${['daily','weekly','master'].map(challengeTile).join('')}</div>
          ${button('gallery',`<span class="mini-pile">${[feature[2],feature[1],feature[0]].map(id=>face(id)).join('')}</span><span class="gallery-copy"><b>英雄图鉴 <strong>${G.count(p)}<small> / ${G.roster.length}</small></strong></b>
            <span>${newCard?'再过 '+(G.byId(newCard)-p.cleared)+' 关，解锁'+label(newCard):'全员集结！'}</span></span>${I('next')}`,'hero-shelf','英雄图鉴')}
          <nav class="footer" aria-label="游戏菜单">
            ${button('manual',I('manual')+'<b>任务手册</b>'+(hasClaim()?'<i></i>':''),'foot-item')}
            ${button('shop',I('bag')+'<b>能量商店</b>','foot-item')}
            ${button('how',I('teach')+'<b>玩法教学</b>','foot-item')}
            ${button('share',I('share')+'<b>分享游戏</b>','foot-item')}
          </nav>
        </div>
      </div>
    </div>`);
    document.title='漫威 · 英雄寻踪';
    save();
  }
  function soundBtn(){
    return iconBtn('sound',prefs.music||prefs.sfx?'sound':'mute',prefs.music||prefs.sfx?'一键静音':'开启声音','sound-button');
  }
  function refreshHud(){
    $$('[data-balance]').forEach(v=>{v.textContent=p.coins;v.parentNode.setAttribute('aria-label','能量商店，现有 '+p.coins+' 枚能量币');});
    $$('.sound-button').forEach(v=>v.outerHTML=soundBtn());
    if(screen==='play')updateTools();
  }
  function launch(mode='classic',level=1,replace=false) {
    if(mode==='classic'&&(level>G.TOTAL||level>p.cleared+1||level<1||!Number.isInteger(level))) return tip('先通过前一关');
    if(mode==='master'&&p.cleared<20)return tip('通过第 20 关后解锁高手日题');
    stopClock();closeAll();pointerClear();
    const newGame=G.newRun(mode,level,p);
    run=(!replace&&p.runs[G.runKey(newGame)])||newGame;
    b=G.board(run);lineup=G.team(p,run,b);
    problem=null;result=null;scan=false;lastTap=null;
    A.scene('play');playSfx('start');
    drawGame();save();startClock();
  }
  function gameTitle() {return run.mode==='classic'?'第 '+run.level+' 关':G.names[run.mode];}
  function drawGame() {
    const cells=run.s.map((_,i)=>`<button type="button" data-i="${i}" tabindex="${i===0?0:-1}" class="cell"></button>`).join('');
    setScreen('play',`<div class="match"><div class="game-column">
      <header class="match-bar">
        ${iconBtn('exit','arrow','返回首页')}
        <div class="match-info"><div><b>${gameTitle()}</b><small id="clock">${I('clock')}<span></span></small></div>
        <div class="life-score"><span id="hearts" aria-label="剩余生命"></span><span class="score">分数 <strong id="score">0</strong></span></div></div>
        ${iconBtn('settings','gear','游戏设置')}
      </header>
      <div class="rules-wrap"></div>
      <div class="table-area">
        <div class="party"></div>
        <div class="board-wrap" style="--n:${b.size}"><div id="board" aria-label="${b.size} 行 ${b.size} 列棋盘" role="group" data-size="${b.size}">${cells}</div></div>
      </div>
      <div class="coach-wrap"></div>
      <div class="toolbar"></div>
      <div class="sr" role="status" aria-live="polite" id="live"></div>
    </div></div>`);
    document.title=gameTitle()+' · 英雄寻踪';
    refreshBoard(true);showClock();
  }
  const lesson=[
    ['find',[2],'先找最小的色块','绿色只有这一格。双击它，找到第一位英雄！'],
    ['mark',[6,10,14],'每列只有一位英雄','单击同列的三个亮格，打叉排除。也可以按住滑过。'],
    ['mark',[0,1,3],'每行也只有一位英雄','把第一行里剩下的三个格子标上叉。'],
    ['mark',[5,7],'英雄不能相邻','斜角也算相邻。标记这两个格子，排除它们。'],
    ['find',[4],'找出第二位英雄','第二行只剩一格。双击这格试试看。'],
    ['mark',[8,9,12],'同色和相邻格也能排除','粉色区已经有人了。把他下面和斜下方的亮格标上叉。'],
    ['find',[11],'还剩两位','蓝色只剩一个位置，双击这个格子。'],
    ['find',[13],'最后一位英雄','最后一行只剩这个黄格，双击它就能过关。']
  ];
  function tutorialNow(){
    if(!run?.tutorial)return null;
    while(run.tips<lesson.length) {
      const [type,set,title,text]=lesson[run.tips];
      const cells=set.filter(i=>run.s[i]!== (type==='mark'?1:2));
      if(cells.length) return {type,cells,title,text};
      run.tips++;
    }
    return null;
  }
  const ruleButtons=()=>button('how',`<span>${I(0)}每色一人</span><span>${I('grid')}每行每列一人</span><span>${I('xmark')}斜角也不相邻</span>${I('question')}`,'rule-line','查看完整规则');
  function refreshBoard(force=false){
    if(screen!=='play')return;
    const guide=tutorialNow(), focus=guide||problem;
    const total=G.found(run),mode=run.mode;
    const id=$('#board');id.classList.toggle('guiding',!!guide);
    id.classList.toggle('scanning',scan);
    const marked=run.s.filter(v=>v===1).length;
    for(let i=0;i<run.s.length;i++){
      const cell=id.children[i], c=b.regions[i], state=run.s[i];
      const highlighted=focus?.cells.includes(i);
      const cls='cell tone-'+c+' v-'+state+(highlighted?' lit '+focus.type:'');
      if(cell.className!==cls)cell.className=cls;
      if(force||cell.dataset.v!==String(state)){
        cell.dataset.v=state;
        cell.innerHTML=state===2?face(lineup[c],'live actor-mini'):state===0?I(c,'glyph'):I('xmark','cross');
        const desc=([colors[c]+'空格',colors[c]+'已排除',label(lineup[c]),'翻错了'])[state];
        cell.setAttribute('aria-label',`第${Math.floor(i/b.size)+1}行第${i%b.size+1}列，${desc}`);
      }
    }
    $('.game-column').classList.toggle('teaching',!!guide);
    $('#score').textContent=G.score(run);
    $('#hearts').innerHTML=Array.from({length:G.maxLives(run)},(_,i)=>I('heart',i<G.remaining(run)?'':'spent')).join('');
    $('#hearts').setAttribute('aria-label','剩余 '+G.remaining(run)+' 次机会');
    const got=new Set(run.s.flatMap((v,i)=>v===2?[b.regions[i]]:[]));
    $('.party').innerHTML=`<div class="teamline">${lineup.map((hero,c)=>`<span class="mini-hero tone-${c} ${got.has(c)?'here':''}">${got.has(c)?face(hero):I(c)}</span>`).join('')}</div><strong>${total}<span> / ${b.size}</span></strong>`;
    if(guide){
      $('.rules-wrap').innerHTML=`<div class="lesson-head"><b>${guide.title}</b>${pill((run.tips+1)+' / '+lesson.length)}</div>`;
      $('.coach-wrap').innerHTML=`<div class="speech">${face(44)}<span>${guide.text}</span></div>`;
    } else {
      $('.rules-wrap').innerHTML=ruleButtons();
      const single=prefs.single;
      $('.coach-wrap').innerHTML=problem?`<div class="advice" role="status"><span>${esc(problem.reason)}</span>${button('apply',problem.type==='find'?'找出来':problem.type==='unmark'?'撤标记':'帮我标','small-button yellow')}${iconBtn('clear','close','关闭提示')}</div>`:
        scan?`<div class="advice"><span>点一格安全探查，失误不扣生命。</span>${button('clear','取消','small-button')}</div>`:
        `<div class="input-guide">${button('toggleMode',I(single?'target':'xmark')+`<b>${single?'单击寻找':'单击标记'}</b>`+I('restart'),'mode-switch','切换单击方式')}<span>${single?'长按可标记，滑动批量排除':'双击或长按寻找，滑动标记'}</span></div>`;
    }
    updateTools();
    id.setAttribute('aria-label',`${b.size} 行 ${b.size} 列棋盘，已找到 ${total} 人，标记 ${marked} 格`);
  }
  function updateTools(){
    const bar=$('.toolbar'); if(!bar)return;
    if(run.tutorial){
      bar.innerHTML=button('skip',run.mode==='learn'?'退出教学':'跳过教学','skip')+button('how',I('question')+' 玩法规则','skip');return;
    }
    const usable=run.history.some(h=>h.some(([i,v])=>run.s[i]<=1&&run.s[i]!==v));
    bar.innerHTML=['locate','hint','scan','undo'].map(key=>{
      const undo=key==='undo', n=undo?'撤销':G.goods[key].name;
      const a=undo?{}:G.available(p,run,key);
      let badge=undo?'':a.locked?I('lock'):a.free?'免费':a.amount||'+';
      return button(key,`<span class="tool-art">${I(key)}${badge!==''?`<i class="${a.free?'free':''}">${badge}</i>`:''}</span><b>${n}</b>`,'tool '+(a.locked||undo&&!usable?'inactive':'')+(key==='scan'&&scan?' chosen':''),n+(a.locked?'，'+a.locked:''),undo&&!usable?'disabled':'');
    }).join('');
  }


  // 同一次滑动中经过的格子只写一次，松开时合成单步撤销。
  function pointerClear(){
    if(pointer)clearTimeout(pointer.longTimer);
    pointer=null;
  }
  function pointerStart(e){
    if(!started()||queue.length||pointer||e.isPrimary===false)return;
    const cell=e.target.closest('[data-i]');
    if(!cell||e.button!==0)return;
    if(e.cancelable)e.preventDefault();
    const board=$('#board'), i=+cell.dataset.i;
    if(board.setPointerCapture)try{board.setPointerCapture(e.pointerId);}catch{}
    const touch={id:e.pointerId,i,x:e.clientX,y:e.clientY,seen:new Set(),v:run.s[i]===1?0:1,last:i};
    pointer=touch;
    touch.longTimer=setTimeout(()=>{
      if(pointer!==touch||touch.drag||!started())return;
      touch.held=true;lastTap=null;
      if(run.tutorial&&tutorialNow()?.type==='mark')tap(i);
      else if(scan||run.tutorial||!prefs.single)tryOpen(i);
      else place(i);
      buzz(16);
    },430);
  }
  function cellFromPoint(e){
    const grid=$('#board');
    const r=grid.getBoundingClientRect();
    const x=Math.floor((e.clientX-r.left)*b.size/r.width), y=Math.floor((e.clientY-r.top)*b.size/r.height);
    if(x<0||x>=b.size||y<0||y>=b.size)return -1;
    return y*b.size+x;
  }
  function pointerMove(e){
    if(!pointer||e.pointerId!==pointer.id||pointer.held||!started())return;
    const t=pointer;
    if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>10) clearTimeout(t.longTimer);
    const i=cellFromPoint(e);
    if(i===-1||i===t.last||scan)return;
    if(!t.drag){t.drag=true;lastTap=null;}
    const guide=tutorialNow(), prev=t.last;
    const x0=prev%b.size, y0=Math.floor(prev/b.size);
    const dx=i%b.size-x0, dy=Math.floor(i/b.size)-y0;
    const steps=Math.max(Math.abs(dx),Math.abs(dy));
    for(let k=0;k<=steps;k++){
      const j=Math.round(x0+dx*k/steps)+Math.round(y0+dy*k/steps)*b.size;
      if(t.seen.has(j)||run.s[j]>=2||(guide&&(guide.type!=='mark'||!guide.cells.includes(j))))continue;
      t.seen.add(j);
      const cell=$('#board').children[j];
      cell.classList.add(t.v?'painted':'rubbed');
      if(t.v!==run.s[j])playSfx(t.v?'mark':'erase');
    }
    t.last=i;
  }
  function pointerEnd(e){
    if(!pointer||e.pointerId!==pointer.id)return;
    const t=pointer;pointerClear();
    if(!started()||queue.length||t.held)return;
    if(t.drag){
      if(e.type!=='pointercancel'&&G.mark(run,t.seen,t.v))afterMove();
      else refreshBoard();
    } else if(e.type!=='pointercancel'&&cellFromPoint(e)===t.i)tap(t.i);
  }
  function afterMove(){
    problem=null;lastTap=null;refreshBoard();save();
  }
  function place(i){
    if(!started()||run.s[i]>=2)return;
    const v=run.s[i]?0:1;
    if(G.mark(run,[i],v)){
      playSfx(v?'mark':'erase');
      afterMove();
    }
  }
  function tap(i) {
    if(!started()||queue.length)return;
    if(run.s[i]===2){greet($('#board').children[i].querySelector('.portrait'));playSfx('tap');tip(label(lineup[b.regions[i]])+' 已就位',1150);return;}
    if(run.s[i]===3){tip('这格已经探查过了',1050);return;}
    const guide=tutorialNow();const now=performance.now();
    if(guide) {
      if(!guide.cells.includes(i)){pulseFocus();return;}
      if(guide.type==='mark')return place(i);
      if(lastTap?.i===i&&now-lastTap.t<1250)return tryOpen(i);
      lastTap={i,t:now};playSfx('tap');pulseFocus();narrate('再点一次就能找到英雄');return;
    }
    if(scan||prefs.single)return tryOpen(i);
    if(lastTap?.i===i && now-lastTap.t<340){
      if(lastTap.diff&&run.history.at(-1)===lastTap.diff)G.undo(run);
      lastTap=null;return tryOpen(i);
    }
    place(i);
    lastTap={i,t:now,diff:run.history.at(-1)};
  }
  function pulseFocus(){
    if(!anim())return;
    $$('.cell.lit').forEach(c=>c.animate?.([{transform:'scale(1)'},{transform:'scale(.9)'},{transform:'scale(1)'}],{duration:240}));
  }
  function tryOpen(i,locked=false){
    if(!started()||queue.length||!(run.s[i]<=1))return;
    const guide=tutorialNow();
    if(guide&&(guide.type!=='find'||!guide.cells.includes(i))){pulseFocus();return;}
    tick(); if(!started())return;
    if(scan&&!G.spend(p,run,'scan')){scan=false;refreshBoard();return;}
    const move=G.reveal(run,b,i,{safe:scan,auto:!guide&&prefs.autoMark});
    scan=false;
    if(!move)return;
    problem=null;lastTap=null;
    refreshBoard();
    const source=$('#board').children[i];
    if(move.type==='safe'){
      playSfx('hint');floating(source,'安全排除','bonus');save();return;
    }
    if(move.type==='found'){
      playSfx('found');buzz(15);floating(source,'+575','bonus');sparks(source);
      narrate(label(lineup[b.regions[i]])+' 就位，已找到 '+G.found(run)+' 人');
      if(anim()){source.classList.add('pop');greet(source.querySelector('.portrait'),'cheer');}
      if(move.won){
        stopClock();
        result=G.settle(p,run);
        if(!result)return;
        save();transition(true);
        return;
      }
    }else{
      playSfx('wrong');buzz([34,32,42]);floating(source,'−1','loss');
      if(anim())$('#board').animate?.([{transform:'translateX(-5px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'none'}],{duration:260});
      narrate('翻错了，还剩 '+G.remaining(run)+' 次机会');
      if(move.over){lose('life');return;}
    }
    save();
  }
  function showClock(){
    const t=$('#clock span');if(!t||!run)return;
    const time=run.mode==='master'?G.secondsLeft(run):Math.floor(run.elapsed/1000);
    t.textContent=fmt(time);
    t.parentNode.classList.toggle('urgent',run.mode==='master'&&time<30);
  }
  function tick() {
    if(!started()||!startedAt)return;
    const now=performance.now();run.elapsed+=Math.max(0,now-startedAt);startedAt=now;
    const sec=Math.floor(run.elapsed/1000);
    if(clockSecond!==sec){
      showClock();clockSecond=sec;
      if(!G.secondsLeft(run)){lose('time');return;}
      if(sec-slowSave>=5){slowSave=sec;save();}
    }
  }
  function stopClock(){
    clearInterval(timer);timer=0;startedAt=0;clockSecond=-1;
  }
  function startClock(){
    stopClock();
    if(!started()||queue.length||document.hidden)return;
    startedAt=performance.now();slowSave=Math.floor(run.elapsed/1000);
    timer=setInterval(tick,250);
  }
  function freeze(){
    tick();stopClock();pointerClear();lastTap=null;save();
  }
  function lose(reason){
    if(!started())return;
    stopClock();G.release(p,run);run.settled=true;result={reason};
    if(run.mode!=='learn')p.last=G.report(run,0);
    save();transition(false);
  }
  function transition(win){
    const current=run;
    $('#board').classList.add('settled');
    setTimeout(()=>{if(run===current&&screen==='play')results(win);},anim()?530:100);
  }
  function useTool(key) {
    if(!started()||run.tutorial)return;
    lastTap=null;
    if(key==='undo'){
      if(G.undo(run)){playSfx('undo');afterMove();}else tip('没有可撤销的标记');
      return;
    }
    if(key==='hint'&&problem){pulseFocus();return;}
    const status=G.available(p,run,key);
    if(status.locked)return tip(status.locked);
    if(!status.amount){openDialog('shop',{item:key});return;}
    if(key==='scan'){
      scan=!scan; problem=null;playSfx('hint');refreshBoard();return;
    }
    scan=false;
    if(key==='locate'){
      const candidates=b.solution.map((x,y)=>x+y*b.size).filter(i=>run.s[i]!==2);
      const i=candidates.find(j=>run.s[j]===1)??candidates[0];
      if(i!==undefined&&G.spend(p,run,key))tryOpen(i,true);
    }else{
      const next=Puzzle.suggest(b,run.s);
      if(!next||!G.spend(p,run,key))return;
      problem=next;narrate(next.reason);playSfx('hint');refreshBoard();save();
    }
  }
  function applyHint(){
    if(!problem||!started())return;
    const h=problem;problem=null;
    if(h.type==='find')tryOpen(h.cells[0]);
    else{G.mark(run,h.cells,h.type==='mark'?1:0);playSfx(h.type==='mark'?'mark':'erase');afterMove();}
  }
  function floating(cell,str,cls){
    const r=cell.getBoundingClientRect(),el0=el('span','float '+cls,fx);
    el0.textContent=str;
    Object.assign(el0.style,{left:(r.left+r.width/2)+'px',top:r.top+'px'});
    setTimeout(()=>el0.remove(),820);
  }
  const confetti=['#ffd325','#ee323e','#42e4fb','#fff8dc','#aa86ff'];
  function sparks(cell){
    if(!anim())return;
    const r=cell.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    for(let j=0;j<10;j++){
      const bit=el('i','spark',fx);
      const a=j*Math.PI/5, d=r.width*(.6+Math.random()*.5);
      Object.assign(bit.style,{top:y+'px',left:x+'px',background:confetti[j%5]});
      bit.animate?.([{transform:'translate(0,0) scale(.5)',opacity:0},{opacity:1,offset:.25},
        {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(140deg) scale(1.3)`,opacity:0}],{duration:475,easing:'ease-out'});
      setTimeout(()=>bit.remove(),465);
    }
  }
  function party(){
    if(!anim())return;
    for(let j=0;j<74;j++){
      const bit=el('i','paper-bit',fx), side=j%2?1:-1;
      const a=Math.random()*95+5, h=Math.random()*66+10, x=(50+side*a/2);
      bit.style.background=confetti[j%5];
      const time=1700+Math.random()*1300;
      bit.animate?.([{transform:`translate(${50+side*10}vw,65vh) rotate(10deg)`,opacity:0},
        {opacity:1,offset:.08},{transform:`translate(${x}vw,${50-h}vh) rotate(${a*7}deg)`,opacity:1,offset:.36},
        {transform:`translate(${x+side*7}vw,105vh) rotate(${a*14}deg)`,opacity:0}],{duration:time,easing:'cubic-bezier(.11,.55,.6,.93)'});
      setTimeout(()=>bit.remove(),time);
    }
  }
  function summaryGrid(win,match=run,board=b,team=lineup){
    return `<div class="mini-board" style="--n:${board.size}">${match.s.map((v,i)=>{
      const tone=board.regions[i];
      return `<div class="cell tone-${tone} v-${win&&v===0?1:v}">${v===2?face(team[tone]):!win&&!v?I(tone,'glyph'):I('xmark','cross')}</div>`;
    }).join('')}</div>`;
  }
  function lastResult(){
    const last=p.last, board=G.board(last), team=G.team(p,last,board);
    const total=G.found(last), won=total===board.size;
    const name=last.mode==='classic'?'第 '+last.level+' 关':G.names[last.mode];
    const status=won?'通关成功':G.secondsLeft(last)===0?'时间到了':'挑战失败';
    const facts=[['找到英雄',total+' / '+board.size],['分数',G.score(last)],['用时',fmt(Math.max(1,Math.floor(last.elapsed/1000)))],
      ['失误',last.errors+' 次'],['道具','定位 '+last.locates+' · 提示 '+last.hints+' · 侦察 '+last.scans],['能量币','+'+last.earned]];
    return {title:'上局结算',hud:pill(name),html:`<div class="review-title">${status}</div>
      ${summaryGrid(won,last,board,team)}
      <div class="facts">${facts.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`,
      bottom:button('start','继续第 '+G.forHome(p)+' 关'+I('go'),'primary red')};
  }
  function results(win){
    const classic=run.mode==='classic',learn=run.mode==='learn';
    const title=learn?'教学完成！':win?(classic&&run.level===1000?'全关制霸！':'英雄集结！'):result.reason==='time'?'时间到了':'挑战失败';
    const next=G.next(p),bonus=win&&result.unlock;
    const subtitle=win?learn?'三条规则都掌握了，去挑战正式关卡吧！':result.first?'通关奖励':'已刷新本局记录':result.reason==='time'?'三分钟已到，再试一次吧。':'没关系，换个思路再试一次。';
    const detail=win&&classic&&(bonus||next)?`<div class="new-card">${face(bonus||next,'live')}<div><small>${bonus?'新角色已入队':'再过 '+(G.byId(next)-p.cleared)+' 关即可解锁'}</small><b>${label(bonus||next)}</b></div>${button('profile:'+(bonus||next),'查看'+I('next'),'inline-link')}</div>`:'';
    const cta=!win?'重新挑战':learn||!classic?'返回首页':run.level<G.TOTAL?'第 '+(run.level+1)+' 关':'查看图鉴';
    setScreen('result',`<div class="outcome">
      <div class="result-head">${iconBtn('home','arrow','返回首页')}<b>${gameTitle()}</b>${iconBtn('share','share','分享战绩')}</div>
      <div class="end-board">${summaryGrid(win)}</div>
      <div class="result-card">
        <h2>${win?I('star'):''} ${title} ${win?I('star'):''}</h2>
        <div class="payoff">${win&&!learn&&!result.first?(result.record?'刷新最快纪录':'本关已领取首通奖励'):subtitle}
        ${win&&result.earned?`<strong>${I('chip')}+${result.earned}</strong>`:''}</div>
        <div class="scoreline"><span>找到 <b>${G.found(run)} / ${b.size}</b></span><span>分数 <b>${G.score(run)}</b></span><span>用时 <b>${fmt(Math.max(1,Math.floor(run.elapsed/1000)))}</b></span></div>
        ${detail}
        ${button(!win?'again':learn||!classic?'home':run.level===G.TOTAL?'gallery':'next',cta+I('go'),'primary red')}
        <div class="bottom-links">${button(win?'again':'home',win?'再玩一次':'返回首页','inline-link')}${button('details','查看详情 '+I('next'),'inline-link')}</div>
      </div>
    </div>`);
    A.scene(win?'win':'lose');playSfx(win?'win':'lose');
    if(win)party();
  }


  // 弹窗维护独立的返回栈。中途打开图鉴、商店和设置，棋局与计时都暂停。
  const current=()=>queue.at(-1);
  let returnFocus=null;
  function openDialog(name,data={},replace=false){
    if(screen==='play'&&run?.settled)return;
    if(!queue.length){returnFocus=document.activeElement;freeze();if(screen==='play'&&run?.settled)return;}
    else if($('.modal-body'))current().scroll=$('.modal-body').scrollTop;
    if(replace)queue.pop();
    queue.push({name,data,scroll:0});showDialog();
  }
  function closeAll(){
    queue=[];layers.innerHTML='';app.inert=false;document.body.classList.remove('covered');
    if(returnFocus?.isConnected&&returnFocus!==document.body)returnFocus.focus({preventScroll:true});
    returnFocus=null;
  }
  function back(){
    queue.pop();
    if(queue.length){showDialog();return;}
    closeAll();refreshHud();
    if(started()){refreshBoard();startClock();}
    else if(screen==='home'){
      if($('.lead .portrait')?.dataset.hero!==String(p.star))$('.cover').outerHTML=bannerArt();
      const manual=$('[data-act=manual]');
      if(manual)manual.innerHTML=I('manual')+'<b>任务手册</b>'+(hasClaim()?'<i></i>':'');
    }
  }
  function redrawDialog(){
    if(current())current().scroll=$('.modal-body')?.scrollTop||0;
    showDialog();
  }
  function showDialog(){
    const entry=current(); if(!entry)return;
    const {name,data}=entry;
    const view=views[name](data);
    const backBtn=queue.length>1?iconBtn('back','arrow','返回上页','modal-return'):'';
    layers.innerHTML=`<div class="shade" data-backdrop><section class="modal view-${name}" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <header class="modal-head">${backBtn}<h2 id="dialog-title">${view.title}</h2>${view.hud||''}${iconBtn('dismiss','close','关闭窗口','modal-x')}</header>
      <div class="modal-body">${view.html}</div>${view.bottom?`<footer class="modal-foot">${view.bottom}</footer>`:''}
      </section></div>`;
    document.body.classList.add('covered');app.inert=true;
    $('.modal-body').scrollTop=entry.scroll||0;
    $('.modal-x').focus({preventScroll:true});
  }
  function setting(key,title,sub='') {
    return button('pref:'+key,`<span><b>${title}</b>${sub?`<small>${sub}</small>`:''}</span><i class="toggle"></i>`,'opt','',`role="switch" aria-checked="${prefs[key]}"`);
  }
  function range(k,title){
    return `<div class="volume"><input type="range" min="0" max="100" step="1" value="${Math.round(prefs[k]*100)}" data-vol="${k}" aria-label="${title}音量"><output>${Math.round(prefs[k]*100)}%</output></div>`;
  }
  const postcards=[
    ['天台巡逻','屋顶水塔的阴影下，一束红光每隔七秒闪一次。顺着灯光望去，信号正沿街道向河岸移动。'],
    ['落日前的追踪','桥上的车都停了。海鸥衔来一张折成三角的车票，背面写着一列已经停运的地铁。'],
    ['消失的末班车','车门缓缓打开，空车厢里只有一台收音机。电流声里传出了塔顶的呼号。'],
    ['雷雨之夜','最后一道闪电照亮了塔顶天线。它正把地铁里的那段信号转发到遥远的雪原。'],
    ['冰原来电','雷达从极光里读到一串坐标。探险队把图纸翻转过来，认出了沙漠中的三座金字塔。'],
    ['沙海回声','沙尘散去，石碑裂缝里的蓝光落在地图上。另一个发光的点，藏在雨林深处。'],
    ['瀑布背后','石阶走到尽头，瀑布后面竟有一部潜水艇。舱门上是熟悉的闪电徽记。'],
    ['深海之城','玻璃穹顶把信号折成一片星空。水中的星图与轨道空间站的航线一模一样。'],
    ['轨道会合','空间站已经等了很久。那道穿越城市和海洋的光，原来是来自另一端的求救信号。'],
    ['星门彼端','最后一块坐标归位，失联的队友穿过星门。天快亮了，大家一起回到了最初的天台。'],
  ];
  function landscape(i){
    return `<div class="landscape map-${Math.floor(i/6)+1}" style="--map-x:${i%2*100}%;--map-y:${Math.floor((i%6)/2)*50}%"></div>`;
  }
  function tasks(){
    const perfect=Object.values(p.records).filter(t=>t.clean).length;
    const challenge=Object.keys(p.challenges).length;
    const rows=[['begin','初次集结','完成第一关',p.cleared,1,8],['first','并肩作战','收集 2 张角色卡',G.count(p),2,12],
      ['focus','火眼金睛','独立且零失误完成 5 关',perfect,5,20],['daily','迎接挑战','通过 3 期限时挑战',challenge,3,24],
      ['master','高手出场','完成第 20 关',p.cleared,20,36],['champ','百发百中','独立且零失误完成 100 关',perfect,100,80],
      ['team','英雄联盟','集齐全部 '+G.roster.length+' 张角色卡',G.count(p),G.roster.length,300]];
    return rows.map(([id,title,sub,num,total,reward])=>({id,title,sub,num:Math.min(num,total),total,reward,done:num>=total,claimed:p.prizes.includes(id)}));
  }
  function hasClaim(){return tasks().some(t=>t.done&&!t.claimed);}
  function listTasks(){
    return tasks().sort((a,z)=>Number(a.claimed)-Number(z.claimed)||Number(z.done)-Number(a.done)).map(t=>
      `<div class="task-row"><div><b>${t.title}</b><small>${t.sub} · ${t.num}/${t.total}</small></div>
      ${button('claim:'+t.id,t.claimed?'已领取':(t.done?'领取 ':'')+I('chip')+t.reward,'small-button '+(t.done&&!t.claimed?'yellow':''),'',t.done&&!t.claimed?'':'disabled')}</div>`
    ).join('');
  }
  function galleryContent(d) {
    const q=(d.q||'').trim().toLowerCase();
    const list=G.roster.filter(id=>{
      const hero=cast.get(id);
      return (d.filter==='已收集'?G.owned(p,id):!d.filter||d.filter==='全部'||hero.group===d.filter)&&
        (!q||[hero.name,hero.en,hero.group].some(s=>s.toLowerCase().includes(q)));
    });
    if(!list.length)return '<div class="empty">没有找到这张卡，试试其他名字。</div>';
    const last=Math.ceil(list.length/12)-1;
    d.page=G.cap(d.page||0,0,last);
    const controls=last>0?jumpPage('albumPage',d.page,(d.page+1)+' / '+(last+1),last):'';
    return list.slice(d.page*12,d.page*12+12).map(id=>{
      const open=G.owned(p,id);
      return button('profile:'+id,`<span class="card-art">${face(id)}${open?p.star===id?I('star','pin'):'' :`<small>${I('lock')}${G.byId(id)} 关</small>`}</span><b>${label(id)}</b>`,'collectible '+(open?'owned':'unowned'),label(id)+(open?'，已收集':'，第 '+G.byId(id)+' 关解锁'));
    }).join('')+controls;
  }
  function jumpPage(action,n,label,last){
    return `<div class="pager">${button(action+':'+(n-1),I('prev'),'pager-btn','上一页',n<=0?'disabled':'')}<b>${label}</b>${button(action+':'+(n+1),I('next'),'pager-btn','下一页',n>=last?'disabled':'')}</div>`;
  }
  function moveSheet(d){
    const pages=Math.ceil(G.roster.length/16);
    const ids=G.roster.slice(d.page*16,d.page*16+16);
    const cards=ids.map((id,j)=>button('profile:'+id,
      face(id,'live')+'<b>'+label(id).split('·')[0]+'</b>',
      'show-player c-'+((j+Math.floor(j/4)*2)%5),'放大查看'+label(id))).join('');
    return {title:'全员动作',hud:pill(G.roster.length+' 张'),html:`
      ${jumpPage('sheetPage',d.page,'第 '+(d.page+1)+' / '+pages+' 组',pages-1)}
      <div class="actors">${cards}</div>
      <p class="note">${anim()?'点任意一位英雄，放大看动作。':limited.matches?'系统已开启减少动态效果。':'可在游戏设置里开启界面动效。'}</p>`,
      bottom:anim()?`<div class="split">${button('chorus:wave','一起招手','primary yellow')}${button('chorus:cheer','一起出招','primary red')}</div>`:button('back','返回图鉴','primary white')};
  }
  function levelPicker(d) {
    const page=d.page, first=page*50+1, last=first+49, here=G.forHome(p);
    return {title:'选择关卡',hud:pill(p.cleared+' / '+G.TOTAL),
      html:`<div class="level-hero">${landscape(Math.floor(page/2))}<div><small>经典闯关 · 第 ${Math.floor(page/2)+1} 章</small><b>${postcards[Math.floor(page/2)][0]}</b></div></div>
      ${jumpPage('levelPage',page,'第 '+first+' – '+last+' 关',19)}
      <div class="level-grid">${Array.from({length:50},(_,j)=>{
        const level=first+j,done=p.records[level],locked=level>p.cleared+1;
        const badge=done?`<small>${[1,2,3].map(k=>I('star',k>done.stars?'spent':'')).join('')}</small>`:locked?I('lock'):'';
        return button('level:'+level,`<b>${level}</b>${badge}`,'pick '+(level===here?'is-here ':'')+(done?'done':'')+(p.runs['classic-'+level]?' has-run':''),'第 '+level+' 关'+(locked?'，未解锁':''),locked?'disabled':'');
      }).join('')}</div>`,
      bottom:button('level:'+here,'继续第 '+here+' 关'+I('go'),'primary red')};
  }
  function profile(d) {
    const id=d.id, who=cast.get(id), index=G.roster.indexOf(id), open=G.owned(p,id);
    const status= open?'已经收集':'第 '+G.byId(id)+' 关解锁';
    return {title:'英雄档案',hud:pill('#'+String(index+1).padStart(3,'0')),html:`<div class="hero-detail">
      <div class="print-card c-${index%5}">${button('pose:'+id,face(id,'live'),'hero-tap','观看'+who.name+'的动作')}<b>${who.name}</b><small>${who.en}</small></div>
      <div class="identity">${pill(who.group)}${pill((open?I('check'):I('lock'))+status)}</div>
      <p>${who.bio}</p>
      ${jumpPage('card',index,(index+1)+' / '+G.roster.length,G.roster.length-1)}
      </div>`,bottom:open?button('star:'+id,(p.star===id?'已设为队长':'设为队长')+I('star'),'primary yellow','',p.star===id?'disabled':''):button('back',({sheet:'返回动作册',gallery:'返回图鉴'})[queue.at(-2)?.name]||'返回游戏','primary white')};
  }
  function showManual(d) {
    const c=d.chapter, section=postcards[c];
    const start=100*c, progress=G.cap(p.cleared-start,0,100), open=progress>=3;
    const line=progress===100?'本章已完成':open?'继续闯关，前往下一站':'再过 '+(start+3-p.cleared)+' 关，收下这张明信片';
    const tasksOn=d.tab==='tasks';
    return {title:'任务手册',hud:pill(I('chip')+p.coins),
      html:`<div class="tabs">${button('tab:book','旅程明信片',tasksOn?'':'active')}${button('tab:tasks','集结任务'+(hasClaim()?' · 可领取':''),tasksOn?'active':'')}</div>
      ${tasksOn?listTasks():`
        ${jumpPage('chapter',c,'第 '+(c+1)+' 章 · '+section[0],9)}
        <div class="postcard ${open?'':'unseen'}">${landscape(open?c:11)}<span>${open?'已收集':'第 '+(start+3)+' 关解锁'}</span></div>
        <p class="story">${open?section[1]:'一封未拆的密信正在等你，完成本章前三关就能看到新的行动地点。'}</p>
        <div class="chapter-bar"><span>第 ${start+1} – ${start+100} 关</span><b>${progress} / 100</b></div>
        <div class="meter"><i style="width:${progress}%"></i></div><p class="note">${line}</p>`}`,
      bottom:button('start',screen==='play'?'返回棋盘':'继续第 '+G.forHome(p)+' 关','primary red')};
  }
  const views={
    levels:levelPicker,profile,manual:showManual,last:lastResult,sheet:moveSheet,
    settings:()=>({title:'游戏设置',html:`
      <section class="opts">${setting('music','背景音乐','首页《集结信号》 · 对局《夜巡》')}${range('musicVolume','音乐')}
      ${setting('sfx','操作音效')}${range('sfxVolume','音效')}</section>
      <section class="opts">
      ${setting('autoMark','自动排除','找到英雄后，自动标记冲突格。教学时关闭。')}
      ${setting('single','单击寻找','开启后单击翻格、长按标记。默认双击翻格。')}
      ${setting('pattern','颜色图标','每种颜色都有对应的图标。')}
      ${setting('motion','界面动效',limited.matches?'系统已开启减少动态效果':'找对时加分跳字、通关时撒彩纸。')}
      ${setting('lefty','反转工具栏','调换底部工具的左右顺序。')}
      ${'vibrate' in navigator?setting('haptics','振动反馈'):''}</section>
      <p class="note">${memoryOnly?'本次进度仅暂存在此页。':'进度保存在当前浏览器。换设备或清除网站数据后无法自动同步。'}</p>`,
      bottom:started()?`<div class="split">${button('restart','重新开始','primary white')}${button('dismiss','继续游戏','primary yellow')}</div>`:button('dismiss','完成','primary yellow')}),
    how:()=>({title:'玩法教学',html:`
      <div class="explain">
        <div>${I(0)}<span><b>每种颜色只有一位英雄</b>先找只有一个格子的颜色区。</span></div>
        <div>${I('grid')}<span><b>每行、每列各有一位</b>找到一人，就能排除同行、同列的其他格。</span></div>
        <div>${I('xmark')}<span><b>英雄之间不能相邻</b>上下左右和四个斜角都不能再有人。</span></div>
      </div>
      ${heading('怎么操作')}
      <div class="guide-table">
      <p><b>标记</b>${prefs.single&&!run?.tutorial?'长按格子':'单击格子'}打叉，再做一次可取消。按住滑动可以连续标记或擦除。</p>
      <p><b>寻找</b>${prefs.single&&!run?.tutorial?'单击翻开。':'双击或长按翻开。'}翻错扣一颗心，红叉不能撤销。找齐即过关。</p>
      <p><b>提示</b>经典关卡每局赠一次提示。使用后可以看推理，或让系统代标高亮格。</p>
      <p><b>电脑</b>鼠标右键可直接翻格。方向键移动，空格标记，回车寻找，Z 撤销。</p>
      </div>`, bottom:started()?button('dismiss','继续游戏'+I('go'),'primary yellow'):button('learn','试一遍教学'+I('go'),'primary yellow')}),
    gallery:d=>({title:'英雄图鉴',hud:pill(G.count(p)+' / '+G.roster.length)+button('sheet','看动作','small-button moves-link'),
      html:`<div class="finder">${I('search')}<input autocomplete="off" type="search" id="search" placeholder="搜索中文名或英文名" aria-label="搜索英雄" value="${esc(d.q||'')}"></div>
        <div class="filters">${['全部','已收集',...new Set(ROSTER.map(hero=>hero.group))].map(g=>button('filter:'+g,g,(d.filter||'全部')===g?'active':'')).join('')}</div>
        <div class="album">${galleryContent(d)}</div>`}),
    shop:d=>({title:'能量商店',hud:pill(I('chip')+p.coins),
      html:`<div class="shop-banner">${landscape(10)}<div><b>闯关赢能量币</b><span>经典关首次通关 +8</span></div></div>
      ${Object.entries(G.goods).map(([key,g])=>{
        const lock=key==='scan'&&p.cleared<20;
        return `<div class="good ${key===d.item?'highlight':''}">${I(key)}<div><b>${g.name} × ${g.qty}</b> <small>剩余 ${p.bag[key]}</small>
        <p>${lock?'第 21 关解锁':g.text}</p></div>${button('buy:'+key,lock?I('lock'):I('chip')+g.price,'small-button yellow',lock?'尚未解锁':`用 ${g.price} 枚能量币兑换 ${g.qty} 个${g.name}`,lock?'disabled':'')}</div>`;
      }).join('')}<p class="note">只使用游戏中获得的能量币。挑战和任务也能赚币。</p>`,
      bottom:button('back',screen==='play'?'返回棋盘':'返回','primary white')}),
    challenge:({mode})=>{
      const board=Puzzle.getChallenge(mode),key=mode+'-'+G.dateTag(mode),r=p.challenges[key],saved=p.runs[key];
      return {title:G.names[mode],html:`<div class="challenge-info ${mode}">${sticker(mode)}<h3>${notice[mode]}</h3>
      <span>${board.size} × ${board.size} · ${board.difficulty}</span></div>
      <p class="text-block">${modeText[mode]}</p><div class="reward-row">${r?'本期最快用时 <b>'+fmt(r.time)+'</b>':'本期首次通关 <b>'+I('chip')+' +'+G.prizes[mode]+'</b>'}</div>`,
      bottom:button('play:'+mode,(saved?'继续挑战':r?'再挑战一次':'开始挑战')+I('go'),'primary red')};
    },
    restart:()=>({title:'重新开始',html:'<p class="text-block">清空本局棋盘，重新计时。已用的背包道具不会返还。</p>',
      bottom:`<div class="split">${button('back','取消','primary white')}${button('again','从头开始','primary red')}</div>`}),
    exit:()=>({title:'游戏暂停',html:`<div class="pause-info"><b>${gameTitle()}</b><span>已找到 ${G.found(run)} / ${b.size} 位英雄</span><p>${run.mode==='learn'?'离开后可以从头学习。':memoryOnly?'本页内可以继续本局。':'进度已保存，下次可以接着玩。'}</p></div>`,
      bottom:`<div class="split">${button('home','回到首页','primary white')}${button('dismiss','继续游戏','primary yellow')}</div>`}),
    details:()=>({title:'本局详情',html:`<div class="facts">
      ${[['模式',gameTitle()],['棋盘',b.size+' × '+b.size+' · '+b.difficulty],['找到英雄',G.found(run)+' / '+b.size],['用时',fmt(Math.max(1,Math.floor(run.elapsed/1000)))],['失误',run.errors+' 次'],['道具','定位 '+run.locates+' · 提示 '+run.hints+' · 侦察 '+run.scans],['得分',G.found(run)+' × 575 = '+G.score(run)],['能量币','+'+(result?.earned||0)]].map(([a,v])=>`<div><span>${a}</span><b>${v}</b></div>`).join('')}</div>
      <div class="team-list">${lineup.map((id,k)=>run.s.some((v,i)=>v===2&&b.regions[i]===k)?button('profile:'+id,face(id)+label(id)):'').join('')}</div>`,bottom:button('back','返回结算','primary yellow')}),
    share:()=>({title:run?'分享战绩':'分享游戏',html:`<div class="share-stub">${logo}<b>英雄寻踪</b><p>${esc(shareText())}</p></div>
      <p class="note">${shareInfo()}</p>`,
      bottom:`<div class="split">${button('copy',I('copy')+(shareURL()?'复制链接':'复制文案'),'primary white')}${navigator.share?button('nativeShare','系统分享','primary yellow'):button('back','完成','primary yellow')}</div>`}),
  };


  function shareURL() {
    if(!/^https?:$/.test(location.protocol))return '';
    const url=new URL('./',location.href);
    if(['localhost','127.0.0.1','[::1]'].includes(url.hostname))return '';
    url.search='';url.hash='';
    return url.href;
  }
  function shareInfo(){
    if(!shareURL())return '当前是本地版本，可复制挑战文案，或用局域网启动器让手机扫码。';
    if(/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.|169\.254\.)/.test(location.hostname)||location.hostname.endsWith('.local'))
      return '这个地址仅供连接同一局域网的设备访问，电脑需保持开机。';
    return '手机和电脑都能用浏览器打开链接。分享不会带上你的存档。';
  }
  function shareText(){
    if(screen==='result'){
      const msg=result.reason?'找到了 '+G.found(run)+' 位英雄':'用 '+fmt(Math.max(1,Math.floor(run.elapsed/1000)))+' 通过了'+gameTitle();
      return '我在《英雄寻踪》'+msg+'，拿到 '+G.score(run)+' 分。换你来挑战！';
    }
    return '《英雄寻踪》每行、每列、每种颜色各藏一位英雄，斜角也不能相邻。你能把他们都找出来吗？';
  }
  async function doShare(native) {
    const url=shareURL(),text=shareText(),content=url||text;
    if(native&&navigator.share){
      try{await navigator.share({title:'漫威 · 英雄寻踪',text,...(url?{url}:{})});return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    const copiedMessage=url?'已复制游戏链接':'已复制挑战文案';
    try{await navigator.clipboard.writeText(content);tip(copiedMessage);}
    catch{
      const box=el('textarea','copy-fallback',$('.modal-body'));
      box.readOnly=true;box.value=content;box.select();box.setSelectionRange(0,content.length);
      let copied=false;
      try{copied=document.execCommand('copy');}catch{}
      if(copied){box.remove();tip(copiedMessage);}
      else tip('内容已选中，长按复制');
    }
  }
  function adjustOption(key){
    if(!Object.hasOwn(G.defaults,key))return;
    prefs[key]=!prefs[key];
    applyOptions();save();
    if(current()?.name==='settings'){
      const control=$('[data-act="pref:'+key+'"]');
      control.setAttribute('aria-checked',prefs[key]);refreshHud();
    }
    if(key==='single'&&screen==='play'&&!queue.length){lastTap=null;refreshBoard();}
    if(key==='haptics')buzz(25);
  }
  let emoteN=0;
  const reactions = {
    44:['蛛丝就绪！','出发喽！'],114:['能量充足！','准备升空！'],6:['集合！','跟我来！'],
    2:['雷霆万钧！'],3:['浩克，出击！'],8:['看我的！'],61:['我来开路。'],80:['传送门开了！']
  };
  function greet(sprite,mode) {
    if(!sprite || !anim())return;
    clearTimeout(sprite.emoteTimer);
    sprite.removeAttribute('data-emote');
    void sprite.offsetHeight;
    sprite.dataset.emote=mode||(++emoteN%2?'wave':'cheer');
    sprite.emoteTimer=setTimeout(()=>sprite.removeAttribute('data-emote'),1050);
  }
  function pose(id) {
    const player=$('[data-act="pose:'+id+'"]',queue.length?layers:app);
    if(!player)return;
    const sprite=$('.portrait',player);
    greet(sprite);playSfx('found');buzz(12);
    if(anim())sparks(player);
    const msg=reactions[id]||['随时待命！','一起出发！'];
    if(screen==='home'&&!queue.length){
      const existing=$('.speech-pop');if(existing)existing.remove();
      const balloon=el('span','speech-pop',player);
      balloon.textContent=msg[emoteN%msg.length];
      setTimeout(()=>balloon.remove(),1350);
    }
  }
  function act(action) {
    const [k,v]=action.split(':');
    const d=current()?.data;
    if(!['pose','sound','hint','undo','apply','scan','locate','start','again','next','level','buy','claim','play','learn','pref'].includes(k))playSfx('tap');
    switch(k){
      case 'pose':pose(+v);break;
      case 'start':
        if(started()){closeAll();refreshBoard();startClock();}
        else launch('classic',G.forHome(p));
        break;
      case 'home':home();break;
      case 'last':if(p.last)openDialog('last');break;
      case 'exit':openDialog('exit');break;
      case 'dismiss':closeAll();refreshHud();if(started()){refreshBoard();startClock();}else if(screen==='home')home();break;
      case 'back':back();break;
      case 'again':launch(run.mode,run.level,true);break;
      case 'next':launch('classic',run.level+1);break;
      case 'learn':launch('learn',1,true);break;
      case 'restart':case 'settings':case 'gallery':case 'share':case 'how':case 'shop':case 'details':
        openDialog(k);break;
      case 'skip':
        if(run.mode==='learn')home();
        else{p.seenTutorial=true;run.tutorial=false;afterMove();tip('单击标记，双击寻找。随时可看教学。');}
        break;
      case 'manual':openDialog('manual',{chapter:Math.min(9,Math.floor(p.cleared/100)),tab:hasClaim()?'tasks':'book'});break;
      case 'tab':d.tab=v;current().scroll=0;showDialog();break;
      case 'chapter':d.chapter=+v;current().scroll=0;showDialog();break;
      case 'claim': {
        const t=tasks().find(a=>a.id===v);
        if(!t?.done||t.claimed)return;
        p.prizes.push(v);p.coins+=t.reward;save();refreshHud();redrawDialog();playSfx('reward');tip('领取了 '+t.reward+' 枚能量币');break;
      }
      case 'buy':
        if(v==='scan'&&p.cleared<20)return;
        if(G.purchase(p,v)){save();refreshHud();redrawDialog();playSfx('buy');tip(G.goods[v].name+' × '+G.goods[v].qty+' 已放入背包');}
        else{playSfx('tap');tip('能量币不足，先去闯关或领取任务奖励');}
        break;
      case 'levels':openDialog('levels',{page:Math.floor((G.forHome(p)-1)/50)});break;
      case 'levelPage':d.page=+v;redrawDialog();break;
      case 'level':launch('classic',+v);break;
      case 'challenge':
        if(v==='master'&&p.cleared<20){tip('通过第 20 关后解锁高手日题');break;}
        openDialog('challenge',{mode:v});break;
      case 'play':launch(v,1);break;
      case 'profile':openDialog('profile',{id:+v});break;
      case 'sheet':openDialog('sheet',{page:0});break;
      case 'sheetPage':d.page=+v;current().scroll=0;showDialog();break;
      case 'chorus':{
        if(current()?.name!=='sheet'||!anim())break;
        playSfx(v==='wave'?'open':'found');buzz(12);
        $$('.actors .portrait').forEach((sprite,j)=>{
          clearTimeout(sprite.cueTimer);
          sprite.cueTimer=setTimeout(()=>{
            if(sprite.isConnected)greet(sprite,v);
          },(j%4+Math.floor(j/4))*58);
        });
        break;
      }
      case 'card':d.id=G.roster[+v];redrawDialog();break;
      case 'star':
        if(!G.owned(p,+v))return;
        p.star=+v;save();redrawDialog();playSfx('reward');tip('已设为队长，第 3 关起随队出战');break;
      case 'albumPage':d.page=+v;$('.album').innerHTML=galleryContent(d);$('.modal-body').scrollTop=0;break;
      case 'filter':
        d.filter=v;d.page=0;
        $$('.filters button').forEach(btn=>btn.classList.toggle('active',btn.textContent===v));
        $('.album').innerHTML=galleryContent(d);$('.modal-body').scrollTop=0;break;
      case 'sound': {
        const muted=!(prefs.music||prefs.sfx);
        if(!muted){p.soundBefore=[prefs.music,prefs.sfx];prefs.sfx=prefs.music=false;}
        else [prefs.music,prefs.sfx]=p.soundBefore?.some(Boolean)?p.soundBefore:[true,true];
        applyOptions();refreshHud();save();if(muted)playSfx('tap');
        tip(muted?'声音已开启':'已静音',1200);break;
      }
      case 'pref':adjustOption(v);playSfx('tap');break;
      case 'toggleMode':adjustOption('single');break;
      case 'copy':doShare(false);break;
      case 'nativeShare':doShare(true);break;
      case 'clear':problem=null;scan=false;refreshBoard();break;
      case 'apply':applyHint();break;
      case 'locate':case 'hint':case 'scan':case 'undo':useTool(k);break;
    }
  }
  function onKey(e){
    if(e.key==='Escape'){
      if(queue.length)back();
      else if(started()&&(problem||scan))act('clear');
      else if(started())act('exit');
      else if(screen==='result')home();
      e.preventDefault();return;
    }
    if(queue.length){
      if(e.key==='Tab'){
        const controls=$$('.modal button:not([disabled]),.modal input,.modal textarea');
        const first=controls[0],last=controls.at(-1);
        if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault();}
        else if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault();}
      }
      return;
    }
    if(!started()||e.altKey||e.metaKey||e.ctrlKey)return;
    const i=Number(e.target.closest('[data-i]')?.dataset.i);
    const dx={ArrowLeft:-1,ArrowRight:1,ArrowUp:-b.size,ArrowDown:b.size}[e.key];
    if(dx){
      const next=Number.isNaN(i)?0:G.cap(i+dx,0,run.s.length-1);
      const grid=$('#board');
      const last=$('[data-i][tabindex="0"]',grid);if(last)last.tabIndex=-1;
      grid.children[next].tabIndex=0;grid.children[next].focus({preventScroll:true});e.preventDefault();
    }else if(!Number.isNaN(i)&&!e.repeat){
      if(e.key==='Enter'){e.preventDefault();tryOpen(i);}
      if(e.key===' '){e.preventDefault();if(run.tutorial)tap(i);else place(i);}
    }
    if(e.key.toLowerCase()==='z'&&!run.tutorial){e.preventDefault();useTool('undo');}
  }
  // 只在真实手势中唤醒音频，手机浏览器不会在加载时突然播放音乐。
  const unlock=()=>A.unlock();
  document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
  document.addEventListener('keydown',unlock,true);
  document.addEventListener('keydown',onKey);
  document.addEventListener('pointerdown',pointerStart);
  document.addEventListener('pointermove',pointerMove,{passive:true});
  document.addEventListener('pointerup',pointerEnd);
  document.addEventListener('pointercancel',pointerEnd);
  document.addEventListener('contextmenu',e=>{
    const cell=e.target.closest('[data-i]');
    if(cell){e.preventDefault();if(!pointer&&started()&&e.pointerType!=='touch')tryOpen(+cell.dataset.i);}
  });
  document.addEventListener('click',e=>{
    const btn=e.target.closest('[data-act]');
    if(btn&&!btn.disabled)act(btn.dataset.act);
    else if(e.target.hasAttribute('data-backdrop'))back();
    else if(e.detail===0&&e.target.closest('[data-i]'))tap(+e.target.closest('[data-i]').dataset.i);
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='search'){
      const d=current().data;d.page=0;d.q=e.target.value;$('.album').innerHTML=galleryContent(d);return;
    }
    const k=e.target.dataset.vol;
    if(k){prefs[k]=+e.target.value/100;e.target.nextElementSibling.textContent=e.target.value+'%';applyOptions();save();}
  });
  document.addEventListener('change',e=>{if(e.target.dataset.vol==='sfxVolume')playSfx('found');});
  window.addEventListener('pagehide',freeze);
  window.addEventListener('pageshow',()=>{if(started())startClock();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)freeze();
    else if(started()){
      if(!queue.length){refreshBoard();startClock();}
    }else if(screen==='home'&&!queue.length)home();
  });
  limited.addEventListener?.('change',applyOptions);
  applyOptions();
  home();
  // 直接预览动作也走图鉴入口，不改变收藏和关卡进度。
  function previewMoves(){
    if(location.hash!=='#moves'||screen!=='home'||queue.length)return;
    openDialog('gallery');openDialog('sheet',{page:0});
  }
  previewMoves();
  window.addEventListener('hashchange',previewMoves);
})();
