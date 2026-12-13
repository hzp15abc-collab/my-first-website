// Touch-only walk through the release build. No debug bundle or network required.
// node tests/dice-mobile.mjs    ENGINE=webkit SHOTS=/tmp/gz node tests/dice-mobile.mjs
// Optional LEGACY_HTML=/path/to/v1/index.html creates the save with the actual previous release.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {chromium,webkit} from 'playwright'
import chrome from '@sparticuz/chromium'
import {newGame,act,rides} from '../src/econ.js'

const root=fileURLToPath(new URL('../',import.meta.url)),origin='http://127.0.0.1:8137/guangzhou-big-deal/'
const release=fs.readFileSync(path.join(root,'index.html')), shots=process.env.SHOTS
const legacy=process.env.LEGACY_HTML?fs.readFileSync(process.env.LEGACY_HTML):null
if(shots) fs.mkdirSync(shots,{recursive:true})
const screens=[[393,708],[320,535],[360,780],[844,343],[390,844]]
const engines=process.env.ENGINE?[process.env.ENGINE]:['webkit','chromium']
const saveKey='gz-deal1-save'
const btn=(key,i)=>'button[data-a="'+key+'"]'+(i==null?'':'[data-i="'+i+'"]')
async function launch(engine){
  if(engine==='webkit')return webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()})
  assert.equal(engine,'chromium')
  if(process.env.CHROMIUM_EXECUTABLE)return chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE})
  return chromium.launch(process.platform==='linux'?{args:chrome.args,executablePath:await chrome.executablePath()}:{})
}

