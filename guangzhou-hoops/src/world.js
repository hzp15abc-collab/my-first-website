import * as T from 'three'
import { createAthlete } from './body.js'
import { createCourt } from './court.js'
import { roster } from './roster.js'
const {sin,cos,PI,min,max,exp,abs}=Math, cap=(x,a,b)=>min(b,max(a,x))
function basketball(){
  const c=document.createElement('canvas');c.width=512;c.height=256
  const g=c.getContext('2d');g.fillStyle='#ff781a';g.fillRect(0,0,512,256)
  g.fillStyle='#a4311644'
  for(let i=0;i<256;i+=3)for(let j=0;j<512;j+=3)g.fillRect(j+(i%2)*1.5,i,1.8,2.2)
  g.strokeStyle='#3a160e';g.lineWidth=6
  for(const h of [0,1,-1]){
    g.beginPath()
    for(let x=0;x<=512;x++)g.lineTo(x,128+h*(62+28*cos(x*PI/128)))
    g.stroke()
  }
  for(let x=0;x<=512;x+=256){g.beginPath();g.moveTo(x,0);g.lineTo(x,256);g.stroke()}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
  return new T.Mesh(new T.SphereGeometry(.144,24,16),new T.MeshStandardMaterial({map:tex,roughness:.67,emissive:0x612000,emissiveIntensity:.72}))
}
function shadowMap(){
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),fill=g.createRadialGradient(32,32,1,32,32,32)
  fill.addColorStop(0,'#070e1cdd');fill.addColorStop(.41,'#050b1eb0');fill.addColorStop(1,'#04081a00')
  g.fillStyle=fill;g.fillRect(0,0,64,64)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
}
function addShadow(scene,mat){
  const sh=new T.Mesh(new T.PlaneGeometry(1,1),mat)
  sh.rotation.x=-PI/2;scene.add(sh)
  return sh
}
function marker(color,r){
  const mesh=new T.Mesh(new T.RingGeometry(r-.066,r,60),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false}))
  mesh.renderOrder=3;mesh.rotation.x=-PI/2
  return mesh
}
function dispose(root){
  const all=new Set()
  root.traverse(o=>{
    if(o.geometry)all.add(o.geometry)
    if(o.skeleton)all.add(o.skeleton)
    if(o.material)for(const m of [o.material].flat()){
      all.add(m)
      for(const v of Object.values(m))if(v?.isTexture)all.add(v)
    }
  })
  for(const o of all)o.dispose()
}
function addLights(scene,idx){
  const day=!idx,studio=idx<0
  const hemi=new T.HemisphereLight(day?0xfffaff:0xe6efff,day?0xecdbdf:0xdbc5c4,studio?1.69:day?1.77:1.6)
  const sun=new T.DirectionalLight(day?0xfff1d5:0xffeee2,day?2.08:1.85)
  sun.position.set(-4,6,5)
  const rim=new T.DirectionalLight(studio?0x5ce6ff:day?0xffc983:0xafcfff,studio?2.26:day?.63:1.3)
  rim.position.set(1,2,-4)
  scene.add(sun,hemi,rim)
  if(studio){
    const edge=new T.DirectionalLight(0xff8353,1.45)
    edge.position.set(-4,.2,-3);scene.add(edge)
  }
}
export class World{
  constructor(canvas){
    this.renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
    this.renderer.setClearColor(0x02181e,0)
    this.camera=new T.PerspectiveCamera(40,1,.08,140)
    this.scene=new T.Scene()
    this.bench=new T.Scene()
    this.benchBox=new T.PerspectiveCamera(32,1,.04,12)
    this.heroMap=new Map()
    this.playerMap=new Map()
    addLights(this.bench,-1)
    this.shadowMat=shadowMap()
    this.ball=basketball()
    this.shadow=addShadow(this.scene,this.shadowMat)
    this.control=marker(0x39ffdc,.535)
    this.pass=marker(0xffcc40,.455)
    this.scene.add(this.ball,this.control,this.pass)
    this.shadows=[]
    this.pool=[]
    this.scale=1
    this.focus=0
    this.tmp=new T.Vector3()
    this.arc=new T.Vector3()
    this.first=true
  }
  resize(w,h,quality=0){
    this.width=w;this.height=h;this.quality=quality
    const maxPixels=[1520000,900000,2450000][quality]
    const ratio=min(devicePixelRatio||1,quality===1?1.25:2,Math.sqrt(maxPixels/(w*h)))*this.scale
    const sw=Math.round(w*ratio),sh=Math.round(h*ratio)
    if(sw!==this.sw||sh!==this.sh){
      this.sw=sw;this.sh=sh;this.renderer.setSize(sw,sh,false)
    }
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
    this.benchBox.aspect=w/h;this.benchBox.updateProjectionMatrix()
  }
  setHero(id,team){
    const key=id*2+team
    if(!this.heroMap.has(key))this.heroMap.set(key,createAthlete(id,team,true))
    if(this.hero)this.hero.root.removeFromParent()
    this.hero=this.heroMap.get(key)
    this.heroMap.delete(key)
    this.heroMap.set(key,this.hero)
    if(this.heroMap.size>3){
      const first=this.heroMap.keys().next().value
      this.heroMap.get(first).dispose()
      this.heroMap.delete(first)
    }
    this.bench.add(this.hero.root)
    this.heroHeight=roster[id].height
  }
  studio(t,yaw,close,portrait,dt,talk=0){
    const c=this.benchBox, H=this.heroHeight
    this.hero.pose({x:0,z:0,yaw,action:'idle',talk},t)
    this.focus+=((close?1:0)-this.focus)*(1-exp(-dt*12))
    const f=this.focus
    const distance=(portrait?2.75:2.13)*(1-f)+(portrait?1.36:.86)*f
    c.position.set(0,H+(.036-.095*f)-.23*(1-f),distance+.035)
    c.lookAt(0,H-.42+.26*f,.035)
    c.setViewOffset(this.sw,this.sh,this.sw*(portrait?.0:.17),this.sh*(portrait?.14:0),this.sw,this.sh)
    this.renderer.render(this.bench,c)
  }
  match(game,idx){
    if(idx!==this.courtIdx){
      if(this.court){this.court.root.removeFromParent();dispose(this.court.root);this.lights.removeFromParent()}
      this.courtIdx=idx
      this.court=createCourt(idx);this.scene.add(this.court.root)
      this.scene.background=new T.Color(this.court.sky)
      this.scene.fog=new T.Fog(this.court.fog,22,82)
      this.lights=new T.Group();addLights(this.lights,idx);this.scene.add(this.lights)
    }
    this.pool.forEach(a=>a.root.removeFromParent())
    this.shadows.forEach(a=>a.visible=false)
    this.pool=game.players.map((p,i)=>{
      const key=p.id*2+p.team
      if(!this.playerMap.has(key))this.playerMap.set(key,createAthlete(p.id,p.team,false))
      const a=this.playerMap.get(key)
      this.scene.add(a.root)
      this.shadows[i]??=addShadow(this.scene,this.shadowMat)
      this.shadows[i].visible=true
      return a
    })
    this.first=true;this.shotAt=-99
    this.setHero(game.players[game.control].id,0)
  }
  worldDir(x,z){
    const ang=this.az||0
    return {x:cos(ang)*x+sin(ang)*z,z:cos(ang)*z-sin(ang)*x}
  }
  screen(x,y,z){
    const v=this.tmp.set(x,y,z).project(this.camera)
    return {x:(1+v.x)*this.width*.5,y:(1-v.y)*this.height*.5}
  }
  frame(g,dt,replay,view){
    const c=this.camera, b=g.ball, h=g.players[g.control]
    const follow=g.full?view!==1:view===2
    const solo=g.n===1
    const ax=cap(b.x*.52+h.x*.32,-6.3,6.3)
    let x,z,angle,distance,pitch,y
    const squash=max(1,1.86/c.aspect)
    if(replay){
      angle=(g.targetZ<0?1:-1)*(.87+replay*.52)
      x=b.x*.59;z=g.targetZ*.43+b.z*.57
      distance=max(7.5,6.2+abs(b.z-g.targetZ)*.68)
      pitch=.235;y=1.36+min(2,b.y*.34)
    }else if(follow){
      const drive=g.full&&g.offense?1:-1
      x=ax*.28
      z=cap(b.z*.56+h.z*.27+drive*2.4,-8.25,8.25)
      angle=PI*.5+z*.018
      distance=17.9*max(1,squash*.92);pitch=.507;y=1.07
    }else{
      const sign=g.full&&g.offense?-1:1
      // Keep world controls consistent even after a change in possession.
      const front=g.full?cap(b.z*.6+h.z*.4,-9,9):cap(b.z*.54+h.z*.46,-11.5,-2.25)
      angle=(solo?.179:.098)+ax*(solo?.05:.025)
      x=ax*(solo?.66:.37)
      z=g.full?cap(front-1.15*sign,-9,9):front*(solo?.54:.47)-12.42*(solo?.46:.53)
      y=solo?.96:.94
      distance=(solo?10.85+max(front+6,0)*.85:14.35+max(front+5,0)*.6)*max(1,squash*(solo?.88:.97))
      pitch=solo?.355:.451
      if(g.full){distance=17.7*squash;pitch=.53}
    }
    const k=this.first||abs(b.z-this.arc.z)>14?1:1-exp(-dt*(replay?8.8:5.4))
    const a=this.arc
    a.x+=(x-a.x)*k;a.y+=(y-a.y)*k;a.z+=(z-a.z)*k
    this.az=(this.az||0)+(angle-(this.az||0))*k
    this.dist=(this.dist||0)+(distance-(this.dist||0))*k
    this.pitch=(this.pitch||0)+(pitch-(this.pitch||0))*k
    this.first=false
    c.position.set(sin(this.az)*cos(this.pitch)*this.dist, sin(this.pitch)*this.dist, cos(this.az)*cos(this.pitch)*this.dist).add(a)
    c.lookAt(a)
    this.court.view(c)
  }
  draw(g,dt,{target=-1,replay=0,view=0,intro=0}={}){
    this.frame(g,dt,replay,view)
    const b=g.ball,h=g.players[g.control]
    this.court.update(g.time,b,g.score,g.clock||g.shotClock)
    this.pool.forEach((a,i)=>{
      const p=g.players[i],sh=this.shadows[i]
      a.pose(p,g.time,b)
      sh.position.set(p.x+.086,.011,p.z-.025);sh.scale.set(1.34+.32*p.jump,.85+.28*p.jump,1)
    })
    this.ball.position.set(b.x,b.y,b.z)
    this.ball.rotation.x=-g.time*(g.owner===-1?9.6:1.6);this.ball.rotation.z=.63
    this.shadow.position.set(b.x,.013,b.z);this.shadow.scale.setScalar(.41+b.y*.066)
    this.control.position.set(h.x,.018,h.z)
    this.control.visible=!replay
    this.pass.visible=!!g.players[target]&&!replay
    if(this.pass.visible)this.pass.position.set(g.players[target].x,.018,g.players[target].z)
    if(intro>1){
      // Shoot the real starting player in the selected venue, before the clock starts.
      const t=(2.45-intro)/1.45, yaw=h.yaw-.42+.5*t, d=1.13+.24*t
      const c=this.camera
      c.position.set(h.x+sin(yaw)*d,h.height-.13-.2*t,h.z+cos(yaw)*d)
      c.lookAt(h.x,h.height-.32-.06*t,h.z)
      c.setViewOffset(this.sw,this.sh,.185*this.sw,0,this.sw,this.sh)
      this.court.view(c)
      this.hero.pose({x:h.x,z:h.z,yaw:h.yaw,lookYaw:-.2+.32*t},t*1.45)
      this.pool[g.control].root.visible=false
      this.control.visible=false
      this.ball.visible=false
      this.scene.add(this.hero.root)
      this.renderer.render(this.scene,c)
      this.pool[g.control].root.visible=true
      this.ball.visible=true
      this.bench.add(this.hero.root)
      c.clearViewOffset()
    }else this.renderer.render(this.scene,this.camera)
  }
}
// Compact snapshots include every animated joint input. They never modify the running match.
export class Replay{
  constructor(){this.frames=[];this.best=[];this.high=-1;this.last=-.1}
  sample(g){
    if(g.time-this.last<.032)return
    this.last=g.time
    const {time,score,players,owner,offense,control,ball,targetZ,clock,shotClock,n,full}=g
    this.frames.push({time,score:score.slice(),owner,offense,control,ball:{...ball},targetZ,clock,shotClock,n,full,
      players:players.map(({x,z,yaw,jump,phase,action,hasBall,vx,vz,hand,beat,dribbling,id,team,height})=>({x,z,yaw,jump,phase,action,hasBall,vx,vz,hand,beat,dribbling,id,team,height}))})
    if(this.frames.length>108)this.frames.shift()
  }
  save(g,e){
    const value=e.pts*2+(e.style==='dunk'?4:0)+(e.team===0?6:0)+(g.done||g.clock<5&&g.full?5:0)
    if(value<this.high||this.frames.length<8)return
    this.high=value
    this.best=this.frames.slice(-85);this.tail=g.time+.5
  }
  after(g){
    if(g.time<=this.tail&&this.best.at(-1)!==this.frames.at(-1))this.best.push(this.frames.at(-1))
  }
}
