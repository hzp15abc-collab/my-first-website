// node tests/dialogue.mjs — check scripts, then use the real event stream.
// No browser speech service or audio output is needed for these checks.
import assert from 'node:assert/strict';
import {createDialogue,exchanges,soloLines} from '../src/dialogue.js';
import {createRace} from '../src/race.js';
import {makeTrack,tracks} from '../src/track.js';

const labels=['南沙仔','两罐','鸡霸','灵魂'];
const all=[new Map(),new Map()];
const scripts=Object.values(exchanges).flat();
assert.ok(scripts.length>=60);
for(const language of [0,1]){
  for(const [topic,rows] of Object.entries(exchanges)){
    for(const row of rows){
      assert.equal(row.length,6);
      const [a,b]=row;
      assert.notEqual(a,b);
      for(const actor of [a,b])assert.ok(Number.isInteger(actor)&&actor>=-2&&actor<=3);
      assert.equal(a<0,b<0,'Do not mix fixed and event actors');
      for(const line of row.slice(2+2*language,4+2*language)){
        assert.ok(line.length>2&&line.length<=14,line);
        assert.ok(!all[language].has(line),'Repeated line '+line);
        all[language].set(line,topic);
      }
    }
  }
  for(const [topic,rows] of Object.entries(soloLines)){
    for(const row of rows){
      assert.equal(row.length,2);
      assert.ok(row[language].length<=14);
      assert.ok(!all[language].has(row[language]));
      all[language].set(row[language],'solo'+topic);
    }
  }
}

// Each fixture records the actual lines, time and speaker that reach the HUD.
function recorder(track,race,language,seed){
  let t=0;
  const lines=[];
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const dialogue=createDialogue({track,race,language,random,play(id,text){
    const event=all[language].get(text);
    assert.ok(event,'Wrong language or unknown line '+text);
    assert.ok(race.cars.some(c=>c.id===id),'Unknown speaker '+id);
    assert.ok(!lines.some(l=>l.text===text),'Repeated '+text);
    if(lines.length)assert.ok(t-lines.at(-1).t>=2.29,'Talked over '+text);
    lines.push({t,id,text,event});
  }});
  return {lines,dialogue,tick(time){t=time;dialogue.tick(t)}};
}
const maps=tracks.map((_,i)=>makeTrack(i));
for(const track of maps){
  const race=createRace(track,{player:3});
  const {tick,dialogue,lines}=recorder(track,race,0,40);
  dialogue.event({type:'launch',car:3});
  for(let i=0;i<=60;i++)tick(race.time=i/10);
  assert.equal(lines[0].event,'launch'+track.id);
  assert.equal(lines[0].id,3);
  assert.equal(lines.length,2);
}
for(const [type,topic=type,fields={}] of [
  ['wall'],['hit'],['food'],['food','full',{count:2}],['boost'],['mini'],['double'],['draft'],
  ['item'],['guard'],['iced'],['slip'],...[1,2,3,4].map(item=>['use','use'+item,{item}]),
  ['jump'],['airboost'],['land'],['lap'],['lap','last',{lap:3}],['pass','lead',{rank:1}],['pass','pass',{rank:2}]
]){
  const race=createRace(maps[0],{player:1});
  const {dialogue,tick,lines}=recorder(maps[0],race,0,10);
  for(let k=0;k<=119;k++){
    race.time=k/10;
    if(k===66){
      if(type==='airboost')dialogue.event({type:'jump',car:1});
      if(type==='double')dialogue.event({type:'mini',car:1});
      if(type==='use')dialogue.event({type:'item',car:1,...fields});
      dialogue.event({type,car:1,other:3,...fields});
      dialogue.event({type:'lap',lap:3,car:3}); // rival events must not override
    }
    tick(race.time);
  }
  assert.equal(lines[2]?.event,topic,type+' did not elicit its pair');
  assert.equal(lines[3]?.event,topic);
  if(['hit','draft','guard','slip','iced'].includes(type))assert.deepEqual(lines.slice(2,4).map(x=>x.id).sort(),[1,3]);
  const n=lines.length;
  for(let i=0;i<300;i++)tick(race.time); // frozen during pause
  assert.equal(lines.length,n);
}
const topics=new Map(), durations=[],counts=[],active=[];
const debug=process.argv.includes('--sample');
for(const track of maps)for(const id of [0,1,2,3])for(const solo of [false,true])for(const language of [0,1]){
  const seed=1+track.id*4+id+20*language;
  const race=createRace(track,{player:id,solo,autoplay:true,seed,grid:id});
  const {tick,dialogue,lines}=recorder(track,race,language,seed);
  while(!race.done&&race.time<220){
    race.step(1/120);
    for(const e of race.events)dialogue.event(e);
    if(Math.floor(race.time*120)%4===0)tick(race.time);
  }
  assert.ok(race.done);
  assert.ok(lines.length>=(solo?8:16));
  assert.equal(new Set(lines.map(l=>l.id)).size,solo?1:4);
  const finishAt=lines.length,more=id===2&&!solo,last=race.order.at(-1).id;
  if(!solo){
    const starts=lines.filter((_,i)=>!(i%2));
    counts.push(starts.length);
    for(let i=0;i<lines.length;i+=2){
      const [line,reply]=lines.slice(i,i+2);
      assert.ok(reply,'The finish clipped a reply on '+track.name);
      assert.equal(line.event,reply.event);
      assert.notEqual(line.id,reply.id);
      topics.set(line.event,1+(topics.get(line.event)||0));
    }
    for(let i=1;i<starts.length;i++){
      const span=starts[i].t-starts[i-1].t;
      assert.ok(span>=6&&span<10.3,span);
      durations.push(span);
    }
    active.push(starts.some(l=>l.event==='street'+track.id));
  }
  dialogue.finish(solo?undefined:last,more);
  for(let i=0;i<200;i++)tick(race.time+i/10);
  assert.equal(lines.length-finishAt,solo?1:2);
  assert.equal(lines.at(-1).event,solo?'soloend':more?'next':'bill'+last);
  if(!solo&&!more)assert.ok(lines.slice(-2).some(l=>l.id===last));
  if(debug&&!solo&&track.id===3&&id===0){
    for(const l of lines)console.log(l.t.toFixed(1).padStart(6),l.event.padEnd(9),labels[l.id],l.text);
  }
}
console.log({
  pairs:scripts.length,solo:Object.values(soloLines).flat().length,
  languages:2,simulations:maps.length*16,uniqueTopics:topics.size,
  exchangesPerRace:[Math.min(...counts),Math.max(...counts)],
  secondsBetweenExchanges:[Math.min(...durations).toFixed(2),Math.max(...durations).toFixed(2)],
  localVignettes:active.filter(Boolean).length+'/'+active.length
});
