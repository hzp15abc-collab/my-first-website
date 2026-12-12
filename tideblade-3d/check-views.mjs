import * as T from './three.module.js';
import {environment} from './environment.js';
import {Follow} from './camera.js';
import {create} from './game.js';
const elevations=[.11,.36,.8],radius=.4;
for(let s=1;s<=4;s++){
 const g=create(s===4?'boss':'story',s===4?3:s),pads=g.pads;
 const {root,update}=environment(g.stage,pads);
 const grid=new Map(),K=3,key=(x,z)=>1000*Math.floor(x/K)+Math.floor(z/K);
 root.traverse(o=>{
   if(!o.isMesh||o.name==="Moon jellies")return;
   const p=o.geometry.attributes.position.array;
   for(let j=0;j<p.length;j+=9){
     const a=new T.Vector3().fromArray(p,j),b=new T.Vector3().fromArray(p,j+3),c=new T.Vector3().fromArray(p,j+6);
     if(Math.max(a.y,b.y,c.y)<.48)continue;
     const up=Math.max(a.y,b.y,c.y),lo=Math.min(a.y,b.y,c.y),obj={a,b,c,o,up,lo,j};
     for(let x=Math.floor(Math.min(a.x,b.x,c.x)/K);x<=Math.floor(Math.max(a.x,b.x,c.x)/K);x++){
       for(let z=Math.floor(Math.min(a.z,b.z,c.z)/K);z<=Math.floor(Math.max(a.z,b.z,c.z)/K);z++){
        const k=1000*x+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(obj)
       }
     }
   }
 });
 let n=0,N=0,F=0,collisions={},record={};
 const cam=new T.PerspectiveCamera(56,2.22,.1,180),p=g.p;
 const ray=new T.Ray(),tip=new T.Vector3(),tmp=new T.Vector3();
 for(let k=0;k<pads.length;k++){
  let f=pads[k]; p.pad=k;p.ground=true;p.y=f.y;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if(i||j){
   p.x=f.x+i*(f.w/2-radius);p.z=f.z+j*(f.d/2-radius);
   const follow=new Follow(cam,p);
   for(let a=0;a<6.27;a+=Math.PI/8)for(const pitch of elevations){
    follow.yaw=follow.goal=a;follow.pitch=pitch;follow.manual=2;for(let tick=0;tick<24;tick++)follow.update(g,1/30);
    update(1,.016,cam,p);
    for(const off of [.92,1.85]){
     tip.set(p.x,p.y+off,p.z);
     const d=cam.position.distanceTo(tip)-.12;
     ray.origin.copy(cam.position);ray.direction.copy(tip).sub(cam.position).normalize();
     n++; if(off>1.3)F++;
     let closest=null,dist=d;
     const seen=new Set();
     for(let r=0;r<d+.4;r+=.43){
      const loc=ray.at(r,tmp),l=key(loc.x,loc.z);
      if(seen.has(l))continue;seen.add(l);
      for(let obj of grid.get(l)||[]){
       if(obj.up<tip.y||obj.lo>cam.position.y||!obj.o.parent.visible||!obj.o.visible)continue;
       if(obj.o.name.startsWith("Coral")){const p=obj.o.geometry.attributes.position.array;obj.a.y=p[obj.j+1];obj.b.y=p[obj.j+4];obj.c.y=p[obj.j+7]}
       if(ray.intersectTriangle(obj.a,obj.b,obj.c,false,tmp)&&cam.position.distanceTo(tmp)<dist){closest=obj.o;dist=cam.position.distanceTo(tmp)}
      }
     }
     if(closest){
       const name=closest.name.split(' ')[0];
       collisions[name]=(collisions[name]||0)+1; N++;
       if(!record[name])record[name]=[closest.name,k,i,j,+(a/Math.PI).toFixed(2),pitch,off,dist];
     }
    }
   }
  }
 }
 if(N)throw Error('Level '+s+' blocks player in '+N+' camera poses');
 console.log(s,{n,N,collisions,record});
}
