// One travelling shop crew for the entire city. The animation clock belongs
// to the turn player. All poses are functions of the supplied progress.
import * as T from 'three'
import {Batch,Frame} from './cityGeometry.js'
const {PI,sin,cos,min,max}=Math
const navy='#12324a',blue='#167997',jade='#008471',orange='#ff5821',crimson='#bc102f'
const yellow='#ffb112',bright='#ffe25a',ivory='#fff1c8',skin='#ffb276',leather='#823825'
const lerp=(a,b,u)=>a+(b-a)*u
const ease=(a,b,t)=>{const u=min(1,max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
const pulse=(t,k,w=.04)=>max(0,1-Math.abs(t-k)/w)
const windowAt=(t,a,b,w)=>ease(a,a+w,t)*(1-ease(b-w,b,t))
const visible=(mesh,k)=>mesh.scale.setScalar(max(.00005,k))

// Rigid pieces share one skeleton and draw call. Each vertex belongs to
// exactly one joint. Bind in local space before placing the rig in the city.
function rig(scene){
  const batch=new Batch(),joints=[],spans=[]
  const part=(parent,paint)=>{
    const joint=new T.Bone(),id=joints.push(joint)-1,lo=batch.size
    if(parent)parent.add(joint)
    paint?.(new Frame(batch))
    if(batch.size>lo)spans.push([id,lo,batch.size])
    return joint
  }
  const root=part(null)
  function bind(){
    const init=batch.mount(new T.Group(),'戏班')
    const geo=init.geometry,n=batch.size*4
    const indices=new Uint16Array(n),weights=new Uint8Array(n)
    for(const [id,lo,hi] of spans)for(let i=4*lo;i<4*hi;i+=4){
      indices[i]=id;weights[i]=255
    }
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
    geo.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true))
    init.material.side=T.DoubleSide
    const mesh=new T.SkinnedMesh(geo,init.material)
    mesh.name='西关工匠 · 吊装与交铺'
    mesh.frustumCulled=false;mesh.visible=false
    mesh.add(root);mesh.bind(new T.Skeleton(joints))
    scene.add(mesh)
    return mesh
  }
  return {part,root,bind}
}

