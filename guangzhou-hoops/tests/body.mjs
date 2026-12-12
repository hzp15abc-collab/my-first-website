// Run on the actual skinned vertices and match states without a renderer.
// This tests IK and geometry, not face likeness or on-device frame rate.
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { createAthlete } from '../src/body.js'
import { Game } from '../src/sim.js'

const game=new Game({mode:'5v5',seed:31,auto:true})
function rig(p,hero=false){
  const athlete=createAthlete(p.id,p.team,hero)
  const body=athlete.root.getObjectByProperty('isSkinnedMesh',true)
  assert(body&&body.skeleton.bones.length===14,'expected fourteen body bones')
  const {bones,boneInverses}=body.skeleton
  const {position,skinIndex,skinWeight}=body.geometry.attributes
  const hands=[]
  for(let i=0;i<position.count;i++){
    const bind=new Vector3().fromBufferAttribute(position,i)
    assert(Number.isFinite(bind.lengthSq()),'invalid rest vertex')
    assert(Math.abs(skinWeight.getX(i)+skinWeight.getY(i)-1)<1e-5,'weights are not normalized')
    const index=skinIndex.getX(i),bone=bones[index]
    if(bone.name.endsWith('_hand')){
      // Fingers are bound entirely to the wrist. Undo the bind transform
      // once, then sample the exact posed vertices in world coordinates.
      assert.equal(skinWeight.getX(i),1)
      hands.push({bone,point:bind.applyMatrix4(boneInverses[index])})
    }
  }
  assert(hands.length>100,'expected articulated palm and finger shapes')
  return {athlete,bones,hands,triangles:body.geometry.index.count/3,
    right:body.skeleton.getBoneByName('right_hand'),left:body.skeleton.getBoneByName('left_hand')}
}

const avatars=game.players.map(p=>rig(p))
const point=new Vector3(),dt=1/60
let poses=0,running=0,held=0,worst=0,worstAttach=null,topStretch=0
for(let frame=0;frame<90*60&&!game.done;frame++){
  game.step(dt,{x:0,z:0})
  for(const p of game.players){
    const {athlete,bones,hands,right,left}=avatars[p.idx]
    athlete.pose(p,game.time,game.ball)
    poses++
    for(const b of bones){
      assert(Number.isFinite(b.position.lengthSq()+b.quaternion.lengthSq()+b.scale.lengthSq()),'invalid '+b.name)
      topStretch=Math.max(topStretch,b.scale.y)
    }
    if(p.action==='run'){
      running++
      assert(right.position.x<left.position.x,'crossed wrists during a stride')
    }
    // The ball intentionally separates on a dribble. Only measure above
    // the waist-level return and while ownership is live.
    if(!p.hasBall||game.dead||game.ball.y<.91)continue
    athlete.root.updateMatrixWorld(true)
    let distance=Infinity
    for(const {bone,point:local} of hands){
      point.copy(local).applyMatrix4(bone.matrixWorld)
      distance=Math.min(distance,point.distanceTo(game.ball))
    }
    const error=Math.abs(distance-.12)
    if(error>worst){worst=error;worstAttach={frame,id:p.id,action:p.action,distance}}
    held++
  }
}
assert(running>0&&held>0,'missing test coverage for movement or ball control')
assert(topStretch<1.2,'limb stretched by more than 20%')
assert(worst<.05,'hand/ball surface error over 5 cm on '+JSON.stringify(worstAttach))
let planted=0,slide=0
for(const p of game.players){
  const wide=avatars[p.idx],close=rig(p,true)
  assert(close.triangles>wide.triangles,'close-up should have denser geometry')
  // Compare consecutive positions in the same support phase at 5 m/s.
  const feet=['left_foot','right_foot'].map(name=>wide.bones.find(b=>b.name===name))
  const start=[null,null]
  for(let i=0;i<120;i++){
    wide.athlete.pose({z:i*dt*5,vz:5,action:'run'},200+i*dt)
    wide.athlete.root.updateMatrixWorld(true)
    feet.forEach((foot,j)=>{
      if(Math.abs(foot.position.y-.092)>.00001){start[j]=null;return}
      point.setFromMatrixPosition(foot.matrixWorld)
      if(!start[j])start[j]=point.clone()
      else {slide=Math.max(slide,start[j].distanceTo(point));planted++}
    })
  }
  for(let i=0;i<90;i++){
    wide.athlete.pose({x:i*dt*3.4,vx:3.4,action:'defend'},220+i*dt)
    assert(feet[0].position.x-feet[1].position.x>.145,'feet crossed in defensive shuffle')
  }
  close.athlete.pose({...p,action:'idle',hasBall:false,talk:.8},1.1)
  close.athlete.dispose()
  wide.athlete.dispose()
}
assert(planted>0&&slide<.05,'support foot drift exceeded 5 cm')
console.log('Athlete rig OK',{poses,running,held,planted,maxStraightDriftCm:+(slide*100).toFixed(3),maxContactErrorCm:+(worst*100).toFixed(2),maxBodyTriangles:Math.max(...avatars.map(a=>a.triangles))})
