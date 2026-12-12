// One camera-facing spark batch, and a pair of ribbons sampled in world space.
// The marks continue to follow the old tire path when steering out of a slide.
import * as T from 'three';
const {cos,sin,min,max}=Math;
export function makeTrails(scene){
 const count=46,N=26;
 const plane=new T.PlaneGeometry(.036,.15);
 const mesh=new T.InstancedMesh(plane,new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}),count);
 mesh.frustumCulled=false;mesh.renderOrder=6;scene.add(mesh);
 const samples=new Float32Array(2*N*6),col=new Float32Array(2*N*8),idx=[];
 for(let side=0;side<2;side++)for(let j=0;j<N-1;j++){
   const a=(side*N+j)*2;idx.push(a,a+1,a+2,a+1,a+2,a+3)
 }
 const lineGeo=new T.BufferGeometry();
 lineGeo.setAttribute('position',new T.BufferAttribute(samples,3));
 lineGeo.setAttribute('color',new T.BufferAttribute(col,4));lineGeo.setIndex(idx);
 const line=new T.Mesh(lineGeo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false}));
 line.renderOrder=1;line.frustumCulled=false;scene.add(line);
 const sample=Array.from({length:N},()=>({a:new T.Vector3(),b:new T.Vector3(),t:-1,slip:false}));
 const next=new T.Vector3(),matrix=new T.Object3D(),color=new T.Color(),pos=new T.Vector3();
 let ring=0,previous=-2,clink=-2,lastFood=0,boosting=-2;
 return (car,p,t,camera)=>{
  if(t-previous>=.011){
   previous=t;ring=(ring+1)%N;
   const r=sample[ring];r.slip=p.drift&&p.air===0;r.t=t;
   r.a.set(-.715,0,.825).applyQuaternion(car.quaternion).add(car.position);
   r.b.set(.715,0,.825).applyQuaternion(car.quaternion).add(car.position)
  }
  let visible=false;
  for(let j=0;j<N;j++){
   const r=sample[(ring-j+N)%N],age=t-r.t;
   const opacity=r.slip&&r.t>=0?max(0,1-age*2.2-j/N)*.6:0;
   if(opacity>0)visible=true;
   for(let i=0;i<2;i++){
    const q=i?r.b:r.a;
    next.copy(r.b).sub(r.a).normalize().multiplyScalar(.10);
    for(let b=0;b<2;b++){
     const a=2*(j+i*N)+b,d=b?-1:1;
     samples[a*3]=q.x+next.x*d;samples[a*3+1]=.049;samples[a*3+2]=q.z+next.z*d;
     col[4*a]=.016;col[4*a+1]=.007;col[4*a+2]=.012;col[4*a+3]=opacity
    }
   }
  }
  line.visible=visible;if(visible){lineGeo.attributes.position.needsUpdate=lineGeo.attributes.color.needsUpdate=true}
  if(p.food>lastFood)clink=t;lastFood=p.food;
  if(p.boost>0)boosting=t;
  const food=t-clink<.53,jet=t-boosting<.16;
  mesh.visible=food||p.hit>0||jet||p.drift||p.drafting;
  if(!mesh.visible)return;
  for(let i=0;i<count;i++){
    const side=i%2?-1:1,q=i*4.366;
    const f=food?(t-clink)/.53:(t*(2.65+(i%7)*.13)+i*.371)%1;
    const gold=food||jet&&!p.airborne||p.hit>0||p.charge>=.34;
    if(food)pos.set(cos(q)*(.4+1.8*f),.72+f*(3.5+1.7*sin(q))-2.4*f*f,sin(q)*(.44+f));
    else pos.set(side*((jet?.355:.74)+f*(.31+.19*sin(q))),.14+f*(.38+.44*cos(q))+(jet?.19:0),1.08+f*(2.97+.26*sin(q)));
    matrix.position.copy(pos).applyQuaternion(car.quaternion).add(car.position);matrix.quaternion.copy(camera.quaternion);
    matrix.rotateZ(food?q+t*5:-.58*side+sin(q)*.43);
    matrix.scale.setScalar((food?1.8:1.4)*(1-f)*(.8+.2*cos(q)));
    if(p.drafting&&!jet&&!food)matrix.scale.y*=3.6;
    matrix.updateMatrix();mesh.setMatrixAt(i,matrix.matrix);
    mesh.setColorAt(i,color.setHex(gold?(i%3?0xffb12c:0xfff7a5):(i%3?0x29ccff:0x9ef2ff)))
  }
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
 }
}
