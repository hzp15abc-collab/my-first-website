import * as T from 'three';

// Poses are in the local contact plane. The engine alone moves the fighter;
// these curves drive the pelvis and planted IK targets relative to that point.
const {PI, sin, cos, min, max, abs} = Math;
const TAU=2*PI, sat=x=>min(1,max(0,x));
function s(a,b,t){const x=sat((t-a)/(b-a));return x*x*(3-2*x)}
function pulse(t,a,b,c,d){return s(a,b,t)*(1-s(c,d,t))}
function blend(q,k,w) {
  if(w<=0)return;
  for(const key of Object.keys(k)){
    const src=q[key], target=k[key];
    if(src==null || w>=1){q[key]=target; continue}
    q[key]=typeof target==='number'?src+(target-src)*w:target.map((v,i)=>src[i]+(v-src[i])*w);
  }
}
const rhythms={nansha:4.8,liangguan:3.9,linghun:4.25,jiba:4.5,chaoluoming:5.3,kun:6.8,maoshen:6.15,baolong:4.95};
function stance(f,t) {
  const {id,state,stateTime:u}=f, p=t*(rhythms[id]||4.5)+(f.index||0)*1.5;
  const spring=id==='kun'||id==='maoshen', heavy=id==='jiba'||id==='liangguan';
  const bounce=(spring?.043:.024)*sin(p*2), sway=.036*sin(p), height=heavy?.954:.982;
  const q={
    hip:[sway,height+bounce,0],frontFoot:[.37,.1,-.14],backFoot:[-.39,.1,.14],
    frontHand:[.54+sway,1.54+bounce+.04*sin(p),-.11],backHand:[.29+sway,1.55+bounce+.04*cos(p),.2],frontElbowPole:[-.65,-1,-.60],backElbowPole:[-.58,-1,1.58],
    lean:.12+.026*cos(p),yaw:.65+.065*sin(p),headYaw:.76+.02*sin(p),
    headPitch:.045+.04*sin(p), headTilt:.018*cos(p),
    frontToe:0,backToe:0,frontFootYaw:1.47,backFootYaw:.84,spin:0
  };
  if(id==='linghun'){q.frontHand=[.60+sway,1.36+.05*sin(p),-.1];q.backHand=[.18,1.32-.05*cos(p),.26];q.lean=.085}
  if(id==='jiba'){q.backHand=[.21,1.43+.03*cos(p),.3];q.headPitch=.085;q.lean=.15}
  if(id==='nansha'){q.frontHand=[.51+sway,1.34+bounce,-.13];q.backHand=[.29,1.59+.05*cos(p),.14]}
  if(id==='liangguan'){q.yaw=.51+.05*cos(p);q.backHand=[.08,1.12+bounce,.29]}
  if(id==='chaoluoming'){q.frontHand=[.64+sway,1.49+bounce,.02];q.headTilt=.08*sin(p);q.yaw=.51+.16*sin(p)}
  if(id==='kun'){q.hip[1]-=.055;q.lean=.21+.05*cos(p);q.backHand=[.29,1.02+.095*cos(p),.32];q.frontHand=[.60,1.28+bounce,-.14]}
  if(id==='maoshen'){q.hip[1]-=.06;q.frontHand=[.6+sway,1.45+bounce,-.16];q.yaw=.83+.09*cos(p)}
  if(id==='baolong'){q.headTilt=.08+.03*sin(p);q.backHand=[-.065,1.13+.035*sin(p),.27];q.frontHand=[.55+sway,1.42+bounce,-.05]}
  // Alternating heel lift and weight transfer; stance phase moves against world velocity.
  if(state==='walk'){
    const v=f.vx*f.facing/100, stride=.257, cycle=TAU*u*abs(v)/(4*stride);
    const dir=v<0?-1:1,w=s(0,.09,u);
    const foot=(a,x,z)=>{
      const phase=(a/PI)%2;
      const offset=phase<1?1-2*phase:2*s(1,2,phase)-1;
      return [x+dir*stride*offset,.1+.135*max(0,-sin(a)),z];
    };
    blend(q,{hip:[.025*dir,.947-.045*cos(cycle*2),.042*sin(cycle)],frontFoot:foot(cycle,.28,-.14),backFoot:foot(cycle+PI,-.28,.14),
      frontToe:.16*max(0,-sin(cycle)),backToe:.16*max(0,sin(cycle)),
      yaw:.71-.15*dir*cos(cycle),lean:dir*.17,frontHand:[.51,.052*sin(cycle)+1.42,-.16],backHand:[.24,1.48-.04*cos(cycle),.2]},w);
  }
  if(f.crouching||state==='crouch')blend(q,{
    hip:[-.18,.525,.02],frontFoot:[.38,.1,-.16],backFoot:[-.49,.11,.18],lean:.44,
    frontHand:[.56,.92,-.12],backHand:[.36,1.08,.18],headPitch:-.12,yaw:.74
  },1);
  if(state==='jump'||(!f.onGround && f.attack)){
    const a=s(-650,-80,f.vy)*(1-s(410,750,f.vy));
    blend(q,{hip:[0,.915,0],frontFoot:[.21,.31+.37*a,-.16],backFoot:[-.49,.18+.24*a,.15],
      backToe:-.54,frontToe:-.24,lean:.145+.19*a,yaw:.48,headPitch:.14+.19*a,
      frontHand:[.46,1.72,-.13],backHand:[-.24,1.12,.34]},1);
  }
  if(state==='charge'){
    const lift=s(.04,.45,u), k=.013*sin(u*48), y=1.19-.17*lift;
    blend(q,{hip:[-.05,.91+k,0],frontFoot:[.47,.1,-.14],backFoot:[-.45,.1,.17],lean:.27-.34*lift,
      yaw:.53,headPitch:.25-.47*lift,frontHand:[.36+k,y,-.17],backHand:[-.18-k,y,.37]},s(0,.13,u));
  }
  if(state==='dodge'){
    const d=f._dodgeDirection*f.facing,w=pulse(u,0,.13,.29,.50);
    blend(q,{hip:[.1*d,.68,-.24],frontFoot:[.47,.11,-.25],backFoot:[-.42,.13,.13],
      frontHand:[.49*d+.09,1.24,-.25],backHand:[.35*d+.15,1.2,.07],
      lean:d*.64,yaw:1.28,headPitch:.19},w);
  }
  if(f.guarding||state==='block'){
    const low=f.crouching,k=state==='block'?1-s(.01,.22,u):0, h=low?.5:0;
    blend(q,{hip:[-.12-.08*k,.91-.38*Number(low),0],yaw:.83,lean:(low?.36:.18)-.16*k,headPitch:.19,
      frontHand:[.36-.14*k,1.72-h,-.055],backHand:[.29-.12*k,1.67-h,.12]},1);
  }
  if(state==='hurt'||state==='ko'){
    const k=1-s(.045,.38,u),h=s(0,.26,abs(f.vy||0)/520);
    blend(q,{hip:[-.06,.905+.05*h,0],lean:-.04-.42*k-.10*h,headPitch:-.36*k,headTilt:-.16*k,
      frontHand:[.32,1.20+.24*k,-.32],backHand:[-.35-.20*k,1.05+.22*k,.35],
      yaw:.16+.38*(1-k),frontFoot:[.37,.1+.22*h,-.12],backFoot:[-.42,.11+.14*h,.17]},1);
    if(state==='ko'){
      const down=s(.08,.49,u),rebound=.06*pulse(u,.48,.59,.61,.75);
      blend(q,{hip:[0,.195+rebound,0],lean:-1.49+.4*rebound,headTilt:-1.45,headPitch:-.08,headYaw:1.29,yaw:1.35,
        frontHand:[-.46,.145,-.53],backHand:[-.06,.14,.51],frontElbowPole:[.15,.2,-1.35],backElbowPole:[.23,.05,1.15],frontFoot:[.91,.12,-.16],backFoot:[.77,.145,.24],frontToe:1.35,backToe:.65},down);
    }
  }
  return q;
}

