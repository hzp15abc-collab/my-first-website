// End-to-end tests run against the production HTML. Use real touch events, no test mode.
// npm run build && npm run test:mobile
// ENGINE=webkit SHOTS=/tmp/deal-shots npm run test:mobile
import {chromium, webkit} from 'playwright'
import chrome from '@sparticuz/chromium'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

const root=fileURLToPath(new URL('../',import.meta.url))
const base='http://127.0.0.1:8137/guangzhou-big-deal/'
const shots=process.env.SHOTS
if (shots) fs.mkdirSync(shots,{recursive:true})
const names=['七星瓢虫','南沙仔','两罐','灵魂','鸡霸']
const sizes=[
  [393,708], // browser controls expanded
  [320,535], // compact portrait
  [360,780],
  [844,343], // landscape
  [390,844]
]
const engines=process.env.ENGINE?[process.env.ENGINE]:['chromium','webkit']
assert.ok(fs.existsSync(path.join(root,'index.html')),'Run npm run build first')
async function launch(name){
  if (name==='webkit') return webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE || webkit.executablePath()})
  assert.equal(name,'chromium')
  if (process.env.CHROMIUM_EXECUTABLE) return chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE})
  return process.platform==='linux' ? chromium.launch({args:chrome.args,executablePath:await chrome.executablePath()}) : chromium.launch()
}

