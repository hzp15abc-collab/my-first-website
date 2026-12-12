// Arc length is shared by the road, karts, time trials, AI and mini-map.
// The right normal is +X in car space and the direction of travel is -Z.
import {CatmullRomCurve3, Vector3} from 'three';
export const tracks=[
 {name:'市桥',title:'趁墟抢位',course:'榕树头 · 双岔路',region:'PANYU',theme:'#ffc04d',length:980,coordinates:[
 [0,0],[1,-118],[-43,-173],[-120,-167],[-176,-91],[-250,-61],[-265,2],[-199,48],[-151,49],[-102,113],[-30,110],[0,70]]},
 {name:'西关',title:'饮啖茶先',course:'早茶街 · 连续弯',region:'XIGUAN',theme:'#64e7d7',length:1040,coordinates:[
 [0,0],[-1,-77],[-52,-130],[-110,-105],[-181,-140],[-248,-123],[-273,-74],[-227,-14],[-237,61],[-188,113],[-95,92],[-42,123],[10,74]]},
 {name:'海珠',title:'宵夜未散',course:'沿江路 · 高速弯',region:'HAIZHU',theme:'#ff8774',length:1100,coordinates:[
 [0,0],[-7,-116],[-88,-180],[-214,-145],[-312,-110],[-355,-49],[-326,44],[-241,93],[-109,77],[-33,87]]},
 // Long northbound straight over the historic road, then three switchbacks.
 {name:'北京路',title:'千年追逐',course:'千年古道 · 三连回头弯',region:'BEIJING LU',theme:'#ffaf45',length:1260,coordinates:[
 [0,0],[0,-134],[-29,-177],[-79,-173],[-109,-121],[-114,-47],[-154,-17],[-193,-50],[-207,-146],[-251,-172],[-295,-135],[-293,-55],[-253,-10],[-278,58],[-252,106],[-172,104],[-109,64],[-44,85],[-7,58]]},
 // The slalom rounds into two opposing hooks and a fast night-market run.
 {name:'江南西',title:'夜宵飞驰',course:'宝业路 · 连环 S 弯',region:'JIANGNANXI',theme:'#a58aff',length:1340,coordinates:[
 [0,0],[0,-91],[37,-146],[17,-190],[-81,-190],[-176,-127],[-243,-165],[-295,-145],[-291,-90],[-217,-35],[-149,-45],[-104,-12],[-115,32],[-176,50],[-240,84],[-227,138],[-164,158],[-80,129],[16,127],[44,81],[8,31]]}
];
// Splitters sit at corners, ramps on the straights in between. The signed
// distance encodes the left (-) or right (+) edge at the takeoff line.
const splitters=[[192,674],[225,616],[256,742],[208,410,798,1160],[152,348,698,1220]];
const takeoffs=[[-328,795],[99,-754],[388,-853],[-98,511,-1010],[-241,594,-848,1092]];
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
 const gates=splitters[id].map(s=>({s,side:curve(s)>0?-1:1}));
 const ramps=takeoffs[id].map(s=>({s:Math.abs(s),side:Math.sign(s)}));
 return {...meta,id,half,curve,yaw,point,gates,ramps};
}
