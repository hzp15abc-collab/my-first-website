import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const fromProject=createRequire(process.cwd()+'/package.json')
const T=fromProject('three')
const {createHead}=await import(pathToFileURL(process.cwd()+'/src/heads.js').href)
let geometryCount=0
for(const hero of [false,true]){
 const stats=[];
 for(let id=0;id<10;id++){
   const a=createHead(id,hero),b=createHead(id,hero)
   const face=a.root.getObjectByName('face'),clone=b.root.getObjectByName('face')
   assert.notEqual(face,clone);assert.equal(face.geometry,clone.geometry)
   for(const o of a.root.children){
     const g=o.geometry
     for(const attr of Object.values(g.attributes).concat(g.morphAttributes.position||[])){assert.ok(attr.array.every(Number.isFinite));assert.equal(attr.count,g.attributes.position.count)}
     assert.ok(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
     geometryCount++
   }
   const tri=a.root.children.reduce((s,c)=>s+c.geometry.index.count/3,0)
   if(!hero){assert.ok(a.root.children.length<=5);assert.ok(tri<4000)}
   if(hero){
     a.update(1.2,.88,.97);b.update(.5,0,0)
     assert.equal(face.morphTargetInfluences.length,4)
     assert.equal(face.morphTargetInfluences[0],.97);assert.equal(face.morphTargetInfluences[1],.88)
     assert.equal(clone.morphTargetInfluences[0],0);assert.equal(clone.morphTargetInfluences[1],0)
   }
   const bounds=new T.Box3().setFromObject(a.root,true),dim=bounds.getSize(new T.Vector3())
   assert.ok(dim.x>.163 && dim.y>.220 && dim.z>.174)
   stats.push({id,tri,calls:a.root.children.length,x:Math.round(1000*dim.x),y:Math.round(1000*dim.y),z:Math.round(1000*dim.z)})
 }
 console.log(hero?'hero':'game');console.table(stats)
}
console.log('Head mesh attribute, morph cache and dimensions pass.',geometryCount)
