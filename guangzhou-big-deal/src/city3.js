import * as T from 'three'
import {tiles} from './data.js'
import {Batch,Frame} from './cityGeometry.js'
import {createPainter} from './citySigns.js'
import {movement} from './cityMotion.js'
import {landmarks} from './cityLandmarks.js'
import {furniture} from './cityStreet.js'
import {createGrandMap} from './city3Board.js'
import {frontage} from './city3Arcade.js'
import {heart,neighbours,cityTransit} from './city3Life.js'

export function createGrandCity(){
  const root=new T.Group(),roofs=[]
  root.name='广州十二街'
  let seed=7282
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const art=createPainter(rng)
  let shade
  // Each long street is a separate batch. A close view need not draw distant blocks.
  function zone(build){
    const batch=new Batch(null,65536),g=new Frame(batch)
    const atlas=art.signs.texture
    const paint={...art,signs:new Batch(atlas),walls:new Batch(atlas),roofs:[]}
    build(g,paint)
    const meshes=new Map([
      [batch,batch.mount(root,'花城 · 街坊与楼宇',{cast:true})],
      [paint.signs,paint.signs.mount(root,'商号 · 广府街招',{unlit:true})],
      [paint.walls,paint.walls.mount(root,'广府花窗 · 门面')]
    ])
    for(const r of paint.roofs){
      for(const part of r.parts){
        part.vertices=meshes.get(part.batch).geometry.attributes.position
        delete part.batch
      }
      roofs.push(r)
    }
  }
  zone((g,paint)=>{
    shade=createGrandMap(root,g,rng)
    landmarks(g,paint,shade)
    heart(g,paint,shade,furniture(g,shade,rng))
  })
  for(const [start,n,extra] of [[64,16,-1],[8,20,72],[28,16,80],[44,20,88]]){
    zone((f,paint)=>{
      const st=furniture(f,shade,rng)
      neighbours(f,st,start)
      for(let k=0;k<n;k++)frontage(f,tiles[(start+k)%72],paint,shade,st)
      if(extra>=0)for(let k=0;k<8;k++)frontage(f,tiles[extra+k],paint,shade,st)
    })
  }
  const transit=cityTransit(root), inner=movement(root,rng)
  const update=t=>{inner(t);transit(t)}
  return {root,roofs,update}
}
