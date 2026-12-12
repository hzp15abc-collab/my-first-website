// Hand modelled volumes in metres; all pose targets are in the fighter's local space.
import * as T from 'three';
import {garments} from './cloth.js';
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const zAxis=v(0,0,1),down=v(0,-1,0);
function group(parent,name){
  const g=new T.Group();g.name=name;parent.add(g);return g;
}
// Closed-form two bone IK. Clamp the bend for stability near extension, and
// distribute the extra reach of the original arcade attacks over both bones.
function limb(start,goal,pole,a,b,p,q){
  const diff=goal.clone().sub(start), length=Math.max(.001,diff.length());
  diff.divideScalar(length);
  const proj=Math.max(.025,Math.min(length-.015,(a*a-b*b+length*length)/(2*length)));
  pole.addScaledVector(diff,-pole.dot(diff));
  if(pole.lengthSq()<.00001)pole.set(diff.y,-diff.x,.001);
  const height=Math.sqrt(Math.max(.00015,a*a-proj*proj));
  const mid=start.clone().addScaledVector(diff,proj).addScaledVector(pole.normalize(),height);
  bone(p,start,mid,a);
  bone(q,mid,goal,b);
}
function bone(part,base,tip,length){
  const vec=tip.clone().sub(base);
  part.position.copy(base);
  part.scale.y=vec.length()/length;
  part.quaternion.setFromUnitVectors(down,vec.normalize());
}
const read=(data,fallback)=>data?.isVector3?data.clone():v(...(data||fallback));
export function makeBody(id) {
  const root=new T.Group();root.name=id;
  const actor=group(root,'balance'),trunk=group(actor,'spine'),pelvis=group(actor,'hips'),headMount=group(actor,'head');
  const links=[1,-1].map(side=>{
    const l={side};
    for(const name of ['thigh','calf','shoe','arm','forearm','fist','hand'])
      l[name]=group(actor,(side===1?'front':'rear')+'_'+name);
    return l;
  });
  const {width}=garments(id,trunk,pelvis,links);
  headMount.scale.setScalar(1.115);
  function pose(q={}){
    const hip=read(q.hip,[0,.985,0]),yaw=q.yaw??.67,lean=q.lean??.1;
    actor.rotation.y=q.spin||0;
    trunk.position.copy(hip);
    trunk.rotation.set(0,yaw,-lean,'ZYX');
    pelvis.position.copy(hip);
    pelvis.rotation.set(0,.77+(yaw-.67)*.70,-lean*.68,'ZYX');
    headMount.position.set(.016,.863,.022).applyQuaternion(trunk.quaternion).add(hip);
    if(q.lookYaw!=null)headMount.rotation.set(q.headPitch||0,q.lookYaw,-(q.headTilt??lean*.42),'YXZ');
    else headMount.rotation.set(q.headPitch||0,(q.headYaw??.72)*.79,-(q.headTilt??lean*.42),'ZYX');
    for(const l of links){
      const s=l.side,f=s===1?'front':'back';
      const ankle=read(q[f+'Foot'],[s*.38,.10,-s*.14]);
      const footYaw=q[f+'FootYaw']??(s===1?1.48:.75);
      const socket=v(s*.107*width,-.052,0).applyQuaternion(pelvis.quaternion).add(hip);
      const knee=v(.7+Math.sin(footYaw)*.25,.04,.38*Math.cos(footYaw)-s*.52);
      if(Math.abs(lean)>1.0)knee.applyAxisAngle(zAxis,-lean*.64);
      limb(socket,ankle,knee,.489,.489,l.thigh,l.calf);
      l.shoe.position.copy(ankle);
      l.shoe.rotation.set(-(q[f+'Toe']||0),footYaw,0,'YXZ');
      const shoulder=v(s*.219*width,.573,.008).applyQuaternion(trunk.quaternion).add(hip);
      const hand=read(q[f+'Hand'],s===1?[.54,1.55,-.11]:[.26,1.5,.22]);
      const pole=read(q[f+'ElbowPole'],[-.65,-1,-s*.60]);
      if(Math.abs(lean)>1)pole.applyAxisAngle(zAxis,-lean*.75);
      const reach=shoulder.distanceTo(hand);
      if(reach>.76)shoulder.lerp(hand,Math.min(.085,(reach-.76)*.33)/reach);
      limb(shoulder,hand,pole,.363,.413,l.arm,l.forearm);
      l.fist.position.copy(hand);
      l.fist.quaternion.copy(l.forearm.quaternion);
      l.fist.rotateY(s*(Math.PI*.52));
      l.hand.position.copy(hand);
    }
  }
  pose();
  return {root,headMount,pose,frontHand:links[0].hand,backHand:links[1].hand};
}
