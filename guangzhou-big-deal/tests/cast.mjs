import assert from 'node:assert/strict'
import * as T from 'three'
import {createActor} from '../src/cast.js'

const cases=['idle','walk','win','lose','talk','bid']
const metrics=[]
const finite=attr=>assert(attr.array.every(Number.isFinite),'invalid attribute '+attr.name)
for(const close of [false,true]){
  for(let id=0;id<5;id++){
    const a=createActor(id,close)
    const meshes=[]
    a.root.traverse(m=>{if(m.isMesh)meshes.push(m)})
    const body=meshes.find(m=>m.isSkinnedMesh)
    const face=a.root.getObjectByName('face')
    assert(body&&face)
    assert.equal(body.skeleton.bones.length,14)
    assert.equal(face.morphTargetInfluences?.length??0,close?4:0)
    assert.equal(meshes.length,close&&id!==2?5:3)
    let triangles=0
    for(const m of meshes){
      const g=m.geometry,n=g.attributes.position.count
      for(const attr of Object.values(g.attributes)){
        assert.equal(attr.count,n)
        finite(attr)
      }
      for(const attr of (g.morphAttributes.position??[])){finite(attr);assert.equal(attr.count,n)}
      assert(g.index.array.every(i=>i<n))
      triangles+=g.index.count/3
    }
    const {skinIndex,skinWeight}=body.geometry.attributes
    assert(skinIndex.array.every(k=>k<body.skeleton.bones.length))
    for(let i=0;i<skinWeight.count;i++){
      const v=new T.Vector4().fromBufferAttribute(skinWeight,i)
      assert(Math.abs(v.manhattanLength()-1)<1e-5)
    }
    assert(triangles<(close?84000:8300))
    a.pose(.66)
    a.root.updateMatrixWorld(true)
    const b=new T.Box3().setFromObject(a.root,true)
    assert(Math.abs(b.min.y)<.002,'sole not grounded')
    assert(Math.abs(b.max.y-a.height)<.056,'height out of range')
    const {x,y,z}=b.getSize(new T.Vector3())
    assert(x>.45&&x<.8&&y>1.66&&z>.24)
    a.root.position.set(-1,3,.23)
    a.root.rotation.y=.47
    a.root.scale.setScalar(1.4)
    a.root.updateMatrix()
    const m=a.root.matrix.clone()
    const poses=new Set()
    for(const name of cases){
      for(let f=0;f<48;f++){
        a.pose(f/24,name)
        a.root.updateMatrixWorld(true)
        body.skeleton.update()
        assert(m.equals(a.root.matrix))
        assert(body.skeleton.boneMatrices.every(Number.isFinite),name)
        if(close)assert(face.morphTargetInfluences.every(Number.isFinite))
      }
      poses.add(body.skeleton.boneMatrices.join('_'))
    }
    assert.equal(poses.size,cases.length)
    const host=new T.Group()
    host.add(a.root)
    let disposed=0
    for(const res of [body.material,body.geometry]){
      res.addEventListener('dispose',()=>disposed++)
    }
    a.dispose()
    assert.equal(host.children.length,0)
    assert.equal(disposed,2)
    metrics.push({id,level:close?'portrait':'board',triangles,draws:meshes.length})
  }
}
assert.throws(()=>createActor(-1),RangeError)
console.table(metrics)
console.log('5 actors × 2 detail levels × 6 actions, 2880 sampled poses OK')