for (const engine of engines){
  const browser=await launch(engine)
  const page=await browser.newPage({
    screen:{width:393,height:852}, viewport:{width:393,height:708},
    locale:'zh-CN',isMobile:true,hasTouch:true,deviceScaleFactor:Number(process.env.DPR||1)
  })
  page.setDefaultTimeout(30000)
  const errors=[],layoutIssues=[],steps=[]
  // Observe calls to the real Web Audio engine. Music uses short buffers
  // and oscillators. Cantonese voice clips are slices of a long decoded recording.
  await page.addInitScript(()=>{
    window.playbacks={voice:0,other:0}
    for(const type of [AudioBufferSourceNode,OscillatorNode]){
      const start=type.prototype.start
      type.prototype.start=function(...a){
        const result=start.apply(this,a)
        if(this.context.state==='running'){
          const voice=this.buffer?.duration>10 && a.length===3
          window.playbacks[voice?'voice':'other']++
        }
        return result
      }
    }
  })
  await page.route('**/*',route=>{
    const url=route.request().url().split('?')[0]
    if(url.startsWith(base)){
      const file=path.resolve(root,decodeURIComponent(url.slice(base.length))||'index.html')
      if(file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) return route.fulfill({path:file})
    }
    errors.push('Unexpected or missing asset '+url)
    return route.abort()
  })
  page.on('pageerror',e=>errors.push('Page '+e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push('Console '+m.text().slice(0,220))})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const snap=async name=>{
    if (shots) await page.screenshot({path:path.join(shots,engine+'-'+name+'.jpg'),type:'jpeg',quality:92})
  }
  const state=()=>page.evaluate(()=>window.dealStatus?.())
  async function ready(screen){
    await page.waitForFunction(s=>{
      const t=window.dealStatus?.()
      return t && (!s || s===t.screen) && !t.busy
    },screen,{polling:80})
    return state()
  }
  const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gz-deal1-save')))
  const selector=(name,i)=>'button[data-a="'+name+'"]'+(i==null?'':'[data-i="'+i+'"]')
  const action=(name,i)=>page.locator(selector(name,i)+':visible').first()
  const tap=async(name,i)=>{
    steps.push(name+(i==null?'':'-'+i))
    await action(name,i).tap()
  }
  async function fit(tag,buttons,scale=1){
    const result=await page.evaluate(({keys,scale})=>{
      const v=visualViewport, fail=[]
      const root=document.documentElement
      if (Math.abs(v.scale-scale)>0.01 || root.scrollWidth>root.clientWidth+1 || root.scrollHeight>root.clientHeight+1)
        fail.push(['page',v.scale,root.clientWidth,root.scrollWidth,root.clientHeight,root.scrollHeight])
      for(const key of keys){
        const list=[...document.querySelectorAll('[data-a="'+key+'"]')].filter(b=>b.offsetWidth>0 && b.offsetHeight>0)
        if(!list.length) fail.push([key,'missing'])
        for (const b of list){
          const r=b.getBoundingClientRect(),id=key+'-'+(b.dataset.i||'')
          const x=r.left+r.width/2, y=r.top+r.height/2
          const at=document.elementFromPoint(x,y)
          const out=r.left<v.offsetLeft-1 || r.right>v.offsetLeft+v.width+1 ||
            r.top<v.offsetTop-1 || r.bottom>v.offsetTop+v.height+1
          if(out || (!b.disabled && !b.contains(at))) fail.push([id,out?'offscreen':'covered',at?.tagName,at?.className?.toString(),...[r.left,r.top,r.width,r.height].map(Math.round)])
        }
      }
      return fail
    },{keys:buttons,scale})
    if (result.length){
      const info={tag,size:page.viewportSize(),result}
      console.warn(engine,'layout',JSON.stringify(info))
      layoutIssues.push(info)
    }
  }
  async function zoomed(){
    // A separate regression for partial magnification on returning to a page.
    // CDP exercises the VisualViewport resize, not Safari's restoration policy.
    const cdp=await page.context().newCDPSession(page)
    for(const pageScaleFactor of [1.4,1]){
      await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor})
      await page.waitForTimeout(350)
      await fit('zoom',['new','settings','help'],pageScaleFactor)
    }
    await cdp.detach()
  }
  async function sweep(tag,buttons){
    for (const [width,height] of sizes){
      await page.setViewportSize({width,height})
      // Allow orientationchange, VisualViewport and ResizeObserver to finish.
      // On a CPU renderer a fixed timeout can still see the last orientation.
      await page.waitForFunction(({width,height})=>{
        const a=document.querySelector('#app').getBoundingClientRect()
        return Math.abs(a.width-width)<1 && Math.abs(a.height-height)<1
      },{width,height},{polling:100})
      await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
      await fit(tag,buttons)
      await snap(tag+'-'+width+'x'+height)
    }
    console.log(engine,tag,'sizes checked',sizes.length)
  }
  async function dialog(name){
    await tap(name)
    await action('close').waitFor({state:'visible'})
    await snap(name)
    await tap('close')
  }
  async function resume(){
    const before=await ready('play')
    const snapshot=await save()
    const options=await page.locator('[data-a="choose"]:visible').allTextContents()
    assert.ok(options.length>=2,'choice options visible before refresh')
    await page.reload()
    await ready()
    if ((await state()).screen==='menu') await tap('continue')
    const restored=await ready('play')
    for(const key of ['hero','days','day','phase','choice','cash'])
      assert.equal(restored[key],before[key],'Resume '+key)
    assert.deepEqual(await save(),snapshot,'resuming must not reroll or charge again')
    assert.deepEqual(await page.locator('[data-a="choose"]:visible').allTextContents(),options)
    console.log(engine,'resumed',restored.choice,'day',restored.day,'cash',restored.cash)
  }
  async function finances(cash){
    await tap('finance')
    await tap('tab','stocks')
    await tap('stockUp',0)
    let game=await save()
    assert.equal(game.players[0].stocks[0],1)
    assert.equal(game.players[0].cash,cash-game.prices[0])
    await snap('stocks')
    await tap('stockDown',0)
    assert.equal((await state()).cash,cash)
    await tap('tab','loan')
    for(const n of [30,-30]){
      await tap('loan',n)
      await tap('confirmOrder')
      game=await save()
      assert.equal(game.players[0].debt,n>0?30:0)
      assert.equal(game.players[0].cash,cash+game.players[0].debt)
    }
    await tap('close')
  }
  async function business(){
    let game=await save()
    const lot=game.lots.findIndex(l=>l.owner===game.hero)
    assert.ok(lot>=0 && game.players[0].stats.bought===1,'first shop acquired')
    await tap('finance')
    await tap('sell',lot)
    await tap('cancelOrder')
    assert.deepEqual(await save(),game,'cancelled sale')
    await tap('upgrade',lot)
    await tap('confirmOrder')
    game=await save()
    assert.equal(game.lots[lot].level,2)
    await snap('owned')
    await tap('close')
    await tap('cards')
    await snap('cards')
    await page.locator('button[data-a="card"]:not(:disabled):visible').first().tap()
    if ((await ready()).choice==='card') await tap('choose',0)
    game=await save()
    assert.ok(game.usedCard && game.players[0].stats.cards===1)
    await tap('cards')
    assert.equal(await page.locator('button[data-a="card"]:not(:disabled)').count(),0)
    await tap('close')
  }
  async function play(){
    const result=await page.goto(base+'?classic=1')
    assert.ok(result.ok())
    await ready('menu')
    assert.equal(await page.evaluate(()=>!!window.lab),false,'Production page must not expose test controls')
    await page.evaluate(()=>document.fonts.ready)
    console.log(engine,browser.version(),'menu ready')
    await sweep('menu',['new','help','settings'])
    if(engine==='chromium') await zoomed()
    await dialog('help')
    await dialog('records')
    await tap('new')
    await ready('studio')
    for(let i=0;i<5;i++){
      await tap('hero',i)
      await page.waitForTimeout(300)
      const s=await ready('studio')
      assert.equal(s.hero,i)
      assert.ok(s.three,'3D studio must be available')
      assert.equal(await page.locator('.identity h2').innerText(),names[i])
      await snap('portrait-'+i)
    }
    await tap('body')
    await page.waitForTimeout(500)
    await snap('full-body')
    await tap('body')
    await sweep('studio',['hero','days','difficulty','start'])
    const plays=await page.evaluate(()=>window.playbacks)
    console.log(engine,'audio source starts',plays)
    assert.ok(plays.voice>0 && plays.other>0,'music/effects and sliced voice started in a running audio context')
    await tap('hero',0)
    await tap('days',10)
    await tap('difficulty',1)
    await tap('mode',1)
    await tap('start')
    const first=await ready('play')
    assert.equal(first.hero,0)
    assert.equal(first.day,1)
    assert.equal(first.days,10)
    assert.equal(first.phase,'plan')
    assert.ok(first.three,'3D board must be available')
    await sweep('board',['cards','finance','log','map','settings','move'])
    await tap('map')
    await action('exitMap').waitFor({state:'visible'})
    assert.ok((await state()).wide)
    await page.waitForTimeout(550)
    await snap('map')
    await tap('atlas')
    assert.equal(await page.locator('.sheet button[data-a="tile"]').count(),36)
    await tap('tile',2)
    assert.equal((await state()).modal,'place')
    await tap('close')
    await tap('exitMap')
    assert.ok(!(await state()).wide)
    await dialog('log')
    await finances(first.cash)
    await tap('settings')
    await tap('speed',2)
    await tap('close')
    await tap('move',0) // the first route always lands at one of three shop sites
    assert.equal((await ready('play')).choice,'buy')
    await snap('buy')
    await fit('buy',['choose'])
    await resume()
    await tap('choose',0)
    const day2=await ready('play')
    assert.equal(day2.day,2)
    await business()
    let auction=false, moves=1
    for (let i=0; i<50; i++){
      const game=await ready()
      if(game.modal==='bidResult'){
        assert.equal(await page.locator('.sheet .item').count(),5)
        await tap('close')
      }
      if(game.screen==='end') break
      assert.equal(game.screen,'play')
      if(game.phase==='choice'){
        if(!auction && game.choice==='auction'){
          auction=true
          await snap('auction')
          await resume()
        }
        const option=page.locator('[data-a="choose"]:not(:disabled):visible').first()
        steps.push('choose-'+game.choice)
        await option.tap()
      }else{
        assert.equal(game.phase,'plan')
        await tap('move',moves%3)
        moves++
      }
    }
    const last=await ready()
    assert.ok(auction,'auction seen')
    assert.equal(moves,10)
    assert.equal(last.screen,'end')
    assert.equal(last.day,10)
    assert.equal(last.phase,'end')
    await snap('end')
    const final=await save()
    assert.equal(final.history.length,10)
    assert.equal(final.log.filter(e=>e.type==='end').length,1)
    await tap('home')
    await tap('records')
    assert.equal(await page.locator('.sheet .item').count(),1)
    await tap('close')
    console.log(engine,'short game finished',JSON.stringify(last))
    assert.deepEqual(errors,[])
    assert.deepEqual(layoutIssues,[])
    console.log(engine,'PASS',steps.length,'touch actions')
  }
  async function fallback(){
    const p=await browser.newPage({
      isMobile:true,hasTouch:true,screen:{width:320,height:568},
      viewport:{width:320,height:500},locale:'zh-CN'
    })
    p.on('pageerror',e=>errors.push(e.message))
    await p.addInitScript(()=>{
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        return type.startsWith('webgl')?null:get.call(this,type,...args)
      }
      Storage.prototype.setItem=function(){throw Error('Unavailable')}
    })
    await p.route('**/*',r=>{
      const url=r.request().url().split('?')[0]
      if (!url.startsWith(base)||url.endsWith('.mp3')) return r.abort()
      const file=path.resolve(root,decodeURIComponent(url.slice(base.length))||'index.html')
      return file.startsWith(root)&&fs.existsSync(file)?r.fulfill({path:file}):r.abort()
    })
    await p.goto(base+'?classic=1')
    const touch=(k,i)=>p.locator(selector(k,i)).first().tap()
    const status=()=>p.evaluate(()=>window.dealStatus())
    await touch('new')
    await touch('hero',2)
    await touch('days',10)
    await touch('mode',1)
    await touch('start')
    assert.equal((await status()).three,false)
    assert.ok(await p.locator('#caption').innerText())
    assert.match(await p.locator('#toast').innerText(),/存档/)
    await touch('move',0)
    await touch('choose',0)
    await p.waitForFunction(()=>!window.dealStatus().busy)
    await touch('map')
    await touch('exitMap')
    assert.equal((await status()).day,2)
    assert.deepEqual(errors,[])
    console.log(engine,'fallback PASS: WebGL unavailable, media blocked, storage disabled')
  }
  try{
    await play()
    if(engine==='webkit') await fallback()
  }catch(e){
    console.error(engine,'failure after',steps.slice(-8),await state().catch(()=>null),errors)
    await snap('failure').catch(()=>{})
    throw e
  }finally{await browser.close()}
}
