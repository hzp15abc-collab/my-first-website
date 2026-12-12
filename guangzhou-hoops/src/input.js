// Pointer ownership is tracked independently for the stick and the three keys.
export function setupInput({game,active,point,dir,pause,hint}){
  const $=s=>document.getElementById(s)
  const map=new Map(),arrows=new Set(),stick=$('stick'),knob=stick.firstElementChild
  let home=null,sx=0,sy=0
  const move=()=>{
    const x=sx+Number(arrows.has('KeyD')||arrows.has('ArrowRight'))-Number(arrows.has('KeyA')||arrows.has('ArrowLeft'))
    const z=sy+Number(arrows.has('KeyS')||arrows.has('ArrowDown'))-Number(arrows.has('KeyW')||arrows.has('ArrowUp'))
    const d=Math.max(1,Math.hypot(x,z))
    return dir(x/d,z/d)
  }
  function press(el,id,at){
    if(!active()||el.hidden||map.has(el.id))return
    const g=game(),key=el.id, offense=!g.offense
    const evt={id,at,key,token:g.possession,dir:{},time:g.time,armed:false}
    map.set(key,evt);el.classList.add('down')
    if(key==='shoot'){
      if(g.flight?.kind==='loose'||!offense)g.action('block')
      else evt.armed=g.action('shootStart')
    }else if(key==='pass'){
      if(g.n===1){if(offense)g.action('fake');else g.action('block')}
      else if(offense)evt.armed=true
      else g.action('switch')
    }else g.action(offense?'drive':'steal',move())
  }
  function end(el,id,cancel){
    const e=map.get(el.id)
    if(!e||e.id!==id)return
    el.classList.remove('down');map.delete(el.id)
    if(!e.armed)return
    const g=game()
    if(!g||!active()||g.possession!==e.token)return
    if(e.key==='shoot')g.action(cancel?'cancel':'shootEnd')
    else if(!cancel&&!e.cancelled)g.action('pass',e.dir)
  }
  function resetStick(){
    home=null;sx=sy=0
    knob.style.transform='';stick.style.transform=''
  }
  function clear(){
    resetStick();arrows.clear()
    for(const key of map.keys())$(key).classList.remove('down')
    map.clear();game()?.action('cancel')
  }
  const zone=$('stickzone')
  function steer(e){
    if(home?.id!==e.pointerId)return
    const p=point(e.clientX,e.clientY)
    const x=p.x-home.x,y=p.y-home.y,r=Math.hypot(x,y)
    const scale=.39*stick.offsetWidth
    const factor=r>0?Math.min(1,r/scale)/r:0
    sx=x*factor;sy=y*factor
    if(r<.06*scale)sx=sy=0
    knob.style.transform='translate('+(sx*scale)+'px,'+(sy*scale)+'px)'
  }
  zone.onpointerdown=e=>{
    if(!active()||home||game().three)return
    e.preventDefault()
    zone.setPointerCapture(e.pointerId)
    const r=stick.getBoundingClientRect(),p=point(e.clientX,e.clientY)
    const center=point(r.x+r.width/2,r.y+r.height/2)
    const close=Math.hypot(p.x-center.x,p.y-center.y)<stick.offsetWidth*.59
    home={...(close?center:p),id:e.pointerId}
    if(!close)stick.style.transform='translate('+(p.x-center.x)+'px,'+(p.y-center.y)+'px)'
    steer(e)
  }
  zone.onpointermove=steer
  zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=e=>{if(e.pointerId===home?.id)resetStick()}
  for(const k of ['shoot','pass','drive']){
    const el=$(k)
    el.onpointerdown=e=>{
      if(!active()||e.button>0)return
      e.preventDefault();el.setPointerCapture(e.pointerId);press(el,e.pointerId,point(e.clientX,e.clientY))
    }
    el.onpointermove=e=>{
      const a=map.get(k)
      if(!a||!a.armed||k!=='pass'||a.id!==e.pointerId)return
      const p=point(e.clientX,e.clientY),x=p.x-a.at.x,y=p.y-a.at.y
      if(Math.hypot(x,y)>el.offsetWidth*.25){
        a.dir=dir(x,y);a.aimed=true;a.cancelled=false
      }else if(a.aimed)a.cancelled=true
    }
    el.onpointerup=e=>end(el,e.pointerId,false)
    el.onlostpointercapture=el.onpointercancel=e=>end(el,e.pointerId,true)
    el.oncontextmenu=e=>e.preventDefault()
  }
  const keys={KeyJ:'shoot',Space:'shoot',KeyK:'pass',KeyL:'drive',ShiftLeft:'drive'}
  const motion=['KeyA','KeyW','KeyS','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight']
  document.addEventListener('keydown',e=>{
    if(!active())return
    if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();pause();return}
    if(motion.includes(e.code)){e.preventDefault();arrows.add(e.code)}
    if(keys[e.code]){e.preventDefault();if(!e.repeat)press($(keys[e.code]),e.code,{x:0,y:0})}
  })
  document.addEventListener('keyup',e=>{
    arrows.delete(e.code)
    if(keys[e.code])end($(keys[e.code]),e.code,false)
  })
  function target(){
    const p=map.get('pass'),g=game()
    return p?.armed&&p.token===g.possession&&!p.cancelled?g.passTarget(p.dir):-1
  }
  function tick(){
    const p=map.get('pass'),g=game()
    if(p?.armed&&!p.aimed&&p.token===g.possession&&g.time-p.time>.41){
      p.armed=false
      if(g.action('screen',move()))hint('叫掩护')
    }
  }
  return {move,clear,tick,target}
}
