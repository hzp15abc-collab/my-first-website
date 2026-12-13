// Compare the UI's exact landing weights against independent enumeration of
// physical die faces. No dependence on the die random streams or AI weights.
import assert from 'node:assert/strict'
import {tiles} from '../src/data.js'
import {newGame} from '../src/econ.js'
import {outlook} from '../src/tabletop.js'

let states=0,throws=0
const g=newGame({mode:'dice',hero:0,seed:7})
g.lots=tiles.map(t=>({owner:t.price?t.id%3-1:-1,level:t.price&&t.id%3?1:0}))
const hero=g.players[0]
for(const tile of tiles)for(const reverse of [false,true])for(const shield of [false,true])for(const stop of [0,1,4,9,17]){
 const dir=reverse?-1:1
 const at=n=>(tile.id+dir*n+36)%36
 Object.assign(hero,{pos:tile.id,reverse,shield,lap:tile.id})
 // The hero's own block can be passed; the other block aggregates the tail.
 g.blocks=[{owner:0,tile:at(2)},...(stop?[{owner:1,tile:at(stop)}]:[])]
 const before=JSON.stringify(g)
 for(let h=0;h<3;h++){
   const odds=outlook(g,h)
   const tally={},buckets={charge:0,own:0,free:0,other:0,shielded:0}
   const count=(n,points)=>{
     if(n){for(let f=1;f<=6;f++)count(n-1,points+f);return}
     throws++
     const target=at(stop?Math.min(stop,points):points)
     tally[target]=(tally[target]||0)+1
     const id=g.lots[target].owner
     buckets[!tiles[target].price?'other':id<0?'free':id===0?'own':shield?'shielded':'charge']++
   }
   count(1+h,0)
   assert.equal(odds.total,6**(h+1))
   assert.deepEqual(Object.fromEntries(odds.rows.map(o=>[o.to,o.weight])),tally)
   for(const [k,n] of Object.entries(buckets))assert.equal(odds[k],n)
   states++
 }
 assert.equal(JSON.stringify(g),before)
}
console.log({states,throws})
