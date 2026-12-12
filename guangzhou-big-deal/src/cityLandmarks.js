import {TAU} from './cityGeometry.js';
import {road} from './cityMap.js';

const pearl='#fff6d7', lemon='#ffd359', dark='#294864',jade='#218a86',cinnabar='#eb4e35';
const colors=['#265aa9','#5b6bc3','#7b56b5','#aa46b0','#dd478e','#ed4662','#f95636','#ff853b','#ffb62e'];

function canton(f,paint,shade){
  const g=f.child(0,0,3.88);
  shade(.51,3.39,1.84,.974,.27,-.64);shade(0,3.88,1.37,1.01,.42);
  for(const [r,y,h,c] of [[1.49,.071,.142,'#dc9052'],[1.423,.15,.08,pearl],[1.337,.247,.116,jade],[1.362,.332,.058,lemon],[1.294,.403,.093,pearl]]){
    g.drum(0,y,0,r,h,r*.731,c,24);
  }
  const height=5.884,turn=Math.PI*.803, n=20,levels=24;
  const at=(t,i)=>{
    const a=i*TAU/n;
    return [Math.sin(a)*(1-t)*1.016+Math.sin(a+turn)*.716*t,.432+t*height,
      Math.cos(a)*(1-t)*.812+Math.cos(a+turn)*.603*t];
  };
  const tint=t=>colors[Math.round(t*(colors.length-1))];
  for(let j=0;j<levels;j++){
    const t=j/levels,t1=(j+1)/levels;
    const p=at(t,0),q=at(t,5);
    const rx=Math.hypot(p[0],q[0]),rz=Math.hypot(p[2],q[2]);
    const c=tint(t);
    // Open lattice around a glazed lift core, with separate walking decks.
    g.drum(0,.432+(t+.5/levels)*height,0,.192,height/levels,.179,c,10);
    g.drum(0,p[1],0,rx*1.032,j%4===0?.071:.043,rz*1.038,j%4===0?pearl:c,22);
    for(let i=0;i<n;i++){
      const a=at(t,i),b=at(t1,i);
      g.rod(a,b,i%4===0?.037:.0275,i%2?c:pearl);
      if(i%2===0&&j%2===0)g.rod(a,at((j+2)/levels,i-3),.018,tint(t1));
    }
  }
  const crown=.432+height;
  for(const [r,h,y,c] of [[.718,.175,-.178,dark],[.743,.034,-.12,lemon],[.775,.082,-.052,pearl],
    [.746,.145,.042,'#3b7395'],[.787,.052,.13,lemon],[.762,.061,.184,pearl],[.619,.066,.243,'#629baa']]){
    g.drum(0,crown+y,0,r,h,r*.866,c,24);
  }
  for(let i=0;i<15;i++){
    const a=i*TAU/15,x=.566*Math.sin(a),z=.472*Math.cos(a);
    g.blob(x,crown+.326,z,.086,.084,.084,i%3?'#e25147':pearl);
  }
  g.drum(0,crown+.412,0,.283,.339,.238,pearl,12,.65);
  g.drum(0,crown+.617,0,.211,.17,.174,dark,12,.65);
  for(let i=0;i<8;i++)g.drum(0,crown+.754+i*.129,0,.099-i*.0095,.133,.099-i*.0095,i%2?pearl:cinnabar,8,.878);
  g.blob(0,crown+1.738,0,.05,.072,.05,cinnabar);
  for(const x of [-.473,.473])g.box(x,.36,1.091,.054,.692,.049,dark);
  g.box(0,.558,1.107,1.488,.417,.124,cinnabar);
  g.panel(paint.signs,0,.558,1.178,1.468,.393,paint.banner('广州塔',cinnabar,pearl));
}