for(const engine of engines){
  const browser=await launch(engine)
  const p=await browser.newPage({screen:{width:393,height:852},viewport:{width:393,height:708},
    hasTouch:true,isMobile:true,deviceScaleFactor:1,locale:'zh-CN'})
  p.setDefaultTimeout(16000)
  const errors=[],touches=[],issues=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  await p.addInitScript(()=>{
    // Observe short-lived animation nodes even on slow software renderers.
    window.seenDice=[]
    new MutationObserver(changes=>{
      for(const row of changes)for(const node of row.addedNodes){
        if(node.nodeType!==1||!node.matches('.gz-cast'))continue
        window.seenDice.push(Number(node.querySelector('.gz-score b')?.textContent))
      }
    }).observe(document,{childList:true,subtree:true})
    if(!new URLSearchParams(location.search).has('paper'))return
    const ctx=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(name,...args){
      return name.startsWith('webgl')?null:ctx.call(this,name,...args)
    }
  })
  await p.route('**/*',r=>{
    const url=r.request().url()
    if(url===origin+'?old'&&legacy)return r.fulfill({body:legacy,contentType:'text/html; charset=utf-8'})
    if(url.split('?')[0]===origin)return r.fulfill({body:release,contentType:'text/html; charset=utf-8'})
    const file=path.resolve(root,decodeURIComponent(url.split('?')[0].slice(origin.length)))
    if(url.startsWith(origin)&&file.startsWith(root)&&fs.existsSync(file)&&fs.statSync(file).isFile())
      return r.fulfill({path:file})
    errors.push('Unexpected request '+url)
    return r.abort()
  })
  const status=()=>p.evaluate(()=>window.dealStatus?.())
  const save=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),saveKey)
  const snap=async tag=>{if(shots)await p.screenshot({path:path.join(shots,engine+'-'+tag+'.jpg'),quality:88})}
  async function settle(screen){
    await p.waitForFunction(s=>{
      const v=window.dealStatus?.()
      return v&&!v.busy&&(!s||v.screen===s)
    },screen,{polling:60})
    return status()
  }
  async function tap(key,i){
    touches.push(key+(i==null?'':'-'+i))
    await p.locator(btn(key,i)+':visible').first().tap()
  }
  async function load(suffix=''){
    await p.goto(origin+(suffix==='?old'?suffix:'?classic=1'+(suffix?'&'+suffix.slice(1):'')))
    await settle('menu')
    assert.ok(await p.evaluate(()=>!window.lab),'expected production HTML')
  }
  async function size(width,height){
    await p.setViewportSize({width,height})
    await p.waitForFunction(([w,h])=>{
      const box=document.querySelector('#app').getBoundingClientRect()
      return Math.abs(box.width-w)<1&&Math.abs(box.height-h)<1
    },[width,height],{polling:60})
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  }
  async function fit(tag,keys){
    const fail=await p.evaluate(keys=>{
      const v=visualViewport,fail=[]
      for(const key of keys){
        const list=[...document.querySelectorAll('button[data-a="'+key+'"]')].filter(b=>b.offsetHeight)
        if(!list.length)fail.push(key+' missing')
        for(const b of list){
          const r=b.getBoundingClientRect()
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          const out=r.left<v.offsetLeft-1||r.top<v.offsetTop-1||r.right>v.offsetLeft+v.width+1||r.bottom>v.offsetTop+v.height+1
          if(out||(!b.disabled&&!b.contains(hit))){
            fail.push([key,b.dataset.i,out?'outside':'covered',...[r.x,r.y,r.width,r.height].map(Math.round)])
          }
        }
      }
      if(document.documentElement.scrollWidth>innerWidth+1)fail.push('horizontal overflow')
      return fail
    },keys)
    if(fail.length){
      const info={tag,size:p.viewportSize(),fail}
      issues.push(info)
      console.warn(engine,JSON.stringify(info))
    }
  }
  async function sweep(tag,keys){
    for(const [w,h] of screens){
      await size(w,h)
      await fit(tag,keys)
      await snap(tag+'-'+w+'x'+h)
    }
    console.log(engine,tag,'checked',screens.length,'sizes')
  }
  async function resume(snapshot){
    await p.reload()
    await settle('menu')
    await tap('continue')
    const s=await settle('play')
    for(const k of ['days','day','hero','phase'])assert.equal(s[k],snapshot[k],'restored '+k)
    assert.equal(s.cash,snapshot.players[s.hero].cash)
    assert.equal(s.choice,snapshot.choice?.kind)
    assert.deepEqual(await save(),snapshot,'refresh must not alter any balance, result or random stream')
    return s
  }
  async function play(){
    await load()
    await tap('new')
    await sweep('studio',['hero','mode','days','difficulty','start'])
    await tap('days',10)
    await tap('difficulty',0)
    await tap('start')
    const first=await settle('play')
    assert.ok(first.three,'3D play surface')
    assert.equal(first.mode,'dice')
    assert.equal(first.days,10)
    const start=await save()
    assert.equal(start.players[start.hero].cards[0],0)
    await sweep('plan',['ride','roll','odds','cards','log','finance','map'])
    for(const i of [1,2,0]){
      await tap('ride',i)
      assert.equal((await status()).ride,i)
      await tap('odds')
      assert.equal((await status()).modal,'odds')
      const percentages=await p.locator('.stops strong').allTextContents()
      assert.equal(percentages.length,[6,11,16][i],'reachable points before any blocks')
      const total=percentages.reduce((a,x)=>a+parseFloat(x),0)
      assert.ok(Math.abs(total-100)<1,'rounded probabilities should sum to 100%')
      await snap('odds-'+i)
      await tap('close')
    }
    await tap('odds')
    await p.locator('#layer '+btn('ride',2)).tap()
    await tap('close')
    assert.equal((await status()).ride,2)
    assert.ok(await p.locator('#ui '+btn('ride',2)+'.selected').isVisible(),'closing odds must keep the chosen fare visible')
    assert.equal(await p.locator('.rollKey .littleDie').count(),3)
    await tap('ride',0)
    for(const k of ['finance','log']){await tap(k);await tap('close')}
    await tap('map')
    assert.ok((await status()).wide)
    await tap('exitMap')
    assert.deepEqual(await save(),start,'looking at odds, assets and map must not affect the game')
    await tap('cards')
    await tap('card',0)
    const aim=await save()
    assert.equal(aim.choice.options.length,7)
    await sweep('aim',['choose'])
    await tap('choose',6)
    const back=await save()
    assert.deepEqual(back.players,start.players,'cancelling a target keeps the hand')
    assert.equal(back.usedCard,false)
    await tap('cards')
    await tap('card',0)
    await tap('choose',0)
    const locked=await save()
    assert.equal(locked.choice.kind,'buy')
    assert.equal(locked.players[start.hero].pos,1)
    assert.equal(locked.log.filter(e=>e.type==='roll'&&e.id===start.hero).length,1)
    assert.deepEqual(await p.evaluate(()=>window.seenDice),[1],'a single committed die for the chosen point')
    await tap('skip')
    assert.equal((await settle('play')).choice,'buy')
    assert.deepEqual(await save(),locked,'skipping playback must not settle twice')
    await resume(locked)
    await tap('choose',0)
    assert.equal((await settle('play')).day,2)
    const bought=await save()
    assert.equal(bought.lots[1].owner,start.hero)
    assert.equal(bought.players[start.hero].stats.bought,1)
    await tap('ride',1)
    await tap('roll')
    const inFlight=await save()
    const roll=inFlight.log.find(e=>e.type==='roll'&&e.day===2&&e.id===start.hero)
    assert.ok(roll&&roll.faces.length===2&&roll.fee===rides[1].fee)
    assert.deepEqual(await p.evaluate(()=>window.seenDice),[roll.total],'animated total should match the recorded dice')
    await resume(inFlight)
    await tap('settings')
    await tap('speed',2)
    await tap('close')
    console.log(engine,'skipping and reloading preserved committed outcomes')
    let resumedAuction=false
    for(let count=0;count<60;count++){
      const s=await settle()
      if(s.modal==='bidResult'){await tap('close');continue}
      if(s.screen==='end')break
      const before=await save()
      let command
      if(s.phase==='choice'){
        const c=before.choice
        if(c.kind==='auction'&&!resumedAuction){await resume(before);resumedAuction=true}
        const i=c.options.findIndex(o=>!o.disabled)
        assert.ok(i>=0)
        command={type:'choose',i}
      }else{
        assert.equal(s.phase,'plan')
        const i=s.cash>=rides[(s.day-1)%3].fee?(s.day-1)%3:0
        await tap('ride',i)
        command={type:'roll',i}
      }
      await tap(command.type,command.type==='roll'?undefined:command.i)
      act(before,command)
      // Compare the entire recorded session against exactly one rules command.
      assert.deepEqual(await save(),JSON.parse(JSON.stringify(before)),'one touch must equal one committed command')
    }
    const end=await save()
    assert.equal(end.phase,'end')
    assert.equal(end.history.length,10)
    assert.equal(await p.locator('.gz-cast').count(),0,'no stale animation layer at the end')
    assert.equal(end.log.filter(e=>e.type==='end').length,1)
    const rolls=end.log.filter(e=>e.type==='roll'&&e.id===end.hero)
    assert.deepEqual(rolls.map(e=>e.day),[1,2,3,4,5,6,7,8,9,10])
    assert.equal(new Set(rolls.map(e=>e.ride)).size,3)
    assert.ok(resumedAuction)
    await snap('end')
    await tap('home')
    await tap('records')
    assert.equal(await p.locator('.sheet .item').count(),1)
    await tap('close')
    console.log(engine,'10 days finished, all rides, ten player rolls, one settlement')
  }
  async function compatibility(){
    await p.evaluate(()=>localStorage.clear())
    if(legacy){
      await load('?old')
      await tap('new')
      await tap('start')
      await tap('move',0)
      assert.equal((await settle('play')).choice,'buy')
    }else{
      const v1=newGame({seed:428})
      act(v1,{type:'move',i:0})
      await p.evaluate(([k,g])=>localStorage.setItem(k,JSON.stringify(g)),[saveKey,v1])
    }
    const old=await save()
    assert.ok(!old.mode&&old.choice.kind==='buy')
    await load()
    await tap('continue')
    assert.equal((await settle('play')).choice,'buy')
    assert.deepEqual(await save(),old)
    await tap('choose',0)
    const restored=await settle('play')
    assert.equal(restored.day,2)
    assert.equal(await p.locator(btn('move')+':visible').count(),3)
    assert.equal(await p.locator(btn('roll')).count(),0)
    const routeSave=await save()
    await tap('settings')
    await tap('quit')
    await tap('new')
    await tap('start')
    assert.equal((await settle('play')).mode,'dice')
    const diceSave=await save()
    await tap('settings')
    await tap('quit')
    await tap('new')
    await tap('mode',1)
    await tap('resumeSlot')
    assert.equal((await settle('play')).mode,'route')
    assert.deepEqual(await save(),routeSave,'starting a dice game must not overwrite a route game')
    await tap('settings')
    await tap('quit')
    await tap('new')
    await tap('resumeSlot')
    assert.equal((await settle('play')).mode,'dice')
    assert.deepEqual(await save(),diceSave,'resuming a route game must not overwrite a dice game')
    console.log(engine,'two independent slots, legacy save resumed',legacy?'from v1 HTML':'from v1 rules fixture')
  }
  async function holdAndRelease(){
    const channel=await p.context().newCDPSession(p)
    const r=await p.locator(btn('roll')).boundingBox()
    const point={x:r.x+r.width/2,y:r.y+r.height/2,id:1}
    const send=type=>channel.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchStart'?[point]:[]})
    const before=await save()
    try{
      for(const type of ['touchCancel','touchEnd']){
        await send('touchStart')
        await p.waitForTimeout(930)
        assert.equal(await p.locator('.windup').count(),1)
        assert.deepEqual(await save(),before,'holding can only animate')
        await send(type)
        touches.push(type)
        await p.waitForTimeout(180)
        assert.equal(await p.locator('.windup').count(),0)
        if(type==='touchCancel')assert.deepEqual(await save(),before,'touch cancellation cannot roll')
      }
    }finally{await channel.detach()}
  }
  async function paper(){
    // A reachable first-day save, with one of each of the three targeted cards.
    let g
    for(let seed=0;seed<10000;seed++){
      g=newGame({mode:'dice',hero:0,days:10,difficulty:0,seed})
      if([8,9].every(id=>g.players[0].cards.includes(id)))break
    }
    await p.evaluate(([k,g])=>{localStorage.clear();localStorage.setItem(k,JSON.stringify(g))},[saveKey,g])
    await load('?paper')
    await tap('continue')
    assert.equal((await settle('play')).three,false)
    assert.equal(await p.locator('.paperTile').count(),36)
    for(const [id,n] of [[9,5],[8,7]]){
      await tap('cards')
      await tap('card',g.players[0].cards.indexOf(id))
      const at=await save()
      assert.equal(at.choice.options.length,n)
      await size(320,535)
      await fit('target-'+id,['choose'])
      await size(844,343)
      await fit('target-'+id,['choose'])
      await tap('choose',id===9?n-1:0)
    }
    const played=await save()
    assert.deepEqual(played.blocks,[{tile:1,owner:0}])
    assert.ok(played.usedCard)
    await size(320,535)
    await tap('ride',2)
    if(engine==='chromium')await holdAndRelease()
    else await tap('roll')
    await settle('play')
    const movements=(await save()).log.filter(e=>e.type==='roll'&&e.id===0)
    assert.equal(movements.length,1)
    assert.equal(movements[0].faces.length,3)
    console.log(engine,'no WebGL, targeted cards, block and 3 dice passed')
  }
  try{
    console.log(engine,browser.version(),'testing release',release.length,'bytes')
    await play()
    await compatibility()
    await paper()
    assert.deepEqual(errors,[])
    assert.deepEqual(issues,[])
    console.log(engine,'PASS',touches.length,'touches')
  }catch(e){
    console.error(engine,'failed after',touches.slice(-8),await status().catch(()=>null),errors)
    await snap('failure').catch(()=>{})
    throw e
  }finally{await browser.close()}
}
