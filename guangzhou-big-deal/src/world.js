import * as T from 'three'
import {weather,reaction} from './theatre.js'
import {createPieces} from './cityPieces.js'
import {createCity} from './city.js'
import {createActor} from './cast.js'
import {people,tiles,areas,bigCity} from './data.js'
import {cost,rent,diceRoute} from './econ.js'
const {sin,cos,PI,abs,min,max,round}=Math, clamp=(x,l,h)=>max(l,min(h,x))
// Ease the view over several tiles at corners rather than switching sides.
const dir=i=>{
 if(bigCity)return tiles[i].yaw
 const a=(i-5)/9+.5,n=Math.floor(a),k=clamp((a-n-.29)/.42,0,1)
 return -(n+k*k*(3-2*k))*PI/2-.275
}
const delta=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const V=T.Vector3
const tex=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return {map,ctx:c.getContext('2d')}}
function light(s,studio=false){
 const sun=new T.DirectionalLight(studio?0xfff2e4:0xfff3db,studio?1.65:2.15)
 sun.position.set(-10,studio?11:17,studio?12:7)
 const rim=new T.DirectionalLight(0xb9efff,studio?2:.75)
 rim.position.set(5,8,-12)
 s.add(new T.HemisphereLight( studio?0xfff6f0:0xfffbef,studio?0xe3e5ed:0xdbb9ac,studio?1.88:1.54),sun,rim)
 if(!studio){
   sun.castShadow=true
   Object.assign(sun.shadow.camera,{left:-23,right:23,bottom:-22,top:22,near:.5,far:59})
   sun.position.multiplyScalar(bigCity?2.3:1.34)
   if(bigCity){Object.assign(sun.shadow.camera,{left:-50,right:50,top:48,bottom:-48,far:118});sun.shadow.camera.updateProjectionMatrix()}
   sun.shadow.camera.updateProjectionMatrix()
   sun.shadow.mapSize.set(1024,1024)
   sun.shadow.normalBias=.042;sun.shadow.bias=-.0002;sun.shadow.intensity=.69
   sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
   return sun
 }
}
function table(scene){
 const cells=bigCity?10:6,unit=bigCity?192:256
 const {ctx:c,map}=tex(cells*unit,cells*unit);map.anisotropy=2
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
 const base=new T.InstancedMesh(new T.BoxGeometry(2.38,.19,2.38),new T.MeshStandardMaterial({color:0xffd690}),tiles.length)
 tiles.forEach(t=>base.setMatrixAt(t.id,new T.Matrix4().makeTranslation(t.x,.148,t.z)))
 scene.add(base,top)
 let facing=99
 const turn=ang=>{
  const r=round(ang/(PI/2))
  if(facing===r)return
  facing=r
  for(let i=0;i<tiles.length;i++){
   let x=i%cells,y=Math.floor(i/cells)
   for(let j=0;j<4;j++){
     const k=(j-r%4+4)%4
     UV.setXY(i*4+j,(x+(k<2?.007:.993))/cells,1-(y+(k===1||k===2?.993:.007))/cells)
   }
  }
  UV.needsUpdate=true
 }
 const last=[]
 function paint(g){
  let dirty=false
  c.textAlign='center';c.textBaseline='middle'
  const rect=(x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fill()}
  tiles.forEach(t=>{
   const i=t.id,a=areas[t.area],l=g.lots[i],o=people[l.owner],col=o?.color||a.color
   const special=!t.price, value=special?0:o?rent(g,i):cost(g,i),token=[l.owner,l.level,value].join()
   if(last[i]===token)return
   last[i]=token;dirty=true
   c.save();c.translate((i%cells)*unit,Math.floor(i/cells)*unit);c.scale(unit/256,unit/256)
   c.clearRect(0,0,256,256)
   const glaze=c.createLinearGradient(0,0,0,250)
   glaze.addColorStop(0,'#ffffff');glaze.addColorStop(.6,special?'#e3ffef':'#fffbeb')
   glaze.addColorStop(1,special?'#a5ecd7':'#ffe4a7')
   rect(0,0,256,256,18,special?'#14535c':o?col:'#975f38')
   rect(5,5,246,246,15,glaze)
   rect(9,9,238,62,12,o?col:special?'#156d6b':col)
   if(o)rect(9,176,238,69,12,col+'32')
   c.fillStyle='#ffffff';c.font='900 41px sans-serif'
   c.fillText(o?o.nick+' '+'★'.repeat(l.level):a.name,128,42,225)
   if(!o)for(const x of [24,232]){c.fillStyle='#ffe59d';c.beginPath();c.arc(x,40,5,0,PI*2);c.fill()}
   c.fillStyle='#1a3036';c.font='900 62px sans-serif';c.fillText(t.name,128,127,231)
   if(bigCity&&[10,34,58].includes(i)){
     c.fillStyle='#764821'; c.font='900 40px sans-serif';c.fillText('岔路口',128,209,219)
   }else{
   const note=special?({start:'起 点',card:'抽 牌',luck:'机 会',metro:'转 乘',market:'股 市',workshop:'买 卡',bank:'周 转'}[t.type]):(o?'租 ':'售 ')+value+' 万'
   c.font='900 48px sans-serif';c.fillStyle=special?'#075f5a':o?'#ad331a':'#774021';c.fillText(note,128,209,223)}
   c.restore()
  })
  if(dirty)map.needsUpdate=true
 }
 return {paint,turn,top}
}
// Fan grouped pieces across a single tile, with the player in front.
const group=[[],[[0,0]],[[.35,.31],[-.59,-.51]],[[0,.49],[-.65,-.51],[.65,-.51]],
 [[0,.54],[-.84,-.24],[.84,-.24],[0,-.82]],[[0,.58],[-.91,-.07],[.91,-.07],[-.43,-.84],[.43,-.84]]]
