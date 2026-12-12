// End-to-end full matches and extras. Same engine, overlay and storage as production.
// The test-only accelerated clock runs every simulation step. Local mobile emulation
// gives functional coverage, not a measurement of an iPhone's sustained frame rate.
import {chromium,webkit} from 'playwright';
import chrome from '@sparticuz/chromium';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=fileURLToPath(new URL('../',import.meta.url));
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'hoops-season-'));
const file=path.join(temp,'index.html');
const shots=process.env.SHOTS;
if(shots)fs.mkdirSync(shots,{recursive:true});
const engines=process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit'];
const base='https://hoops.test/my-first-website/guangzhou-hoops/';

async function run(engine){
  assert.ok(['chromium','webkit'].includes(engine));
  const browser=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
    await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
  const issues=[];
  let p, replayed=0;
  const log=(...args)=>console.log(engine,...args);
  const status=()=>p.evaluate(()=>hoopsStatus());
  const state=s=>p.waitForFunction(names=>names.includes(window.hoopsStatus?.().screen),[].concat(s));
  const tap=sel=>p.locator(sel+':visible').first().tap();
  const visible=sel=>p.locator(sel+':visible').count();
  const shot=async tag=>{if(shots)await p.screenshot({path:path.join(shots,engine+'-'+tag+'.jpg'),quality:94,scale:'css',type:'jpeg'})};
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('gzfive.1')));
  const tick=seconds=>p.evaluate(t=>{hoopsTest.step(t);return hoopsStatus()},seconds);
  const open=async()=>{
    await p.goto(base);await state('home');await p.evaluate(()=>document.fonts.ready);
  };
  const extra=async key=>{
    await tap('#challenges');await state('challenges');await tap('[data-extra="'+key+'"]');
  };
  const begin=async()=>{
    await state(['game','count']);if((await status()).screen==='count')await tick(3.15);
    await state('game');
    return p.evaluate(()=>{const g=hoopsTest.game;return {score:[...g.score],mode:g.mode,roster:g.players.map(q=>q.id)}});
  };
  const exit=async()=>{await tap('#quit');await state('home')};
  const record=async()=>{
    await tap('#records');await state('records');
    const text=await p.locator('#panel').innerText();
    await tap('[data-back]');await state('home');return text;
  };
  async function finish(key,start){
    const prior=await saved();
    const summary=await p.evaluate(()=>{
      const g=hoopsTest.game;
      g.auto=true;
      if(g.training){
        hoopsTest.step(11);g.auto=false;hoopsTest.step(4); // settle any shot in flight
      }else{
        for(let i=0;i<3&&!g.done;i++)hoopsTest.step(600);
      }
      return {
        score:g.score,winner:g.winner,period:g.period,time:g.time,done:g.done,
        total:g.stats.reduce((a,s,i)=>(a[g.players[i].team]+=s.pts,a),[0,0]),
        makes:g.stats.reduce((a,s)=>a+s.fgm,0),attempts:g.stats.reduce((a,s)=>a+s.fga,0),
        left:g.left
      };
    });
    if(key==='training'){
      assert.ok(!summary.done&&summary.attempts>=2);
      await tap('#pause');await state('pause');await tap('#finish');
    }else assert.ok(summary.done,key+' did not finish');
    await state('result');
    const s=await status();
    assert.deepEqual(s.score,summary.score,'score changed at final screen');
    assert.deepEqual(summary.score,start.score.map((n,i)=>n+summary.total[i]),'score does not match player totals');
    assert.ok(summary.attempts>=summary.makes&&summary.attempts>0,'invalid attempts');
    if(start.mode==='three'){
      assert.equal(summary.attempts,25);assert.equal(summary.left,0);
      assert.ok(summary.score[0]>0&&summary.score[0]<=30);
    }else if(start.mode!=='training'){
      assert.equal(summary.winner,Number(summary.score[1]>summary.score[0]));
      if(start.mode==='5v5')assert.ok(summary.period>=4&&summary.time>=480);
      else if(start.mode==='clutch')assert.deepEqual(start.score,[68,70]);
      else assert.ok(Math.max(...summary.score)>=11);
    }
    const {r}=await saved();
    const prev=prior.r;
    const match=!['three','training'].includes(start.mode);
    assert.equal(r.games,prev.games+Number(match),'games count');
    assert.equal(r.wins,prev.wins+Number(match&&summary.winner===0),'wins count');
    if(start.mode==='training')assert.deepEqual(r,prev,'practice incorrectly counted');
    if(start.mode==='three')assert.equal(r.three,Math.max(prev.three,summary.score[0]));
    if(start.mode!=='training'){
      assert.ok(r.last.length>0,'missing match report');
      assert.equal(r.last[0].label,start.mode==='three'?summary.score[0]+' 分':summary.score.join(' – '),'stored score');
    }
    const table=await p.locator('#panel .box tbody tr').evaluateAll(rows=>rows.map(el=>el.cells[1].textContent));
    assert.equal(table.length,start.roster.length);
    assert.equal(table.reduce((s,x)=>s+Number(x),0),summary.total[0]+summary.total[1]);
    log(key,start.mode,summary.score.join('-'),summary.makes+'/'+summary.attempts,Math.round(summary.time)+'s');
    await shot('result-'+key);
    if(!replayed&&summary.makes>0&&await visible('#replay')){
      const saved=await p.evaluate(()=>JSON.stringify(localStorage));
      await tap('#replay');await state('replay');await shot('replay');
      await tap('#leaveReplay');await state('result');
      assert.deepEqual((await status()).score,summary.score);
      assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),saved,'replay changed storage');
      replayed++;
    }
    return summary;
  }
  try{
    p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,locale:'zh-CN',hasTouch:true,isMobile:true});
    p.setDefaultTimeout(45000);
    p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,250))});
    p.on('pageerror',e=>issues.push(e.message.slice(0,350)));
    await p.route('**/*',r=>{
      const url=r.request().url().split(/[?#]/,1)[0];
      if(url==='https://hoops.test/favicon.ico')return r.fulfill({status:204});
      if(!url.startsWith(base))return r.abort();
      const name=decodeURIComponent(url.slice(base.length)),f=path.resolve(root,name);
      if(!name||name==='index.html')return r.fulfill({path:file,contentType:'text/html;charset=utf-8'});
      if(!f.startsWith(root)||!fs.existsSync(f)){issues.push('missing asset '+name);return r.fulfill({status:404})}
      return r.fulfill({path:f});
    });
    await open();
    await tap('#sound');
    const before=await record();
    for(const mode of ['1v1','3v3','5v5']){
      await tap('[data-mode="'+mode+'"]');await tap('#start');
      const start=await begin();assert.equal(start.mode,mode);
      assert.equal(start.roster.length,parseInt(mode,10)*2);
      await finish(mode,start);
      if(mode==='1v1'){
        await tap('#retry');const fresh=await begin();assert.deepEqual(fresh.score,[0,0]);
        await tap('#pause');await state('pause');
      }
      await exit();
    }
    for(const key of ['three','training','clutch','streak','league']){
      await extra(key);
      const start=await begin();
      if(!['streak','league'].includes(key))assert.equal(start.mode,key);
      const out=await finish(key,start);
      if(key==='league'||key==='streak'){
        let result=out;
        for(let round=1;round<=(key==='league'?5:2);round++){
          const progress=(await saved()).series[key];
          assert.equal(!!progress,!!(await visible('#nextGame')),'series screen disagrees with saved progress');
          if(key==='league'&&round<3)assert.ok(progress,'premature group termination');
          if(key==='streak')assert.equal(!!progress,result.winner===0);
          if(!progress||key==='streak'&&round===2)break;
          assert.equal(progress.step,round,'round not saved');
          await tap('#nextGame');const next=await begin();
          assert.deepEqual(next.score,[0,0]);result=await finish(key+'-'+(round+1),next);
        }
      }
      await exit();
    }
    await extra('duel');await state('studio');
    await tap('[data-player="0"]');await tap('#lead');await tap('[data-player="3"]');await tap('#rival');
    await shot('duel');await tap('#ready');
    const duel=await begin();
    assert.equal(duel.mode,'1v1');assert.deepEqual(duel.roster,[0,3]);
    await finish('duel',duel);await exit();
    const final=await saved(),after=await record();
    assert.notEqual(before,after,'no record after matches');
    await open();assert.equal(await record(),after,'record differs after reload');
    assert.deepEqual((await saved()).r,final.r,'scores differ after reload');
    assert.ok(replayed>0,'no playable highlights');
    assert.deepEqual(issues,[]);log('full matches, challenges, replay and persistence passed');
  }catch(e){
    console.error(engine,'issues',issues,'state',await status().catch(()=>null));
    if(shots&&p)await shot('season-failure').catch(()=>{});
    throw e;
  }finally{await browser.close()}
}

try{
  execFileSync('node',['build.mjs'],{cwd:root,env:{...process.env,HOOPS_TEST:file}});
  for(const engine of engines)await run(engine);
}finally{fs.rmSync(temp,{recursive:true,force:true})}
