// The post-race banquet is made from the same 3D drivers as the race.
import * as T from 'three';
import {makeHead} from './heads.js';
import {Batch,ID,looks,torso,arm,grip,rig} from './karts.js';

const {sin,cos,PI}=Math,TWOPI=PI*2,flat=[PI/2,0,0];
const V=(...a)=>new T.Vector3(...a);
const white=0xfff3ce,blue=0x245abd,gold=0xffb117,red=0xda1c29,steel=0xc6d6ec;

function setTable(b){
  function disc(x,y,z,r,h,c,f=.02,r2=r,n=20){
    b.rod([x,y,z],[x,y+h,z],r,c,f,r2,n);
  }
  // Folding banquet table. Red cloth, anodized rails and a gold-lined lazy Susan.
  for(const s of [-1,1])for(const t of [-1,1]){
    b.rod([.77*s,.036,.65*t],[-.77*s,.803,.65*t],.042,steel,.88);
    b.rod([.77*s,.041,.65*t],[.665*s,.091,.65*t],.052,0x251c2a);
  }
  disc(0,.816,0,1.34,.081,0x881214,.27,1.365,48);
  disc(0,.889,0,1.37,.015,red,.17,1.363,48);
  b.ring([0,.873,0],1.36,.022,gold,.72,flat,48);
  b.ring([0,.904,0],1.283,.009,white,.4,flat,48);
  disc(0,.914,0,.94,.034,0xe4af62,.46,.944,40);
  disc(0,.948,0,.944,.008,0xffda92,.16,.946,40);
  b.ring([0,.955,0],.926,.018,gold,.88,flat,40);
  // The two bamboo steamers have different fillings.
  for(const s of [-1,1]){
    const x=.405*s,z=.211;
    disc(x,.95,z,.333,.165,0xa96126,.11,.337,20);
    disc(x,1.111,z,.326,.005,0x65301e,.02);
    for(const y of [.986,1.076,1.123])b.ring([x,y,z],.33,.016,0xffb951,.1,flat,20);
    for(let j=0;j<7;j++){
      const q=j*TWOPI/6,r=j===6?0:.211,px=x+r*cos(q),pz=z+r*sin(q);
      if(s===1){
        b.ball([px,1.144,pz],[.102,.081,.102],white,.03,null,10);
        b.ball([px,1.206,pz],[.051,.045,.051],0xffe5a5);
      }else{
        disc(px,1.107,pz,.078,.107,0xffa40d,.09,.088,9);
        b.ball([px,1.214,pz],[.071,.036,.071],0xffdd67);
        b.ball([px,1.248,pz],[.032,.017,.032],0xed5414);
      }
    }
  }
  function plate(x,y,z,r){
    disc(x,y,z,r*.82,.036,white,.23,r,18);
    b.ring([x,y+.036,z],r*.952,.008,blue,.21,flat,16);
  }
  // Cantonese roast and gai lan.
  plate(0,.959,-.39,.329);
  for(let i=0;i<6;i++)b.ball([(i-2.5)*.075,1.043,-.393],[.054,.065,.174],i%2?0xcc4426:0xe8642c,.21,[0,.23,0]);
  for(let i=0;i<5;i++)b.ball([.13*(i-2),1.019,-.231],[.074,.041,.067],i%2?0x4d9524:0x81b721,.12);
  plate(.054,.957,.704,.185);
  for(let i=0;i<5;i++)b.ball([.06+(i-2)*.046,1.015,.707],[.028,.035,.109],i%2?0xe78430:0xffca53,.08,[0,-.22,0]);
  // Blue porcelain kettles, teacups, soy sauce saucers and chopsticks.
  for(const s of [-1,1]){
    const x=s*.657,z=-.347;
    b.ball([x,1.066,z],[.135,.116,.135],white,.24,null,14);
    b.ring([x,1.127,z],.119,.014,blue,.2,flat,16);
    b.ring([x,1.162,z],.083,.014,blue,.2,flat,16);
    b.ball([x,1.193,z],[.034,.037,.034],blue,.21);
    b.rod([x+s*.081,1.048,z],[x+s*.192,1.149,z],.062,white,.26,.022);
    b.ring([x-s*.129,1.089,z],.064,.017,white,.19,[0,0,0]);
    for(const q of [.375,1.11]){
      const a=PI/2-q,x=s*1.108*cos(a),z=-1.108*sin(a);
      plate(x,.905,z,.157);
      disc(x,.938,z,.068,.114,white,.26,.112);
      b.ring([x,1.041,z],.11,.009,blue,.23,flat,14);
      disc(x,1.045,z,.103,.009,0xe49942,.23);
    }
    plate(.78*s,.905,.72,.126);
    disc(.78*s,.942,.72,.087,.008,0x6d2a1e,.1);
    for(let k=0;k<2;k++)b.rod([.859*s+k*.03,.924,.811],[1.088*s+k*.03,.924,.457],.009,0xffcd61,.29,.015,6);
    disc(.401*s,.906,1.016,.077,.155,white,.15,.093,12);
    disc(.401*s,1.058,1.016,.084,.006,0x9e5017,.12,.084,12);
    b.ring([.401*s,1.041,1.016],.092,.007,blue,.22,flat);
    b.rod([1.161*s,.905,.135],[1.161*s,1.125,.135],.072,s>0?red:gold,.15,.072);
    b.rod([1.161*s,1.125,.135],[1.161*s,1.216,.135],.052,white,.2,.016);
  }
}

