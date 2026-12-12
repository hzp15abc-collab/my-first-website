// The palace precinct. All geometry is built once in world space. The main
// masses carry their own baked cool fill, warm spill, and contact gradients.
// Fine details have a separate distance budget and no simulation state.
import * as T from './three.module.js';
import {blocks} from './court.js';
const {abs,cos,sin,min,max,PI,pow,sqrt,round,floor,ceil,hypot}=Math;
const TAU=2*PI;
const colors=new Map();
function color(c){
  if(typeof c!=='number')return c;
  if(!colors.has(c))colors.set(c,new T.Color(c).toArray());
  return colors.get(c)
}
function tint(c,t,r=1,g=1,b=1){
  const v=color(c);return [v[0]*r*t,v[1]*g*t,v[2]*b*t]
}
function mix(a,b,k){
  a=color(a);b=color(b);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]
}
const stone=0x8092a0,slate=0x38495b,ink=0x091420,rose=0x892923,
      dark=0x421b20,glaze=0x956535,gold=0xdeaa5b,celadon=0x296367,
      jade=0x224449,ochre=0xba6b2d,rim=0xe1b472,ember=0xff912d;
// Every surface shares a single material, including the painted timbers.
// Finish IDs 1..6 are glazed tiles, masonry, plaster, lintel, wood and paper.
function paint(s){
  s.vertexShader='attribute vec3 finish; varying vec3 pat;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pat=finish;');
  s.fragmentShader=`
varying vec3 pat;
float hs(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1123,.1147));
  a+=dot(a,a.zyx+33.33);
  return fract((a.x+a.y)*a.z);
}
float mottled(vec2 uv){
  vec2 p=floor(uv),f=fract(uv);
  f=f*f*(3.-2.*f);
  return mix(mix(hs(p),hs(p+vec2(1,0)),f.x),mix(hs(p+vec2(0,1)),hs(p+1.),f.x),f.y);
}
float seams(vec2 q,float w,vec2 fw){
  vec2 h=abs(fract(q+.5)-.5);
  vec2 e=1.-smoothstep(vec2(w),vec2(w)+fw,h);
  return max(e.x,e.y);
}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 uv=pat.xy;
  vec2 fw=max(fwidth(uv),.0001);
  float detail=1.-smoothstep(.04,.23,max(fw.x,fw.y));
  float grain=hs(gl_FragCoord.xy)*.085-.042;
  float k=pat.z;
  if(k>.5){
    diffuseColor.rgb*=1.+grain;
    if(k<1.5){
      vec2 p=uv*vec2(5.2,3.8);
      float a=fract(p.x);
      float r=smoothstep(.11,.17,a)-smoothstep(.44,.49,a);
      float line=1.-smoothstep(.01,.18,fract(p.y));
      float gloss=pow(max(0.,cos((a-.32)*6.283)),10.);
      diffuseColor.rgb*=mix(.95,.65+r*.66+gloss*.67-.21*line,detail);
      diffuseColor.rgb+=vec3(.1,.15,.17)*gloss*detail;
    }else if(k<2.5){
      vec2 p=uv*vec2(1.25,2.8);
      p.x+=mod(floor(p.y),2.)*.5;
      float seams2=seams(p,.015,fw*vec2(1.2,2.9));
      float grain2=hs(floor(p))*.22;
      diffuseColor.rgb*=.89+grain2-.45*seams2*detail+detail*(mottled(uv*15.)-.5)*.18;
    }else if(k<3.5){
      float dust=mottled(uv*2.1)*.65+mottled(uv*19.)*.35;
      float streak=mottled(uv*vec2(8.,1.4));
      diffuseColor.rgb*=.54+dust*.59+streak*.32;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.19,.2),.33*smoothstep(.75,.96,dust)*detail);
    }else if(k<4.5){
      vec2 p=uv*vec2(2.,2.);
      float wave=.5*(1.+sin(3.14*p.x*5.));
      float y=abs(fract(p.y)-.5);
      float sw=1.-smoothstep(.03,.095,abs(y-wave*.29));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.235,.05),detail*(.59*sw+.24*seams(p,.035,2.*fw)));
    }else if(k<5.5){
      float wood=mottled(uv*vec2(28.,1.1));
      diffuseColor.rgb*=.8+.37*wood;
    }else{
      vec2 p=uv*vec2(7.,8.);
      float bars=seams(p,.035,fw*7.);
      float fret=seams(vec2(p.x-p.y,p.x+p.y),.024,fw*10.);
      diffuseColor.rgb*=1.-.8*clamp(bars+fret*.55,0.,1.)*detail;
    }
  }`)
}
export function palace(lite=false){
  const root=new T.Group(),lights=[],nearby=[],atlas=[];
  root.name='禁城 · 宫阙';
  const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  if(!lite)mat.onBeforeCompile=paint;
  const chunks=new Map();
  let current=null,seed=71311;
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  let X=0,Z=0,A=1,B=0,cell;
  function sector(x,z){
    cell=Math.round(x/35)+','+Math.round(z/35);
    layer(0); orient(x,z,0)
  }
  function layer(j){
    const key=cell+','+j;
    current=chunks.get(key);
    if(!current){
      current={j,key,p:[],c:[],u:[],i:[]};
      chunks.set(key,current)
    }
  }
  function orient(x,z,n){
    X=x;Z=z;A=[1,0,-1,0][n];B=[0,1,0,-1][n]
  }
  function vertex(p,k,u,v,id){
    const {x,y,z}=p;
    current.p.push(X+A*x+B*z,y,Z+A*z-B*x);
    const c=color(k);
    current.c.push(c[0],c[1],c[2]);
    if(!lite)current.u.push(u,v,id)
  }
  function pt(x,y,z){return {x,y,z}}
  function tri(a,b,c,col,t=col,v=t){
    const m=current.p.length/3;
    vertex(a,col,0,0,0);vertex(b,t,0,0,0);vertex(c,v,0,0,0);
    current.i.push(m,m+1,m+2)
  }
  function quad(a,b,c,d,k,l=k,id=0,u=0,v=0,w=1,h=1,kr=k,lr=l){
    const m=current.p.length/3;
    vertex(a,k,u,v,id);vertex(b,kr,u+w,v,id);
    vertex(c,lr,u+w,v+h,id);vertex(d,l,u,v+h,id);
    current.i.push(m,m+1,m+2,m,m+2,m+3)
  }
  function face(x,y,z,w,h,k,l=k,id=0){
    const a=x-w*.5,b=x+w*.5;
    quad(pt(a,y,z),pt(b,y,z),pt(b,y+h,z),pt(a,y+h,z),k,l,id,a,y,w,h)
  }
  function side(x,y,z,w,h,k,l=k,id=0){
    const a=z-w*.5,b=z+w*.5;
    quad(pt(x,y,a),pt(x,y,b),pt(x,y+h,b),pt(x,y+h,a),k,l,id,a,y,w,h)
  }
  function flat(x,y,z,w,d,k,l=k,id=0){
    const a=x-w*.5,b=x+w*.5,c=z-d*.5,e=z+d*.5;
    quad(pt(a,y,c),pt(b,y,c),pt(b,y,e),pt(a,y,e),k,l,id,a,c,w,d)
  }
  function box(x,y,z,w,h,d,k,top=k,shade=.59,id=0){
    const low=tint(k,shade),left=tint(k,1.08,.8,1,1.18),right=tint(k,.74,.77,.9,1.14);
    face(x,y,z+d*.5,w,h,low,k,id);
    face(x,y,z-d*.5,w,h,tint(low,.63),tint(k,.74),id);
    side(x-w*.5,y,z,d,h,tint(left,shade),left,id);
    side(x+w*.5,y,z,d,h,tint(right,shade),right,id);
    flat(x,y+h,z,w,d,top)
  }
  function lathe(x,y,z,profile,n=8,hot=false,stretch=1){
    for(let i=0;i<n;i++){
      const a=i*TAU/n,b=a+TAU/n;
      const cs=cos(a),ss=sin(a),ct=cos(b),st=sin(b);
      const ka=hot?1.08-.09*abs(ss):.49+.26*cs-.27*ss,kb=hot?1.08-.09*abs(st):.49+.26*ct-.27*st;
      let prev1,prev2,k1,k2;
      for(let j=0;j<profile.length;j++){
        const [dy,r,c]=profile[j],p=pt(x+r*ss,y+dy,z+r*cs*stretch),q=pt(x+r*st,y+dy,z+r*ct*stretch);
        const u=tint(c,ka),v=tint(c,kb);
        if(j)quad(prev1,prev2,q,p,k1,u,0,0,0,0,0,k2,v);
        prev1=p;prev2=q;k1=u;k2=v
      }
    }
  }
  function lantern(x,y,z,r){
    lights.push({x:X+x*A+z*B,y,z:Z+z*A-x*B});
    const h=r*1.24;
    lathe(x,y,z,[[-h,.43*r,0xd06316],[-.8*h,.75*r,0xe2330b],[0,r,0xff923b],[.46*h,.95*r,0xffca60],[.91*h,.57*r,0xef4b16],[h,.43*r,0xb34019]],lite?6:10,true);
    layer(1);
    for(const j of [-1,1])box(x,y+j*h-.042,z,r,.084,r,0x854127,gold);
    face(x,y-h-r*1.06,z,r*.26,r*1.06,0xe33519,0xe8af48);
    if(!lite)side(x,y-h-r*1.06,z,r*.28,r*1.06,0x942b1c,0xfda73e);
    layer(0)
  }
  function plaque(text,x,y,z,h){
    if(!text)return;
    const w=h*(text.length*.76+.34);
    face(x,y-h*.5,z,w,h,0xe4b576,rim);
    face(x,y-h*.44,z+.02,w-.11*h,h*.88,0x09283b,0x0b1522);
    face(x,y-h*.38,z+.03,w-.21*h,h*.76,0x19375a,0x091628);
    atlas.push({text,x:X+A*x+B*(z+.045),y,z:Z+A*(z+.045)-B*x,A,B,w:w-.21*h,h:h*.76})
  }

  // Four curved faces share their corner seams. The doubled eave, hollow
  // ridge, sweeping endcaps and little ridge animals silhouette against the sky.
  function roof(x,z,w,d,y,rise,s,cool=false){
    const ridge=max(.04,(w-d*.93)*.5);
    const h=y+rise,steps=lite?4:6;
    const wing=min(.58*rise,1.24*s),drop=.39*s;
    const peak=cool?0x557384:0xb48850;
    for(let n=0;n<4;n++){
      orient(x,z,n);layer(0);
      const u=(n%2?d:w)/2,v=(n%2?w:d)/2;
      const nx=n%2?6:lite?10:16;
      const shade=[1,.82,.61,1.24][n];
      function at(a,t){
        const blend=pow(abs(a),3.6)*pow(1-t,1.75);
        const lift=rise*t*(.46+.54*t)+wing*blend;
        return pt(a*(u+(n%2?-u:ridge-u)*t),y+lift,v-(n%2?v-ridge:v)*t)
      }
      const row=[];
      for(let a=0;a<=nx;a++){
        const q=a/nx*2-1,rail=[];
        for(let j=0;j<=steps;j++)rail.push(at(q,j/steps));
        row.push(rail)
      }
      const palette=[0xa6b8bd,0x6d848e,0x50595d,0x454a4c,0x5c5548,0x72533b,peak];
      for(let i=0;i<nx;i++){
        const a=row[i],b=row[i+1];
        for(let j=0;j<steps;j++){
          const tone=f=>tint(palette[round(f/steps*6)],shade*(.91+.1*rng()));
          quad(a[j],b[j],b[j+1],a[j+1],tone(j),tone(j+1),1,a[j].x,j*v/steps,b[j].x-a[j].x,v/steps)
        }
        const p=a[0],q=b[0];
        if(lite&&w>20){
          for(let m=0;m<5;m++){
            const j=2*(i+m*.2)/nx-1;
            const t1=at(j,0),t2=at(j,.43),t3=at(j,1);
            for(const [a,b] of [[t1,t2],[t2,t3]]){
              quad(pt(a.x,a.y+.046,a.z),pt(a.x+.066,a.y+.046,a.z),pt(b.x+.078,b.y+.042,b.z),pt(b.x,b.y+.042,b.z),0x8797a0)
            }
          }
        }
        const low=(v,t)=>pt(v.x,v.y-t*drop,v.z-.05*t);
        quad(low(p,1),low(q,1),p,q,ink,glaze,4,p.x,y,q.x-p.x,drop);
        quad(low(p,.27),low(q,.27),p,q,0xc68a4b,0xd8bd8c);
        tri(low(p,1),low(q,1),pt(0,y-.39*s,0),0x102028,0x14242c,0x411b16);
        layer(1);
        const count=ceil((q.x-p.x)/.225);
        for(let m=0;m<count;m++){
          const u=(m+.5)/count,cx=(q.x-p.x)*u+p.x,cy=(q.y-p.y)*u+p.y;
          const k=(q.x-p.x)*.4/count;
          face(cx,cy-.155*s,v+.035,k*2,.16*s,0x443327,0xcb9b5d);
          if(!lite)face(cx,cy-.315*s,v+.014,k*.87,.14*s,0x894727,0xe4b463)
        }
        layer(0)
      }
      // Corner boards with a downward return and gilded top.
      const shift=(p,a,t)=>pt(p.x+a*s,p.y+t*s,p.z+.12*s);
      for(let j=0;j<steps;j++){
        const p=row[nx][j],q=row[nx][j+1],v=shift(p,-.04,.27),b=shift(q,-.04,.27);
        quad(shift(p,.06,-.1),shift(q,.06,-.1),b,v,0x775032,0xd4ad70);
        quad(v,b,shift(q,-.18,0),shift(p,-.18,0),0xf5ca86,0x8c693e)
      }
      const e=row[nx][0];
      tri(shift(e,.66,.6),shift(e,0,.25),shift(e,0,-.3),gold,0xb08151,ochre);
      layer(1);
      for(let j=0;j<6;j++){
        const p=at(1,.035+.05*j),q=shift(p,0,.42+.17*(j===0));
        tri(shift(p,-.23,.2),q,shift(p,.1,.17),0x83552d,rim,0xae8250);
        tri(shift(q,-.09,-.05),shift(q,.085,.068),shift(q,.15,-.05),glaze,rim,gold)
      }
    }
    orient(x,z,0);layer(0);
    box(0,h-.06,0,ridge*2+.42*s,.32*s,.45*s,0x87653e,rim);
    box(0,h+.24*s,0,ridge*2+.53*s,.138*s,.58*s,0xdba360,0xeed9ad);
    for(const j of [-1,1]){
      const f=(a,b)=>pt((ridge+a*s)*j,h+b*s,.33*s);
      quad(f(-.47,.3),f(.41,.25),f(.19,.85),f(-.06,.79),glaze,rim);
      tri(f(-.15,.64),f(.18,1.18),f(.36,.45),0x87653c,gold,glaze);
      tri(f(-.53,.24),f(-.83,.63),f(-.02,.64),glaze,0xe9b761,0x956833)
    }
  }
  function frame(x,y,z,a,s){
    const b=y-.83*s;
    face(x,b,z,a,.8*s,0x162337,celadon,4);
    for(const j of [-.78,-.36,-.055]){
      face(x,y+j*s,z+.02,a,.034*s,gold,0x9c7148)
    }
    layer(1);
    const dx=a/round(a/(.8*s));
    for(let u=x-a*.5+dx*.5;u<x+a*.5;u+=dx){
      face(u,y-.69*s,z+.05,.22*s,.29*s,0x563e28,0xd6ac69);
      face(u,y-.48*s,z+.1,.46*s,.13*s,jade,0x72a69b);
      face(u,y-.35*s,z+.17,.63*s,.15*s,0x154454,0x327a7c);
      face(u,y-.25*s,z+.19,.26*s,.12*s,0x7b3928,gold)
    }
    layer(0)
  }
  function building({x,z,w,d,h,name},outer=false){
    sector(x,z);
    const dbl=h>10.9,s=min(1.2,h/9.7);
    const base=min(1.5,h*.102),height=h*(dbl?.485:.615);
    const top=height-.82*s;
    box(0,0,0,w,base,d,stone,stone,.29,2);
    const bands=[[0,.26,0x424f57],[.23,.095,0x849094],[.75,.16,0x596878],[.92,.08,0xa3b6c0]];
    for(const [y,t,c] of bands){
      box(0,y*base,0,w+.065,t*base,d+.065,c,c,.67,2)
    }
    for(let n=0;n<4;n++){
      orient(x,z,n);
      const W=n%2?d:w,D=n%2?w:d,f=D*.5;
      const bays=max(3,round(W/8)*2+1),dx=(W-.68)/bays;
      const r=min(dx*.098,.32);
      const wall=f-1.06*r;
      face(0,base,wall,W,top-base+.23,dark,0x28191a,5);
      face(0,base,wall+.02,W,.24,0x261b1b,0x6d4130);
      // The arcade runs along all four facades, including rear alleys.
      for(let j=0;j<=bays;j++){
        const u=(j-bays*.5)*dx;
        const hasLamp=(!outer&&n%2===0&&(j===1||j===bays-1||bays>=7&&(j===(bays>>1)||j===(bays>>1)+1)));
        const warm=hasLamp?0xc83617:0x722422;
        lathe(u,base,wall+.22*r,[[0,r*1.25,slate],[.25,r,stone],[.27,r,0x3e211c],[(top-base)*.68,r,warm],[top-base+.21,r,0x491619]],lite?5:8);
        layer(1);
        for(const a of [base+.34,top-.31]){
          face(u,a,wall+r*1.26,1.65*r,.05,gold)
        }
        if(hasLamp){
          layer(0);
          const R=.37*s;
          const ly=max(3.54,top-.95*s);
          const offset=abs(u)>3?.49*s:-.56*s;
          const lx=u-Math.sign(u)*offset;
          face(lx,ly,wall+r+.38,.036,top+.16-ly,0x954226);
          lantern(lx,ly,wall+r+.38,R)
        }
        if(j===bays)break;
        const a=u+dx*.5,b=dx-1.68*r;
        const door=abs(a)<.12&&n%2===0;
        const paper=(j+n+round(abs(x)+abs(z)))%5;
        const lit=n!==2&&(dbl||paper<3);
        const bottom=base+(door?.62:.97),hh=top-bottom-.28,zz=wall+.065;
        const candle=paper===1?0xdd793a:paper===2?0xb66432:0x9b4c26;
        const lit0=lit?candle:0x3f4041,lit1=lit?0x361415:0x182126;
        layer(0);
        if(lite){
          const k=lit?.85:.58;
          face(a,bottom,zz,b,hh*.21,tint(lit0,k*.56));
          face(a,bottom+hh*.21,zz,b,hh*.26,tint(lit0,k));
          face(a,bottom+hh*.47,zz,b,hh*.3,tint(lit0,k*.54));
          face(a,bottom+hh*.77,zz,b,hh*.23,tint(lit0,k*.28));
        }else face(a,bottom,zz,b,hh,lit0,lit1,6);
        for(let i=1;i<4;i++)face(a+i*b/4-b*.5,base,zz+.04,lite?.135:.089,top-base,0x351619,0x25151b,5);
        for(const k of [0,.23,.76])face(a,bottom+k*hh,zz+.06,b,lite?.136:.086,0x35161a,0x633820);
        if(door)face(a,base+.2,zz+.07,.048,top-base-.2,ink);
        layer(1);
        const panes=lite?8:12;
        for(let i=1;i<panes;i++){
          const p=a+i*b/panes-b*.5;
          face(p,bottom,zz+.041,.042,hh,0x50221c,0x231923)
        }
        for(let i=1;i<7;i++)face(a,bottom+hh*i/7,zz+.042,b,lite?.077:.053,0x35181a);
        if(!outer){
          for(let i=0;i<4;i++){
            const p=a+b*((i+.5)*.25-.5),k=bottom-base-.29;
            face(p,base+.19,zz+.06,b*.19,k,0x68231f,0x9c3a23);
            face(p,base+.23,zz+.07,b*.16,k-.079,0x3d161c,0x53221e)
          }
        }
        layer(0)
      }
      frame(0,height,f+.06,W+.28,s);
      if(n===0&&name){
        plaque(name,0,top+.12*s,f+.38,1.41*s);
        const tw=W*.31;
        for(let i=0;i<6;i++){
          const u=i*base/6;
          face(0,u,f+.24-i*.035,tw,base/6,0x425465,0x96a3ab,2);
          face(0,u+base/6-.083,f+.241-i*.035,tw,.084,0x9eacaf);
          flat(0,u+base/6,f+.223-i*.035,tw,.034,0xc9c8bf)
        }
      }
    }
    if(dbl){
      roof(x,z,w+2.55,d+2.55,height,1.7*s,s);
      const h1=height+1.85*s;
      box(0,height+.16,0,w-3,h1-height-.14,d-3,rose,0x5e2520,.48,5);
      for(let n=0;n<4;n++){
        orient(x,z,n);
        const W=(n%2?d:w)-3,f=((n%2?w:d)-3)*.5;
        frame(0,h1,f+.07,W+.22,s);
        for(let i=-floor(W/4);i<=floor(W/4);i++)face(i*2,height+.18,f+.08,.15,h1-height-.9*s,0xb28145,0xffb257)
      }
      roof(x,z,w+1.4,d+1.4,h1,h-h1-.87*s,s)
    }else roof(x,z,w+2.33,d+2.33,height,h-height-.87*s,s,outer)
  }
  function wall({x,z,w,d},outer=false){
    sector(x,z);
    const span=max(w,d),thick=min(w,d),ridge=outer?7.4:3.4,Y=ridge-.44;
    orient(x,z,w>d?0:1);
    box(0,0,0,span,Y,thick,0x762421,0x3f181b,.28,3);
    box(0,0,0,span,.51,thick+.095,slate,0x75858c,.58,2);
    box(0,Y-.21,0,span,.22,thick+.075,dark,0xac813c,1);
    box(0,Y,0,span+.065,.11,thick+.83,0x46392d,0x998866,1);
    for(const s of [-1,1]){
      const q=thick*.5+.42;
      quad(pt(-span*.5,Y+.11,s*q),pt(span*.5,Y+.11,s*q),pt(span*.5,ridge,0),pt(-span*.5,ridge,0),
          0x746247,0x8b7958,1,0,0,span,q);
      tri(pt(s*span*.5,Y+.11,-q),pt(s*span*.5,Y+.11,q),pt(s*span*.5,ridge,0),slate);
      face(0,Y,s*q,span,.05,glaze,gold);
      face(0,Y-.46,s*(thick*.5+.012),span,.24,0x6b2522,0x361820);
      layer(1);
      const dx=span/round(span/.24);
      for(let u=-span*.5+dx*.5;u<span*.5;u+=dx)face(u,Y-.018,s*(q+.015),dx*.58,.14,0x4f3927,0xbba376);
      layer(0)
    }
    box(0,ridge,0,span,.12,.21,glaze,0xa89979)
  }
  function gate(x,z,s,name){
    sector(x,z);
    const y=4.52;
    box(0,y,0,14.8,.95,1.65,rose);
    flat(0,y,0,14.8,1.65,0x25151c);
    for(const n of [0,2]){
      orient(x,z,n);
      frame(0,y+.85,.92,15,.96);
      if(name)plaque(name,0,y+.16,1.28,1.07);
      for(const sign of [-1,1]){
        const u=sign*6.66;
        lathe(u,.02,.27,[[0,.42,slate],[.52,.42,stone],[.55,.408,0x56171d],[3.78,.408,0xcf421f],[4.75,.408,0x562112]],8);
        face(u,3.94,.95,.035,.8,gold);
        lantern(u,3.93,.946,.35)
      }
    }
    roof(x,z,16.8,5.2,y+1,2.3*s,.92)
  }
  function railing(x,z,w,h){
    const stoneDark=0x485765,edge=0x8ba2ad;
    box(x,.01,z,w,h*.24,.45,slate,stone);
    box(x,h*.26,z,w,h*.48,.3,stoneDark,edge,.86,2);
    box(x,h*.73,z,w,.118,.42,stoneDark,edge);
    const d=w/round(w/2);
    for(let j=-w/2+.09;j<w/2+.14;j+=d){
      const u=x+j-.09;
      box(u,.13,z,.24,.77*h,.47,stone,edge);
      layer(1);
      box(u,.89*h,z,.32,.11,.39,stoneDark,edge);
      if(!lite)lathe(u,h*.89,z,[[0,.19,slate],[.097,.2,stone],[.22,.074,edge],[.26,0,edge]],6)
      if(j+d<w/2+.14){
        for(const i of [-1,1]){
          face(u+d*.5,h*.35,z+i*.16,d-.41,h*.3,0x303f4d,0x6f8090);
          face(u+d*.5,h*.37,z+i*.17,d-.51,h*.26,stone,0x52647a)
        }
      }
      layer(0)
    }
  }
  function prop(o){
    const {kind,x,z,w,d,h}=o;
    sector(x,z);
    if(kind==='rail')railing(0,0,w,h);
    if(kind==='canal'){
      flat(0,.019,0,w,d,0x142636,0x435969);
      for(let j=-1;j<=1;j+=2){
        railing(0,1.85*j,w,h);box(j*(w*.5-.1),0,0,.24,.3,d,slate,stone)
      }
      for(let i=0;i<w*5;i++)flat((rng()-.5)*(w-2),.026,(rng()-.5)*3,.24+rng(),.012+rng()*.05,0x677686)
    }
    if(kind==='lamp'){
      box(0,0,0,w,.34,d,stone);
      lathe(0,.31,0,[[0,.52,slate],[.29,.27,stone],[1,.21,slate],[1.25,.57,stone],[1.31,.57,gold]],6);
      flat(0,1.61,0,1.08,1.08,0xb48058);
      for(const n of [0,1,2,3]){
        orient(x,z,n);
        face(0,1.61,.4,.83,.72,0xee6824,0xffcf6c,6);
        for(const u of [-.4,-.21,.21,.4])face(u,1.61,.421,.059,.72,0x753c25);
      }
      lathe(0,2.31,0,[[0,.74,0xba8441],[.15,.71,0x704c36],[.38,.19,0x75949a],[.49,.06,gold],[.51,0,rim]],8);
      lights.push({x,y:2,z})
    }
    if(kind==='pot'){
      lathe(0,0,0,[[0,.68,slate],[.21,.73,stone],[.24,.54,0x644637],[.33,.64,0x595046],[.72,.75,0x765c41],[1.1,.69,0x80644a],[1.27,.65,0xab7950],[1.31,.71,gold],[1.36,.59,0xb08e5d],[1.2,.56,ink],[1.2,0,slate]],12);
      for(const i of [0,2]){
        orient(x,z,i);
        lathe(0,.82,.69,[[0,.14,glaze],[.16,.18,0xca9747],[.31,.06,gold]],6,false,.61);
        for(const s of [-1,1])face(s*.1,.78,.824,.05,.2,gold);
        face(0,.73,.8,.22,.062,gold)
      }
    }
    if(kind==='box'){
      const pieces=round(w/1.8),gap=w/pieces;
      for(let k=0;k<pieces;k++){
        const a=-w/2+gap*(.5+k);
        box(a,.03,0,gap-.07,h-.03,d,0x58342a,0x68483d,.44,5);
        for(const i of [-1,1]){
          box(a+gap*i*.34,.03,0,.128,h,d+.04,0x212735,slate);
          face(a,h*.75,d*.5*i+.01*i,gap-.07,.103,ink,gold);
          face(a,h*.54,d*.5*i+.018*i,.19,.29,0x493129,0xb7884e);
          face(a,h*.65,d*.5*i+.022*i,.044,.086,ink)
        }
      }
    }
    if(kind==='pine'){
      box(0,0,0,w,.48,d,slate,stone,.34,2);
      box(0,.46,0,w+.06,.15,d+.06,stone,0x747f88);
      flat(0,.62,0,w-.35,d-.35,0x16282b);
      lathe(0,.59,0,[[0,.52,ink],[.88,.32,0x644138],[3.7,.25,0x2c2724],[4.76,.1,0x161e21]],8);
      // Cantilever branches start above the free camera volume.
      for(let i=0;i<(lite?11:17);i++){
        const a=i*2.41,R=1-i/23,b=1.65*R,t=3.94+i*.16;
        const ox=cos(a)*b,oz=sin(a)*b;
        if(i%3===1)tri(pt(0,t-1.08,0),pt(ox,t,oz),pt(0,t-.49,0),0x413229,ink);
        const radius=R*(.8+rng()*.66);
        const count=lite?7:11,low=pt(ox,t-.35,oz),high=pt(ox,t+.31,oz);
        let first,prev;
        for(let j=0;j<=count;j++){
          const u=(j+i*.17)*TAU/count,r=radius*(.66+rng()*.44);
          const next=j===count?first:pt(ox+r*cos(u),t-.21+rng()*.35,oz+r*sin(u));
          if(!j)first=next;
          else{
            tri(prev,next,high,0x243e43,0x385460,0x617278);
            tri(prev,next,low,0x0e2123,0x091b1a,0x15262a)
          }
          prev=next
        }
        layer(1);
        if(!lite)for(let j=0;j<32;j++){
          const i=cos(j*1.71),q=sin(j*1.71),r=(.55+rng()*.49)*radius;
          const y=t+.05+rng()*.06;
          const a=pt(ox+i*r,y,oz+q*r),b=pt(ox+i*r-q*.25,y-.18,oz+q*r+i*.25);
          const c=pt(ox+i*r+q*.23,y-.18,oz+q*r-i*.23);
          const d=pt(ox+i*(r+.25),y-.25,oz+q*(r+.25)),e=tint(0x385761,.6+rng()*.6);
          tri(a,b,d,e,0x0e2427,0x213b44);
          tri(a,d,c,e,0x122937,0x132e25)
        }
        layer(0)
      }
    }
    if(kind==='rock'){
      for(let k=0;k<9;k++){
        const b=.32+rng()*.48,H=1.4+rng()*1.53;
        lathe((rng()-.5)*2.64,0,(rng()-.5)*1.68,[[0,b,ink],[1,b*.67,slate],[H-.5,b,stone],[H,.11,0x99a6a8],[H,0,slate]],5)
      }
    }
    if(kind==='lion')lion(x,z,w,d)
  }
  function lion(x,z,w,d){
    box(0,0,0,w,.58,d,slate,stone,.52,2);
    box(0,.13,0,w+.04,.082,d+.04,stone,0x98a4ac);
    box(0,.5,0,w+.05,.15,d+.05,stone,0x93a6aa);
    const bronze=0x825b3d,patina=0x49605a;
    lathe(0,.64,-.11,[[0,.56,0x3f443f],[.29,.62,patina],[.91,.37,bronze],[1.1,.46,0x8e6944]],9,false,1.16);
    for(const i of [-1,1]){
      lathe(.32*i,.65,.55,[[0,.26,bronze],[.16,.22,0xaf7b47],[.19,.146,0x2f393b],[.71,.18,patina],[.96,.15,gold]],7);
      lathe(.42*i,.65,-.39,[[0,.21,bronze],[.35,.3,patina],[.63,0,bronze]],7)
    }
    lathe(0,1.55,.35,[[0,.24,patina],[.21,.48,bronze],[.47,.55,patina],[.72,.42,0x9c724e],[.82,.07,rim],[.82,0,gold]],9);
    lathe(0,1.69,.8,[[0,.15,0x584c39],[.1,.25,bronze],[.14,.22,ink],[.17,.24,gold],[.24,.27,0x8a6a44],[.34,.12,patina],[.34,0,bronze]],8);
    for(const j of [-1,1]){
      face(.21*j,2.03,.844,.113,.075,ink,gold);
      tri(pt(j*.17,2.08,.91),pt(j*.46,2.24,.67),pt(j*.3,2.06,.88),gold,0xb67940);
      for(let i=0;i<6;i++){
        const a=i*.44-.92;
        lathe(j*.47*cos(a),1.93+.42*sin(a),.5,[[0,.13,0x3a392b],[.1,.15,bronze],[.21,0,gold]],5)
      }
    }
  }
  function skyline(x,z,w,d,y,h){
    sector(x,z);
    if(y>4){
      // A corbelled tower base bears on the slightly inset perimeter wall.
      const corner=abs(x)>80;
      for(const n of [0,1,2,3]){
        orient(x,z,n);
        const W=(n%2?d:w)*.5,V=(n%2?w:d)*.5;
        const a=corner||n%2===0?.9:V,b=corner||n%2===1?.9:W;
        quad(pt(-b,4.45,a),pt(b,4.45,a),pt(W,y,V),pt(-W,y,V),0x5b2726,0x461c1b,3,-W,4.35,2*W,3.2)
      }
      orient(x,z,0);
      box(0,y-.51,0,w+.36,.52,d+.35,0x3e464f,0x647284,.71,2);
      flat(0,y-.514,0,w+.36,d+.35,0x262930)
    }
    box(0,y,0,w,.46*h,d,0x4c2426,slate,.32);
    for(const i of [-1,1]){
      for(let u=-w*.5+.6;u<w*.5-.55;u+=1.44){
        face(u,y+.44,d*.5*i+i*.05,1,.29*h,rng()>.27?0x993912:0x252631,0x5c2516,6)
      }
    }
    roof(x,z,w+2,d+1.9,y+.46*h,h*.54,.82,true)
  }
  for(const b of blocks){
    if(b.kind==='wall')wall(b);
    else if(b.kind==='hall')building(b);
    else prop(b)
  }
  for(const z of [-67,-5,63]){
    gate(0,z,1.25,z===63?'太和門':z===-5?'乾清門':'坤寧門');
    gate(-63.5,z,.89,'');gate(63.5,z,.89,'')
  }
  for(const sign of [-1,1]){
    for(let i=-2;i<=2;i++){
      wall({x:i*36.4,z:sign*106.2,w:36.4,d:2},true);
      wall({x:sign*91.2,z:i*42,w:2,d:42},true);
      if(i)skyline(116*sign,i*39,21+rng()*11,12,1.3,12+rng()*9)
    }
    for(const x of [-91.2,91.2]){
      skyline(x,106.2*sign,10,10,7.2,6.4);
      roof(x,106.2*sign,9.5,9.5,11.39,4.2,.91,true)
    }
    skyline(0,sign*106.2,sign>0?42:28,10,7.2,9.65);
    sector(0,sign*106.2);
    orient(0,sign*106.2,sign>0?2:0);
    plaque(sign>0?'午門':'神武門',0,5.2,2.82,1.25);
    for(let i=-1;i<=1;i++){
      face(10*i,0,1.06,6,4.3,ink,0x17151a);
      face(10*i,.02,1.08,5.4,4.2,0x561d1a,0x46181d,5);
      face(10*i,0,1.10,.06,4.2,ink);
      for(let j=-4;j<=4;j++)if(j)for(let k=0;k<6;k++)face(10*i+j*.55,.55+k*.56,1.13,.076,.08,gold);
      for(const j of [-1,1])lantern(10*i+j*3.1,4.03,1.32,.32)
    }
  }
  // Chinese characters are painted with the device's own CJK serif. One
  // alpha-tested atlas and one draw cover all of the tablets in the palace.
  if(lite&&typeof document!=='undefined'&&document.createElement){
    // The CPU fallback has no sampler. Convert a tiny locally-typeset
    // stencil to horizontal spans so the wayfinding signs remain readable.
    const paper=document.createElement('canvas');
    paper.width=64;paper.height=18;
    const c=paper.getContext('2d');
    if(c&&c.getImageData){
      c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';
      c.font='bold 16px "Songti SC", "Noto Serif CJK SC", serif';
      for(const {x,y,z,w,h,A,B,text} of atlas){
        sector(x,z);orient(x,z,B>0?1:B<0?3:A>0?0:2);
        const n=text.length*17;
        c.clearRect(0,0,64,18);
        for(let i=0;i<text.length;i++)c.fillText(text[text.length-1-i],(i+.5)*17,9);
        const data=c.getImageData(0,0,n,18).data;
        for(let v=0;v<18;v++){
          let start=-1;
          for(let u=0;u<=n;u++){
            if(u<n&&data[(u+v*n)*4+3]>78){
              if(start<0)start=u
            }else if(start>=0){
              face(((u+start)*.5/n-.5)*w,y+h*(.5-(v+1)/18),0,(u-start)*w/n,h/18,0xffce7a);
              start=-1
            }
          }
        }
      }
    }
  }
  if(!lite&&typeof document!=='undefined'&&document.createElement){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=1024;
    const c=canvas.getContext('2d');
    if(c){
      c.textAlign='center';c.textBaseline='middle';
      c.font='bold 86px "Songti SC", "Noto Serif CJK TC", serif';c.fillStyle='#ffce7a';
      const pos=[],uv=[],idx=[];
      for(const [i,t] of atlas.entries()){
        const {text,x,y,z,w,h,A,B}=t;
        const ox=i%3*340,oy=floor(i/3)*122;
        // Plaques are read from right to left.
        for(let j=0;j<text.length;j++)c.fillText(text[j],ox+170+((text.length-1)*.5-j)*95,oy+56);
        for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
          pos.push(x+A*a*w*.5,y+b*h*.5,z-B*a*w*.5);
          uv.push((ox+170+a*text.length*47.5)/1024,1-(oy+57-b*54)/1024)
        }
        const n=i*4;idx.push(n,n+1,n+2,n,n+2,n+3)
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const sign=new T.Mesh(g,new T.MeshBasicMaterial({map,side:T.DoubleSide,alphaTest:.26}));
      sign.name='宮匾';root.add(sign)
    }
  }
  for(const {p,c,i,u,j,key} of chunks.values()){
    if(!i.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    if(!lite)g.setAttribute('finish',new T.Float32BufferAttribute(u,3));
    g.setIndex(i);g.computeBoundingBox();g.computeBoundingSphere();
    const m=new T.Mesh(g,mat);m.name=key;
    root.add(m);
    nearby.push({m,b:g.boundingBox,d:j?(key==='0,0,1'?60:lite?26:38):(lite?89:138)})
  }
  chunks.clear();
  function update(t,dt,camera,p){
    for(const o of nearby)o.m.visible=o.b.distanceToPoint(camera.position)<=o.d
  }
  return {root,lights,update}
}
