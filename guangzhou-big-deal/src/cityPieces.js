// Small moving pieces use shared instance buffers. No asset requests, random
// number draws or mutations of the game model occur in this file.
import * as T from 'three'
import {Batch,Frame,surface} from './cityGeometry.js'
import {tiles,people} from './data.js'
const {PI,sin,cos,min,max}=Math
const gold='#ffc349', ivory='#fff2b3', navy='#143f50'
const inks=people.map(p=>new T.Color(p.color))
function instances(scene,name,n,geometry,material){
  const m=new T.InstancedMesh(geometry,material,n)
  m.name=name;m.frustumCulled=false;m.count=0;scene.add(m)
  return m
}
const pen=new T.Object3D()
function put(m,x,y,z,angle,sx,sy,sz,color=null){
  pen.position.set(x,y,z);pen.rotation.set(0,angle,0);pen.scale.set(sx,sy,sz);pen.updateMatrix()
  m.setMatrixAt(m.count,pen.matrix)
  if(color)m.setColorAt(m.count,color)
  m.count++
}
function flush(m){
  m.instanceMatrix.needsUpdate=true
  if(m.instanceColor)m.instanceColor.needsUpdate=true
}
function shape(paint){
  const b=new Batch(),f=new Frame(b);paint(f)
  const proto=b.mount(new T.Group(),'原型')
  proto.material.dispose()
  return proto.geometry
}
function makeFloor(f){
  f.box(0,.5,0,1,1,1,'#ffdea1')
  for(let a=0;a<4;a++){
    const v=f.child(0,0,0,PI*a/2)
    v.box(0,.476,.502,.94,.74,.01,navy)
    for(let k=0;k<5;k++){
      v.box((k-2)*.178,.48,.517,.139,.519,.022,k%3===0?'#8ed9df':'#ffca54')
      v.box((k-2)*.178-.046,.48,.53,.019,.52,.009,ivory)
    }
  }
  f.box(0,.059,0,1.037,.117,1.037,'#ef914b',.74,ivory)
}
// +Z is the direction of travel. Vehicles reuse the same skeleton as the
// standing pieces; the rider's ankles follow opposite sides of the crank.
function tyre(f,x,y,z,r,spokes){
  const at=(step,extra=0)=>[x+extra,y+r*cos(step*PI/8),z+r*sin(step*PI/8)]
  for(let j=0;j<16;j++){
    f.rod(at(j),at(j+1),spokes?.039:.048,'#172933',6)
    if(spokes&&j%2===0)f.rod([x,y,z],at(j),.012,'#def1f1')
    if(!spokes){
      for(const side of [-1,1]){
        const panel=d=>f.at(...at(d,side*.037))
        f.b.face([f.at(x+side*.037,y,z),panel(j),panel(j+side)],'#263b48')
      }
    }
  }
  f.blob(x,y,z,spokes?.054:.086,.072,.072,ivory)
}
function bike(f){
  const red='#f74a30',white='#fffce3'
  tyre(f,0,.351,-.565,.304,true);tyre(f,0,.351,.601,.304,true)
  const seat=[0,.831,-.059],hub=[0,.339,.095],fork=[0,.824,.472]
  for(const [a,b] of [[seat,hub],[hub,fork],[seat,fork],[fork,[0,.351,.601]],[seat,[0,.351,-.565]],[hub,[0,.351,-.565]]])f.rod(a,b,.033,red,6)
  f.box(0,.86,-.086,.222,.075,.292,navy)
  f.rod(fork,[0,1.156,.512],.034,white)
  f.box(0,1.147,.51,.71,.049,.048,navy)
  f.box(0,.952,.72,.436,.253,.238,gold)
  f.box(0,1.081,.72,.452,.039,.244,white)
  f.box(0,.955,.855,.138,.144,.042,ivory)
  f.box(0,.705,-.527,.237,.061,.414,red)
  for(const s of [-1,1])f.rod([0,.345,-.565],[s*.103,.691,-.648],.02,white)
}
function cab(f){
  const amber='#ffb11f',shell='#ffdb47',red='#eb3b31'
  f.box(0,.284,0,.89,.226,1.755,navy)
  f.box(0,.414,0,.952,.277,1.832,amber)
  f.box(0,.549,.637,.93,.182,.546,shell)
  f.box(0,.571,-.667,.93,.159,.481,shell)
  f.box(0,.706,-.326,.656,.312,.142,navy)
  f.box(0,.707,.402,.817,.176,.044,'#91e7f0')
  f.box(0,.806,.4,.938,.053,.073,'#fcffff')
  f.box(0,.308,.934,.967,.081,.069,ivory)
  f.box(0,.44,.941,.367,.138,.048,navy)
  f.box(0,.602,-.684,.335,.096,.189,'#f54c28')
  for(const s of [-1,1]){
    f.box(.443*s,.578,.011,.081,.206,.91,shell)
    f.box(.359*s,.45,.931,.149,.17,.062,'#fff9b8')
    f.box(.364*s,.43,-.932,.138,.137,.067,red)
    f.box(.508*s,.699,.309,.118,.08,.138,navy)
    for(let j=-3;j<=3;j++)f.box(.479*s,.493,.129*j,.025,.096,.13,j%2?'#171d2b':ivory)
    for(const end of [-1,1])tyre(f,.47*s,.202,.572*end,.152,false)
  }
}
function ridePose(actor,ride,phase){
  const body=actor.root.children[0],rig=actor.rig??=Object.fromEntries(body.skeleton.bones.map(b=>[b.name,b]))
  const car=ride===2
  rig.pelvis.position.set(0,car?.56:.93,car?-.155:-.067)
  rig.thorax.rotation.set(car?.06:.235,0,0)
  for(const side of ['left','right']){
    const k=phase+(side==='left'?0:PI),s=side==='left'?1:-1
    const z=car?.464:.143+.143*sin(k),down=car?.29:.571+.143*cos(k)
    const slope=Math.atan2(z,down),bend=Math.acos(min(1,Math.hypot(z,down)/.834))
    rig[side+'_thigh'].rotation.set(-slope-bend,0,s*.094)
    rig[side+'_shin'].rotation.x=bend*2
    rig[side+'_shoe'].rotation.set(slope-bend,0,0)
    rig[side+'_sleeve'].rotation.set(car?-.33:-.69,0,s*.125)
    rig[side+'_forearm'].rotation.set(car?-1.27:-1.03,0,0)
    rig[side+'_hand'].rotation.set(0,0,0)
  }
}
function makeBarrier(f){
  for(const sign of [-1,1]){
    const x=sign*.54
    f.box(x,.04,0,.204,.08,.477,navy)
    f.box(x,.293,0,.074,.587,.1,'#ffac30')
    f.drum(x,.628,0,.077,.128,.077,'#fb3f21',8,.84)
  }
  f.box(0,.369,0,1.5,.284,.137,'#862e22')
  for(const k of [-1,1]) {
    const front=f.child(0,.369,0,k>0?0:PI)
    front.box(0,0,.074,1.467,.248,.03,'#fc5b27')
    for(let j=-3;j<=3;j++){
      const x=j*.2
      front.b.face([front.at(x-.1,-.124,.092),front.at(x,-.124,.092),front.at(x+.1,.124,.092),front.at(x,.124,.092)],ivory)
    }
  }
}
function makeRim(f){
  f.drum(0,-.027,0,.56,.09,.56,'#773830',32,1.04)
  f.drum(0,.025,0,.59,.05,.59,gold,32,.966)
  f.drum(0,.057,0,.57,.014,.57,ivory,32,.986)
}
function borders(){
  const {ctx:c,texture}=surface(256)
  c.lineJoin='round'
  for(const [w,color] of [[19,'#ff9c1988'],[14,'#ffb322'],[7,'#fff6a9']]){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.roundRect(11,11,234,234,22);c.stroke()
  }
  for(const x of [26,230])for(const y of [26,230]){
    c.fillStyle='#ffcd2f';c.beginPath();c.arc(x,y,13,0,2*PI);c.fill()
    c.fillStyle='#fffce7';c.beginPath();c.arc(x,y,8,0,2*PI);c.fill()
  }
  return texture
}
function arrow(){
  const {ctx:c,texture}=surface(96)
  c.beginPath();c.moveTo(48,86);c.lineTo(89,17);c.lineTo(48,34);c.lineTo(7,17);c.closePath()
  c.lineJoin='round';c.lineWidth=9;c.strokeStyle='#7b361a';c.stroke()
  c.fillStyle='#ffdb4f';c.fill()
  return texture
}
function water(scene){
  const {ctx:c,texture}=surface(1024)
  const g=c.createRadialGradient(512,512,250,512,512,530)
  g.addColorStop(0,'#064c59');g.addColorStop(.33,'#0b7d89')
  g.addColorStop(.74,'#0fa4ac');g.addColorStop(1,'#166789')
  c.fillStyle=g;c.fillRect(0,0,1024,1024)
  for(let i=1;i<=28;i++){
    c.fillStyle='#062e4321';c.beginPath()
    const edge=245+i*.51
    c.roundRect(524-edge,510-edge,edge*2,edge*2,50);c.fill()
  }
  for(let i=0;i<2600;i++){
    const x=(29+i*41.456)%1024,y=(74+i*129.3674)%1024,w=2+cos(i*1.835)*1.3
    c.fillStyle=i%2?'#c4fff733':'#13395724';c.beginPath()
    c.moveTo(x,y);c.lineTo(x+w*5,y+1.2);c.lineTo(x+1.7*w,y+2.5);c.lineTo(x-w*1.8,y+1.7);c.fill()
  }
  c.strokeStyle='#166789';c.lineWidth=5;c.strokeRect(0,0,1024,1024)
  // Extend the edge texels into the distance for ultrawide and panned views.
  const plane=new T.PlaneGeometry(460,460)
  const uv=plane.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*460/64,.5+(uv.getY(i)-.5)*460/64)
  const sea=new T.Mesh(plane,new T.MeshBasicMaterial({map:texture,fog:false}))
  sea.rotation.x=-PI/2;sea.position.y=-1.28;sea.name='江心沙洲';scene.add(sea)
  return sea
}
export function createPieces(scene,roofs){
  const props=(name,n,g,flat=false)=>instances(scene,name,n,g,flat?
    new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true}))
  const sea=water(scene)
  const cycles=props('街坊单车',5,shape(bike)),taxis=props('羊城专车',5,shape(cab))
  const floors=props('骑楼加层',48,shape(makeFloor)),cornices=instances(scene,'掌柜招牌',24,new T.BoxGeometry(),new T.MeshBasicMaterial())
  const enamel=instances(scene,'屋顶徽章',24,new T.BoxGeometry(),new T.MeshBasicMaterial())
  const levels=instances(scene,'铺头星级',72,new T.OctahedronGeometry(.147),new T.MeshBasicMaterial({color:ivory}))
  const barricades=props('街坊路障',36,shape(makeBarrier))
  const ownership=instances(scene,'路障归属',36,new T.BoxGeometry(),new T.MeshBasicMaterial())
  const metal=props('黄铜底座',5,shape(makeRim)),pegs=instances(scene,'棋子',5,new T.CylinderGeometry(.49,.53,.021,32),new T.MeshBasicMaterial())
  const shadow=surface(64),c=shadow.ctx
  const grad=c.createRadialGradient(32,32,5,32,32,32)
  grad.addColorStop(0,'#372739c7');grad.addColorStop(.64,'#40253985');grad.addColorStop(1,'#54324300')
  c.fillStyle=grad;c.fillRect(0,0,64,64)
  const ground=new T.PlaneGeometry(1,1).rotateX(-PI/2)
  const shadows=instances(scene,'贴地投影',5,ground,new T.MeshBasicMaterial({map:shadow.texture,transparent:true,depthWrite:false}))
  const edge=new T.Mesh(ground,new T.MeshBasicMaterial({map:borders(),transparent:true,depthWrite:false}))
  const ahead=new T.Mesh(ground,new T.MeshBasicMaterial({map:arrow(),transparent:true,depthWrite:false}))
  edge.name='脚下光圈';ahead.name='下一步';scene.add(edge,ahead)
  const roofSet=[floors,cornices,enamel,levels]
  function reset(g,animate,now){
    barricades.count=ownership.count=0
    for(const {tile,owner} of g.blocks||[]){
      const t=tiles[tile],angle=t.angle+.1,x=t.x-.89*sin(t.angle),z=t.z-.89*cos(t.angle)
      put(barricades,x,.258,z,angle,1,1,1)
      put(ownership,x,.855,z,angle,1.12,.085,.16,inks[owner])
    }
    flush(barricades);flush(ownership)
    for(const r of roofs){
      const {owner,level}=g.lots[r.id]
      if(owner===r.owner&&level===r.level)continue
      r.from=r.amount||0;r.target=level;r.owner=owner;r.level=level
      r.start=animate&&owner>=0?now:now-1
      r.appear=r.from===0||r.from===r.target
      r.moving=true
    }
    updateRoofs(now)
  }
  function updateRoofs(now){
    if(!roofs.some(r=>r.moving))return
    roofSet.forEach(m=>m.count=0)
    for(const r of roofs){
      const {id,width,cornice,level,owner}=r, t=tiles[id],angle=t.angle
      const q=min(1,max(0,(now-r.start)*1.85))
      const k=1-(1-q)**3+sin(q*PI)*.13
      r.moving=q<1
      r.amount=r.from+(r.target-r.from)*k
      const h=min(1,r.amount)*.138+max(0,r.amount-1)*.414
      if(h!==r.last){
        r.last=h
        for(const {lo,hi,vertices,baseline} of r.parts){
          for(let j=lo;j<hi;j++)vertices.array[3*j+1]=baseline[(j-lo)*3+1]+h
          vertices.addUpdateRange(3*lo,(hi-lo)*3);vertices.needsUpdate=true
        }
      }
      if(owner<0)continue
      const x=t.bx,z=t.bz,dy=cos(angle),dx=sin(angle)
      const band=min(.14,h)
      put(cornices,x,cornice+band*.5,z,angle,width+.09,band,1.57,inks[owner])
      for(let j=0;j<2;j++){
        const y=band+.414*j,thickness=min(h-y,j===1?.67:.414)
        if(thickness>0)put(floors,x,cornice+y+thickness*.5,z,angle,width-.066,thickness,1.422)
      }
      // Raised gold studs on the enamel crest remain visible from both sides.
      const s=r.appear?max(.001,k):1
      const y=cornice+h+.49+(1-q)*.35
      put(enamel,x,y,z,angle,1.14*s,.32*s,.52*s,inks[owner])
      for(let j=0;j<level;j++){
        const u=(j-(level-1)*.5)*.306*s
        put(levels,x+u*dy,y+.15*s,z-u*dx,angle,s,s,1.24*s)
      }
    }
    roofSet.forEach(flush)
  }
  function begin(now,tile,phase,sign,wide,night){
    updateRoofs(now)
    cycles.count=taxis.count=metal.count=pegs.count=shadows.count=0
    const t=tiles[tile],next=tiles[(tile+36+sign)%36]
    const k=phase===null?.5+.5*sin(now*4.8):1-phase
    edge.position.set(t.x,.259,t.z);edge.scale.setScalar(2.485+k*.084);edge.material.opacity=.83+.17*k
    ahead.visible=!wide
    if(ahead.visible){
      ahead.position.set(t.x+(next.x-t.x)*.5,.287,t.z+(next.z-t.z)*.5)
      ahead.rotation.y=Math.atan2(next.x-t.x,next.z-t.z)
      ahead.scale.setScalar(.47+.08*k)
    }
    sea.material.color.setScalar(night?.42:1)
  }
  function actor(id,p,size,model,ride,phase){
    if(ride){
      ridePose(model,ride,phase)
      const yaw=model.root.rotation.y
      put(ride===1?cycles:taxis,p.x,p.y,p.z,yaw,size,size,size)
      put(shadows,p.x+.04,.254,p.z,yaw,size,1,size*2.3)
      return
    }
    const y=max(.326,p.y-.074)
    put(metal,p.x,y,p.z,0,size,1,size)
    put(pegs,p.x,y+.065,p.z,0,size,1,size,inks[id])
    const scale=size*(1.55+min(.6,(y-.32)*.8))
    put(shadows,p.x+.1,.254,p.z-.052,0,scale,1,scale)
  }
  function finish(){flush(metal);flush(pegs);flush(shadows);flush(cycles);flush(taxis)}
  return {reset,begin,actor,finish}
}
