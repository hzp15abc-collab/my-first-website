import * as T from 'three'
import {weather,signs,reaction} from './theatre.js'
import {createCity} from './city.js'
import {createActor} from './cast.js'
import {people,tiles,areas} from './data.js'
import {cost,rent} from './econ.js'
const {sin,cos,PI,abs,min,max,round}=Math, clamp=(x,l,h)=>max(l,min(h,x))
const dir=i=>-Math.floor(((i+4)%36)/9)*PI/2
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const V=T.Vector3
const tex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return {map,ctx:c.getContext('2d')}}
function light(s,studio=false){
 const sun=new T.DirectionalLight(studio?0xfff2e4:0xfff3db,studio?1.65:2.15)
 sun.position.set(-10,studio?11:17,studio?12:7)
 const rim=new T.DirectionalLight(0xb9efff,studio?2:.75)
 rim.position.set(5,8,-12)
 s.add(new T.HemisphereLight( studio?0xfff6f0:0xfffbef,studio?0xe3e5ed:0xdbb9ac,studio?1.88:1.54),sun,rim)
}
function table(scene){
 const {ctx:c,map}=tex(1536,1536);map.anisotropy=2
 const pos=[],uv=[],idx=[]
 for(const t of tiles){
   const {x,z,id}=t,l=1.207
   pos.push(x-l,.25,z-l,x-l,.25,z+l,x+l,.25,z+l,x+l,.25,z-l)
   const i=id*4;idx.push(i,i+1,i+2,i,i+2,i+3)
   uv.push(0,0,0,0,0,0,0,0)
 }
 const geo=new T.BufferGeometry(),UV=new T.Float32BufferAttribute(uv,2)
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',UV);geo.setIndex(idx)
 const top=new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.48}))
 const base=new T.InstancedMesh(new T.BoxGeometry(2.38,.19,2.38),new T.MeshStandardMaterial({color:0xffd690}),36)
 tiles.forEach(t=>base.setMatrixAt(t.id,new T.Matrix4().makeTranslation(t.x,.148,t.z)))
 scene.add(base,top)
 let facing=99
 const turn=ang=>{
  const r=round(ang/(PI/2))
  if(facing===r)return
  facing=r
  for(let i=0;i<36;i++){
   let x=i%6,y=Math.floor(i/6)
   for(let j=0;j<4;j++){
     const k=(j-r%4+4)%4
     UV.setXY(i*4+j,(x+(k<2?.007:.993))/6,1-(y+(k===1||k===2?.993:.007))/6)
   }
  }
  UV.needsUpdate=true
 }
 function paint(g){
  c.clearRect(0,0,1536,1536)
  c.textAlign='center';c.textBaseline='middle'
  const rect=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
  tiles.forEach(t=>{
   const i=t.id,a=areas[t.area],l=g.lots[i],o=people[l.owner],col=o?.color||a.color
   const special=!t.price
   c.save();c.translate((i%6)*256,Math.floor(i/6)*256)
   rect(0,0,256,256,16,special?'#184f53':col)
   rect(6,6,244,244,12,special?'#e2fbeb':'#fff7da')
   rect(7,7,242,67,11,col)
   c.fillStyle='white';c.font='900 39px sans-serif'
   c.fillText(o?o.nick+' '+'★'.repeat(l.level):a.name,128,43,229)
   c.fillStyle='#1b3233';c.font='900 58px sans-serif';c.fillText(t.name,128,132,232)
   const note=special?({start:'起 点',card:'抽 牌',luck:'机 会',metro:'转 乘',market:'股 市',bank:'周 转'}[t.type]):(o?'租 '+rent(g,i):'售 '+cost(g,i))+' 万'
   c.font='bold 42px sans-serif';c.fillStyle=special?'#056356':o?'#a83826':'#785134';c.fillText(note,128,209,224)
   c.restore()
  })
  map.needsUpdate=true
 }
 return {paint,turn,top}
}
function actorBase(s,i){
 const disk=new T.Mesh(new T.CylinderGeometry(.54,.59,.145,28),new T.MeshStandardMaterial({color:people[i].color}))
 const ring=new T.Mesh(new T.RingGeometry(.44,.515,32),new T.MeshBasicMaterial({color:0xfff2b0}))
 ring.rotation.x=-PI/2;ring.position.y=.074;disk.add(ring)
 s.add(disk);return disk
}
const around=[[0,0],[-.69,-.56],[.69,-.56],[-.69,.56],[.69,.56]]
function position(g,id){
 const p=g.players[id],t=tiles[p.pos],ids=g.players.filter(q=>q.pos===p.pos).map(q=>q.id).sort((a,b)=>a===g.hero?-1:b===g.hero?1:a-b)
 const [x,z]=around[ids.indexOf(id)]
 return new V(t.x+x,.4,t.z+z)
}
export class World{
 constructor(stage,prefs,inspect,sound,onFail){
   this.stage=stage;this.canvas=stage.querySelector('canvas');this.marks=stage.querySelector('#marks')
   this.prefs=prefs;this.inspect=inspect;this.sound=sound;this.fail=onFail
   this.type='';this.yaw=this.angle=this.studioAngle=0;this.zoom=1;this.pivot=new V();this.goal=new V()
   this.elapsed=0;this.last=0;this.quality=1.55;this.slow=0;this.poseEnds=[]
   try{
     this.r=new T.WebGLRenderer({canvas:this.canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
     this.r.setClearColor(0,0)
     this.camera=new T.PerspectiveCamera(36,1,.04,205)
     this.three=true
   }catch{this.three=false}
   this.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.three=false;this.done();this.fail()})
   this.canvas.addEventListener('webglcontextrestored',()=>{this.three=true;this.sizeKey='';this.fail()})
   this.input()
   this.frame=this.frame.bind(this);requestAnimationFrame(this.frame)
 }
 input(){
  const pts=new Map(),el=this.canvas
  const dist=()=>{let [a,b]=[...pts.values()];return b?Math.hypot(a.x-b.x,a.y-b.y):0}
  let down
  const up=e=>{
    if(!pts.has(e.pointerId))return
    pts.delete(e.pointerId)
    if(this.three&&this.table&&down&&pts.size===0&&e.type==='pointerup'&&this.type==='play'&&!this.anim){
       const r=el.getBoundingClientRect(),ray=new T.Raycaster()
       ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},this.camera)
       const hit=ray.intersectObject(this.table.top,false)[0]
       if(hit)this.inspect(Math.floor(hit.faceIndex/2))
    }
    down=null
  }
  el.onpointerdown=e=>{
    if(this.anim)return
    el.setPointerCapture(e.pointerId)
    const p={x:e.clientX,y:e.clientY}
    pts.set(e.pointerId,p);down=pts.size===1?p:null
  }
  el.onpointermove=e=>{
    const a=pts.get(e.pointerId);if(!a||this.anim)return
    const x=e.clientX,y=e.clientY,dx=x-a.x,dy=y-a.y
    if(down&&Math.hypot(down.x-x,down.y-y)>6)down=null
    let d=dist();pts.set(e.pointerId,{x,y})
    if(this.type==='studio')this.studioAngle+=dx*.014
    else if(d>10)this.setZoom(this.zoom*dist()/d)
    else if(this.wide){
      const k=this.distance*.7/(this.stage.clientHeight||1)
      this.goal.x=clamp(this.goal.x-(dx*cos(this.angle)+dy*sin(this.angle))*k,-15,15)
      this.goal.z=clamp(this.goal.z-(-dx*sin(this.angle)+dy*cos(this.angle))*k,-15,15)
    }else{
      this.yaw-=dx*.009
      if(abs(dy)>abs(dx))this.setZoom(this.zoom*Math.exp(-dy*.005))
    }
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=up
  el.onwheel=e=>{e.preventDefault();this.setZoom(this.zoom*Math.exp(-e.deltaY*.001))}
 }
 setZoom(q){this.zoom=clamp(q,this.wide?.78:.65,this.wide?5:2.15)}
 hide(){this.type='';this.stage.hidden=true;this.marks.innerHTML=''}
 portrait(id,body){
   this.type='studio';this.body=body;this.marks.innerHTML=''
   if(!this.three)return
   this.needActor(id)
 }
 needActor(id){
   if(!this.studio){this.studio=new T.Scene();light(this.studio,true)}
   if(this.modelId!==id){
     this.studioAngle=0;this.model?.dispose();if(this.reply){this.reply.coin.removeFromParent();this.reply.coin.traverse(o=>{o.material?.dispose();o.geometry?.dispose()})};this.modelId=id
     this.model=createActor(id,true);this.studio.add(this.model.root);this.reply=reaction(this.r,this.studio,this.model)
   }
 }
 setup(){
   this.city=new T.Scene();light(this.city)
   this.city.background=new T.Color('#7accc4')
   this.city.fog=new T.FogExp2(0xc0f5e5,.008)
   this.citySet=createCity();this.city.add(this.citySet.root)
   this.table=table(this.city);this.weather=weather(this.city);this.signs=signs(this.city)
   this.actors=people.map((p,i)=>{const a=createActor(i,false);a.base=actorBase(this.city,i);this.city.add(a.root);return a})
 }
 focus(i,wide=false,snap=false){
   this.wide=wide;this.zoom=1
   const t=tiles[i]
   this.yaw=wide?-.08:dir(i)-.33
   this.goal.set(wide?0:t.x*.88,.25,wide?0:t.z*.88)
   if(snap){this.pivot.copy(this.goal);this.angle=this.yaw;this.distance=0}
 }
 board(g,wide=false,animate=false){
   const fresh=this.type!=='play'||this.g!==g
   this.type='play';this.g=g
   if(!this.three)return
   if(!this.city)this.setup()
   if(!animate){
     this.actors.forEach((a,i)=>a.root.position.copy(position(g,i)))
     this.table.paint(g);this.signs(g)
   }
   if(fresh||wide!==this.wide)this.focus(g.players[g.hero].pos,wide,true)
   this.labels()
 }
 labels(){
   const g=this.g;this.marks.innerHTML=''
   this.tags=[]
   const tag=(name,txt,col,id,to)=>{
    const b=document.createElement('div');b.className='marker '+name;b.textContent=txt;b.style.setProperty('--pc',col)
    b.hidden=true;this.marks.append(b);this.tags.push({b,id,to})
   }
   for(const p of g.players){
     const a=people[p.id]
     if(p.id===g.hero||!g.players.some(q=>q.pos===p.pos&&q.id!==p.id&&(q.id===g.hero||q.id<p.id)))
       tag(p.id===g.hero?'self':'',p.id===g.hero?'我 · '+a.nick:a.nick,a.color,p.id)
   }
   if(g.phase==='plan'&&!this.anim)g.moves.forEach((m,j)=>tag('destination','ABC'[j],'#f9cf49',-1,m.to))
 }
 pose(id,mode,duration=2){this.poseEnds[id]={mode,end:performance.now()+duration*1000}}
 travel(events,finish){
   const g=this.g
   const routes=this.actors?.map((a,i)=>{
     const path=[a.root.position.clone()]
     for(const e of events.filter(x=>x.type==='move'&&x.id===i)){
       if(e.jump)path.push(new V(tiles[e.to].x,.4,tiles[e.to].z))
       else for(let j=1;j<=abs(e.steps);j++){
         const t=tiles[(e.from+j*Math.sign(e.steps)+36)%36]
         path.push(new V(t.x,.4,t.z))
       }
     }
     const end=position(g,i)
     if(path.length===1)path.push(end)
     else path[path.length-1]=end
     return path
   })
   if(!this.three||!routes)return finish()
   const main=events.some(e=>e.id===g.hero&&e.type==='move')
   const duration=this.prefs.fast?120:main?min(1650,440+routes[g.hero].length*137):850
   this.anim={start:performance.now(),routes,main,finish,duration,step:0}
   this.labels()
   this.timeout=setTimeout(()=>this.done(),duration+300)
 }
 done(){
   const a=this.anim;if(!a)return
   clearTimeout(this.timeout);this.anim=null
   this.actors.forEach((actor,i)=>actor.root.position.copy(position(this.g,i)))
   if(a.main)this.focus(this.g.players[this.g.hero].pos,false,this.prefs.fast)
   this.table.paint(this.g);this.signs(this.g);this.labels();a.finish()
 }
 frame(now){
   requestAnimationFrame(this.frame)
   if(!this.type||!this.three||document.hidden||this.paused)return
   if(now-this.last<(this.prefs.eco?39:!this.anim&&this.type==='play'?30:14))return
   const w=this.stage.clientWidth,h=this.stage.clientHeight
   if(!w||!h)return
   const dt=min(.1,(now-this.last)*.001);this.last=now
   this.elapsed+=dt
   const t=this.elapsed,cam=this.camera
   if(this.type==='play'&&dt>.075)this.slow++
   if(this.slow>=14){this.slow=0;this.quality=max(.8,this.quality-.18)}
   const ratio=min(devicePixelRatio,this.prefs.eco?1:this.type==='studio'?2:this.quality,Math.sqrt(1500000/(w*h)))
   const key=[w,h,ratio].join()
   if(this.sizeKey!==key){this.sizeKey=key;this.r.setSize(round(w*ratio),round(h*ratio),false)}
   const aspect=cam.aspect=w/h
   const pose=i=>this.poseEnds[i]?.end>now?this.poseEnds[i].mode:'idle'
   if(this.type==='studio'){
      const a=this.model
      a.root.rotation.y=this.studioAngle+sin(t*.82)*.1
      a.pose(t,pose(this.modelId))
      const y=this.body?a.height*.51:a.height-.24
      cam.fov=26;cam.updateProjectionMatrix()
      const radius=(this.body?max(a.height*1.13,.79/aspect):max(.565,.45/aspect))*.5/Math.tan(cam.fov*PI/360)
      cam.position.set(0,y+(this.body?.09:.043),radius);cam.lookAt(0,y,0)
      this.r.render(this.studio,cam)
      return
   }
   const g=this.g,hero=g.hero;let a=this.anim,f=a?clamp((now-a.start)/a.duration,0,1):0
   if(a&&f===1){this.done();a=null;if(this.type!=='play')return}
   for(const [i,actor] of this.actors.entries()){
     const p=actor.root.position,route=a?.routes[i]
     const crowded=g.players.some(q=>q.id!==i&&q.pos===g.players[i].pos)
     const size=this.wide?1.5:crowded&&i!==hero?.78:i===hero?1.34:1.13
     actor.root.scale.setScalar(size)
     let walking=false
     if(route){
       const u=(.5-.5*cos(f*PI))*(route.length-1),j=min(Math.floor(u),route.length-2),v=u-j
       const from=route[j],to=route[j+1]
       walking=from.distanceToSquared(to)>.15
       p.lerpVectors(from,to,v)
       if(walking){
         p.y+=sin(v*PI)*(from.distanceToSquared(to)>12?2.1:.095)
         actor.root.rotation.y=Math.atan2(to.x-from.x,to.z-from.z)
         if(hero===i&&a.step!==j){a.step=j;if(!this.prefs.fast)this.sound('step')}
       }
     }
     if(!walking)actor.root.rotation.y+=delta(actor.root.rotation.y,this.angle+(i%2?.22:-.16))*min(dt*9,1)
     actor.pose(t*(walking?1.75:1)+i*.29,walking?'walk':pose(i))
     actor.base.position.set(p.x,.326,p.z);actor.base.scale.set(size,1,size)
   }
   if(a?.main){
     const p=this.actors[hero].root.position;this.goal.set(p.x*.9,.25,p.z*.9)
     this.yaw=Math.atan2(this.goal.x,this.goal.z)-.32
   }
   this.pivot.lerp(this.goal,1-Math.exp(-dt*12))
   this.angle+=delta(this.angle,this.yaw)*(1-Math.exp(-dt*8))
   const pitch=this.wide?1.39:.84+.18*max(0,-cos(this.angle)), radius=(this.wide?max(51,48/aspect):max(12.6,14.9/aspect))/this.zoom
   this.distance=this.distance?this.distance+(radius-this.distance)*(1-Math.exp(-dt*11)):radius
   const d=this.distance
   cam.fov=39;cam.updateProjectionMatrix()
   cam.position.set(d*cos(pitch)*sin(this.angle),d*sin(pitch),d*cos(pitch)*cos(this.angle)).add(this.pivot)
   cam.lookAt(this.pivot)
   this.table.turn(this.angle)
   this.citySet.update(t);this.weather(t,g.news.weather,this.wide,this.prefs.eco)
   this.r.render(this.city,cam)
   if(!this.paused&&!a&&!this.wide&&this.talkEnd>now&&this.speaker===hero&&!this.prefs.eco&&h>185){
     this.needActor(hero)
     const k=clamp(min((this.talkEnd-now)*.007,(now-this.talkStart)*.007),0,1)
     this.reply.paint(t,round(min(148,w*.29,h*.33)*ratio*k))
   }
   for(const {b,id,to} of this.tags){
     const p=id<0?new V(tiles[to].x,.52,tiles[to].z):this.actors[id].root.position.clone()
     if(id>=0)p.y+=this.actors[id].height*this.actors[id].root.scale.y+.08
     p.project(cam)
     const show=p.z<1&&abs(p.x)<.98&&abs(p.y)<1
     b.hidden=!show
     if(show)b.style.transform=`translate(${(1+p.x)*w/2}px,${(1-p.y)*h/2}px) translate(-50%,-100%)`
   }
 }
}
