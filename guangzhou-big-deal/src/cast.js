// 发围喇 · Wardrobe and movement. Local origin between the soles, front +Z.
// Individually cut suits and street clothes, skinned onto one moving rig.
// Clothing patterns below use millimetres in a neutral standing bind pose.
import * as T from 'three'
import {createHead,complexion} from './castHeads.js'

const {sin,cos,abs,PI,min,max,pow,sqrt,atan2,acos}=Math, TAU=PI*2
const sat=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=x=>{x=sat(x);return x*x*(3-2*x)}
const V=(...args)=>new T.Vector3(...args)
const shade=(c,k)=>new T.Color(c).multiplyScalar(k).getHex()
const outfits=[
  // shoulders, midriff, hips, height, tailoring palette, shoe
  [.972,1.01,1.01,1.744, 0xad515a,0x8d3b47,0x292935,0x3c2421],
  [.927,.87,.912,1.792,0x1351d8,0x09319b,0x243a59,0xf1ebd4],
  [1.048,1.025,1.035,1.788,0x232530,0x151623,0x292a36,0x1e1c20],
  [1.041,1.19,1.08,1.735,0x23232b,0x11111c,0x435063,0xd7dbdc],
  [.974,.913,.96,1.805,0xa1aab3,0x78818c,0x302e38,0xf3f4e8]
]
const gold=0xe0b368
function wardrobe(id,close) {
  if(!close||typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d')
  function rect(col,x,y,w,h) {g.fillStyle=col;g.fillRect(x,y,w,h)}
  rect('#ffffff',0,0,1024,1024)
  if(id===0){
    for(let x=8;x<1024;x+=16){
      rect('#d3cece',x-1,0,1.1,1024)
      rect('#f0e0d9',x+1,0,1.1,1024)
    }
  }
  for(let y=0;y<1024;y+=2){
    for(let x=y%4;x<1024;x+=4)rect('rgba(26,16,12,.048)',x,y,1.1,1)
  }
  rect('#ffffff',0,0,24,24)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  // Flat-color sampling must work in WebKit with a zero derivative.
  tex.anisotropy=1
  return tex
}
function fit(id,close) {
  const [shoulder,waist,hips,,base,trim,denim,shoe]=outfits[id]
  const formal=id===0||id===2,skin=complexion[id]
  const bones=[],seams=[],pos=[],indices=[],color=[],tex=[],joints=[],weights=[]
  function bone(parent,name,x,y,z=0) {
    const b=new T.Bone()
    b.name=name
    b.userData={id:bones.length,x,y,z}
    bones.push(b)
    const a=parent?.userData||{x:0,y:0,z:0}
    b.position.set((x-a.x)/1000,(y-a.y)/1000,(z-a.z)/1000)
    if(parent)parent.add(b)
    return b
  }
  const hip=bone(null,'pelvis',0,906)
  const chest=bone(hip,'thorax',0,965,-2)
  const sides=[-1,1].map(s=>{
    const side=s===1?'left':'right'
    const x=s*92*hips,ax=s*191*shoulder
    const thigh=bone(hip,side+'_thigh',x,906)
    const leg=bone(thigh,side+'_shin',x,489)
    const foot=bone(leg,side+'_shoe',x,72)
    const upper=bone(chest,side+'_sleeve',ax,1443,-7)
    const lower=bone(upper,side+'_forearm',ax,1130,-7)
    const hand=bone(lower,side+'_hand',ax,868,-7)
    return {s,thigh,leg,foot,upper,lower,hand}
  })
  const tint=new T.Color()
  function point(b,x,y,z,c,light=1,u=.011,v=.989,extra=null) {
    const a=b.userData
    pos.push((a.x+x)*.001,(a.y+y)*.001,(a.z+z)*.001)
    tint.setHex(c).multiplyScalar(light)
    color.push(tint.r,tint.g,tint.b)
    tex.push(u,v)
    joints.push(a.id,extra?extra[0].userData.id:0,0,0)
    const w=extra?extra[1]:0
    weights.push(1-w,w,0,0)
    return pos.length/3-1
  }
  function panel(b,nu,nv,fn,seam=false) {
    const start=pos.length/3
    for(let r=0;r<=nv;r++){
      for(let k=0;k<=nu;k++){
        const i=point(b,...fn(k/nu,r/nv,r,k))
        if(r&&k)indices.push(i-nu-2,i-nu-1,i-1,i-1,i-nu-1,i)
      }
      if(seam)seams.push([start+r*(nu+1),start+r*(nu+1)+nu])
    }
  }
  // Rotation around +Y. Cross-sections may be offset for a cuff or shoe.
  function form(b,c,rows,detail=20,opt={}){
    const {knit=false,soft=0,powr=1,blend,flat=false}=opt
    const n=close?detail:max(5,Math.round(detail*.46))
    const start=pos.length/3
    panel(b,n,rows.length-1,(u,v,r)=>{
      const [y,rx,rz=rx,cZ=0,br=1,cX=0]=rows[r]
      const a=(u-.5)*TAU,x=sin(a),z=cos(a)
      const f=soft*(.46*sin(7*a+1.9*sin(y*.026))+.34*sin(11*a-.012*y)+.32*sin(4*a+.066*y))
      const t=powr===1?1:1/pow(pow(abs(x),powr)+pow(abs(z),powr),1/powr)
      const ripple=t*(1+f)
      const albedo=typeof c==='function'?c(y,a):c
      const ax=rx*x*ripple+cX
      const az=rz*z*ripple+cZ
      const shading=(flat?1:.95+.05*z*z)*br*(1+f*3.3)
      return [ax,y+soft*102*sin(2*a+.016*y),az,albedo,shading,knit?u:.011,knit?.017+v*.94:.989,blend?blend(y):null]
    },true)
    const last=start+(rows.length-1)*(n+1)
    for(let k=1;k<n-1;k++){
      indices.push(start,start+k+1,start+k,last,last+k,last+k+1)
    }
  }
  function oval(b,x,y,z,rx,ry,rz,c,n=12){
    const rings=close?max(4,n*.55|0):3
    form(b,c,Array.from({length:rings+1},(_,i)=>{
      const a=PI*(i/rings-.5),w=max(.003,cos(a))
      return [y+ry*sin(a),rx*w,rz*w,z,.91+.1*sin(a),x]
    }),n)
  }
  // Anatomical base. The throat widens over the clavicles and stays tied
  // to the moving breastbone under the shirt.
  const neck=[1,.94,1.018,1.105,.954][id]
  form(chest,skin,[[494,82*neck,69,-2,.86],[516,72*neck,64,0,.91],[552,58*neck,56,4,.84],[592,54*neck,53,8,.76],[625,60*neck,59,12,.62],[660,68*neck,65,15,.62]],26,{soft:.013})
  const zshape=id===3?1.11:id===1?.94:1
  const rows=[
    [formal?-139:-92,191*hips,(formal?167:144)*max(waist,.96),-3,.78],
    [formal?-131:-85,192*hips,(formal?166:145)*max(waist,.96),-3,1.04],
    [formal?-39:-52,189*hips,143*max(waist,.96),-4,1],
    [-24,187*hips,141*max(waist,.96),-3,.96],
    [4,179*max(hips,waist),134*max(waist,.96),0,.91],
    [31,169*max(hips*.951,waist),121*max(waist,.95),0,.95],
    [52,165*waist,119*waist,0,1.03],
    [103,159*waist,116*waist,1,.98],
    [161,155*waist,114*waist,4,1],
    [224,160*waist,116*waist,3,.98],
    [278,170*shoulder,119*zshape,1,.99],
    [336,178*shoulder,124*zshape,0,1],
    [398,188*shoulder,127*zshape,-1,1],
    [438,195*shoulder,124*zshape,-5,1],
    [473,203*shoulder,112*zshape,-8,1],
    [495,205*shoulder,101,-9,1.05],
    [510,190*shoulder,92,-6,1],
    [526,139*shoulder,82,-3,.94],
    [539,93*neck,74,0,.89],
    [545,67*neck,62,0,.81]
  ]
  const radius=y=>{
    let i=1
    while(i<rows.length-1&&rows[i][0]<y)i++
    const a=rows[i-1],b=rows[i]
    const t=sat((y-a[0])/(b[0]-a[0]))
    return [1,2,3].map(k=>mix(a[k],b[k],t))
  }
  const front=(x,y)=>{
    const [w,d,z]=radius(y)
    return z+d*sqrt(max(.036,1-(x/w)**2))
  }
  const join=y=>[hip,ease((104-y)/197)]
  form(chest,base,rows,56,{knit:close,soft:formal?.007:.022,blend:join})
  // A patch follows the curvature of the chest, with layered relief.
  function patch(c,knots,gap=4,n=10,light=1){
    panel(chest,close?n:3,knots.length-1,(u,v,i)=>{
      const [y,l,r,roll=0,dy=0]=knots[i]
      const x=mix(l,r,u),yy=y+dy*u
      const inset=id===2?ease((yy-542)/13)*10:0
      return [x,yy,front(x,yy)+gap+roll*sin(u*PI)-inset,c,light*(1-.079*pow(u,6)),.011,.989,join(y)]
    })
  }
  if(formal) {
    const ivory=id===0?0x8392ae:0xf5f1e8,collar=id===0?0xabbbd2:0xfffcf4
    // Shirt, pointed collar, lapel roll and jacket closure.
    patch(ivory,[[126,-1,1],[166,-9,10],[197,-22,22],[305,-48,46],[402,-66,66],[459,-70,70],[495,-69,68],[528,-67,67],[538,-62,62]],4)
    if(id===0){
      for(let s of [-1,1]){
        for(let i=0;i<8;i++){
          const l=4+i*7
          patch(i%2?0xd2d8e7:0x40547c,[[260,s*l*.46,s*(l*.46+2)],[410,s*l,s*(l+2)],[488,s*l,s*(l+2)],[530,s*(l+1),s*(l+3)]],7,2)
        }
      }
    }
    if(id===0){
      form(chest,ivory,[[519,74,73,3,.79],[536,73,72,4],[546,71,68,5],[552,67,65,5,.94]],34)
      patch(ivory,[[507,-55,55],[527,-54,54],[537,-49,49],[549,-39,39]],6)
    }
    if(id===0){
      patch(0x182746,[[163,-21,21],[220,-28,28],[330,-24,24],[412,-17,17],[484,-15,15]],9,12)
      for(let k=0;k<6;k++){
        const y=204+k*44,w=(k<3?24:18)
        patch(0x5d79a6,[[y,-w,w,1,28],[y+11,-w,w,1,28]],11)
        patch(0xa3b6c4,[[y+14,-w,w,1,28],[y+16,-w,w,1,28]],12)
      }
      patch(0x223251,[[463,-13,13,4],[486,-25,25,8],[510,-21,21,4]],14)
      patch(0x4a668c,[[475,-16,16,6,20],[483,-16,16,6,20]],17)
    }else {
      patch(shade(skin,.78),[[470,-2,2],[486,-11,11],[514,-31,31],[531,-45,45],[539,-50,50],[545,-52,52],[549,-53,53],[555,-53,53]],6)
      for(let k=0;k<3;k++)oval(chest,0,259+k*65,front(0,259+k*65)+5,4.7,4.7,2,0xded9d3)
    }
    for(let s of [-1,1]){
      patch(collar,[[429,s*49,s*51],[477,s*(id===0?24:17),s*65,2],[511,s*(id===0?11:28),s*66,1],[531,s*39,s*65],[544,s*48,s*65],[548,s*53,s*60],[552,s*55,s*57]],13,7)
      const lapel=shade(base,1.25)
      const lip=[[112,s*2,s*3],[219,s*19,s*51,2],[330,s*42,s*94,4],[409,s*57,s*136,4,-6],[438,s*61,s*94,5]]
      patch(trim,lip,7,8)
      patch(lapel,lip.map(([y,a,b,d,e])=>[y+2,a,b-3*s,d,e]),10,8)
      patch(shade(base,.98),[[420,s*58,s*91,4],[458,s*65,s*123,4,2],[497,s*66,s*102,2],[526,s*63,s*88],[537,s*64,s*72]],10,8)
      if(close){
        patch(trim,[[32,s*71,s*149,1,8],[56,s*70,s*150,2,8]],5)
        patch(shade(base,1.125),[[38,s*71,s*149,1,8],[57,s*70,s*150,1,8]],7)
      }
    }
    patch(trim,[[-129,-14,-8],[-35,-6,-3],[4,-3,0],[99,-2,0],[142,-2,1]],5,3)
    patch(trim,[[324,84,151,0,7],[342,84,151,0,7]],4,8)
    patch(id===0?0xf2c4a8:0xf7efdc,[[341,91,142,2,7],[355,99,138,2,8],[370,124,126,0,0]],8)
    for(let k=0;k<2;k++){
      const y=45+k*84
      oval(chest,4,y,front(4,y)+9,10,10,4,0x25222b)
      if(close)oval(chest,4,y,front(4,y)+12,6,6,3,id===0?gold:0x534741)
    }
    if(id===0){
      // Tiny enamel seven-spotted lapel badge.
      const z=front(-83,427)+15
      oval(chest,-83,427,z,12,13,6,0x8a2329)
      if(close)for(let j=0;j<7;j++)oval(chest,-83+(j>0?7*sin(TAU*j/6):0),427+(j>0?8*cos(TAU*j/6):0),z+5.5,1.67,1.72,1,0x181625,6)
    }
  }else {
    const w=neck*76
    form(chest,trim,[[523,w+4,79,1,.83],[536,w+2,77,1],[544,w-2,74,1],[548,w-6,69,0],[549,w-13,63,0,.77]],32,{soft:.006})
    form(chest,base,[[521,w+5,81,1],[524,w+4,80,1]],32)
    if(id===1){
      // Blue cotton with Nansha harbour sun & wave embroidery.
      const z=front(92,383)+6
      oval(chest,92,383,z,16,16,5,0xffbf2b)
      for(let i=0;i<(close?3:1);i++)patch(i%2?0xffd14b:0xe1eeec,[[354+i*8,65,113,0,4],[358+i*8,66,111,0,4]],9)
    }
    if(id===3||id===4){
      const mark=id===3?0xefe6cf:0x526375
      const x=id===4?93:80
      patch(trim,[[361,x-33,x+33],[391,x-33,x+33]],5)
      if(close)for(let j=0;j<11;j++){
        const a=x-27+j*5
        patch(j===0?0xe59f45:mark,[[372,a,a+3],[378+(j%3)*2,a+2,a+5]],8,1)
      }
    }
  }


  // Pants: the gusset closes the top while the cuffs track the shins.
  form(hip,denim,[[-102,111*hips,79,-12,.74],[-84,154*hips,100,-9,.93],[-42,162*hips,108,-6],[5,159*hips,104,-6],[33,148*hips,92,-3]],24,{soft:.016})
  for(const {s,thigh,leg,foot,upper,lower,hand} of sides){
    const legSkin=y=>y< -235?[leg,ease((-y-348)/138)]:[hip,ease((y+158)/178)]
    const pants=[
      [-793,62,65,-6,.66],[-784,62,65,-6,.91],[-771,61,65,-3,1.1],
      [-760,57,65,0,.85],[-735,61,68,-2,1.02],[-693,60,68,-4],
      [-594,68,75,-9],[-520,71,80,-8],[-473,69,77,-1,.94],
      [-441,70,75,1,.93],[-426,72,80,4,1.06],[-418,70,76,5,1],
      [-396,73,76,4,.97],[-353,74,77,2,1.01],[-279,79,84,1],
      [-186,85,89,1],[-110,formal?82:89,formal?86:100,-2,1,-9*s],[-60,86,91,-4,.97,-14*s],[-12,78,87,-5,.86,-21*s],[18,61,70,-3,.78,-25*s]
    ]
    for(const row of pants){
      const thighWidth=1+(hips-1)*ease((row[0]+550)/420)
      row[1]*=thighWidth
      row[2]*=thighWidth
    }
    form(thigh,denim,pants,24,{soft:formal?.015:.022,blend:legSkin,knit:close})
    // Distinct soles, welt and raised instep.
    const sole=formal?0x1b1517:id===3?0xe6c394:0xfaf8f2
    const shoeShade=shade(shoe,.75)
    form(foot,sole,[[-72,51,125,61,.54],[-69,56,128,61,.94],[-53,57,129,61],[-48,54,127,61,1.07]],22,{powr:2.66})
    form(foot,shoe,[[-51,55,127,61,.87],[-40,56,128,61,.97],[-26,55,126,60],[-14,53,111,47],[2,50,82,19],[32,51,65,2],[50,52,59,-3,.86]],26,{powr:2.46})
    if(close){
      for(let j=0;j<5;j++)oval(foot,0,15-j*8,67+j*13,33-j,3,4,formal?shoeShade:shade(sole,.69),10)
      if(!formal){
        for(let j=0;j<3;j++)oval(foot,s*53,-27,15+16*j,4,17,5,base,10)
        form(foot,trim,[[-54,57,129,61],[-50,57,129,61]],24,{powr:2.7})
      }
    }
    // Two-bone weighting gives the elbow its own volume through the bend.
    const armSkin=y=>y>0?[chest,.5*ease(y/57)]:[lower,ease((-y-265)/97)]
    const sleeve=[
      [-584,26,32,0,.9],[-559,27,32],[-526,30,35],[-462,37,44],
      [-396,44,48,3],[-357,45,50,0],[-324,42,44,-6,.96],
      [-305,43,46,-5],[-268,43,48,-1],[-202,49,55,1],[-150,52,57],[-105,56,61]
    ]
    if(!formal)form(upper,skin,sleeve,22,{blend:armSkin,soft:.006})
    const fabric=formal?[
      [-565,43,47,1,.84],[-560,44,48],[-529,44,49],[-503,47,52,0,1.03],[-462,45,52],
      [-396,50,55],[-354,53,60,-4,.94],[-338,51,58,-5,.88],[-319,56,62,-6],
      [-305,53,56,-4],[-284,54,57],[-228,57,62],[-182,60,65]
    ]:[[-184,63,68,1,.83],[-178,63,68,1,.98],[-166,63,68,1,1.05]]
    fabric.push([-130,64,69],[-73,67,72],[-39,68,77,0,1,-4*s],[-6,66,80,0,1,-10*s],[17,61,77,0,1,-16*s],[32,50,62,0,1,-24*s],[44,30,38,0,.99,-29*s],[47,8,10,0,.98,-34*s])
    form(upper,base,fabric,26,{blend:armSkin,knit:close,soft:.026})
    if(formal){
      form(lower,0xf4f2f2,[[-267,36,40],[-262,38,41],[-240,39,42]],20)
      if(close)for(let i=0;i<3;i++)oval(lower,s*44,-240+i*14,-13,4,5,6,trim,10)
    }else{
      if(id===1)form(upper,0xffd148,[[-177,65,70],[-170,65,70]],22)
      if(s===1){
        const strap=id===1?gold:trim
        form(lower,strap,[[-251,33,39],[-226,35,40]],16)
        oval(lower,34,-238,4,9,21,21,0x313a4c)
        if(close)oval(lower,41,-238,4,3,16,16,0x162030)
      }
    }
    // Palm and thumb stay visible at both LODs.
    form(hand,skin,[[-87,20,37,-6,.86],[-76,23,44,-4],[-53,24,45,-2],[-33,25,42],[-15,24,36],[12,25,31]],18)
    form(hand,skin,[[-96,7,9,50,.84,-25*s],[-89,11,10,51,.96,-22*s],[-65,13,14,48,1,-16*s],[-41,17,17,36,1,-12*s],[-19,14,14,19,1,-9*s]],14)
    if(close){
      for(let k=0;k<4;k++){
        const z=(-35+20*k),h=[128,145,152,145][k]
        const curl=1-k*.12
        form(hand,skin,[[-h,5,5,z,.81,-28*s*curl],[-h+5,9,9,z,.95,-24*s*curl],[-h+23,9,9,z,.93,-9*s*curl],[-96,10,10,z,1,1*s],[-75,12,11,z,.96,2*s],[-66,9,10,z,.97,0]],12)
      }
    }else form(hand,skin,[[-142,9,31,-7,.8,-19*s],[-125,13,37,-5,1,-10*s],[-95,15,40,-6,1,1*s],[-69,19,42,-5]],10)
  }
  const geo=new T.BufferGeometry()
  for(const [key,array,n] of [['position',pos,3],['color',color,3],['uv',tex,2],['skinWeight',weights,4]]){
    geo.setAttribute(key,new T.Float32BufferAttribute(array,n))
  }
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const normal=geo.attributes.normal,na=V(),nb=V()
  for(const [i,j] of seams){
    na.fromBufferAttribute(normal,i).add(nb.fromBufferAttribute(normal,j)).normalize()
    normal.setXYZ(i,na.x,na.y,na.z)
    normal.setXYZ(j,na.x,na.y,na.z)
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:wardrobe(id,close),side:T.DoubleSide,roughness:.84})
  const body=new T.SkinnedMesh(geo,mat)
  body.name='tailoring-'+id
  body.add(hip)
  body.updateMatrixWorld(true)
  body.bind(new T.Skeleton(bones))
  body.frustumCulled=false
  return {body,hip,chest,sides}
}