// Strike contact follows the original hit interval rather than a cosmetic timer.
function strike(q,f,a) {
  const t=a.t, b=a.activeStart, e=a.activeEnd,d=a.duration, low=a.stance==='crouch',air=a.stance==='air';
  const w=pulse(t,b*.35,b,e,d), load=pulse(t,0,b*.43,b*.5,b);
  if(a.key==='punch'){
    const y=low?.61:air?.80:1.34;
    blend(q,{yaw:.96,lean:.06,frontHand:[.24,y+.08,-.15]},load);
    blend(q,{hip:[.074,low?.51:.94,0],yaw:.45,lean:air?.55:low?.48:.193,
      frontHand:[1.142,y,-.015],backHand:[.30,y+.12,.2],headPitch:air?.45:.09},w);
  }else{
    const chamber=pulse(t,0,b*.54,e+.012,d);
    blend(q,{hip:[-.07,low?.51:.98,.05],frontFoot:[.149,low?.26:.81,-.165],
      backFoot:[-.27,air?.29:.1,.1],lean:-.12,backFootYaw:.32,
      frontHand:[.34,low?.96:1.46,-.19],backHand:[.15,low?.93:1.49,.24]},chamber);
    blend(q,{hip:[.145,low?.51:.99,.02],frontFoot:[1.06,low?.205:air?.64:1.01,-.023],
      backFoot:[-.138,air?.28:.1,.13],frontToe:.115,lean:low?-.56:-.45,
      frontHand:[.438,low?.81:1.49,-.15],backHand:[-.76,low?.39:1.04,.31],
      headTilt:-.1,headPitch:.10,yaw:.16},w);
  }
}
function rush(q,a,id){
  const t=a.t, b=a.activeStart, d=a.duration, interval=a.hitInterval||.15;
  const w=pulse(t,0,b,d-.21,d);
  blend(q,{hip:[.08,.86,0],frontFoot:[.52,.1,-.17],backFoot:[-.48,.1,.17],lean:.32,
    frontHand:[.48,1.32,-.16],backHand:[.20,1.16,.24],headPitch:.1},w);
  const center=a.hits&&a.lastHit>=0?a.lastHit:b;
  const dt=t-center;
  const n=min(a.maxHits-1,max(0,(a.hits||1)-1+Math.round(max(0,dt)/interval)));
  const k=pulse(dt,-interval*.67,0,.01,interval*.6)+pulse(dt,interval*.44,interval,interval,interval*1.45);
  const final=a.hits>=a.maxHits, approachingFinal=final||n===a.maxHits-1, near=n%2===1;
  const strength=min(w,final?1-s(.07,.32,dt):min(1,k));
  const y=(approachingFinal?1.49:1.17)+.11*sin(21*t);
  if(a.skill==='hoof'||(id==='baolong'&&approachingFinal)){
    blend(q,{hip:[.09,1.02,0],frontFoot:[1.01,1.12,-.02],backFoot:[-.21,.1,.18],frontToe:.13,lean:-.39,frontHand:[.19,1.52,-.24],backHand:[-.73,1.34,.21]},strength);
  }else if(a.skill==='dribble'){
    blend(q,{lean:.55,yaw:1.36,hip:[.13,.78,0],backHand:[.47,.73,.34],frontHand:[.71,1.27,-.03]},w);
  }else{
    const end=near?'backHand':'frontHand',other=near?'frontHand':'backHand';
    blend(q,{[end]:[1.05,y,.01],[other]:[.21,1.32,near?-.21:.24],yaw:near?2.28:.19,
      headYaw:near?1.04:.78,lean:approachingFinal?.15:.29,hip:[.145,approachingFinal?.99:.89,0]},strength);
  }
}
function attack(q,f,a,scene){
  const t=a.t,b=a.activeStart,d=a.duration, id=f.id;
  if(a.key==='punch'||a.key==='kick'){strike(q,f,a); return}
  if(a.key==='super'&&scene?.phase==='prelude'&&scene.owner===f.index){
    const u=scene.phaseTime||0,w=s(0,.23,u);
    blend(q,{hip:[-.08,.89,0],frontFoot:[.45,.1,-.15],backFoot:[-.46,.1,.15],lean:-.024,yaw:.34,headYaw:.61,headPitch:.25-.41*s(.33,.78,u),
      frontHand:[.5,1.55,-.06],backHand:[-.15,1.03,.28]},w);
    if(id==='liangguan'||id==='jiba'||id==='chaoluoming')blend(q,{backHand:[.24,1.47,.24]},w);
    if(id==='kun')blend(q,{frontHand:[.38,1.15,-.13],backHand:[.36,1.11,.2],yaw:1.17},w);
    if(id==='maoshen')blend(q,{frontHand:[.34,1.43,.16],backHand:[.33,1.64,-.05]},w);
    return;
  }
  if(a.kind==='rush'||a.kind==='rushsuper'){rush(q,a,id);return}
  if(a.kind==='uppercut'){
    blend(q,{hip:[-.08,.69,0],lean:.36,backHand:[.11,.95,.24]},pulse(t,0,.07,.08,.2));
    blend(q,{hip:[.08,.945,0],lean:.13,frontHand:[.41,2.245,-.08],backHand:[-.04,1.16,.24],headPitch:-.31,
      frontFoot:[.19,.54,-.17],backFoot:[-.29,.12,.18],backToe:-.65,yaw:.3},pulse(t,.05,.215,.39,d));return;
  }
  if(a.kind==='spin'){
    const w=pulse(t,0,b,d-.25,d), low=a.skill==='spin';
    const r=sat((t-.05)/(d-.16));
    q.spin=TAU*(a.maxHits===3?2:1)*(r-.55*sin(TAU*r)/TAU);
    blend(q,{hip:[0,low?.55:.897,.04],lean:.17,frontHand:[.92,low?.85:1.49,-.09],backHand:[-.84,low?.87:1.34,.2],
      frontFoot:[.35,.17,-.18],backFoot:[-.08,.1,.09],yaw:.15,headYaw:.73},w);
    // Skirt the elbow solver's singularity as the hand passes behind the spine.
    q.backHand[1]-=.28*sin(PI*w);
    if(a.variant==='specialBack')blend(q,{frontFoot:[.96,1.09,-.13],lean:-.35},w);return;
  }
  const releases=a.projectileTimes||[],first=releases[0]||b,last=releases[releases.length-1]||a.activeEnd;
  const load=pulse(t,0,.54*first,.65*first,first),w=pulse(t,.52*first,first,last+.05,d);
  blend(q,{hip:[-.11,.86,0],yaw:1.39,lean:.1,frontHand:[.16,1.23,-.11],backHand:[.14,1.18,.14]},load);
  const y=a.skill==='donkey'||a.skill==='pounce'?.80:1.18,z=a.kind==='flame';
  let kick=0;
  for(const n of releases)kick=max(kick,pulse(t,n-.055,n,n+.014,n+.08));
  blend(q,{hip:[.114,.89,0],lean:.27+.08*kick,yaw:z?1.59:1.27,headPitch:.1,
    frontHand:[.77+.06*kick,y+.026,-.135],backHand:[.70+.14*kick,y,.14]},w);
  if(a.skill==='three'){
    blend(q,{hip:[-.06,.98,0],lean:-.12,frontHand:[.22,1.86,-.14],backHand:[.22,1.85,.12]},load);
    blend(q,{hip:[0,1.04,0],lean:-.1,frontHand:[.4,1.97,-.13],backHand:[.45,2.05,.13],headPitch:-.16},w)
  }else if(id==='chaoluoming')blend(q,{backHand:[.517,1.44,.198],yaw:.62,headTilt:-.19},w);
  else if(id==='nansha')blend(q,{backHand:[.23,1.19,.2],yaw:.46},w);
}
function salute(q,id,t,win) {
  const w=win?s(.12,.7,t):pulse(t,0,.48,1.45,2.22);
  blend(q,{hip:[-.024,1.003,.02],frontFoot:[.31,.1,-.15],backFoot:[-.32,.1,.142],
    lean:-.04,yaw:.30,headYaw:.41,headPitch:-.087,headTilt:.04,
    frontHand:[.46,1.38,-.19],backHand:[-.29,.95,.31]},w);
  if(id==='jiba'||id==='liangguan')blend(q,{backHand:[win?-.43:.216,win?2.11:1.481,.31],frontHand:[.27,.95,-.14],yaw:.19},w);
  else if(id==='kun')blend(q,{backHand:[win?-.446:.06,win?1.97:1.18+.10*cos(8*t),.35],frontHand:[.46,1.72,-.11]},w);
  else if(id==='chaoluoming')blend(q,{backHand:[.241,1.476,.277],frontHand:[.58,1.84,-.1],headTilt:.105*sin(t*6)},w);
  else if(id==='nansha')blend(q,{backHand:[.15,1.68,.156],frontHand:[.28,1.24,.22]},w);
  else if(id==='linghun')blend(q,{frontHand:[.5,1.55+.045*sin(t*3),-.035],headPitch:.18*sin(t*2),headYaw:.62},w);
  else if(id==='baolong')blend(q,{frontHand:win?[.41,2.11,.19]:[.66,1.61,.19],headTilt:.09},w);
  else if(id==='maoshen')blend(q,{frontHand:[.39,1.43,.11],backHand:[-.23,1.24,.23],headTilt:-.1},w)
}
export function animate(body,f,t,engine) {
  const q=stance(f,t), scene=engine?.superScene;
  if(f.attack)attack(q,f,f.attack,scene);
  else if(f.state==='win'||engine?.phase==='intro')salute(q,f.id,f.stateTime,f.state==='win');

  let entry=actorState.get(body);
  if(!entry){
    entry={prop:handProp(body,f.id)};
    actorState.set(body,entry);
  }
  // Crossfade changing guard, locomotion and hit states without delaying a strike.
  // Keep hits frozen during the original engine's hitstop, including the wrist item.
  if(entry.fighter===f&&entry.time===f.stateTime&&entry.state===f.state&&engine?.hitstop>0)return;
  const tag=f.state+'/'+!!f.guarding+'/'+!!f.crouching+'/'+!!f.onGround+'/'+(scene?.phase==='prelude');
  if(entry.fighter!==f){entry.from=null}
  else if(entry.tag!==tag){
    entry.from=entry.last;
    entry.start=t;
    entry.span=f.attack?.key==='punch'?.045:f.attack?.key==='kick'?.072:
      f.state==='hurt'||f.state==='block'?.024:f.state==='jump'?.078:.11;
  }
  if(entry.from){
    const dt=t-entry.start;
    if(dt>=entry.span||dt<0)entry.from=null;
    else {
      const mix=1-s(-.016,entry.span,dt);
      const spin=q.spin;
      blend(q,entry.from,mix);
      q.spin=spin+Math.atan2(sin(entry.from.spin-spin),cos(entry.from.spin-spin))*mix;
    }
  }
  entry.fighter=f;entry.tag=tag;entry.last=q;entry.time=f.stateTime;entry.state=f.state;
  body.pose(q);
  syncProp(entry.prop,f,t,engine,q);

}

