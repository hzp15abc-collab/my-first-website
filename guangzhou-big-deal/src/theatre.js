import * as T from 'three'
import {people,tiles} from './data.js'
const {sin,cos,PI}=Math
export function signs(scene){
  // One flag on each occupied roof, a gold button for each storey.
  const pole=new T.InstancedMesh(new T.CylinderGeometry(.028,.04,1.95,6),new T.MeshBasicMaterial({color:0x623820}),24)
  const flag=new T.InstancedMesh(new T.BoxGeometry(.99,.57,.09),new T.MeshBasicMaterial(),24)
  const pip=new T.InstancedMesh(new T.OctahedronGeometry(.121),new T.MeshBasicMaterial({color:0xfff4ad}),72)
  const dummy=new T.Object3D(),write=(mesh,n,x,y,z,r)=>{
    dummy.rotation.y=r;dummy.position.set(x,y,z);dummy.updateMatrix()
    mesh.setMatrixAt(n,dummy.matrix)
  }
  for(const obj of [pole,flag,pip]){obj.frustumCulled=false;obj.count=0;scene.add(obj)}
  return (g)=>{
    let n=0,k=0
    for(let i=0;i<36;i++){
      const {owner,level}=g.lots[i];if(owner<0)continue
      const {bx:x,bz:z,angle:r}=tiles[i],cx=cos(r),sz=-sin(r),y=3.05+.13*level
      write(pole,n,x-.53*cx,y-.64,z-.53*sz,r)
      write(flag,n,x,y,z,r);flag.setColorAt(n,new T.Color(people[owner].color))
      for(let j=0;j<level;j++){
        const d=(j-(level-1)/2)*.269;write(pip,k++,x+d*cx,y,z+d*sz,r)
      }
      n++
    }
    pole.count=flag.count=n;pip.count=k
    for(const obj of [pole,flag,pip])obj.instanceMatrix.needsUpdate=true
    if(flag.instanceColor)flag.instanceColor.needsUpdate=true
  }
}
export function weather(scene){
 const lamp=scene.children.filter(c=>c.isLight)
 const count=620,lines=new Float32Array(count*6)
 const geo=new T.BufferGeometry()
 const a=new T.BufferAttribute(lines,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',a)
 const showers=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xd1f6ff,transparent:true,opacity:.46,depthWrite:false}))
 showers.frustumCulled=false
 scene.add(showers)
 const evening=[0x605daa,0xffcea2,0x76befd],bright=[0xfffbef,0xfff3db,0xb9efff],wet=[0xe6f7ff,0xd2e6ff,0xadccff]
 const c=new T.Color()
 return function(t,sky,overview,eco){
   const storm=sky==='台风外围',rain=sky==='骤雨'||storm,night=sky==='夜风',mist=sky==='回南天'
   const theme=night?evening:rain||mist?wet:bright
   lamp.forEach((l,i)=>{
     l.color.lerp(c.setHex(theme[i]),.155)
     const target=(night?[1.12,1.48,1.1]:rain?[1.43,1.64,.76]:[1.54,2.15,.75])[i]
     l.intensity+=.165*(target-l.intensity)
   })
   scene.background.lerp(c.setHex(night?0x214569:rain?0x6caaa9:0x7accc4),.16)
   scene.fog.density=overview?.0007:mist?.016:.005
   showers.visible=rain&&!eco&&!overview
   if(!showers.visible)return
   const wind=storm?.24:.058
   for(let i=0,j=0;i<count;i++,j+=6){
     const y=12-((i*7.312+t*(11+i%3))%12),x=((i*11.5187)%32)-16-y*wind*2.8,z=((i*3.033)%32)-16
     lines[j]=x;lines[j+1]=y;lines[j+2]=z
     lines[j+3]=x+wind;lines[j+4]=y-.36;lines[j+5]=z
   }
   a.needsUpdate=true
 }
}
export function reaction(renderer,studio,actor){
 const cam=new T.PerspectiveCamera(28,1,.01,4),y=actor.height-.17
 cam.position.set(0,y+.015,.92);cam.lookAt(0,y,0)
 const coin=new T.Mesh(new T.CircleGeometry(.257,56),new T.MeshBasicMaterial({color:0xefab42}))
 coin.position.set(0,y,-.22)
 const inset=new T.Mesh(new T.CircleGeometry(.239,56),new T.MeshBasicMaterial({color:0x116660}))
 inset.position.z=.003;coin.add(inset)
 studio.add(coin);coin.visible=false
 return {coin,paint(t,s){
   if(!s)return
   const cur=actor.root.rotation.y
   actor.root.rotation.y=.18+.06*sin(t*3)
   actor.pose(t,'talk')
   coin.visible=true
   renderer.autoClear=false
   renderer.clearDepth()
   renderer.setViewport(0,0,s,s)
   renderer.render(studio,cam)
   const {width,height}=renderer.domElement
   renderer.setViewport(0,0,width,height)
   renderer.autoClear=true
   coin.visible=false;actor.root.rotation.y=cur
 }}
}
export function confetti(where){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const el=document.createElement('div');el.className='flare'
 for(let i=0;i<13;i++){
   const b=document.createElement('i'),r=PI*(.05+.9*i/12),v=67+88*Math.random()
   b.style.setProperty('--drift',cos(r)*v+'px');b.style.setProperty('--up',-sin(r)*v+'px')
   b.style.animationDelay=Math.random()*.12+'s'
   b.textContent='¥';el.append(b)
 }
 where?.append(el);setTimeout(()=>el.remove(),990)
}
