import{$ as St,A as Fe,B as de,Ca as Bt,D as ue,Da as Qe,E as gt,Ea as ve,F as G,G as W,H as q,I as Ge,K as B,L as xt,M as Z,O as yt,P as wt,Q as Ze,R as bt,S as Mt,V as zt,Wa as Je,X as Be,Z as Tt,aa as kt,b as ct,c as Pe,ca as oe,d as ne,da as Pt,ea as H,f as pt,fa as At,ga as qt,h as ft,ia as Ee,ja as Ft,k as ht,ka as le,l as dt,o as ut,oa as Gt,p as vt,r as Ae,s as te,sa as K,t as R,ta as Re,u as mt,ua as P,va as Le,wa as De,x as Ke,y as qe}from"./DMQ7LQGW.js";var Yo=2*Math.PI,Y=(a,e,t)=>Math.min(t,Math.max(e,a));var Et=(a,e,t,i)=>e+(a-e)*Math.exp(-t*i);var Xo=P.spawn[1],Q=P.stool;var Ho=[["redSeat",Q[0],Q[2],Q[0],Q[2],.243]];var Ko={blue:{id:"blue",name:"蓝色水牌",xyz:P.left,center:P.leftStand,range:1.48},green:{id:"green",name:"绿色灯带",xyz:P.right,center:P.rightStand,range:1.84},red:{id:"red",name:"红胶凳",xyz:[Q[0],.36,Q[2]],center:[Q[0],Q[2]],range:1.55},watch:{id:"watch",name:"街沿",xyz:[.12,.057,4.91],center:[.12,4.91],range:2.24},door:{id:"door",name:"门前红毯",xyz:[P.entrance[0],.048,P.entrance[2]],center:[P.entrance[0],P.entrance[2]],range:.9}},Zo={left:{name:"蓝招牌",xyz:[-3.5,2.42,.317],feedback:"蓝招牌一直亮。两滴声来自底下的水牌。"},pendant:{name:"吊灯",xyz:P.lamp,feedback:"滴声落下之后，门心的吊灯才暗。"},right:{name:"绿灯带",xyz:P.right,feedback:"整条绿灯都没动。回想站在右边时，哪儿的白光暗了？"}};var ho=new Set(["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),Rt=()=>({forward:0,strafe:0,fast:!1,yawSpeed:0,pitchSpeed:0}),Lt=class{constructor(e,t,i){this.area=e,this.stick=t,this.cb=i,this.keys=new Set,this.fingers=new Map,this.reset(),this._attach()}reset(){this.keys.clear(),this.fingers.clear(),this.walkId=null,this.lookId=null,this.move=Rt(),this.aimX=0,this.aimY=0,this.stick.classList.remove("held"),this.stick.style.left=this.stick.style.top="",this.stick.style.setProperty("--x","0px"),this.stick.style.setProperty("--y","0px")}read(){let e=t=>+this.keys.has(t);return{forward:this.move.forward+e("KeyW")-e("KeyS"),strafe:this.move.strafe+e("KeyD")-e("KeyA"),fast:!!(e("ShiftLeft")+e("ShiftRight")),yawSpeed:1.85*(e("ArrowLeft")-e("ArrowRight")),pitchSpeed:1.4*(e("ArrowUp")-e("ArrowDown"))}}_attach(){let e=this.area,t=this.stick;e.addEventListener("pointerdown",r=>{if(!this.cb.live()||r.button!==0||this.fingers.size>1||r.target.closest("button"))return;let s=r.pointerType!=="mouse"&&r.clientX<innerWidth*.435&&r.clientY>innerHeight*.33,n=this.walkId!==null,c=this.lookId!==null;if(s&&n||!s&&c)return;let l={x:r.clientX,y:r.clientY,startX:r.clientX,startY:r.clientY,drag:!1,motion:s,t:r.timeStamp};this.fingers.set(r.pointerId,l),e.setPointerCapture(r.pointerId),s?(this.walkId=r.pointerId,t.style.left=r.clientX+"px",t.style.top=r.clientY+"px",t.classList.add("held")):this.lookId=r.pointerId,this.cb.press?.(s)}),e.addEventListener("pointermove",r=>{let o=this.fingers.get(r.pointerId);if(!o||!this.cb.live())return;let s=r.clientX-o.startX,n=r.clientY-o.startY;if(!(!o.drag&&Math.hypot(s,n)<(r.pointerType==="mouse"?3:6))){if(o.drag=!0,o.motion){let c=Math.hypot(s,n),l=Y(Math.min(innerHeight,innerWidth)*.114,33,53),p=Y((c/l-.08)/.88,0,1);this.move.strafe=s/(c||1)*p,this.move.forward=-n/(c||1)*p,t.style.setProperty("--x",l*this.move.strafe+"px"),t.style.setProperty("--y",-l*this.move.forward+"px")}else{let c=(r.pointerType==="mouse"?2.94:3.74)/Y(innerWidth,400,1120);this.cb.turn(-(r.clientX-o.x)*c,-(r.clientY-o.y)*c*.88)}o.x=r.clientX,o.y=r.clientY}});let i=r=>{let o=this.fingers.get(r.pointerId);o&&(this.fingers.delete(r.pointerId),o.motion?(this.walkId=null,this.move=Rt(),t.classList.remove("held"),t.style.setProperty("--x","0px"),t.style.setProperty("--y","0px"),t.style.left=t.style.top=""):this.lookId=null,!o.drag&&r.type==="pointerup"&&this.cb.live()&&r.timeStamp-o.t<480&&this.cb.tap(r.clientX,r.clientY))};for(let r of["pointercancel","pointerup","lostpointercapture"])e.addEventListener(r,i);e.addEventListener("contextmenu",r=>r.preventDefault()),addEventListener("keydown",r=>{!this.cb.live()||!ho.has(r.code)||r.altKey||r.ctrlKey||r.metaKey||(r.preventDefault(),this.keys.add(r.code))}),addEventListener("keyup",r=>this.keys.delete(r.code));for(let r of["blur","resize","pagehide"])addEventListener(r,()=>this.reset());document.addEventListener("visibilitychange",()=>this.reset())}};var Dt=`
attribute vec2 _map;
attribute vec4 _p0,_p1,_ir,_s,_a;
uniform mat4 uWorldToFront;
uniform float uTime;
varying vec3 vP,vN;
varying vec4 vU,vA,vB,vC,vD,vF;
void main() {
 vec4 localPos=uWorldToFront*modelMatrix*vec4(position,1.0);
 vN=normalize(mat3(uWorldToFront*modelMatrix)*normal);
#ifdef FOLIAGE
 float wave=sin(localPos.x*2.0+localPos.z*1.33+uTime*1.39);
 localPos.xz+=vec2(.023,.013)*wave*sin(uTime*.71+localPos.y+localPos.z);
#endif
 vP=localPos.xyz;
 vU=vec4(uv,_map);
 vA=_p0;vB=_p1;vC=_ir;vD=_s;vF=_a;
 vec4 viewP=modelViewMatrix*vec4(position,1.);
#ifdef FOLIAGE
 viewP.xyz+=mat3(viewMatrix)*vec3(.023,0.,.013)*wave*sin(uTime*.71+localPos.y+localPos.z);
#endif
 gl_Position=projectionMatrix*viewP;
}`,Ct=`
uniform mat4 uWorldToFront,uMirrorVP,uGlassVP;
uniform sampler2D uGlassTex;
uniform float uGlazeWeight;
uniform vec3 uEye;
uniform sampler2D uGrain,uIrr,uArt,uPaint,uSpill,uMirror;
uniform float uDark,uWet,uLamp,uTime,uGray,uMirrorWeight,uExposure;
varying vec3 vP,vN;
varying vec4 vU,vA,vB,vC,vD,vF;
const vec3 bulb=vec3(.138,3.33,.877);
const vec3 cold=vec3(.72,.89,1.);
const vec3 warm=vec3(1.,.596,.257);
float sat(float k){return clamp(k,0.,1.);}
float sq(float k){return k*k;}
vec3 lin(vec3 c){return c*(c*(c*.305306011+.682171111)+.012522878);}
vec3 tonemap(vec3 c){
 c*=uExposure;
 // Wide log shoulder and lifted black floor. Preserve the green lightbox and red trim above middle gray.
 vec3 x=clamp((log2(max(c,vec3(.000035)))+12.47393)/16.5,0.,1.);
 vec3 a=x*x,b=a*a;
 vec3 t=b*(15.5*a-40.14*x+31.96)+a*(.4298-6.868*x)+.1191*x-.00232;
 t=clamp((t-.405)*1.135+.405,0.,1.);
 return t*t*(.82+.18*t);
}
vec2 surface(vec3 p,vec3 n){
 vec3 q=abs(n);
 if(q.y>max(q.x,q.z))return p.xz;
 return q.x>q.z?p.zy:p.xy;
}
float spot(vec3 r,vec3 d,float spread){
 float h=1.-max(dot(r,normalize(d)),0.);
 float a=spread/(spread+h);
 return a*a;
}
float ribbon(vec3 r,vec3 p,vec3 l,float len,float w){
 vec3 d=l-p;
 vec3 q=(r*max(.2,dot(d,r))-d);
 float off=max(abs(q.x)-len,0.);
 float g=(q.y*q.y+q.z*q.z+off*off)/max(.0001,w*w);
 return sat(dot(d,r)*7.)/(1.+g);
}
float under(vec3 p,vec3 n){
 vec3 d=bulb-p;
 return 2.48*sat(dot(n,normalize(d)))*smoothstep(.01,.37,d.y)*smoothstep(.11,.57,p.z)/(.6+dot(d,d));
}
vec3 reflection(vec3 p,vec3 r,float rough){
 vec3 c=vec3(.043,.061,.095)*(.4+.7*sat(r.y+.3));
 float blur=.0016+.046*rough*rough;
 c+=vec3(1.,.576,.224)*1.6*spot(r,vec3(-7.137,3.065,3.101)-p,blur);
 c+=vec3(.983,.808,.538)*1.12*spot(r,vec3(9.557,2.927,3.081)-p,blur);
 c+=cold*.51*spot(r,vec3(.226,4.58,6.91)-p,.076+blur);
 c+=cold*2.4*uLamp*spot(r,bulb-p,.004+blur);
 float s=abs(p.x-.13);
 c+=mix(warm,cold,.38)*ribbon(r,p,vec3(.12,2.374,.25),1.88,.039+.22*rough)*1.45;
 c+=cold*ribbon(r,p,vec3(.12,5.164,.663),9.8,.038+.155*rough)*3.25;
 return c;
}
void main(){
 vec3 p=vP,n=normalize(vN),v=normalize(uEye-p);
 vec3 an=abs(n);
 int tag=int(floor(255.*vD.a+.5));
 float rough=clamp(vA.a,.055,.96),metal=vB.a,coat=vD.b;
 vec3 a=lin(vA.rgb),b=lin(vB.rgb);
 float power=40.*sq(vC.a);
 vec3 light=vC.rgb;
 float lampVisibility=1.;
 if(vU.z>.000001){vec4 baked=texture2D(uIrr,vU.zw);light=baked.rgb;lampVisibility=sat(2.*baked.a-1.);}
 light=12.*light*light;
 float lit=1.-.978*uDark;
 vec2 st=surface(p,n);
 vec2 stretch=surface(p*vF.xyz*8.,n);
 float scale=exp2(9.*vD.x)-1.;
 vec3 weather=texture2D(uGrain,stretch*clamp(scale*.115,.045,3.6)).rgb;
 vec3 grain=texture2D(uGrain,st*1.385).rgb;
 float micro=grain.y*2.-1.;
 float mottled=.504+.197*(weather.x-.5)+.13*(weather.y-.5)+.046*micro;
 float stain=vF.a;
 vec3 base=mix(a,b,smoothstep(.134,.86,mottled));
 base*=1.-.44*stain+(weather.z-.5)*stain*.27+micro*.046;
 float outside=smoothstep(-.45,.06,p.z);
 float ceiling=smoothstep(3.45,4.1,p.y);
 vec3 diffuseGrade=mix(vec3(.71,.71,.782),vec3(.939,.971,1.),outside);
 light*=diffuseGrade;
 if(p.z<-.11){
   light=mix(light,light*vec3(.814,.99,1.14),ceiling);
   float insideDoor=1.-smoothstep(1.72,2.28,abs(p.x-.08));
   light*=mix(vec3(1.,.94,.991),vec3(1.,.956,1.05),insideDoor);
 }
 float gate=smoothstep(-.8,.13,p.z)*(1.-smoothstep(2.04,2.49,abs(p.x-.1)));
 if(tag==17){base*=vec3(.43,.519,.73);}
 if(tag==19){base*=vec3(.812,1.14,1.13);light*=.78;}
 if(tag==23){base*=vec3(1.05,.94,1.07);light*=vec3(1.06,1.04,1.24);}
 if(tag==24){base*=.62;}
 if(tag==26){base*=vec3(.88,.947,1.05);}
 if(tag==27){base=vec3(.27,.222,.179);light=vec3(1.05,.92,.772);}
 if(tag==28){base*=.66;}
 if(tag==32){base*=vec3(.659,.82,.648);light*=.88;}
 vec2 edgeWidth=fwidth(vU.xy);
 vec2 edge=min(vU.xy,1.-vU.xy);
 vec2 edgeOffset=vec2(0.);
 if(tag==10||tag==18||tag==26){
   vec2 rim=tag==10?vec2(.022,.012):tag==18?vec2(.008,.019):vec2(.006);
   vec2 g=min(vec2(.38),edgeWidth*.56);
   vec2 grout=1.-smoothstep(vec2(0.),rim+g,edge);
   vec2 bevel=grout*rim/(rim+g*1.2);
   edgeOffset=bevel*sign(vU.xy-.5);
   float ao=max(grout.x,grout.y);
   base*=1.-ao*(tag==10?.215:.145);
 }
 rough=clamp(rough+micro*.089+(weather.x-.5)*.16,.04,1.);
 float damp=smoothstep(-.08,.04,p.z);
 float shininess=0.;
 float alpha=1.;
 vec3 spec=vec3(0.);
 vec3 extra=vec3(0.);
 float activeLamp=uLamp*(1.-uDark);
 vec3 cameraReflection=reflect(-v,n);
 vec3 emissive=base*power;
 vec2 tilt=(grain.gb-.5)*(max(.003,vD.y*.149)+rough*.018);
#ifdef GROUND
 float road=step(10.5,float(tag))*step(float(tag),12.5);
 float pavement=1.-road;
 float pool=smoothstep(.345,.75,weather.x+.45*grain.x-.24);
 float rain=mix(.12,.89,pool)*uWet;
 float film=sat(.084+.71*road+rain);
 vec3 broad=texture2D(uGrain,p.xz*.312).rgb;
 if(tag==10){
   base*=vec3(.889,.879,.802)*(.90+.075*micro+.15*(broad.y-.5));
   rough=.68+.12*(broad.z-.5);
 }
 if(tag==11){
   base*=.65+.47*grain.b+.187*(broad.y-.5);
   rough=.75+.145*micro;
 }
 base*=1.-.34*rain;
 if(tag==13&&p.y<-.004&&p.z<5.61){base*=.537;light*=.78;}
 if(tag==10&&an.y<.61)base*=.67;
 float streetFall=1.-.37*smoothstep(2.86,5.66,p.z);
 light*=mix(1.,streetFall,pavement);
 vec3 originSplash=vec3(.842,.394,.118)*exp(-sq((p.x-.22)/1.38)-sq((p.z-.45)/3.1));
 originSplash+=vec3(.082,.227,.491)*exp(-sq((p.x+2.87)/1.33)-sq((p.z-.84)/2.5));
 originSplash+=vec3(.049,.179,.071)*exp(-sq((p.x-3.53)/1.08)-sq((p.z-1.06)/2.72));
 float obstruction=.19+.81*lampVisibility;
 light+=originSplash*.806*obstruction;
 light*=mix(1.,.351+.649*lampVisibility,pavement*.774);
 float canopyShadow=exp(-sq((p.x-4.6)/1.14)-sq((p.z-4.618)/1.46));
 light*=1.-.475*canopyShadow;
 float edgeOil=smoothstep(.04,.68,grain.x)*.11;
 spec+=edgeOil*light*.048;
 vec2 ripple=edgeOffset*.38+tilt+(.32*(broad.yz-.5)+.038*micro)*(.27-.176*rain);
 n=normalize(n+vec3(ripple.x,0.,ripple.y)*an.y);
 cameraReflection=reflect(-v,n);
 float waterfilm=smoothstep(.37,.91,uWet)*smoothstep(.064,.94,broad.r+.55*weather.r-.18)*an.y;
 waterfilm*=smoothstep(.003,.022,min(edge.x,edge.y));
 if(tag==10){
    float k=sat(1.-dot(n,v));
    float shared=waterfilm*(.27+.73*lampVisibility)*(.44+.54*k);
    vec3 ray=cameraReflection;
    float z=abs(ray.z)+.11;
    float sparkle=.72+.32*grain.g+.11*micro;
    float warmPanel=exp(-sq((p.x-.118+ray.x*p.z/z)/1.08));
    float bluePanel=exp(-sq((p.x+3.177+ray.x*p.z/z)/1.49));
    float jadePanel=exp(-sq((p.x-3.391+ray.x*p.z/z)/1.42));
    float line=exp(-sq((ray.y*p.z/z-1.954)/1.633));
    vec3 lamps=warmPanel*vec3(.183,.082,.031)*uLamp+bluePanel*vec3(.063,.144,.238)+jadePanel*vec3(.039,.154,.082);
    extra+=lamps*shared*line*sparkle;
    base*=1.-.197*waterfilm;
 }
 float f=pow(1.-sat(dot(v,n)),4.);
 vec3 sky=reflection(p,cameraReflection,.25+.19*(1.-film));
 spec+=sky*(.010+.066*film+.079*f)*(.29+.71*sat(light.r+light.b));
#ifdef MIRROR
 float planeY=mix(0.,-.144,road);
 vec2 reflectedBase=p.xz+(uEye.xz-p.xz)*(-planeY/max(.17,uEye.y-planeY));
 vec4 clip=uMirrorVP*vec4(reflectedBase.x,0.,reflectedBase.y,1.);
 vec2 mirrorUv=clip.xy/clip.w*.5+.5;
 mirrorUv+=ripple*vec2(.053,.11)*(.99+.84*road);
 float mirrorEdge=min(min(mirrorUv.x,mirrorUv.y),min(1.-mirrorUv.x,1.-mirrorUv.y));
 float mask=smoothstep(.01,.058,mirrorEdge)*an.y*step(.001,clip.w);
 vec3 reflected=texture2D(uMirror,mirrorUv).rgb;
 vec2 pixelTap=vec2(.0035,.018)*(.855+.64*road);
 reflected=reflected*.45+texture2D(uMirror,mirrorUv+pixelTap).rgb*.275+texture2D(uMirror,mirrorUv-pixelTap).rgb*.275;
 float w=mask*uMirrorWeight*(.043+.167*film+.33*f)*(.63+.59*rain);
 extra+=reflected*w*(1.+waterfilm*1.55*pavement);
 if(tag==11){
   // Coarse secondary lobe modelled from the sign and lit window geometry, never from an image.
   vec3 point=p+vec3(ripple.x,.0,ripple.y)*.2;
   vec3 reflectedEye=vec3(uEye.x,-.288-uEye.y,uEye.z);
   vec3 trace=point-reflectedEye;
   float nrm=max(.04,-trace.z);
   vec3 face=point+trace*point.z/nrm;
   float street=smoothstep(.07,.35,-trace.z)*smoothstep(-.3,.77,face.y)*(1.-smoothstep(5.65,7.,face.y));
   vec3 spill=mix(vec3(.029,.033,.057),vec3(.202,.125,.061),smoothstep(-1.,4.,face.x));
   spill+=vec3(.246,.163,.104)*exp(-sq((face.x-.21)/1.2)-sq((face.y-2.2)/3.2));
   spill+=vec3(.112,.184,.323)*exp(-sq((face.x+4.01)/1.63)-sq((face.y-2.56)/2.6));
   spill+=vec3(.055,.186,.087)*exp(-sq((face.x-4.03)/1.41)-sq((face.y-2.32)/3.21));
   extra+=spill*street*(.354+.128*micro);
 }
#endif
#else
 if(an.x>max(an.y,an.z))n=normalize(n+vec3(0.,tilt.y,tilt.x));
 else if(an.y>an.z)n=normalize(n+vec3(tilt.x,0.,tilt.y));
 else n=normalize(n+vec3(tilt,0.));
 cameraReflection=reflect(-v,n);
 if(tag==18)n=normalize(n+vec3(edgeOffset*.61,.0));
 float fr=pow(1.-sat(abs(dot(v,n))),5.);
 vec3 f0=mix(vec3(.043+.02*coat),base,metal);
 vec3 fresnel=mix(f0,vec3(.86),fr);
 vec3 sky=reflection(p,cameraReflection,rough);
 float occ=sat(dot(light,vec3(.39,.48,.32)));
 spec+=sky*fresnel*(1.-rough*.89)*(.29+.84*occ)*mix(.43,1.,damp);
 if(tag==1){emissive*=uLamp;spec*=.2;}
 if(tag==2){spec*=1.29;}
 if(tag==18){
  float strip=exp(-max(0.,1.044-p.y)*5.1);
  base*=vec3(.69,.594,.454);
  light*=.42+.421*strip;
  extra+=vec3(.107,.087,.024)*strip;
 }
 if(tag==25){base*=1.23;spec*=1.73;}
 if(tag==17){spec*=.92;
    float edgeLum=exp(-sq((p.y-2.352)/.089))*exp(-sq((p.x-.26)/1.73));
    extra+=vec3(.13,.063,.008)*edgeLum;
 }
 if(tag==28){
    float column=exp(-sq((p.x+1.964)/.356))+exp(-sq((p.x-1.969)/.38))+exp(-sq((p.x+6.148)/.379))+exp(-sq((p.x-6.36)/.39));
    if(p.z>.06){
      float brightness=column*exp(-sq((p.y-4.95)/.27));
      extra+=vec3(.75,.844,.961)*brightness*.261;
    }
    if(p.z<-.11){
      float middle=(1.-smoothstep(1.23,2.11,abs(p.x-.18)));
      float litRoom=smoothstep(-2.42,-1.83,p.x)+1.-smoothstep(-6.58,-5.78,p.x);
      float wallCast=exp(-sq((p.x-.45)/1.23)-sq((p.y-4.23)/.954));
      float windowSide=1.-smoothstep(.12,.68,an.z);
      float backRoom=smoothstep(1.28,2.81,-p.z);
      float sideBlue=exp(-sq((p.x+1.676)/.78))*windowSide;
      light*=mix(vec3(.196,.159,.196),vec3(.91,1.,1.083),litRoom);
      extra+=wallCast*backRoom*vec3(.854,.392,.201);
      extra+=vec3(.107,.099,.09)*windowSide*litRoom*middle;
      extra+=vec3(.094,.235,.437)*sideBlue;
    }
    spec*=1.54;
 }
 if(tag==29){light*=.76;spec*=2.3;}
 if(tag==21){spec*=.5;}
 if(tag==24){spec*=1.32;}
 if(tag==30){base*=.75;spec*=1.24;}
#ifdef SIGN
 vec2 g=(p.xy-vec2(-9.,2.06))/vec2(20.4,1.86);
 vec3 spill=texture2D(uSpill,g).rgb;
 if(tag==3||tag==4){
   extra+=spill*spill*(tag==3?.044:.22);
   float l1=spot(cameraReflection,vec3(-7.137,3.065,3.101)-p,.0123);
   float l2=spot(cameraReflection,vec3(9.557,2.927,3.081)-p,.0092);
   float l3=spot(cameraReflection,vec3(.226,4.58,6.913)-p,.074);
   extra+=vec3(1.,.626,.32)*(l1*.654+l2*1.08)+vec3(.017,.029,.042)*l3;
   extra+=vec3(.231,.321,.381)*uLamp*spot(cameraReflection,bulb-p,.0288);
   extra+=vec3(.076,.0022,.0017)*exp(-min(abs(p.y-2.714),abs(p.y-3.78))*46.);
   spec*=1.14;
 }
 if(tag==5){emissive*=vec3(1.11,.97,.948);}
 if(tag==20){emissive+=spill*.084;spec*=.63;}
#endif
#ifdef PRINT
 base=texture2D(uArt,vU.xy,-.31).rgb;
 emissive=base*power*.675;
 light*=.53;
 spec*=.37;
#endif
#ifdef PAINT
 base*=texture2D(uPaint,vU.xy).rgb;
 light*=.232;
 spec*=.68;
#endif
#ifdef FOLIAGE
 base*=.647;
 spec*=.112;
 float canopy=.169+.19*(1.-smoothstep(2.86,5.81,p.z));
 float canopyLit=exp(-sq((p.x+6.49)/1.53))+exp(-sq((p.x-3.135)/1.7));
 float rim=spot(cameraReflection,vec3(-6.7,5.79,3.31)-p,.12);
 light*=mix(.39,.71,an.y)*(canopy+.53*canopyLit);
 extra+=vec3(.037,.074,.082)*rim*canopyLit;
 extra+=vec3(.004,.0069,.0072)*(.1+canopyLit)*sat(uEye.z/12.);
#endif
#ifdef GLAZE
 // One physical face per pane. Never sample a neighbouring door or a stale framebuffer.
 float reflectionStrength=max(sky.x,max(sky.y,sky.z));
 float shine=sat(.79*reflectionStrength);
 float haze=(tag==6?.146:tag==7?.194:.20);
 alpha=clamp(haze+.21*fr+.211*shine+.025*micro,.07,.64);
 spec=sky*(.206+.71*fr)*(.24+.76*occ);
 base=(tag==6?vec3(.14,.088,.046):vec3(.08,.121,.155));
 light=vec3(.334,.33,.391);
 float distanceToEdge=min(abs(p.x+1.24),abs(p.x-1.91));
 vec3 d=cameraReflection;
 vec3 hit=p+d*max(.0,(.82-p.z)/max(.11,d.z));
 float strip=exp(-sq((hit.y-5.132)/.051));
 float gateLight=exp(-sq((hit.y-2.343)/.12))*smoothstep(-2.12,-1.4,hit.x)*(1.-smoothstep(1.48,2.09,hit.x));
 float ghost=exp(-sq((hit.y-5.068)/.114));
 float bottomEdge=exp(-sq((p.y-1.97)*8.4));
 float fade=smoothstep(.09,.91,d.z);
 if(tag==8){
   float tubeMask=.65+.35*smoothstep(.045,.18,abs(fract((hit.x+8.677)/1.245+.5)-.5));
   float white=(strip*.665+ghost*.14)*fade*tubeMask;
   extra+=vec3(.651,.933,1.23)*white*2.28;
   alpha=clamp(alpha*.71+white*.847,.065,.86);
   base*=vec3(.116,.317,.42);spec*=.5;
 }
 if(tag==6){
   float glint=gateLight*.51*fade;
   extra+=vec3(1.,.779,.49)*glint;
   alpha+=glint*.43;
   spec*=.56+.13*distanceToEdge;
   float glassEdge=1.-smoothstep(.026,.199,distanceToEdge);
   float reflectedDoor=exp(-sq((hit.x+.05)/1.35));
   float softStrip=exp(-sq((hit.y-2.18)/.32))*reflectedDoor*fade;
   float wetTrace=texture2D(uGrain,vec2(p.x*5.2,p.y*.067)).r;
   float env=(.18+.52*glassEdge+.34*wetTrace);
   extra+=vec3(.127,.139,.146)*softStrip*env;
   extra+=vec3(.13,.064,.033)*glassEdge*.27;
   alpha+=.12*softStrip+.049*glassEdge;
   alpha=min(.56,alpha);
   float red=exp(-sq((hit.y-2.712)/.078))*fade;
   extra+=vec3(.37,.02,.006)*red;
 }
 if(tag==7){
   float white=.53*bottomEdge;
   extra+=cold*white*1.87;
   alpha=clamp(alpha+white*.5,.13,.67);
 }
 if(tag==9){alpha+=.042;spec*=.56;}
#ifdef PANES
 vec4 pane=uGlassVP*vec4(p,1.);
 vec2 uvGlass=pane.xy/max(.00001,pane.w)*.5+.5;
 vec2 uvClamp=min(uvGlass,1.-uvGlass);
 float coverage=smoothstep(.005,.034,min(uvClamp.x,uvClamp.y))*step(.001,pane.w);
 vec4 rgba=texture2D(uGlassTex,uvGlass+tilt*.016);
 float amount=coverage*rgba.a*step(.922,an.z)*uGlazeWeight*(1.-step(2.91,p.y));
 alpha=min(.72,alpha+.167*amount);
 extra+=rgba.rgb*amount*.392;
#endif
#endif
#endif
 float underLum=under(p,n)*activeLamp*lampVisibility;
 vec3 response=base*light*(1.-.57*metal)+spec+emissive+extra;
 response*=lit;
 response+=base*underLum*vec3(1.,.828,.675)*.618;
 response+=vec3(.003,.005,.008)*uDark*base;
 if(uGray>.5){
    response=vec3(.35,.345,.34)*(.3+.37*light+.36*max(dot(n,normalize(vec3(-.38,.79,.56))),0.));
 }
 vec3 mappedOut=tonemap(response);
#ifdef GROUND
 // Haze masks only the far end of the authored public road. No inferred shops, photographs, or sky texture.
 float worldEdge=max(smoothstep(7.62,19.92,p.z),max(1.-smoothstep(-11.6,-7.82,p.x),smoothstep(11.45,15.78,p.x)));
 float edgeFade=worldEdge*(1.-smoothstep(5.62,8.6,uEye.z));
 vec3 hazeTint=vec3(.023,.047,.059)+exp(-abs(-v.y+.04)*4.9)*vec3(.036,.064,.068);
 mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);
#endif
 gl_FragColor=vec4(mappedOut,alpha);
 #include <colorspace_fragment>
}`;function jt(a,e,t){let i=[],r=[],o=[],s=[],n=[],c=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],l=[2,1,0,3,2,0,4,5,6,4,6,7,0,1,5,0,5,4,7,6,2,7,2,3,3,0,4,3,4,7,1,2,6,1,6,5];for(let[h,g,d,b,x,y,M]of e){let u=i.length/3,w=h===208?[1,.041,.026]:h===221?[1,.86,.28]:h===284?[.86,.51,.24]:h===32||h===197?[1,.84,.54]:[.75,.91,1];for(let[T,F,E]of c)i.push(g+(x+y*2.28)*T,d+y*2.28*F,b+y*2.28*E),r.push(g,d,b,x),o.push(y,M,+(h===180)),s.push(...w);for(let T of l)n.push(u+T)}let p=new a.BufferGeometry;for(let[h,g,d]of[["position",i,3],["source",r,4],["fall",o,3],["tint",s,3]])p.setAttribute(h,new a.Float32BufferAttribute(g,d));p.setIndex(n);let f=new a.ShaderMaterial({name:"S1 • radiance",uniforms:t,transparent:!0,depthTest:!0,depthWrite:!1,side:a.FrontSide,blending:a.AdditiveBlending,toneMapped:!1,vertexShader:`
    attribute vec4 source;
    attribute vec3 fall,tint;
    varying vec4 vSource;
    varying vec3 vP,vFall,vTint;
    void main(){
     vP=position;vFall=fall;vTint=tint;vSource=source;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,fragmentShader:`
    varying vec4 vSource;
    varying vec3 vP,vFall,vTint;
    uniform vec3 uEye;
    uniform float uDark,uLamp,uGray;
    void main(){
     vec3 d=normalize(vP-uEye),l=vSource.xyz-uEye;
     float width=vSource.w;
     float k=clamp((dot(l,d)*d.x-l.x)/max(.001,1.-d.x*d.x),-width,width);
     l.x+=k;
     float dist=dot(l,d);
     vec3 r=(l-d*dist)/vFall.x;
     float r2=dot(r,r);
     float f=exp(-1.186*r2)+.132*exp(-.461*r2);
     float bulb=mix(1.,uLamp,vFall.z);
     float scale=f*bulb*vFall.y*(1.-uDark)*(1.-uGray)*smoothstep(.08,.39,dist)*smoothstep(.06,.43,-d.z);
     gl_FragColor=vec4(vTint,scale);
     #include <colorspace_fragment>
    }`}),m=new a.Mesh(p,f);return m.name="litAir",m.renderOrder=8,m.userData.kind="haze",m}var ce=a=>Math.min(1,Math.max(0,a)),uo={ground:"GROUND",boards:"PRINT",glass:"GLAZE",car0:"PAINT",car1:"PAINT",bike:"PAINT",leaf:"FOLIAGE",fascia:"SIGN"};async function Wt({THREE:a,scene:e,renderer:t,loadGLB:i,loadTexture:r,quality:o=1,base:s="门前/实时化/交接/"}){if(!Number.isInteger(o)||o<0||o>2)throw new RangeError("quality is 0, 1 or 2");s.endsWith("/")||(s+="/");let{scene:n}=await i(s+"front"+o+".glb"),c=n.userData,l={...c,anchors:P,bounds:Re,colliders:Le};if(c.quality!==o||!c.views)throw new Error("S1 批次或档位不匹配");let p={},f=new Set,m=new Map,h=new Set,g=[],d=[],b=!1,x=null,y=null;n.traverse(v=>{v.isMesh&&(f.add(v.geometry),h.add(v.material))});let u=(await Promise.allSettled(Object.entries(c.textures).map(async([v,A])=>{let S=await r(s+A);p[v]=S,S.flipY=!1,S.colorSpace=v==="art"||v==="vehicle"?a.SRGBColorSpace:a.NoColorSpace,S.anisotropy=v==="art"?Math.min(o?8:2,t.capabilities.getMaxAnisotropy()):1,v==="noise"&&(S.wrapS=S.wrapT=a.RepeatWrapping),v==="bake"&&(S.minFilter=a.LinearFilter,S.generateMipmaps=!1),S.needsUpdate=!0}))).find(v=>v.status==="rejected");if(u)throw lt(),u.reason;let w=v=>({value:v}),T=new a.Vector3,F=new a.Matrix4,E=new a.Matrix4,fe=new a.Matrix4,re=new a.Frustum,N=[],ro=new Set(["fixtures","car0","car1","bike"]),I={uWorldToFront:w(F),uEye:w(T),uMirrorVP:w(E),uGrain:w(p.noise),uIrr:w(p.bake),uSpill:w(p.spill),uArt:w(p.art),uPaint:w(p.vehicle),uTime:w(0),uDark:w(0),uWet:w(.12),uLamp:w(1),uGray:w(0),uExposure:w(1.074),uMirror:w(null),uMirrorWeight:w(0),uGlassVP:w(fe),uGlassTex:w(null),uGlazeWeight:w(0)},be=o>0,io=new a.PerspectiveCamera,rt=new a.Matrix4().makeScale(1,-1,1),Me=new a.Matrix4,so=new a.Matrix4,it=new a.Matrix4,st=new a.Matrix4,nt=new a.Matrix4().makeScale(1,1,-1),no=new a.Matrix4().makeScale(-1,1,1);nt.setPosition(0,0,.08);let ze=-1,Ue=0,Ye=0;n.traverse(v=>{if(!v.isMesh)return;let A=v.userData.kind,S=uo[A]||"REGULAR";if(!m.has(S)){let $=S==="GLAZE",k={[S]:1};S==="GROUND"&&be&&(k.MIRROR=1),S==="GLAZE"&&be&&(k.PANES=1);let ee=new a.ShaderMaterial({name:"S1 • "+S,vertexShader:Dt,fragmentShader:Ct,defines:k,uniforms:I,side:a.DoubleSide,transparent:$,depthTest:!0,depthWrite:!$,forceSinglePass:!0,toneMapped:!1});m.set(S,ee)}v.material=m.get(S),A==="glass"&&(v.renderOrder=5),(A==="car0"||A==="car1")&&(g.push(v),v.visible=!1),["glass","ground","leaf","wood"].includes(A)&&d.push(v)});for(let v of h)v.dispose();if(h.clear(),c.emission?.length){let v=jt(a,c.emission,I);f.add(v.geometry),m.set("AIR",v.material),d.push(v),n.add(v)}e.add(n),n.updateWorldMatrix(!0,!0),n.traverse(v=>{if(!v.isMesh)return;v.geometry.boundingBox||v.geometry.computeBoundingBox();let A=v.geometry.boundingBox.clone().applyMatrix4(v.matrix).expandByScalar(.036);N.push({o:v,box:A,source:ro.has(v.userData.kind),car:g.includes(v)})});function lo(v,A){let S=c.views[A];if(!S)throw new RangeError("Unknown S1 camera: "+A);return n.updateWorldMatrix(!0,!1),Me.set(...S.matrix.flat()).premultiply(n.matrixWorld),v.parent&&Me.premultiply(so.copy(v.parent.matrixWorld).invert()),Me.decompose(v.position,v.quaternion,v.scale),v.scale.setScalar(1),v.near=.045,v.far=160,v.aspect=S.aspect,v.fov=2*Math.atan(1/S.projection[1][1])*180/Math.PI,v.projectionMatrix.set(...S.projection.flat()),v.projectionMatrixInverse.copy(v.projectionMatrix).invert(),v.updateMatrixWorld(!0),S}function co(v,A,S,$){let k=io;!x&&S&&(x=new a.WebGLRenderTarget(o===1?368:608,o===1?224:368,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),x.texture.name="S1 / pavement",I.uMirror.value=x.texture),k.matrixAutoUpdate=!1,k.matrix.copy(n.matrixWorld).multiply(rt).multiply(F).multiply(v.matrixWorld).multiply(rt),k.updateMatrixWorld(!0),k.near=v.near,k.far=v.far,k.projectionMatrix.copy(v.projectionMatrix),k.projectionMatrix.elements[9]*=-1,k.projectionMatrixInverse.copy(k.projectionMatrix).invert(),E.copy(k.projectionMatrix).multiply(k.matrixWorldInverse).multiply(n.matrixWorld);let ee=t.getRenderTarget(),he=t.getActiveCubeFace(),Xe=t.getActiveMipmapLevel(),Te=t.xr.enabled,He=t.autoClear,Se=t.getClearColor(new a.Color),ke=t.getClearAlpha(),ie=t.shadowMap.autoUpdate,se=d.map(U=>U.visible),L=T.y;try{if(d.forEach(U=>U.visible=!1),t.xr.enabled=!1,t.autoClear=!0,t.shadowMap.autoUpdate=!1,S&&(t.setRenderTarget(x),t.setClearColor(593684,1)),T.y*=-1,S&&(t.render(n,k),Ye++),T.y=L,$){y||(y=new a.WebGLRenderTarget(o===1?320:512,o===1?176:288,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),y.texture.name="S1 / vertical glazing",I.uGlassTex.value=y.texture),k.matrix.copy(n.matrixWorld).multiply(nt).multiply(F).multiply(v.matrixWorld).multiply(no),k.updateMatrixWorld(!0),k.projectionMatrix.copy(v.projectionMatrix),k.projectionMatrix.elements[8]*=-1,k.projectionMatrixInverse.copy(k.projectionMatrix).invert(),fe.copy(k.projectionMatrix).multiply(k.matrixWorldInverse).multiply(n.matrixWorld);for(let U of N)U.o.visible=U.source&&(!U.car||g[0].visible);T.z=.08-T.z,t.setRenderTarget(y),t.setClearColor(0,0),t.render(n,k),Ye++}}finally{T.setFromMatrixPosition(v.matrixWorld).applyMatrix4(F),d.forEach((U,fo)=>U.visible=se[fo]),t.setRenderTarget(ee,he,Xe),t.setClearColor(Se,ke),t.xr.enabled=Te,t.autoClear=He,t.shadowMap.autoUpdate=ie}it.copy(v.matrixWorld),st.copy(v.projectionMatrix),ze=A,Ue=0}function po(v,A,{wet:S=.16,dark:$=0,lamp:k=1,traffic:ee=!1,gray:he=!1,exposure:Xe=1.074,reflect:Te=!0}={}){if(b)throw new Error("S1 已卸载");n.updateWorldMatrix(!0,!1),A.updateWorldMatrix(!0,!1),F.copy(n.matrixWorld).invert(),T.setFromMatrixPosition(A.matrixWorld).applyMatrix4(F),I.uTime.value=(I.uTime.value+Math.max(0,v))%2e3,I.uWet.value=ce(S),I.uLamp.value=ce(k),I.uDark.value=ce($),I.uGray.value=he?1:0,I.uExposure.value=Math.max(.01,Xe);let He=Me.copy(A.projectionMatrix).multiply(A.matrixWorldInverse).multiply(n.matrixWorld);re.setFromProjectionMatrix(He);let Se=!1,ke=!1;for(let L of N)L.inView=(!L.car||!!ee)&&re.intersectsBox(L.box),L.o.visible=!L.car||!!ee,L.o.userData.kind==="glass"&&(Se=L.inView),L.o.userData.kind==="ground"&&L.inView&&(ke=!0);Ue+=Math.max(0,v);let ie=be&&Te&&(S>.27||T.z>5.61)&&!he&&T.y>0&&T.z>.44&&ke,se=be&&Te&&Se&&T.z>.36&&T.z<9.95&&!he;if(I.uGlazeWeight.value=se?1:0,I.uMirrorWeight.value=ie?Math.max(T.z>5.61?.23:0,ce((S-.27)/.24)):0,ie||se){let L=+!!ie*4e3+ +!!se*2e3+ +!!ee*1e3+Math.round(ce($)*20)*32+Math.round(ce(k)*20),U=!it.equals(A.matrixWorld)||!st.equals(A.projectionMatrix);(ze<0||L!==ze||U&&(Ue>=(o===1?.08:.046)||v===0))&&co(A,L,ie,se)}else ze=-1;for(let L of N)L.o.visible=L.inView}function lt(){if(!b){b=!0,n.removeFromParent();for(let v of f)v.dispose();for(let v of h)v.dispose();for(let v of m.values())v.dispose();for(let v of Object.values(p))v.dispose();x?.dispose(),y?.dispose()}}return{root:n,meta:l,move:De,setView:lo,update:po,dispose:lt,get reflectionCount(){return Ye}}}function vo(){let e=new Uint8Array(65536),t=57433,i=()=>(t=Math.imul(t,1664525)+1013904223>>>0,t/4294967296),r=n=>{let c=Float32Array.from({length:n*n},i),l=f=>f*f*(3-2*f),p=(f,m,h)=>f+(m-f)*h;return(f,m)=>{let h=n*f,g=n*m,d=Math.floor(h),b=Math.floor(g),x=(d+1)%n,y=(b+1)%n,M=l(h-d),u=l(g-b);return p(p(c[b*n+d],c[b*n+x],M),p(c[y*n+d],c[y*n+x],M),u)}},o=[5,9,23,47,8,19,39].map(r);for(let n=0;n<128;n++)for(let c=0;c<128;c++){let l=(n*128+c)*4,p=f=>o[f](c/128,n/128);e[l]=255*(.476*p(0)+.294*p(1)+.154*p(2)+.076*p(3)),e[l+1]=255*(.573*p(4)+.279*p(5)+.148*p(6)),e[l+2]=255*i(),e[l+3]=255}let s=new bt(e,128,128,ut);return s.minFilter=dt,s.magFilter=ht,s.generateMipmaps=!0,s.wrapS=s.wrapT=ft,s.needsUpdate=!0,s}var It=`
 uniform float uStreet,uRainTick;
 uniform sampler2D uVeilMap,uClouds;
 uniform vec3 uTraffic;
 vec3 roadNight(vec3 d,vec3 eye){
    vec3 dir=normalize(d);
    vec2 q=dir.xz;
    float farplane=1./max(.07,length(q));
    vec2 h=q*farplane;
    float slope=dir.y*farplane;
    float v=dir.y;
    vec2 up=vec2(-.061,.183)*v;
    vec2 sky=dir.xz*vec2(.332,.267)+eye.xz*.0077+up;
    vec2 a=texture2D(uClouds,sky+vec2(.0037,.00033)*uRainTick).rg;
    vec2 m=texture2D(uClouds,dir.zx*vec2(.512,.461)+eye.zx*.016+vec2(.343,.117)*v+vec2(.0081,-.0016)*uRainTick).rg;
    float thick=.47+.672*a.r+.22*a.g+.317*m.r+.173*m.g;
    float b=max(0.,dot(h,vec2(-.572,.820)));
    float c=max(0.,dot(h,vec2(.885,.466)));
    float cloud=smoothstep(0.,.145,length(q));
    float nearHaze=exp2(-abs(slope+.023+.041*(m.x-.5))*6.31);
    float high=exp2(-abs(slope-.074+.061*(a.x-.5))*4.78);
    float rim=exp2(-abs(slope-.018)*20.4);
    float gold=pow(min(1.,b),15.)+.44*pow(max(0.,-h.x),7.);
    float blue=pow(min(1.,c),16.)+.47*pow(max(0.,h.x),6.);
    vec3 horizon=mix(vec3(.021,.046,.062),vec3(.094,.185,.201)*thick,nearHaze);
    horizon+=vec3(.155,.072,.022)*gold*thick*(.55*high+.39*rim);
    horizon+=vec3(.053,.119,.128)*blue*thick*(.59*high+.43*rim);
    horizon+=vec3(.009,.022,.028)*(thick-.41)*cloud;
    // 雨水聚在已知路缘方向。只延续同样的铺装和底光，不推测对面的建筑。
    if(slope<-.027){
      float run=clamp((eye.y+.06)/max(.001,-slope),0.,39.);
      vec2 p=eye.xz+run*h;
      float road=smoothstep(5.649,5.816,p.y);
      vec2 tile=vec2(p.x/.159+.5,p.y/.29);
      tile.y-=.5*mod(floor(tile.x),2.);
      vec2 w=abs(fract(tile)-.5);
      float seam=1.-smoothstep(.428,.492,max(w.x,w.y));
      vec3 grain=texture2D(uVeilMap,p*.812).rgb;
      float noisy=texture2D(uClouds,p*.045).r;
      float gloss=.381+.539*grain.g+.18*noisy;
      vec3 albedo=mix(vec3(.143,.146,.137)*(.761+.212*seam),vec3(.061,.092,.107),road);
      albedo+=vec3(.043,.047,.048)*(grain.x-.5);
      float puddle=gloss*(.3+.7*exp2(-abs(slope)*2.27));
      albedo+=puddle*(vec3(.16,.106,.052)*gold+vec3(.063,.133,.148)*blue);
      float visible=(1.-smoothstep(1.,19.3,run))*(.891+.137*m.y);
      horizon=mix(horizon,albedo,visible);
    }
    return horizon;
 }
 float beyondBlock(vec3 p){
    // 从店铺到街沿，衰减带向两边逐渐展开；终点严格在对应模型的末端之前。
    float sidewalk=smoothstep(.05,4.81,p.z);
    float roadline=smoothstep(5.6,7.48,p.z);
    vec2 lo=mix(vec2(-8.375,-7.32),vec2(-9.06,-7.37),sidewalk);
    vec2 hi=mix(vec2(9.59,10.86),vec2(9.72,11.38),sidewalk);
    lo=mix(lo,vec2(-11.08,-7.4),roadline);
    hi=mix(hi,vec2(9.72,14.57),roadline);
    float side=max(1.-smoothstep(lo.x,lo.y,p.x),smoothstep(hi.x,hi.y,p.x));
    float deep=smoothstep(9.3,17.45,p.z);
    return 1.-(1.-side)*(1.-deep);
 }`,mo=`
 if(uStreet>.5&&p.z>4.82&&n.y>.42){
   float roll=smoothstep(4.82,5.81,p.z);
   vec2 lane=p.xz-uTraffic.xy;
   vec2 rim=abs(lane);
   vec2 wheel=rim-vec2(1.376,.868);
   float occlusion=(1.-smoothstep(1.72,2.61,rim.x))*(1.-smoothstep(.69,1.29,rim.y));
   float contact=exp2(-sq(wheel.x/.246)-sq(wheel.y/.174));
   vec3 haze=vec3(.0044,.0088,.0112)*(.71+.27*grain.x+.14*broad.x)*roll;
   response+=haze*(1.-.58*uDark);
   if(uTraffic.z>.0001){
      vec2 flow=vec2(1.,.0); // 取镜面反射在水平面上的方向。
      vec2 ray=p.xz-uEye.xz;
      float dist=length(ray);
      if(dist>.01)flow=ray/dist;
      vec2 tangent=vec2(flow.y,-flow.x);
      float wet=uWet*(.33+.67*grain.b)*(.317+.803*pool);
      float head=smoothstep(2.07,2.46,-lane.x)*(1.-smoothstep(3.7,10.2,-lane.x));
      float beam=.27+.192*max(0.,-lane.x-2.);
      float fan=head*(.36*exp2(-sq(lane.y/(beam+.33)))+.68*exp2(-sq((rim.y-.602)/beam)));
      float tail=smoothstep(1.96,2.36,lane.x)*exp2(-sq((lane.x-2.14)/1.16)-sq((rim.y-.605)/.46));
      vec3 tint=vec3(1.,.862,.712),brake=vec3(1.,.051,.009);
      float roadBounce=1.-.41*occlusion-.58*contact;
      response*=mix(1.,roadBounce*roadBounce,uTraffic.z);
      vec3 shine=tint*(.061*fan)+brake*(.074*tail);
      float breakUp=.29+.43*grain.x+.237*weather.g;
      vec2 turbulence=.20*(grain.xy-.5)+.11*(broad.xy-.5);
      float slope=1./max(.36,uEye.y-p.y);
      for(int i=0;i<2;i++){
        vec2 offset=vec2(i==0?-2.27:2.2,0.);
        vec2 hit=lane+ray*((i==0?.403:.55)-p.y)*slope+turbulence;
        for(int j=0;j<2;j++){
           vec2 delta=hit-(offset+vec2(.0,j==0?-.602:.602));
           float width=.106+.087*wet;
           float angle=sq(dot(delta,tangent)/width);
           float lengthwise=sq(dot(delta,flow)/(.42+.114*dist));
           float radial=angle+lengthwise;
           float band=(.74*exp2(-radial)+.089*exp2(-radial*.18));
           shine+=(i==0?tint:brake)*band*breakUp*wet*(i==0?.836:.666);
        }
      }
      response+=shine*(.64+.43*wet)*uTraffic.z*(1.-.8*occlusion);
   }
 }
`;function Ot(){let a=new H(48,24,12),e=new B({side:ct,depthWrite:!1,toneMapped:!1,uniforms:{uStreet:{value:1},uVeilMap:{value:null},uRainTick:{value:0},uClouds:{value:vo()},uTraffic:{value:new R(22,7.83,0)}},vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:It+"varying vec3 ray;void main(){gl_FragColor=vec4(roadNight(ray,cameraPosition),1.);}"});e.addEventListener("dispose",()=>e.uniforms.uClouds.value.dispose());let t=new q(a,e);return t.renderOrder=-300,t.name="街外 · 雨雾",t}function Vt(a,e){let t=e.material.uniforms,i=new Set;if(a.root.traverse(r=>{if(!r.isMesh)return;let o=r.material;if(!o?.isShaderMaterial||i.has(o)||!o.uniforms?.uGrain||!o.fragmentShader.includes("vec3 mappedOut="))return;i.add(o),t.uVeilMap.value=o.uniforms.uGrain.value,Object.assign(o.uniforms,t);let s=o.defines.GROUND?o.fragmentShader.replace("mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);","if(uStreet<.5)mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);").replace("vec3 mappedOut=tonemap(response);",mo+`
 vec3 mappedOut=tonemap(response);`):o.fragmentShader;o.fragmentShader=It+s.replace("#include <colorspace_fragment>",`
      #include <colorspace_fragment>
      if(uStreet>.5){
         float w=beyondBlock(p);
         if(w>.00001){
           vec3 c=roadNight(p-uEye,uEye);
           gl_FragColor.rgb=mix(gl_FragColor.rgb,c,w);
         }
      }
    `),o.needsUpdate=!0}),!t.uVeilMap.value||i.size<5)throw Error("缺少街面参数，夜雾未能接入。");return function(o,s=!1,n=!1){t.uStreet.value=s?0:1,!s&&!n&&(t.uRainTick.value+=Math.min(.067,o))}}var _t=7.69,Ce=1.376,go=.322,xo=.178,Nt=(a,e,t)=>{let i=Math.max(0,Math.min(1,(a-e)/(t-e)));return i*i*(3-2*i)};function yo(a){let e=a.geometry,{position:t,normal:i}=e.attributes,r=t.count,o=e.clone(),s=new R,n=new mt().setFromMatrix4(a.matrixWorld),c=Math.atan2(.074,2.751),l=Math.cos(c),p=Math.sin(c),f=new Float32Array(r*3),m=new Float32Array(r*3),h=new Float32Array(r),g=new Float32Array(r),d=Int32Array.from({length:r},(u,w)=>w),b=u=>{for(;u!==d[u];)d[u]=d[d[u]],u=d[u];return u},x=e.index.array;for(let u=0;u<x.length;u+=3){let w=b(x[u]);d[b(x[u+1])]=w,d[b(x[u+2])]=w}let y=new Map;for(let u=0;u<r;u++){s.fromBufferAttribute(t,u).applyMatrix4(a.matrixWorld);let w=s.x+.3005,T=s.z-7.361,F=f[u*3]=l*w+p*T,E=f[u*3+2]=l*T-p*w;f[u*3+1]=s.y;let fe=Math.sign(F)||1,re=b(u);y.has(re)||y.set(re,{front:fe,side:Math.sign(E),turn:!0,n:0,high:0,wide:0});let N=y.get(re);N.n++,N.high=Math.max(N.high,s.y),N.wide=Math.max(N.wide,Math.abs(E)),N.turn&&=Math.abs(E)>.697&&Math.abs(E)<1.037&&Math.hypot(F-fe*Ce,s.y-xo)<.329,s.fromBufferAttribute(i,u).applyMatrix3(n).normalize(),m[u*3]=l*s.x+p*s.z,m[u*3+1]=s.y,m[u*3+2]=l*s.z-p*s.x}let M=[0,0,0,0];for(let u=0;u<r;u++){let w=y.get(b(u));w.high>1.214&&w.wide>.61&&(w.n===39||w.n===56)&&(g[u]=w.n===39?1:2),w.turn&&(h[u]=w.front*Ce,M[(w.front>0?2:0)+(w.side>0?1:0)]++)}if(Math.min(...M)<260||Math.max(...M)>930)throw Error("车轮索引变化，请复查车轴。");for(let u=0;u<x.length;u+=3)if(h[x[u]]!==h[x[u+1]]||h[x[u+2]]!==h[x[u]])throw Error("车轮与轮眉未分开。");return o.setAttribute("position",new ue(f,3)),o.setAttribute("normal",new ue(m,3)),o.setAttribute("hub",new ue(h,1)),o.setAttribute("pane",new ue(g,1)),o.computeBoundingSphere(),o.computeBoundingBox(),o.userData={rotating:M,total:r,parts:y.size,window:g.filter(u=>u>0).length},o}var wo=`
  vec3 cp=p-vec3(uTraffic.x,0.,uTraffic.y);
  float door=smoothstep(.245,.85,abs(n.z));
  float strip=1.-smoothstep(.095,.184,abs(abs(cp.z)-.595));
  float frontLens=smoothstep(2.183,2.24,-cp.x)*strip;
  float beam=frontLens*(1.-smoothstep(.036,.061,abs(cp.y-.401)));
  float tail=smoothstep(2.05,2.16,cp.x)*(1.-smoothstep(.169,.224,abs(abs(cp.z)-.585)))*(1.-smoothstep(.036,.067,abs(cp.y-.551)));
  vec3 hot=vec3(1.,.827,.596),red=vec3(1.,.022,.004);
  light*=vec3(.44,.56,.67);
  light+=vec3(.112,.161,.189)*(.55+.45*n.y);
  light+=vec3(.098,.068,.038)*exp2(-.052*sq(p.x-.13))*(.44+.55*door);
  float gloss=smoothstep(.192,.624,cp.y);
  vec3 rfl=reflect(-v,normalize(vN));
  float route=max(.035,-rfl.z);
  vec3 projected=p+rfl*max(0.,p.z-.25)/route;
  float signGate=smoothstep(.12,.79,-rfl.z)*(1.-smoothstep(9.,10.,abs(projected.x)));
  float shopGlow=signGate*(1.-smoothstep(.57,.84,abs(projected.y-3.35)));
  float litStore=signGate*(1.-smoothstep(1.14,1.54,abs(projected.y-1.24)));
  vec3 sign=projected.x< -1.2?vec3(.68,.79,.98):projected.x>2.4?vec3(.415,.76,.413):vec3(.91,.731,.38);
  vec3 stripe=vec3(1.,.039,.011)*signGate*exp2(-88.*sq(projected.y-2.74));
  vec3 windows=sign*(.34*shopGlow+.18*litStore)+stripe*.71;
  float glint=ribbon(rfl,p,vec3(.18,3.67,.77),8.,.113);
  spec=spec*.49+gloss*(windows*.26+hot*glint*.65+vec3(.026,.049,.057)*max(0.,rfl.y));
  // 将转向时门店的色带变成真实车漆与玻璃的高光变化，玻璃保留雨珠切线。
  float sheen=smoothstep(.48,.87,abs(n.y));
  vec2 track=vec2(cp.z*1.38+cp.x,cp.y+cp.x*.64);
  vec2 gs=texture2D(uGrain,track*vec2(1.09,.37)).rg;
  float mistDrops=smoothstep(.761,.92,gs.y);
  spec+=vec3(.024,.039,.052)*sheen*gloss*(.74+.27*mistDrops);
  float canopy=spot(rfl,vec3(.21,4.54,5.86)-p,.012);
  float pole=spot(rfl,vec3(-6.87,3.11,3.17)-p,.016)+spot(rfl,vec3(8.99,2.92,3.12)-p,.008);
  spec+=gloss*(vec3(.162,.294,.37)*canopy+vec3(.25,.162,.109)*pole);
  if(autoPane>.5){
    float film=pow(1.-sat(abs(dot(v,normalize(vN)))),4.);
    vec3 gr=reflect(-v,normalize(vN+vec3(gs.x-.5,gs.y-.5,0.)*.019));
    vec3 crown=vec3(.041,.066,.077)*sq(sat(gr.y+.47));
    float band=exp2(-sq((cp.y-1.274)/.092));
    float tint=1.-.64*band;
    float edgeMask=1.-.53*smoothstep(1.244,1.333,cp.y);
    vec3 env=mix(vec3(.004,.006,.009),crown,.3+.37*film)*edgeMask;
    float signature=ribbon(gr,p,vec3(.14,5.16,.69),8.2,.064);
    float rim=exp2(-sq((cp.y-1.311)/.019));
    float glancing=pow(dot(abs(gr.xz),vec2(.691,.718)),10.);
    float defrost=0.;
    if(autoPane<1.5&&cp.x>.18){
      defrost=1.-smoothstep(.002,.009,abs(fract(cp.y*25.)-.5)*.04);
    }
    float arc=cp.y+.025*cp.z*cp.z-.94;
    float highRoof=exp2(-sq((arc-.326-.08*gr.x)/.021));
    vec3 curtain=vec3(.028,.062,.069)*highRoof*glancing;
    float mirror=.15+.21*film;
    base*=.122;light*=.13;
    spec=(env+curtain+windows*mirror+(.55*hot*glint+vec3(.39,.58,.62)*signature)*tint);
    spec+=vec3(.002,.005,.006)*(grain.g+.24)+gloss*(.067*canopy+.034*pole)*hot;
    spec+=vec3(.018,.029,.036)*mistDrops;
    spec+=vec3(.003,.0021,.001)*defrost;
    spec+=vec3(.041,.064,.071)*rim*sat(.74+.25*gr.z);
  }
  emissive+=hot*beam*5.82+red*tail*2.89;
  emissive+=hot*frontLens*exp2(-38.*sq(cp.y-.408))*.226;
`,bo=`
  autoPane=pane;
  vec3 carP=position,carN=normal;
  if(abs(hub)>1.){
     vec2 centre=vec2(hub,.178);
     mat2 R=mat2(uRolling.x,uRolling.y,-uRolling.y,uRolling.x);
     carP.xy=centre+R*(position.xy-centre);
     carN.xy=R*normal.xy;
  }
`;function Mo(a){if(!a.uniforms.uTraffic||!a.vertexShader.includes("*normal)")||!a.fragmentShader.includes("light*=.232;"))throw Error("街面材质更新，请重查车辆高光。");let e=a.vertexShader.replaceAll("vec4(position,","vec4(carP,").replace("*normal)","*carN)").replace("void main() {","void main() {"+bo);return new B({name:"雨夜 · 流动车漆",side:a.side,toneMapped:!1,defines:{PAINT:1},uniforms:{...a.uniforms,uRolling:{value:new Ae(1,0)}},vertexShader:`attribute float hub,pane;varying float autoPane;uniform vec2 uRolling;
`+e,fragmentShader:`varying float autoPane;
`+a.fragmentShader.replace("spec*=.68;",wo)})}function zo(a){let e=new W,t=[],i=[],r=[];for(let n of[-1,1])for(let c of[-.6,.6]){let l=t.length/3,p=n<0;for(let[f,m]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(p?-2.316:2.269,p?.401:.55,c),i.push(f,m);r.push(l,l+1,l+2,l,l+2,l+3)}e.setAttribute("position",new G(t,3)),e.setAttribute("uv",new G(i,2)),e.setIndex(r),e.computeBoundingSphere(),e.boundingSphere.radius+=.77;let o=new B({uniforms:{uTraffic:a.uniforms.uTraffic},transparent:!0,blending:ne,depthWrite:!1,toneMapped:!1,vertexShader:`
     uniform vec3 uTraffic;
     varying vec2 st;
     varying vec3 ink;
     void main(){
       st=uv;
       vec4 world=modelMatrix*vec4(position,1.);
       vec3 view=normalize(cameraPosition-world.xyz);
       float front=step(position.x,0.);
       float weight=smoothstep(-.076,.793,view.x*sign(position.x));
       float side=smoothstep(-.41,.0,view.z*sign(position.z));
       float fog=smoothstep(-11.,-7.41,world.x)*(1.-smoothstep(9.6,14.51,world.x));
       ink=mix(vec3(.63,.105,.024),vec3(.84,.722,.54),front)*weight*side*fog*uTraffic.z;
       vec4 pos=viewMatrix*world;
       pos.xy+=st*mix(.493,.709,front);pos.z+=.018;
       gl_Position=projectionMatrix*pos;
     }`,fragmentShader:`varying vec2 st;varying vec3 ink;
     void main(){
       float r=dot(st,st);
       float scatter=.27*exp2(-r*10.4)+.518*exp2(-r*49.)+.061*exp2(-r*3.5);
       gl_FragColor=vec4(ink,scatter*(1.-smoothstep(.62,1.,r)));
     }`}),s=new q(e,o);return s.renderOrder=4,s.name="雨丝 · 灯前散射",s}function To(a){let e=[],t=n=>.5+.5*Math.sin(n*1521.7592);for(let n of[-Ce,Ce])for(let c of[-1,1])for(let l=0;l<47;l++){let p=l+n+c*19;e.push(n,t(.133+p),.877*c,t(2.937*p),t(4.23+p*1.38),t(3.17+p*1.367))}let i=new B({uniforms:{uTraffic:a.uniforms.uTraffic,uRainTick:a.uniforms.uRainTick},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
    attribute vec3 seed;
    varying vec4 tint;
    uniform float uRainTick;
    uniform vec3 uTraffic;
    void main(){
      float life=.138+.159*seed.g;
      float t=fract(uRainTick/life+position.y);
      vec3 p=vec3(position.x+.105+t*life*(2.3+seed.r*2.51),-.142+4.905*life*life*t*(1.-t),position.z+sign(position.z)*(.054+t*life*seed.b*.84));
      float fog=smoothstep(-10.42,-7.41,p.x+uTraffic.x)*(1.-smoothstep(9.7,14.,p.x+uTraffic.x));
      vec4 eye=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp((2.+4.9*seed.r)/max(1.,-eye.z),1.,3.);
      tint=vec4(mix(vec3(.44,.54,.57),vec3(.646,.31,.23),step(0.,position.x)*t),.395*t*(1.-t)*fog*uTraffic.z);
    }`,fragmentShader:`varying vec4 tint;void main(){
      vec2 uv=gl_PointCoord-.5;
      gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.064,.25,dot(uv,uv))));
   }`}),r=new W,o=new wt(new Float32Array(e),6);r.setAttribute("position",new Ze(o,3,0)),r.setAttribute("seed",new Ze(o,3,3)),r.computeBoundingSphere(),r.boundingSphere.radius+=1.63;let s=new Be(r,i);return s.renderOrder=3,s.name="车轮 · 路沿积水",s}var je=class{constructor(e,t){let i=null;if(e.root.traverse(s=>{s.isMesh&&s.userData.kind==="car1"&&(i=s)}),!i)throw Error("无牌车母件缺失。");let r=yo(i),o=Mo(i.material);this.body=new q(r,o),this.body.visible=!1,this.body.name="隔街 · 过路车",this.body.add(zo(o)),e.meta.quality>0&&this.body.add(To(o)),this.live=o.uniforms.uTraffic.value,this.wheel=o.uniforms.uRolling.value,this.travel=0,this.round=0,this.muted=!1,t.add(this.body)}run(e,t){if(t){this.body.visible=!1,this.live.z=0,this.muted=!0;return}this.muted=!1,this.travel+=e,this.travel>=11.83&&(this.travel-=11.83,this.round++);let r=this.travel*4.43,o=17.15-r,s=Nt(o,-14,-9.22)*(1-Nt(o,12.13,17.15));this.live.set(o,_t,s),this.body.position.set(o,0,_t),this.body.visible=o>=-14.23&&o<=17.15;let n=r/go;this.wheel.set(Math.cos(n),Math.sin(n))}stats(){return{phase:this.travel,pass:this.round,active:this.body.visible,position:this.body.position.toArray(),strength:this.live.z,rotation:this.wheel.toArray(),wheels:this.body.geometry.userData.rotating,window:this.body.geometry.userData.window,muted:this.muted}}dispose(){this.body.removeFromParent(),this.body.traverse(e=>{e.material?.dispose(),e.geometry?.dispose()})}};function Ut(a){return()=>(a=Math.imul(1664525,a)+1013904223>>>0,a/4294967296)}function So(a,e){let t=[],i=[],r=Ut(46831);for(let n=0;n<a;n++){let c=-10+22*r(),l=1.36+r()*8.7,p=r(),f=r();for(let m of[0,1])t.push(c,0,l),i.push(p,f,m)}let o=new W;o.setAttribute("position",new G(t,3)),o.setAttribute("phase",new G(i,3));let s=new zt(o,new B({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:e,vertexShader:`attribute vec3 phase; uniform float seconds,weather,lamp; varying vec4 light;
void main(){
 float k=phase.y;float h=fract(phase.x-seconds*(.65+.57*k));
 float y=6.9*h+.015+(.058+k*.122)*phase.z;
 vec3 p=vec3(position.x+(6.4-y)*.066,y,position.z+.008*y);
 vec4 v=modelViewMatrix*vec4(p,1.);
 float search=length((p-vec3(.138,2.7,.877))*vec3(.66,.17,.7));
 float warm=lamp*clamp(1.4-search*.46,0.,1.);
 float range=smoothstep(.34,1.8,-v.z)*(1.-smoothstep(6.4,10.,-v.z));
 float cover=1.;
 if(abs(p.x+.96)<.19&&abs(p.z-2.33)<.19&&p.y<.43)cover=0.;
 float gain=mix(.14,1.,phase.z)*(.195+.261*k+.14*warm)*weather;
 light=vec4(mix(vec3(.67,.84,.88),vec3(1.,.815,.55),warm),gain*range*cover);
 gl_Position=projectionMatrix*v;
}`,fragmentShader:"varying vec4 light;void main(){gl_FragColor=light;}"}));return s.name="雨丝 · 屋檐以外",s.frustumCulled=!1,s.renderOrder=8,s}function ko(a,e){let t=new oe(1,1),i=new Gt().copy(t),r=Ut(181),o=[];for(let n=0;n<a;n++){let c=-6+14*r(),l=1.5+r()*3.96;Math.abs(c+.96)<.22&&Math.abs(l-2.33)<.22&&(l+=.75),o.push(c,l,r(),r())}i.instanceCount=a,i.setAttribute("phase",new Mt(new Float32Array(o),4)),t.dispose();let s=new q(i,new B({uniforms:e,toneMapped:!1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec4 phase;uniform float seconds,weather;varying vec2 v;varying float energy;
void main(){
 float age=fract(phase.z+seconds*(.44+.35*phase.w));
 float r=(.018+.285*sqrt(age))*(.7+.48*phase.w);
 vec3 pos=vec3(phase.x,.0035,phase.y)+vec3(position.x,0.,-position.y)*r;
 v=position.xy;energy=weather*(1.-smoothstep(.03,.44,age));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`,fragmentShader:`varying vec2 v;varying float energy;
void main(){float d=length(v);float width=max(.025,.82*fwidth(d));
 float ring=1.-smoothstep(.006,.006+width,abs(d-.4));
 gl_FragColor=vec4(.85,.87,.74,energy*ring*.428*min(1.,.067/width));}`}));return s.name="雨点 · 地砖水圈",s.frustumCulled=!1,s.renderOrder=3,s}function Po(a){let e=new q(new oe(1,1),new B({uniforms:a,transparent:!0,depthWrite:!1,toneMapped:!1,blending:ne,vertexShader:`varying vec2 v;void main(){
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);v=position.xy;
 p.xy+=position.xy*vec2(1.63,1.42);p.z+=.137;gl_Position=projectionMatrix*p;}`,fragmentShader:"uniform float lamp;varying vec2 v;void main(){float r=length(v); float q=(.018*exp(-5.*r)+.081*exp(-16.*r)+.125*exp(-68.*r))*(1.-smoothstep(.28,.5,r)); gl_FragColor=vec4(1.,.88,.66,q*lamp);}"}));return e.name="门盏 · 小范围湿气散射",e.position.fromArray(P.lamp),e.position.y-=.034,e.renderOrder=7,e}function Ao(){let a=new Z;a.name="水牌边缘 · 滴落";for(let e=0;e<2;e++){let t=new Z;t.position.set(-2.057+(e?.148:-.116),1.944,1.265);let i=new q(new H(.0115,18,14),new Ee({color:10407628,roughness:.084,metalness:.12,opacity:.79,transparent:!0,clearcoat:1,clearcoatRoughness:.03,specularIntensity:.9,emissive:3168355,depthWrite:!1}));i.renderOrder=10;let r=new q(new H(.0032,10,7),new de({color:16775134,toneMapped:!1}));r.position.set(-.004,.003,.01),i.add(r);let o=new q(new oe(.004,1),new de({color:12840447,transparent:!0,opacity:.24,toneMapped:!1,depthWrite:!1}));o.renderOrder=9,t.add(i,o),a.add(t)}return a}var We=class{constructor(e,t){let i=this.u={seconds:{value:0},weather:{value:.83},lamp:{value:1}};this.root=new Z,e.add(this.root),this.rain=So([510,1170,1730][t],i),this.rings=ko([43,107,168][t],i),this.beads=Ao(),this.root.add(this.rain,this.rings,Po(i),this.beads)}step(e,t,i,r=-1){let o=this.u;o.seconds.value=(o.seconds.value+e)%1200,o.weather.value=Et(o.weather.value,Y(t,0,1),4.11,e),o.lamp.value=i,this.rain.visible=this.rings.visible=o.weather.value>.014,this.beads.visible=r>0,r>0&&this.beads.children.forEach((s,n)=>{let c=r-(n?1.15:.6);s.visible=c>-.26&&c<1.43;let[l,p]=s.children,f=Y((c+.26)/.26,0,1),m=Math.max(c,0),h=-.011*f-.094*m-.592*m*m;l.position.y=h,l.scale.set(.88*f,(1.14+.24*m)*f,.81*f),p.position.y=h/2,p.position.z=-.004,p.scale.y=Math.abs(h),p.material.opacity=.24*(1-Y((m-.66)*1.7,0,1))})}dispose(){this.root.removeFromParent(),ve(this.root)}};function Yt(){let a=new q(new oe(1.93,1.93),new B({transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:"varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 p;void main(){
 vec2 feet=abs(abs(p)-vec2(.166,.168));float r=length(feet);
 float ao=.25*exp(-12.*r)+.71*(1.-smoothstep(.014,.039,r));
 float outer=length(p);ao+=.26*exp(-13.*outer*outer);
 vec2 axis=abs(p-vec2(-.087,.121));float m=max(axis.x,axis.y);
 float shadow=.249*(1.-smoothstep(.109,.311,m));
 gl_FragColor=vec4(.016,.031,.042,min(.88,ao+shadow));}`}));return a.rotation.x=-Math.PI/2,a.position.fromArray(P.stool),a.position.y=.004,a.name="红胶凳 · 足底接触影",a.renderOrder=2,a}var xa=["省电","均衡","精细"],qo=R,Fo=["far","mid","near"],Go=["全景","隔街","斜侧","细节","全景灰模","雨夜"];function Bo(a){a.setRenderTarget(null),a.setScissorTest(!1),a.autoClear=!0,a.setPixelRatio(1),a.setClearColor(594969,1),a.outputColorSpace=vt,a.toneMapping=pt,a.toneMappingExposure=1.36,a.shadowMap.enabled=!1,a.info.autoReset=!1}function Eo(){let a=new Ft(13295103,12552549,.63),e=new le(16768156,10,6,2);e.position.fromArray(P.lamp);let t=new le(11919359,3.34,6,2);t.position.set(-3.3,1.81,.749);let i=new le(12244991,6.17,7,2);return i.position.set(.7,2.3,3.85),{ambient:a,key:e,left:t,rim:i}}var Xt=class{constructor(e,t){this.r=e,Bo(e),this.quality=t,this.tier=Fo[t],this.scene=new yt,this.camera=new xt(56,1,.044,100),this.camera.rotation.order="YXZ",this.p=new qo,this.views=[],this.proof=null,this.pose=null,this.frames=0,this.drawTime=0,this.settings={lamp:1,dark:0,water:.95},this.dynamic=1,this.burst=[],this.releaseSoon=!1}async mount(){let e=performance.now(),[t,i]=await Promise.allSettled([Wt({THREE:K,scene:this.scene,renderer:this.r,loadGLB:Qe,loadTexture:Bt,quality:this.quality,base:"front/"}),Qe("stool/"+this.tier+".glb")]);if(this.releaseSoon||t.status==="rejected"||i.status==="rejected")throw t.value?.dispose(),ve(i.value?.scene),t.reason||i.reason||Error("中断加载");if(this.front=t.value,this.views=Go.filter(o=>this.front.meta.views[o]),this.stool=i.value.scene,this.stool.position.fromArray(P.stool),this.stool.traverse(o=>{if(o.isMesh){this.c03=o;for(let s of[o.material.map,o.material.normalMap,o.material.roughnessMap])s.anisotropy=Math.min(this.quality?8:2,this.r.capabilities.getMaxAnisotropy()),s.needsUpdate=!0}}),!this.c03||this.c03.geometry.index.count/3!==ROOM.tiers[this.tier].tri)throw Error("红凳副本与工艺件不符。");this.light=Eo(),this.dark=Yt(),this.sky=Ot(),this.mist=Vt(this.front,this.sky),this.scene.add(this.stool,this.dark,this.sky,...Object.values(this.light)),this.passing=new je(this.front,this.scene),this.rain=new We(this.scene,this.quality);let r=new Pt(.83,1,40);this.ripple=new q(r,new de({color:16771245,transparent:!0,opacity:.35,toneMapped:!1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),this.ripple.rotation.x=-Math.PI/2,this.ripple.position.fromArray(P.stool),this.ripple.position.y=.006,this.ripple.name="回响落水 · 水圈",this.ripple.renderOrder=4,this.splash=new q(new H(.0074,12,8),new Ee({color:14085631,clearcoat:1,roughness:.07,metalness:.13,emissive:3556432})),this.splash.name="孔底水滴",this.ripple.visible=this.splash.visible=!1,this.scene.add(this.ripple,this.splash),this.ready=performance.now()-e,this.resize()}resize(){if(this.releaseSoon||!this.front)return;let e=this.r.domElement,{width:t,height:i}=e.parentElement.getBoundingClientRect();if(t<=0||i<=0)return;let r=t,o=i;if(this.proof){let l=this.front.setView(this.camera,this.proof);r=Math.min(t,i*l.aspect),o=r/l.aspect}else{let l=t/i;this.camera.aspect=l,this.camera.fov=Y(65.1+14*(2.08-l),62.5,87),this.camera.near=.042,this.camera.far=110,this.camera.zoom=1,this.camera.updateProjectionMatrix()}this.w=r,this.h=o;let[s,n]=[[1.21,56e4],[1.84,121e4],[2.51,262e4]][this.quality],c=Math.min(devicePixelRatio||1,s,Math.sqrt(n/(r*o)))*(this.proof?1:this.dynamic);this.dpr=c,Object.assign(e.style,{position:"absolute",left:"50%",top:"50%",width:r+"px",height:o+"px",transform:"translate(-50%,-50%)"}),this.r.setSize(Math.max(1,Math.round(r*c)),Math.max(1,Math.round(o*c)),!1)}inspect(e=null){e&&!this.views.includes(e)||(this.proof=e,this.stool.visible=this.dark.visible=this.rain.root.visible=this.sky.visible=!e,this.resize())}respond(e,t,i){let r=this.stool,o=0;e>=0&&(o=(t?.031:.013)*Math.exp(-6.45*e)*Math.sin(36*e)),r.rotation.z=o,r.position.y=P.stool[1]+.178*Math.abs(Math.sin(o));let s=Math.sqrt(2*(.408-.0075)/9.81),n=i>=0&&i<s;this.splash.visible=n,n&&(this.splash.position.set(P.stool[0],.408-4.905*i*i,P.stool[2]),this.splash.scale.set(.76,1+i*2.1,.76));let c=i>=0?i-s:e;if(this.ripple.visible=c>=0&&c<.58,this.ripple.visible){let l=1-Math.pow(1-c/.58,2);this.ripple.scale.setScalar(.012+l*(t?.246:.181)),this.ripple.material.opacity=(.22+(t?.13:0))*Math.pow(1-l,.65)}}draw(e,t,{lamp:i=1,dark:r=0,water:o=.83,drip:s=-1,impact:n=-1,last:c=!1,fall:l=-1}={}){if(this.releaseSoon||!this.front)return;let p=this.camera,f=this.r;f.info.reset(),this.mist(e,!!this.proof,t?.calm),this.passing.run(e,!!this.proof||!!t?.calm),this.proof?this.front.update(e,p,{wet:this.proof==="雨夜"?.9:.12,gray:this.proof.includes("灰模"),dark:0,lamp:1,traffic:!1}):(p.zoom!==(t.zoom||1)&&(p.zoom=t.zoom||1,p.updateProjectionMatrix()),this.respond(n,c,l),p.position.set(t.x,t.y,t.z),p.rotation.set(t.pitch,t.yaw,t.roll||0,"YXZ"),p.updateMatrixWorld(!0),this.sky.position.copy(p.position),this.rain.step(e,o,i,s),this.light.key.intensity=12.2*i,this.light.ambient.intensity=.66*(1-r*.85),this.light.left.intensity=3.34*(1-r*.59),this.light.rim.intensity=6.17*(1-r*.74),this.front.update(e,p,{wet:.79+o*.18,dark:r,lamp:i,traffic:!1})),this.settings={lamp:i,dark:r,water:o},this.pose=t,f.render(this.scene,p),this.frames++}project(e){let t=this.p.fromArray(e).project(this.camera),i=(t.x+1)*this.w*.5,r=(1-t.y)*this.h*.5;return{x:i,y:r,ok:t.z>=-1&&t.z<=1&&i>=0&&i<=this.w&&r>=0&&r<=this.h}}stats(){let{calls:e,triangles:t,lines:i}=this.r.info.render,r=this.camera,o=this.r.getContext();return{quality:this.quality,tier:this.tier,buffer:[o.drawingBufferWidth,o.drawingBufferHeight],viewport:[this.w,this.h],frames:this.frames,proof:this.proof,draws:e,triangles:t,lines:i,mirrors:this.front?.reflectionCount,traffic:this.passing?.stats(),memory:{...this.r.info.memory},settings:{...this.settings},ready:this.ready,camera:{position:r.position.toArray(),quaternion:r.quaternion.toArray(),view:r.matrixWorld.toArray(),verticalFov:r.fov,aspect:r.aspect,projection:r.projectionMatrix.toArray()},master:this.front?.meta.master,variant:this.front?.meta.version,c03:this.c03?.geometry.index.count/3}}dispose(){if(!this.releaseSoon){this.releaseSoon=!0,this.passing?.dispose(),this.passing=null,this.front?.dispose(),this.rain?.dispose();for(let e of[this.stool,this.dark,this.sky,this.ripple,this.splash])ve(e);this.scene.clear(),this.r.renderLists.dispose(),this.r.setRenderTarget(null),this.r.domElement.removeAttribute("style"),this.front=null,this.stool=null,this.c03=null}}};var me=new R;function _(a,e,t,i,r,o){let s=2*Math.PI*r/4,n=Math.max(o-2*r,0),c=Math.PI/4;me.copy(e),me[i]=0,me.normalize();let l=.5*s/(s+n),p=1-me.angleTo(a)/c;return Math.sign(me[t])===1?p*l:n/(s+n)+l+l*(1-p)}var Ie=class a extends Ge{constructor(e=1,t=1,i=1,r=2,o=.1){let s=r*2+1;if(o=Math.min(e/2,t/2,i/2,o),super(1,1,1,s,s,s),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:i,segments:r,radius:o},s===1)return;let n=this.toNonIndexed();this.index=null,this.attributes.position=n.attributes.position,this.attributes.normal=n.attributes.normal,this.attributes.uv=n.attributes.uv;let c=new R,l=new R,p=new R(e,t,i).divideScalar(2).subScalar(o),f=this.attributes.position.array,m=this.attributes.normal.array,h=this.attributes.uv.array,g=f.length/6,d=new R,b=.5/s;for(let x=0,y=0;x<f.length;x+=3,y+=2)switch(c.fromArray(f,x),l.copy(c),l.x-=Math.sign(l.x)*b,l.y-=Math.sign(l.y)*b,l.z-=Math.sign(l.z)*b,l.normalize(),f[x+0]=p.x*Math.sign(c.x)+l.x*o,f[x+1]=p.y*Math.sign(c.y)+l.y*o,f[x+2]=p.z*Math.sign(c.z)+l.z*o,m[x+0]=l.x,m[x+1]=l.y,m[x+2]=l.z,Math.floor(x/g)){case 0:d.set(1,0,0),h[y+0]=_(d,l,"z","y",o,i),h[y+1]=1-_(d,l,"y","z",o,t);break;case 1:d.set(-1,0,0),h[y+0]=1-_(d,l,"z","y",o,i),h[y+1]=1-_(d,l,"y","z",o,t);break;case 2:d.set(0,1,0),h[y+0]=1-_(d,l,"x","z",o,e),h[y+1]=_(d,l,"z","x",o,i);break;case 3:d.set(0,-1,0),h[y+0]=1-_(d,l,"x","z",o,e),h[y+1]=1-_(d,l,"z","x",o,i);break;case 4:d.set(0,0,1),h[y+0]=1-_(d,l,"x","y",o,e),h[y+1]=1-_(d,l,"y","x",o,t);break;case 5:d.set(0,0,-1),h[y+0]=_(d,l,"x","y",o,e),h[y+1]=1-_(d,l,"y","x",o,t);break}}static fromJSON(e){return new a(e.width,e.height,e.depth,e.segments,e.radius)}};var j=Math.PI,O=j*2,X=a=>new R(...a),z=(a,e=.48,t=.02,i=0,r=0)=>({ink:a,rough:e,metal:t,tag:i,emission:r});function Oe(a){let e=a;return()=>(e=Math.imul(e,1664525)+1013904223>>>0)/4294967296}var Ht=Object.freeze(new R(0,1,0)),ge=[0,0,0],Kt=[1,1,1],xe=class{constructor(e=1){this.q=e,this.uv=[],this.p=[],this.n=[],this.c=[],this.s=[],this.t=[],this.origin=new Ke}reset(){this.origin.identity()}local(e,t=0,i=Kt){return this.origin.compose(X(e),new te().setFromAxisAngle(Ht,t),X(i)),this}add(e,t,i=ge,r=ge,o=Kt){let s=new Ke,n=r?.isQuaternion?r:new te().setFromEuler(new qe(...r));s.compose(X(i),n,X(o)),s.premultiply(this.origin),e.applyMatrix4(s);let c=this.p.length/3,{position:l,normal:p,uv:f}=e.attributes,m=e.index?.array,{ink:h,rough:g,metal:d,tag:b,emission:x}=typeof t=="string"?z(t):t,y=new Fe(h);for(let M=0;M<l.count;M++)this.p.push(l.getX(M),l.getY(M),l.getZ(M)),this.n.push(p.getX(M),p.getY(M),p.getZ(M)),this.uv.push(f?.getX(M)||0,f?.getY(M)||0),this.c.push(Math.round(y.r*255),Math.round(y.g*255),Math.round(y.b*255)),this.s.push(d,g,b,x);if(m)for(let M=0;M<m.length;M++)this.t.push(m[M]+c);else for(let M=0;M<l.count;M++)this.t.push(M+c);return e.dispose(),this}turn(e,t,i,r=[27,49,77],o=ge){let s=typeof r=="number"?r:r[this.q];return this.add(new kt(t.map(([n,c])=>new Ae(Math.max(35e-6,n),c)),s),i,e,o)}oval(e,t,i,r=ge,o=12,s=7){return this.add(new H(1,o,s),i,e,r,t)}box(e,t,i,r=ge,o=0){return this.add(o?new Ie(...t,this.q===2?2:1,o):new Ge(...t),i,e,r)}rod(e,t,i,r,o=i,s=10,n=!1){let c=X(e),l=X(t),p=l.clone().sub(c),f=new te().setFromUnitVectors(Ht,p.clone().normalize());return this.add(new Tt(o,i,p.length(),s,1,n),r,c.lerp(l,.5).toArray(),f)}ring(e,t,i,r,o=[24,44,68],s=0,n=j/2,c=6){return this.add(new At(t,i,c,Array.isArray(o)?o[this.q]:o),r,e,[n,0,s])}curve(e,t,i,r=18,o=6,s=!1){let n=new St(e.map(X),s,"centripetal");return this.add(new qt(n,r,t,o,s),i)}geometry(){let e=new W;return e.setAttribute("position",new G(this.p,3)),e.setAttribute("normal",new G(this.n,3)),e.setAttribute("uv",new G(this.uv,2)),e.setAttribute("ink",new gt(this.c,3,!0)),e.setAttribute("rs",new G(this.s,4)),e.setIndex(this.t),e.computeBoundingSphere(),e.computeBoundingBox(),e}mesh(e,t){let i=new q(this.geometry(),t);return i.name=e,i}};function Zt({grain:a,centre:e,time:t,night:i,pulse:r,enemy:o=!1}){let s={grain:{value:a},origin:{value:new R(...e)},clock:t,night:i,pulse:r};return new B({name:o?"壳纹 · 潮声":"宵夜 · 玻化釉、拉丝钢、红陶",side:Pe,uniforms:s,toneMapped:!1,defines:o?{ECHO:1}:{MEAL:1},vertexShader:`
     attribute vec3 ink;
     attribute vec4 rs;
     varying vec3 wP,wN,lP,albedo;
     varying vec4 orm;varying vec2 maps;
     void main(){
       lP=position;vec4 q=modelMatrix*vec4(position,1.);
       wP=q.xyz;
       wN=normalize(mat3(modelMatrix)*normal);
       albedo=ink;orm=rs;maps=uv;
       gl_Position=projectionMatrix*viewMatrix*q;
     }`,fragmentShader:`
     uniform float clock,night,pulse;
     uniform sampler2D grain;
     uniform vec3 origin;
     varying vec3 wP,wN,lP,albedo;
     varying vec4 orm;varying vec2 maps;
     float sat(float x){return clamp(x,0.,1.);}
     float sq(float x){return x*x;}
     float strip(vec3 d,vec3 r,float len,float wide){
       float dotp=dot(d,r);
       vec3 q=r*max(.001,dotp)-d;
       float width=sq(max(.0,abs(q.x)-len))+dot(q.yz,q.yz);
       float lam=wide*wide/max(.00001,wide*wide+width);
       return lam*lam*sat(dotp*1.5);
     }
     float gloss(vec3 r,vec3 delta,float r2){
       float q=sat(dot(r,normalize(delta)));
       float m=r2/(r2+1.-q);return m*m;
     }
     vec3 lit(vec3 p,vec3 n,vec3 v,vec3 al,float m,float a,vec3 h,vec3 kel,float rad){
       vec3 l=h-p;float d=length(l);l/=max(.001,d);
       float dotL=max(.0,dot(n,l));
       vec3 halfDir=normalize(l+v);
       float NoV=max(.035,dot(n,v)),NoH=max(.001,dot(n,halfDir));
       float VoH=max(.001,dot(v,halfDir));
       float roughness=clamp(a+.41*rad/max(1.,d),.105,.93);
       float r2=sq(sq(roughness));
       float inv=r2/(.0001+sq(1.+NoH*NoH*(r2-1.)));
       vec3 f0=mix(vec3(.04),al,m);
       vec3 fresnel=f0+(1.-f0)*pow(1.-min(VoH,1.),5.);
       float smith=(NoV*(1.-a)+a)*(dotL*(1.-a)+a);
       vec3 f=inv*fresnel*.25/max(.02,smith);
       return (al*(1.-m)+min(f,vec3(6.59)))*kel*dotL/(.346+d*d);
     }
     float footprint(vec2 p,vec2 q,float radius,float d){
        return 1.-smoothstep(radius*.69,radius+d,length(p-q));
     }
     void main(){
        float m=orm.x,a=orm.y;
        vec3 P=wP-origin;
        vec3 ng=normalize(wN),v=normalize(cameraPosition-wP);
        if(dot(ng,v)<0.)ng=-ng;
        float meridian=abs(ng.y);
        vec2 uv=meridian>.58?lP.xz:(abs(ng.x)>abs(ng.z)?lP.yz:lP.xy);
        float f=orm.z;
        vec3 tint=albedo;
        vec3 g=texture2D(grain,uv*23.8).rgb,coarse=texture2D(grain,uv*2.49).rgb;
        vec3 n=ng;
        float dt=1.;
        float ao=1.;
        float mc=0.;
        vec3 rel=vec3(0.);
        float y=P.y;
        if(f>.5&&f<1.5){
          float radius=length(P.xz);
          vec2 uv0=vec2(radius*3.37,.016*(P.z+P.x));
          vec2 brush=texture2D(grain,uv0).gb;
          tint*=.87+.22*brush.r+.196*(coarse.b-.5);
          a+=.125*(brush.g-.46)+.08*(coarse.x-.44);
          n=normalize(n+vec3(g.r-.46,0.,g.b-.5)*.019);
          ao-=.143*(1.-smoothstep(.0,.021,abs(radius-.588)));
          #ifdef MEAL
          if(y>.72&&y<.786){
             vec2 foot=P.xz;
             ao*=1.-.91*footprint(foot,vec2(-.156,-.111),.145,.038);
             ao*=1.-.86*footprint(foot,vec2(.032,.174),.109,.037);
             ao*=1.-.87*footprint(foot,vec2(.214,-.136),.126,.037);
             ao*=1.-.81*footprint(foot,vec2(-.413,.055),.062,.041);
             ao*=1.-.88*footprint(foot,vec2(.349,.149),.052,.035);
             ao*=1.-.86*footprint(foot,vec2(.104,-.451),.055,.032);
             ao*=1.-.84*footprint(foot,vec2(-.348,.292),.042,.042);
             ao*=1.-.81*footprint(foot,vec2(.458,-.058),.043,.022);
             // 玻璃与瓷底承重的细暗边、手机外壳的投影。
             ao*=1.-.95*footprint(foot,vec2(-.071,-.388),.028,.025);
             ao*=1.-.94*footprint(foot,vec2(.349,.149),.027,.02);
             ao*=1.-.95*footprint(foot,vec2(-.348,.292),.03,.013);
             ao*=1.-.923*footprint(foot,vec2(-.413,.055),.043,.021);
             vec2 ap=mat2(.955,-.296,.296,.955)*(foot-vec2(.041,.392));
             vec2 sd=abs(ap)-vec2(.076,.037);
             ao*=1.-.82*(1.-smoothstep(-.002,.009,length(max(sd,vec2(0.)))));
             ao*=1.-.86*footprint(foot,vec2(-.255,.409),.015,.009);
             ao*=1.-.86*footprint(foot,vec2(-.118,.515),.015,.009);
             float water=abs(length(foot-vec2(.213,.325))-.034);
             float wet=1.-smoothstep(.002,.0036,water);
             wet+=smoothstep(.63,.73,coarse.g)*smoothstep(.48,.603,g.z);
             a=mix(a,.087,clamp(wet,0.,1.));tint*=1.-.24*min(1.,wet);
             vec2 off=foot-vec2(.044,.498);
             float ripple=abs(length(off)-.14*(1.-pulse));
             mc=(1.-smoothstep(.0026,.0054,ripple))*pulse;
          }
          #endif
        }else if(f>1.5&&f<2.5){
          // 碎釉与砂锅上的窑痕。
          n=normalize(n+(g-.5)*.164);
          a=clamp(a+.17*(g.r-.41),.139,.86);
          tint*=.798+.41*g.b+.21*(coarse.r-.5);
        }else if(f>2.5&&f<3.5){
          // 酱汁、青葱、螺纹与菜叶的微观散射。
          a*=.835+.41*g.x;
          tint*=.79+.26*g.z+.23*(coarse.g-.5);
          n=normalize(ng+.153*(g-.5));
          rel+=tint*.157*sat(dot(-ng,normalize(vec3(-.56,.71,.4))));
        }else if(f>3.5&&f<4.5){
          float bead=smoothstep(.79,.97,g.g);
          n=normalize(n+bead*.24*(g-.5));a+=bead*.19;
        }else if(f>4.5){
          float groove=maps.x*235.3+sin(maps.y*6.283)*.37;
          float band=sin(maps.x*68.9+maps.y*3.14)*.27;
          float rind=sin(maps.y*6.2831853+.14);
          float swirl=sin(rind*29.+band*1.542);
          float ring=pow(.5+.5*cos(groove*6.283),7.)*(1.-smoothstep(.12,.64,fwidth(groove)));
          float worn=texture2D(grain,vec2(maps.x*4.,rind*.29)).x;
          float d=smoothstep(.32,.83,worn+.294*swirl+.11*band)*.45;
          tint*=.43+d+.21*swirl+.282*worn+.19*ring;
          tint+=vec3(.037,.019,.007)*smoothstep(.38,.93,swirl)*worn;
          float edge=smoothstep(.991,1.,maps.x);
          tint=mix(tint,vec3(.46,.249,.098),edge);
          a=.204+.153*worn+.047*ring;
          n=normalize(ng+(g-.5)*.017+vec3(.026*ring,.027*swirl,.012*worn));
        }
        a=clamp(a,.071,.93);
        float harsh=1.-smoothstep(.14,.91,a);
        vec3 r=reflect(-v,n);
        float NoV=sat(dot(n,v));
        vec3 f0=mix(vec3(.043),tint,m);
        vec3 F=mix(f0,vec3(.96),pow(1.-NoV,5.));
        vec3 ambient=mix(vec3(.076,.055,.043),vec3(.189,.219,.251),.53+.46*n.y);
        vec3 fill=ambient*(1.-m*.69)*tint;
        vec3 cream=vec3(1.,.612,.288);
        vec3 ice=vec3(.46,.758,1.);
        vec3 lamps=vec3(0.);
        vec3 high=vec3(-3.922,2.766,2.391);
        vec3 sign=vec3(-3.026,2.377,.356);
        vec3 openSky=vec3(-1.16,3.45,5.894);
        vec3 red=vec3(-5.78,1.718,.39);
        vec3 main=vec3(.138,3.33,.877);
        lamps+=lit(wP,n,v,tint,m,a,high,cream*3.56,.27);
        lamps+=lit(wP,n,v,tint,m,a,sign,ice*1.97,.59);
        lamps+=lit(wP,n,v,tint,m,a,openSky,ice*2.21,.22);
        lamps+=lit(wP,n,v,tint,m,a,main,vec3(1.,.8,.57)*4.64,.341);
        lamps+=lit(wP,n,v,tint,m,a,red,vec3(.82,.148,.06)*.79,.29);
        float wid=.056+.573*a;
        vec3 reflected=mix(vec3(.074,.051,.027),vec3(.037,.102,.154),sat(r.y*1.28+.43));
        reflected+=vec3(.247,.26,.291)*sq(sat(r.y));
        reflected+=strip(sign-wP,r,2.05,wid)*ice*2.85;
        reflected+=strip(vec3(.301,3.01,.05)-wP,r,5.2,wid*.51)*vec3(1.,.038,.015)*.9;
        reflected+=strip(vec3(-3.94,2.69,2.33)-wP,r,.89,wid)*cream*2.76;
        reflected+=strip(vec3(-2.061,1.334,1.09)-wP,r,.51,wid+.092)*ice*1.21;
        reflected+=gloss(r,main-wP,.014+.19*a*a)*cream;
        reflected+=gloss(r,vec3(7.4,3.3,3.31)-wP,.0022+.11*a*a)*ice*1.28;
        // 街对面雨幕和烹调暖色在拉丝台面形成变化的反光。
        vec3 sheen=reflected*F*(.077+.819*harsh);
        vec3 color=(fill+lamps+sheen+rel)*ao;
        #ifdef MEAL
           color*=.784+.216*smoothstep(.14,.946,y);
           color*=.953-.664*night;
        #endif
        #ifdef ECHO
           color+=.63*tint*(.122+.526*(1.-NoV))*(1.+pulse*.71);
           color+=mix(vec3(.164,.36,.391),vec3(.387,.065,.039),night)*pow(1.-NoV,3.)*(.343+pulse);
        #endif
        color+=vec3(1.,.639,.368)*mc*.63+tint*orm.w;
        color=color*(1.+color*.21)/(1.+color*1.04);
        gl_FragColor=vec4(clamp(color,0.,1.),1.);
        #include <colorspace_fragment>
     }`})}function Qt(a,e=.0023){let t=[],i=[],r=[];for(let[c,l,p,f,m,h=0]of a){let g=t.length/3;for(let[d,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])t.push(c+d*p*Math.cos(h)-b*f*Math.sin(h),e,l+d*p*Math.sin(h)+b*f*Math.cos(h)),i.push(d,b,m);r.push(g,g+2,g+1,g,g+3,g+2)}let o=new W;o.setAttribute("position",new G(t,3)),o.setAttribute("weight",new G(i,3)),o.setIndex(r);let s=new B({depthWrite:!1,transparent:!0,toneMapped:!1,vertexShader:"attribute vec3 weight;varying vec3 v;void main(){v=weight;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 v;void main(){float a=1.-smoothstep(.014,1.,dot(v.xy,v.xy));gl_FragColor=vec4(.014,.024,.034,a*a*v.z);}"}),n=new q(o,s);return n.renderOrder=2,n}function Ro(a=66,e=12,t=3.88){let i=[],r=[],o=[];for(let n=0;n<=a;n++){let c=n/a,l=(c-1)*O*t,p=Math.exp((c-1)*2.611),f=.208*p,m=.243*p,h=.574-.854*p-.085*c,g=Math.cos(l),d=Math.sin(l),b=1+.108*Math.pow(c,92);for(let x=0;x<e;x++){let y=O*x/e,M=1+.022*Math.sin(6*y+.34*l)+.009*Math.cos(8*l),u=m*b*M,w=g*(f+Math.cos(y)*u*.951)+d*Math.sin(y)*u*.216,T=d*(f+Math.cos(y)*u*.951)-g*Math.sin(y)*u*.216;if(i.push(w,T,h+Math.sin(y)*u*1.097),o.push(c,x/e),n>0){let F=(n-1)*e+x,E=(n-1)*e+(x+1)%e;r.push(F,F+e,E,E,F+e,E+e)}}}let s=new W;return s.setAttribute("position",new G(i,3)),s.setAttribute("uv",new G(o,2)),s.setIndex(r),s.computeVertexNormals(),s}function $e(a,e,t,i,r=0,o=!1){let s=a.q,n=o?[114,173,236][s]:[24,29,44][s],c=o?[13,22,34][s]:[5,6,8][s],l=z(["#503429","#654530","#302a24","#694632","#433824"][r%5],.274,.105,5.1),p=[t,t,t],f=i?.isQuaternion?i:new te().setFromEuler(new qe(...i)),m=X(e);a.add(Ro(n,c,o?4.24:3.25),l,e,f,p);let h=x=>X(x).multiplyScalar(t).applyQuaternion(f).add(m).toArray(),g=new te().setFromAxisAngle(new R(0,1,0),-.051),d=f.clone().multiply(g),b=h([.208,-.112,-.362]);if(o&&a.oval(h([0,0,-.061]),[.159*t,.159*t,.428*t],z("#3d2618",.244,.056,3.75),d,13,9),a.oval(b,[.216*t,.097*t,.262*t],z("#130c0a",.369,.021,3.75),d,o?28:6,o?13:4),o){let x=[],y=(u,w,T)=>[.208+.249*u*Math.cos(w),T-.0592*u*Math.sin(w),-.364+.296*u*Math.sin(w)];for(let u=0;u<56;u++)x.push(h(y(1,O*u/56,.004)));a.curve(x,.0156*t,z("#c0925b",.274,.212,3),76,7,!0);for(let u=0;u<5;u++){let w=[];for(let T=0;T<38;T++)w.push(h(y(.976-u*.048,O*T/38,-.005-u*.011)));a.curve(w,t*.012,z(["#a78952","#95623f","#604528","#4e3927","#271408"][u],.315,.082),48,5,!0)}let M=[];for(let u=0;u<=158;u++){let w=u/158,T=(w-1)*O*4.24,F=Math.exp((w-1)*2.611),E=1+.108*Math.pow(w,92);M.push(h([(.208+.236*E)*F*Math.cos(T),(.208+.236*E)*F*Math.sin(T),.574-.854*F-.085*w]))}a.curve(M,.0041*t,z("#c5a264",.238,.072,3),204,4)}}function et(a,e,t,i,r,o=.006){for(let s=0;s<i;s++){let n=e()*O,c=Math.sqrt(e())*r,l=t[0]+c*Math.cos(n),p=t[2]+c*Math.sin(n),f=t[1]+(1-c/r)*o,m=e(),h=z(m>.9?"#faf0c0":m>.75?"#c73112":m>.4?"#74942b":"#294213",.285,.021,3),g=.0019+.0023*e(),d=.005+.018*e();a.rod([l,f,p],[l+Math.cos(s*5.1)*d,f+.002+e()*.004,p+Math.sin(s*5.1)*d],g,h,g*.883,5)}}var Ve=z("#b3b5b4",.284,.812,1),tt=z("#b0aaaa",.332,.734,1),ae=z("#787573",.268,.819),Jt=z("#25262a",.419,.18),Ba=z("#161513",.47,.19),oo=z("#672315",.371,.063,2),at=z("#e6e6d9",.206,.05),_e=z("#114d87",.217,.097),ye=z("#bc923d",.273,.628),we=z("#b33e28",.214,.126),$t=z("#47312d",.56,.03,2),eo=z("#261f18",.24,.099,2),Lo=z("#b72712",.211,0,3),Do=z("#1b412a",.091,.226,4),Co=z("#9a5816",.114,.15,4),D=.745,Ne=[.032,D,.174],pe=[-.156,D,-.111],to=[.214,D,-.136],C=(a,e,t,i)=>[e,t,i][a.q],V=(a,e,t,i,r)=>[a+t*Math.cos(i),r,e+t*Math.sin(i)],J=[0,0,0];function jo(a){let e=C(a,44,78,118);a.turn(J,[[0,.714],[.572,.714],[.6,.716],[.609,.718],[.614,.721],[.617,.726],[.617,.738],[.615,.744],[.612,.747],[.608,.748],[.604,.746],[.601,.745],[.592,.7448],[0,D]],Ve,e),a.turn(J,[[.552,.714],[.556,.671],[.565,.671],[.569,.717]],ae,e),a.ring([0,.723,0],.6162,.00165,ae,e),a.ring([0,.745,0],.588,7e-4,tt,e);let t=[];for(let i of[-1,1])for(let r of[-1,1]){let o=.328*i+.015*r,s=.337*r,n=r<0?.00948:0,c=[o,.024+n,s],l=[o,.681,-s*.953];a.rod(c,l,.0148,Ve,.0148,12),a.rod([o,.0117+n,s+.001*r],[o,.068+n,s-.044*r],.0213,Jt,.0172,11),a.oval([o,.0116+n,s+.006*r],[.021,.0116,.022],Jt,J,10,5),a.rod([o,.68,-s*.953],[o,.715,-s*.96],.0164,tt,.0151,10),a.box([o,.703,-s*.94],[.053,.017,.105],ae,J,.004),a.rod([o-.026,.356,0],[o+.023,.356,0],.0185,ae,.0196,10),a.rod([o-.03,.356,0],[o+.03,.356,0],.0098,Ve,.0098,6),t.push([o,s,.116,.088,.76])}for(let i of[-1,1])a.rod([-.33,.171,.194*i],[.33,.171,.194*i],.0098,ae),a.rod([-.33,.661,-.299*i],[.33,.661,-.299*i],.0136,tt),a.rod([-.326,.495,-.129*i],[0,.702,-.285*i],.0068,ae),a.rod([.326,.495,-.129*i],[0,.702,-.285*i],.0068,ae);return[[.037,.114,.942,.794,.36],[-.057,0,.757,.713,.29],...t]}function ao(a,[e,t,i],r=1){let o=n=>n.map(([c,l])=>[r*c,r*l]),s=C(a,18,31,47);a.turn([e,t,i],o([[.06,.002],[.064,0],[.066,.001],[.066,.008],[.098,.02],[.124,.033],[.126,.036],[.125,.038],[.121,.039],[.107,.037],[.102,.032],[.083,.019],[.056,.012],[0,.012]]),at,s),a.ring([e,t+.0386*r,i],.119*r,.00133*r,_e,s,0,j/2,4),a.q>0&&a.ring([e,t+.0358*r,i],.107*r,88e-5*r,_e,s,0,j/2,4)}function Wo(a,e){let[t,i,r]=pe,o=C(a,24,40,62);a.turn(pe,[[0,.001],[.136,.001],[.142,.007],[.142,.017],[.135,.022],[0,.022]],oo,o),a.turn(pe,[[.071,.021],[.088,.022],[.103,.029],[.121,.052],[.131,.076],[.134,.102],[.132,.112],[.143,.116],[.144,.12],[.142,.124],[.129,.128],[.124,.119],[.119,.063],[.092,.042],[0,.042]],$t,o),a.turn(pe,[[.124,.106],[.134,.106],[.144,.117],[.144,.121],[.14,.126],[.132,.129],[.128,.127],[.124,.119]],eo,o);for(let c of[-1,1]){let l=[];for(let p=0;p<=10;p++){let f=p/10*j;l.push([t+c*(.123+.054*Math.sin(f)),i+.094+.008*Math.sin(f),r+.046*Math.cos(f)])}a.curve(l,.013,$t,12,7),a.curve(l.map(p=>[p[0],p[1]+.008,p[2]]),.006,eo,10,6)}let s=z("#663222",.163,.132,3);a.oval([t,i+.106,r],[.126,.017,.126],s,J,o,6);let n=["#ac623c","#b66838","#803c25","#924228","#d88c4b","#623126"];for(let c=0;c<C(a,22,29,43);c++){let l=Math.sqrt(e())*.111,p=e()*O,f=V(t,r,l,p,i+.118+.031*(1-l/.111)+.011*e()),m=z(n[Math.floor(e()*n.length)],.28,.018,3),h=.013+.011*e();a.oval(f,[h,.016+e()*.012,h*1.17],m,[e()*1.01,e()*j,.141+e()*.51],C(a,5,7,9),C(a,4,5,6)),c%4===1&&a.oval([f[0],f[1]+.018,f[2]],[.013,.006,.019],z("#e7c486",.241,.034,3),[.1,p,.316],7,4)}for(let c=0;c<7;c++){let l=.08+O*c/7,p=V(t,r,.024,l,i+.177),f=V(t,r,.091,l+.12,i+.149);a.curve([p,V(t,r,.051,l-.06,i+.173),f],.00289,z("#76962b",.39,0,3),4,4),a.oval(f,[.011,.003,.022],z(c%3?"#427525":"#8fae34",.246,.04,3),[.158,-l,.42],6,4)}et(a,e,[t,i+.148,r],C(a,11,24,41),.098,.032)}function Io(a,e){let[t,i,r]=Ne,o=C(a,15,23,35);ao(a,Ne,1.084),a.oval([t,i+.028,r],[.109,.01,.109],z("#663612",.204,.074,3),J,o,5);let s=C(a,22,31,38);for(let n=0;n<s;n++){let c=n/s,l=.089*Math.sqrt(c),p=n*2.398,f=V(t,r,l,p,i+.049+.041*(1-Math.sqrt(c)));$e(a,f,.042+e()*.012,[.2+e()*1.31,p*.71,e()*1.3-.56],n),n%2===0&&a.oval([f[0],i+.037+.016*(1-c),f[2]],[.024,.021,.021],z(n%4?"#462912":"#301d14",.278,.06,3),J,6,4)}et(a,e,[t,i+.064,r],C(a,14,25,39),.084,.031);for(let n=0;n<4;n++){let c=n*1.71,l=V(t,r,.069,c,i+.067);a.ring(l,.0085,.0029,Lo,9,0,1.31,4)}}function Oo(a,e){let[t,i,r]=to;ao(a,to,1.149);let o=z("#d49469",.213,.015,3),s=z("#f1dac6",.24,.005,3),n=z("#37521e",.327,0,3),c=C(a,13,19,28);for(let p=0;p<c;p++){let f=O*p/c,m=V(t,r,.084,f,i+.038+.003*e());a.oval(m,[.049,.005,.019],p%3?s:o,[.19,-f,.161],7,4)}for(let p=0;p<14;p++){let f=p*.45;a.oval(V(t,r,.034,f,i+.041+e()*.006),[.032,.008,.015],n,[.13,-f,.24],6,4)}let l=[z("#e89931",.33,.01,3),z("#eff1c4",.342,.012,3),n];for(let p=0;p<C(a,13,23,42);p++){let f=e()*O,m=.021+.041*e(),h=e()*.015,g=i+.053+e()*.013;a.curve([V(t,r,m,f,g),[t+h,g+.026,r-h],V(t,r,m*.816,f+j+.13,g+.001)],.00147,l[p%3],5,4)}}function Vo(a,e,t,i){let r=[e,D,t],o=C(a,15,24,34),s=D;a.turn(r,[[0,.001],[.03,.001],[.035,.002],[.036,.008],[.036,.019],[.035,.022],[.035,.172],[.034,.182],[.03,.193],[.024,.207],[.0176,.224],[.0139,.26],[.0138,.286],[.0156,.287],[.0156,.292],[.014,.296],[.0159,.3],[.0159,.306],[.014,.307],[.0113,.307],[.011,.28],[.01,.241]],Do,o);let n=z("#eee3bd",.485,.02,2);a.turn(r,[[.0356,.053],[.0356,.148]],n,o);for(let c of[.055,.059,.141,.147])a.ring([e,s+c,t],.03577,82e-5,c>.06?we:ye,o,0,j/2,4);a.turn(r,[[.016,.232],[.0143,.256],[.0139,.27]],we,o),a.ring([e,s+.269,t],.01398,.00106,ye,o);for(let c=0;c<2;c++){let l=c*j+.237,p=V(e,t,.0357,l+j*.5,s+.1);a.oval(p,[.0163,.027,.0023],we,[0,-l,0],11,6),a.oval(V(e,t,.03751,l+j*.5,s+.104),[.0108,.016,.0011],ye,[0,-l,0],9,5)}if(a.q>0)for(let c=0;c<C(a,0,19,36);c++){let l=i()*O,p=V(e,t,.0358,l,s+.015+.158*i()),f=74e-5+.00131*i();a.oval(p,[f*.81,f*1.19,f],z("#b6d6cc",.037,.51,4),J,5,3)}}function ot(a,e,t,i=!0){let r=[e,D,t],o=C(a,15,22,33);a.turn(r,[[.013,.001],[.021,.001],[.023,.005],[.024,.017],[.033,.059],[.034,.064],[.033,.067],[.031,.067],[.029,.062],[.022,.02],[0,.016]],at,o),a.ring([e,D+.061,t],.033,.00125,_e,o,0,j/2,4),i&&a.turn(r,[[0,.042],[.0256,.043],[.028,.046],[.028,.05],[0,.0495]],Co,o)}function _o(a,e){for(let[r,o]of[[.458,-.058],[.104,-.451]])Vo(a,r,o,e);ot(a,-.348,.292,!0),ot(a,.349,.149,!0),ot(a,-.071,-.388,!1);let t=[-.413,D,.055],i=C(a,16,23,32);a.turn(t,[[.022,.001],[.039,.001],[.04,.007],[.059,.028],[.067,.056],[.067,.063],[.064,.064],[.062,.06],[.057,.034],[.029,.013],[0,.012]],at,i),a.ring([t[0],D+.058,t[2]],.067,.00119,_e,i,0,j/2,4);for(let[r,o,s]of[[.322,.312,-.793],[-.293,-.388,-.533],[-.451,-.157,1.37]]){a.local([r,D+.0044,o],s);for(let n of[-1,1])a.rod([-.12,0,.005*n],[.12,0,.005*n],.0023,oo,.00383,8),a.rod([.091,0,.005*n],[.095,0,.005*n],.00398,ye,.004,8),a.rod([.096,0,.005*n],[.11,0,.005*n],.0041,we,.00411,8);a.reset()}for(let r=0;r<2;r++){let o=-.255+r*.137,s=.409+r*.106;a.rod([o,D+.001,s],[o,D+.004,s],.0165,r?ye:we,.016,16),a.ring([o,D+.005,s],.0142,.00163,Ve,16,0,j/2,4)}}function No(a,e,t,i){let r=[],o=[],s=[],n=i===0?2:3,c=15;for(let m=0;m<n;m++)for(let h=0;h<=c;h++){for(let g=0;g<2;g++){let d=g===0?-1:1;r.push(pe[0]-.037+m*.038,D+.147,pe[2]+m*.023),o.push(d,h/c,m)}if(h>0){let g=r.length/3-4;s.push(g,g+1,g+2,g+2,g+1,g+3)}}let l=new W;l.setAttribute("position",new G(r,3)),l.setAttribute("gas",new G(o,3)),l.setIndex(s),l.computeBoundingSphere(),l.boundingSphere.radius+=.64;let p=new B({transparent:!0,depthWrite:!1,side:Pe,forceSinglePass:!0,toneMapped:!1,uniforms:{grain:{value:a},t:e,heat:t},vertexShader:`
     attribute vec3 gas;
     uniform float t;varying vec3 coords;
     void main(){
       coords=gas;float v=gas.y,a=gas.z;
       vec3 p=position;
       p.x+=v*(.051+.049*sin(a*4.131+v*4.79+t*1.93))+.005*sin(v*9.+t*3.16);
       p.z+=v*.09*sin(t*.841-v*4.12+a*4.513);
       p.y+=v*(.375+.074*a);
       vec4 p0=modelViewMatrix*vec4(p,1.);
       p0.x+=gas.x*(.059+.098*v);
       gl_Position=projectionMatrix*p0;
     }`,fragmentShader:`
     uniform float t,heat;uniform sampler2D grain;
     varying vec3 coords;
     void main(){
       float v=coords.y,off=coords.z;
       vec2 st=vec2(coords.x*.058+off*.063,v*.24-t*.073);
       vec2 field=texture2D(grain,st).xy;
       float x=coords.x+(field.y-.5)*.71;
       float d=smoothstep(.0,.124,v)*(1.-smoothstep(.145,1.,v))*(1.-smoothstep(0.,.93,abs(x)))*(1.-smoothstep(.65,1.,abs(coords.x)));
       float smoke=(.6*field.x+.4*field.y);
       gl_FragColor=vec4(.857,.879,.821,heat*d*.178*smoothstep(.18,.714,smoke));
     }`}),f=new q(l,p);return f.renderOrder=4,f.name="啫啫煲 · 蒸气",f}function Ea(a,e){let t=a.quality,i=Oe(547671),r=a.sky.material.uniforms.uVeilMap.value,o=new Z;o.position.set(Je.x,0,Je.z),o.name="一桌宵夜 · 叙事陈设";let s=new xe(t),n=jo(s);Wo(s,i),Io(s,i),Oo(s,i),_o(s,i);let c={grain:r,centre:o.position.toArray(),time:e,night:{value:0},pulse:{value:0}},l=Zt(c),p=s.mesh("折台 · 砂煲 · 螺碟 · 鱼生与茶盅",l),f=Qt(n,.0111),m={value:1},h=No(r,e,m,t);o.add(p,f,h);let g=a.stool.clone(!0);g.position.set(-.92,.001,.322),g.rotation.set(0,.384,0),g.name="邻凳 · 共用红凳已核准几何";let d=a.dark.clone(!0);d.position.copy(g.position),d.position.y=.0041,d.rotateZ(.384),o.add(g,d);let b=new le(16764562,4.43,4.7,2);b.position.set(-.27,2.587,.023),o.add(b);let x=new xe(t);$e(x,[0,0,0],.067,[.318,.121,.185],3,!0);let y=x.mesh("壳 · 盘里的异响",l);return y.position.set(Ne[0]+.011,D+.115,Ne[2]-.002),o.add(y),a.scene.add(o),{root:o,focus:y,update({pulse:M=0,night:u=0,inspect:w=!1,angle:T=0,active:F=!1}={}){c.night.value=u,c.pulse.value=M,b.intensity=4.43*(1-u*.74),m.value=1-.56*u,y.rotation.set((w?.981:-.31)+.62*M+Math.sin(e.value*2.17)*.056,w?T:.08,w?.727:-.375);let E=w?1.583:1;y.scale.setScalar(E),y.position.y=D+(w?.238:.101)+M*.024+(F?.012*(1+Math.sin(e.value*3.25)):0)},dispose(){o.removeFromParent(),l.dispose(),p.geometry.dispose(),y.geometry.dispose();for(let M of[f,h])M.geometry.dispose(),M.material.dispose();b.dispose?.()}}}function Da(a,e){let t=new Z,i=Oe(442917),r=[],o=[],s=[],n=(h,g,d,b,x,y,M=1,u=0)=>{r.push(h,g,d),o.push(b,y,M,u);let w=new Fe(x);s.push(w.r,w.g,w.b)};for(let h of[-1,1]){let g=["#ffc78a","#ffeead","#89dbd8","#ff6238","#eec37d","#bedbe7"];for(let d=0;d<48;d++){let b=h*(11.33+16*i()),x=.2+i()*14.76,y=.37+i()*3.54,M=g[Math.floor(i()*g.length)],u=.042+i()*.088;n(b,y,x,.25+i()*.52,M,u*(y>=2?.74:1)),y<2.24&&n(b,-y-.21,x,1.38+i()*1.42,M,u*.29,.093,1)}for(let d=0;d<5;d++){let b=h*(10.52+3.8*d),x=5.31+.34*i();n(b,3.25,x,.96,"#ffda96",.116),n(b,3.25,x,3.62,"#ff9b60",.025),n(b,-3.6,x,4,"#ff9846",.021,.134,1)}}for(let h=0;h<34;h++){let g=-15+i()*30,d=11.8+i()*7.5,b=.92+2.54*i();n(g,b,d,.36+i()*.61,h%2?"#ffe1b3":"#a4ded9",.069)}for(let h=0;h<7;h++){let g=8.45+h*2.73,d=7.53,b=h%2?"#fd5831":"#ffedb5";for(let x of[-.61,.61])n(-g,.74,d+x,.409,b,.358),n(-g,.738,d+x,1.32,b,.081),n(-g,-.925,d+x,1.433,b,.134,.14,1)}let c=new W;for(let[h,g,d]of[["position",r,3],["aLight",o,4],["aColor",s,3]])c.setAttribute(h,new G(g,d));let l={pixel:{value:760},t:e,power:{value:1}},p=new B({uniforms:l,transparent:!0,depthWrite:!1,blending:ne,vertexShader:`attribute vec3 aColor;attribute vec4 aLight;uniform float pixel; varying vec3 tint;varying vec2 uvScale;
 void main(){
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;gl_PointSize=clamp(pixel*projectionMatrix[1][1]*aLight.x*.5/max(-v.z,.01),1.,142.);
   uvScale=aLight.zw;tint=aColor*aLight.y*smoothstep(.08,3.25,-v.z);
 }`,fragmentShader:`uniform float t,power;varying vec2 uvScale;varying vec3 tint;
 void main(){
  vec2 p=gl_PointCoord-.5;
  if(uvScale.y>.5){p.x+=.015*sin(17.*t+76.*p.y)+.011*cos(173.*p.y);}
  p.x/=uvScale.x;
  float d=length(p),f=exp(-18.*d*d)+.73*(1.-smoothstep(.126,.241,d));
  if(uvScale.y>.5)f*=.52+.28*sin(201.*p.y+t*1.95)+.2*sin(79.*p.y-t*2.);
  gl_FragColor=vec4(tint*f*power,1.);
 }`}),f=new Be(c,p);f.frustumCulled=!1,f.renderOrder=2,t.add(f);let m=new q(new oe(69,41),new B({depthWrite:!1,transparent:!0,depthTest:!0,uniforms:l,vertexShader:"varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:`uniform float t,power;varying vec3 p;
   float grain(vec2 q){vec3 v=fract(q.xyx*vec3(.113,.197,.137)); v+=dot(v,v.yzx+19.1);return fract((v.x+v.y)*v.z);}
   void main(){
    float w=max(max(smoothstep(8.,9.95,-p.x),smoothstep(10.6,12.29,p.x)),smoothstep(6.09,7.73,p.z));
    if(w<.0001)discard;
    float n=grain(floor(p.xz*vec2(27.,88.))),n2=grain(floor(p.xz*vec2(16.,16.)));
    float strip=1.-smoothstep(.001,.024,abs(mod(p.z+.085,.69)-.344));
    float g=smoothstep(.2,1.,cos(p.x*.65+p.z*.23+.32*n));
    vec3 c=mix(vec3(.027,.079,.085),vec3(.142,.108,.076),g)*(.61+.3*n2+.39*n-.43*strip);
    gl_FragColor=vec4(c*(.55+.45*power),w*.76*(1.-smoothstep(10.,22.,length(p-cameraPosition))));
   }`}));return m.rotation.x=-Math.PI/2,m.position.set(0,-.056,4),m.renderOrder=1,t.add(m),a.scene.add(t),{root:t,step:h=>{l.pixel.value=a.r.domElement.height,l.power.value=.27+.73*h},dispose(){t.removeFromParent();for(let h of[m,f])h.geometry.dispose(),h.material.dispose()}}}export{Lt as a,xa as b,Xt as c,Ie as d,j as e,O as f,z as g,Oe as h,xe as i,Zt as j,Qt as k,$e as l,Ea as m,Da as n};