export function createActor(id,close=false){
  if(!Number.isInteger(id)||!outfits[id])throw new RangeError('Invalid cast ID')
  const {body,hip,chest,sides}=fit(id,close)
  const face=createHead(id,close),head=face.root
  const root=new T.Group(),height=outfits[id][3]
  root.name='actor-'+id
  root.add(body)
  const scale=(height-.136)/1.64
  body.scale.setScalar(scale)
  head.scale.setScalar((close?.98:1.12)/scale)
  head.position.set(0,.677,.016)
  chest.add(head)
  const motion={walk:0,bid:0,win:0,lose:0,talk:0}
  let lastTime=-1
  function pose(t,mode='idle',strength=1){
    const a=sat(strength),dt=t-lastTime
    lastTime=t
    // Ease contiguous samples. When the host seeks or skips, apply the pose
    // immediately so a fast-forward cannot leave a stranded gesture.
    const blend=dt>0&&dt<.2?1-Math.exp(-21*dt):1
    for(const action in motion)motion[action]=mix(motion[action],action===mode?a:0,blend)
    const {walk:w,bid,win,lose,talk}=motion
    const phase=t*TAU*1.08, breath=sin(t*2.9+id),sway=sin(t*1.86+id*.4)
    const beat=sin(t*7.6+id),lift=win*.021*(1+beat)
    const quiet=1-w-bid-win-lose-talk
    const lean=quiet*[.009,-.029,-.015,.037,.021][id]
    const turn=quiet*[.058,-.082,.127,-.096,-.063][id]
    hip.position.set(.008*sway*(1-w)+.012*sin(phase)*w,.902-w*.035*cos(phase)**2+.002*breath+lift-.034*lose,0)
    chest.rotation.set(.019+.055*w+.146*lose-.073*win+.042*bid+.008*breath,turn+.028*sway-.15*w*cos(phase)+.12*bid+.041*talk*beat,lean+.011*breath+.05*bid+.05*lose,'YXZ')
    head.rotation.set(.006*breath+.018*sway+quiet*[.006,.031,-.018,.047,.024][id]+.225*lose-.112*win-.049*w+.064*beat*talk,-.82*turn+.065*sin(t*1.24+id)+.145*w*cos(phase)-.172*bid,-.68*lean+.016*sway+.035*beat*win-.092*lose-.045*bid,'YXZ')
    const voice=(.93*talk+.52*bid+.35*win)*abs(sin(t*12.5)*cos(t*4.63+.63))
    face.update(t,voice,undefined,.24+win*.86-lose*.72+.16*bid)
    for(const {s,thigh,leg,foot,upper,lower,hand} of sides){
      // Two-link analytic leg IK, sole at y=0 during the stance phase.
      const q=phase+(s===1?PI:0),half=cos(q),up=max(0,sin(q))
      const z=-.225*half*w+s*.036*(1-w)
      const drop=hip.position.y-.072-.107*up*w-lift
      const dir=atan2(z,drop),bend=acos(min(1,Math.hypot(z,drop)/.834))
      const spread=.022+.011*w
      thigh.rotation.set(-dir-bend,0,s*spread,'ZXY')
      leg.rotation.x=2*bend
      foot.rotation.set(dir-bend,s*(.106-.076*w),-s*spread)
      const offer=bid*(s<0?1:.16)
      const pocket=quiet*(s===(id%2?1:-1)?1:0)*[.49,.27,.67,.33,.52][id]
      const speak=talk*(s<0?.78:.45)*(.75+.25*sin(t*4.97+s))
      upper.rotation.set(.118+.21*pocket+.038*sway*s-.54*half*w-.63*offer-.32*speak-.33*win+.14*lose,
        -s*(.09+.81*pocket+.10*offer+.19*speak-.32*win),s*(.15+.12*pocket+(id===3?.043:0)+.017*breath+.28*offer+.21*speak+win*(2.22+.27*beat+.15*s)+.06*lose),'YXZ')
      lower.rotation.set(-.31-1.22*pocket+.026*breath-.28*w-.98*offer-.83*speak-.97*win+.19*lose,0,s*(.012+.12*offer-.34*pocket))
      hand.rotation.set(.084-.26*offer-.11*speak+.13*pocket,-s*(.032+.43*offer+1.31*speak),s*(-.04+.22*win+.11*beat*offer))
    }
  }
  function dispose(){
    root.removeFromParent()
    body.skeleton.dispose()
    body.geometry.dispose()
    body.material.map?.dispose()
    body.material.dispose()
  }
  pose(0)
  return {root,height,pose,dispose}
}

