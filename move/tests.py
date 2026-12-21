"""Run with python tests.py [path to app]. Requires Playwright + Chromium or WebKit, use BROWSER and BROWSER_PATH for overrides."""
import os,sys,json
from playwright.sync_api import sync_playwright
from pathlib import Path
DIR=Path(sys.argv[1] if len(sys.argv)>1 else __file__).resolve()
if DIR.is_file():DIR=DIR.parent
if not (DIR/'index.html').exists() and (DIR.parent/'index.html').exists():DIR=DIR.parent
URL='https://example.org/move/'
def run(p):
 engine=os.getenv('BROWSER','chromium')
 path=os.getenv('BROWSER_PATH')
 kwargs={'executable_path':path} if path else {}
 if engine=='chromium' and path:kwargs['args']=['--disable-gpu','--single-process']
 b=getattr(p,engine).launch(**kwargs)
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 a.set_default_timeout(12000)
 err=[]
 a.on('pageerror',lambda e:err.append(str(e)))
 a.on('console',lambda e:err.append(e.text) if e.type=='error' else None)
 a.on('dialog',lambda d:d.accept())
 def intercept(r):
  if not r.request.url.startswith(URL):r.abort();return
  f=DIR/(r.request.url.split('?')[0][len(URL):] or 'index.html')
  if f.is_file():r.fulfill(path=f)
  else:r.fulfill(status=404,body='missing')
 a.route('**/*',intercept)
 a.add_init_script("""window.testMs=0;performance.now=()=>window.testMs;""")
 def step(ms):a.evaluate('ms=>{window.testMs+=ms;tick()}',ms)
 def tap(q):a.locator(q).first.tap()
 def val(q):return a.locator(q).first.inner_text()
 def fit(tag):
  for w,h in [(320,568),(390,844),(844,390),(1440,900)]:
   a.set_viewport_size({'width':w,'height':h})
   sw=a.evaluate('document.documentElement.scrollWidth')
   if sw>w:err.append(f'{tag} overflow {w} {sw}')
   if os.getenv("SNAP"):a.screenshot(path=f'/tmp/qa-{tag}-{w}.png',full_page=True)
  a.set_viewport_size({'width':390,'height':844})
 a.goto(URL)
 fit('home')
 tap('#match');assert '50' in val('#target');tap('#close')
 tap('#sets button:nth-child(2)');tap('#dur button');tap('#list [data-change]');tap('#panel button')
 tap('#start');step(5000);step(60000);step(12300)
 assert val('#clock')=='00:48',val('#clock')
 fit('run')
 assert not a.locator('header').is_visible()
 tap('#pause');step(5000);assert val('#clock')=='00:48'
 a.keyboard.press('Space');step(1000);assert val('#clock')=='00:47'
 old=val('#exercise');tap('#swap');tap('#panel button');assert old!=val('#exercise')
 a.reload();tap('#resume');assert '已暂停' in val('#status') and val('#clock')=='00:47'
 tap('#pause');step(1000);tap('#exit');tap('#finish')
 print(val('#end'))
 tap('#see');fit('history')
 rows=a.evaluate('JSON.parse(localStorage.getItem("moveV1.logs")).records')
 assert len(rows)==1 and rows[0]['seconds']==74 and rows[0]['cardio']==14 and not rows[0]['done'],rows
 tap('#log');tap('#start')
 a.evaluate('()=>{for(let i=0;i<80&&running;i++){window.testMs+=300000;tick()}}')
 assert '训练完成' in val('#end')
 rows=a.evaluate('JSON.parse(localStorage.getItem("moveV1.logs")).records')
 assert len(rows)==2 and rows[0]['done'] and rows[0]['seconds']==780,rows
 print(rows)
 b.close();assert not err,err
 print('PASS')
with sync_playwright() as p:run(p)
