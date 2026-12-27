import{e as He}from"./MH2WPH4T.js";import{$ as Ve,Ca as Z,Da as he,Ea as S,F as De,Fa as de,G as ee,Ga as ue,I as te,K as B,L as I,M as A,Ma as Ke,Na as ze,Oa as oe,P as q,Q as je,R as H,T as Oe,U as Ie,V as Me,W as _e,X as Ue,b as Ge,ba as ce,d as X,g as qe,i as Re,ka as _,l as Ee,la as Ne,m as Fe,ma as U,q as We,qa as pe,r as Le,ta as Ye,u as Ce,ua as fe,w as K,x as Be,ya as Xe}from"./KJLUEJBP.js";var It=2*Math.PI,L=(i,a,e)=>Math.min(e,Math.max(a,i));var Ze=(i,a,e,r)=>a+(i-a)*Math.exp(-e*r);var _t=S.spawn[1],D=S.stool;var Ut=[["redSeat",D[0],D[2],D[0],D[2],.243]];var Vt={blue:{id:"blue",name:"蓝色水牌",xyz:S.left,center:S.leftStand,range:1.48},green:{id:"green",name:"绿色灯带",xyz:S.right,center:S.rightStand,range:1.84},red:{id:"red",name:"红胶凳",xyz:[D[0],.36,D[2]],center:[D[0],D[2]],range:1.55},watch:{id:"watch",name:"街沿",xyz:[.12,.057,4.91],center:[.12,4.91],range:2.24},door:{id:"door",name:"门前红毯",xyz:[S.entrance[0],.048,S.entrance[2]],center:[S.entrance[0],S.entrance[2]],range:.9}},Nt={left:{name:"蓝招牌",xyz:[-3.5,2.42,.317],feedback:"蓝招牌一直亮。两滴声来自底下的水牌。"},pendant:{name:"吊灯",xyz:S.lamp,feedback:"滴声落下之后，门心的吊灯才暗。"},right:{name:"绿灯带",xyz:S.right,feedback:"整条绿灯都没动。回想站在右边时，哪儿的白光暗了？"}};var yt=new Set(["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]),Je=()=>({forward:0,strafe:0,fast:!1,yawSpeed:0,pitchSpeed:0}),Qe=class{constructor(a,e,r){this.area=a,this.stick=e,this.cb=r,this.keys=new Set,this.fingers=new Map,this.reset(),this._attach()}reset(){this.keys.clear(),this.fingers.clear(),this.walkId=null,this.lookId=null,this.move=Je(),this.aimX=0,this.aimY=0,this.stick.classList.remove("held"),this.stick.style.left=this.stick.style.top="",this.stick.style.setProperty("--x","0px"),this.stick.style.setProperty("--y","0px")}read(){let a=e=>+this.keys.has(e);return{forward:this.move.forward+a("KeyW")-a("KeyS"),strafe:this.move.strafe+a("KeyD")-a("KeyA"),fast:!!(a("ShiftLeft")+a("ShiftRight")),yawSpeed:1.85*(a("ArrowLeft")-a("ArrowRight")),pitchSpeed:1.4*(a("ArrowUp")-a("ArrowDown"))}}_attach(){let a=this.area,e=this.stick;a.addEventListener("pointerdown",t=>{if(!this.cb.live()||t.button!==0||this.fingers.size>1||t.target.closest("button"))return;let n=t.pointerType!=="mouse"&&t.clientX<innerWidth*.435&&t.clientY>innerHeight*.33,s=this.walkId!==null,c=this.lookId!==null;if(n&&s||!n&&c)return;let p={x:t.clientX,y:t.clientY,startX:t.clientX,startY:t.clientY,drag:!1,motion:n,t:t.timeStamp};this.fingers.set(t.pointerId,p),a.setPointerCapture(t.pointerId),n?(this.walkId=t.pointerId,e.style.left=t.clientX+"px",e.style.top=t.clientY+"px",e.classList.add("held")):this.lookId=t.pointerId,this.cb.press?.(n)}),a.addEventListener("pointermove",t=>{let o=this.fingers.get(t.pointerId);if(!o||!this.cb.live())return;let n=t.clientX-o.startX,s=t.clientY-o.startY;if(!(!o.drag&&Math.hypot(n,s)<(t.pointerType==="mouse"?3:6))){if(o.drag=!0,o.motion){let c=Math.hypot(n,s),p=L(Math.min(innerHeight,innerWidth)*.114,33,53),f=L((c/p-.08)/.88,0,1);this.move.strafe=n/(c||1)*f,this.move.forward=-s/(c||1)*f,e.style.setProperty("--x",p*this.move.strafe+"px"),e.style.setProperty("--y",-p*this.move.forward+"px")}else{let c=(t.pointerType==="mouse"?2.94:3.74)/L(innerWidth,400,1120);this.cb.turn(-(t.clientX-o.x)*c,-(t.clientY-o.y)*c*.88)}o.x=t.clientX,o.y=t.clientY}});let r=t=>{let o=this.fingers.get(t.pointerId);o&&(this.fingers.delete(t.pointerId),o.motion?(this.walkId=null,this.move=Je(),e.classList.remove("held"),e.style.setProperty("--x","0px"),e.style.setProperty("--y","0px"),e.style.left=e.style.top=""):this.lookId=null,!o.drag&&t.type==="pointerup"&&this.cb.live()&&t.timeStamp-o.t<480&&this.cb.tap(t.clientX,t.clientY))};for(let t of["pointercancel","pointerup","lostpointercapture"])a.addEventListener(t,r);a.addEventListener("contextmenu",t=>t.preventDefault()),addEventListener("keydown",t=>{!this.cb.live()||!yt.has(t.code)||t.altKey||t.ctrlKey||t.metaKey||(t.preventDefault(),this.keys.add(t.code))}),addEventListener("keyup",t=>this.keys.delete(t.code));for(let t of["blur","resize","pagehide"])addEventListener(t,()=>this.reset());document.addEventListener("visibilitychange",()=>this.reset())}};var $e=`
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
}`,et=`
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
}`;function tt(i,a,e){let r=[],t=[],o=[],n=[],s=[],c=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],p=[2,1,0,3,2,0,4,5,6,4,6,7,0,1,5,0,5,4,7,6,2,7,2,3,3,0,4,3,4,7,1,2,6,1,6,5];for(let[d,b,m,w,g,z,G]of a){let h=r.length/3,u=d===208?[1,.041,.026]:d===221?[1,.86,.28]:d===284?[.86,.51,.24]:d===32||d===197?[1,.84,.54]:[.75,.91,1];for(let[k,E,C]of c)r.push(b+(g+z*2.28)*k,m+z*2.28*E,w+z*2.28*C),t.push(b,m,w,g),o.push(z,G,+(d===180)),n.push(...u);for(let k of p)s.push(h+k)}let f=new i.BufferGeometry;for(let[d,b,m]of[["position",r,3],["source",t,4],["fall",o,3],["tint",n,3]])f.setAttribute(d,new i.Float32BufferAttribute(b,m));f.setIndex(s);let v=new i.ShaderMaterial({name:"S1 • radiance",uniforms:e,transparent:!0,depthTest:!0,depthWrite:!1,side:i.FrontSide,blending:i.AdditiveBlending,toneMapped:!1,vertexShader:`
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
    }`}),x=new i.Mesh(f,v);return x.name="litAir",x.renderOrder=8,x.userData.kind="haze",x}var J=i=>Math.min(1,Math.max(0,i)),wt={ground:"GROUND",boards:"PRINT",glass:"GLAZE",car0:"PAINT",car1:"PAINT",bike:"PAINT",leaf:"FOLIAGE",fascia:"SIGN"};async function ot({THREE:i,scene:a,renderer:e,loadGLB:r,loadTexture:t,quality:o=1,base:n="门前/实时化/交接/"}){if(!Number.isInteger(o)||o<0||o>2)throw new RangeError("quality is 0, 1 or 2");n.endsWith("/")||(n+="/");let{scene:s}=await r(n+"front"+o+".glb"),c=s.userData,p={...c,anchors:S,bounds:he,colliders:de};if(c.quality!==o||!c.views)throw new Error("S1 批次或档位不匹配");let f={},v=new Set,x=new Map,d=new Set,b=[],m=[],w=!1,g=null,z=null;s.traverse(l=>{l.isMesh&&(v.add(l.geometry),d.add(l.material))});let h=(await Promise.allSettled(Object.entries(c.textures).map(async([l,T])=>{let y=await t(n+T);f[l]=y,y.flipY=!1,y.colorSpace=l==="art"||l==="vehicle"?i.SRGBColorSpace:i.NoColorSpace,y.anisotropy=l==="art"?Math.min(o?8:2,e.capabilities.getMaxAnisotropy()):1,l==="noise"&&(y.wrapS=y.wrapT=i.RepeatWrapping),l==="bake"&&(y.minFilter=i.LinearFilter,y.generateMipmaps=!1),y.needsUpdate=!0}))).find(l=>l.status==="rejected");if(h)throw Ae(),h.reason;let u=l=>({value:l}),k=new i.Vector3,E=new i.Matrix4,C=new i.Matrix4,Q=new i.Matrix4,V=new i.Frustum,F=[],ft=new Set(["fixtures","car0","car1","bike"]),R={uWorldToFront:u(E),uEye:u(k),uMirrorVP:u(C),uGrain:u(f.noise),uIrr:u(f.bake),uSpill:u(f.spill),uArt:u(f.art),uPaint:u(f.vehicle),uTime:u(0),uDark:u(0),uWet:u(.12),uLamp:u(1),uGray:u(0),uExposure:u(1.074),uMirror:u(null),uMirrorWeight:u(0),uGlassVP:u(Q),uGlassTex:u(null),uGlazeWeight:u(0)},ae=o>0,ht=new i.PerspectiveCamera,Se=new i.Matrix4().makeScale(1,-1,1),ie=new i.Matrix4,dt=new i.Matrix4,Te=new i.Matrix4,ke=new i.Matrix4,Pe=new i.Matrix4().makeScale(1,1,-1),ut=new i.Matrix4().makeScale(-1,1,1);Pe.setPosition(0,0,.08);let re=-1,ge=0,ye=0;s.traverse(l=>{if(!l.isMesh)return;let T=l.userData.kind,y=wt[T]||"REGULAR";if(!x.has(y)){let j=y==="GLAZE",M={[y]:1};y==="GROUND"&&ae&&(M.MIRROR=1),y==="GLAZE"&&ae&&(M.PANES=1);let O=new i.ShaderMaterial({name:"S1 • "+y,vertexShader:$e,fragmentShader:et,defines:M,uniforms:R,side:i.DoubleSide,transparent:j,depthTest:!0,depthWrite:!j,forceSinglePass:!0,toneMapped:!1});x.set(y,O)}l.material=x.get(y),T==="glass"&&(l.renderOrder=5),(T==="car0"||T==="car1")&&(b.push(l),l.visible=!1),["glass","ground","leaf","wood"].includes(T)&&m.push(l)});for(let l of d)l.dispose();if(d.clear(),c.emission?.length){let l=tt(i,c.emission,R);v.add(l.geometry),x.set("AIR",l.material),m.push(l),s.add(l)}a.add(s),s.updateWorldMatrix(!0,!0),s.traverse(l=>{if(!l.isMesh)return;l.geometry.boundingBox||l.geometry.computeBoundingBox();let T=l.geometry.boundingBox.clone().applyMatrix4(l.matrix).expandByScalar(.036);F.push({o:l,box:T,source:ft.has(l.userData.kind),car:b.includes(l)})});function mt(l,T){let y=c.views[T];if(!y)throw new RangeError("Unknown S1 camera: "+T);return s.updateWorldMatrix(!0,!1),ie.set(...y.matrix.flat()).premultiply(s.matrixWorld),l.parent&&ie.premultiply(dt.copy(l.parent.matrixWorld).invert()),ie.decompose(l.position,l.quaternion,l.scale),l.scale.setScalar(1),l.near=.045,l.far=160,l.aspect=y.aspect,l.fov=2*Math.atan(1/y.projection[1][1])*180/Math.PI,l.projectionMatrix.set(...y.projection.flat()),l.projectionMatrixInverse.copy(l.projectionMatrix).invert(),l.updateMatrixWorld(!0),y}function vt(l,T,y,j){let M=ht;!g&&y&&(g=new i.WebGLRenderTarget(o===1?368:608,o===1?224:368,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),g.texture.name="S1 / pavement",R.uMirror.value=g.texture),M.matrixAutoUpdate=!1,M.matrix.copy(s.matrixWorld).multiply(Se).multiply(E).multiply(l.matrixWorld).multiply(Se),M.updateMatrixWorld(!0),M.near=l.near,M.far=l.far,M.projectionMatrix.copy(l.projectionMatrix),M.projectionMatrix.elements[9]*=-1,M.projectionMatrixInverse.copy(M.projectionMatrix).invert(),C.copy(M.projectionMatrix).multiply(M.matrixWorldInverse).multiply(s.matrixWorld);let O=e.getRenderTarget(),$=e.getActiveCubeFace(),we=e.getActiveMipmapLevel(),se=e.xr.enabled,be=e.autoClear,ne=e.getClearColor(new i.Color),le=e.getClearAlpha(),N=e.shadowMap.autoUpdate,Y=m.map(W=>W.visible),P=k.y;try{if(m.forEach(W=>W.visible=!1),e.xr.enabled=!1,e.autoClear=!0,e.shadowMap.autoUpdate=!1,y&&(e.setRenderTarget(g),e.setClearColor(593684,1)),k.y*=-1,y&&(e.render(s,M),ye++),k.y=P,j){z||(z=new i.WebGLRenderTarget(o===1?320:512,o===1?176:288,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),z.texture.name="S1 / vertical glazing",R.uGlassTex.value=z.texture),M.matrix.copy(s.matrixWorld).multiply(Pe).multiply(E).multiply(l.matrixWorld).multiply(ut),M.updateMatrixWorld(!0),M.projectionMatrix.copy(l.projectionMatrix),M.projectionMatrix.elements[8]*=-1,M.projectionMatrixInverse.copy(M.projectionMatrix).invert(),Q.copy(M.projectionMatrix).multiply(M.matrixWorldInverse).multiply(s.matrixWorld);for(let W of F)W.o.visible=W.source&&(!W.car||b[0].visible);k.z=.08-k.z,e.setRenderTarget(z),e.setClearColor(0,0),e.render(s,M),ye++}}finally{k.setFromMatrixPosition(l.matrixWorld).applyMatrix4(E),m.forEach((W,gt)=>W.visible=Y[gt]),e.setRenderTarget(O,$,we),e.setClearColor(ne,le),e.xr.enabled=se,e.autoClear=be,e.shadowMap.autoUpdate=N}Te.copy(l.matrixWorld),ke.copy(l.projectionMatrix),re=T,ge=0}function xt(l,T,{wet:y=.16,dark:j=0,lamp:M=1,traffic:O=!1,gray:$=!1,exposure:we=1.074,reflect:se=!0}={}){if(w)throw new Error("S1 已卸载");s.updateWorldMatrix(!0,!1),T.updateWorldMatrix(!0,!1),E.copy(s.matrixWorld).invert(),k.setFromMatrixPosition(T.matrixWorld).applyMatrix4(E),R.uTime.value=(R.uTime.value+Math.max(0,l))%2e3,R.uWet.value=J(y),R.uLamp.value=J(M),R.uDark.value=J(j),R.uGray.value=$?1:0,R.uExposure.value=Math.max(.01,we);let be=ie.copy(T.projectionMatrix).multiply(T.matrixWorldInverse).multiply(s.matrixWorld);V.setFromProjectionMatrix(be);let ne=!1,le=!1;for(let P of F)P.inView=(!P.car||!!O)&&V.intersectsBox(P.box),P.o.visible=!P.car||!!O,P.o.userData.kind==="glass"&&(ne=P.inView),P.o.userData.kind==="ground"&&P.inView&&(le=!0);ge+=Math.max(0,l);let N=ae&&se&&(y>.27||k.z>5.61)&&!$&&k.y>0&&k.z>.44&&le,Y=ae&&se&&ne&&k.z>.36&&k.z<9.95&&!$;if(R.uGlazeWeight.value=Y?1:0,R.uMirrorWeight.value=N?Math.max(k.z>5.61?.23:0,J((y-.27)/.24)):0,N||Y){let P=+!!N*4e3+ +!!Y*2e3+ +!!O*1e3+Math.round(J(j)*20)*32+Math.round(J(M)*20),W=!Te.equals(T.matrixWorld)||!ke.equals(T.projectionMatrix);(re<0||P!==re||W&&(ge>=(o===1?.08:.046)||l===0))&&vt(T,P,N,Y)}else re=-1;for(let P of F)P.o.visible=P.inView}function Ae(){if(!w){w=!0,s.removeFromParent();for(let l of v)l.dispose();for(let l of d)l.dispose();for(let l of x.values())l.dispose();for(let l of Object.values(f))l.dispose();g?.dispose(),z?.dispose()}}return{root:s,meta:p,move:ue,setView:mt,update:xt,dispose:Ae,get reflectionCount(){return ye}}}function bt(){let a=new Uint8Array(65536),e=57433,r=()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296),t=s=>{let c=Float32Array.from({length:s*s},r),p=v=>v*v*(3-2*v),f=(v,x,d)=>v+(x-v)*d;return(v,x)=>{let d=s*v,b=s*x,m=Math.floor(d),w=Math.floor(b),g=(m+1)%s,z=(w+1)%s,G=p(d-m),h=p(b-w);return f(f(c[w*s+m],c[w*s+g],G),f(c[z*s+m],c[z*s+g],G),h)}},o=[5,9,23,47,8,19,39].map(t);for(let s=0;s<128;s++)for(let c=0;c<128;c++){let p=(s*128+c)*4,f=v=>o[v](c/128,s/128);a[p]=255*(.476*f(0)+.294*f(1)+.154*f(2)+.076*f(3)),a[p+1]=255*(.573*f(4)+.279*f(5)+.148*f(6)),a[p+2]=255*r(),a[p+3]=255}let n=new _e(a,128,128,We);return n.minFilter=Fe,n.magFilter=Ee,n.generateMipmaps=!0,n.wrapS=n.wrapT=Re,n.needsUpdate=!0,n}var at=`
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
 }`,Mt=`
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
`;function it(){let i=new U(48,24,12),a=new q({side:Ge,depthWrite:!1,toneMapped:!1,uniforms:{uStreet:{value:1},uVeilMap:{value:null},uRainTick:{value:0},uClouds:{value:bt()},uTraffic:{value:new K(22,7.83,0)}},vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:at+"varying vec3 ray;void main(){gl_FragColor=vec4(roadNight(ray,cameraPosition),1.);}"});a.addEventListener("dispose",()=>a.uniforms.uClouds.value.dispose());let e=new A(i,a);return e.renderOrder=-300,e.name="街外 · 雨雾",e}function rt(i,a){let e=a.material.uniforms,r=new Set;if(i.root.traverse(t=>{if(!t.isMesh)return;let o=t.material;if(!o?.isShaderMaterial||r.has(o)||!o.uniforms?.uGrain||!o.fragmentShader.includes("vec3 mappedOut="))return;r.add(o),e.uVeilMap.value=o.uniforms.uGrain.value,Object.assign(o.uniforms,e);let n=o.defines.GROUND?o.fragmentShader.replace("mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);","if(uStreet<.5)mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);").replace("vec3 mappedOut=tonemap(response);",Mt+`
 vec3 mappedOut=tonemap(response);`):o.fragmentShader;o.fragmentShader=at+n.replace("#include <colorspace_fragment>",`
      #include <colorspace_fragment>
      if(uStreet>.5){
         float w=beyondBlock(p);
         if(w>.00001){
           vec3 c=roadNight(p-uEye,uEye);
           gl_FragColor.rgb=mix(gl_FragColor.rgb,c,w);
         }
      }
    `),o.needsUpdate=!0}),!e.uVeilMap.value||r.size<5)throw Error("缺少街面参数，夜雾未能接入。");return function(o,n=!1,s=!1){e.uStreet.value=n?0:1,!n&&!s&&(e.uRainTick.value+=Math.min(.067,o))}}var st=7.69,me=1.376,zt=.322,St=.178,nt=(i,a,e)=>{let r=Math.max(0,Math.min(1,(i-a)/(e-a)));return r*r*(3-2*r)};function Tt(i){let a=i.geometry,{position:e,normal:r}=a.attributes,t=e.count,o=a.clone(),n=new K,s=new Be().setFromMatrix4(i.matrixWorld),c=Math.atan2(.074,2.751),p=Math.cos(c),f=Math.sin(c),v=new Float32Array(t*3),x=new Float32Array(t*3),d=new Float32Array(t),b=new Float32Array(t),m=Int32Array.from({length:t},(h,u)=>u),w=h=>{for(;h!==m[h];)m[h]=m[m[h]],h=m[h];return h},g=a.index.array;for(let h=0;h<g.length;h+=3){let u=w(g[h]);m[w(g[h+1])]=u,m[w(g[h+2])]=u}let z=new Map;for(let h=0;h<t;h++){n.fromBufferAttribute(e,h).applyMatrix4(i.matrixWorld);let u=n.x+.3005,k=n.z-7.361,E=v[h*3]=p*u+f*k,C=v[h*3+2]=p*k-f*u;v[h*3+1]=n.y;let Q=Math.sign(E)||1,V=w(h);z.has(V)||z.set(V,{front:Q,side:Math.sign(C),turn:!0,n:0,high:0,wide:0});let F=z.get(V);F.n++,F.high=Math.max(F.high,n.y),F.wide=Math.max(F.wide,Math.abs(C)),F.turn&&=Math.abs(C)>.697&&Math.abs(C)<1.037&&Math.hypot(E-Q*me,n.y-St)<.329,n.fromBufferAttribute(r,h).applyMatrix3(s).normalize(),x[h*3]=p*n.x+f*n.z,x[h*3+1]=n.y,x[h*3+2]=p*n.z-f*n.x}let G=[0,0,0,0];for(let h=0;h<t;h++){let u=z.get(w(h));u.high>1.214&&u.wide>.61&&(u.n===39||u.n===56)&&(b[h]=u.n===39?1:2),u.turn&&(d[h]=u.front*me,G[(u.front>0?2:0)+(u.side>0?1:0)]++)}if(Math.min(...G)<260||Math.max(...G)>930)throw Error("车轮索引变化，请复查车轴。");for(let h=0;h<g.length;h+=3)if(d[g[h]]!==d[g[h+1]]||d[g[h+2]]!==d[g[h]])throw Error("车轮与轮眉未分开。");return o.setAttribute("position",new te(v,3)),o.setAttribute("normal",new te(x,3)),o.setAttribute("hub",new te(d,1)),o.setAttribute("pane",new te(b,1)),o.computeBoundingSphere(),o.computeBoundingBox(),o.userData={rotating:G,total:t,parts:z.size,window:b.filter(h=>h>0).length},o}var kt=`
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
`,Pt=`
  autoPane=pane;
  vec3 carP=position,carN=normal;
  if(abs(hub)>1.){
     vec2 centre=vec2(hub,.178);
     mat2 R=mat2(uRolling.x,uRolling.y,-uRolling.y,uRolling.x);
     carP.xy=centre+R*(position.xy-centre);
     carN.xy=R*normal.xy;
  }
