// GZ3=1 V2_HTML=../v2base.html node tests/grand-mobile.mjs
// Exercise the static release with real browser taps, with no game debug API.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {chromium,webkit} from 'playwright'
import archive from '@sparticuz/chromium'
import {bigCity} from '../src/data.js'
import {act,newGame,repairCost} from '../src/econ.js'

assert.ok(bigCity,'Set GZ3=1 for the 96-square rules.')
const root=fileURLToPath(new URL('../',import.meta.url))
const game=fs.readFileSync(path.join(root,'index.html'))
const v2=process.env.V2_HTML||path.join(root,'..','v2base.html')
const old=fs.existsSync(v2)?fs.readFileSync(v2):null
if(process.env.V2_HTML)assert.ok(old,'V2_HTML not found')
const paper=process.env.PAPER==='1'
const origin='https://grand.local/guangzhou-big-deal/'
const sizes=[[320,535],[375,667],[568,320],[844,343],[393,708],[390,844]]
const opts=process.env.ENGINE?[process.env.ENGINE]:['webkit','chromium']
const btn=(key,i)=>'button[data-a="'+key+'"]'+(i==null?'':'[data-i="'+i+'"]')+':visible'
const digest=s=>createHash('sha256').update(s).digest('hex').slice(0,12)
const copy=x=>JSON.parse(JSON.stringify(x))
async function launch(name){
  if(name==='webkit')return webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()})
  assert.equal(name,'chromium')
  if(process.env.CHROMIUM_EXECUTABLE)return chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE})
  // The headless Linux build uses software WebGL. Keep the 2D compositor off
  // that same software queue so viewport changes don't starve touch events.
  const args=['--ignore-gpu-blocklist','--use-gl=angle','--use-angle=swiftshader',
    '--enable-unsafe-swiftshader','--disable-gpu-rasterization','--disable-gpu-compositing']
  return chromium.launch(process.platform==='linux'?{args,executablePath:await archive.executablePath()}:{})
}
async function run(engine){
  const browser=await launch(engine)
  const p=await browser.newPage({screen:{width:393,height:852},viewport:{width:390,height:844},deviceScaleFactor:1,
    hasTouch:true,isMobile:true,locale:'zh-CN'})
  const errors=[],issues=[],touches=[],seen=new Set()
  const report=(...v)=>console.log(engine,...v)
  const issue=q=>{issues.push(q);console.warn(engine,JSON.stringify(q))}
  const shot=async tag=>{
    if(process.env.CAPTURE?.split(',').includes(tag))
      console.log('shot',tag,'data:image/jpeg;base64,'+(await p.screenshot({type:'jpeg',quality:81})).toString('base64'))
  }
  const status=()=>p.evaluate(()=>window.dealStatus?.())
  const load=(name='city3')=>p.evaluate(n=>JSON.parse(localStorage.getItem('gz-deal1-'+n)),name)
  const tap=async(key,i,parent='')=>{
    touches.push([key,i])
    await p.locator(parent+' '+btn(key,i)).first().tap({timeout:30000})
  }
  const wait=async wanted=>{
    await p.waitForFunction(w=>{
      const s=window.dealStatus?.()
      return s&&!s.busy&&(!w||s.screen===w)
    },wanted,{polling:85,timeout:28000})
    return status()
  }
  const size=async(w,h)=>{
    await p.setViewportSize({width:w,height:h})
    await p.waitForFunction(([w,h])=>{
      const {width,height}=document.getElementById('app').getBoundingClientRect()
      const bill=document.querySelector('.cs-shot'),canvas=bill?.querySelector('canvas')
      // Two frames can pass before the nested ResizeObserver resizes the
      // receipt. Require its actual viewport, never waive the overflow check.
      return Math.abs(width-w)<1&&Math.abs(height-h)<1&&
        (!bill||canvas.width===bill.clientWidth&&canvas.height===bill.clientHeight)
    },[w,h],{timeout:10000})
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
  }
  const audit=async(tag,keys)=>{
    const failures=await p.evaluate(keys=>{
      const fails=[],v=visualViewport
      for(const key of keys){
        const nodes=[...document.querySelectorAll('button[data-a="'+key+'"]')].filter(x=>x.offsetHeight&&getComputedStyle(x).visibility!=='hidden')
        if(!nodes.length)fails.push([key,'missing'])
        for(const node of nodes){
          const r=node.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
          const out=r.left<v.offsetLeft-1||r.top<v.offsetTop-1||r.right>v.offsetLeft+v.width+1||r.bottom>v.offsetTop+v.height+1
          if(out||(!node.disabled&&!node.contains(hit)))fails.push([key,node.dataset.i,out?'outside':'covered by '+(hit?.closest('button')?.dataset.a||hit?.className),...[r.x,r.y,r.width,r.height].map(Math.round)])
        }
      }
      const stage=document.querySelector('#space')
      if(stage&&(stage.offsetWidth<150||stage.offsetHeight<97))fails.push(['stage',stage.offsetWidth,stage.offsetHeight])
      for(const el of document.querySelectorAll('.hud,.headinfo,.dock,.offers,.film,.cs-number,.cs-balance,.sheet .scroll')){
        if(el.clientWidth&&el.scrollWidth>el.clientWidth+2)fails.push([el.className,'horizontal overflow',el.clientWidth,el.scrollWidth])
      }
      if(document.documentElement.scrollWidth>innerWidth+1)fails.push(['document width',innerWidth,document.documentElement.scrollWidth])
      return fails
    },keys)
    if(failures.length)issue({tag,size:p.viewportSize(),failures})
    await shot(tag+'-'+p.viewportSize().width)
  }
  const sweep=async(tag,keys)=>{
    for(const [w,h] of sizes){await size(w,h);await audit(tag,keys)}
    report('checked',tag,sizes.length,'sizes')
  }
  const visit=async(q='')=>{
    await p.goto(origin+q)
    await wait('menu')
    assert.equal(await p.evaluate(()=>!!window.lab),false,'expected production build')
  }
  const check=async(command,key=command.type,i=command.i)=>{
    const snapshot=await load()
    const events=act(snapshot,command)
    assert.ok(events.length,'rejected '+JSON.stringify(command))
    await tap(key,i)
    assert.deepEqual(await load(),copy(snapshot),'single commitment '+JSON.stringify(command))
    return events
  }
  const resume=async(expected,key='city3')=>{
    await p.reload();await wait('menu')
    await tap('continue')
    const s=await wait('play')
    assert.equal(s.day,expected.day)
    assert.equal(s.choice,expected.choice?.kind)
    assert.deepEqual(await load(key),expected,'reload changed the game')
  }
  async function migrate(){
    if(!old){report('No V2_HTML supplied, skipping previous release save creation');return}
    await visit('?v2')
    await tap('new');await tap('start');await wait('play')
    await tap('cards');await tap('card',0);await tap('choose',5)
    await wait('play')
    const previous=await load('save')
    assert.equal(previous.choice.kind,'buy')
    assert.equal(previous.lots.length,36)
    await visit()
    assert.equal(await p.locator(btn('continue')).count(),0)
    await tap('otherCity')
    await p.waitForURL(/classic=1/)
    await wait('menu');await tap('continue');await wait('play')
    assert.deepEqual(await load('save'),previous)
    assert.equal((await status()).choice,'buy')
    await tap('choose',0);await wait('play')
    const bought=await load('save')
    assert.equal(bought.day,2);assert.equal(bought.lots[6].owner,bought.hero)
    await tap('settings');await tap('quit')
    await tap('new');await tap('mode',1);await tap('start');await wait('play')
    assert.equal((await status()).mode,'route')
    assert.equal(await p.locator(btn('move')).count(),3)
    await tap('move',0);await wait('play')
    await tap('settings');await tap('quit')
    assert.deepEqual(await load('diceSave'),bought)
    const route=await load('routeSave')
    assert.equal(route.lots.length,36);assert.ok(!route.mode)
    report('original 2.0 restored and both classic saves kept')
    return {route,bought}
  }
  async function start(){
    await visit();await sweep('menu',['new','otherCity','help','records'])
    await tap('new');await sweep('studio',['hero','days','difficulty','start'])
    await tap('settings');await tap('help');await tap('tab','rules')
    const rules=await p.locator('.sheet').innerText()
    for(const card of ['遥控骰','围蔽施工','护铺符'])assert.ok(rules.includes(card),'wrong rules at character selection: '+card)
    await tap('close')
    await tap('days',24);await tap('difficulty',1);await tap('start')
    const s=await wait('play')
    assert.equal(s.days,24);assert.equal(s.mode,'dice');assert.equal(s.three,!paper)
    const first=await load()
    assert.deepEqual(first,copy(newGame({days:24,difficulty:1,mode:'dice',seed:8})))
    await sweep('plan',['settings','news','roadPrefs','ride','roll','odds','cards','log','finance','map',...(paper?[]:['zoomIn','zoomOut'])])
    await tap('rival',1);assert.equal((await status()).modal,'rival');await tap('close')
    await tap('map',undefined,'nav');await sweep('overview',paper?['exitMap','atlas']:['district','exitMap','atlas'])
    if(!paper)await tap('district',11)
    await tap('atlas')
    assert.equal(await p.locator('#layer '+btn('tile')).count(),96)
    await tap('tile',95,'#layer')
    if(paper){await tap('close');await tap('exitMap')}
    else await tap('look')
    assert.equal((await status()).wide,false)
    if(!paper)await tap('center')
    await tap('ride',2);await tap('odds')
    const total=(await p.locator('.stops strong').allTextContents()).reduce((n,v)=>n+parseFloat(v),0)
    assert.ok(Math.abs(total-100)<1)
    await tap('close')
    assert.deepEqual(await load(),first,'preview changed the save')
    for(const i of [1,0,2]){
      await tap('roadPrefs')
      assert.equal(await p.locator('.riskTable').count(),1)
      await check({type:'branch',i},'routeSet')
      assert.equal((await load()).players[0].branch,[false,true,null][i])
    }
    await tap('ride',0)
    await tap('finger',0);await check({type:'card',i:0})
    await sweep('target',['choose'])
    await check({type:'choose',i:6})
    assert.deepEqual((await load()).players,first.players)
    await tap('cards');await check({type:'card',i:0})
    await check({type:'choose',i:5})
    await wait('play')
    assert.equal((await load()).choice.kind,'buy')
    await sweep('buy',['choose'])
    await tap('settings');await tap('holdBills');await tap('close')
    await check({type:'choose',i:0})
    await p.locator('.film .hold').waitFor({timeout:18000})
    await tap('hold')
    assert.equal(await p.locator('.film .hold').innerText(),'继续')
    await sweep('film',['hold','skip'])
    const funds=await p.evaluate(()=>({cash:document.querySelector('.cash .num').textContent,
      amount:document.querySelector('.cs-balance').textContent}))
    assert.ok(funds.amount.split('→').at(-1).includes(funds.cash),'The cash counter differs from the paused receipt')
    await tap('hold')
    await p.waitForFunction(()=>document.querySelector('.film .hold')?.textContent==='继续',null,{timeout:7500})
    assert.equal(await p.locator('.cash .num').textContent(),'150')
    const snapshot=await load()
    await tap('skip',undefined,'.film');await wait('play')
    assert.deepEqual(await load(),snapshot,'skip settled twice')
    assert.equal(snapshot.lots[6].level,1)
    await tap('settings');await tap('holdBills');await tap('close')
    await tap('finance',undefined,'nav')
    await tap('upgrade',6);await tap('cancelOrder')
    assert.deepEqual(await load(),snapshot,'cancelled upgrade affected the ledger')
    await tap('upgrade',6);await check({type:'upgrade',i:6},'confirmOrder',null)
    await wait('play')
    assert.equal((await load()).choice.kind,'build')
    await sweep('build',['choose'])
    await check({type:'choose',i:0})
    await wait('play')
    assert.equal((await load()).lots[6].style,'steady')
    report('normal playback, hold, skip and upgrade checked')
  }
  async function play(){
    let branchCount=0,repairCount=0,fast=false
    for(let step=0;step<110;step++){
      const s=await wait()
      if(s.modal==='bidResult'){await tap('close');continue}
      if(s.screen==='end')break
      if(s.modal==='finance'){await tap('close');continue}
      assert.ok(!s.modal)
      const g=await load(),c=g.choice,me=g.players[0]
      const repair=g.lots.findIndex((l,i)=>l.owner===0&&l.closedUntil>=g.day&&me.cash>=repairCost(g,i))
      if(c){
        if(!seen.has(c.kind)){
          seen.add(c.kind)
          if(['defend','auction','branch'].includes(c.kind))await sweep(c.kind,['choose'])
        }
        if(c.kind==='branch'&&!branchCount++){
          await resume(g)
          assert.equal(g.players[0].pos,10)
        }
        const i=c.kind==='branch'?1:c.kind==='defend'?c.options.length-1:c.options.findIndex(o=>!o.disabled)
        await check({type:'choose',i})
      }else if(repair>=0){
        repairCount++
        await tap('finance',undefined,'nav');await tap('repair',repair)
        await tap('cancelOrder')
        assert.deepEqual(await load(),g)
        await tap('repair',repair)
        const ev=await check({type:'repair',i:repair},'confirmOrder',null)
        assert.ok(ev.some(e=>e.type==='restore'&&e.amount===-5))
        const next=await load()
        assert.equal(next.players[0].cash,me.cash-5)
        assert.equal(next.lots[repair].closedUntil,undefined)
        if(!fast)await p.locator('.film').waitFor()
        await wait('play')
        assert.deepEqual(await load(),next)
        report('early repair checked on day',g.day)
      }else{
        if(repairCount&&!fast){
          await tap('settings');await tap('speed',2);await tap('close')
          assert.equal((await load('prefs')).fast,true);fast=true
        }
        if(g.day===6)await size(568,320)
        if(g.day===9)await size(320,535)
        if(g.day===12)await size(844,343)
        if(g.day===15)await size(393,708)
        if(g.day===18)await size(390,844)
        const i=g.day===2?2:me.cash>=7?g.day%3:0
        await tap('ride',i)
        await check({type:'roll',i},'roll',null)
        if(g.day===11)await resume(await load())
      }
    }
    const end=await load()
    assert.equal(end.phase,'end')
    assert.equal(end.history.length,24)
    assert.equal(end.log.filter(e=>e.type==='end').length,1)
    const rolls=end.log.filter(e=>e.type==='roll'&&e.id===end.hero)
    assert.deepEqual(rolls.map(e=>e.day),Array.from({length:24},(_,j)=>j+1))
    assert.equal(new Set(rolls.map(e=>e.ride)).size,3)
    assert.ok(branchCount>0&&repairCount>0&&fast)
    for(const type of ['fork','notice','demolish','restore','upgrade','auction','buy','rent'])assert.ok(end.log.some(e=>e.type===type),type)
    assert.equal(await p.locator('.cs-shot,.film,.gz-cast').count(),0)
    await shot('end')
    await tap('log');await tap('tab','money')
    const rows=await p.locator('.posting').evaluateAll(list=>list.map(row=>({
      amount:Number(row.querySelector('b').textContent.replace('−','-').split(' ')[0]),
      balances:row.querySelector('small').textContent.match(/-?\d+/g).map(Number)
    })))
    assert.ok(rows.length>24)
    let cash=228
    for(const r of rows.reverse()){
      assert.deepEqual(r.balances,[cash,cash+r.amount])
      cash+=r.amount
    }
    assert.equal(cash,end.players[0].cash,'cash flow must reconcile independently with the final balance')
    report(rows.length,'statement entries reconciled',cash)
    await tap('close');await tap('home')
    assert.equal((await load('history')).length,1)
    report('24 days',branchCount,'forks',repairCount,'early repairs',seen)
  }
  try{
    report(browser.version(),'package',digest(game),paper?'paper':'3D')
    p.on('pageerror',e=>errors.push(e.message))
    if(paper)await p.addInitScript(()=>{
      const native=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.startsWith('webgl')?null:native.call(this,type,...args)
      }
    })
    await p.route('**/*',route=>{
      const address=route.request().url(),resource=address.split('?')[0]
      if(resource===origin)return route.fulfill({body:address===origin+'?v2'?old:game,contentType:'text/html; charset=utf-8'})
      const file=path.resolve(root,decodeURIComponent(resource.slice(origin.length)))
      if(resource.startsWith(origin)&&file.startsWith(root)&&fs.existsSync(file)&&fs.statSync(file).isFile())return route.fulfill({path:file})
      errors.push(address);return route.abort()
    })
    // Fix the calendar only. requestAnimationFrame and all gameplay clocks run at normal speed.
    await p.clock.setFixedTime(new Date(412*2**32+8))
    const previous=await migrate()
    await start()
    await play()
    if(previous){
      assert.deepEqual(await load('routeSave'),previous.route)
      assert.deepEqual(await load('diceSave'),previous.bought)
      assert.deepEqual(await load('save'),previous.route)
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(issues,[])
    report('PASS',touches.length,'taps')
  }catch(err){
    report('failure',touches.slice(-5),await status().catch(()=>null),errors)
    await shot('failure').catch(()=>{})
    throw err
  }finally{await browser.close()}
}
for(const engine of opts)await run(engine)
