import assert from 'node:assert/strict';
import {createRace} from '../src/race.js';
import {makeTrack,tracks} from '../src/track.js';
import {createItems} from '../src/snacks.js';
const dt=1/120;
const ride=(id=0,seed=6,grid=0,autoplay=false)=>{
 const track=makeTrack(id),race=createRace(track,{seed,grid,autoplay});
 const items=createItems(track,race,seed);
 const advance=input=>{race.step(dt,input);items.step(dt,input);return race.events};
 return {track,race,advance,items,p:race.player};
};
{
 const {race,items,p,advance}=ride(),s=items.marks[0];
 p.s=s-.04;p.speed=26;p.x=0;
 assert(advance({}).some(e=>e.type==='item'));
 assert(p.item>0);
 p.item=1;advance({item:true});assert(p.shield>5.9);
 p.item=3;advance({item:true});assert.equal(p.item,3);
 advance({item:false});assert(advance({item:true}).some(e=>e.type==='use'&&e.item===3));
 assert(p.boost>1.2);
 p.incoming=.001;
 assert(advance({}).some(e=>e.type==='guard'));assert.equal(p.iced,0);
 p.immune=0;p.incoming=.001;
 assert(advance({}).some(e=>e.type==='iced'));assert(p.iced>.8);
 p.immune=0;p.item=2;
 advance({item:true});assert.equal(items.spills.length,1);
 const next=race.order[1];next.s=p.s-2.2;next.x=p.x;
 assert(advance({}).some(e=>e.type==='slip'&&e.other===p.id));assert.equal(items.spills.length,0);
}
{
 const {race,advance,p}=ride(2,555,1);p.item=4;
 advance({item:true});const leader=race.order[0];assert(leader.incoming>1);
 for(let i=0;i<150;i++)advance({});
 assert(leader.iced>0);assert.equal(leader.incoming,0);
}
const counts={},seen=new Set();
for(let id=0;id<tracks.length;id++){
 const {track,items}=ride(id);
 for(const s of items.marks){
  for(const g of track.gates)assert(Math.abs(g.s-s)>35);
  for(const r of track.ramps)assert(s<r.s-18||s>r.s+43);
 }
 for(let i=0;i<20;i++){
  const {race,advance}=ride(id,197*i+17,i%4,true);
  while(!race.done&&race.time<180){
   const ev=advance({});
   for(const e of ev){
    counts[e.type]=(counts[e.type]||0)+1;
    if(e.type==='use')seen.add(e.item)
   }
  }
  assert(race.done);
  for(const c of race.cars){
   assert(Number.isFinite(c.speed+c.s+c.x));assert(Math.abs(c.x)<=track.half);
   assert(c.shield>=0&&c.shield<=6);
  }
 }
}
for(const k of ['item','use','guard','iced','slip'])assert(counts[k]>0,k);
assert.equal(seen.size,4);
console.log('100 item races passed',Object.fromEntries(['item','use','guard','iced','slip'].map(k=>[k,counts[k]])));