function office(f,painter,shade,x,z,w,d,h,style,yaw=0) {
  const g=f.child(x,0,z,yaw);
  const trim=[pearl,'#a3eff2',lemon,'#d2eeff','#e7d9ff'][style%5];
  const tint=['#347594','#479295','#bc7151','#2b699d','#6d69a1'][style%5];
  shade(x+h*.148,z-h*.1,w*.655,d*.637,.25,yaw,true);
  shade(x,z,w*.586,d*.59,.44,yaw,true);
  g.box(0,.154,0,w+.14,.31,d+.111,tint,.61,pearl);
  g.box(0,.304,0,w+.176,.063,d+.153,pearl);
  const taper=style===3?.76:style===1?.897:1;
  const uv=painter.glass(style);
  const levels=h>3.5?2:1;
  const side=(t)=>1+(taper-1)*t;
  for(let k=0;k<4;k++){
    const v=g.child(0,0,0,Math.PI*k/2);
    const A=k%2?d:w,B=k%2?w:d;
    const pos=(i,t)=>v.at(i*A*side(t)/2,.333+t*(h-.333),B*side(t)/2);
    for(let j=0;j<levels;j++){
      const lo=j/levels,hi=(j+1)/levels;
      painter.walls.face([pos(-1,lo),pos(1,lo),pos(1,hi),pos(-1,hi)],'#ffffff',uv,j===0?.56:.89,1);
      v.rod([-A*side(hi)/2,.333+hi*(h-.333),B*side(hi)/2],[A*side(hi)/2,.333+hi*(h-.333),B*side(hi)/2],.028,trim);
    }
    v.rod([-A/2,.321,B/2],[-A*taper/2,h,B*taper/2],.039,trim);
    if(style===3||style===1){
      for(const k of [-1,1])v.rod([k*A*.219,.33,B*.502],[k*A*taper*.219,h,B*taper*.502],.02,trim);
    }
    if(style===4){
      v.rod([-A*.49,.331,B*.505],[A*.49,h,B*.505],.03,trim);
      v.rod([A*.49,.331,B*.505],[-A*.49,h,B*.505],.03,trim);
    }
  }
  g.box(0,h+.022,0,w*taper+.028,.066,d*taper+.028,trim,1,tint);
  g.box(0,h+.103,0,w*taper*.768,.118,d*taper*.769,trim);
  if(h>2.9){
    g.box(.041,h+.25,-.063,w*taper*.558,.24,d*taper*.488,tint,1,trim);
    for(const s of [-1,1]){
      g.drum(s*.151,h+.51,-.075,.023,.59,.024,trim,6);
      g.blob(s*.151,h+.81,-.075,.041,.039,.04,cinnabar);
    }
  }
}

function opera(f,paint,shade){
  const g=f.child(.477,0,-4.246,-.121);
  shade(.59,-4.31,2.067,.98,.36,.08);
  g.drum(0,.104,0,2.075,.209,1.034,'#c5a47e',12);
  g.drum(0,.234,0,2.013,.113,.984,pearl,12);
  for(const sign of [-1,1]){
    const v=g.child(sign*.773,.265,sign*.1,sign*.282);
    const low=v.ring(0,0,0,.976,.758,7), mid=v.ring(0,.51,0,1.044,.876,7,-.079);
    v.loft(low,mid,'#328496',false,.46);
    const peak=v.at(sign*.296,sign===1?1.214:.971,-.193);
    for(let j=0;j<7;j++){
      v.b.face([mid[j],mid[(j+1)%7],peak],[pearl,'#ffe4ca','#cde4db','#fffcdf'][j%4]);
      const a=j*TAU/7;
      v.rod([.976*Math.sin(a),0,.758*Math.cos(a)],[1.044*Math.sin(a-.079),.51,.876*Math.cos(a-.079)],.027,pearl);
    }
  }
  g.box(.022,.462,.916,1.49,.299,.082,jade);
  g.panel(paint.signs,.022,.466,.965,1.454,.288,paint.banner('花城剧场',jade));
}

function sky(f,paint,shade) {
  const towers=[
    [-5.82,-6.36,1.274,1.483,2.79,1,.084],[-4.202,-6.429,1.42,1.423,4.966,3,-.114],
    [-2.677,-6.57,1.031,1.111,3.242,4,-.114],[-1.29,-6.583,1.236,1.184,2.56,0,.025],
    [.433,-6.578,1.544,1.237,2.022,2,.016],[2.291,-6.411,1.257,1.419,3.852,1,-.177],
    [3.925,-6.348,1.337,1.549,5.714,0,.162],[5.756,-6.185,1.295,1.42,3.02,4,.127],
    [-5.657,-4.367,1.522,1.362,1.674,2,.062],[-3.348,-4.37,1.64,1.28,2.127,1,-.094],
    [3.841,-4.365,1.375,1.102,1.835,3,-.125],[5.572,-4.392,1.197,1.153,1.263,1,-.125],
  ];
  for(const spec of towers)office(f,paint,shade,...spec);
  opera(f,paint,shade);
}

function arch(f,x,wide) {
  const g=f.child(x,0,0), color=x>0?cinnabar:pearl;
  const dx=wide?1.32:.931;
  for(const other of [-1,1]){
    const X=other*dx;
    g.box(X,-.076,0,.093,.157,4.79,pearl);
    g.box(X,.124,0,.047,.043,4.758,wide?lemon:jade);
    for(let i=-7;i<=7;i++)g.box(X,.064,i*.32,.036,.116,.048,pearl);
    for (const side of [-1,1]){
      g.box(X,-.298,side*1.96,.181,.624,.484,'#c1784c');
      g.box(X,.105,side*2.189,.147,.227,.152,pearl,.84,lemon);
    }
    if(!wide){
      const point=t=>[X,.058+1.489*(1-t*t),t*2.12];
      for(let i=-8;i<8;i++){
        g.rod(point(i/8),point((i+1)/8),.085,color,6);
        if(i!==-8)g.rod([X,.092,i*2.12/8],point(i/8),.016,i%2?pearl:lemon);
      }
    }
  }
}
export function landmarks(f,paint,shade) {
  canton(f,paint,shade);sky(f,paint,shade);
  for (const s of [-1,1]){arch(f,road.x*s,false);arch(f,11.25*s,true);}
}
