// Smoke-test production links on a touch-enabled browser, optionally against the Pages URL.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import chrome from '@sparticuz/chromium'
const root=fileURLToPath(new URL('../',import.meta.url))
const base=process.env.PAGES_URL||'https://local.test/guangzhou-hoops/'
const shots=process.env.SHOTS, issues=[]
if(shots)fs.mkdirSync(shots,{recursive:true})
const engine=process.env.ENGINE||'webkit'
const browser=engine==='webkit'?await webkit.launch({executablePath:process.env.WEBKIT_EXECUTABLE||webkit.executablePath()}):
  await chromium.launch({executablePath:await chrome.executablePath(),args:chrome.args})
try{
  const p=await browser.newPage({viewport:{width:393,height:708},screen:{width:393,height:852},deviceScaleFactor:1,locale:'zh-CN',isMobile:true,hasTouch:true})
  p.setDefaultTimeout(50000)
  if(!process.env.PAGES_URL)await p.route('**/*',r=>{
    const url=r.request().url().split('?')[0]
    if(!url.startsWith(base))return r.abort()
    const f=path.resolve(root,url.slice(base.length)||'index.html')
    if(!f.startsWith(root)||!fs.existsSync(f))return r.abort()
    return r.fulfill({path:f})
  })
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
  const state=screen=>p.waitForFunction(s=>window.hoopsStatus?.().screen===s,screen)
  const status=()=>p.evaluate(()=>window.hoopsStatus())
  const open=async(q,screen)=>{
    const res=await p.goto(base+'?'+q)
    assert.ok(res.ok())
    await state(screen)
    await p.evaluate(()=>document.fonts.ready)
    assert.ok(await p.evaluate(()=>!window.hoopsTest))
    assert.equal(await p.evaluate(()=>visualViewport.scale),1)
  }
  const snap=async name=>{if(shots)await p.screenshot({type:'jpeg',quality:93,path:path.join(shots,engine+'-'+name+'.jpg')})}
  const tap=async sel=>p.locator(sel).tap()
  const fit=async()=>{
    const errs=await p.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect()
      const lower=rect('#squad').top
      const vs=rect('.dossier').bottom
      const buttons=[...document.querySelectorAll('.rosterActions button')]
      return {overlap:Math.round(vs-lower),covered:buttons.some(b=>{
        const r=b.getBoundingClientRect()
        return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('button')!==b
      })}
    })
    console.log('Studio controls',p.viewportSize(),errs)
    assert.ok(!errs.covered&&errs.overlap<2)
  }
  await open('player=0','studio')
  await p.waitForTimeout(750)
  await snap('qixing')
  for(let i=0;i<5;i++){
    if(i)await tap('[data-player="'+i+'"]')
    assert.equal((await status()).hero,i)
    await p.waitForTimeout(220)
    assert.ok((await status()).triangles>15000)
    assert.ok((await p.locator('.dossier h2').innerText()).includes(['七星瓢虫','南沙仔','两罐','灵魂','鸡霸'][i]))
    await snap('hero'+i)
  }
  await tap('[data-player="1"]');await tap('#add')
  await snap('swap')
  await tap('[data-swap="1"]')
  assert.equal(await p.locator('#squad .onCourt').count(),3)
  assert.equal(await p.locator('[data-player="1"] .onCourt').count(),1)
  assert.equal(await p.locator('[data-player="2"] .onCourt').count(),0)
  await open('duel=0-3','studio')
  assert.equal((await status()).hero,3)
  assert.match(await p.locator('.vs').innerText(),/七星瓢虫\s*VS\s*灵魂/)
  for(const [width,height] of [[393,708],[320,520],[390,642],[667,294],[844,325],[852,393]]){
    await p.setViewportSize({width,height})
    await p.waitForTimeout(300)
    await fit()
  }
  await p.evaluate(()=>{
    document.documentElement.style.setProperty('--f','21px')
    document.documentElement.style.setProperty('--a','59px')
    document.documentElement.style.setProperty('--b','59px')
  })
  await fit()
  await snap('landscape-safe-area')
  await tap('#ready');await state('game')
  assert.equal((await status()).players,2)
  assert.equal(await p.locator('#awayName').textContent(),'灵魂')
  await snap('duel-live')
  await tap('#pause');await tap('#quit')
  await open('mode=5v5&court=3','home')
  assert.equal((await status()).court,3)
  await tap('#start');await state('game')
  assert.equal((await status()).players,10)
  await snap('arena-live')
  assert.deepEqual(issues,[])
  console.log(engine,'production links, roster, portrait cache, studio fit and two modes OK')
}finally{await browser.close()}