function snapshot(g){
 return {hero:g.hero,weather:g.news.weather,players:g.players.map(({id,pos,reverse})=>({id,pos,reverse}))}
}
function position(g,id){
 const p=g.players[id],t=tiles[p.pos],ids=g.players.filter(q=>q.pos===p.pos).map(q=>q.id).sort((a,b)=>a===g.hero?-1:b===g.hero?1:a-b)
 const [x,z]=group[ids.length][ids.indexOf(id)],a=dir(p.pos)
 return new V(t.x+x*cos(a)+z*sin(a),.4,t.z+z*cos(a)-x*sin(a))
}
function pieceSize(g,i){
 const n=g.players.filter(q=>q.pos===g.players[i].pos).length
 return i===g.hero?[0,1.38,1.14,1.08,1.04,1.02][n]:[0,1.09,.82,.75,.67,.60][n]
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
   this.canvas.addEventListener('webglcontextrestored',()=>{this.three=true;this.sizeKey='';if(this.sun)this.sun.shadow.needsUpdate=true;this.fail()})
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
    if(this.anim||this.shot)return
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
      this.goal.x=clamp(this.goal.x-(dx*cos(this.angle)+dy*sin(this.angle))*k,bigCity?-29:-15,bigCity?29:15)
      this.goal.z=clamp(this.goal.z-(-dx*sin(this.angle)+dy*cos(this.angle))*k,bigCity?-34:-15,bigCity?34:15)
    }else{
      this.yaw-=dx*.009
      if(abs(dy)>abs(dx))this.setZoom(this.zoom*Math.exp(-dy*.005))
    }
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=up
  el.onwheel=e=>{e.preventDefault();this.setZoom(this.zoom*Math.exp(-e.deltaY*.001))}
 }
 setZoom(q){if(this.shot)return
   this.zoom=clamp(q,this.wide?.78:.8,this.wide?(bigCity?10:5):2.3)
   if(!this.wide&&this.type==='play'){this.prefs.streetZoom=this.zoom;this.onZoom?.()}
 }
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
   this.city=new T.Scene();this.sun=light(this.city)
   this.r.shadowMap.enabled=!this.prefs.eco;this.r.shadowMap.type=T.PCFSoftShadowMap
   this.city.background=new T.Color('#7accc4')
   this.city.fog=new T.FogExp2(0xc0f5e5,.008)
   this.citySet=createCity();this.city.add(this.citySet.root)
   // Bake only the stationary buildings into the sun's one-shot depth map.
   // The moving traffic already has a soft contact shadow in its own mesh.
   for(const child of this.citySet.root.children)if(child.name!=='花城 · 街坊与楼宇')child.castShadow=false
   this.table=table(this.city);this.weather=weather(this.city);this.pieces=createPieces(this.city,this.citySet.roofs)
   this.actors=people.map((p,i)=>{const a=createActor(i,false);this.city.add(a.root);return a})
 }
 focus(i,wide=false,snap=false){
   this.wide=wide;this.zoom=wide?1:(Number(this.prefs.streetZoom)||1.34)
   const t=tiles[i]
   this.yaw=wide?-.018:dir(i)
   if(wide)this.goal.set(0,.38,0)
   else this.aim(t,t.x,t.z)
   if(snap){this.pivot.copy(this.goal);this.angle=this.yaw;this.distance=0}
 }
 aim(tile,x,z){
   // Bias a tracking shot towards the frontage instead of the city centre.
   this.goal.set(x+(tile.bx-tile.x)*.28,.73,z+(tile.bz-tile.z)*.28)
 }
 updateProperties(){
   if(!this.three||!this.pieces)return
   this.table.paint(this.g)
   this.pieces.reset(this.g,false,this.elapsed)
 }
 sceneAt(event){
   if(!this.three||!this.pieces||!tiles[event.tile])return
   const t=tiles[event.tile],work=!!t.price&&(['buy','sell','upgrade','restore','demolish'].includes(event.type)||(event.type==='auction'&&event.winner>=0&&!event.festival))
   this.shot={event,work,t,p:0}
   if(work)this.pieces.showWork?.(event,0)
   this.marks.hidden=true
   if(t.price){
     this.yaw=t.angle-.25
     this.goal.set(t.bx+sin(t.angle)*(work?.59:1.15),work?1.73:1.05,t.bz+cos(t.angle)*(work?.59:1.15))
   }else{this.yaw=dir(t.id);this.aim(t,t.x,t.z)}
   if(this.pivot.distanceTo(this.goal)>6){this.pivot.copy(this.goal);this.angle=this.yaw;this.distance=0}
 }
 sceneProgress(p){
   const shot=this.shot;if(!shot)return
   shot.p=p
   if(shot.work)this.pieces.showWork?.(shot.event,p)
 }
 endScene(){
   if(!this.shot)return
   this.shot=null;this.marks.hidden=false;this.pieces?.clearWork?.()
   const target=tiles[this.g.players[this.g.hero].pos]
   this.focus(target.id,false,this.pivot.distanceTo(new V(target.x,0,target.z))>7)
 }
 board(g,wide=false,animate=false){
   const fresh=this.type!=='play'||this.g!==g
   this.type='play';this.g=g
   if(!this.three)return
   if(!this.city)this.setup()
   if(!animate&&!this.anim){
     this.visible=snapshot(g);this.lit=g.players[g.hero].pos
     this.actors.forEach((a,i)=>a.root.position.copy(position(g,i)))
     this.table.paint(g);this.pieces.reset(g,!fresh&&!this.prefs.fast,this.elapsed)
   }
   if(fresh||wide!==this.wide)this.focus(g.players[g.hero].pos,wide,true)
   this.labels()
 }
 labels(){
   const g=this.g;this.marks.innerHTML=''
   this.tags=[]
   const tag=(name,txt,col,id,to)=>{
    const b=document.createElement('div');b.className='marker '+name;
    if(this.wide&&id>=0){b.style.fontSize='11px';b.style.padding='3px 5px'}
    b.textContent=txt;b.style.setProperty('--pc',col)
    b.hidden=true;this.marks.append(b);this.tags.push({b,id,to})
   }
   for(const p of [...this.visible.players].sort((p,q)=>Number(q.id===g.hero)-Number(p.id===g.hero))){
     const a=people[p.id]
     if(p.id===g.hero||!this.visible.players.some(q=>q.pos===p.pos&&q.id!==p.id&&(q.id===g.hero||q.id<p.id)))
       tag(p.id===g.hero?'self':'',(p.id===g.hero?(this.wide?'我':'我 · '+a.nick):a.nick)+(p.reverse?' ↶':''),a.color,p.id)
   }
   if(g.phase==='plan'&&!this.anim)g.moves.forEach((m,j)=>tag('destination','ABC'[j],'#f9cf49',-1,m.to))
 }
 pose(id,mode,duration=2){this.poseEnds[id]={mode,end:performance.now()+duration*1000}}
 travel(events,finish){
   if(!this.three||!this.actors)return finish()
   const g=this.g,h=g.hero
   const moves=events.filter(e=>e.type==='move')
   if(!moves.length)return finish()
   const main=moves.some(e=>e.id===h),others=moves.some(e=>e.id!==h)
   // Game logic commits before any animation. Keep a separate visible board
   // so that retained frames, dice rolls and skipped cutscenes agree.
   const middle={...this.visible,players:this.visible.players.map(p=>({...p}))}
   middle.players[h]={...g.players[h]}
   const stages=[]
   const plan=(who,before,after)=>{
     const self=who==='hero',routes=this.actors.map((a,i)=>{
       const first=stages.length?position(before,i):a.root.position.clone()
       const path=[{p:first,to:before.players[i].pos}]
       for(const e of moves.filter(x=>x.id===i&&self===(i===h))){
         if(e.jump)path.push({p:new V(tiles[e.to].x,.4,tiles[e.to].z),to:e.to,jump:true})
         else for(let j=1;j<=abs(e.steps);j++){
           const t=tiles[e.path?.[j-1]??((e.from+j*Math.sign(e.steps)+36)%36)]
           path.push({p:new V(t.x,.4,t.z),to:t.id})
         }
       }
       const moving=path.length>1
       if(!moving)path.push({})
       path.at(-1).p=position(after,i)
       const ride=events.find(e=>e.id===i&&e.type==='roll')?.ride??moves.find(m=>m.id===i)?.ride??0
       return {path,ride,moving,fromSize:pieceSize(before,i),toSize:pieceSize(after,i)}
     })
     const steps=self?routes[h].path.length-1:0,jump=self&&routes[h].path.some(v=>v.jump)
     // A visitor keeps the open lane while residents step back to the shop.
     // This is a display offset only. Passing a shop never triggers its rent.
     if(self&&!jump){
       for(let j=1;j<steps;j++){
         const stop=routes[h].path[j],tile=tiles[stop.to]
         const neighbours=before.players.filter(p=>p.id!==h&&p.pos===stop.to)
         if(!neighbours.length)continue
         const dx=sin(tile.angle),dz=cos(tile.angle)
         stop.p.x+=.58*dx;stop.p.z+=.58*dz
         neighbours.forEach(({id},k)=>{
           const x=(k-(neighbours.length-1)/2)*(neighbours.length>3?.57:.7)
           routes[id].yield={at:j,size:neighbours.length>3?.54:.69,
             p:new V(tile.x-.665*dx+x*dz,.4,tile.z-.665*dz-x*dx)}
         })
       }
     }
     const quick=this.prefs.fast||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
     const duration=quick?150:(self?(jump?900:380*min(steps,7)+235*max(0,steps-7))+350:2180)*(this.prefs.slow?1.35:1)
     stages.push({who,routes,before,after,self,duration,quick,steps,step:0})
   }
   if(main)plan('hero',this.visible,middle)
   if(others)plan('rivals',main?middle:this.visible,snapshot(g))
   this.focus(this.visible.players[h].pos)
   this.anim={events,stages,main,finish}
   this.timeout=setTimeout(()=>this.done(),stages.reduce((v,s)=>v+s.duration,0)+640)
   this.nextLeg(performance.now())
 }
 nextLeg(now){
   const a=this.anim,s=a.leg=a.stages.shift()
   s.start=now
   this.visible=s.before
   this.labels();this.onLeg?.(s.who,a.events,s.duration)
 }
 arrived(leg,fraction){
   if(!leg.self)return
   const path=leg.routes[this.g.hero].path
   const n=Math.floor(fraction*leg.steps)
   const changed=n>leg.step
   while(leg.step<n){
     const at=path[++leg.step].to
     this.lit=at;this.onStep?.(leg.steps-leg.step,at)
   }
   if(changed&&!leg.quick)this.sound('step')
 }
 done(){
   const a=this.anim;if(!a)return
   clearTimeout(this.timeout);this.anim=null
   if(a.leg.self&&a.leg.step<a.leg.steps)this.onStep?.(0,this.g.players[this.g.hero].pos)
   this.visible=snapshot(this.g);this.lit=this.g.players[this.g.hero].pos
   this.actors.forEach((actor,i)=>actor.root.position.copy(position(this.g,i)))
   if(a.main)this.focus(this.lit,false,this.prefs.fast)
   this.table.paint(this.g);this.pieces.reset(this.g,!this.prefs.fast,this.elapsed);this.labels()
   a.finish()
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
   if(this.slow>=14){this.slow=0;this.quality=max(1.08,this.quality-.18)}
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
   const g=this.g,hero=g.hero
   let leg=this.anim?.leg
   if(leg&&now-leg.start>=leg.duration){
     this.arrived(leg,1)
     if(this.anim?.stages.length)this.nextLeg(leg.start+leg.duration)
     else this.done()
     leg=this.anim?.leg
     if(this.type!=='play')return
   }
   const elapsed=leg?max(0,now-leg.start):0
   const u0=leg?min(1,elapsed/(leg.duration-(leg.quick?0:leg.self?300:160))):0
   const f=leg?.self&&!leg.quick?u0+.114*Math.sin(Math.PI*u0)*u0:u0
   if(leg)this.arrived(leg,f)
   const shown=this.visible
   const phase=leg?.self&&f<1?(f*leg.steps)%1:null
   const sign=shown.players[hero].reverse?-1:1
   const next=leg?.self?leg.routes[hero].path[leg.step+1]?.to:(bigCity&&g.mode==='dice'?diceRoute(g,hero,1).to:null)
   this.pieces.begin(t,this.lit,phase,sign,this.wide,shown.weather==='夜风',next)
   for(const [i,actor] of this.actors.entries()){
     const p=actor.root.position,route=leg?.routes[i]
     let size=pieceSize(shown,i),walking=false,ride=0,phase=0
     if(route){
       const {path,moving,fromSize,toSize}=route
       const u=f*(path.length-1),j=min(Math.floor(u),path.length-2),v=u-j
       const from=path[j].p,to=path[j+1].p,jump=path[j+1].jump
       const k=jump?v*v*(3-2*v):moving?v-.054*sin(2*PI*v):min(1,f*2)
       p.lerpVectors(from,to,k)
       walking=moving&&f<1
       size=moving?T.MathUtils.lerp(fromSize,i===hero?1.27:1,min(1,u)):fromSize
       size=T.MathUtils.lerp(size,toSize,moving?max(0,1-(path.length-1-u)):k)
       if(route.yield){
         const yieldTime=abs(f*leg.steps-route.yield.at)
         const mix=clamp((1.08-yieldTime)*2.2,0,1)
         p.lerp(route.yield.p,mix);size=T.MathUtils.lerp(size,route.yield.size,mix)
       }
       if(walking){
         ride=!jump&&route.ride
         if(ride){
           phase=u*PI*1.16
           p.y=.258+.071*sin(PI*v)
           size=min(size,ride===2?1.07:1.15)
         }else p.y+=4*v*(1-v)*(jump?2.94:hero===i?.39:.225)
         const target=Math.atan2(to.x-from.x,to.z-from.z)
         actor.root.rotation.y+=delta(actor.root.rotation.y,target)*min(dt*23,1)
       }
     }
     if(this.wide)size*=1.12
     else if(i===hero)size*=1.1
     const shot=this.shot
     if(shot?.work&&Math.hypot(p.x-shot.t.bx,p.z-shot.t.bz)<4)size=.001
     actor.root.scale.setScalar(size)
     if(!walking)actor.root.rotation.y+=delta(actor.root.rotation.y,this.angle+(i%2?.22:-.16))*min(dt*9,1)
     actor.pose(t*(walking?1.75:1)+i*.29,walking?(ride?'idle':'walk'):pose(i))
     this.pieces.actor(i,p,size,actor,ride,phase)
   }
   this.pieces.finish()
   if(leg?.self){
     const p=this.actors[hero].root.position
     this.aim(tiles[this.lit],p.x,p.z)
     const path=leg.routes[hero].path,u=f*leg.steps,j=min(Math.floor(u),leg.steps-1)
     this.yaw=dir(path[j].to)+delta(dir(path[j].to),dir(path[j+1].to))*(u-j)
   }
   this.pivot.lerp(this.goal,1-Math.exp(-dt*12))
   this.angle+=delta(this.angle,this.yaw)*(1-Math.exp(-dt*8))
   const pitch=this.wide?1.49:this.shot?.work?((bigCity?[7,9,40,43]:[31]).includes(this.shot.t.id)?.85:.62):this.shot?.t.price?.665:bigCity?.823:.842+.317*(1-max(0,cos(this.angle)))
   const radius=this.shot?.work?max(9.2,7.1/aspect):this.shot?max(9.4,8.45/aspect):(this.wide?(bigCity?max(106,87/aspect):max(51,48/aspect)):max(12.9,15.6/aspect))/this.zoom
   this.distance=this.distance?this.distance+(radius-this.distance)*(1-Math.exp(-dt*11)):radius
   const d=this.distance
   cam.fov=39;cam.updateProjectionMatrix()
   cam.position.set(d*cos(pitch)*sin(this.angle),d*sin(pitch),d*cos(pitch)*cos(this.angle)).add(this.pivot)
   cam.lookAt(this.pivot)
   this.table.turn(this.angle)
   this.citySet.update(t);this.weather(t,shown.weather,this.wide,this.prefs.eco)
   this.r.shadowMap.enabled=!this.prefs.eco
   this.r.render(this.city,cam)
   if(!this.paused&&!leg&&!this.shot&&!this.wide&&this.talkEnd>now&&this.speaker===hero&&!this.prefs.eco&&h>185){
     this.needActor(hero)
     const k=clamp(min((this.talkEnd-now)*.007,(now-this.talkStart)*.007),0,1)
     this.reply.paint(t,round(min(148,w*.29,h*.33)*ratio*k))
   }
   const occupied=[]
   for(const {b,id,to} of this.tags){
     const p=id<0?new V(tiles[to].x,.52,tiles[to].z):this.actors[id].root.position.clone()
     if(id>=0)p.y+=this.actors[id].height*this.actors[id].root.scale.y+.08
     p.project(cam)
     const x=(1+p.x)*w/2
     let y=(1-p.y)*h/2-3
     if(id>=0&&!leg&&!this.wide){
       for(const q of shown.players){
         if(q.id===id||q.pos!==shown.players[id].pos)continue
         const buddy=this.actors[q.id],head=buddy.root.position.clone()
         head.y+=buddy.height*buddy.root.scale.y+.08;head.project(cam)
         y=min(y,(1-head.y)*h/2-4)
       }
     }
     const pad=id<0?13:id===hero&&!this.wide?39:22
     const show=!(leg?.self&&id===hero&&f<1)&&p.z<1&&x>=pad&&x<=w-pad&&y>=23&&y<h&&
        (id<0||!occupied.some(([px,py,span])=>abs(px-x)<span+pad&&abs(py-y)<25))
     if(show&&id>=0)occupied.push([x,y,pad])
     b.hidden=!show
     if(show)b.style.transform=`translate(${x}px,${y}px) translate(-50%,-100%)`
   }
 }
}
