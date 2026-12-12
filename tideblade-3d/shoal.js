// Two reef companions, each in two instanced draws. +X is the swimming direction.
import * as T from './three.module.js';
const {sin,cos,PI,atan2}=Math;
const JOINT=-.34;

function fish(blue,tail){
  const pts=[],rgb=[],tint=new T.Color();
  function tri(a,b,c,ink,k=1){
    tint.setHex(ink).multiplyScalar(k);
    pts.push(...a,...b,...c);
    for(let j=0;j<3;j++)rgb.push(tint.r,tint.g,tint.b);
  }
  // A folded sail, with a ridge shared by its two lit faces.
  function fin(a,b,c,ridge,color,tip){
    tri(a,b,ridge,color);tri(b,c,ridge,tip,1.18);tri(c,a,ridge,color,.81);tri(c,b,a,color);
  }
  const dark=0x102644,cream=0xfffbd6,cyan=0x65f6ff,gold=0xffc32a,
        coral=0xff5d1c,ink=0x19216d;
  const back=blue?0x3659fe:0xff8121, belly=blue?cyan:0xffc241;
  if(tail){
    // The swift has a long forked caudal fin. The anemonefish has a blunt fan.
    for(const s of [-1,1]){
      const a=[.056,0,0],b=[-.028,s*.079,0],c=[blue?-.315:-.203,s*(blue?.235:.151),0];
      const d=[blue?-.152:-.26,0,0];
      for(const z of [-.047,.047]){
        const r=[-.112,s*.056,z];
        tri(a,b,r,blue?ink:dark);tri(b,c,r,blue?gold:coral,1.37);
        tri(c,d,r,blue?gold:0xff9329,1.52);tri(d,a,r,blue?gold:coral);
      }
    }
  }else{
    // A swept transverse outline inclines both bands towards the dorsal fin.
    const rows=[
      [-.39,.025,.022,dark],[-.322,.065,.04,blue?cyan:cream],
      [-.246,.105,.068,back],[-.168,.157,.097,blue?ink:dark],
      [-.083,.197,.119,blue?cyan:cream],[-.054,.207,.122,blue?ink:dark],
      [.087,.223,.132,back],[.11,.221,.13,blue?ink:dark],
      [.185,.206,.115,blue?cyan:cream],[.206,.196,.107,blue?ink:dark],
      [.331,.123,.081,back],[.441,.009,.012,belly]
    ];
    let prev;
    for(const [x,h,w,col] of rows){
      const ring=[];
      for(let i=0;i<6;i++){
        const a=PI*i/3,y=h*cos(a);
        ring.push([x-y*.165,y*(blue?1.17:1),w*sin(a)]);
      }
      if(prev)for(let j=0;j<6;j++){
        const k=(j+1)%6, low=j===2||j===3;
        const c=low&&col===back?belly:col,v=c===cream||c===cyan||low?1.73:1.21;
        tri(prev[j],prev[k],ring[j],c,v);tri(ring[j],prev[k],ring[k],c,v*.93);
      }
      prev=ring;
    }
    fin([.136,.173,0],[-.225,.12,0],[blue?-.383:-.171,blue?.456:.299,0],
      [-.119,.215,.043],blue?ink:coral,blue?cyan:gold);
    fin([.082,-.161,0],[-.181,-.135,0],[-.223,blue?-.345:-.266,0],
      [-.068,-.216,-.029],blue?ink:coral,gold);
    for(const s of [-1,1]){
      fin([.082,.039,s*.103],[.043,-.074,s*.103],[-.134,-.101,s*.24],
        [-.032,-.016,s*.164],gold,cream);
      // Dark iris set into a pale ring, with a single bright glint.
      const mid=[.276,.037,s*.114],out=[.276,.037,s*.137];
      for(let i=0;i<6;i++){
        const a=i*PI/3,b=(i+1)*PI/3;
        const pt=(angle,r,z)=>[.276+cos(angle)*r,.037+sin(angle)*r,s*z];
        tri(mid,pt(a,.055,.107),pt(b,.055,.107),cream,1.75);
        tri(out,pt(a,.041,.118),pt(b,.041,.118),dark);
      }
      tri([.278,.056,s*.139],[.301,.041,s*.14],[.301,.066,s*.14],cream,2.3);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.computeVertexNormals();
  return g;
}

export function shoal(){
  const root=new T.Group(),material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  root.name='reef-shoals';
  const swimmer=new T.Object3D(),joint=new T.Object3D();
  joint.position.x=JOINT;
  const groups=[false,true].map(blue=>{
    const count=blue?7:8;
    return [false,true].map(tail=>{
      const batch=new T.InstancedMesh(fish(blue,tail),material,count);
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
      batch.frustumCulled=false;
      batch.name=(blue?'swift':'anemonefish')+(tail?'-tail':'');
      root.add(batch);
      return batch;
    });
  });
  function update(t,p,menu,stage=1){
    // Keep the schools beyond the orbit radius of the player camera.
    root.position.set(menu?0:p.x,0,menu?0:p.z);
    for(let j=0;j<2;j++){
      const [body,tail]=groups[j],s=j?1:-1;
      const turn=t*(j?.311:.372)+(j?2.09:-.41)+stage*.23;
      const ax=menu?1.56-.52*j:3.12,az=menu?1.04:1.86;
      for(let i=0;i<body.count;i++){
        const seed=5.094*i+2.05*j,beat=t*(8.5+.67*sin(seed))+seed;
        const a=turn-i*.238+.068*sin(seed+t*1.29),c=cos(a),v=sin(a);
        const spread=(menu?.7:1);
        const x=s*((menu?4.19+j*1.76:8.24)+ax*v+spread*(i%3-1)*.47);
        const y=(menu?2.64-j*.51:4.12+.18*(stage-1))+
          spread*(.66*sin(i*2.14)+.36*cos(2*a+seed)+.1*sin(t*1.65+seed));
        const z=-(menu?5.46:10.66)+az*c+spread*.69*cos(seed*3);
        const size=(menu?.59:.94)*(1+.183*cos(i*3.533)-i*.028);
        swimmer.position.set(x,y,z);swimmer.scale.setScalar(size);
        swimmer.rotation.set(.083*cos(seed+t*2),atan2(az*v,s*ax*c)+.092*sin(beat),
          .103*sin(2*a+seed)+.058*cos(t*1.65+seed),'YZX');
        swimmer.updateMatrix();body.setMatrixAt(i,swimmer.matrix);
        joint.rotation.y=.49*sin(beat-.86);joint.updateMatrix();
        joint.matrix.premultiply(swimmer.matrix);
        tail.setMatrixAt(i,joint.matrix);
      }
      body.instanceMatrix.needsUpdate=tail.instanceMatrix.needsUpdate=true;
    }
  }
  return {root,update};
}