function worker({part,root},side){
  const hat=side>0?bright:yellow,shirt=side>0?jade:blue
  const doll=part(root,f=>f.drum(0,-.009,0,.229,.015,.167,navy,14))
  const body=part(doll,f=>{
    f.drum(0,.196,0,.192,.35,.14,shirt,10,.86)
    f.box(0,.196,.106,.265,.274,.073,orange)
    f.box(0,.164,.149,.261,.044,.018,ivory)
    f.box(0,.082,.132,.297,.069,.062,navy)
    f.box(0,.086,.166,.088,.051,.019,yellow)
    for(const d of [-1,1])f.box(.091*d,.26,.15,.041,.181,.028,bright)
    f.drum(0,.353,0,.127,.075,.115,ivory)
  })
  const head=part(body,f=>{
    f.drum(0,.012,0,.249,.252,.233,skin,14,1.064)
    f.drum(0,-.137,0,.183,.054,.179,skin,14,1.35)
    f.blob(0,.056,-.091,.279,.206,.186,navy)
    for(const d of [-1,1]){
      f.blob(.237*d,-.024,.011,.054,.075,.051,skin)
      f.blob(.094*d,-.003,.218,.031,.052,.028,navy)
      f.blob(.103*d,.012,.235,.009,.011,.009,ivory)
      f.blob(.153*d,-.057,.189,.037,.018,.013,'#ff7659')
      f.rod([.046*d,-.078,.225],[0,-.091,.231],.011,leather,6)
    }
    // Rolled brim, a contrasting ridge and front lamp read at small sizes.
    f.drum(0,.109,.037,.317,.047,.307,hat,16)
    f.drum(0,.158,0,.286,.087,.269,hat,16,.965)
    f.drum(0,.24,0,.278,.084,.26,hat,16,.756)
    f.drum(0,.304,0,.212,.052,.202,hat,16,.45)
    f.box(0,.33,0,.079,.049,.259,hat)
    f.box(0,.224,.255,.116,.122,.038,navy)
    f.box(0,.225,.281,.073,.077,.019,ivory)
  })
  const limbs=[-1,1].map(d=>{
    const leg=part(doll,f=>{
      f.drum(0,-.105,0,.078,.21,.087,navy,8)
      f.box(0,-.224,.032,.162,.117,.26,leather)
      f.box(0,-.28,.036,.17,.041,.266,navy)
    })
    const arm=part(body,f=>{
      f.drum(0,-.079,0,.081,.192,.083,shirt,8,.94)
      f.drum(0,-.165,0,.081,.059,.082,bright,8)
      f.drum(0,-.222,0,.069,.086,.076,skin,8)
      f.blob(0,-.288,0,.091,.093,.088,ivory)
    })
    return {d,leg,arm}
  })
  const hammer=part(limbs[0].arm,f=>{
    f.rod([0,-.281,-.087],[0,-.287,.291],.033,leather,8)
    f.box(0,-.296,.299,.119,.242,.114,navy)
    f.box(0,-.417,.299,.141,.059,.147,'#adc8da')
    f.box(0,-.226,.296,.128,.044,.13,yellow)
  })
  return (x,y,z,scale,yaw,stride,step,reach,hit,tool,nod)=>{
    doll.position.set(x,y,z)
    visible(doll,scale);doll.rotation.y=yaw
    body.position.y=.299+.036*Math.abs(sin(step))*stride-.044*hit
    body.rotation.x=.115*stride+.186*hit+.043*nod
    head.position.set(0,.55,.011)
    head.rotation.x=-.353+.136*hit+.083*nod
    head.rotation.y=side*.18-.22*yaw
    for(const {d,leg,arm} of limbs){
      leg.position.set(d*.095,.30,0);leg.rotation.x=.53*d*sin(step)*stride
      arm.position.set(d*.181,.295,0)
      arm.rotation.z=d*(.159+.167*reach)
      arm.rotation.x=tool&&d<0?-2.59+1.78*hit:
        lerp(-.39*d*sin(step)*stride,-1.35,reach)
    }
    visible(hammer,tool?1:0)
  }
}
function trolley({part,root}){
  const cart=part(root,f=>{
    f.box(0,.193,0,.672,.066,.35,navy)
    f.box(0,.267,0,.617,.126,.322,orange)
    for(const d of [-1,1]){
      f.rod([-.24,.208,.14*d],[-.515,.41,.14*d],.027,navy,7)
      f.rod([-.515,.41,.14*d],[-.626,.41,.14*d],.034,leather,7)
      for(let j=0;j<2;j++)f.box(.125*d,.37+.082*j,0,.232,.074,.211,j?ivory:'#e5763f')
    }
  })
  const wheels=[-1,1].map(d=>[d,part(cart,f=>{
    for(let j=0;j<12;j++){
      const a=j*PI/6,b=a+PI/6
      f.rod([.106*sin(a),.106*cos(a),0],[.106*sin(b),.106*cos(b),0],.032,navy,6)
    }
    f.box(0,0,0,.185,.029,.031,ivory)
    f.blob(0,0,.025,.041,.041,.032,yellow)
  })])
  return (x,k)=>{
    visible(cart,k)
    cart.position.set(x,.274,1.69)
    for(const [d,w] of wheels){w.position.set(d*.218,.133,.175);w.rotation.z=-x/.133}
  }
}
function equipment({part,root}){
  const scaffold=part(root,f=>{
    for(const d of [-1,1]){
      for(const z of [.898,1.369])f.rod([1.015*d,0,z],[1.015*d,1,z],.027,yellow,6)
      for(let j=0;j<4;j++){
        f.rod([d*1.016,j*.23,.899],[d*1.016,(j+1)*.23,1.369],.019,ivory)
        f.rod([d*1.016,j*.23,1.369],[d*1.016,(j+1)*.23,.899],.019,orange)
      }
      for(let i=0;i<=6;i++)f.box(1.015*d,.143*i,.965,.085,.022,.719,navy)
    }
  })
  const deck=part(root,f=>{
    f.box(0,0,0,2.194,.088,.426,leather,1,ivory)
    for(let j=-6;j<=6;j++)f.box(j*.167,.003,.219,.16,.098,.044,j%2?yellow:navy)
  })
  const caution=part(root,f=>{
    for(const d of [-1,1]){
      f.box(d*.62,.046,0,.262,.079,.326,navy)
      f.box(d*.62,.27,0,.072,.429,.079,ivory)
      f.blob(d*.62,.503,0,.08,.08,.079,orange)
    }
    f.box(0,.283,0,1.603,.215,.084,crimson)
    for(let j=-4;j<=4;j++)f.rod([j*.16-.063,.179,.047],[j*.16+.063,.389,.047],.047,ivory)
  })
  const tower=part(root,f=>{
    for(const d of [-1,1])f.box(d*.126,.5,0,.069,1,.138,yellow)
    for(let j=0;j<9;j++){
      const x=(j%2?1:-1)*.121
      f.rod([x,j/9,0],[-x,(j+1)/9,0],.023,orange)
    }
  })
  const boom=part(root,f=>{
    f.box(-.033,0,0,2.957,.151,.189,yellow)
    f.box(.835,.143,0,.365,.275,.233,navy)
    f.box(.836,.146,.124,.263,.182,.023,'#9ff6fc')
    f.box(1.486,-.051,0,.387,.236,.284,orange)
    f.rod([-1.503,.093,0],[-.488,.38,0],.033,leather)
    f.rod([.699,.093,0],[-.488,.38,0],.033,leather)
    f.box(-.488,.183,0,.074,.373,.093,yellow)
    for(let i=0;i<6;i++)f.box(i*.299-1.313,0,.099,.139,.152,.009,navy)
  })
  const cable=part(root,f=>f.box(0,-.5,0,.029,1,.03,navy))
  const sling=part(root,f=>{
    f.box(0,.025,0,.249,.169,.153,orange)
    f.box(0,.029,.083,.076,.174,.016,navy)
    for(const d of [-1,1]){
      f.rod([0,-.032,0],[d*.716,-.341,0],.021,navy,6)
      f.box(d*.716,-.341,0,.142,.096,.104,yellow)
    }
  })
  return (p,remove,k,tall,deckY,x,y,z)=>{
    const rig=windowAt(p,.08,.846,.142)
    visible(caution,windowAt(p,.026,.885,.12))
    caution.position.set(0,.263,1.932)
    scaffold.position.set(0,.206,0)
    scaffold.scale.set(rig,.001+rig*(deckY+.268),rig)
    visible(deck,rig);deck.position.set(0,.206+rig*(deckY-.206),1.159)
    visible(boom,rig);boom.position.set(0,.206+rig*(tall-.206),.972)
    tower.position.set(1.119,.206,.97)
    tower.scale.set(rig,.001+rig*(tall-.206),rig)
    const wire=windowAt(p,remove?.214:.266,remove?.687:.724,.059)
    const anchor=lerp(tall-.217,y+.35,wire)
    visible(sling,wire);sling.position.set(x,anchor,z+.805)
    cable.position.set(x,tall,.982)
    const dz=z+.805-.982,len=tall-anchor
    cable.scale.set(wire,Math.hypot(len,dz)*wire,wire)
    cable.rotation.x=-Math.atan2(dz,len)
    if(k===0){visible(cable,0);visible(sling,0)}
  }
}
function opening({part,root}){
  const key=part(root,f=>{
    const pos=j=>[-.24+.156*cos(j*PI/8),.156*sin(j*PI/8),0]
    for(let i=0;i<16;i++)f.rod(pos(i),pos(i+1),.056,bright,8)
    f.box(.115,0,0,.524,.094,.105,yellow,1,bright)
    f.box(.344,-.081,0,.101,.198,.112,yellow)
    f.box(.173,-.07,0,.075,.164,.112,yellow)
    f.box(.136,.033,.053,.414,.022,.014,ivory)
  })
  const cloth=[-1,1].map(d=>[d,part(root,f=>{
    for(let i=0;i<6;i++){
      const x=d*(.079+i*.158),z=i%2?.046:0
      f.box(x,0,z,.166,.465,.089,i%2?'#ed2427':crimson)
      f.box(x,-.18,z+.022,.162,.039,.064,bright)
    }
    f.blob(d*.084,0,.088,.137,.109,.098,yellow)
  })])
  return (p,sale,width)=>{
    const slide=ease(.372,.628,p), k=windowAt(p,.204,.757,.163)
    key.position.set((sale?-1:1)*lerp(-.683,.683,slide),1.464+.458*sin(slide*PI),1.426)
    key.rotation.set(-.52,.073+.81*sin(PI*slide*2),.273+.277*sin(slide*PI))
    visible(key,1.2*k)
    const show=sale?0:windowAt(p,.023,.832,.133),s=ease(.541,.797,p)
    for(const [d,c] of cloth){
      c.position.set(d*width*.5*s,.975,1.013)
      c.scale.set(max(.001,width*.525*(1-s)*show),show,show)
    }
  }
}
function flare({part,root}){
  const flecks=Array.from({length:16},(_,i)=>part(root,f=>{
    if(i%2===0){
      f.rod([-.113,0,0],[.113,0,0],.021,bright)
      f.rod([0,-.126,0],[0,.126,0],.024,ivory)
    }else f.blob(0,0,0,.066,.111,.034,i%3?yellow:crimson)
  }))
  const dust=Array.from({length:10},(_,i)=>part(root,f=>f.blob(0,0,0,.182,.144,.129,i%2?'#ffeec9':'#d2bc9e')))
  return (p,start,y,impact,base)=>{
    for(const [j,f] of flecks.entries()){
      const t=ease(start+j%3*.014,1,p),theta=PI*j/15
      f.position.set((.483+1.136*t)*cos(theta),y+(.92*t+.33)*sin(theta)-.373*t*t,.357+.413*(j%3))
      f.rotation.set(-.42,0,t*PI*(j%2?2:1))
      visible(f,1.23*sin(PI*t))
    }
    for(const [j,d] of dust.entries()){
      const t=ease(impact+j%3*.015,impact+.226,p)
      d.position.set((j-4.5)*(.183+.12*t),base+t*(.209+.107*(j%3)),.911+.163*t)
      visible(d,1.15*sin(PI*t))
    }
  }
}