function seat(b){
  b.rod([0,.429,0],[0,.498,0],.322,red,.31,.313,16);
  for(const u of [-1,1])for(const s of [-1,1]){
    b.rod([u*.228,0,s*.228],[u*.171,.436,s*.171],.045,red,.18,.061,5);
    b.rod([u*.21,.18,s*.21],[u*.21,.18,-s*.21],.022,red,.19,.022,5);
    b.rod([u*.21,.18,s*.21],[-u*.21,.18,s*.21],.022,red,.19,.022,5);
  }
  b.ball([0,.549,0],[.27,.135,.216],0x172139);
  for(const s of [-1,1]){
    b.rod([s*.129,.578,0],[s*.218,.596,-.416],.139,0x24253a,.02,.127);
    b.ball([s*.218,.596,-.416],[.126,.126,.119],0x24253a);
    b.rod([s*.218,.596,-.416],[s*.206,.137,-.411],.123,0x202331,.03,.076);
    b.ball([s*.2,.098,-.478],[.091,.079,.162],0x1d2234);
    b.ball([s*.2,.042,-.478],[.092,.037,.162],white);
  }
}

function toast(b,s,j){
  if(j===3){
    // The last finisher has the bill, including the attention-grabbing red seal.
    b.box([-.091*s,.073,0],[.28,.359,.011],0xfff2d1,.014);
    b.box([-.091*s,.22,-.007],[.25,.04,.008],red,.01);
    for(let k=0;k<5;k++){
      b.box([-.038*s,.164-.045*k,-.007],[.116,.011,.006],0x555149);
      b.box([-.184*s,.164-.045*k,-.007],[.049,.011,.006],0x555149);
    }
    b.ring([-.158*s,-.019,-.016],.045,.009,red,.02);
    b.box([-.158*s,-.019,-.017],[.048,.016,.005],red);
  }else if(j===0){
    // The trophy has a pair of tea-pot handles.
    b.rod([0,-.111,0],[0,-.081,0],.127,0x562c25,.15,.116);
    b.rod([0,-.081,0],[0,.091,0],.043,gold,.87,.044);
    b.rod([0,.091,0],[0,.235,0],.057,gold,.84,.137,14);
    b.ring([0,.236,0],.132,.013,white,.67,flat);
    for(const x of [-1,1])b.ring([x*.132,.197,0],.054,.013,gold,.67);
  }else{
    b.rod([0,-.067,0],[0,.121,0],.068,white,.16,.087,14);
    b.ring([0,.087,0],.086,.009,blue,.19,flat);
    b.rod([0,.114,0],[0,.122,0],.08,0x9c4916,.24);
  }
}
function guest(id,j){
  const root=new T.Group(),i=ID.indexOf(id),b=new Batch(true,i),{add,bake}=rig(root,b);
  add('凳',seat,root);const torsoMesh=add('衣领',torso,root);
  const head=makeHead(id,true);head.position.set(0,1.508,0);head.rotation.y=PI;head.scale.set(1.106,1.02,1);torsoMesh.add(head);
  const arms=[],side=[1,-1,-1,1][j];
  for(const s of [-1,1]){
    const hand=add('握拳',grip,root,s);
    arms.push([s,add('臂',arm,root,s,true),add('手',arm,root,s,false),hand]);
  }
  const dish=add(j===3?'餐单':'举杯',toast,root,side,j);
  const sync=bake(),A=V(),B=V(),C=V(),dir=V(),bend=V(),axis=V(0,1,0);
  function aim(m,p,q,l){
    m.position.copy(p);dir.subVectors(q,p);m.scale.y=dir.length()/l;m.quaternion.setFromUnitVectors(axis,dir.normalize());
  }
  root.userData.tick=t=>{
    const q=t*3+j*.71,cheer=.5+.5*sin(q),last=j===3;
    torsoMesh.position.y=.121+.011*cos(q);
    torsoMesh.rotation.x=last?-.062:-.015;
    torsoMesh.rotation.z=.025*sin(q);
    head.rotation.set(last?-.161+.063*sin(q):.045*cos(2*q),PI+.142*sin(q*.77),.084*sin(q*.63),'YXZ');
    head.userData.pose?.(t,last?'lose':'win');
    torsoMesh.updateMatrix();
    for(const [s,up,fore,palm] of arms){
      A.set(.3*s,1.023,-.02).applyMatrix4(torsoMesh.matrix);
      if(s===side){
        if(last)palm.position.set(.261*s,1.139+.049*cheer,-.471);
        else palm.position.set((j?.316:.407)*s,(j?1.114:1.356)+cheer*(j?.19:.169),j?-.49:-.396);
        dish.position.copy(palm.position);dish.rotation.z=.054*sin(q);dish.rotation.x=last?-.237:.034*sin(q*1.35);
      }else palm.position.set(.267*s,1.01+.013*cheer,-.514);
      palm.rotation.z=s*.09;
      B.copy(palm.position);B.z+=.064;
      dir.subVectors(B,A);const d=dir.length();dir.normalize();
      bend.set(s*.62,-1,0);bend.addScaledVector(dir,-dir.dot(bend)).normalize();
      C.copy(A).lerp(B,.5).addScaledVector(bend,Math.sqrt(Math.max(.0001,.304**2-d*d*.25)));
      C.y=Math.max(.977,C.y);aim(up,A,C,.308);aim(fore,C,B,.306);
    }
    sync()
  };
  return root;
}
export function makeDinner(ids=ID){
  const root=new T.Group(),table=new Batch(true,0);setTable(table);root.name='包尾埋单';root.add(table.build('宵夜桌'));
  const seats=ids.map((id,j)=>{
    const person=guest(id,j),side=j%2===1?1:-1;
    person.position.set((j<2?.663:1.582)*side,0,j<2?-1.416:-.467);
    person.rotation.y=PI-(j<2?.229:.681)*side;
    person.name=id;root.add(person);return person;
  });
  root.userData.seats=seats;
  root.userData.tick=t=>{for(const p of seats)p.userData.tick(t)};
  root.userData.tick(0);
  return root;
}
