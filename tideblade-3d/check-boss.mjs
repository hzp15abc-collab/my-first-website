import {create,step} from './game.js';
import {axes,Follow} from './camera.js';
import {stage3} from './stage.js';
import * as T from './three.module.js';
const v=new T.Vector3(),ray=new T.Raycaster(),hero=new T.Vector3();
for(const action of ['idle','sword','cannon','push','sprint','dash']){
 const g=create('boss'),p=g.p,e=g.boss,c=new T.PerspectiveCamera(54,2.17,.06,180),stage=stage3(g,c,false),f=stage.follow;
 let hit=0,n=0,maj=0,now=0,peak=0,times=[];
 for(let i=0;i<90*13&&g.status==='play';i++){
  const keys={...axes(0,action==='push'?-1:action==='sprint'&&i<130?-1:0,f.yaw),
    dash:action==='dash'&&i===385,sword:['sword','sprint','push'].includes(action),cannon:action==='cannon'};
  step(g,1/90,keys);stage.draw(g.time,1/90,keys);g.events.length=0;
  if(i%3!==0)continue;n++;
  const b={root:stage.scene.getObjectByName('boss')};b.root.updateMatrixWorld(true);
  let hits=0;
  for(const off of [.65,1.15,1.65]){
    hero.set(p.x,p.y+off,p.z);
    v.subVectors(hero,c.position);
    ray.far=v.length()-.27;ray.set(c.position,v.normalize());
    if(ray.intersectObject(b.root,true).some(t=>t.object.visible&&t.object.material.opacity>.5))hits++;
  }
  if(hits>0)hit++;
  if(hits>=2){
    maj++;now++;peak=Math.max(peak,now);
    if(now===1)times.push([g.time.toFixed(2),e.action,e.pattern,Math.hypot(p.x-e.x,p.z-e.z).toFixed(2)]);
  }else now=0;
 }
 if(peak>3)throw Error('Boss occludes the player for more than 100ms in '+action); stage.dispose();
 console.log(action,n,hit,maj,peak,(peak/30).toFixed(2),times.slice(0,4));
}
