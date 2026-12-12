// Lock-on, over-the-shoulder rig. The arm pivots around 1P, never around
// the midpoint: pushing the stick changes the character's position even at
// the edge of a street. cameraYaw may be freely dragged by the player.
const {sin, cos, hypot, atan2, atan, tan, min, max, exp, PI}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
function smooth(a,b,x) {
  const u=clamp((x-a)/(b-a),0,1);
  return u*u*(3-2*u);
}
export function makeChase(){
  // Keep focal length fixed for grounded fighters.
  // Arm + near plane stay inside the 3.6 m clear buffer around the arena.
  const baseFov=50, baseArm=3.09, half=tan(baseFov*PI/360);
  let fov=baseFov, shoulder=0, high=0, tilt=0, pan=0, fresh=true;
  function reset(){fresh=true}
  function update(cam,engine,dt,low=false){
    const {positions,yaw,cameraYaw,obstacles=[]}=engine.arena;
    const [p,e]=positions;
    const dx=e.x-p.x, dz=e.z-p.z;
    const distance=hypot(dx,dz);
    const close=1-smooth(.6,4.9,distance);
    const heading=Number.isFinite(cameraYaw)?cameraYaw:yaw;
    const step=clamp(dt||0,0,.2);
    const ease=(from,to,rate)=>fresh?to:from+(to-from)*(1-exp(-rate*step));
    const ss=engine.superScene;
    const power=(!low && ss?.phase==='prelude')?
      sin(PI*clamp(ss.phaseTime/(ss.prelude||.92),0,1))**2:0;
    // Bring the shoulder out as the fighters close, separating silhouettes.
    shoulder=ease(shoulder,.445+(low ? .39 : .51)*close,low?5.5:8);
    const orbit=heading-shoulder-.104*power;
    const s=sin(orbit), c=cos(orbit), arm=baseArm-.18*power;
    const x=p.x-arm*s, z=p.z+arm*c;
    const lateral=dx*c+dz*s, depth=arm+dx*s-dz*c;
    // Limit automatic pan. In manual orbit a player can turn all the way
    // around without the camera suddenly swinging back to the other fighter.
    const safePan=min(.32,atan(.49*half*cam.aspect));
    const separation=atan2(lateral,max(.5,depth));
    const target=clamp(.49*separation+.056,-safePan,safePan);
    pan=ease(pan,target,12);
    const aim=orbit+pan+.077*power;
    const nearDepth=arm*cos(aim-orbit);
    const farDepth=max(.4,depth*cos(aim-orbit)+lateral*sin(aim-orbit));
    const footA=max(0,(442-engine.fighters[0].y)*.01);
    const footB=max(0,(442-engine.fighters[1].y)*.01);
    // Look over tables in the boom path, staying above the players even
    // when a manual orbit passes behind the opponent.
    let lift=0;
    for(const o of obstacles){
      const t=clamp(((o.x-p.x)*(x-p.x)+(o.z-p.z)*(z-p.z))/(arm*arm),.12,.94);
      const gap=hypot(o.x-p.x-(x-p.x)*t,o.z-p.z-(z-p.z)*t)-o.r;
      lift=max(lift,.28*(1-smooth(-.32,.5,gap)));
    }
    const opponentClearance=(1-smooth(.38,1.75,hypot(x-e.x,z-e.z)))*(1.1+footB);
    const desired=2.26+.49*close+lift+.53*footA+.16*footB+.55*max(0,footB-footA);
    high=ease(high,desired,low?8:11);
    const h=max(high-.16*power,2.2+opponentClearance);
    // In a free orbit, phase out the opponent once we turn away from them.
    // Otherwise a fighter behind the camera could pull the view to the floor.
    const visible=smooth(.1,.8,cos(heading-yaw));
    const bottomA=atan2(h-footA,nearDepth),bottomB=atan2(h-footB,farDepth);
    const bottom=bottomA+visible*max(0,bottomB-bottomA);
    const topA=atan2(h-footA-2.04,nearDepth);
    const topB=atan2(h-footB-2.04,farDepth);
    const top=min(topA,topA+visible*(topB-topA));
    // Only widen during a jump if the projected silhouettes would run into
    // the HUD or foot controls. Ease back to the normal shot on landing.
    const required=footA+footB>0?clamp((bottom-top)*180/PI*1.30,baseFov,69):baseFov;
    fov=max(required-2,ease(fov,required,required>fov?18:7));
    if(fov<baseFov+.01)fov=baseFov;
    const halfFov=tan(fov*PI/360);
    const bound=top+atan(.61*halfFov);
    const neutral=bottom-atan(.70*halfFov);
    const desiredTilt=min(bound,neutral);
    tilt=ease(tilt,desiredTilt,low?10:16);
    const pitch=max(bottom-atan(.86*halfFov),min(tilt,bound+.03));
    if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
    cam.position.set(x,h,z);
    cam.lookAt(x+sin(aim),h-tan(pitch),z-cos(aim));
    fresh=false;
  }
  return {reset,update};
}
