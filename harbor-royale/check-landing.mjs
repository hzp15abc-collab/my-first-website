import * as T from './three.module.js';
import {create} from './match.js';
import {world} from './world.js';
const {min,max,abs}=Math;
const c=new T.PerspectiveCamera(54,852/393,.08,450),view=world(c,false),hero=view.scene.getObjectByName('Comet');

for(const spawn of [0,1,2,3])for(const fps of [60,30,14]) {
 let g=create({spawn}),m={x:0,y:0,d:0,deg:0,fov:0,obstructed:0,xMax:0,yMax:0},prev=null;
 view.reset(g);
 for(let i=0;i<=Math.ceil(fps*2.42)+2;i++){
   const f=min(1,i/fps/2.42);
   view.draw(g,i/fps,1/fps,{},f===1?'game':'drop',f);
   const ndc=hero.position.clone().add(new T.Vector3(0,1,0)).project(c);
   const pos={x:426*(1+ndc.x),y:196.5*(1-ndc.y),cam:c.position.clone(),q:c.quaternion.clone(),fov:c.fov};
   if(prev){
     m.x=max(m.x,abs(prev.x-pos.x));m.y=max(m.y,abs(prev.y-pos.y));
     m.d=max(m.d,prev.cam.distanceTo(pos.cam));m.deg=max(m.deg,prev.q.angleTo(pos.q)*180/Math.PI);m.fov=max(m.fov,abs(pos.fov-prev.fov));
   }
   prev=pos;
 }
 if(m.x>225/fps||m.y>124/fps||m.deg>65/fps||m.d>19/fps||m.fov>17/fps)
   throw Error('Drop transition discontinuity '+JSON.stringify({spawn,fps,m}));
 console.log('port',spawn,'fps',fps,Object.entries(m).slice(0,5).map(([k,x])=>k+': '+x.toFixed(2)).join(' '));
}
