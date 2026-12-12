// Arc length is shared by the road, karts, time trials, AI and mini-map.
// The right normal is +X in car space and the direction of travel is -Z.
import {CatmullRomCurve3, Vector3} from 'three';
export const tracks=[
 {name:'市桥',title:'趁墟抢位',course:'榕树头 · 双岔路',region:'PANYU',theme:'#ffc04d',length:980,coordinates:[
 [0,0],[1,-118],[-43,-173],[-120,-167],[-176,-91],[-250,-61],[-265,2],[-199,48],[-151,49],[-102,113],[-30,110],[0,70]]},
 {name:'西关',title:'饮啖茶先',course:'早茶街 · 连续弯',region:'XIGUAN',theme:'#64e7d7',length:1040,coordinates:[
 [0,0],[-1,-77],[-52,-130],[-110,-105],[-181,-140],[-248,-123],[-273,-74],[-227,-14],[-237,61],[-188,113],[-95,92],[-42,123],[10,74]]},
 {name:'海珠',title:'宵夜未散',course:'沿江路 · 高速弯',region:'HAIZHU',theme:'#ff8774',length:1100,coordinates:[
 [0,0],[-7,-116],[-88,-180],[-214,-145],[-312,-110],[-355,-49],[-326,44],[-241,93],[-109,77],[-33,87]]}
];
const wrap=(s,n)=>((s%n)+n)%n;
export function makeTrack(id=0){
 const meta=tracks[id],length=meta.length,half=7.2,n=length*2;
 const path=new CatmullRomCurve3(meta.coordinates.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal');
 path.arcLengthDivisions=4096;
 // Smooth abrupt changes of curvature across waypoint joins before sampling.
 const knots=path.getSpacedPoints(240).slice(0,240);
 const soft=new CatmullRomCurve3(knots.map((_,i)=>{
   const q=new Vector3();let sum=0;
   for(let j=-9;j<=9;j++){const weight=Math.exp(-j*j/21);q.addScaledVector(knots[wrap(i+j,240)],weight);sum+=weight}
   return q.divideScalar(sum);
 }),true,'catmullrom',.5);
 soft.arcLengthDivisions=4096;
 const k=length/soft.getLength(), pts=soft.getSpacedPoints(n).slice(0,n).map(v=>v.multiplyScalar(k));
 const vec=(i,d=5)=>pts[(i+d)%n].clone().sub(pts[wrap(i-d,n)]).normalize();
 const tangent=pts.map((_,i)=>vec(i));
 const curves=tangent.map((_,i)=>tangent[wrap(i-9,n)].clone().cross(tangent[(i+9)%n]).y/-9);
 function curve(s){let m=wrap(s*2,n),i=m|0;return curves[i]+(curves[(i+1)%n]-curves[i])*(m-i)}
 function yaw(s){const u=wrap(s*2,n),i=u|0,t=u-i,a=tangent[i],b=tangent[(i+1)%n];return Math.atan2(-a.x-(b.x-a.x)*t,-a.z-(b.z-a.z)*t)}
 function point(s,x=0){
   const u=wrap(s*2,n),i=u|0,t=u-i,j=(i+1)%n;
   const r=pts[i].clone().lerp(pts[j],t);
   if(x){const a=tangent[i],b=tangent[j];r.x-=x*(a.z+(b.z-a.z)*t); r.z+=x*(a.x+(b.x-a.x)*t)}
   return r;
 }
 const gates=[[192,674],[225,616],[256,742]][id].map(s=>({s,side:curve(s)>0?-1:1}));
 return {...meta,id,half,curve,yaw,point,gates};
}
