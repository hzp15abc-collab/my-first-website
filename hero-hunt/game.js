/* 只包含棋局、存档和奖励规则。界面、音频和计时器不放在这个文件里。 */
(function (root) {
  'use strict';

  const TOTAL = 1000;
  const KEY = 'hero-hunt.web.v1';
  const names = { classic: '经典闯关', daily: '每日挑战', weekly: '每周挑战', master: '高手日题', learn: '玩法教学' };
  const prizes = { classic: 8, daily: 16, weekly: 32, master: 24, learn: 0 };
  const goods = {
    locate: { name: '定位', price: 24, qty: 1, text: '直接锁定一位还没找到的英雄。' },
    hint: { name: '提示', price: 12, qty: 3, text: '指出下一步，并说明推理过程。' },
    scan: { name: '侦察', price: 20, qty: 2, text: '选一格安全探查，失误不扣生命。' },
  };
  const defaults = {
    music: true, sfx: true, musicVolume: .42, sfxVolume: .65, haptics: true,
    autoMark: false, pattern: true, single: false, motion: true, lefty: false,
  };
  const first = [44,114,6,3,2,15,8,12,7,80,61,93,91,101,85,90,13,100,5,58,16,92,94,99,77,84,89,9,1,60,95,98,88,25,82,71,102,103,104,106,112,113];
  const roster = [...first, ...Array.from({length:129}, (_,k)=>k+1).filter(id=>id!==81&&!first.includes(id))];
  const unlockAt = roster.map((id, i) => i < 16 ? i*3 : i < 48 ? 45+(i-15)*5 : 205+Math.round(795*(i-47)/(roster.length-48)));
  const byId = id => unlockAt[roster.indexOf(id)];
  const count = p => unlockAt.filter(n=>n<=p.cleared).length;
  const owned = (p,id) => byId(id) <= p.cleared;
  const next = p => roster[count(p)];
  const cap = (v,lo,hi) => Math.min(Math.max(v,lo),hi);
  const int = (v,max=99999999) => Number.isSafeInteger(v) ? cap(v,0,max) : 0;
  const pad = v => String(v).padStart(2,'0');
  function dateTag(mode='daily', today=new Date()) {
    const d = new Date(today);
    if(mode==='weekly') d.setDate(d.getDate()-(d.getDay()+6)%7);
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  function fresh() {
    return {
      schema:1, cleared:0, xp:0, coins:0, star:44,
      bag:{hint:4,locate:3,scan:2}, options:{...defaults}, seenTutorial:false,
      records:{}, challenges:{}, runs:{}, prizes:[], recent:0, last:null,
    };
  }
  function resume(raw) {
    const p = fresh();
    let x;
    try { x = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch { return p; }
    if (!x || x.schema!==1) return p;
    p.cleared = int(x.cleared,TOTAL); p.coins = int(x.coins); p.xp = int(x.xp);
    p.seenTutorial = !!x.seenTutorial;
    if(owned(p,x.star)) p.star = x.star;
    p.last = report(x.last);
    if(Array.isArray(x.soundBefore) && x.soundBefore.length===2 &&
       x.soundBefore.every(flag=>typeof flag==='boolean'))p.soundBefore=x.soundBefore;
    for(const k of Object.keys(p.bag)) p.bag[k]=int(x.bag?.[k],9999);
    for(const [k,v] of Object.entries(defaults)) {
      if(typeof x.options?.[k]===typeof v) p.options[k] = typeof v==='boolean' ? x.options[k] : cap(x.options[k],0,1);
    }
    if(Array.isArray(x.prizes)) p.prizes=x.prizes.filter(a=>typeof a==='string');
    for(const k of ['records','challenges']) {
      if(x[k] && typeof x[k]==='object') {
        for(const [id,r] of Object.entries(x[k])) {
          if(!r || !/^(?:\d{1,4}|(?:daily|weekly|master)-\d{4}-\d{2}-\d{2})$/.test(id)) continue;
          p[k][id]={time:int(r.time),stars:int(r.stars,3),score:int(r.score),wins:int(r.wins),clean:!!r.clean};
        }
      }
    }
    for(const [key,run] of Object.entries(x.runs||{})) {
      if(!run || !['classic','daily','weekly','master'].includes(run.mode)) continue;
      if(!Number.isInteger(run.level)||run.level<1||run.level>TOTAL||key!==runKey(run)) continue;
      if(run.mode==='classic' ? run.level>p.cleared+1 : run.date!==dateTag(run.mode)) continue;
      const b = board(run);
      if(!Array.isArray(run.s)||run.s.length!==b.size*b.size||
         run.s.some((v,i)=>![0,1,2,3].includes(v)||(v===2&&!isHit(b,i))||(v===3&&isHit(b,i))))continue;
      if(!Array.isArray(run.history)||!run.history.every(h=>Array.isArray(h)&&h.every(d=>Array.isArray(d)&&Number.isInteger(d[0])&&d[0]>=0&&d[0]<run.s.length&&[0,1].includes(d[1])))) continue;
      const restored = newRun(run.mode, run.level, p);
      if(owned(p,run.captain))restored.captain=run.captain;
      restored.s = run.s; restored.history = run.history.slice(-150);
      restored.elapsed=int(Math.floor(run.elapsed),1e10);
      for(const k of ['hints','locates','scans']) restored[k] = int(run[k],1e10);
      restored.errors = run.s.filter(v=>v===3).length;
      restored.tutorial = !!run.tutorial && run.level===1 && run.mode==='classic';
      restored.tips = restored.tutorial ? int(run.tips,12) : 0;
      if(remaining(restored)>0 && found(restored)<b.size && secondsLeft(restored)>0) p.runs[key]=restored;
    }
    if(p.runs['classic-'+x.recent]) p.recent=x.recent;
    return p;
  }
  function runKey(run) { return run.mode+'-'+(run.mode==='classic'?run.level:run.date); }
  function board(run) { return ['learn','classic'].includes(run.mode) ? Puzzle.getLevel(run.level) : Puzzle.getChallenge(run.mode,run.date); }
  function newRun(mode,level,p,today=new Date()) {
    const run = {mode,level,date:dateTag(mode,today),captain:p.star,elapsed:0,hints:0,locates:0,scans:0,errors:0,history:[],
      tutorial:mode==='learn'||(mode==='classic'&&level===1&&!p.seenTutorial),tips:0, settled:false};
    run.s = Array(board(run).size**2).fill(0);
    return run;
  }
  function saveRun(p,run) {
    if(run.mode==='learn'||run.settled) return;
    if(run.mode!=='classic') {
      for(const key of Object.keys(p.runs)) if(key.startsWith(run.mode+'-')) delete p.runs[key];
    } else p.recent = run.level;
    p.runs[runKey(run)]=run;
  }
  function release(p,run) {
    delete p.runs[runKey(run)];
    if(run.mode==='classic' && p.recent===run.level) p.recent=0;
  }
  function forHome(p) { return p.recent||Math.min(TOTAL,p.cleared+1); }
  function score(run) { return found(run)*575; }
  function found(run) { return run.s.filter(v=>v===2).length; }
  function maxLives(run) { return ['classic','learn'].includes(run.mode)?3:1; }
  function remaining(run) { return Math.max(0,maxLives(run)-run.errors); }
  function secondsLeft(run) { return run.mode==='master'?Math.max(0,180-Math.floor(run.elapsed/1000)):Infinity; }
  function isHit(b,i) { return b.solution[Math.floor(i/b.size)]===i%b.size; }
  function team(p,run,b) {
    let start=run.mode==='classic' ? (run.level-1)*3 : Number(run.date.slice(-2))*7+Object.keys(names).indexOf(run.mode);
    if(run.level===1&&(run.mode==='learn'||run.mode==='classic')) return [114,6,44,3];
    if(run.level===2&&run.mode==='classic') return [44,2,8,15,12];
    const lineup = [run.captain||p.star];
    for(let j=0;lineup.length<b.size;j++) {
      const id=roster[(start+j)%roster.length];
      if(!lineup.includes(id))lineup.push(id);
    }
    return lineup;
  }
  // 只保留上一局的盘面与计数。回看不需要进入对局或再次执行结算。
  function report(run,earned=run?.earned) {
    if(!run||!['classic','daily','weekly','master'].includes(run.mode)||
       !Number.isInteger(run.level)||run.level<1||run.level>TOTAL||
       !roster.includes(run.captain)||typeof run.date!=='string'||!Array.isArray(run.s))return null;
    let b;
    try { b=board(run); } catch { return null; }
    if(run.s.length!==b.size*b.size||
       run.s.some((v,i)=>![0,1,2,3].includes(v)||(v===2&&!isHit(b,i))||(v===3&&isHit(b,i))))return null;
    const out={mode:run.mode,level:run.level,date:run.date,captain:run.captain,s:run.s.slice(),
      elapsed:int(Math.floor(run.elapsed),1e10),errors:run.s.filter(v=>v===3).length,
      hints:int(run.hints),locates:int(run.locates),scans:int(run.scans),earned:int(earned,prizes[run.mode])};
    if(found(out)!==b.size && remaining(out) && secondsLeft(out))return null;
    return out;
  }
  function pushUndo(run,diff) {
    if(!diff.length) return;
    run.history.push(diff);
    if(run.history.length>150)run.history.shift();
  }
  function mark(run,cells,v) {
    if(run.settled||![0,1].includes(v))return false;
    const diff=[];
    for(const i of cells) if(run.s[i]===1-v) {
      diff.push([i,run.s[i]]); run.s[i]=v;
    }
    pushUndo(run,diff);
    return !!diff.length;
  }
  function undo(run) {
    if(run.settled)return false;
    while(run.history.length) {
      const diff=run.history.pop();
      let changed=false;
      for(const [i,v] of diff) {
        if(run.s[i]<=1 && v!==run.s[i]) {run.s[i]=v;changed=true;}
      }
      if(changed) return true;
    }
    return false;
  }
  function conflicts(b,i,j) {
    const n=b.size;
    const dx=Math.abs(i%n-j%n), dy=Math.abs(Math.floor(i/n)-Math.floor(j/n));
    return i!==j && (b.regions[i]===b.regions[j]||!dx||!dy||(dx<=1&&dy<=1));
  }
  function reveal(run,b,i,{safe=false,auto=false}={}) {
    if(run.settled||!(run.s[i]<=1)||!remaining(run)||!secondsLeft(run))return null;
    const ok=isHit(b,i);
    if(!ok && safe) {
      if(!run.s[i])mark(run,[i],1);
      return {type:'safe'};
    }
    run.s[i]=ok?2:3;
    if(!ok) run.errors++;
    if(ok&&auto) mark(run,run.s.map((_,j)=>j).filter(j=>conflicts(b,i,j)),1);
    return {type:ok?'found':'wrong', over:remaining(run)===0, won:found(run)===b.size};
  }
  function purchase(p,key) {
    const item=goods[key];
    if(!item||item.price>p.coins||p.bag[key]+item.qty>9999)return false;
    p.coins-=item.price;p.bag[key]+=item.qty;return true;
  }
  function available(p,run,key){
    if(key==='scan'&&p.cleared<20) return {locked:'解锁第 21 关后可使用侦察'};
    if(run.mode==='master')return {locked:'高手日题需要独立解开'};
    if(run.mode==='weekly'&&(key!=='hint'||run.hints>=1))return {locked:'每周挑战只允许用一次提示'};
    if(run.mode==='daily'&&key!=='hint')return {locked:'每日挑战只可使用提示'};
    if(key==='hint'&&run.hints===0)return {free:true,amount:p.bag.hint+1};
    return {amount:p.bag[key]};
  }
  function spend(p,run,key) {
    const a=available(p,run,key);
    if(a.locked||!a.amount||run.settled)return false;
    if(!a.free)p.bag[key]--;
    run[key+'s']++;
    return true;
  }
  function settle(p,run) {
    if(run.settled) return null;
    const b=board(run);
    if(found(run)!==b.size||!remaining(run)||!secondsLeft(run))return null;
    run.settled=true;
    if(run.mode==='learn')return {earned:0,first:false,unlock:null};
    release(p,run);
    const classic=run.mode==='classic', id=classic?run.level:runKey(run), records=classic?p.records:p.challenges;
    const prior=records[id], first=classic?run.level===p.cleared+1:!prior;
    const before=count(p), earned=first?prizes[run.mode]:0;
    if(first && classic)p.cleared=run.level;
    p.coins+=earned;
    const clean=!run.errors&&!run.hints&&!run.locates&&!run.scans;
    const stars=run.mode==='classic'?remaining(run):3;
    const time=Math.max(1,Math.floor(run.elapsed/1000));
    records[id]={stars:Math.max(stars,prior?.stars||0),time:Math.min(time,prior?.time||Infinity),
      clean:!!prior?.clean||clean,score:score(run),wins:(prior?.wins||0)+1};
    if(first)p.xp+=score(run);
    p.last=report(run,earned);
    if(classic&&run.level===1)p.seenTutorial=true;
    return {earned,first,stars,clean,time,record:!prior||time<prior.time,unlock:count(p)>before?roster[before]:null};
  }
  root.Hunt=Object.freeze({TOTAL,KEY,names,prizes,goods,defaults,roster,unlockAt,byId,count,owned,next,dateTag,fresh,resume,
    runKey,board,newRun,saveRun,release,forHome,score,found,maxLives,remaining,secondsLeft,isHit,team,mark,undo,conflicts,reveal,
    purchase,available,spend,settle,report,pad,cap});
})(globalThis);