export const bandHeight=.156, storeyHeight=.617
export const addition=level=>min(1,level)*bandHeight+max(0,level-1)*storeyHeight

export function createCrew(scene,paintFloor){
  const rigging=rig(scene)
  const porter=worker(rigging,-1),joiner=worker(rigging,1)
  const cart=trolley(rigging),site=equipment(rigging),reveal=opening(rigging),scatter=flare(rigging)
  const prefab=rigging.part(rigging.root,paintFloor)
  const mesh=rigging.bind()
  const hide=()=>{mesh.visible=false}
  function pose(tile,roof,work,p){
    const {cornice,width}=roof,{from,to,before,after,type}=work
    mesh.visible=p>0&&p<1
    mesh.position.set(tile.bx,0,tile.bz)
    mesh.rotation.y=tile.angle
    const construction=type==='upgrade'||type==='restore'||type==='demolish'
    const remove=type==='demolish',sale=type==='sell'
    const low=min(from,to),high=max(from,to)
    const base=cornice+addition(low),cap=cornice+addition(high)
    const enter=ease(.015,.236,p),leave=ease(.748,.99,p)
    const stride=1-enter+leave, n=windowAt(p,.008,.995,.095)
    const close=n*(1-.17*stride)
    let amount,level,owner,roofHeight,shine,sign
    if(construction){
      // Jack the existing roof clear. The module moves under the eaves on
      // two bridles; when seated it swaps with the persistent storey.
      const installed=remove?p<.41:p>=.679
      const lift=remove?1-ease(.546,.755,p):ease(.222,.444,p)
      const opening=windowAt(p,.215,.753,.133)
      const travel=remove?ease(.41,.705,p):1-ease(.32,.679,p)
      const rail=ease(0,.72,travel),hoist=ease(.71,1,travel)
      const module=remove?p>=.41&&p<.732:p<.679&&p>.25
      const size=module?windowAt(p,.25,.732,.068):0
      const x=-.548*rail,y=lerp(base+.104*sin(PI*rail),1.906,hoist),z=rail*1.658
      prefab.position.set(x,y,z)
      prefab.rotation.y=-.108*rail
      prefab.scale.set((width-.063)*size,storeyHeight*size,1.422*size)
      const deck=base-.749
      const deckMotion=windowAt(p,.08,.846,.142)
      site(p,remove,size,cap+1.217,deck,x,y+storeyHeight,z)
      reveal(0,true,width)
      const stops=remove?[.32,.42]:[.40,.53,.64]
      const hit=max(...stops.map(k=>pulse(p,k,.048)))
      const cartX=-.272-(1-enter+leave)*1.82
      cart(cartX,close)
      porter(cartX-.789,.268,1.612,close*1.05,1.065,stride,39*p,1,0,false,sin(p*PI*10))
      // Lift the carpenter along the outer rail, leaving the façade clear.
      joiner(.841+(1-enter+leave)*1.595,.278+deckMotion*(deck-.022),1.315,close*1.024,-.384,
        stride,p*36,.431,hit,true,sin(p*PI*9))
      level=installed?high:low
      owner=after;amount=level
      roofHeight=lerp(addition(low),addition(high),lift)+.252*opening
      sign=1-.96*windowAt(p,.184,.832,.137)
      shine=remove?0:windowAt(p,.699,1,.116)
      scatter(p,remove?1.01:.72,cap+.412,remove?.474:.675,base)
    }else{
      const slide=ease(.466,.733,p),handover=sin(PI*ease(.282,.699,p))
      visible(prefab,0);site(0,false,0,0,0,0,0,0);cart(0,0)
      const reach=.35+.61*handover
      for(const [i,person] of [porter,joiner].entries()){
        const d=i?1:-1
        person(d*(.702+1.576*stride),.273,1.425,close*1.069,-d*.704,stride,p*37,reach,0,false,sin(p*7*PI))
      }
      reveal(p,sale,width)
      const exchange=p<.545
      amount=lerp(from,to,slide);level=exchange?from:to
      owner=exchange?before:after
      roofHeight=addition(amount)
      sign=exchange?1-ease(.205,.544,p):ease(.544,.763,p)+.18*sin(PI*ease(.643,.89,p))
      shine=sale?0:windowAt(p,.598,.989,.14)
      scatter(p,sale?1.1:.627,cap+.406,1.04,base)
    }
    return {amount,level,owner,roofHeight,shine,sign,finished:p>=.815}
  }
  return {pose,hide}
}
