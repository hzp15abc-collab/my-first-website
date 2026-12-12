import fs from 'node:fs';
// Built-game integration, runs with project's Playwright + @sparticuz/chromium.
// LEGACY=/path/to/kof95-guangzhou/index.html node tests/matrix.mjs
// Optional FILE=https://.../ to use a hosted copy instead of local fixtures.
// DOM controls + fixed-tick loop + scene animation exercised for every case.
// Only one fight per 1P/stage rasterizes to WebGL. No photo, audio or device verdicts.
import chrome from '@sparticuz/chromium';
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const b=await chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()});
const watchdog=setTimeout(()=>{console.error('Matrix timeout'); b.close().finally(()=>process.exit(1))},85_000);
try {
  const p=await b.newPage({viewport:{width:480,height:270}});
  p.setDefaultTimeout(15000);
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,300))});
  if(!process.env.FILE) await p.route('https://game.test/**',r=>r.fulfill({path:r.request().url().includes('kof95')?
    (process.env.LEGACY||(process.env.ORIGINAL||(fs.existsSync('../kof95-guangzhou/index.html')?'../kof95-guangzhou/index.html':'/tmp/oldfull.html'))):'dist/index.html',contentType:'text/html'}));
  await p.addInitScript(()=>{
    // Advance the actual application callback at deterministic times.
    let requests=[], stamp=100;
    window.requestAnimationFrame = callback=>requests.push(callback);
    window.nextFrame=(ms=1000/60)=>{
      stamp+=ms;
      const stack=requests;requests=[];
      stack.forEach(fn=>fn(stamp));
    };
  });
  await p.goto(process.env.FILE||'https://game.test/jitou-3d/');
  await p.waitForFunction(()=>window.duel && document.querySelector('#loading').hidden,undefined,{polling:50});
  const result=await p.evaluate(street=>{
    const api=window.duel, k=api.engine, $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
    const buttons=all('#players button'), levels=all('#levels button');
    const ids=buttons.map(el=>el.dataset.id), diff=['easy','normal','hard','expert'];
    let current='init';
    const check=(value,message)=>{if(!value)throw Error(current+' '+message)};
    const key=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
    const clickText=text=>all('#dialog button').find(b=>b.textContent===text).click();
    const ready=()=>check($('#loading').hidden,'game error: '+$('#loadingtext').textContent);
    check(ids.length===8&&new Set(ids).size===8&&levels.length===4,'missing selectors');
    $(street?'#streetmode':'#classic').click();
    $('#go').click(); ready();
    const w=api.world(), renderer=w.renderer, real=renderer.render.bind(renderer), gl=renderer.getContext();
    let raster=false, renders=0, transforms=0, sampled=0, meshCount=0, matches=0, setupChecks=0;
    renderer.render=(scene,camera)=>{
      scene.updateMatrixWorld(true);
      scene.traverseVisible(item=>{
        if(!item.isMesh) return;
        if(!item.matrixWorld.elements.every(Number.isFinite))throw Error('invalid transform '+item.name);
        transforms++;
      });
      if(!raster)return;
      real(scene,camera); renders++;
      check(renderer.info.render.calls>0 && renderer.info.render.triangles>0,'empty renderer');
      check(gl.getError()===gl.NO_ERROR&&!gl.isContextLost(),'WebGL error');
      meshCount=Math.max(meshCount,renderer.info.render.triangles);
    };
    api.sound.enabled=false;
    api.home();
    const savedSetup=w.setup; w.setup=(engine,index,view)=>{
      check(index===api.state().stage,'scene selection mismatch');
      setupChecks++;return savedSetup(engine,index,view);
    };
    for(let stage=0;stage<3;stage++){
      $('#arena').click();
      all('#dialog .stageChoice')[stage].click();
      for(let a=0;a<8;a++){
        $('#tab0').click();buttons[a].click();
        $('#tab1').click();
        for(let c=0;c<8;c++){
          buttons[c].click();
          for(let d=0;d<4;d++){
            current=[stage,ids[a],ids[c],diff[d]].join('/');
            levels[d].click();
            $('#go').click();ready();
            const state=api.state(),[player,cpu]=k.fighters;
            check(state.mode==='fight'&&!state.paused&&state.stage===stage&&state.diff===d&&k.difficulty===diff[d],'startup mismatch');
            check(street===!!k.arena&&state.street===street,'wrong mode');
            check(k.phase==='intro'&&player.id===ids[a]&&cpu.id===ids[c]&&k.timeLeft===60,'identity mismatch');
            check($('#health0 strong').textContent===player.character.name&&$('#health1 strong').textContent===cpu.character.name,'HUD mismatch');
            check(all('#skillrow button').length===k.getSkills(player.id).length,'skill buttons mismatch');
            for(let i=0;i<155&&k.phase==='intro';i++)k.update(1/60,{});
            check(k.phase==='fight','intro failed');
            nextFrame(); // establish timestamp
            key('KeyL',true);nextFrame();key('KeyL',false);
            check(player.guarding,'guard input');
            const code=['KeyJ','KeyK','KeyU',street?'KeyE':'KeyW'][d];
            key(code,true);key(code,false);
            const hz=[30,60,120][(a+c+d)%3];
            const ticks=hz===120?2:1;
            for(let f=0;f<ticks;f++) nextFrame(1000/hz);
            check(player.state===['punch','kick','special','jump'][d],'action '+player.state);
            raster=c===(a+1)%8&&d===2;
            nextFrame(133.3333);ready();
            if(raster)sampled++;
            raster=false;
            api.home();
            matches++;
          }
        }
      }
    }
    check(setupChecks===768&&sampled===24&&renders===24,'incomplete matrix');
    const matrixDraws=renders;
    current='full fight';
    $('#tab0').click();buttons[2].click();$('#tab1').click();buttons[3].click();levels[1].click();
    $('#go').click();ready();
    let rng=731;
    k.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
    let steps=0;
    for(;steps<18000&&k.phase!=='result';steps++){
      const r=steps%420, forward=street?'forward':k.fighters[0].facing===1?'right':'left';
      k.update(1/60,r<90?{charge:true}:r<130?{[forward]:true,jump:r===90}:r<185?{punch:true}:
        r<230?{special:r===185}:r<330?{[forward]:true,kick:true}:r<370?{super:r===330}:{guard:true});
      if(steps%30===0)w.draw(k,.05);
    }
    check(k.phase==='result'&&k.roundWins[k.winner]===2,'no result');
    raster=true;
    nextFrame();ready();
    const score=$('#dialog .score')?.textContent;
    check(!$('#shade').hidden&&api.state().paused&&score?.includes(k.fighters[k.winner].character.name),'winner UI missing');
    clickText('再战一局');ready();
    check(k.phase==='intro'&&k.round===1&&!api.state().paused&&k.roundWins.join()==='0,0'&&k.fighters.every(f=>f.hp===100),'rematch failed');
    $('#pause').click();clickText('返回选人');
    check(api.state().mode==='home','menu reset');
    gl.finish();
    return {street,matches,matrixDraws,transforms,maxTriangles:meshCount,steps,score,rematch:'ok'};
  },process.env.STREET==="1");
  assert.equal(result.matches,768);
  assert.deepEqual(errors,[]);
  console.log(result);
} finally {clearTimeout(watchdog); await b.close()}