// Hand props are attached to the actual IK grip. Projectiles are handed over
// to the VFX scene at the original spawn event, with no extra projectile here.
const actorState=new WeakMap();
function handProp(body,id){
  if(!body.backHand||id==='linghun')return null;
  const mesh=new T.Group();mesh.name='signature-'+id;
  const hand=id==='maoshen'||id==='baolong'?'frontHand':'backHand';
  body[hand].add(mesh);
  function piece(geo,color,x=0,y=0,z=0,shine=false){
    const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:shine?.29:.62,metalness:shine?.24:0}));
    m.position.set(x,y,z);mesh.add(m);return m;
  }
  function tube(r0,r1,h,y,color,shine=true){return piece(new T.CylinderGeometry(r0,r1,h,16),color,0,y,0,shine)}
  const gold=0xffbe3a,cap=0xffffff;
  if(id==='jiba'){
    tube(.065,.067,.204,-.007,0xa62211);
    tube(.031,.066,.046,.115,0xdd4016);
    tube(.031,.031,.049,.161,0xa5120c);
    tube(.036,.036,.046,.202,0xffbd47);
    tube(.068,.068,.115,-.022,0xff3013);
    for(const y of [-.082,.038])tube(.069,.069,.009,y,gold);
    piece(new T.SphereGeometry(.04,10,8),gold,0,-.019,.067).scale.set(.78,.89,.18);
  } else if(id==='liangguan'){
    tube(.063,.063,.22,0,0xf1d58c);
    tube(.062,.062,.064,0,0x884419);
    for(const y of [-.112,.112])tube(.064,.064,.014,y,0xe1e7ec);
    for(const y of [-.073,.073])tube(.064,.064,.009,y,0x2e3e42);
  } else if(id==='chaoluoming'){
    tube(.028,.019,.24,.002,0x25232c);
    tube(.036,.029,.026,.111,gold);
    piece(new T.SphereGeometry(.055,14,10),0xb4b0b2,0,.165,0,true);
    tube(.056,.056,.009,.165,0x514657);
  } else if(id==='kun'){
    piece(new T.SphereGeometry(.154,22,16),0xdf520d);
    for(const [rx,ry,rz] of [[0,0,0],[PI/2,0,0],[0,PI/2,0],[0,0,.64]]){
      const hoop=piece(new T.TorusGeometry(.153,.0045,5,32),0x24170d);
      hoop.rotation.set(rx,ry,rz,'ZYX');
      if(rz)hoop.rotation.x=.82;
    }
  } else if(id==='maoshen'){
    tube(.073,.05,.21,.01,0xffbe75,false);tube(.077,.077,.024,.12,0xffedf6);
    tube(.014,.014,.143,.198,0xe03b81,false);
    for(let i=-1;i<=1;i++)piece(new T.SphereGeometry(.014,7,5),0x351a0a,i*.029,-.057,.049);
  } else if(id==='nansha'){
    piece(new T.SphereGeometry(.016,10,8),0x3a2116).scale.y=2.2;
  } else if(id==='baolong'){
    piece(new T.BoxGeometry(.087,.164,.016),0x25262c);
    piece(new T.BoxGeometry(.076,.142,.004),0x519eca,0,0,.009);
  }
  return mesh;
}
function syncProp(item,f,t,engine,q){
  if(!item)return;
  const {id,state,attack:a}=f, winner=state==='win',intro=engine?.phase==='intro';
  item.visible=!['hurt','ko','dodge','block'].includes(state)&&!f.guarding;
  if(!item.visible)return;
  const p=item.position,r=item.rotation;
  p.set(.036,.019,.016);r.set(0,0,-.135);
  if(id==='jiba'){
    r.z=a?.kind==='flame'?-1.53*pulse(a.t,.036,.165,.37,.67):-.18;
    if(a?.kind==='flame')p.set(.059,.017,.026);
  } else if(id==='chaoluoming'){
    r.z=state==='special'||winner||intro?-.65:-.19;
    if(state==='special'||winner||intro)r.z=.18;
  } else if(id==='kun'){
    const shooting=a?.skill==='three'||a?.key==='super';
    const released=shooting&&a.spawned>0;
    const dribble=a?.skill==='dribble', holding=winner||intro||a?.skill==='dance'||shooting;
    item.visible=!released&&(holding||dribble||state==='idle'||state==='walk');
    let h=-.15;
    if(!holding){
      // Symmetric ballistic arcs, floor tangent and a sharp reversal on each bounce.
      const frac=(t*(dribble?3.9:1.82))%1;
      const fall=(2*frac-1)**2;
      h+=(.155-q.backHand[1]-h)*fall;
    }
    p.set(.068,h,.095);if(winner||intro)p.y=.127;
    if(shooting)p.set(.071,.045,-.09);
    r.set(.42,t*1.9,t*2.3);
  } else if(id==='maoshen'){
    item.visible=winner||intro||(a?.skill==='shop'&&!a.spawned);
    p.set(.034,.019,.067);
  } else if(id==='nansha'){
    item.visible=!a||a.key==='punch';p.set(.071,.055,.027);r.z=-.7;
  } else if(id==='baolong'){
    item.visible=winner;
  }
}