`;function At(i){if(!i.uniforms.uTraffic||!i.vertexShader.includes("*normal)")||!i.fragmentShader.includes("light*=.232;"))throw Error("街面材质更新，请重查车辆高光。");let a=i.vertexShader.replaceAll("vec4(position,","vec4(carP,").replace("*normal)","*carN)").replace("void main() {","void main() {"+Pt);return new q({name:"雨夜 · 流动车漆",side:i.side,toneMapped:!1,defines:{PAINT:1},uniforms:{...i.uniforms,uRolling:{value:new Ce(1,0)}},vertexShader:`attribute float hub,pane;varying float autoPane;uniform vec2 uRolling;
`+a,fragmentShader:`varying float autoPane;
`+i.fragmentShader.replace("spec*=.68;",kt)})}function Gt(i){let a=new I,e=[],r=[],t=[];for(let s of[-1,1])for(let c of[-.6,.6]){let p=e.length/3,f=s<0;for(let[v,x]of[[-1,-1],[1,-1],[1,1],[-1,1]])e.push(f?-2.316:2.269,f?.401:.55,c),r.push(v,x);t.push(p,p+1,p+2,p,p+2,p+3)}a.setAttribute("position",new B(e,3)),a.setAttribute("uv",new B(r,2)),a.setIndex(t),a.computeBoundingSphere(),a.boundingSphere.radius+=.77;let o=new q({uniforms:{uTraffic:i.uniforms.uTraffic},transparent:!0,blending:X,depthWrite:!1,toneMapped:!1,vertexShader:`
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
     }`}),n=new A(a,o);return n.renderOrder=4,n.name="雨丝 · 灯前散射",n}function qt(i){let a=[],e=s=>.5+.5*Math.sin(s*1521.7592);for(let s of[-me,me])for(let c of[-1,1])for(let p=0;p<47;p++){let f=p+s+c*19;a.push(s,e(.133+f),.877*c,e(2.937*f),e(4.23+f*1.38),e(3.17+f*1.367))}let r=new q({uniforms:{uTraffic:i.uniforms.uTraffic,uRainTick:i.uniforms.uRainTick},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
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
   }`}),t=new I,o=new Ie(new Float32Array(a),6);t.setAttribute("position",new Me(o,3,0)),t.setAttribute("seed",new Me(o,3,3)),t.computeBoundingSphere(),t.boundingSphere.radius+=1.63;let n=new ce(t,r);return n.renderOrder=3,n.name="车轮 · 路沿积水",n}var ve=class{constructor(a,e){let r=null;if(a.root.traverse(n=>{n.isMesh&&n.userData.kind==="car1"&&(r=n)}),!r)throw Error("无牌车母件缺失。");let t=Tt(r),o=At(r.material);this.body=new A(t,o),this.body.visible=!1,this.body.name="隔街 · 过路车",this.body.add(Gt(o)),a.meta.quality>0&&this.body.add(qt(o)),this.live=o.uniforms.uTraffic.value,this.wheel=o.uniforms.uRolling.value,this.travel=0,this.round=0,this.muted=!1,e.add(this.body)}run(a,e){if(e){this.body.visible=!1,this.live.z=0,this.muted=!0;return}this.muted=!1,this.travel+=a,this.travel>=11.83&&(this.travel-=11.83,this.round++);let t=this.travel*4.43,o=17.15-t,n=nt(o,-14,-9.22)*(1-nt(o,12.13,17.15));this.live.set(o,st,n),this.body.position.set(o,0,st),this.body.visible=o>=-14.23&&o<=17.15;let s=t/zt;this.wheel.set(Math.cos(s),Math.sin(s))}stats(){return{phase:this.travel,pass:this.round,active:this.body.visible,position:this.body.position.toArray(),strength:this.live.z,rotation:this.wheel.toArray(),wheels:this.body.geometry.userData.rotating,window:this.body.geometry.userData.window,muted:this.muted}}dispose(){this.body.removeFromParent(),this.body.traverse(a=>{a.material?.dispose(),a.geometry?.dispose()})}};function lt(i){return()=>(i=Math.imul(1664525,i)+1013904223>>>0,i/4294967296)}function Rt(i,a){let e=[],r=[],t=lt(46831);for(let s=0;s<i;s++){let c=-10+22*t(),p=1.36+t()*8.7,f=t(),v=t();for(let x of[0,1])e.push(c,0,p),r.push(f,v,x)}let o=new I;o.setAttribute("position",new B(e,3)),o.setAttribute("phase",new B(r,3));let n=new Ve(o,new q({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:a,vertexShader:`attribute vec3 phase; uniform float seconds,weather,lamp; varying vec4 light;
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
}`,fragmentShader:"varying vec4 light;void main(){gl_FragColor=light;}"}));return n.name="雨丝 · 屋檐以外",n.frustumCulled=!1,n.renderOrder=8,n}function Et(i,a){let e=new _(1,1),r=new Xe().copy(e),t=lt(181),o=[];for(let s=0;s<i;s++){let c=-6+14*t(),p=1.5+t()*3.96;Math.abs(c+.96)<.22&&Math.abs(p-2.33)<.22&&(p+=.75),o.push(c,p,t(),t())}r.instanceCount=i,r.setAttribute("phase",new Ue(new Float32Array(o),4)),e.dispose();let n=new A(r,new q({uniforms:a,toneMapped:!1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec4 phase;uniform float seconds,weather;varying vec2 v;varying float energy;
void main(){
 float age=fract(phase.z+seconds*(.44+.35*phase.w));
 float r=(.018+.285*sqrt(age))*(.7+.48*phase.w);
 vec3 pos=vec3(phase.x,.0035,phase.y)+vec3(position.x,0.,-position.y)*r;
 v=position.xy;energy=weather*(1.-smoothstep(.03,.44,age));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`,fragmentShader:`varying vec2 v;varying float energy;
void main(){float d=length(v);float width=max(.025,.82*fwidth(d));
 float ring=1.-smoothstep(.006,.006+width,abs(d-.4));
 gl_FragColor=vec4(.85,.87,.74,energy*ring*.428*min(1.,.067/width));}`}));return n.name="雨点 · 地砖水圈",n.frustumCulled=!1,n.renderOrder=3,n}function Ft(i){let a=new A(new _(1,1),new q({uniforms:i,transparent:!0,depthWrite:!1,toneMapped:!1,blending:X,vertexShader:`varying vec2 v;void main(){
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);v=position.xy;
 p.xy+=position.xy*vec2(1.63,1.42);p.z+=.137;gl_Position=projectionMatrix*p;}`,fragmentShader:"uniform float lamp;varying vec2 v;void main(){float r=length(v); float q=(.018*exp(-5.*r)+.081*exp(-16.*r)+.125*exp(-68.*r))*(1.-smoothstep(.28,.5,r)); gl_FragColor=vec4(1.,.88,.66,q*lamp);}"}));return a.name="门盏 · 小范围湿气散射",a.position.fromArray(S.lamp),a.position.y-=.034,a.renderOrder=7,a}function Wt(){let i=new H;i.name="水牌边缘 · 滴落";for(let a=0;a<2;a++){let e=new H;e.position.set(-2.057+(a?.148:-.116),1.944,1.265);let r=new A(new U(.0115,18,14),new pe({color:10407628,roughness:.084,metalness:.12,opacity:.79,transparent:!0,clearcoat:1,clearcoatRoughness:.03,specularIntensity:.9,emissive:3168355,depthWrite:!1}));r.renderOrder=10;let t=new A(new U(.0032,10,7),new ee({color:16775134,toneMapped:!1}));t.position.set(-.004,.003,.01),r.add(t);let o=new A(new _(.004,1),new ee({color:12840447,transparent:!0,opacity:.24,toneMapped:!1,depthWrite:!1}));o.renderOrder=9,e.add(r,o),i.add(e)}return i}var xe=class{constructor(a,e){let r=this.u={seconds:{value:0},weather:{value:.83},lamp:{value:1}};this.root=new H,a.add(this.root),this.rain=Rt([510,1170,1730][e],r),this.rings=Et([43,107,168][e],r),this.beads=Wt(),this.root.add(this.rain,this.rings,Ft(r),this.beads)}step(a,e,r,t=-1){let o=this.u;o.seconds.value=(o.seconds.value+a)%1200,o.weather.value=Ze(o.weather.value,L(e,0,1),4.11,a),o.lamp.value=r,this.rain.visible=this.rings.visible=o.weather.value>.014,this.beads.visible=t>0,t>0&&this.beads.children.forEach((n,s)=>{let c=t-(s?1.15:.6);n.visible=c>-.26&&c<1.43;let[p,f]=n.children,v=L((c+.26)/.26,0,1),x=Math.max(c,0),d=-.011*v-.094*x-.592*x*x;p.position.y=d,p.scale.set(.88*v,(1.14+.24*x)*v,.81*v),f.position.y=d/2,f.position.z=-.004,f.scale.y=Math.abs(d),f.material.opacity=.24*(1-L((x-.66)*1.7,0,1))})}dispose(){this.root.removeFromParent(),oe(this.root)}};function ct(){let i=new A(new _(1.93,1.93),new q({transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:"varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 p;void main(){
 vec2 feet=abs(abs(p)-vec2(.166,.168));float r=length(feet);
 float ao=.25*exp(-12.*r)+.71*(1.-smoothstep(.014,.039,r));
 float outer=length(p);ao+=.26*exp(-13.*outer*outer);
 vec2 axis=abs(p-vec2(-.087,.121));float m=max(axis.x,axis.y);
 float shadow=.249*(1.-smoothstep(.109,.311,m));
 gl_FragColor=vec4(.016,.031,.042,min(.88,ao+shadow));}`}));return i.rotation.x=-Math.PI/2,i.position.fromArray(S.stool),i.position.y=.004,i.name="红胶凳 · 足底接触影",i.renderOrder=2,i}var uo=["省电","均衡","精细"],Lt=K,Ct=["far","mid","near"],Bt=["全景","隔街","斜侧","细节","全景灰模","雨夜"];function Dt(i){i.setRenderTarget(null),i.setScissorTest(!1),i.autoClear=!0,i.setPixelRatio(1),i.setClearColor(594969,1),i.outputColorSpace=Le,i.toneMapping=qe,i.toneMappingExposure=1.36,i.shadowMap.enabled=!1,i.info.autoReset=!1}function jt(){let i=new Ye(13295103,12552549,.63),a=new fe(16768156,10,6,2);a.position.fromArray(S.lamp);let e=new fe(11919359,3.34,6,2);e.position.set(-3.3,1.81,.749);let r=new fe(12244991,6.17,7,2);return r.position.set(.7,2.3,3.85),{ambient:i,key:a,left:e,rim:r}}var pt=class{constructor(a,e){this.r=a,Dt(a),this.quality=e,this.tier=Ct[e],this.scene=new Oe,this.camera=new je(56,1,.044,100),this.camera.rotation.order="YXZ",this.p=new Lt,this.views=[],this.proof=null,this.pose=null,this.frames=0,this.drawTime=0,this.settings={lamp:1,dark:0,water:.95},this.dynamic=1,this.burst=[],this.releaseSoon=!1}async mount(){let a=performance.now(),[e,r]=await Promise.allSettled([ot({THREE:Z,scene:this.scene,renderer:this.r,loadGLB:ze,loadTexture:Ke,quality:this.quality,base:"front/"}),ze("stool/"+this.tier+".glb")]);if(this.releaseSoon||e.status==="rejected"||r.status==="rejected")throw e.value?.dispose(),oe(r.value?.scene),e.reason||r.reason||Error("中断加载");if(this.front=e.value,this.views=Bt.filter(o=>this.front.meta.views[o]),this.stool=r.value.scene,this.stool.position.fromArray(S.stool),this.stool.traverse(o=>{if(o.isMesh){this.c03=o;for(let n of[o.material.map,o.material.normalMap,o.material.roughnessMap])n.anisotropy=Math.min(this.quality?8:2,this.r.capabilities.getMaxAnisotropy()),n.needsUpdate=!0}}),!this.c03||this.c03.geometry.index.count/3!==ROOM.tiers[this.tier].tri)throw Error("红凳副本与工艺件不符。");this.light=jt(),this.dark=ct(),this.sky=it(),this.mist=rt(this.front,this.sky),this.scene.add(this.stool,this.dark,this.sky,...Object.values(this.light)),this.passing=new ve(this.front,this.scene),this.rain=new xe(this.scene,this.quality);let t=new Ne(.83,1,40);this.ripple=new A(t,new ee({color:16771245,transparent:!0,opacity:.35,toneMapped:!1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),this.ripple.rotation.x=-Math.PI/2,this.ripple.position.fromArray(S.stool),this.ripple.position.y=.006,this.ripple.name="回响落水 · 水圈",this.ripple.renderOrder=4,this.splash=new A(new U(.0074,12,8),new pe({color:14085631,clearcoat:1,roughness:.07,metalness:.13,emissive:3556432})),this.splash.name="孔底水滴",this.ripple.visible=this.splash.visible=!1,this.scene.add(this.ripple,this.splash),this.ready=performance.now()-a,this.resize()}resize(){if(this.releaseSoon||!this.front)return;let a=this.r.domElement,{width:e,height:r}=a.parentElement.getBoundingClientRect();if(e<=0||r<=0)return;let t=e,o=r;if(this.proof){let p=this.front.setView(this.camera,this.proof);t=Math.min(e,r*p.aspect),o=t/p.aspect}else{let p=e/r;this.camera.aspect=p,this.camera.fov=L(65.1+14*(2.08-p),62.5,87),this.camera.near=.042,this.camera.far=110,this.camera.zoom=1,this.camera.updateProjectionMatrix()}this.w=t,this.h=o;let[n,s]=[[1.21,56e4],[1.84,121e4],[2.51,262e4]][this.quality],c=Math.min(devicePixelRatio||1,n,Math.sqrt(s/(t*o)))*(this.proof?1:this.dynamic);this.dpr=c,Object.assign(a.style,{position:"absolute",left:"50%",top:"50%",width:t+"px",height:o+"px",transform:"translate(-50%,-50%)"}),this.r.setSize(Math.max(1,Math.round(t*c)),Math.max(1,Math.round(o*c)),!1)}inspect(a=null){a&&!this.views.includes(a)||(this.proof=a,this.stool.visible=this.dark.visible=this.rain.root.visible=this.sky.visible=!a,this.resize())}respond(a,e,r){let t=this.stool,o=0;a>=0&&(o=(e?.031:.013)*Math.exp(-6.45*a)*Math.sin(36*a)),t.rotation.z=o,t.position.y=S.stool[1]+.178*Math.abs(Math.sin(o));let n=Math.sqrt(2*(.408-.0075)/9.81),s=r>=0&&r<n;this.splash.visible=s,s&&(this.splash.position.set(S.stool[0],.408-4.905*r*r,S.stool[2]),this.splash.scale.set(.76,1+r*2.1,.76));let c=r>=0?r-n:a;if(this.ripple.visible=c>=0&&c<.58,this.ripple.visible){let p=1-Math.pow(1-c/.58,2);this.ripple.scale.setScalar(.012+p*(e?.246:.181)),this.ripple.material.opacity=(.22+(e?.13:0))*Math.pow(1-p,.65)}}draw(a,e,{lamp:r=1,dark:t=0,water:o=.83,drip:n=-1,impact:s=-1,last:c=!1,fall:p=-1}={}){if(this.releaseSoon||!this.front)return;let f=this.camera,v=this.r;v.info.reset(),this.mist(a,!!this.proof,e?.calm),this.passing.run(a,!!this.proof||!!e?.calm),this.proof?this.front.update(a,f,{wet:this.proof==="雨夜"?.9:.12,gray:this.proof.includes("灰模"),dark:0,lamp:1,traffic:!1}):(f.zoom!==(e.zoom||1)&&(f.zoom=e.zoom||1,f.updateProjectionMatrix()),this.respond(s,c,p),f.position.set(e.x,e.y,e.z),f.rotation.set(e.pitch,e.yaw,e.roll||0,"YXZ"),f.updateMatrixWorld(!0),this.sky.position.copy(f.position),this.rain.step(a,o,r,n),this.light.key.intensity=12.2*r,this.light.ambient.intensity=.66*(1-t*.85),this.light.left.intensity=3.34*(1-t*.59),this.light.rim.intensity=6.17*(1-t*.74),this.front.update(a,f,{wet:.79+o*.18,dark:t,lamp:r,traffic:!1})),this.settings={lamp:r,dark:t,water:o},this.pose=e,v.render(this.scene,f),this.frames++}project(a){let e=this.p.fromArray(a).project(this.camera),r=(e.x+1)*this.w*.5,t=(1-e.y)*this.h*.5;return{x:r,y:t,ok:e.z>=-1&&e.z<=1&&r>=0&&r<=this.w&&t>=0&&t<=this.h}}stats(){let{calls:a,triangles:e,lines:r}=this.r.info.render,t=this.camera,o=this.r.getContext();return{quality:this.quality,tier:this.tier,buffer:[o.drawingBufferWidth,o.drawingBufferHeight],viewport:[this.w,this.h],frames:this.frames,proof:this.proof,draws:a,triangles:e,lines:r,mirrors:this.front?.reflectionCount,traffic:this.passing?.stats(),memory:{...this.r.info.memory},settings:{...this.settings},ready:this.ready,camera:{position:t.position.toArray(),quaternion:t.quaternion.toArray(),view:t.matrixWorld.toArray(),verticalFov:t.fov,aspect:t.aspect,projection:t.projectionMatrix.toArray()},master:this.front?.meta.master,variant:this.front?.meta.version,c03:this.c03?.geometry.index.count/3}}dispose(){if(!this.releaseSoon){this.releaseSoon=!0,this.passing?.dispose(),this.passing=null,this.front?.dispose(),this.rain?.dispose();for(let a of[this.stool,this.dark,this.sky,this.ripple,this.splash])oe(a);this.scene.clear(),this.r.renderLists.dispose(),this.r.setRenderTarget(null),this.r.domElement.removeAttribute("style"),this.front=null,this.stool=null,this.c03=null}}};function xo(i,a){let e=new H,r=He(442917),t=[],o=[],n=[],s=(d,b,m,w,g,z,G=1,h=0)=>{t.push(d,b,m),o.push(w,z,G,h);let u=new De(g);n.push(u.r,u.g,u.b)};for(let d of[-1,1]){let b=["#ffc78a","#ffeead","#89dbd8","#ff6238","#eec37d","#bedbe7"];for(let m=0;m<48;m++){let w=d*(11.33+16*r()),g=.2+r()*14.76,z=.37+r()*3.54,G=b[Math.floor(r()*b.length)],h=.042+r()*.088;s(w,z,g,.25+r()*.52,G,h*(z>=2?.74:1)),z<2.24&&s(w,-z-.21,g,1.38+r()*1.42,G,h*.29,.093,1)}for(let m=0;m<5;m++){let w=d*(10.52+3.8*m),g=5.31+.34*r();s(w,3.25,g,.96,"#ffda96",.116),s(w,3.25,g,3.62,"#ff9b60",.025),s(w,-3.6,g,4,"#ff9846",.021,.134,1)}}for(let d=0;d<34;d++){let b=-15+r()*30,m=11.8+r()*7.5,w=.92+2.54*r();s(b,w,m,.36+r()*.61,d%2?"#ffe1b3":"#a4ded9",.069)}for(let d=0;d<7;d++){let b=8.45+d*2.73,m=7.53,w=d%2?"#fd5831":"#ffedb5";for(let g of[-.61,.61])s(-b,.74,m+g,.409,w,.358),s(-b,.738,m+g,1.32,w,.081),s(-b,-.925,m+g,1.433,w,.134,.14,1)}let c=new I;for(let[d,b,m]of[["position",t,3],["aLight",o,4],["aColor",n,3]])c.setAttribute(d,new B(b,m));let p={pixel:{value:760},t:a,power:{value:1}},f=new q({uniforms:p,transparent:!0,depthWrite:!1,blending:X,vertexShader:`attribute vec3 aColor;attribute vec4 aLight;uniform float pixel; varying vec3 tint;varying vec2 uvScale;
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
 }`}),v=new ce(c,f);v.frustumCulled=!1,v.renderOrder=2,e.add(v);let x=new A(new _(69,41),new q({depthWrite:!1,transparent:!0,depthTest:!0,uniforms:p,vertexShader:"varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:`uniform float t,power;varying vec3 p;
   float grain(vec2 q){vec3 v=fract(q.xyx*vec3(.113,.197,.137)); v+=dot(v,v.yzx+19.1);return fract((v.x+v.y)*v.z);}
   void main(){
    float w=max(max(smoothstep(8.,9.95,-p.x),smoothstep(10.6,12.29,p.x)),smoothstep(6.09,7.73,p.z));
    if(w<.0001)discard;
    float n=grain(floor(p.xz*vec2(27.,88.))),n2=grain(floor(p.xz*vec2(16.,16.)));
    float strip=1.-smoothstep(.001,.024,abs(mod(p.z+.085,.69)-.344));
    float g=smoothstep(.2,1.,cos(p.x*.65+p.z*.23+.32*n));
    vec3 c=mix(vec3(.027,.079,.085),vec3(.142,.108,.076),g)*(.61+.3*n2+.39*n-.43*strip);
    gl_FragColor=vec4(c*(.55+.45*power),w*.76*(1.-smoothstep(10.,22.,length(p-cameraPosition))));
   }`}));return x.rotation.x=-Math.PI/2,x.position.set(0,-.056,4),x.renderOrder=1,e.add(x),i.scene.add(e),{root:e,step:d=>{p.pixel.value=i.r.domElement.height,p.power.value=.27+.73*d},dispose(){e.removeFromParent();for(let d of[x,v])d.geometry.dispose(),d.material.dispose()}}}export{Qe as a,uo as b,pt as c,xo as d};
