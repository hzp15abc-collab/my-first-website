import{A as Ot,O as ko,f as bo,g as dt,h as Fe,i as Ft,j as te,k as Wt,l as Bt,n as ut,z as Jt}from"./EW224APS.js";import{$ as fe,C as co,G as St,Ga as Ee,H as De,Ha as xo,I as Z,Ia as Xe,J as po,Ma as Rt,P as Pt,Q as Tt,R as At,S as Lt,T as uo,V as wt,X as bt,Ya as yo,Z as Ve,_ as Ke,_a as Et,c as so,ca as de,da as fo,ea as ct,eb as wo,f as at,ga as ho,ha as vo,i as lo,ia as Zt,k as it,kb as ye,na as pt,pa as mo,q as nt,s as st,t as zt,ua as go,w as lt,xa as _t}from"./W572TZTL.js";var Dt=(t,e,r)=>Math.max(e,Math.min(r,t)),hr=new Set(["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function ma(t,e,r){for(let i of document.querySelectorAll(t)){if(i.disabled||i.hidden)continue;let n=i.getBoundingClientRect();if(n.width&&e>=n.left&&e<=n.right&&r>=n.top&&r<=n.bottom)return i.click(),!0}return!1}var Mo=class{constructor(e,r,i){this.area=e,this.stick=r,this.cb=i,this.keys=new Set,this.fingers=new Map,this.reset(),this.attach()}center(){let e=this.stick;e.classList.remove("held"),e.style.left=e.style.top="",e.style.setProperty("--x","0px"),e.style.setProperty("--y","0px"),this.walkId=null,this.strafe=this.forward=0}reset(){this.keys.clear(),this.fingers.clear(),this.center(),this.lookId=null,this.turnX=this.turnY=0,this.frameStamp=performance.now(),this.loop&&cancelAnimationFrame(this.loop),this.loop=0}read(){let e=r=>+this.keys.has(r);return{forward:this.forward+e("KeyW")-e("KeyS"),strafe:this.strafe+e("KeyD")-e("KeyA"),fast:!!(e("ShiftLeft")+e("ShiftRight")),yawSpeed:1.85*(e("ArrowLeft")-e("ArrowRight")),pitchSpeed:1.34*(e("ArrowUp")-e("ArrowDown"))}}tilt(e,r){if(!e&&!r||(this.turnX+=e,this.turnY+=r,this.loop))return;let i=n=>{if(this.loop=0,!this.cb.live()){this.turnX=this.turnY=0;return}let o=this.lookId==null||n-this.frameStamp>84?1:1-Math.exp(-Dt(n-this.frameStamp,8,40)/14),a=this.turnX*o,s=this.turnY*o;this.frameStamp=n,this.turnX-=a,this.turnY-=s,Math.abs(this.turnX)+Math.abs(this.turnY)<25e-5&&(a+=this.turnX,s+=this.turnY,this.turnX=this.turnY=0),this.cb.turn(a,s),(this.turnX||this.turnY)&&(this.loop=requestAnimationFrame(i))};this.loop=requestAnimationFrame(i)}axis(e,r,i){let n=r-e.cx,o=i-e.cy,a=Math.hypot(n,o),s=e.r,l=Dt((a/s-.14)/.86,0,1),u=Math.abs(n)<a*.085?0:n,f=Math.abs(o)<a*.085?0:o,m=Math.hypot(u,f)||1;this.strafe=l*u/m,this.forward=-l*f/m,this.stick.style.setProperty("--x",this.strafe*s+"px"),this.stick.style.setProperty("--y",-this.forward*s+"px"),l&&(e.drag=!0)}attach(){let e=this.area,r=this.stick;e.addEventListener("pointerdown",o=>{if(!this.cb.live()||o.button!==0||this.fingers.size>=2||o.target.closest("button"))return;let a=o.clientX,s=o.clientY,l=r.getBoundingClientRect(),u=l.left+l.width/2,f=l.top+l.height/2,m=Math.hypot(a-u,s-f),h=l.width>0&&!r.hidden&&m<=l.width*.54,d=o.pointerType!=="mouse",p=!r.hidden&&(h||d&&a<innerWidth*.4&&s>innerHeight*.38);if(p?this.walkId!==null:this.lookId!==null)return;let w={x:a,y:s,startX:a,startY:s,drag:!1,motion:p,t:o.timeStamp,fixed:h};this.fingers.set(o.pointerId,w);try{e.setPointerCapture(o.pointerId)}catch{}p?(this.walkId=o.pointerId,w.r=Dt(l.width*.315,28,50),w.cx=h?u:a,w.cy=h?f:s,h||(r.style.left=a+"px",r.style.top=s+"px"),r.classList.add("held"),this.axis(w,a,s)):this.lookId=o.pointerId,this.cb.press?.(p)});let i=o=>{let a=this.fingers.get(o.pointerId);if(!a||!this.cb.live())return;let s=o.clientX-a.startX,l=o.clientY-a.startY;if(a.motion)this.axis(a,o.clientX,o.clientY),Math.hypot(s,l)>5&&(a.drag=!0);else{if(!a.drag&&Math.hypot(s,l)<(o.pointerType==="mouse"?3:5))return;a.drag=!0;let u=(o.pointerType==="mouse"?2.94:3.74)/Dt(innerWidth,400,1120);this.tilt(-(o.clientX-a.x)*u,-(o.clientY-a.y)*u*.88)}a.x=o.clientX,a.y=o.clientY};e.addEventListener("pointermove",i);let n=o=>{let a=this.fingers.get(o.pointerId);a&&(o.type==="pointerup"&&(o.clientX!==a.x||o.clientY!==a.y)&&i(o),this.fingers.delete(o.pointerId),a.motion?this.center():this.lookId=null,o.type==="pointerup"&&!a.fixed&&!a.drag&&this.cb.live()&&o.timeStamp-a.t<450&&this.cb.tap(o.clientX,o.clientY))};for(let o of["pointercancel","pointerup","lostpointercapture"])e.addEventListener(o,n);e.addEventListener("contextmenu",o=>o.preventDefault()),addEventListener("keydown",o=>{!this.cb.live()||!hr.has(o.code)||o.ctrlKey||o.altKey||o.metaKey||(o.preventDefault(),this.keys.add(o.code))}),addEventListener("keyup",o=>this.keys.delete(o.code));for(let o of["blur","resize","pagehide","orientationchange"])addEventListener(o,()=>this.reset());document.addEventListener("visibilitychange",()=>this.reset())}};var zo=`
uniform vec3 uCentre,uHinge;
uniform float uHalf,uBent,uPixelGain,uBare;
uniform vec4 uTurn,uAct,uTalk;
uniform vec2 uGaze;
varying vec3 vP,vW,vN,vOrigin;
varying vec4 vSK,vAX;
#if defined(SKIN)||defined(SHIRT)
 attribute vec4 _lt,_wk;
 attribute vec2 _uv;
 varying vec4 vLight,vWarm;
 varying vec2 vUV;
#endif
#ifdef VOLUME
 varying vec3 vLocalEye;
#else
 attribute vec4 _sk;
#endif
#if !defined(VOLUME)&&!defined(SHIRT)&&!defined(TEETH)
 attribute vec4 _ax;
#endif
#ifdef SKIN
 attribute vec4 _ne,_ex,_sh,_jw,_bk,_bw,_ro,_sm;
 varying vec2 vLid;
#endif
#ifdef BROW
 attribute vec4 _mw;
#endif
vec3 rotateQ(vec3 p,vec4 q){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
vec3 eyeMotion(vec3 p){
  vec2 c=cos(uGaze),s=sin(uGaze);
  p.yz=mat2(c.y,-s.y,s.y,c.y)*p.yz;
  p.xz=mat2(c.x,-s.x,s.x,c.x)*p.xz;
  return p;
}
void main(){
 vec3 p=uCentre+position*uHalf;
 vec3 local=p, n=normal;
 float arm=1.;
 vAX=vec4(0.);
 vSK=vec4(0.);
 #ifndef VOLUME
 vSK=_sk;
 #endif
 #if !defined(VOLUME)&&!defined(SHIRT)&&!defined(TEETH)
 vAX=_ax;
 #endif
 #if defined(SKIN)||defined(SHIRT)
 vLight=_lt;
 vWarm=_wk;
 vUV=_uv;
 #endif
 #ifdef SKIN
  vLight.rgb*=exp2(1.5*_ro.w*uBare);
  vWarm.rgb*=exp2(1.5*_sm.w*uBare);
  p+=_ne.xyz*.127*(1.-uBent);
  n=normalize(mix(_ex.xyz,n,uBent));
  arm=clamp(mix(_ex.w,_ne.w,uBent),0.,1.);
  vLid=vec2(_bk.w,_bw.w);
  p+=_bk.xyz*(.007*uAct.x)+_bw.xyz*(.006*uAct.y);
  p+=_sh.xyz*(.004*uAct.z)+_jw.xyz*(.012*uAct.w);
  p+=_ro.xyz*(.005*uTalk.x)+_sm.xyz*(.004*uTalk.y);
 #endif
 #ifdef SKIN
  float wing=smoothstep(.14,.74,vLid.x)*(1.-smoothstep(.46,.91,vLid.y));
  vec3 cover=normalize((p-vec3(sign(p.x)*.03226,-.00061,.00087))*vec3(.61,.92,1.));
  n=normalize(mix(n,cover,wing*uAct.x*.79));
 #endif
 #ifdef SHIRT
  arm=_uv.y*uBent;
 #endif
 #if defined(EYE)||defined(TEAR)
  if(_sk.a<.45){
     float side=sign(p.x);
     vec3 centre=vec3(side*.03226,-.00063+.00015*side,.00086+.00003*side);
     p=centre+eyeMotion(p-centre);
     n=eyeMotion(n);
  }
 #endif
 #ifdef TEETH
   float tongue=step(.76,_sk.a);
   float tooth=1.-step(.27,_sk.a);
   p.y-=tongue*(.00385*uAct.w-.0012*uTalk.x);
   p.z+=tongue*(.00085+.0009*uTalk.x);
   p.y-=tooth*(.00054+.00027*uAct.w);
   p.z+=tooth*.0004;
 #endif
 #if defined(HAIR)||defined(BROW)||defined(VOLUME)
  vec3 observer=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz*uHalf+uCentre;
  observer=rotateQ(observer-uHinge,vec4(-uTurn.xyz,uTurn.w))+uHinge;
 #endif
 #ifdef VOLUME
  vLocalEye=observer;
 #endif
 #if defined(HAIR)||defined(BROW)
   vec3 original=vec3(0.,0.,1.);
   #ifdef HAIR
    original=normalize(p-vec3(.0,-.006,-.076));
   #endif
   float halfWidth=max(.00001,_ax.y*.00025);
   p-=normalize(cross(original,n)+vec3(.00001))*halfWidth*_ax.x;
   #ifdef BROW
    float amount=_sk.a<.37?uAct.y:(_sk.a<.63?uAct.x:uAct.w);
    p+=_mw.xyz*.012*amount;
   #endif
   float minWidth=uPixelGain*distance(p,observer)*.695;
   float expand=max(minWidth,halfWidth);
   vAX.w*=min(1.,halfWidth/expand*1.16);
   p+=normalize(cross(observer-p,n)+vec3(.00001))*expand*_ax.x;
 #endif
 vec4 rot=normalize(mix(vec4(0.,0.,0.,1.),uTurn,arm));
 vP=p;vOrigin=local;
 p=uHinge+rotateQ(p-uHinge,rot);
 n=rotateQ(n,rot);
 vec4 wp=modelMatrix*vec4((p-uCentre)/uHalf,1.);
 vW=wp.xyz;
 vN=normalize(mat3(modelMatrix)*n);
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;var Vt=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,vr={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function So(t,e){let r={uPGrade:{value:e},uPKey:{value:new t.Vector3},uPColor:{value:new t.Vector3},uPAmbient:{value:new t.Vector3},uPRim:{value:new t.Vector3},uPExposure:{value:1}};function i(n={}){let o=(a,s)=>{let l=n[a]??vr[a];l?.isVector3?s.value.copy(l):l?.isColor?s.value.set(l.r,l.g,l.b):s.value.fromArray(l)};o("key",r.uPKey),r.uPKey.value.normalize(),o("color",r.uPColor),o("ambient",r.uPAmbient),o("rim",r.uPRim),r.uPExposure.value=n.exposure??1}return i(),{uniforms:r,setLight:i}}var Po=Vt+`
uniform vec4 uAct,uTalk;
uniform float uRig,uClay,uBent;
uniform highp sampler3D uBaseNoise;
varying vec3 vP,vW,vN,vOrigin;
varying vec4 vSK,vAX;
#if defined(SKIN)||defined(SHIRT)
 varying vec4 vLight,vWarm;
 varying vec2 vUV;
#endif
#ifdef SKIN
 varying vec2 vLid;
#endif
#ifdef VOLUME
 varying vec3 vLocalEye;
 uniform highp sampler3D uDensity,uSkip;
 uniform float uVScale;
 uniform vec3 uLow,uHigh;
#endif
#ifdef EYE
 uniform sampler2D uEyePigment;
#endif
float sat(float t){return clamp(t,0.,1.);}
float sq(float t){return t*t;}
vec3 lin(vec3 a){return a*(a*(a*.305306+.682171)+.012523);}
float peak(vec3 n,vec3 d,float w){
 float a=1.-max(0.,dot(n,normalize(d)));
 return sq(w/(a+w));
}
float pane(vec3 p,vec3 r,vec3 d,vec2 size,float rough){
 vec3 normal=normalize(vec3(0.,-.026,-.052)-d);
 float nd=dot(r,normal);
 vec3 up=normalize(cross(cross(normal,vec3(0.,1.,0.)),normal));
 vec3 right=cross(up,normal);
 vec3 delta=p+r*dot(d-p,normal)/min(-.001,nd)-d;
 vec2 uv=abs(vec2(dot(delta,right),dot(delta,up)))-size*.5;
 vec2 q=max(vec2(0.),uv);
 return smoothstep(.01,.26,-nd)*sq(rough/(rough+dot(q,q)));
}
vec3 studio(vec3 p,vec3 r,float rough){
 float spread=.000022+sq(rough)*.018;
 if(uRig>1.5){
   float top=pane(p,r,vec3(.594,.193,.092),vec2(.43,.942),spread);
   float side=pane(p,r,vec3(-.475,.226,.246),vec2(.972,.78),spread);
   float table=pane(p,r,vec3(.078,-.319,.284),vec2(.64,.36),spread);
   float line=pane(p,r,vec3(.275,.137,.470),vec2(.126,.449),spread);
   float edge=pane(p,r,vec3(.399,.231,.313),vec2(.088,.516),spread);
   float catchLight=pane(p,r,vec3(.089,-.097,.544),vec2(.047,.062),spread);
   return vec3(1.,.91,.83)*(4.6*top+3.41*edge+.48*table)+vec3(.76,.88,1.)*(.45*side+1.89*line+5.07*catchLight);
 }
 if(uRig>.5){
   float top=pane(p,r,vec3(-.325,.345,.501),vec2(.56,.844),spread);
   float side=pane(p,r,vec3(.51,.168,.227),vec2(.436,.783),spread);
   float edge=pane(p,r,vec3(.349,.213,-.351),vec2(.285,.495),spread);
   float line=pane(p,r,vec3(.101,-.066,.593),vec2(.055,.071),spread);
   return vec3(1.,.916,.836)*4.21*top+vec3(.724,.861,1.)*(2.42*side+4.1*edge)+vec3(4.13*line);
 }
 return uPColor*peak(r,uPKey,.003+spread)*4.71+uPRim*(2.66*peak(r,vec3(-.472,.265,-.855),.015+spread)+1.43*peak(r,vec3(.322,.7,.471),.004+spread))+uPAmbient*max(0.,r.y)*.36;
}
vec3 fill(vec3 n,vec3 v,float wrap){
 float d=sat((dot(n,uPKey)+wrap)/(1.+wrap));
 float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
 return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
}
#if defined(HAIR)||defined(VOLUME)
uniform mat4 modelMatrix;
uniform vec4 uTurn;
vec3 fibreNormal(vec3 p){
 vec3 n=(p-vec3(0.,-.008,-.076))/vec3(.086,.127,.108);
 n+=2.*cross(uTurn.xyz,cross(uTurn.xyz,n)+uTurn.w*n);
 return normalize(mat3(modelMatrix)*n);
}
vec3 fibreTone(vec3 p,vec3 v,float coat){
 vec3 n=fibreNormal(p);
 vec3 r=reflect(-v,n);
 vec3 light=fill(n,v,.41);
 float h=peak(r,uPKey,.124);
 float edge=sq(1.-sat(abs(dot(n,v))));
 float crown=smoothstep(.065,.106,p.y);
 vec3 diffuse=vec3(.0106,.0086,.0081)*(.44+.81*light);
 float f=peak(r,normalize(vec3(-.23,.97,.27)),.145);
 return diffuse+vec3(.0098,.0101,.0108)*(.59*h+1.13*edge+.62*crown*f)*coat;
}
#endif
void main(){
 vec3 n=normalize(vN),v=normalize(cameraPosition-vW),p=vP;
 vec3 r=reflect(-v,n);
 float fr=pow(1.-sat(dot(n,v)),4.);
 float alpha=1.;
 vec3 a=lin(vSK.rgb),col=vec3(.03);
 #if defined(SKIN)||defined(SHIRT)
  vec3 cool=vWarm.rgb*vWarm.rgb*2.;
  vec3 warm=vLight.rgb*vLight.rgb*2.;
  bool booth=uRig>.5;
  col=uRig>1.5?warm:cool;
  vec3 raw=texture(uBaseNoise,vOrigin*16.33).xyz-.5;
 #endif
 #ifdef SKIN
   // Separate the radiosity field, skin pigment, roughness, wet border and micro-normal relief.
   vec3 mid=(cool+warm)*.5;
   vec3 illum=mid/max(a,vec3(.018));
   float ao=sat(dot(illum,vec3(.285,.56,.155))*.903);
   float moist=vLight.a;
   float lips=vAX.x,orbit=vAX.y;
   float relief=vWarm.a;
   float nose=vAX.z,inLip=vAX.w;
   float rough=vSK.a;
   if(!booth){
     // The standing shoulder is not beneath the raised shirt used by the seated actor.
     float collar=(1.-uBent)*(1.-smoothstep(-.169,-.102,vOrigin.y))*(1.-smoothstep(-.099,-.05,vOrigin.z));
     float behind=(1.-uBent)*(1.-smoothstep(-.148,-.084,vOrigin.z))*(1.-smoothstep(-.077,-.04,vOrigin.y));
     float freeNeck=max(collar,behind);
     ao=mix(ao,.83,freeNeck);
     float side=sat(.21+.79*ao);
     vec3 albedo=a*vec3(.991,1.018,1.031);
     vec3 sky=fill(n,v,.256);
     vec3 bounce=albedo*(sky*(.27+.73*side)+uPAmbient*vec3(.229,.093,.06)*side);
     col=mix(bounce,mid,.221*(1.-freeNeck));
     float mandible=smoothstep(-.143,-.108,vOrigin.y)*(1.-smoothstep(-.108,-.06,vOrigin.y));
     col+=uPRim*vec3(.074,.044,.036)*mandible*fr*(.24+.76*side);
     col*=1.-.81*max(nose,inLip);
   }
   float mouthShade=smoothstep(.25,.93,inLip);
   col*=1.-.61*mouthShade;
   float inner=(1.-smoothstep(.0145,.0217,vOrigin.z))*(1.-smoothstep(.014,.025,abs(vOrigin.x-.0036)))*(1.-smoothstep(.010,.016,abs(vOrigin.y+.081)));
   col+=vec3(.0142,.00271,.00184)*inner*(.48+.57*uAct.w);
   float crease=smoothstep(.44,.89,orbit);
   // The eyelid rotates downwards, exposing normally shaded skin above the wet line.
   float wing=smoothstep(.06,.68,vLid.x);
   vec3 closedLight=.54*fill(n,v,.34)+uPAmbient*.41+vec3(.126,.099,.087);
   float fold=1.-.64*smoothstep(.38,.91,vLid.y);
   vec3 lidColor=a*closedLight*vec3(.95,.89,.89)*fold;
   col=mix(col,lidColor,sat(uAct.x*(.37*crease+.65*wing)));
   // Pores sit in the material. The low-frequency pigment remains on the original surface.
   vec3 micro=texture(uBaseNoise,vOrigin*52.71).xyz-.5;
   vec3 pores=texture(uBaseNoise,vOrigin*88.42).xyz-.5;
   float grooves=texture(uBaseNoise,vOrigin*vec3(56.8,8.83,7.52)).x-.5;
   vec3 variation=(.052*raw+.104*micro+.187*pores)*relief;
   variation.x+=grooves*lips*.142;
   vec3 nm=normalize(n+variation);
   float side=sat(dot(nm,uPKey)*.7+.3);
   float diff=dot(nm-n,uPKey);
   vec3 pigment=texture(uBaseNoise,vOrigin*vec3(8.44,6.97,9.23)).xyz-.5;
   col*=1.+.096*raw.x+relief*(.162*micro.x+.087*pores.y)+diff*.517;
   col*=vec3(1.)+vec3(.043,.067,.079)*pigment.x+vec3(.08,.071,.069)*pigment.y;
   float glaze=smoothstep(.16,.89,lips);
   col+=vec3(.015,.0036,.0041)*glaze*(.37+.63*sat(dot(n,v)))*(1.-mouthShade);
   col+=vec3(.0031,.00078,.00048)*raw.z;
   vec3 h=normalize(uPKey+v);
   float smoothR=clamp(rough+.089*micro.z,.23,.76);
   float shine=peak(nm,h,.0059+.16*sq(sq(smoothR))+.005*moist);
   float breadth=peak(nm,h,.061);
   vec3 spec=uPColor*(.039*shine*(1.+.64*moist)+.013*breadth)*side;
   vec3 fillHalf=normalize(vec3(.73,.226,.556)+v);
   float fillLight=peak(nm,fillHalf,.0175)*sat(dot(nm,normalize(vec3(.73,.226,.556))));
   spec+=uPRim*(.035*fillLight+.014*peak(nm,fillHalf,.084))*(.51+.49*ao);
   float rightRim=pow(sat(dot(nm,normalize(vec3(.844,.274,-.472)))),2.);
   spec+=uPRim*rightRim*(.17+.38*fr)*(.19+.81*ao);
   float sclatter=fr*sat(dot(-uPKey,n)*.5+.5);
   spec+=uPRim*fr*(.023+.043*side);
   spec*=sat(.19+.81*ao)*(1.-.93*mouthShade)*(1.-.94*nose);
   col+=spec+vec3(.019,.006,.003)*sclatter*ao;
 #endif
 #ifdef SHIRT
   float lining=step(.995,vSK.a);
   if(!booth){
      vec3 vis=mix(cool,warm,.35)/max(a,vec3(.075));
      col=a*fill(n,v,.037)*(.34+.66*sat(vis.y+.083))+.01*fr;
      col*=1.-.78*lining;
   }
   vec3 wool=texture(uBaseNoise,vOrigin*vec3(26.,82.,24.)).xyz-.5;
   float weave=sin(vOrigin.y*12929.+wool.z*.31);
   float edge=sin(vUV.x*5473.);
   float rib=(1.-smoothstep(.017,.16,abs(vSK.a-.5)))*.147;
   float mask=1.-smoothstep(.00016,.0014,fwidth(vOrigin.y));
   col*=1.+.086*raw.y+.197*wool.x+(.054*weave+edge*rib)*mask;
   col+=vec3(.021,.032,.028)*fr*(.37+.52*sat(dot(n,uPKey)));
 #endif
 #if defined(METAL)||defined(FRAME)||defined(LENS)
   float metal=vAX.x;float rough=vAX.y;
   vec3 lamp=studio(vW,r,rough);
   vec3 F=mix(vec3(.039),a,metal);
   col=a*fill(n,v,.11)*(.76-.47*metal)+lamp*mix(F,vec3(.776),fr)*(.419+.39*metal);
   col+=vec3(.04,.037,.034)*metal*(.42+.62*n.y)*(.56+.44*uPColor);
   col+=vec3(.026,.029,.031)*(.55+n.y*.42)+fr*.045;
   col+=vec3(.128,.126,.115)*smoothstep(.68,.998,n.y)*(.58+fr*.36);
   #ifdef FRAME
     float clear=1.-vSK.a;
     col+=vec3(.133,.101,.071)*clear*sat(.44+.56*n.y)*(.32+.68*fr);
     col+=vec3(.18,.161,.133)*sq(peak(r,normalize(vec3(.077,.794,.438)),.064));
     col*=1.+.37*clear;
     col+=vec3(.034,.027,.019)*clear;
     alpha=mix(vSK.a,1.,.248+.49*fr);
   #endif
   #ifdef LENS
     float w=dot(lamp,vec3(.28,.59,.13));
     alpha=clamp(.044+.026*w+.16*fr,.04,.269);
     col=vec3(.045,.036,.026)+lamp*.168;
   #endif
 #endif
 #ifdef EYE
   float zone=floor(vSK.a*10.+.5);
   float u=fract(atan(vAX.y,vAX.x)*.159154943+.5/180.);
   float k=step(.0,vOrigin.x);
   float vEye=(.5+k*149.+(zone<1.5?vAX.z*101.:102.+vAX.z*46.))/298.;
   vec3 iris=lin(texture(uEyePigment,vec2(u,vEye)).rgb);
   if(zone<2.5)a=iris;
   if(zone>2.5&&zone<3.5)a=vec3(.0012,.0008,.0005);
   float lid=smoothstep(-.007,.003,vOrigin.y);
   float edge=smoothstep(.006,.0135,abs(abs(vOrigin.x)-.03226));
   col=a*(.34+.15*(1.-lid))*(.57+.545*fill(n,v,.21))*(1.-.49*edge);
   if(zone>1.5&&zone<2.5)col*=1.138;
   if(zone<1.5)col*=1.14;
 #endif
 #ifdef TEAR
   vec3 lamp=studio(vW,r,.076);
   float w=dot(lamp,vec3(.23,.53,.24));
   float point=peak(r,normalize(uPKey+vec3(-.053,.081,.02)),.00336);
   point+=.78*peak(r,normalize(vec3(.43,.351,.891)),.00114);
   point+=1.76*peak(r,normalize(v+vec3(.113,.206,.039)),.0032);
   float skyFill=peak(r,normalize(vec3(.12,.841,.42)),.064);
   alpha=clamp(.031+.079*w+.099*fr+.71*point+.18*skyFill,.012,.88);
   col=vec3(.031,.037,.043)+lamp*.128+vec3(.915,.998,1.)*(1.84*point+.13*skyFill);
 #endif
 #ifdef TEETH
   float depth=smoothstep(.003,.016,vOrigin.z);
   float enamel=1.-step(.26,vSK.a);
   float tongue=step(.72,vSK.a);
   float corner=1.-smoothstep(.007,.021,abs(vOrigin.x-.0036));
   float forward=sat(dot(v,n));
   float edge=1.-smoothstep(-.0807,-.0782,p.y);
   float bounce=.35+.65*depth;
   float oralLight=(.42+.58*corner)*bounce;
   col=a*(.329+.237*uAct.w)*oralLight*(.76+.19*forward+.093*fill(n,v,.03));
   col*=.71+.29*enamel;
   col+=vec3(.016,.004,.002)*tongue*oralLight;
   col+=vec3(.042,.033,.023)*enamel*edge*oralLight;
   col*=1.-.82*uAct.z;
   col*=.54+.46*smoothstep(.03,.53,uAct.w);
 #endif
 #ifdef VOLUME
   vec3 dir=normalize(p-vLocalEye);
   vec3 rel=vec3(0.,-.008,-.076);
   vec3 outward=normalize((p-rel)/vec3(.086,.122,.106));
   float normalRay=max(.0,-dot(outward,dir));
   vec3 unitVolume=1./(uHigh-uLow);
   vec3 farSide=mix(uLow,uHigh,step(vec3(0.),dir));
   vec3 nearSide=mix(uHigh,uLow,step(vec3(0.),dir));
   vec3 tEnd=(farSide-p)/(dir+1.e-8);
   vec3 tStart=(nearSide-p)/(dir+1.e-8);
   float rayFar=min(.202,min(tEnd.x,min(tEnd.y,tEnd.z)));
   float rayNear=max(0.,max(tStart.x,max(tStart.y,tStart.z)));
   if(rayFar<=rayNear)discard;
   float span=mix(.149,.088,normalRay);
   const int steps=HAIR_STEPS;
   float dt=span/float(steps),energy=0.;
   vec3 where=p;
   float jitter=texture(uBaseNoise,p*21.37).x;
   float t=rayNear+(.18+.58*jitter)*dt;
   float peakD=0.;
   for(int j=0;j<steps;j++){
     if(t>=rayFar)break;
     vec3 q=p+dir*t;
     vec3 cell=(q-uLow)*unitVolume;
     float d=textureLod(uDensity,cell,0.).r;
     if(d<.0431)break;
     float st=max(0.,d-.125491);
     float skip=dt;
     if(st<.0008)skip=max(dt,textureLod(uSkip,cell*uVScale,0.).r*.0849);
     energy+=st*dt*1210.;
     if(st>peakD){where=q;peakD=st;}
     if(energy>6.31)break;
     t+=skip;
   }
   alpha=1.-exp(-energy*1.12);
   if(alpha<.003)discard;
   vec3 noise=textureLod(uBaseNoise,where*35.61,0.).xyz-.5;
   vec3 comb=normalize(vec3(-.21,.87,.42));
   vec3 combVec=mix(vec3(.15,-.63,-.79),comb,smoothstep(.034,.085,where.y));
   vec3 axis=normalize(cross(combVec,normalize(where-rel))+vec3(.0001));
   float st=dot(axis,where);
   vec2 thread=vec2(st,dot(cross(axis,combVec),where));
   vec3 tufts=texture(uBaseNoise,where*8.72).rrg-.5;
   float line=texture(uBaseNoise,vec3(thread*12.4,dot(combVec,where)*3.)).x-.5;
   float scratch=textureLod(uBaseNoise,vec3(thread*52.1,dot(combVec,where)*5.4),.0).x-.5;
   float micro=clamp(1.-fwidth(p.y)*523.,0.,1.);
   col=fibreTone(where,v,1.39)*(1.04+.41*noise.y+.22*jitter+.46*tufts.y+.65*line+.98*micro*scratch);
   alpha=1.-pow(max(.0,1.-alpha),clamp(1.+micro*(.35*scratch+.38*noise.x),.42,1.63));
 #endif
 #if defined(HAIR)||defined(BROW)
   float shape=1.-smoothstep(.45,1.,abs(vAX.x));
   alpha=shape*vAX.w;
   if(alpha<.005)discard;
   #ifdef HAIR
    float reflection=1.-abs(dot(v,n));
    col=a*fill(fibreNormal(p),v,.36)*(.71+.79*vAX.z)+.34*fibreTone(p,v,reflection);
    col+=vec3(.031,.028,.023)*reflection*sq(vAX.z)*sat(dot(n,uPKey));
   #else
    col=a*(.697+.45*fill(normalize(vec3(.2*p.x,0.,1.)),v,.16));
   #endif
 #endif
 if(uClay>.5)col=vec3(.349,.292,.241)*fill(n,v,.1);
 gl_FragColor=vec4(gradeBody(max(vec3(0.),col)),alpha);
 #include <colorspace_fragment>
}`;var We=(t,e,r)=>Math.min(r,Math.max(e,t)),Qe=(t,e=0)=>Number.isFinite(t)?t:e,mr="881807c91119ec95c6a7ebfdfe0b6734531b2ce1e4c3875c6cec408eea92c2d0",he=t=>({value:t});function To(t,e,{width:r,height:i,depth:n,channels:o}){let a=n?new t.Data3DTexture(e,r,i,n):new t.DataTexture(e,r,i);return a.format=o===1?t.RedFormat:t.RGBAFormat,a.type=t.UnsignedByteType,a.colorSpace=t.NoColorSpace,a.magFilter=t.LinearFilter,a.minFilter=t.LinearFilter,a.generateMipmaps=!1,a.unpackAlignment=1,n||(a.wrapS=t.RepeatWrapping),a.needsUpdate=!0,a}function gr(t){let r=new Uint8Array(442368),i=18370537;for(let o=0;o<r.length;o++)i^=i<<13,i^=i>>>17,i^=i<<5,r[o]=i&255;let n=To(t,r,{width:48,height:48,depth:48,channels:4});return n.wrapS=n.wrapT=n.wrapR=t.RepeatWrapping,n.generateMipmaps=!0,n.minFilter=t.LinearMipmapLinearFilter,n.needsUpdate=!0,n}async function Ao({THREE:t,loadGLB:e,quality:r=1,base:i="ji/",shirt:n=!1,gltf:o=null}={}){if(![0,1,2].includes(r)||!t||!o&&!e)throw Error("缺少人物三维加载器或档位。");let a=o||await e(i+"ji"+r+".glb"),s=a.scene,l=s.userData,u=new t.Group;u.name="鸡霸 · M1-03",u.add(s);let f=new Set,m=new Set,h=new Set,d=new Set,p={},w=!1;function L(){if(!w){w=!0,u.removeFromParent();for(let A of[...d,...f,...m,...h])A.dispose();u.clear()}}try{let q=function(c={}){T=c,z||P(c)},H=function(c){c?.isQuaternion?M.uTurn.value.copy(c).normalize():c&&(Array.isArray(c)||ArrayBuffer.isView(c))?M.uTurn.value.fromArray(c).normalize():M.uTurn.value.identity();let x=M.uTurn.value;Number.isFinite(x.lengthSq())||x.identity(),x.w<0&&x.set(-x.x,-x.y,-x.z,-x.w)},b=function(c){k=!!c,p.shirt.visible=k,M.uBent.value=+k},J=function(c=0,x={}){let C=We(Qe(x.jaw,g?.34:0),0,1);M.uAct.value.set(We(Qe(x.blink),0,1),We(Qe(x.brow),-1,1),We(1-C/.34,0,1),We((C-.34)/.66,0,1)),M.uTalk.value.set(We(Qe(x.round),0,1),We(Qe(x.smile),-1,1),0,0),M.uGaze.value.set(We(Qe(x.gazeX),-1,1)*.239,We(Qe(x.gazeY),-1,1)*.136),"turn"in x&&H(x.turn)},Q=function(c,x=null,{keepCamera:C=!1}={}){x&&l.views[x]&&!V.has(c)&&V.set(c,{position:c.position.clone(),q:c.quaternion.clone(),scale:c.scale.clone(),aspect:c.aspect,zoom:c.zoom,fov:c.fov,near:c.near,far:c.far,filmOffset:c.filmOffset,view:c.view?{...c.view}:null,projection:c.projectionMatrix.clone(),inverse:c.projectionMatrixInverse.clone()});let F=x?l.views[x]:null;if(x&&!F)throw Error("没有该人物机位 "+x);z=x,g=!!F;let I=F?.rig==="窗";M.uRig.value=F?I?2:1:0,M.uClay.value=+!!F?.clay,M.uBare.value=+!!F?.noFrames;for(let y of["metal","frame","lens"])p[y].visible=!F?.noFrames;for(let y of["hair","volume","brow"])p[y].visible=!F?.clay;if(F){let y=new t.Matrix4().set(...F.world.flat());u.updateWorldMatrix(!0,!1),y.premultiply(u.matrixWorld),c.parent&&(c.parent.updateWorldMatrix(!0,!1),y.premultiply(c.parent.matrixWorld.clone().invert())),y.decompose(c.position,c.quaternion,c.scale),c.scale.setScalar(1),c.view=null,c.filmOffset=0,c.aspect=.75,c.zoom=1,c.fov=F.fov,c.near=.01,c.far=15,c.updateProjectionMatrix(),c.updateMatrixWorld(!0),P({key:I?[.594,.193,.092]:[-.325,.345,.501],color:I?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:I?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,F.exposure)}),H(null),J()}else{let y=V.get(c);if(y&&!C){c.position.copy(y.position),c.quaternion.copy(y.q),c.scale.copy(y.scale);for(let Y of["aspect","zoom","fov","near","far","filmOffset","view"])c[Y]=y[Y];c.projectionMatrix.copy(y.projection),c.projectionMatrixInverse.copy(y.inverse),c.updateMatrixWorld(!0)}V.delete(c),P(T),J()}return F?{...F,aspect:.75,background:I?13025719:2371380}:null};if(s.traverse(c=>{c.isMesh&&(d.add(c.material),f.add(c.geometry),p[c.userData.kind]=c)}),l.project!==mr||l.quality!==r||!l.textures?.skip||!l.textures?.density||!p.skin)throw Error("胸像或机位批次不一致。");let A={};for(let[c,x]of Object.entries(l.textures)){let C=await a.parser.getDependency("bufferView",x.bufferView);if(C.byteLength!==x.bytes)throw Error("材质数据解码错误 "+c);let F=To(t,new Uint8Array(C),x);A[c]=F,h.add(F)}let W=gr(t);h.add(W);let{uniforms:D,setLight:P}=So(t,A.grade),T={},z=null,g=!1,k=n,R=l.textures.density,M={uRig:he(0),uClay:he(0),uBare:he(0),uBent:he(+k),uPixelGain:he(32e-5),uTurn:he(new t.Quaternion),uAct:he(new t.Vector4(0,0,1,0)),uTalk:he(new t.Vector4),uHinge:he(new t.Vector3(0,-.076,-.09)),uGaze:he(new t.Vector2),uBaseNoise:he(W),uEyePigment:he(A.eye),uDensity:he(A.density),uSkip:he(A.skip),uVScale:he(l.textures.skip.extent),uLow:he(new t.Vector3().fromArray(R.lo)),uHigh:he(new t.Vector3().fromArray(R.hi))},_={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},X=new t.Vector4;for(let[c,x]of Object.entries(p)){let C={[c.toUpperCase()]:1,HAIR_STEPS:[28,45,64][r]},F=Object.hasOwn(_,c),I=new t.ShaderMaterial({name:"鸡霸 · "+c,defines:C,vertexShader:zo,fragmentShader:Po,uniforms:{...D,...M,uCentre:he(x.position.clone()),uHalf:he(x.scale.x)},transparent:F,toneMapped:!1,depthTest:!0,depthWrite:!F,side:["brow","hair","teeth"].includes(c)?t.DoubleSide:t.FrontSide,forceSinglePass:!0});x.material=I,m.add(I),x.renderOrder=F?11+_[c]:0,x.geometry.computeBoundingSphere(),x.geometry.boundingSphere.radius+=.125/x.scale.x,(c==="hair"||c==="brow")&&(x.onBeforeRender=(y,Y,ce)=>{y.getCurrentViewport(X),M.uPixelGain.value=2/Math.max(1,X.w*ce.projectionMatrix.elements[5])})}for(let c of d)c.dispose();d.clear();let V=new WeakMap;return b(n),J(),{root:u,update:J,setLight:q,poseNeck:H,setView:Q,setShirt:b,dispose:L,meta:l,uniforms:D,tonemapGLSL:Vt,get mode(){return z},get turn(){return M.uTurn.value},get source(){return s},get controls(){return{act:M.uAct.value.toArray(),talk:M.uTalk.value.toArray(),gaze:M.uGaze.value.toArray(),turn:M.uTurn.value.toArray()}}}}catch(A){throw L(),A}}function xr(){let e=new Uint8Array(262144),r=8799189,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=Float32Array.from({length:32*256},()=>2*i()-1),o=(l,u)=>{let f=(l+256&255)*32,m=u>>3&31,h=m+1&31,d=(u&7)/8,p=d*d*(3-2*d);return(1-p)*n[f+m]+p*n[f+h]},a=l=>Math.sin(l*2*Math.PI);for(let l=0;l<256;l++)for(let u=0;u<256;u++){let f=l/256,m=u/256,h=(l*256+u)*4,d=a(64*f+a(56*m)*.151),p=a(56*m+.126*d),w=.72*o(l,u)+.165*o(l-1,u+5)+.115*o(l+1,u+2),L=.38*a(5*m+f)+.31*a(16*f+.27*d)+.31*a(3*f+m);e[h]=126+67*d+48*p+23*(i()-.5),e[h+1]=127+64*a(59*(f+m)+.059*d)+34*L+44*(i()-.5),e[h+2]=127+114*w+18*(i()-.5),e[h+3]=255*i()}let s=new pt(e,256,256,lt,zt);return s.magFilter=nt,s.minFilter=st,s.generateMipmaps=!0,s.wrapS=s.wrapT=it,s.needsUpdate=!0,s}var yr=`
 #include <common>
 #include <skinning_pars_vertex>
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 void main(){
   vec3 transformed=position;
   vec3 objectNormal=normal;
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   vNW=normalize(mat3(modelMatrix)*objectNormal);
   vP=position;
   vBase=color.rgb;
   vT=uv;
   vec4 w=modelMatrix*vec4(transformed,1.);
   vW=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,wr=`
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 uniform sampler2D uCotton;
 uniform vec3 uHead,uHandR,uHandL;
 float sat(float a){return clamp(a,0.,1.);}
 float sq(float a){return a*a;}
 float beam(vec3 n,vec3 v,float spread){float x=spread/(spread+1.-sat(dot(n,v)));return x*x;}
 vec3 ambient(vec3 n,vec3 v,float wrap){
    float d=sat((dot(n,uPKey)+wrap)/(1.+wrap));
    float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
    return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
 }
 float occlusion(vec3 source,float length){
    vec3 direction=source-vW;
    float along=dot(direction,uPKey);
    float width=length+max(0.,along)*.21;
    vec3 shadow=direction-uPKey*along;
    return exp2(-dot(shadow,shadow)/sq(width))*smoothstep(-.025,length*.84,along);
 }
 void main(){
    vec3 n=normalize(vNW),v=normalize(cameraPosition-vW);
    if(!gl_FrontFacing)n=-n;
    vec4 courses=texture2D(uCotton,vT)-.5;
    vec4 flecks=texture2D(uCotton,vT*.337+vP.xy*.63)-.5;
    vec4 grain=texture2D(uCotton,vT*.169+vP.yz*.86)-.5;
    float f=pow(1.-sat(dot(n,v)),3.);
    float wet=0.;
    vec3 tint=vBase;
    float shade=1.;
    float wrap=.071;
    float relief=.14;
    float rough=.62;
    float ambientFix=1.;
    float sheen=.0083;
    #ifdef HEATHER
      float slub=grain.b*.081+flecks.b*.139+courses.b*.203;
      tint*=vec3(.941,.973,1.021);
      tint*=1.+slub+.226*courses.x+.091*courses.w+.086*flecks.y;
      shade-=.327*occlusion(uHead,.101);
      shade-=.264*max(occlusion(uHandR,.056),occlusion(uHandL,.056));
      shade-=.169*exp2(-length((vW-uHead)*vec3(1.,.62,1.))*11.);
      relief=.23;rough=.83;sheen=.0091;
      ambientFix=.947;
    #endif
    #ifdef DENIM
      tint*=1.+.249*courses.g+.071*flecks.r+.154*grain.b+.059*grain.g;
      shade-=.319*max(occlusion(uHandR,.058),occlusion(uHandL,.058));
      float under=1.-smoothstep(.69,.99,vP.y);
      shade*=.72+.28*under;
      relief=.268;rough=.883;sheen=.0034;
    #endif
    #ifdef SKIN
      shade-=.097*occlusion(uHead,.112);
      tint*=vec3(1.046,.972,.979)*(1.+.057*grain.y+.062*flecks.z+.036*courses.w);
      wrap=.239;relief=.079;rough=.576;sheen=.0184;ambientFix=.854;
    #endif
    #ifdef UPPER
      tint*=1.+.162*courses.y+.119*flecks.r+.084*grain.b;
      shade*=1.-.291*smoothstep(.047,.122,vP.y);
      relief=.211;rough=.59;sheen=.006;
    #endif
    #ifdef RUBBER
      tint*=1.+.162*courses.w+.166*flecks.w+.077*grain.b;
      shade*=.84+.16*smoothstep(0.,.01,vP.y);
      relief=.17;rough=.79;sheen=.0054;
    #endif
    // 纤维细节随衣片运动，远景由缩略层自然消失。
    vec3 crinkle=vec3(courses.w, .66*courses.x, courses.y)*relief;
    vec3 fine=normalize(n+crinkle);
    vec3 lit=ambient(fine,v,wrap)*ambientFix;
    float nv=sat(dot(fine,uPKey)*.74+.26);
    vec3 H=normalize(v+uPKey);
    float peak=beam(fine,H,.003+.103*rough*rough*rough*rough);
    vec3 specular=uPColor*nv*(.44*beam(fine,H,.073)+peak)*sheen;
    specular+=uPRim*f*sheen*(.57+.9*nv);
    vec3 result=(tint*lit+specular)*max(.216,shade);
    if(!gl_FrontFacing)result*=.27;
    gl_FragColor=vec4(gradeBody(max(vec3(0.),result)),1.);
    #include <colorspace_fragment>
 }`;function Lo(t,e){if(!e?.tonemapGLSL||!e?.uniforms?.uPGrade)return null;let r=xr(),i={uHead:{value:new Z},uHandL:{value:new Z},uHandR:{value:new Z},uCotton:{value:r}};for(let n of t){let o=n.userData.fabric.toUpperCase(),a=n.material,s=new de({name:"衣身 · "+n.userData.fabric,uniforms:{...e.uniforms,...i},vertexColors:!0,vertexShader:yr,fragmentShader:e.tonemapGLSL+wr,defines:{[o]:1},side:a.side,toneMapped:!1});n.material=s,a.dispose()}return{draw(n){let o=n.eyes.getWorldQuaternion(br);i.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(n.eyes.getWorldPosition(kr)),n.handL.getWorldPosition(i.uHandL.value),n.handR.getWorldPosition(i.uHandR.value)},dispose(){r.dispose()}}}var br=new De,kr=new Z;var ht=Math.PI,Wo=2*ht,Bo=new Z(0,1,0),oo=new Z(0,0,1),Mr=new Z(1,0,0),j=(t=0,e=0,r=0)=>new Z(t,e,r),Le=()=>new De,Se=(t,e)=>t.clone().sub(e),Be=t=>t.normalize(),oe=(t,e,r)=>t+(e-t)*r,zr=(t,e,r)=>t.clone().lerp(e,r),ft=t=>Math.max(0,Math.min(1,t)),qe=(t,e,r)=>Math.min(r,Math.max(e,t)),be=(t,e=0,r=1)=>{let i=ft((t-e)/(r-e));return i*i*(3-2*i)},Nt=(t,e,r,i,n)=>be(t,e,r)*(1-be(t,i,n)),_o=(t,e,r)=>Math.exp(-((t-e)*(t-e)/(r*r))),Ye=(t,e,r)=>Le().setFromEuler(new At(t,e,r,"YXZ")),Ze=(t,e)=>Le().setFromAxisAngle(t,e),je=(t,e)=>j().crossVectors(t,e),Ne=(t,e)=>Be(Se(e,t)),vt=(t,e)=>t.clone().addScaledVector(e,-t.dot(e)),Ro=t=>t-Math.floor(t),ze=(t,e=0)=>Number.isFinite(t)?t:e,ge=(t,e)=>{let r=t.clone().normalize(),i=vt(e,r);return i.lengthSq()<1e-7&&i.copy(vt(Math.abs(r.z)<.9?oo:Bo,r)),i.normalize(),Le().setFromRotationMatrix(new Tt().makeBasis(r,i,je(r,i)))},jt=(t,e)=>Le().setFromUnitVectors(t.clone().normalize(),e.clone().normalize()),$t=["index","middle","ring","pinky","thumb"],eo=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),to=1.108;function Oo(t,e,r,i,n){let o=Se(e,t),a=qe(o.length(),Math.abs(i-n)+.0012,i+n-44e-5);o.normalize();let s=(i*i-n*n+a*a)/(2*a),l=vt(r,o);return l.lengthSq()<1e-6&&(l=vt(Math.abs(o.x)>.9?oo:Mr,o)),{at:t.clone().addScaledVector(o,s).addScaledVector(l.normalize(),Math.sqrt(Math.max(0,i*i-s*s))),end:t.clone().addScaledVector(o,a)}}function Sr(t,e,r){let i={};for(let o of eo)i[o]=0;if(!eo.includes(t)||t==="idle")return i;let n=t==="strike"?Nt(e,.004,.241,.709,.995):t==="stagger"?Nt(e,0,.226,.501,1):Nt(e,0,.316,.689,1);return i[t]=n*r,i}function Pr(t,e,r,i,n,o,a,s=1){let l=t.sign,u=(s-1)/1.24,f=to*s,m=.557/s,h=.276,d=h-f*m,p,w,L;if(e<m)p=h-e*f,w=-.176*(1-be(e*s,.001,.112))+.47*be(e*s,.396,.557),L=0;else{let M=(e-m)/(1-m);p=oe(d,h,be(M))-f*(1-m)*(M-3*M*M+2*M*M*M),w=oe(.47,-.176,be(M,.117,.789))+.12*Math.sin(Math.PI*be(M,.012,.401)),L=(.076+.158*u)*Math.sin(ht*M)**(1.55-.25*u)}let A=Ye(w*r,.102*l+n*.069+a*l*.046,0),W=0,D=Math.sin(w*r),P=Math.cos(w*r);for(let M=0;M<t.sole.length;M+=2)W=Math.max(W,t.sole[M+1]*D-t.sole[M]*P);let T=w<0?-.058:.179,z=j(0,-t.height,T),g=T-z.applyQuaternion(A).z,k=l<0?o*.139:o*.018;return{at:j(l*(oe(.131,.092,r)+.054*a),W+L*r,oe(-l*.035,p,r)+g-.017*r-k+l*a*.089),rot:A,lift:L*r,ground:W,u:e,dist:p}}function Tr(t){if(!t?.isObject3D||!["ji","nan"].includes(t.userData?.actor)||![1,2,3,4].includes(t.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let e={},r=[];if(t.traverse(a=>{a.isBone&&a.userData.bodyJoint&&(e[a.userData.bodyJoint]={node:a,rest:j(),pos:j(),rot:Le(),offset:a.position.clone(),tip:j().fromArray(a.userData.tip)}),a.isSkinnedMesh&&r.push(a)}),Object.keys(e).length!==[0,52,64,66,66][t.userData.bodySpec]||r.length!==5)throw Error("缺少人物衣片或肢体骨。");let i=a=>{if(a.done)return;let s=e[a.node.parent?.userData.bodyJoint];s&&(i(s),a.parent=s),a.rest.copy(a.offset),s&&a.rest.add(s.rest),a.pos.copy(a.rest),a.done=!0};Object.values(e).forEach(i);let n={},o=r.find(a=>a.userData.fabric==="Rubber").geometry.attributes.position;for(let a of["l","r"]){let s=a==="l"?1:-1,l=e["thigh_"+a],u=e["calf_"+a],f=e["foot_"+a],m=e["upperarm_"+a],h=e["lowerarm_"+a],d=e["hand_"+a],p=e["middle_01_"+a].rest,w=Ne(d.rest,p),L=Ne(e["pinky_01_"+a].rest,e["index_01_"+a].rest),A=Be(je(w,L)).multiplyScalar(s),W=je(w,A).normalize(),D=Ne(m.rest,h.rest),P=Ne(h.rest,d.rest),T=t.userData.bends||1,z=[];for(let R=1;R<T;R++){let M=R/T,_=ge(zr(D,P,M),Se(P,D));z.push({node:e["arc"+R+"_"+a],t:M,inverse:_.invert()})}let g=$t.slice(0,4).map(R=>[1,2,3].map(M=>{let _=e[R+"_0"+M+"_"+a],X=Ne(_.rest,_.tip);return ge(X,je(X,A)).invert()})),k=[];for(let R=0;R<o.count;R++){let M=o.getX(R),_=o.getY(R),X=o.getZ(R);M*s>0&&_<.021&&k.push(_-f.rest.y,X-f.rest.z)}n[a]={sign:s,arc:z,digitFrames:g,band:t.userData.elbowLength||0,wrist:e["wrist_"+a],sole:k,height:f.rest.y,L1:u.offset.length(),L2:f.offset.length(),leg:l,shin:u,ankle:f,toe:e["ball_"+a],clav:e["clavicle_"+a],upper:m,lower:h,hand:d,upperDir:D,sleeve:e["sleeve_"+a],twist:e["twist_"+a],A:h.offset.length(),B:h.rest.distanceTo(d.rest),basisA:ge(D,P).invert(),basisB:ge(P,D).invert(),basisPalm:ge(w,L).invert(),across:L,palmDir:w,palmN:A,bendAxis:W}}if(t.userData.grip){let a=t.userData.grip;Object.assign(n.r,{phoneQ:Le().fromArray(a.q),phoneP:j().fromArray(a.center),grip:a.joints.map(s=>Le().fromArray(s))})}for(let a of r)a.boundingSphere=new Pt(j(0,.87,.005),1.09),a.castShadow=!0,a.receiveShadow=!0;return{b:e,feet:n,meshes:r}}function we(t,e,r){let i=t.parent;i?(t.pos.copy(t.offset).applyQuaternion(i.rot).add(i.pos),t.node.quaternion.copy(i.rot).invert().multiply(e)):(t.pos.copy(r||t.rest),t.node.position.copy(t.pos),t.node.quaternion.copy(e)),t.rot.copy(e)}function Je(t,e){let r=t.parent;t.pos.copy(t.offset).applyQuaternion(r.rot).add(r.pos),t.rot.copy(r.rot).multiply(e),t.node.quaternion.copy(e)}function Ae(t,e,r){let i=new Lt;return i.name="ji_anchor_"+r,i.position.copy(e),t.add(i),i}function Ar(t,e){let r=t.leg.offset.clone().applyQuaternion(t.leg.parent.rot).add(t.leg.parent.pos),i=j(.13*t.sign,.006,1).applyQuaternion(e.rot),{at:n,end:o}=Oo(r,e.at,i,t.L1,t.L2);we(t.leg,jt(t.shin.offset,Se(n,r))),we(t.shin,jt(t.ankle.offset,Se(o,n))),we(t.ankle,e.rot),Je(t.toe,Le())}function Lr(t,e,r,i){let n=r.angleTo(i),o=t.band/Math.max(1e-6,Math.tan(.5*n)),a=Be(vt(i,r));for(let{node:s,t:l,inverse:u}of t.arc){let f=l*n,m=e.clone().addScaledVector(r,-t.band+o*Math.sin(f)).addScaledVector(a,o*(1-Math.cos(f))),h=r.clone().multiplyScalar(Math.cos(f)).addScaledVector(a,Math.sin(f)),d=ge(h,Se(i,r)).multiply(u);s.offset.copy(m).sub(t.upper.pos).applyQuaternion(t.upper.rot.clone().invert()),s.node.position.copy(s.offset),we(s,d)}}var qt={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Eo=ht/180;function _r(t,e,r,i,n,o){let a=t.digitFrames[i][e-1],s=t.palmDir.clone().applyQuaternion(Ze(t.palmN,r*o*Eo)),l=je(s,t.palmN).normalize();return s.applyQuaternion(Ze(l,n*Eo)),ge(s,l).multiply(a)}function Fo(t,e,r,i){let{phase:n,g:o,walk:a,wave:s,clock:l,twist:u,strike:f,knock:m,follow:h}=i,d=r==="l",p=e.sign,w=d?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,L=o.guard+.56*o.stagger,A=ft(w+.56*L),D=(i.nan?1:0)*(d?-.023:.027)+(.081*A+.028*o.stagger)+a*.021*Math.sin(s-ht*.4)*p,P=d?-.045*o.guard:.059*o.listen-.22*o.point-.245*f-.085*o.phone-.133*o.knock;Je(e.clav,Ye(.012,p*P,p*D));let T=e.upper.offset.clone().applyQuaternion(e.clav.rot).add(e.clav.pos),z=Math.sin(l*1.61+p*.49)*.006,g=-p*a*Math.cos(s-.012),k=j(p*(.093+.018*a+.0039*Math.sin(.98*l)+.003*p),-.452+z*.26+.059*g*g+.004*p,.069+z+g*.174+.019*p-.009*p*Math.cos(l*.937)).add(T);i.run>0&&(k.y+=i.run*(.193+.057*g),k.z+=i.run*(.108+.046*g)),i.nan&&(k.z+=d?.027:-.021,k.y+=d?.017:-.001,k.x+=p*(d?.011:.006)),k.x=p*Math.max(p*k.x,.267+.029*a+.019*L);let R=ge(j(.041*p,-1,.058+g*.23+.046*p),j(.16*p,.046,1)).multiply(e.basisPalm),M=j(.457*p,-.24,-.911),_=(v,B,E,O,$,ee,U)=>{v<=0||(k.lerp(T.clone().add(j(B*p,E,O)),v),R.slerp(ge(j(...$),j(...ee)).multiply(e.basisPalm),v),M.lerp(j(...U),v))};if(d?(_(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),_(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),_(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),_(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(_(o.point,-.066,-.327+.013*Math.sin(Wo*n),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),_(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),_(o.phone,.026,-.176+.019*Math.sin(n*ht),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),_(o.knock,-.041,-.335-.062*m,.237+.023*m,[.194,-.151-.244*m,.935],[.096,.931,.223],[-.779,-.93,-.662]),_(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),_(o.strike,-.136+.078*f,-.113+.103*f-.114*h,.219+.226*f,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),_(o.stagger,.123,-.097-.126*n,.217,[-.32*p,.75,.611],[-.75*p,-.03,.417],[p,-.916,-.64]),d||(k.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),k.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!d&&o.knock>0){let v=i.contact,B=j(v.x-.00236,v.y+.11698+.087*(1-m),v.z-.13186-.021*(1-m)),E=4*o.knock*(1-o.knock);k.lerp(B,o.knock),k.x-=.041*E,k.y+=.055*E,k.z+=.038*E,M.lerp(j(-.94,-.66,-.49),o.knock)}if(i.sit>0){let v=i.bite,B=be(v,.04,.98),E=j(oe(-.154,-.145,B),oe(.887,1.097,B),oe(.239,.204,B)),O=j(.159,.856,.304);k.lerp(d?O:E,i.sit),M.lerp(j(.94*p,-.88,-.315),i.sit);let $=d?j(-.5,-.34,.862):j(.87,.23,.37);R.slerp(ge($,j(.02,.91,.12)).multiply(e.basisPalm),i.sit)}let X=Se(k,T),q=X.length(),H=e.A+e.B-.011;q>H-.018&&k.copy(T).addScaledVector(X,(H-.018+.018*Math.tanh((q-H+.018)/.018))/q);let{at:b,end:J}=Oo(T,k,M,e.A,e.B),V=Ne(T,b),Q=Ne(b,J),c=ge(V,Q).multiply(e.basisA),x=ge(Q,V).multiply(e.basisB),C=Be(e.palmDir.clone().applyQuaternion(R)),F=Be(vt(e.across.clone().applyQuaternion(x),Q)),I=jt(Q,C),y=-p*(.478+.136*a-.037*Math.sin(l*1.42));d?(y=oe(y,1.304,o.guard),y=oe(y,-.533,o.strike),y=oe(y,1.184,o.stagger),y=oe(y,.987,o.support)):(y=oe(y,.683,o.point),y=oe(y,-.62,o.listen),y=oe(y,.41-.12*m,o.knock),y=oe(y,.86,o.guard),y=oe(y,-.506-.795*f,o.strike),y=oe(y,-1.223,o.stagger),y=oe(y,.215,o.phone));let Y=.523+.336*(d?0:o.strike)+.133*o.support+(d?0:.19*o.listen),ce=I.angleTo(Le());ce>Y&&I.slerp(Le(),1-Y/ce);let Me=ge(Q,F).multiply(e.basisPalm);if(R=I.multiply(Ze(Q,y)).multiply(Me),!d&&o.knock>0){let v=ge(j(.007,-.351+.12*(1-m),.936),j(.997,.019,-.023)).multiply(e.basisPalm);R.slerp(v,o.knock),y=oe(y,-1.037,o.knock)}if(!d&&e.phoneQ&&o.phone>0){let v=Be(j(.289,.678+.093*Math.cos(n*ht),-.793)),B=Be(je(Bo,v)),E=Be(je(v,B)),O=ge(B,E).multiply(Ze(oo,.196)).multiply(e.phoneQ.clone().invert());R.slerp(O,o.phone),y=oe(y,.31,o.phone)}if(we(e.upper,c),we(e.lower,x),we(e.twist,Ze(Q,y*.839).multiply(x)),we(e.hand,R),e.sleeve){let B=jt(e.upperDir.clone().applyQuaternion(e.clav.rot),V).multiply(e.clav.rot).slerp(c,.147);we(e.sleeve,B)}Lr(e,b,V,Q),e.wrist&&we(e.wrist,e.twist.rot.clone().slerp(R,.5));let re=d?o.support:o.phone,ve=d?.132*o.guard:.029*o.knock+.59*o.point,S=.72*o.guard+.59*o.strike+.83*o.stagger+(d?.38*o.support:.62*o.listen);for(let v=0;v<5;v++){let B=$t[v],E=d?"guard":"cover";for(let O=1;O<=3;O++){let $=t[B+"_0"+O+"_"+r];if(v===4){let ee=Ne($.rest,$.tip),U=e.palmDir.clone().multiplyScalar(.88).addScaledVector(e.palmN,.26).addScaledVector(e.across,-.17),N=Be(je(ee,U)),ue=(.217+.084*ve+.086*re-.113*S)*[0,.36,.69,.87][O],se=Ze(N,ue);O===1&&se.premultiply(Ze(e.palmDir,p*(-.121+.056*re+.046*S-.316*ve+.069*o.knock))),Je($,se)}else{let ee=qt.idle[v][O]+1.46*Math.sin(l*1.521+v*.69+p*.41)*(.42+.21*O)+1.17*a,U=qt.idle[v][0]+.36*Math.sin(l*.831+v*.913+p),N=(se,ae)=>{if(!ae)return;let ne=be(ae,.021*(O-1)+.014*v,.847+.032*O+.018*v);ee=oe(ee,qt[se][v][O],ne),U=oe(U,qt[se][v][0],be(ae))};d?N("support",o.support):(N("point",o.point),N("listen",o.listen),N("knock",o.knock),N("phone",o.phone),N("phone",.75*i.sit)),N(E,o.guard),N(d?"cover":"strike",o.strike),N("stagger",o.stagger);let ue=_r(e,O,p,v,ee,U);we($,e.hand.rot.clone().multiply(ue))}}}let G=i.phoneHeld?1:be(o.phone,.037,.917);if(e.grip&&G>0)for(let v=0;v<5;v++)for(let B=1;B<=3;B++){let E=t[$t[v]+"_0"+B+"_"+r];Je(E,E.node.quaternion.clone().slerp(e.grip[3*v+B-1],G))}}function Do(t,e=null){let{b:r,feet:i,meshes:n}=Tr(t),o=r.spine_03,a=r.pelvis,s=j().fromArray(t.userData.headOrigin),l=Ae(o.node,Se(s,o.rest),"neck");e?.root&&l.add(e.root);let u={eyes:Ae(l,j(),"eyes"),neck:l,chest:Ae(o.node,Se(j(0,1.271,.081),o.rest),"chest"),pelvis:Ae(a.node,j(),"pelvis")};for(let z of["l","r"]){let g=i[z],k=z.toUpperCase();u["hand"+k]=Ae(g.hand.node,g.palmDir.clone().multiplyScalar(.065),"hand"+k),u["wrist"+k]=Ae(g.hand.node,j(),"wrist"+k),u["sole"+k]=Ae(g.ankle.node,j(0,-g.height,0),"sole"+k),u["knock"+k]=Ae(r["middle_03_"+z].node,Se(r["middle_03_"+z].tip,r["middle_03_"+z].rest).add(j(.00228*g.sign,.00218,63e-5)),"knock"+k),u["index"+k]=Ae(r["index_03_"+z].node,Se(r["index_03_"+z].tip,r["index_03_"+z].rest),"index"+k)}i.r.phoneP&&(u.phoneR=Ae(i.r.hand.node,i.r.phoneP,"phoneR"),u.phoneR.quaternion.copy(i.r.phoneQ));let f=Lo(n,e),m=j(0,-.076,-.09),h=0,d=0,p=0,w=0,L=null,A=!1;function W(z=0,g={}){if(A)return;let k=qe(ze(z),0,.1);h=Number.isFinite(g.clipTime)?g.clipTime:h+k;let R=qe(ze(g.speed),-3.2,3.2),M=qe(ze(g.turn),-2.62,2.62),_=g.snap===!0||!L?1:1-Math.exp(-k*16.2);p=oe(p,be(Math.abs(R),.037,.97),_),w=oe(w,qe(M*.465,-1,1),_),d=ze(g.travel,d+R*k);let X=Ro(d/to),q=X*Wo,H=ft(ze(g.phase,.48)),b=Sr(g.gesture||"idle",H,ft(ze(g.weight,1))),J=b.guard+.673*b.strike+.36*b.stagger,V=Nt(H,.176,.48,.506,.916)*b.strike,Q=_o(H,.525,.087)*b.knock,c=_o(H,.722,.156)*b.strike,x=g.calm===!0?.19:1,C=(Math.sin(h*1.582)+.242*Math.sin(h*3.012+.315))*x,F=.041*b.guard+.116*b.point+.213*b.knock+.172*b.support+.119*V-.098*b.stagger+.061*b.phone,y=(t.userData.actor==="nan")*(1-p)*(1-Math.min(1,eo.reduce((ae,ne)=>ae+b[ne],0))),Y=y*.014+.0078*Math.sin(h*.758)*x-.021*p*Math.sin(q+.391),ce=y*-.091+p*.107*Math.cos(q)-.185*b.point-.098*b.knock-.057*b.phone+.136*b.guard-.073*b.strike+.271*V-.14*b.stagger,Me=Ye(.018*p,.072*p*Math.cos(q)+.33*ce+.066*w,.032*p*Math.sin(q)-Y*.43),re=ft(ze(g.seated,0)),ve=ft(ze(g.bite,0)),S=qe(ze(g.strideScale,1),1,2.24),G=(S-1)/1.24*p,v=a.rest.clone();v.x+=Y+.026*b.guard-.036*V-.019*b.knock,v.y+=G*(.014-.027*Math.cos(2*q-1.44)),v.y-=.012+.019*p+.0076*p*Math.cos(q*2)-.0019*C+.069*J+.065*b.knock+.042*b.support+.05*b.stagger,v.z+=.021*Math.cos(h*.853)*x*(1-p)-.048*b.guard-.111*b.stagger+.056*V-.026*b.knock;for(let ae of["l","r"]){let ne=i[ae],ie=Pr(ne,Ro(X+(ae==="r"?.5:0)),p,ne.sign,w,b.stagger,J,S);re>0&&ie.at.lerp(j(ne.sign*.146,ne.height,.367),re),ne.goal=ie;let me=ne.leg.offset.clone().applyQuaternion(Me),Mt=v.x+me.x-ie.at.x,no=v.z+me.z-ie.at.z,fr=Math.sqrt(Math.max(0,(ne.L1+ne.L2-.0017)**2-Mt*Mt-no*no));v.y=Math.min(v.y,ie.at.y+fr-me.y)}re>0&&(v.y=oe(v.y,.546+.002*C,re),v.z=oe(v.z,-.011+.011*ve,re)),we(a,Me,v);for(let ae of["l","r"])Ar(i[ae],i[ae].goal);let B=qe(ze(g.lookYaw),-1.27,1.27),E=qe(ze(g.lookPitch),-.497,.682),O=y*.033+B*.298+w*.116+.039*Math.sin(h*.72)*x,$=F+.12*G+re*(.185-.065*ve)+.034*p-.011*C+.34*E,ee=-1.78*ce,U=y*-.034-.021*b.point+.069*b.listen+.037*b.knock+.051*b.phone+.11*b.stagger-.048*b.strike;Je(r.spine_01,Ye(.31*$,.28*ee,-.34*Y)),Je(r.spine_02,Ye(.33*$,.32*ee+.31*O,.41*U-.38*Y)),Je(o,Ye(.36*$,.4*ee+.69*O,.59*U-.61*Y));let N=Ye(.65*E-.46*F+.016*Math.sin(1.41*h)*x+.086*b.phone+.058*b.knock,B*.703+.072*w-.31*ce+.032*Math.sin(.987*h+1.6)*x,-.54*U+.019*Math.sin(.874*h+.916)*x);u.eyes.position.copy(m).negate().applyQuaternion(N).add(m),u.eyes.quaternion.copy(N),e?.poseNeck?.(N);let ue=Array.isArray(g.contact)&&g.contact.length===3&&g.contact.every(Number.isFinite)?j(...g.contact):j(-.183,.745,.409),se={phase:H,g:b,sit:re,bite:ve,run:G,contact:ue,phoneHeld:g.phoneHeld===!0,nan:t.userData.actor==="nan",walk:p,wave:q,clock:h,twist:ce,strike:V,knock:Q,follow:c};return Fo(r,i.l,"l",se),Fo(r,i.r,"r",se),t.updateWorldMatrix(!0,!1),t.updateMatrixWorld(!0),f?.draw(u),L={clock:h,sit:re,bite:ve,walk:p,phase:H,action:g.gesture||"idle",stance:J,travel:d,impact:Math.max(V,Q),stride:to*S,contactL:i.l.goal.lift<3e-4,contactR:i.r.goal.lift<3e-4},L}function D(z={}){e?.setLight?.(z)}function P(){if(!A){A=!0,e?.root?.parent===l&&e.root.removeFromParent();for(let z of Object.values(u))z.removeFromParent();f?.dispose();for(let z of n)z.geometry.dispose(),z.material.dispose(),z.skeleton.dispose();t.removeFromParent()}}let T={root:t,anchors:u,head:e,update:W,setLight:D,dispose:P,get state(){return L}};return W(),T}var Vo=`
uniform vec3 uCentre,uHinge;
uniform float uHalf,uBent,uPixelGain,uBare;
uniform vec4 uTurn,uAct,uTalk;
uniform vec2 uGaze;
uniform float uDirected;
uniform mat3 uEyeA,uEyeB;
varying vec3 vP,vW,vN,vOrigin;
varying vec4 vSK,vAX;
#if defined(SKIN)||defined(SHIRT)
 attribute vec4 _lt,_wk;
 attribute vec2 _uv;
 varying vec4 vLight,vWarm;
 varying vec2 vUV;
#endif
#ifdef VOLUME
 varying vec3 vLocalEye;
#else
 attribute vec4 _sk;
#endif
#if !defined(VOLUME)&&!defined(SHIRT)&&!defined(TEETH)
 attribute vec4 _ax;
#endif
#ifdef SKIN
 attribute vec4 _ne,_ex,_sh,_jw,_bk,_bw,_ro,_sm;
 varying vec2 vLid;
#endif
#ifdef BROW
 attribute vec4 _mw;
#endif
vec3 rotateQ(vec3 p,vec4 q){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
vec3 eyeMotion(vec3 p){
  vec2 c=cos(uGaze),s=sin(uGaze);
  p.yz=mat2(c.y,-s.y,s.y,c.y)*p.yz;
  p.xz=mat2(c.x,-s.x,s.x,c.x)*p.xz;
  return p;
}
void main(){
 vec3 p=uCentre+position*uHalf;
 vec3 local=p, n=normal;
 float arm=1.;
 vAX=vec4(0.);
 vSK=vec4(0.);
 #ifndef VOLUME
 vSK=_sk;
 #endif
 #if !defined(VOLUME)&&!defined(SHIRT)&&!defined(TEETH)
 vAX=_ax;
 #endif
 #if defined(SKIN)||defined(SHIRT)
 vLight=_lt;
 vWarm=_wk;
 vUV=_uv;
 #endif
 #ifdef SKIN
  float transfer=p.y<-.043?uAct.w:uBare;
  vLight.rgb*=exp2(1.5*_ro.w*transfer);
  vWarm.rgb*=exp2(1.5*_sm.w*transfer);
  p+=_ne.xyz*.127*(1.-uBent);
  n=normalize(mix(_ex.xyz,n,uBent));
  arm=clamp(mix(_ex.w,_ne.w,uBent),0.,1.);
  vLid=vec2(_bk.w,_bw.w);
  p+=_bk.xyz*(.007*uAct.x)+_bw.xyz*(.006*uAct.y);
  float lobe=abs(p.x-.00064);
  float thickness=(.000947-.000391*smoothstep(.013,.023,lobe))*(.47+.53*smoothstep(.04,.68,clamp(_jw.w*1.054,0.,1.)));
  float lip=_sh.w;
  vec3 seal=vec3(-.000083*sign(p.x-.00064)*exp(-pow(abs(lobe-.016)/.009,2.))*abs(lip),
      thickness*(.746*max(-lip,0.)-.42*max(lip,0.)),.000128*abs(lip));
  p+=seal*uAct.z+_jw.xyz*(.012*uAct.w);
  n=normalize(mix(n,_sh.xyz,uAct.w));
  p+=_ro.xyz*(.005*uTalk.x)+_sm.xyz*(.004*uTalk.y);
 #endif
 #ifdef SKIN
  float wing=smoothstep(.14,.74,vLid.x)*(1.-smoothstep(.46,.91,vLid.y));
  vec3 cover=normalize((p-vec3(sign(p.x)*.03226,-.00061,.00087))*vec3(.61,.92,1.));
  n=normalize(mix(n,cover,wing*uAct.x*.79));
 #endif
 #ifdef SHIRT
  arm=_uv.y*uBent;
 #endif
 #if defined(EYE)||defined(TEAR)
  if(_sk.a<.45){
     float side=sign(p.x);
     vec3 centre=vec3(side*.03226,-.00063+.00015*side,.00086+.00003*side);
     mat3 turn=side<0.?uEyeA:uEyeB;
     // Neutral gaze is already evaluated into vertices. Apply the measured relative eye pivot once.
     vec3 offset=p-centre;
     p=centre+eyeMotion(mix(offset,turn*offset,uDirected));
     n=eyeMotion(mix(n,turn*n,uDirected));
  }
 #endif
 #ifdef TEETH
   float tongue=step(.76,_sk.a);
   p.y-=tongue*(.00086*uAct.w-.00059*uTalk.x);
   p.z+=tongue*(-.00042*uAct.w+.00077*uTalk.x);
 #endif
 #if defined(HAIR)||defined(BROW)||defined(VOLUME)
  vec3 observer=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz*uHalf+uCentre;
  observer=rotateQ(observer-uHinge,vec4(-uTurn.xyz,uTurn.w))+uHinge;
 #endif
 #ifdef VOLUME
  vLocalEye=observer;
 #endif
 #if defined(HAIR)||defined(BROW)
   vec3 original=vec3(0.,0.,1.);
   #ifdef HAIR
    original=normalize(p-vec3(.0,-.006,-.076));
   #endif
   float halfWidth=max(.00001,_ax.y*.00025);
   p-=normalize(cross(original,n)+vec3(.00001))*halfWidth*_ax.x;
   #ifdef BROW
    float amount=_sk.a<.37?uAct.y:(_sk.a<.63?uAct.x:uAct.w);
    p+=_mw.xyz*.012*amount;
   #endif
   float minWidth=uPixelGain*distance(p,observer)*.695;
   float expand=max(minWidth,halfWidth);
   vAX.w*=min(1.,halfWidth/expand*1.16);
   p+=normalize(cross(observer-p,n)+vec3(.00001))*expand*_ax.x;
 #endif
 vec4 rot=normalize(mix(vec4(0.,0.,0.,1.),uTurn,arm));
 vP=p;vOrigin=local;
 p=uHinge+rotateQ(p-uHinge,rot);
 n=rotateQ(n,rot);
 vec4 wp=modelMatrix*vec4((p-uCentre)/uHalf,1.);
 vW=wp.xyz;
 vN=normalize(mat3(modelMatrix)*n);
 gl_Position=projectionMatrix*viewMatrix*wp;
}`;var Ct=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,Rr={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function qo(t,e){let r={uPGrade:{value:e},uPKey:{value:new t.Vector3},uPColor:{value:new t.Vector3},uPAmbient:{value:new t.Vector3},uPRim:{value:new t.Vector3},uPExposure:{value:1}};function i(n={}){let o=(a,s)=>{let l=n[a]??Rr[a];l?.isVector3?s.value.copy(l):l?.isColor?s.value.set(l.r,l.g,l.b):s.value.fromArray(l)};o("key",r.uPKey),r.uPKey.value.normalize(),o("color",r.uPColor),o("ambient",r.uPAmbient),o("rim",r.uPRim),r.uPExposure.value=n.exposure??1}return i(),{uniforms:r,setLight:i}}var No=Ct+`
uniform vec4 uAct,uTalk;
uniform float uRig,uClay,uBent;
uniform highp sampler3D uBaseNoise;
varying vec3 vP,vW,vN,vOrigin;
varying vec4 vSK,vAX;
#if defined(SKIN)||defined(SHIRT)
 varying vec4 vLight,vWarm;
 varying vec2 vUV;
#endif
#ifdef SKIN
 varying vec2 vLid;
 uniform sampler2D uCropped;
#endif
#ifdef VOLUME
 varying vec3 vLocalEye;
 uniform highp sampler3D uDensity,uSkip;
 uniform float uVScale;
 uniform vec3 uLow,uHigh;
#endif
#ifdef EYE
 uniform sampler2D uEyePigment;
#endif
float sat(float t){return clamp(t,0.,1.);}
float sq(float t){return t*t;}
vec3 lin(vec3 a){return a*(a*(a*.305306+.682171)+.012523);}
float peak(vec3 n,vec3 d,float w){
 float a=1.-max(0.,dot(n,normalize(d)));
 return sq(w/(a+w));
}
float pane(vec3 p,vec3 r,vec3 d,vec2 size,float rough){
 vec3 normal=normalize(vec3(0.,-.026,-.052)-d);
 float nd=dot(r,normal);
 vec3 up=normalize(cross(cross(normal,vec3(0.,1.,0.)),normal));
 vec3 right=cross(up,normal);
 vec3 delta=p+r*dot(d-p,normal)/min(-.001,nd)-d;
 vec2 uv=abs(vec2(dot(delta,right),dot(delta,up)))-size*.5;
 vec2 q=max(vec2(0.),uv);
 return smoothstep(.01,.26,-nd)*sq(rough/(rough+dot(q,q)));
}
vec3 studio(vec3 p,vec3 r,float rough){
 float spread=.000022+sq(rough)*.018;
 if(uRig>1.5){
   float top=pane(p,r,vec3(-.181,.568,.466),vec2(.80,1.13),spread);
   float side=pane(p,r,vec3(.628,.115,.180),vec2(1.24,1.32),spread);
   float table=pane(p,r,vec3(-.09,-.331,.307),vec2(.74,.57),spread);
   float line=pane(p,r,vec3(-.361,.588,.091),vec2(.464,.803),spread);
   float edge=pane(p,r,vec3(.137,.39,-.417),vec2(.63,.75),spread);
   float catchLight=pane(p,r,vec3(.159,-.027,.501),vec2(.077,.041),spread);
   return vec3(1.,.91,.83)*(4.6*top+3.41*edge+.48*table)+vec3(.76,.88,1.)*(.45*side+1.89*line+5.07*catchLight);
 }
 if(uRig>.5){
   float top=pane(p,r,vec3(-.325,.345,.501),vec2(.56,.844),spread);
   float side=pane(p,r,vec3(.51,.168,.227),vec2(.436,.783),spread);
   float edge=pane(p,r,vec3(.349,.213,-.351),vec2(.285,.495),spread);
   float line=pane(p,r,vec3(.101,-.066,.593),vec2(.055,.071),spread);
   return vec3(1.,.916,.836)*4.21*top+vec3(.724,.861,1.)*(2.42*side+4.1*edge)+vec3(4.13*line);
 }
 return uPColor*peak(r,uPKey,.003+spread)*4.71+uPRim*(2.66*peak(r,vec3(-.472,.265,-.855),.015+spread)+1.43*peak(r,vec3(.322,.7,.471),.004+spread))+uPAmbient*max(0.,r.y)*.36;
}
vec3 fill(vec3 n,vec3 v,float wrap){
 float d=sat((dot(n,uPKey)+wrap)/(1.+wrap));
 float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
 return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
}
#if defined(HAIR)||defined(VOLUME)
uniform mat4 modelMatrix;
uniform vec4 uTurn;
vec3 fibreNormal(vec3 p){
 vec3 n=(p-vec3(0.,-.008,-.076))/vec3(.086,.127,.108);
 n+=2.*cross(uTurn.xyz,cross(uTurn.xyz,n)+uTurn.w*n);
 return normalize(mat3(modelMatrix)*n);
}
vec3 fibreTone(vec3 p,vec3 v,float coat){
 vec3 n=fibreNormal(p);
 vec3 r=reflect(-v,n);
 vec3 light=fill(n,v,.41);
 float h=peak(r,uPKey,.124);
 float edge=sq(1.-sat(abs(dot(n,v))));
 float crown=smoothstep(.065,.106,p.y);
 vec3 diffuse=vec3(.0051,.0062,.0102)*(.44+.81*light);
 float f=peak(r,normalize(vec3(-.23,.97,.27)),.145);
 return diffuse+vec3(.0098,.0101,.0108)*(.59*h+1.13*edge+.62*crown*f)*coat;
}
#endif
void main(){
 vec3 n=normalize(vN),v=normalize(cameraPosition-vW),p=vP;
 vec3 r=reflect(-v,n);
 float fr=pow(1.-sat(dot(n,v)),4.);
 float alpha=1.;
 vec3 a=lin(vSK.rgb),col=vec3(.03);
 #if defined(SKIN)||defined(SHIRT)
  vec3 cool=vWarm.rgb*vWarm.rgb*2.;
  vec3 warm=vLight.rgb*vLight.rgb*2.;
  bool booth=uRig>.5;
  col=uRig>1.5?warm:cool;
  vec3 raw=texture(uBaseNoise,vOrigin*16.33).xyz-.5;
 #endif
 #ifdef SKIN
   // Separate the radiosity field, skin pigment, roughness, wet border and micro-normal relief.
   vec3 mid=(cool+warm)*.5;
   vec3 illum=mid/max(a,vec3(.018));
   float ao=sat(dot(illum,vec3(.285,.56,.155))*.903);
   float moist=vLight.a;
   float lips=vAX.x,orbit=vAX.y;
   float relief=vWarm.a;
   float nose=vAX.z,inLip=vAX.w;
   float rough=vSK.a;
   if(!booth){
     // The standing shoulder is not beneath the raised shirt used by the seated actor.
     float collar=(1.-uBent)*(1.-smoothstep(-.169,-.102,vOrigin.y))*(1.-smoothstep(-.099,-.05,vOrigin.z));
     float behind=(1.-uBent)*(1.-smoothstep(-.148,-.084,vOrigin.z))*(1.-smoothstep(-.077,-.04,vOrigin.y));
     float freeNeck=max(collar,behind);
     ao=mix(ao,.83,freeNeck);
     float side=sat(.21+.79*ao);
     vec3 albedo=a*vec3(.991,1.018,1.031);
     vec3 sky=fill(n,v,.256);
     vec3 bounce=albedo*(sky*(.27+.73*side)+uPAmbient*vec3(.229,.093,.06)*side);
     col=mix(bounce,mid,.221*(1.-freeNeck));
     float mandible=smoothstep(-.143,-.108,vOrigin.y)*(1.-smoothstep(-.108,-.06,vOrigin.y));
     col+=uPRim*vec3(.074,.044,.036)*mandible*fr*(.24+.76*side);
     col*=1.-.81*max(nose,inLip);
   }
   float mouthShade=smoothstep(.25,.93,inLip);
   col*=1.-.61*mouthShade;
   float inner=(1.-smoothstep(.0145,.0217,vOrigin.z))*(1.-smoothstep(.014,.025,abs(vOrigin.x-.00064)))*(1.-smoothstep(.010,.016,abs(vOrigin.y+.071)));
   col+=vec3(.0142,.00271,.00184)*inner*(.48+.57*uAct.w);
   float crease=smoothstep(.44,.89,orbit);
   // The eyelid rotates downwards, exposing normally shaded skin above the wet line.
   float wing=smoothstep(.06,.68,vLid.x);
   vec3 closedLight=.54*fill(n,v,.34)+uPAmbient*.41+vec3(.126,.099,.087);
   float fold=1.-.64*smoothstep(.38,.91,vLid.y);
   vec3 lidColor=a*closedLight*vec3(.95,.89,.89)*fold;
   col=mix(col,lidColor,sat(uAct.x*(.37*crease+.65*wing)));
   // Pores sit in the material. The low-frequency pigment remains on the original surface.
   vec3 micro=texture(uBaseNoise,vOrigin*52.71).xyz-.5;
   vec3 pores=texture(uBaseNoise,vOrigin*88.42).xyz-.5;
   float grooves=texture(uBaseNoise,vOrigin*vec3(56.8,8.83,7.52)).x-.5;
   vec3 variation=(.052*raw+.104*micro+.187*pores)*relief;
   variation.x+=grooves*lips*.142;
   vec3 nm=normalize(n+variation);
   float side=sat(dot(nm,uPKey)*.7+.3);
   float diff=dot(nm-n,uPKey);
   vec3 pigment=texture(uBaseNoise,vOrigin*vec3(8.44,6.97,9.23)).xyz-.5;
   col*=1.+.096*raw.x+relief*(.162*micro.x+.087*pores.y)+diff*.517;
   col*=vec3(1.)+vec3(.043,.067,.079)*pigment.x+vec3(.08,.071,.069)*pigment.y;
   float glaze=smoothstep(.16,.89,lips);
   col+=vec3(.015,.0036,.0041)*glaze*(.37+.63*sat(dot(n,v)))*(1.-mouthShade);
   col+=vec3(.0031,.00078,.00048)*raw.z;
   vec3 h=normalize(uPKey+v);
   float smoothR=clamp(rough+.089*micro.z,.23,.76);
   float shine=peak(nm,h,.0059+.16*sq(sq(smoothR))+.005*moist);
   float breadth=peak(nm,h,.061);
   vec3 spec=uPColor*(.039*shine*(1.+.64*moist)+.013*breadth)*side;
   vec3 fillHalf=normalize(vec3(.73,.226,.556)+v);
   float fillLight=peak(nm,fillHalf,.0175)*sat(dot(nm,normalize(vec3(.73,.226,.556))));
   spec+=uPRim*(.035*fillLight+.014*peak(nm,fillHalf,.084))*(.51+.49*ao);
   float rightRim=pow(sat(dot(nm,normalize(vec3(.844,.274,-.472)))),2.);
   spec+=uPRim*rightRim*(.17+.38*fr)*(.19+.81*ao);
   float sclatter=fr*sat(dot(-uPKey,n)*.5+.5);
   spec+=uPRim*fr*(.023+.043*side);
   spec*=sat(.19+.81*ao)*(1.-.93*mouthShade)*(1.-.94*nose);
   col+=spec+vec3(.019,.006,.003)*sclatter*ao;
   // Eye contact is carried by the artist's signed lid loops. It follows blink and head motion.
   float closure=smoothstep(.49,.956,uAct.x);
   float upperLine=smoothstep(.72,.885,vLid.x)*smoothstep(.15,.535,vLid.y);
   float lowerLine=smoothstep(.72,.928,-vLid.x)*smoothstep(.25,.69,vLid.y);
   float touch=sat(upperLine+.67*lowerLine);
   col*=1.-closure*(.673*touch+.139*sqrt(touch));
   col+=vec3(.018,.008,.006)*closure*(1.-touch)*smoothstep(.56,.73,-vLid.x);
   // Short sideburns are anchored to the fitted scalp. Each sample contains both strand
   // extinction and depth, with guard bands around the two independent sides.
   vec2 cropUV=vec2((vOrigin.z+.15)/.15,(vOrigin.y+.034)/.096);
   float edgeCrop=smoothstep(.018,.083,min(cropUV.x,cropUV.y))*(1.-smoothstep(.84,.977,max(cropUV.x,cropUV.y)));
   float sideIndex=step(0.,vOrigin.x);
   vec2 stroke=texture(uCropped,vec2(cropUV.x,(cropUV.y+sideIndex)*.5)).rg;
   float at=.042+.057*stroke.y/max(.023,stroke.x);
   float offset=abs(vOrigin.x)-at;
   float weight=smoothstep(-.007,-.001,offset)*(1.-smoothstep(.00073,.00314,offset))*edgeCrop;
   col=mix(col,vec3(.0054,.0061,.0097)*(.74+.56*side),sat(weight*stroke.x*.83));
 #endif
 #ifdef SHIRT
   float lining=step(.995,vSK.a);
   if(!booth){
      vec3 vis=mix(cool,warm,.35)/max(a,vec3(.075));
      col=a*fill(n,v,.037)*(.34+.66*sat(vis.y+.083))+.01*fr;
      col*=1.-.78*lining;
   }
   vec3 wool=texture(uBaseNoise,vOrigin*vec3(26.,82.,24.)).xyz-.5;
   float weave=sin(vOrigin.y*12929.+wool.z*.31);
   float edge=sin(vUV.x*5473.);
   float rib=(1.-smoothstep(.017,.16,abs(vSK.a-.5)))*.147;
   float mask=1.-smoothstep(.00016,.0014,fwidth(vOrigin.y));
   col*=1.+.086*raw.y+.197*wool.x+(.054*weave+edge*rib)*mask;
   col+=vec3(.021,.032,.028)*fr*(.37+.52*sat(dot(n,uPKey)));
 #endif
 #if defined(METAL)||defined(FRAME)||defined(LENS)
   float metal=vAX.x;float rough=vAX.y;
   vec3 lamp=studio(vW,r,rough);
   vec3 F=mix(vec3(.039),a,metal);
   col=a*fill(n,v,.11)*(.76-.47*metal)+lamp*mix(F,vec3(.776),fr)*(.419+.39*metal);
   col+=vec3(.04,.037,.034)*metal*(.42+.62*n.y)*(.56+.44*uPColor);
   col+=vec3(.026,.029,.031)*(.55+n.y*.42)+fr*.045;
   col+=vec3(.128,.126,.115)*smoothstep(.68,.998,n.y)*(.58+fr*.36);
   #ifdef FRAME
     float clear=1.-vSK.a;
     col+=vec3(.133,.101,.071)*clear*sat(.44+.56*n.y)*(.32+.68*fr);
     col+=vec3(.18,.161,.133)*sq(peak(r,normalize(vec3(.077,.794,.438)),.064));
     col*=1.+.37*clear;
     col+=vec3(.034,.027,.019)*clear;
     alpha=mix(vSK.a,1.,.248+.49*fr);
   #endif
   #ifdef LENS
     float w=dot(lamp,vec3(.28,.59,.13));
     alpha=clamp(.044+.026*w+.16*fr,.04,.269);
     col=vec3(.045,.036,.026)+lamp*.168;
   #endif
 #endif
 #ifdef EYE
   float zone=floor(vSK.a*10.+.5);
   float u=fract(atan(vAX.y,vAX.x)*.159154943+.5/180.);
   float k=step(.0,vOrigin.x);
   float vEye=(.5+k*149.+(zone<1.5?vAX.z*101.:102.+vAX.z*46.))/298.;
   vec3 iris=lin(texture(uEyePigment,vec2(u,vEye)).rgb);
   if(zone<2.5)a=iris;
   if(zone>2.5&&zone<3.5)a=vec3(.0012,.0008,.0005);
   float lid=smoothstep(-.007,.003,vOrigin.y);
   float edge=smoothstep(.006,.0135,abs(abs(vOrigin.x)-.03226));
   col=a*(.34+.15*(1.-lid))*(.57+.545*fill(n,v,.21))*(1.-.49*edge);
   if(zone>1.5&&zone<2.5)col*=1.138;
   if(zone<1.5)col*=1.14;
 #endif
 #ifdef TEAR
   vec3 lamp=studio(vW,r,.076);
   float w=dot(lamp,vec3(.23,.53,.24));
   float point=peak(r,normalize(uPKey+vec3(-.053,.081,.02)),.00336);
   point+=.78*peak(r,normalize(vec3(.43,.351,.891)),.00114);
   point+=1.76*peak(r,normalize(v+vec3(.113,.206,.039)),.0032);
   float skyFill=peak(r,normalize(vec3(.12,.841,.42)),.064);
   alpha=clamp(.031+.079*w+.099*fr+.71*point+.18*skyFill,.012,.88);
   col=vec3(.031,.037,.043)+lamp*.128+vec3(.915,.998,1.)*(1.84*point+.13*skyFill);
 #endif
 #ifdef TEETH
   float depth=smoothstep(.003,.016,vOrigin.z);
   float enamel=1.-step(.26,vSK.a);
   float tongue=step(.72,vSK.a);
   float corner=1.-smoothstep(.007,.021,abs(vOrigin.x-.00064));
   float forward=sat(dot(v,n));
   float edge=1.-smoothstep(-.068,-.065,p.y);
   float bounce=.35+.65*depth;
   float oralLight=(.42+.58*corner)*bounce;
   col=a*(.329+.237*uAct.w)*oralLight*(.76+.19*forward+.093*fill(n,v,.03));
   col*=.71+.29*enamel;
   col+=vec3(.016,.004,.002)*tongue*oralLight;
   col+=vec3(.031,.027,.021)*enamel*edge*oralLight;
   col*=1.-.32*enamel;
   col*=1.-.82*uAct.z;
   col*=.54+.46*smoothstep(.03,.53,uAct.w);
 #endif
 #ifdef VOLUME
   vec3 dir=normalize(p-vLocalEye);
   vec3 rel=vec3(0.,-.008,-.076);
   vec3 outward=normalize((p-rel)/vec3(.086,.122,.106));
   float normalRay=max(.0,-dot(outward,dir));
   vec3 unitVolume=1./(uHigh-uLow);
   vec3 farSide=mix(uLow,uHigh,step(vec3(0.),dir));
   vec3 nearSide=mix(uHigh,uLow,step(vec3(0.),dir));
   vec3 tEnd=(farSide-p)/(dir+1.e-8);
   vec3 tStart=(nearSide-p)/(dir+1.e-8);
   float rayFar=min(.202,min(tEnd.x,min(tEnd.y,tEnd.z)));
   float rayNear=max(0.,max(tStart.x,max(tStart.y,tStart.z)));
   if(rayFar<=rayNear)discard;
   float span=mix(.149,.088,normalRay);
   const int steps=HAIR_STEPS;
   float dt=span/float(steps),energy=0.;
   vec3 where=p;
   float jitter=texture(uBaseNoise,p*21.37).x;
   float t=rayNear+(.18+.58*jitter)*dt;
   float peakD=0.;
   for(int j=0;j<steps;j++){
     if(t>=rayFar)break;
     vec3 q=p+dir*t;
     vec3 cell=(q-uLow)*unitVolume;
     float d=textureLod(uDensity,cell,0.).r;
     if(d<.0431)break;
     float st=max(0.,d-.125491);
     float skip=dt;
     if(st<.0008)skip=max(dt,textureLod(uSkip,cell*uVScale,0.).r*.0849);
     energy+=st*dt*1210.;
     if(st>peakD){where=q;peakD=st;}
     if(energy>6.31)break;
     t+=skip;
   }
   alpha=1.-exp(-energy*1.12);
   if(alpha<.003)discard;
   vec3 noise=textureLod(uBaseNoise,where*35.61,0.).xyz-.5;
   vec3 comb=normalize(vec3(-.21,.87,.42));
   vec3 combVec=mix(vec3(.15,-.63,-.79),comb,smoothstep(.034,.085,where.y));
   vec3 axis=normalize(cross(combVec,normalize(where-rel))+vec3(.0001));
   float st=dot(axis,where);
   vec2 thread=vec2(st,dot(cross(axis,combVec),where));
   vec3 tufts=texture(uBaseNoise,where*8.72).rrg-.5;
   float line=texture(uBaseNoise,vec3(thread*12.4,dot(combVec,where)*3.)).x-.5;
   float scratch=textureLod(uBaseNoise,vec3(thread*52.1,dot(combVec,where)*5.4),.0).x-.5;
   float micro=clamp(1.-fwidth(p.y)*523.,0.,1.);
   col=fibreTone(where,v,1.39)*(1.04+.41*noise.y+.22*jitter+.46*tufts.y+.65*line+.98*micro*scratch);
   alpha=1.-pow(max(.0,1.-alpha),clamp(1.+micro*(.35*scratch+.38*noise.x),.42,1.63));
 #endif
 #if defined(HAIR)||defined(BROW)
   float shape=1.-smoothstep(.45,1.,abs(vAX.x));
   alpha=shape*vAX.w;
   if(alpha<.005)discard;
   #ifdef HAIR
    float reflection=1.-abs(dot(v,n));
    col=a*fill(fibreNormal(p),v,.36)*(.71+.79*vAX.z)+.34*fibreTone(p,v,reflection);
    col+=vec3(.031,.028,.023)*reflection*sq(vAX.z)*sat(dot(n,uPKey));
   #else
    col=a*(.635+.41*fill(normalize(vec3(.2*p.x,0.,1.)),v,.16));
   #endif
 #endif
 if(uClay>.5)col=vec3(.349,.292,.241)*fill(n,v,.1);
 gl_FragColor=vec4(gradeBody(max(vec3(0.),col)),alpha);
 #include <colorspace_fragment>
}`;var Ce=(t,e,r)=>Math.min(r,Math.max(e,t)),$e=(t,e=0)=>Number.isFinite(t)?t:e,Er="ebd9d2f2ed5f2470511b6793ab238938a95778d6ee173a6bd26882d3852bfd63",le=t=>({value:t});function jo(t,e,{width:r,height:i,depth:n,channels:o}){let a=n?new t.Data3DTexture(e,r,i,n):new t.DataTexture(e,r,i);return a.format=o===1?t.RedFormat:o===2?t.RGFormat:t.RGBAFormat,a.type=t.UnsignedByteType,a.colorSpace=t.NoColorSpace,a.magFilter=t.LinearFilter,a.minFilter=t.LinearFilter,a.generateMipmaps=!1,a.unpackAlignment=1,!n&&o!==2&&(a.wrapS=t.RepeatWrapping),o===2&&(a.generateMipmaps=!0,a.minFilter=t.LinearMipmapLinearFilter),a.needsUpdate=!0,a}function Fr(t){let r=new Uint8Array(442368),i=18370537;for(let o=0;o<r.length;o++)i^=i<<13,i^=i>>>17,i^=i<<5,r[o]=i&255;let n=jo(t,r,{width:48,height:48,depth:48,channels:4});return n.wrapS=n.wrapT=n.wrapR=t.RepeatWrapping,n.generateMipmaps=!0,n.minFilter=t.LinearMipmapLinearFilter,n.needsUpdate=!0,n}async function Co({THREE:t,loadGLB:e,quality:r=1,base:i="nan/",shirt:n=!1,gltf:o=null}={}){if(![0,1,2].includes(r)||!t||!o&&!e)throw Error("缺少人物三维加载器或档位。");let a=o||await e(i+"nan"+r+".glb"),s=a.scene,l=s.userData,u=new t.Group;u.name="南沙 · M2-01",u.add(s);let f=new Set,m=new Set,h=new Set,d=new Set,p={},w=!1;function L(){if(!w){w=!0,u.removeFromParent();for(let A of[...d,...f,...m,...h])A.dispose();u.clear()}}try{let q=function(c={}){T=c,z||P(c)},H=function(c){c?.isQuaternion?M.uTurn.value.copy(c).normalize():c&&(Array.isArray(c)||ArrayBuffer.isView(c))?M.uTurn.value.fromArray(c).normalize():M.uTurn.value.identity();let x=M.uTurn.value;Number.isFinite(x.lengthSq())||x.identity(),x.w<0&&x.set(-x.x,-x.y,-x.z,-x.w)},b=function(c){k=!!c,p.shirt.visible=k,M.uBent.value=+k},J=function(c=0,x={}){let C=Ce($e(x.jaw,g?.eat??0),0,1),F=g&&!("jaw"in x)?0:Ce(1-C/.138,0,1);M.uAct.value.set(Ce($e(x.blink),0,1),Ce($e(x.brow),-1,1),F,C),M.uTalk.value.set(Ce($e(x.round),0,1),Ce($e(x.smile),-1,1),0,0),M.uGaze.value.set(Ce($e(x.gazeX),-1,1)*.239,Ce($e(x.gazeY),-1,1)*.136),"turn"in x&&H(x.turn)},Q=function(c,x=null,{keepCamera:C=!1}={}){x&&l.views[x]&&!V.has(c)&&V.set(c,{position:c.position.clone(),q:c.quaternion.clone(),scale:c.scale.clone(),aspect:c.aspect,zoom:c.zoom,fov:c.fov,near:c.near,far:c.far,filmOffset:c.filmOffset,view:c.view?{...c.view}:null,projection:c.projectionMatrix.clone(),inverse:c.projectionMatrixInverse.clone()});let F=x?l.views[x]:null;if(x&&!F)throw Error("没有该人物机位 "+x);z=x,g=F,M.uDirected.value=F?.gaze?1:0;let I=F?.rig==="窗";M.uRig.value=F?I?2:1:0,M.uClay.value=+!!F?.clay,M.uBare.value=+!!F?.noFrames;for(let y of["metal","frame","lens"])p[y].visible=!F?.noFrames;for(let y of["hair","volume","brow"])p[y].visible=!F?.clay;if(F){let y=new t.Matrix4().set(...F.world.flat());u.updateWorldMatrix(!0,!1),y.premultiply(u.matrixWorld),c.parent&&(c.parent.updateWorldMatrix(!0,!1),y.premultiply(c.parent.matrixWorld.clone().invert())),y.decompose(c.position,c.quaternion,c.scale),c.scale.setScalar(1),c.view=null,c.filmOffset=0,c.aspect=.75,c.zoom=1,c.fov=F.fov,c.near=.01,c.far=15,c.updateProjectionMatrix(),c.updateMatrixWorld(!0),P({key:I?[-.181,.568,.466]:[-.325,.345,.501],color:I?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:I?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,F.exposure)}),H(null),J()}else{let y=V.get(c);if(y&&!C){c.position.copy(y.position),c.quaternion.copy(y.q),c.scale.copy(y.scale);for(let Y of["aspect","zoom","fov","near","far","filmOffset","view"])c[Y]=y[Y];c.projectionMatrix.copy(y.projection),c.projectionMatrixInverse.copy(y.inverse),c.updateMatrixWorld(!0)}V.delete(c),P(T),J()}return F?{...F,aspect:.75,background:I?12830927:2371380}:null};if(s.traverse(c=>{c.isMesh&&(d.add(c.material),f.add(c.geometry),p[c.userData.kind]=c)}),l.project!==Er||l.quality!==r||!l.textures?.skip||!l.textures?.density||!p.skin)throw Error("胸像或机位批次不一致。");let A={};for(let[c,x]of Object.entries(l.textures)){let C=await a.parser.getDependency("bufferView",x.bufferView);if(C.byteLength!==x.bytes)throw Error("材质数据解码错误 "+c);let F=jo(t,new Uint8Array(C),x);A[c]=F,h.add(F)}let W=Fr(t);h.add(W);let{uniforms:D,setLight:P}=qo(t,A.grade),T={},z=null,g=null,k=n,R=l.textures.density,M={uRig:le(0),uClay:le(0),uBare:le(0),uBent:le(+k),uPixelGain:le(32e-5),uTurn:le(new t.Quaternion),uAct:le(new t.Vector4(0,0,1,0)),uTalk:le(new t.Vector4),uHinge:le(new t.Vector3(0,-.076,-.09)),uGaze:le(new t.Vector2),uDirected:le(0),uEyeA:le(new t.Matrix3().set(...l.eyeTurns[0].flat())),uEyeB:le(new t.Matrix3().set(...l.eyeTurns[1].flat())),uCropped:le(A.fibre),uBaseNoise:le(W),uEyePigment:le(A.eye),uDensity:le(A.density),uSkip:le(A.skip),uVScale:le(l.textures.skip.extent),uLow:le(new t.Vector3().fromArray(R.lo)),uHigh:le(new t.Vector3().fromArray(R.hi))},_={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},X=new t.Vector4;for(let[c,x]of Object.entries(p)){let C={[c.toUpperCase()]:1,HAIR_STEPS:[28,45,64][r]},F=Object.hasOwn(_,c),I=new t.ShaderMaterial({name:"南沙 · "+c,defines:C,vertexShader:Vo,fragmentShader:No,uniforms:{...D,...M,uCentre:le(x.position.clone()),uHalf:le(x.scale.x)},transparent:F,toneMapped:!1,depthTest:!0,depthWrite:!F,side:["brow","hair","teeth"].includes(c)?t.DoubleSide:t.FrontSide,forceSinglePass:!0});x.material=I,m.add(I),x.renderOrder=F?11+_[c]:0,x.geometry.computeBoundingSphere(),x.geometry.boundingSphere.radius+=.125/x.scale.x,(c==="hair"||c==="brow")&&(x.onBeforeRender=(y,Y,ce)=>{y.getCurrentViewport(X),M.uPixelGain.value=2/Math.max(1,X.w*ce.projectionMatrix.elements[5])})}for(let c of d)c.dispose();d.clear();let V=new WeakMap;return b(n),J(),{root:u,update:J,setLight:q,poseNeck:H,setView:Q,setShirt:b,dispose:L,meta:l,uniforms:D,tonemapGLSL:Ct,get mode(){return z},get turn(){return M.uTurn.value},get source(){return s},get controls(){return{viewGaze:M.uDirected.value,act:M.uAct.value.toArray(),talk:M.uTalk.value.toArray(),gaze:M.uGaze.value.toArray(),turn:M.uTurn.value.toArray()}}}}catch(A){throw L(),A}}function Wr(){let e=new Uint8Array(262144),r=8799189,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=Float32Array.from({length:32*256},()=>2*i()-1),o=(l,u)=>{let f=(l+256&255)*32,m=u>>3&31,h=m+1&31,d=(u&7)/8,p=d*d*(3-2*d);return(1-p)*n[f+m]+p*n[f+h]},a=l=>Math.sin(l*2*Math.PI);for(let l=0;l<256;l++)for(let u=0;u<256;u++){let f=l/256,m=u/256,h=(l*256+u)*4,d=a(64*f+a(56*m)*.151),p=a(56*m+.126*d),w=.72*o(l,u)+.165*o(l-1,u+5)+.115*o(l+1,u+2),L=.38*a(5*m+f)+.31*a(16*f+.27*d)+.31*a(3*f+m);e[h]=126+67*d+48*p+23*(i()-.5),e[h+1]=127+64*a(59*(f+m)+.059*d)+34*L+44*(i()-.5),e[h+2]=127+114*w+18*(i()-.5),e[h+3]=255*i()}let s=new pt(e,256,256,lt,zt);return s.magFilter=nt,s.minFilter=st,s.generateMipmaps=!0,s.wrapS=s.wrapT=it,s.needsUpdate=!0,s}var Br=`
 #include <common>
 #include <skinning_pars_vertex>
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 void main(){
   vec3 transformed=position;
   vec3 objectNormal=normal;
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <skinning_vertex>
   vNW=normalize(mat3(modelMatrix)*objectNormal);
   vP=position;
   vBase=color.rgb;
   vT=uv;
   vec4 w=modelMatrix*vec4(transformed,1.);
   vW=w.xyz;
   gl_Position=projectionMatrix*viewMatrix*w;
 }`,Or=`
 varying vec3 vNW,vW,vP,vBase;
 varying vec2 vT;
 uniform sampler2D uCotton;
 uniform vec3 uHead,uHandR,uHandL;
 float sat(float a){return clamp(a,0.,1.);}
 float sq(float a){return a*a;}
 float beam(vec3 n,vec3 v,float spread){float x=spread/(spread+1.-sat(dot(n,v)));return x*x;}
 vec3 ambient(vec3 n,vec3 v,float wrap){
    float d=sat((dot(n,uPKey)+wrap)/(1.+wrap));
    float rim=pow(1.-sat(dot(n,v)),3.)*sat(dot(n,vec3(-.55,.58,-.64)));
    return uPAmbient*(.77+.23*n.y)+d*uPColor+rim*uPRim;
 }
 float occlusion(vec3 source,float length){
    vec3 direction=source-vW;
    float along=dot(direction,uPKey);
    float width=length+max(0.,along)*.21;
    vec3 shadow=direction-uPKey*along;
    return exp2(-dot(shadow,shadow)/sq(width))*smoothstep(-.025,length*.84,along);
 }
 void main(){
    vec3 n=normalize(vNW),v=normalize(cameraPosition-vW);
    if(!gl_FrontFacing)n=-n;
    vec4 courses=texture2D(uCotton,vT)-.5;
    vec4 flecks=texture2D(uCotton,vT*.337+vP.xy*.63)-.5;
    vec4 grain=texture2D(uCotton,vT*.169+vP.yz*.86)-.5;
    float f=pow(1.-sat(dot(n,v)),3.);
    float wet=0.;
    vec3 tint=vBase;
    float shade=1.;
    float wrap=.071;
    float relief=.14;
    float rough=.62;
    float ambientFix=1.;
    float sheen=.0083;
    #ifdef HEATHER
      float slub=grain.b*.081+flecks.b*.139+courses.b*.203;
      tint*=vec3(.941,.973,1.021);
      tint*=1.+slub+.226*courses.x+.091*courses.w+.086*flecks.y;
      shade-=.327*occlusion(uHead,.101);
      shade-=.264*max(occlusion(uHandR,.056),occlusion(uHandL,.056));
      shade-=.169*exp2(-length((vW-uHead)*vec3(1.,.62,1.))*11.);
      relief=.23;rough=.83;sheen=.0091;
      ambientFix=.947;
    #endif
    #ifdef DENIM
      tint*=1.+.249*courses.g+.071*flecks.r+.154*grain.b+.059*grain.g;
      shade-=.319*max(occlusion(uHandR,.058),occlusion(uHandL,.058));
      float under=1.-smoothstep(.69,.99,vP.y);
      shade*=.72+.28*under;
      relief=.268;rough=.883;sheen=.0034;
    #endif
    #ifdef SKIN
      shade-=.097*occlusion(uHead,.112);
      tint*=vec3(1.046,.972,.979)*(1.+.057*grain.y+.062*flecks.z+.036*courses.w);
      wrap=.239;relief=.079;rough=.576;sheen=.0184;ambientFix=.854;
    #endif
    #ifdef UPPER
      tint*=1.+.162*courses.y+.119*flecks.r+.084*grain.b;
      shade*=1.-.291*smoothstep(.047,.122,vP.y);
      relief=.211;rough=.59;sheen=.006;
    #endif
    #ifdef RUBBER
      tint*=1.+.162*courses.w+.166*flecks.w+.077*grain.b;
      shade*=.84+.16*smoothstep(0.,.01,vP.y);
      relief=.17;rough=.79;sheen=.0054;
    #endif
    // 纤维细节随衣片运动，远景由缩略层自然消失。
    vec3 crinkle=vec3(courses.w, .66*courses.x, courses.y)*relief;
    vec3 fine=normalize(n+crinkle);
    vec3 lit=ambient(fine,v,wrap)*ambientFix;
    float nv=sat(dot(fine,uPKey)*.74+.26);
    vec3 H=normalize(v+uPKey);
    float peak=beam(fine,H,.003+.103*rough*rough*rough*rough);
    vec3 specular=uPColor*nv*(.44*beam(fine,H,.073)+peak)*sheen;
    specular+=uPRim*f*sheen*(.57+.9*nv);
    vec3 result=(tint*lit+specular)*max(.216,shade);
    if(!gl_FrontFacing)result*=.27;
    gl_FragColor=vec4(gradeBody(max(vec3(0.),result)),1.);
    #include <colorspace_fragment>
 }`;function Ho(t,e){if(!e?.tonemapGLSL||!e?.uniforms?.uPGrade)return null;let r=Wr(),i={uHead:{value:new Z},uHandL:{value:new Z},uHandR:{value:new Z},uCotton:{value:r}};for(let n of t){let o=n.userData.fabric.toUpperCase(),a=n.material,s=new de({name:"衣身 · "+n.userData.fabric,uniforms:{...e.uniforms,...i},vertexColors:!0,vertexShader:Br,fragmentShader:e.tonemapGLSL+Or,defines:{[o]:1},side:a.side,toneMapped:!1});n.material=s,a.dispose()}return{draw(n){let o=n.eyes.getWorldQuaternion(Dr);i.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(n.eyes.getWorldPosition(Vr)),n.handL.getWorldPosition(i.uHandL.value),n.handR.getWorldPosition(i.uHandR.value)},dispose(){r.dispose()}}}var Dr=new De,Vr=new Z;var mt=Math.PI,Xo=2*mt,Qo=new Z(0,1,0),io=new Z(0,0,1),qr=new Z(1,0,0),K=(t=0,e=0,r=0)=>new Z(t,e,r),Re=()=>new De,Te=(t,e)=>t.clone().sub(e),Oe=t=>t.normalize(),pe=(t,e,r)=>t+(e-t)*r,Nr=(t,e,r)=>t.clone().lerp(e,r),It=t=>Math.max(0,Math.min(1,t)),et=(t,e,r)=>Math.min(r,Math.max(e,t)),Pe=(t,e=0,r=1)=>{let i=It((t-e)/(r-e));return i*i*(3-2*i)},Gt=(t,e,r,i,n)=>Pe(t,e,r)*(1-Pe(t,i,n)),Go=(t,e,r)=>Math.exp(-((t-e)*(t-e)/(r*r))),tt=(t,e,r)=>Re().setFromEuler(new At(t,e,r,"YXZ")),ot=(t,e)=>Re().setFromAxisAngle(t,e),Ie=(t,e)=>K().crossVectors(t,e),Ge=(t,e)=>Oe(Te(e,t)),gt=(t,e)=>t.clone().addScaledVector(e,-t.dot(e)),Io=t=>t-Math.floor(t),He=(t,e=0)=>Number.isFinite(t)?t:e,xe=(t,e)=>{let r=t.clone().normalize(),i=gt(e,r);return i.lengthSq()<1e-7&&i.copy(gt(Math.abs(r.z)<.9?io:Qo,r)),i.normalize(),Re().setFromRotationMatrix(new Tt().makeBasis(r,i,Ie(r,i)))},Ut=(t,e)=>Re().setFromUnitVectors(t.clone().normalize(),e.clone().normalize()),ro=["index","middle","ring","pinky","thumb"],ao=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),kt=1.108;function Yo(t,e,r,i,n){let o=Te(e,t),a=et(o.length(),Math.abs(i-n)+.0012,i+n-44e-5);o.normalize();let s=(i*i-n*n+a*a)/(2*a),l=gt(r,o);return l.lengthSq()<1e-6&&(l=gt(Math.abs(o.x)>.9?io:qr,o)),{at:t.clone().addScaledVector(o,s).addScaledVector(l.normalize(),Math.sqrt(Math.max(0,i*i-s*s))),end:t.clone().addScaledVector(o,a)}}function jr(t,e,r){let i={};for(let o of ao)i[o]=0;if(!ao.includes(t)||t==="idle")return i;let n=t==="strike"?Gt(e,.004,.241,.709,.995):t==="stagger"?Gt(e,0,.226,.501,1):Gt(e,0,.316,.689,1);return i[t]=n*r,i}function Cr(t,e,r,i,n,o,a){let s=t.sign,l=.557,u=.276,f=u-kt*l,m,h,d;if(e<l)m=u-e*kt,h=-.176*(1-Pe(e,.001,.112))+.47*Pe(e,.396,l),d=0;else{let g=(e-l)/(1-l);m=pe(f,u,Pe(g))-kt*(1-l)*(g-3*g*g+2*g*g*g),h=pe(.47,-.176,Pe(g,.117,.789))+.12*Math.sin(Math.PI*Pe(g,.012,.401)),d=.076*Math.sin(mt*g)**1.55}let p=tt(h*r,.102*s+n*.069+a*s*.046,0),w=0,L=Math.sin(h*r),A=Math.cos(h*r);for(let g=0;g<t.sole.length;g+=2)w=Math.max(w,t.sole[g+1]*L-t.sole[g]*A);let W=h<0?-.058:.179,D=K(0,-t.height,W),P=W-D.applyQuaternion(p).z,T=s<0?o*.139:o*.018;return{at:K(s*(pe(.131,.092,r)+.054*a),w+d*r,pe(-s*.035,m,r)+P-.017*r-T+s*a*.089),rot:p,lift:d*r,ground:w,u:e,dist:m}}function Hr(t){if(!t?.isObject3D||!["ji","nan"].includes(t.userData?.actor)||![1,2,3,4].includes(t.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let e={},r=[];if(t.traverse(a=>{a.isBone&&a.userData.bodyJoint&&(e[a.userData.bodyJoint]={node:a,rest:K(),pos:K(),rot:Re(),offset:a.position.clone(),tip:K().fromArray(a.userData.tip)}),a.isSkinnedMesh&&r.push(a)}),Object.keys(e).length!==[0,52,64,66,66][t.userData.bodySpec]||r.length!==5)throw Error("缺少人物衣片或肢体骨。");let i=a=>{if(a.done)return;let s=e[a.node.parent?.userData.bodyJoint];s&&(i(s),a.parent=s),a.rest.copy(a.offset),s&&a.rest.add(s.rest),a.pos.copy(a.rest),a.done=!0};Object.values(e).forEach(i);let n={},o=r.find(a=>a.userData.fabric==="Rubber").geometry.attributes.position;for(let a of["l","r"]){let s=a==="l"?1:-1,l=e["thigh_"+a],u=e["calf_"+a],f=e["foot_"+a],m=e["upperarm_"+a],h=e["lowerarm_"+a],d=e["hand_"+a],p=e["middle_01_"+a].rest,w=Ge(d.rest,p),L=Ge(e["pinky_01_"+a].rest,e["index_01_"+a].rest),A=Oe(Ie(w,L)).multiplyScalar(s),W=Ie(w,A).normalize(),D=Ge(m.rest,h.rest),P=Ge(h.rest,d.rest),T=t.userData.bends||1,z=[];for(let R=1;R<T;R++){let M=R/T,_=xe(Nr(D,P,M),Te(P,D));z.push({node:e["arc"+R+"_"+a],t:M,inverse:_.invert()})}let g=ro.slice(0,4).map(R=>[1,2,3].map(M=>{let _=e[R+"_0"+M+"_"+a],X=Ge(_.rest,_.tip);return xe(X,Ie(X,A)).invert()})),k=[];for(let R=0;R<o.count;R++){let M=o.getX(R),_=o.getY(R),X=o.getZ(R);M*s>0&&_<.021&&k.push(_-f.rest.y,X-f.rest.z)}n[a]={sign:s,arc:z,digitFrames:g,band:t.userData.elbowLength||0,wrist:e["wrist_"+a],sole:k,height:f.rest.y,L1:u.offset.length(),L2:f.offset.length(),leg:l,shin:u,ankle:f,toe:e["ball_"+a],clav:e["clavicle_"+a],upper:m,lower:h,hand:d,upperDir:D,sleeve:e["sleeve_"+a],twist:e["twist_"+a],A:h.offset.length(),B:h.rest.distanceTo(d.rest),basisA:xe(D,P).invert(),basisB:xe(P,D).invert(),basisPalm:xe(w,L).invert(),across:L,palmDir:w,palmN:A,bendAxis:W}}if(t.userData.grip){let a=t.userData.grip;Object.assign(n.r,{phoneQ:Re().fromArray(a.q),phoneP:K().fromArray(a.center),grip:a.joints.map(s=>Re().fromArray(s))})}for(let a of r)a.boundingSphere=new Pt(K(0,.87,.005),1.09),a.castShadow=!0,a.receiveShadow=!0;return{b:e,feet:n,meshes:r}}function ke(t,e,r){let i=t.parent;i?(t.pos.copy(t.offset).applyQuaternion(i.rot).add(i.pos),t.node.quaternion.copy(i.rot).invert().multiply(e)):(t.pos.copy(r||t.rest),t.node.position.copy(t.pos),t.node.quaternion.copy(e)),t.rot.copy(e)}function rt(t,e){let r=t.parent;t.pos.copy(t.offset).applyQuaternion(r.rot).add(r.pos),t.rot.copy(r.rot).multiply(e),t.node.quaternion.copy(e)}function _e(t,e,r){let i=new Lt;return i.name="ji_anchor_"+r,i.position.copy(e),t.add(i),i}function Gr(t,e){let r=t.leg.offset.clone().applyQuaternion(t.leg.parent.rot).add(t.leg.parent.pos),i=K(.13*t.sign,.006,1).applyQuaternion(e.rot),{at:n,end:o}=Yo(r,e.at,i,t.L1,t.L2);ke(t.leg,Ut(t.shin.offset,Te(n,r))),ke(t.shin,Ut(t.ankle.offset,Te(o,n))),ke(t.ankle,e.rot),rt(t.toe,Re())}function Ir(t,e,r,i){let n=r.angleTo(i),o=t.band/Math.max(1e-6,Math.tan(.5*n)),a=Oe(gt(i,r));for(let{node:s,t:l,inverse:u}of t.arc){let f=l*n,m=e.clone().addScaledVector(r,-t.band+o*Math.sin(f)).addScaledVector(a,o*(1-Math.cos(f))),h=r.clone().multiplyScalar(Math.cos(f)).addScaledVector(a,Math.sin(f)),d=xe(h,Te(i,r)).multiply(u);s.offset.copy(m).sub(t.upper.pos).applyQuaternion(t.upper.rot.clone().invert()),s.node.position.copy(s.offset),ke(s,d)}}var Ht={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Uo=mt/180;function Ur(t,e,r,i,n,o){let a=t.digitFrames[i][e-1],s=t.palmDir.clone().applyQuaternion(ot(t.palmN,r*o*Uo)),l=Ie(s,t.palmN).normalize();return s.applyQuaternion(ot(l,n*Uo)),xe(s,l).multiply(a)}function Ko(t,e,r,i){let{phase:n,g:o,walk:a,wave:s,clock:l,twist:u,strike:f,knock:m,follow:h}=i,d=r==="l",p=e.sign,w=d?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,L=o.guard+.56*o.stagger,A=It(w+.56*L),D=(i.nan?1:0)*(d?-.023:.027)+(.081*A+.028*o.stagger)+a*.021*Math.sin(s-mt*.4)*p,P=d?-.045*o.guard:.059*o.listen-.22*o.point-.245*f-.085*o.phone-.133*o.knock;rt(e.clav,tt(.012,p*P,p*D));let T=e.upper.offset.clone().applyQuaternion(e.clav.rot).add(e.clav.pos),z=Math.sin(l*1.61+p*.49)*.006,g=-p*a*Math.cos(s-.012),k=K(p*(.093+.018*a+.0039*Math.sin(.98*l)+.003*p),-.452+z*.26+.059*g*g+.004*p,.069+z+g*.174+.019*p-.009*p*Math.cos(l*.937)).add(T);i.nan&&(k.z+=d?.027:-.021,k.y+=d?.017:-.001,k.x+=p*(d?.011:.006)),k.x=p*Math.max(p*k.x,.267+.029*a+.019*L);let R=xe(K(.041*p,-1,.058+g*.23+.046*p),K(.16*p,.046,1)).multiply(e.basisPalm),M=K(.457*p,-.24,-.911),_=(v,B,E,O,$,ee,U)=>{v<=0||(k.lerp(T.clone().add(K(B*p,E,O)),v),R.slerp(xe(K(...$),K(...ee)).multiply(e.basisPalm),v),M.lerp(K(...U),v))};if(d?(_(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),_(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),_(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),_(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(_(o.point,-.066,-.327+.013*Math.sin(Xo*n),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),_(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),_(o.phone,.026,-.176+.019*Math.sin(n*mt),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),_(o.knock,-.041,-.335-.062*m,.237+.023*m,[.194,-.151-.244*m,.935],[.096,.931,.223],[-.779,-.93,-.662]),_(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),_(o.strike,-.136+.078*f,-.113+.103*f-.114*h,.219+.226*f,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),_(o.stagger,.123,-.097-.126*n,.217,[-.32*p,.75,.611],[-.75*p,-.03,.417],[p,-.916,-.64]),d||(k.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),k.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!d&&o.knock>0){let v=i.contact,B=K(v.x-.00236,v.y+.11698+.087*(1-m),v.z-.13186-.021*(1-m)),E=4*o.knock*(1-o.knock);k.lerp(B,o.knock),k.x-=.041*E,k.y+=.055*E,k.z+=.038*E,M.lerp(K(-.94,-.66,-.49),o.knock)}let X=Te(k,T),q=X.length(),H=e.A+e.B-.011;q>H-.018&&k.copy(T).addScaledVector(X,(H-.018+.018*Math.tanh((q-H+.018)/.018))/q);let{at:b,end:J}=Yo(T,k,M,e.A,e.B),V=Ge(T,b),Q=Ge(b,J),c=xe(V,Q).multiply(e.basisA),x=xe(Q,V).multiply(e.basisB),C=Oe(e.palmDir.clone().applyQuaternion(R)),F=Oe(gt(e.across.clone().applyQuaternion(x),Q)),I=Ut(Q,C),y=-p*(.478+.136*a-.037*Math.sin(l*1.42));d?(y=pe(y,1.304,o.guard),y=pe(y,-.533,o.strike),y=pe(y,1.184,o.stagger),y=pe(y,.987,o.support)):(y=pe(y,.683,o.point),y=pe(y,-.62,o.listen),y=pe(y,.41-.12*m,o.knock),y=pe(y,.86,o.guard),y=pe(y,-.506-.795*f,o.strike),y=pe(y,-1.223,o.stagger),y=pe(y,.215,o.phone));let Y=.523+.336*(d?0:o.strike)+.133*o.support+(d?0:.19*o.listen),ce=I.angleTo(Re());ce>Y&&I.slerp(Re(),1-Y/ce);let Me=xe(Q,F).multiply(e.basisPalm);if(R=I.multiply(ot(Q,y)).multiply(Me),!d&&o.knock>0){let v=xe(K(.007,-.351+.12*(1-m),.936),K(.997,.019,-.023)).multiply(e.basisPalm);R.slerp(v,o.knock),y=pe(y,-1.037,o.knock)}if(!d&&e.phoneQ&&o.phone>0){let v=Oe(K(.289,.678+.093*Math.cos(n*mt),-.793)),B=Oe(Ie(Qo,v)),E=Oe(Ie(v,B)),O=xe(B,E).multiply(ot(io,.196)).multiply(e.phoneQ.clone().invert());R.slerp(O,o.phone),y=pe(y,.31,o.phone)}if(ke(e.upper,c),ke(e.lower,x),ke(e.twist,ot(Q,y*.839).multiply(x)),ke(e.hand,R),e.sleeve){let B=Ut(e.upperDir.clone().applyQuaternion(e.clav.rot),V).multiply(e.clav.rot).slerp(c,.147);ke(e.sleeve,B)}Ir(e,b,V,Q),e.wrist&&ke(e.wrist,e.twist.rot.clone().slerp(R,.5));let re=d?o.support:o.phone,ve=d?.132*o.guard:.029*o.knock+.59*o.point,S=.72*o.guard+.59*o.strike+.83*o.stagger+(d?.38*o.support:.62*o.listen);for(let v=0;v<5;v++){let B=ro[v],E=d?"guard":"cover";for(let O=1;O<=3;O++){let $=t[B+"_0"+O+"_"+r];if(v===4){let ee=Ge($.rest,$.tip),U=e.palmDir.clone().multiplyScalar(.88).addScaledVector(e.palmN,.26).addScaledVector(e.across,-.17),N=Oe(Ie(ee,U)),ue=(.217+.084*ve+.086*re-.113*S)*[0,.36,.69,.87][O],se=ot(N,ue);O===1&&se.premultiply(ot(e.palmDir,p*(-.121+.056*re+.046*S-.316*ve+.069*o.knock))),rt($,se)}else{let ee=Ht.idle[v][O]+1.46*Math.sin(l*1.521+v*.69+p*.41)*(.42+.21*O)+1.17*a,U=Ht.idle[v][0]+.36*Math.sin(l*.831+v*.913+p),N=(se,ae)=>{if(!ae)return;let ne=Pe(ae,.021*(O-1)+.014*v,.847+.032*O+.018*v);ee=pe(ee,Ht[se][v][O],ne),U=pe(U,Ht[se][v][0],Pe(ae))};d?N("support",o.support):(N("point",o.point),N("listen",o.listen),N("knock",o.knock),N("phone",o.phone)),N(E,o.guard),N(d?"cover":"strike",o.strike),N("stagger",o.stagger);let ue=Ur(e,O,p,v,ee,U);ke($,e.hand.rot.clone().multiply(ue))}}}let G=i.phoneHeld?1:Pe(o.phone,.037,.917);if(e.grip&&G>0)for(let v=0;v<5;v++)for(let B=1;B<=3;B++){let E=t[ro[v]+"_0"+B+"_"+r];rt(E,E.node.quaternion.clone().slerp(e.grip[3*v+B-1],G))}}function Zo(t,e=null){let{b:r,feet:i,meshes:n}=Hr(t),o=r.spine_03,a=r.pelvis,s=K().fromArray(t.userData.headOrigin),l=_e(o.node,Te(s,o.rest),"neck");e?.root&&l.add(e.root);let u={eyes:_e(l,K(),"eyes"),neck:l,chest:_e(o.node,Te(K(0,1.271,.081),o.rest),"chest"),pelvis:_e(a.node,K(),"pelvis")};for(let z of["l","r"]){let g=i[z],k=z.toUpperCase();u["hand"+k]=_e(g.hand.node,g.palmDir.clone().multiplyScalar(.065),"hand"+k),u["wrist"+k]=_e(g.hand.node,K(),"wrist"+k),u["sole"+k]=_e(g.ankle.node,K(0,-g.height,0),"sole"+k),u["knock"+k]=_e(r["middle_03_"+z].node,Te(r["middle_03_"+z].tip,r["middle_03_"+z].rest).add(K(.00228*g.sign,.00218,63e-5)),"knock"+k),u["index"+k]=_e(r["index_03_"+z].node,Te(r["index_03_"+z].tip,r["index_03_"+z].rest),"index"+k)}i.r.phoneP&&(u.phoneR=_e(i.r.hand.node,i.r.phoneP,"phoneR"),u.phoneR.quaternion.copy(i.r.phoneQ));let f=Ho(n,e),m=K(0,-.076,-.09),h=0,d=0,p=0,w=0,L=null,A=!1;function W(z=0,g={}){if(A)return;let k=et(He(z),0,.1);h=Number.isFinite(g.clipTime)?g.clipTime:h+k;let R=et(He(g.speed),-3.2,3.2),M=et(He(g.turn),-2.62,2.62),_=g.snap===!0||!L?1:1-Math.exp(-k*16.2);p=pe(p,Pe(Math.abs(R),.037,.97),_),w=pe(w,et(M*.465,-1,1),_),d=He(g.travel,d+R*k);let X=Io(d/kt),q=X*Xo,H=It(He(g.phase,.48)),b=jr(g.gesture||"idle",H,It(He(g.weight,1))),J=b.guard+.673*b.strike+.36*b.stagger,V=Gt(H,.176,.48,.506,.916)*b.strike,Q=Go(H,.525,.087)*b.knock,c=Go(H,.722,.156)*b.strike,x=g.calm===!0?.19:1,C=(Math.sin(h*1.582)+.242*Math.sin(h*3.012+.315))*x,F=.041*b.guard+.116*b.point+.213*b.knock+.172*b.support+.119*V-.098*b.stagger+.061*b.phone,y=(t.userData.actor==="nan")*(1-p)*(1-Math.min(1,ao.reduce((U,N)=>U+b[N],0))),Y=y*.014+.0078*Math.sin(h*.758)*x-.021*p*Math.sin(q+.391),ce=y*-.091+p*.107*Math.cos(q)-.185*b.point-.098*b.knock-.057*b.phone+.136*b.guard-.073*b.strike+.271*V-.14*b.stagger,Me=tt(.018*p,.072*p*Math.cos(q)+.33*ce+.066*w,.032*p*Math.sin(q)-Y*.43),re=a.rest.clone();re.x+=Y+.026*b.guard-.036*V-.019*b.knock,re.y-=.012+.019*p+.0076*p*Math.cos(q*2)-.0019*C+.069*J+.065*b.knock+.042*b.support+.05*b.stagger,re.z+=.021*Math.cos(h*.853)*x*(1-p)-.048*b.guard-.111*b.stagger+.056*V-.026*b.knock;for(let U of["l","r"]){let N=i[U],ue=Cr(N,Io(X+(U==="r"?.5:0)),p,N.sign,w,b.stagger,J);N.goal=ue;let se=N.leg.offset.clone().applyQuaternion(Me),ae=re.x+se.x-ue.at.x,ne=re.z+se.z-ue.at.z,ie=Math.sqrt(Math.max(0,(N.L1+N.L2-.0017)**2-ae*ae-ne*ne));re.y=Math.min(re.y,ue.at.y+ie-se.y)}ke(a,Me,re);for(let U of["l","r"])Gr(i[U],i[U].goal);let ve=et(He(g.lookYaw),-1.27,1.27),S=et(He(g.lookPitch),-.497,.682),G=y*.033+ve*.298+w*.116+.039*Math.sin(h*.72)*x,v=F+.034*p-.011*C+.34*S,B=-1.78*ce,E=y*-.034-.021*b.point+.069*b.listen+.037*b.knock+.051*b.phone+.11*b.stagger-.048*b.strike;rt(r.spine_01,tt(.31*v,.28*B,-.34*Y)),rt(r.spine_02,tt(.33*v,.32*B+.31*G,.41*E-.38*Y)),rt(o,tt(.36*v,.4*B+.69*G,.59*E-.61*Y));let O=tt(.65*S-.46*F+.016*Math.sin(1.41*h)*x+.086*b.phone+.058*b.knock,ve*.703+.072*w-.31*ce+.032*Math.sin(.987*h+1.6)*x,-.54*E+.019*Math.sin(.874*h+.916)*x);u.eyes.position.copy(m).negate().applyQuaternion(O).add(m),u.eyes.quaternion.copy(O),e?.poseNeck?.(O);let $=Array.isArray(g.contact)&&g.contact.length===3&&g.contact.every(Number.isFinite)?K(...g.contact):K(-.183,.745,.409),ee={phase:H,g:b,contact:$,phoneHeld:g.phoneHeld===!0,nan:t.userData.actor==="nan",walk:p,wave:q,clock:h,twist:ce,strike:V,knock:Q,follow:c};return Ko(r,i.l,"l",ee),Ko(r,i.r,"r",ee),t.updateWorldMatrix(!0,!1),t.updateMatrixWorld(!0),f?.draw(u),L={clock:h,walk:p,phase:H,action:g.gesture||"idle",stance:J,travel:d,impact:Math.max(V,Q),stride:kt,contactL:i.l.goal.lift<3e-4,contactR:i.r.goal.lift<3e-4},L}function D(z={}){e?.setLight?.(z)}function P(){if(!A){A=!0,e?.root?.parent===l&&e.root.removeFromParent();for(let z of Object.values(u))z.removeFromParent();f?.dispose();for(let z of n)z.geometry.dispose(),z.material.dispose(),z.skeleton.dispose();t.removeFromParent()}}let T={root:t,anchors:u,head:e,update:W,setLight:D,dispose:P,get state(){return L}};return W(),T}var Kr={ji:{head:Ao,body:Do},nan:{head:Co,body:Zo}},$o=new Z,Kt=(t,e,r)=>Math.exp(-(((t-e)/r)**2));function Xr(){let t=new Ee(2.43,2.43);t.rotateX(-Math.PI*.5);let e=new de({name:"实骨落点 · 两脚与躯干",transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{l:{value:new Z},r:{value:new Z},centre:{value:new Z},axis:{value:new St}},vertexShader:"varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}",fragmentShader:`varying vec3 p;uniform vec3 l,r,centre;uniform vec2 axis;
    float foot(vec3 heel){
      vec2 d=p.xz-heel.xz;float h=max(0.,heel.y);
      float u=dot(d,axis)-.058,v=dot(d,vec2(axis.y,-axis.x));
      vec2 q=vec2(max(0.,abs(u)-.082),v);
      return .84*exp(-dot(q,q)/(.0056+.041*h))*max(.1,1.-h*5.21);
    }
    void main(){
      vec2 x=p.xz-centre.xz;
      vec2 s=x-vec2(-.085,.159);
      float dim=.353*exp(-dot(s,s)*4.2)+.214*exp(-dot(x,x)*11.);
      gl_FragColor=vec4(.016,.027,.038,min(.924,dim+foot(l)+foot(r)));
    }`}),r=new fe(t,e);return r.name="脚下 · 接触影",r.renderOrder=2,r}function Qr(t,e,r,i){let n=i*.742,o=Math.exp(-((t+4.12)**2+(e-1.984)**2)*.393),a=Math.exp(-((t+2.83)**2+(e-.477)**2)*.241),s=Math.exp(-((t-.113)**2+(e-.881)**2)*.46),l=1-.757*n,u=$o.set(-.23-t-.73*o*(t+4.21),1.53,1.04-e+.86*o);return u.normalize(),{key:u.toArray(),color:[l*(1.109+o*.41+s*.272),l*(.794+.135*o+.208*a),l*(.565+.284*a)],ambient:[.353+.062*o-.282*n,.419+.033*a-.309*n,.478+.102*a-.306*n],rim:[.46+o*.214,.609,.744+.09*Math.cos(r*.74)],exposure:1.02-.146*n}}var Jo=class t{static async create(e,r,i){let n=Kr[r];if(!n||!ROOM.cast[r])throw new Error("缺少已授权两人模型 "+r);let[o,a]=await Promise.allSettled([n.head({THREE:ye,loadGLB:dt,quality:i,base:r+"/",shirt:!1}),dt(r+"/"+r+"-body-"+i+".glb")]);if(o.status!=="fulfilled"||a.status!=="fulfilled")throw o.value?.dispose(),Fe(a.value?.scene),o.reason||a.reason;try{return new t(e,r,n.body(a.value.scene,o.value),o.value)}catch(s){throw o.value.dispose(),Fe(a.value.scene),s}}constructor(e,r,i,n){this.body=i,this.head=n,this.key=r,this.root=i.root,this.shadow=Xr(),this.a=i.anchors,this.lookX=0,this.lookY=0,this.yaw=null,this.speed=0,this.active=!0,this.age=0,this.gesture="idle",this.gestureWeight=0,this.gesturePhase=.51,e.scene.add(this.root,this.shadow)}viewCamera(e){this.root.visible=!!e,this.shadow.visible=!!e,this.active=!!e}step(e,{pose:r,speed:i=0,distance:n=0,strideScale:o=1,gesture:a="idle",phase:s=.53,weight:l=1,calm:u=!1,time:f=0,look:m=null,night:h=0,talk:d=0,smile:p=0,brow:w=0,snap:L=!1,off:A=!1,phoneHeld:W=!1,seated:D=0,bite:P=0}){if(this.viewCamera(!A),this.age+=e,A)return;let{x:T,z,body:g}=r,k=this.yaw==null||e<.002?0:Jt(g-this.yaw)/e;this.yaw=g,this.root.position.set(T,T<-3.06&&z<2.094&&z>.38?.009:0,z),this.root.rotation.y=g;let R=Math.sin(g),M=Math.cos(g),_=L?1:1-Math.exp(-e*8.12),X=u?0:.037*Math.sin(f*.81+1.1)+.036*Math.sin(f*.24),q=m?Jt(Math.atan2(m[0]-T,m[2]-z)-g):X,H=m?Math.atan2(m[1]-1.596,Math.hypot(m[0]-T,m[2]-z)):-.012;this.lookX+=_*(ut(q,-.493,.493)-this.lookX),this.lookY+=_*(ut(H,-.31,.23)-this.lookY),this.speed=Ot(this.speed,i,17,e);let b=a;a!==this.gesture&&a==="idle"&&this.gestureWeight>.03?(this.gestureWeight=Ot(this.gestureWeight,0,15,e),b=this.gesture,s=this.gesturePhase):(a!==this.gesture&&(this.gestureWeight=0),this.gesture=a,this.gesturePhase=s,this.gestureWeight=a==="idle"?0:L?l:Ot(this.gestureWeight,l,a==="strike"?49:a==="knock"?44:21,e));let J=f+(this.key==="ji"?1.227:3.312),V=J%9.167,Q=Math.max(Kt(V,1.344,.084),Kt(V,4.69,.073),Kt(V,4.937,.071)*.46,Kt(V,8.21,.077)),c=Math.sin(J*1.36)+.18*Math.sin(J*3.91),x=ut(d*(.171+.307*Math.pow(Math.sin(f*12.2+.32),2)+.18*Math.pow(Math.cos(f*9.31),2)),0,.789);this.head.update(e,{jaw:x,round:d*(.241+.49*Math.cos(f*8.76)),smile:p,brow:w,blink:Q,gazeX:ut(this.lookX*.71+c*.138,-.87,.87),gazeY:ut(this.lookY*.36-.038,-.65,.438)}),this.lastStep=this.body.update(e,{speed:this.speed,strideScale:o,travel:n,seated:D,bite:P,turn:k,lookYaw:this.lookX,lookPitch:this.lookY,phase:s,weight:this.gestureWeight,gesture:b,phoneHeld:W,contact:b==="knock"?[-.183,.745,.409]:void 0,calm:u,snap:L}),this.body.setLight(Qr(T,z,f,h));let C=this.shadow.material.uniforms;this.a.soleL.getWorldPosition(C.l.value),this.a.soleR.getWorldPosition(C.r.value),this.shadow.position.set(T,this.root.position.y+.0047,z),C.axis.value.set(R,M),C.centre.value.copy(this.shadow.position)}anchor(e="eyes"){return this.a[e].getWorldPosition($o).toArray()}data(){return{who:this.key,visible:this.active,pose:this.gesture,body:this.body.state,eyes:this.anchor(),look:[this.lookX,this.lookY],transform:this.root.position.toArray(),controls:this.head.controls,head:this.head.meta?.project}}dispose(){this.body.dispose(),this.head.dispose(),this.shadow.removeFromParent(),Fe(this.shadow)}};var Ya=2*Math.PI,xt=(t,e,r)=>Math.min(r,Math.max(e,t));var er=(t,e,r,i)=>e+(t-e)*Math.exp(-r*i);var Za=te.spawn[1],Ue=te.stool;var Ja=[["redSeat",Ue[0],Ue[2],Ue[0],Ue[2],.243]];var $a={blue:{id:"blue",name:"蓝色水牌",xyz:te.left,center:te.leftStand,range:1.48},green:{id:"green",name:"绿色灯带",xyz:te.right,center:te.rightStand,range:1.84},red:{id:"red",name:"红胶凳",xyz:[Ue[0],.36,Ue[2]],center:[Ue[0],Ue[2]],range:1.55},watch:{id:"watch",name:"街沿",xyz:[.12,.057,4.91],center:[.12,4.91],range:2.24},door:{id:"door",name:"门前红毯",xyz:[te.entrance[0],.048,te.entrance[2]],center:[te.entrance[0],te.entrance[2]],range:.9}},ei={left:{name:"蓝招牌",xyz:[-3.5,2.42,.317],feedback:"蓝招牌一直亮。两滴声来自底下的水牌。"},pendant:{name:"吊灯",xyz:te.lamp,feedback:"滴声落下之后，门心的吊灯才暗。"},right:{name:"绿灯带",xyz:te.right,feedback:"整条绿灯都没动。回想站在右边时，哪儿的白光暗了？"}};var tr=`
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
}`,or=`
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
}`;function rr(t,e,r){let i=[],n=[],o=[],a=[],s=[],l=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],u=[2,1,0,3,2,0,4,5,6,4,6,7,0,1,5,0,5,4,7,6,2,7,2,3,3,0,4,3,4,7,1,2,6,1,6,5];for(let[d,p,w,L,A,W,D]of e){let P=i.length/3,T=d===208?[1,.041,.026]:d===221?[1,.86,.28]:d===284?[.86,.51,.24]:d===32||d===197?[1,.84,.54]:[.75,.91,1];for(let[z,g,k]of l)i.push(p+(A+W*2.28)*z,w+W*2.28*g,L+W*2.28*k),n.push(p,w,L,A),o.push(W,D,+(d===180)),a.push(...T);for(let z of u)s.push(P+z)}let f=new t.BufferGeometry;for(let[d,p,w]of[["position",i,3],["source",n,4],["fall",o,3],["tint",a,3]])f.setAttribute(d,new t.Float32BufferAttribute(p,w));f.setIndex(s);let m=new t.ShaderMaterial({name:"S1 • radiance",uniforms:r,transparent:!0,depthTest:!0,depthWrite:!1,side:t.FrontSide,blending:t.AdditiveBlending,toneMapped:!1,vertexShader:`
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
    }`}),h=new t.Mesh(f,m);return h.name="litAir",h.renderOrder=8,h.userData.kind="haze",h}var yt=t=>Math.min(1,Math.max(0,t)),Yr={ground:"GROUND",boards:"PRINT",glass:"GLAZE",car0:"PAINT",car1:"PAINT",bike:"PAINT",leaf:"FOLIAGE",fascia:"SIGN"};async function ar({THREE:t,scene:e,renderer:r,loadGLB:i,loadTexture:n,quality:o=1,base:a="门前/实时化/交接/"}){if(!Number.isInteger(o)||o<0||o>2)throw new RangeError("quality is 0, 1 or 2");a.endsWith("/")||(a+="/");let{scene:s}=await i(a+"front"+o+".glb"),l=s.userData,u={...l,anchors:te,bounds:Ft,colliders:Wt};if(l.quality!==o||!l.views)throw new Error("S1 批次或档位不匹配");let f={},m=new Set,h=new Map,d=new Set,p=[],w=[],L=!1,A=null,W=null;s.traverse(S=>{S.isMesh&&(m.add(S.geometry),d.add(S.material))});let P=(await Promise.allSettled(Object.entries(l.textures).map(async([S,G])=>{let v=await n(a+G);f[S]=v,v.flipY=!1,v.colorSpace=S==="art"||S==="vehicle"?t.SRGBColorSpace:t.NoColorSpace,v.anisotropy=S==="art"?Math.min(o?8:2,r.capabilities.getMaxAnisotropy()):1,S==="noise"&&(v.wrapS=v.wrapT=t.RepeatWrapping),S==="bake"&&(v.minFilter=t.LinearFilter,v.generateMipmaps=!1),v.needsUpdate=!0}))).find(S=>S.status==="rejected");if(P)throw ve(),P.reason;let T=S=>({value:S}),z=new t.Vector3,g=new t.Matrix4,k=new t.Matrix4,R=new t.Matrix4,M=new t.Frustum,_=[],X=new Set(["fixtures","car0","car1","bike"]),q={uWorldToFront:T(g),uEye:T(z),uMirrorVP:T(k),uGrain:T(f.noise),uIrr:T(f.bake),uSpill:T(f.spill),uArt:T(f.art),uPaint:T(f.vehicle),uTime:T(0),uDark:T(0),uWet:T(.12),uLamp:T(1),uGray:T(0),uExposure:T(1.074),uMirror:T(null),uMirrorWeight:T(0),uGlassVP:T(R),uGlassTex:T(null),uGlazeWeight:T(0)},H=o>0,b=new t.PerspectiveCamera,J=new t.Matrix4().makeScale(1,-1,1),V=new t.Matrix4,Q=new t.Matrix4,c=new t.Matrix4,x=new t.Matrix4,C=new t.Matrix4().makeScale(1,1,-1),F=new t.Matrix4().makeScale(-1,1,1);C.setPosition(0,0,.08);let I=-1,y=0,Y=0;s.traverse(S=>{if(!S.isMesh)return;let G=S.userData.kind,v=Yr[G]||"REGULAR";if(!h.has(v)){let B=v==="GLAZE",E={[v]:1};v==="GROUND"&&H&&(E.MIRROR=1),v==="GLAZE"&&H&&(E.PANES=1);let O=new t.ShaderMaterial({name:"S1 • "+v,vertexShader:tr,fragmentShader:or,defines:E,uniforms:q,side:t.DoubleSide,transparent:B,depthTest:!0,depthWrite:!B,forceSinglePass:!0,toneMapped:!1});h.set(v,O)}S.material=h.get(v),G==="glass"&&(S.renderOrder=5),(G==="car0"||G==="car1")&&(p.push(S),S.visible=!1),["glass","ground","leaf","wood"].includes(G)&&w.push(S)});for(let S of d)S.dispose();if(d.clear(),l.emission?.length){let S=rr(t,l.emission,q);m.add(S.geometry),h.set("AIR",S.material),w.push(S),s.add(S)}e.add(s),s.updateWorldMatrix(!0,!0),s.traverse(S=>{if(!S.isMesh)return;S.geometry.boundingBox||S.geometry.computeBoundingBox();let G=S.geometry.boundingBox.clone().applyMatrix4(S.matrix).expandByScalar(.036);_.push({o:S,box:G,source:X.has(S.userData.kind),car:p.includes(S)})});function ce(S,G){let v=l.views[G];if(!v)throw new RangeError("Unknown S1 camera: "+G);return s.updateWorldMatrix(!0,!1),V.set(...v.matrix.flat()).premultiply(s.matrixWorld),S.parent&&V.premultiply(Q.copy(S.parent.matrixWorld).invert()),V.decompose(S.position,S.quaternion,S.scale),S.scale.setScalar(1),S.near=.045,S.far=160,S.aspect=v.aspect,S.fov=2*Math.atan(1/v.projection[1][1])*180/Math.PI,S.projectionMatrix.set(...v.projection.flat()),S.projectionMatrixInverse.copy(S.projectionMatrix).invert(),S.updateMatrixWorld(!0),v}function Me(S,G,v,B){let E=b;!A&&v&&(A=new t.WebGLRenderTarget(o===1?368:608,o===1?224:368,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),A.texture.name="S1 / pavement",q.uMirror.value=A.texture),E.matrixAutoUpdate=!1,E.matrix.copy(s.matrixWorld).multiply(J).multiply(g).multiply(S.matrixWorld).multiply(J),E.updateMatrixWorld(!0),E.near=S.near,E.far=S.far,E.projectionMatrix.copy(S.projectionMatrix),E.projectionMatrix.elements[9]*=-1,E.projectionMatrixInverse.copy(E.projectionMatrix).invert(),k.copy(E.projectionMatrix).multiply(E.matrixWorldInverse).multiply(s.matrixWorld);let O=r.getRenderTarget(),$=r.getActiveCubeFace(),ee=r.getActiveMipmapLevel(),U=r.xr.enabled,N=r.autoClear,ue=r.getClearColor(new t.Color),se=r.getClearAlpha(),ae=r.shadowMap.autoUpdate,ne=w.map(me=>me.visible),ie=z.y;try{if(w.forEach(me=>me.visible=!1),r.xr.enabled=!1,r.autoClear=!0,r.shadowMap.autoUpdate=!1,v&&(r.setRenderTarget(A),r.setClearColor(593684,1)),z.y*=-1,v&&(r.render(s,E),Y++),z.y=ie,B){W||(W=new t.WebGLRenderTarget(o===1?320:512,o===1?176:288,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),W.texture.name="S1 / vertical glazing",q.uGlassTex.value=W.texture),E.matrix.copy(s.matrixWorld).multiply(C).multiply(g).multiply(S.matrixWorld).multiply(F),E.updateMatrixWorld(!0),E.projectionMatrix.copy(S.projectionMatrix),E.projectionMatrix.elements[8]*=-1,E.projectionMatrixInverse.copy(E.projectionMatrix).invert(),R.copy(E.projectionMatrix).multiply(E.matrixWorldInverse).multiply(s.matrixWorld);for(let me of _)me.o.visible=me.source&&(!me.car||p[0].visible);z.z=.08-z.z,r.setRenderTarget(W),r.setClearColor(0,0),r.render(s,E),Y++}}finally{z.setFromMatrixPosition(S.matrixWorld).applyMatrix4(g),w.forEach((me,Mt)=>me.visible=ne[Mt]),r.setRenderTarget(O,$,ee),r.setClearColor(ue,se),r.xr.enabled=U,r.autoClear=N,r.shadowMap.autoUpdate=ae}c.copy(S.matrixWorld),x.copy(S.projectionMatrix),I=G,y=0}function re(S,G,{wet:v=.16,dark:B=0,lamp:E=1,traffic:O=!1,gray:$=!1,exposure:ee=1.074,reflect:U=!0}={}){if(L)throw new Error("S1 已卸载");s.updateWorldMatrix(!0,!1),G.updateWorldMatrix(!0,!1),g.copy(s.matrixWorld).invert(),z.setFromMatrixPosition(G.matrixWorld).applyMatrix4(g),q.uTime.value=(q.uTime.value+Math.max(0,S))%2e3,q.uWet.value=yt(v),q.uLamp.value=yt(E),q.uDark.value=yt(B),q.uGray.value=$?1:0,q.uExposure.value=Math.max(.01,ee);let N=V.copy(G.projectionMatrix).multiply(G.matrixWorldInverse).multiply(s.matrixWorld);M.setFromProjectionMatrix(N);let ue=!1,se=!1;for(let ie of _)ie.inView=(!ie.car||!!O)&&M.intersectsBox(ie.box),ie.o.visible=!ie.car||!!O,ie.o.userData.kind==="glass"&&(ue=ie.inView),ie.o.userData.kind==="ground"&&ie.inView&&(se=!0);y+=Math.max(0,S);let ae=H&&U&&(v>.27||z.z>5.61)&&!$&&z.y>0&&z.z>.44&&se,ne=H&&U&&ue&&z.z>.36&&z.z<9.95&&!$;if(q.uGlazeWeight.value=ne?1:0,q.uMirrorWeight.value=ae?Math.max(z.z>5.61?.23:0,yt((v-.27)/.24)):0,ae||ne){let ie=+!!ae*4e3+ +!!ne*2e3+ +!!O*1e3+Math.round(yt(B)*20)*32+Math.round(yt(E)*20),me=!c.equals(G.matrixWorld)||!x.equals(G.projectionMatrix);(I<0||ie!==I||me&&(y>=(o===1?.08:.046)||S===0))&&Me(G,ie,ae,ne)}else I=-1;for(let ie of _)ie.o.visible=ie.inView}function ve(){if(!L){L=!0,s.removeFromParent();for(let S of m)S.dispose();for(let S of d)S.dispose();for(let S of h.values())S.dispose();for(let S of Object.values(f))S.dispose();A?.dispose(),W?.dispose()}}return{root:s,meta:u,move:Bt,setView:ce,update:re,dispose:ve,get reflectionCount(){return Y}}}function Zr(){let e=new Uint8Array(65536),r=57433,i=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=s=>{let l=Float32Array.from({length:s*s},i),u=m=>m*m*(3-2*m),f=(m,h,d)=>m+(h-m)*d;return(m,h)=>{let d=s*m,p=s*h,w=Math.floor(d),L=Math.floor(p),A=(w+1)%s,W=(L+1)%s,D=u(d-w),P=u(p-L);return f(f(l[L*s+w],l[L*s+A],D),f(l[W*s+w],l[W*s+A],D),P)}},o=[5,9,23,47,8,19,39].map(n);for(let s=0;s<128;s++)for(let l=0;l<128;l++){let u=(s*128+l)*4,f=m=>o[m](l/128,s/128);e[u]=255*(.476*f(0)+.294*f(1)+.154*f(2)+.076*f(3)),e[u+1]=255*(.573*f(4)+.279*f(5)+.148*f(6)),e[u+2]=255*i(),e[u+3]=255}let a=new pt(e,128,128,lt);return a.minFilter=st,a.magFilter=nt,a.generateMipmaps=!0,a.wrapS=a.wrapT=it,a.needsUpdate=!0,a}var ir=`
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
 }`,Jr=`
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
`;function nr(){let t=new Xe(48,24,12),e=new de({side:so,depthWrite:!1,toneMapped:!1,uniforms:{uStreet:{value:1},uVeilMap:{value:null},uRainTick:{value:0},uClouds:{value:Zr()},uTraffic:{value:new Z(22,7.83,0)}},vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:ir+"varying vec3 ray;void main(){gl_FragColor=vec4(roadNight(ray,cameraPosition),1.);}"});e.addEventListener("dispose",()=>e.uniforms.uClouds.value.dispose());let r=new fe(t,e);return r.renderOrder=-300,r.name="街外 · 雨雾",r}function sr(t,e){let r=e.material.uniforms,i=new Set;if(t.root.traverse(n=>{if(!n.isMesh)return;let o=n.material;if(!o?.isShaderMaterial||i.has(o)||!o.uniforms?.uGrain||!o.fragmentShader.includes("vec3 mappedOut="))return;i.add(o),r.uVeilMap.value=o.uniforms.uGrain.value,Object.assign(o.uniforms,r);let a=o.defines.GROUND?o.fragmentShader.replace("mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);","if(uStreet<.5)mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);").replace("vec3 mappedOut=tonemap(response);",Jr+`
 vec3 mappedOut=tonemap(response);`):o.fragmentShader;o.fragmentShader=ir+a.replace("#include <colorspace_fragment>",`
      #include <colorspace_fragment>
      if(uStreet>.5){
         float w=beyondBlock(p);
         if(w>.00001){
           vec3 c=roadNight(p-uEye,uEye);
           gl_FragColor.rgb=mix(gl_FragColor.rgb,c,w);
         }
      }
    `),o.needsUpdate=!0}),!r.uVeilMap.value||i.size<5)throw Error("缺少街面参数，夜雾未能接入。");return function(o,a=!1,s=!1){r.uStreet.value=a?0:1,!a&&!s&&(r.uRainTick.value+=Math.min(.067,o))}}var lr=7.69,Xt=1.376,$r=.322,ea=.178,cr=(t,e,r)=>{let i=Math.max(0,Math.min(1,(t-e)/(r-e)));return i*i*(3-2*i)};function ta(t){let e=t.geometry,{position:r,normal:i}=e.attributes,n=r.count,o=e.clone(),a=new Z,s=new po().setFromMatrix4(t.matrixWorld),l=Math.atan2(.074,2.751),u=Math.cos(l),f=Math.sin(l),m=new Float32Array(n*3),h=new Float32Array(n*3),d=new Float32Array(n),p=new Float32Array(n),w=Int32Array.from({length:n},(P,T)=>T),L=P=>{for(;P!==w[P];)w[P]=w[w[P]],P=w[P];return P},A=e.index.array;for(let P=0;P<A.length;P+=3){let T=L(A[P]);w[L(A[P+1])]=T,w[L(A[P+2])]=T}let W=new Map;for(let P=0;P<n;P++){a.fromBufferAttribute(r,P).applyMatrix4(t.matrixWorld);let T=a.x+.3005,z=a.z-7.361,g=m[P*3]=u*T+f*z,k=m[P*3+2]=u*z-f*T;m[P*3+1]=a.y;let R=Math.sign(g)||1,M=L(P);W.has(M)||W.set(M,{front:R,side:Math.sign(k),turn:!0,n:0,high:0,wide:0});let _=W.get(M);_.n++,_.high=Math.max(_.high,a.y),_.wide=Math.max(_.wide,Math.abs(k)),_.turn&&=Math.abs(k)>.697&&Math.abs(k)<1.037&&Math.hypot(g-R*Xt,a.y-ea)<.329,a.fromBufferAttribute(i,P).applyMatrix3(s).normalize(),h[P*3]=u*a.x+f*a.z,h[P*3+1]=a.y,h[P*3+2]=u*a.z-f*a.x}let D=[0,0,0,0];for(let P=0;P<n;P++){let T=W.get(L(P));T.high>1.214&&T.wide>.61&&(T.n===39||T.n===56)&&(p[P]=T.n===39?1:2),T.turn&&(d[P]=T.front*Xt,D[(T.front>0?2:0)+(T.side>0?1:0)]++)}if(Math.min(...D)<260||Math.max(...D)>930)throw Error("车轮索引变化，请复查车轴。");for(let P=0;P<A.length;P+=3)if(d[A[P]]!==d[A[P+1]]||d[A[P+2]]!==d[A[P]])throw Error("车轮与轮眉未分开。");return o.setAttribute("position",new bt(m,3)),o.setAttribute("normal",new bt(h,3)),o.setAttribute("hub",new bt(d,1)),o.setAttribute("pane",new bt(p,1)),o.computeBoundingSphere(),o.computeBoundingBox(),o.userData={rotating:D,total:n,parts:W.size,window:p.filter(P=>P>0).length},o}var oa=`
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
`,ra=`
  autoPane=pane;
  vec3 carP=position,carN=normal;
  if(abs(hub)>1.){
     vec2 centre=vec2(hub,.178);
     mat2 R=mat2(uRolling.x,uRolling.y,-uRolling.y,uRolling.x);
     carP.xy=centre+R*(position.xy-centre);
     carN.xy=R*normal.xy;
  }
`;function aa(t){if(!t.uniforms.uTraffic||!t.vertexShader.includes("*normal)")||!t.fragmentShader.includes("light*=.232;"))throw Error("街面材质更新，请重查车辆高光。");let e=t.vertexShader.replaceAll("vec4(position,","vec4(carP,").replace("*normal)","*carN)").replace("void main() {","void main() {"+ra);return new de({name:"雨夜 · 流动车漆",side:t.side,toneMapped:!1,defines:{PAINT:1},uniforms:{...t.uniforms,uRolling:{value:new St(1,0)}},vertexShader:`attribute float hub,pane;varying float autoPane;uniform vec2 uRolling;
`+e,fragmentShader:`varying float autoPane;
`+t.fragmentShader.replace("spec*=.68;",oa)})}function ia(t){let e=new Ke,r=[],i=[],n=[];for(let s of[-1,1])for(let l of[-.6,.6]){let u=r.length/3,f=s<0;for(let[m,h]of[[-1,-1],[1,-1],[1,1],[-1,1]])r.push(f?-2.316:2.269,f?.401:.55,l),i.push(m,h);n.push(u,u+1,u+2,u,u+2,u+3)}e.setAttribute("position",new Ve(r,3)),e.setAttribute("uv",new Ve(i,2)),e.setIndex(n),e.computeBoundingSphere(),e.boundingSphere.radius+=.77;let o=new de({uniforms:{uTraffic:t.uniforms.uTraffic},transparent:!0,blending:at,depthWrite:!1,toneMapped:!1,vertexShader:`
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
     }`}),a=new fe(e,o);return a.renderOrder=4,a.name="雨丝 · 灯前散射",a}function na(t){let e=[],r=s=>.5+.5*Math.sin(s*1521.7592);for(let s of[-Xt,Xt])for(let l of[-1,1])for(let u=0;u<47;u++){let f=u+s+l*19;e.push(s,r(.133+f),.877*l,r(2.937*f),r(4.23+f*1.38),r(3.17+f*1.367))}let i=new de({uniforms:{uTraffic:t.uniforms.uTraffic,uRainTick:t.uniforms.uRainTick},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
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
   }`}),n=new Ke,o=new vo(new Float32Array(e),6);n.setAttribute("position",new Zt(o,3,0)),n.setAttribute("seed",new Zt(o,3,3)),n.computeBoundingSphere(),n.boundingSphere.radius+=1.63;let a=new _t(n,i);return a.renderOrder=3,a.name="车轮 · 路沿积水",a}var Qt=class{constructor(e,r){let i=null;if(e.root.traverse(a=>{a.isMesh&&a.userData.kind==="car1"&&(i=a)}),!i)throw Error("无牌车母件缺失。");let n=ta(i),o=aa(i.material);this.body=new fe(n,o),this.body.visible=!1,this.body.name="隔街 · 过路车",this.body.add(ia(o)),e.meta.quality>0&&this.body.add(na(o)),this.live=o.uniforms.uTraffic.value,this.wheel=o.uniforms.uRolling.value,this.travel=0,this.round=0,this.muted=!1,r.add(this.body)}run(e,r){if(r){this.body.visible=!1,this.live.z=0,this.muted=!0;return}this.muted=!1,this.travel+=e,this.travel>=11.83&&(this.travel-=11.83,this.round++);let n=this.travel*4.43,o=17.15-n,a=cr(o,-14,-9.22)*(1-cr(o,12.13,17.15));this.live.set(o,lr,a),this.body.position.set(o,0,lr),this.body.visible=o>=-14.23&&o<=17.15;let s=n/$r;this.wheel.set(Math.cos(s),Math.sin(s))}stats(){return{phase:this.travel,pass:this.round,active:this.body.visible,position:this.body.position.toArray(),strength:this.live.z,rotation:this.wheel.toArray(),wheels:this.body.geometry.userData.rotating,window:this.body.geometry.userData.window,muted:this.muted}}dispose(){this.body.removeFromParent(),this.body.traverse(e=>{e.material?.dispose(),e.geometry?.dispose()})}};function pr(t){return()=>(t=Math.imul(1664525,t)+1013904223>>>0,t/4294967296)}function sa(t,e){let r=[],i=[],n=pr(46831);for(let s=0;s<t;s++){let l=-10+22*n(),u=1.36+n()*8.7,f=n(),m=n();for(let h of[0,1])r.push(l,0,u),i.push(f,m,h)}let o=new Ke;o.setAttribute("position",new Ve(r,3)),o.setAttribute("phase",new Ve(i,3));let a=new go(o,new de({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:e,vertexShader:`attribute vec3 phase; uniform float seconds,weather,lamp; varying vec4 light;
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
}`,fragmentShader:"varying vec4 light;void main(){gl_FragColor=light;}"}));return a.name="雨丝 · 屋檐以外",a.frustumCulled=!1,a.renderOrder=8,a}function la(t,e){let r=new Ee(1,1),i=new wo().copy(r),n=pr(181),o=[];for(let s=0;s<t;s++){let l=-6+14*n(),u=1.5+n()*3.96;Math.abs(l+.96)<.22&&Math.abs(u-2.33)<.22&&(u+=.75),o.push(l,u,n(),n())}i.instanceCount=t,i.setAttribute("phase",new mo(new Float32Array(o),4)),r.dispose();let a=new fe(i,new de({uniforms:e,toneMapped:!1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec4 phase;uniform float seconds,weather;varying vec2 v;varying float energy;
void main(){
 float age=fract(phase.z+seconds*(.44+.35*phase.w));
 float r=(.018+.285*sqrt(age))*(.7+.48*phase.w);
 vec3 pos=vec3(phase.x,.0035,phase.y)+vec3(position.x,0.,-position.y)*r;
 v=position.xy;energy=weather*(1.-smoothstep(.03,.44,age));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`,fragmentShader:`varying vec2 v;varying float energy;
void main(){float d=length(v);float width=max(.025,.82*fwidth(d));
 float ring=1.-smoothstep(.006,.006+width,abs(d-.4));
 gl_FragColor=vec4(.85,.87,.74,energy*ring*.428*min(1.,.067/width));}`}));return a.name="雨点 · 地砖水圈",a.frustumCulled=!1,a.renderOrder=3,a}function ca(t){let e=new fe(new Ee(1,1),new de({uniforms:t,transparent:!0,depthWrite:!1,toneMapped:!1,blending:at,vertexShader:`varying vec2 v;void main(){
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);v=position.xy;
 p.xy+=position.xy*vec2(1.63,1.42);p.z+=.137;gl_Position=projectionMatrix*p;}`,fragmentShader:"uniform float lamp;varying vec2 v;void main(){float r=length(v); float q=(.018*exp(-5.*r)+.081*exp(-16.*r)+.125*exp(-68.*r))*(1.-smoothstep(.28,.5,r)); gl_FragColor=vec4(1.,.88,.66,q*lamp);}"}));return e.name="门盏 · 小范围湿气散射",e.position.fromArray(te.lamp),e.position.y-=.034,e.renderOrder=7,e}function pa(){let t=new ct;t.name="水牌边缘 · 滴落";for(let e=0;e<2;e++){let r=new ct;r.position.set(-2.057+(e?.148:-.116),1.944,1.265);let i=new fe(new Xe(.0115,18,14),new Rt({color:10407628,roughness:.084,metalness:.12,opacity:.79,transparent:!0,clearcoat:1,clearcoatRoughness:.03,specularIntensity:.9,emissive:3168355,depthWrite:!1}));i.renderOrder=10;let n=new fe(new Xe(.0032,10,7),new wt({color:16775134,toneMapped:!1}));n.position.set(-.004,.003,.01),i.add(n);let o=new fe(new Ee(.004,1),new wt({color:12840447,transparent:!0,opacity:.24,toneMapped:!1,depthWrite:!1}));o.renderOrder=9,r.add(i,o),t.add(r)}return t}var Yt=class{constructor(e,r){let i=this.u={seconds:{value:0},weather:{value:.83},lamp:{value:1}};this.root=new ct,e.add(this.root),this.rain=sa([510,1170,1730][r],i),this.rings=la([43,107,168][r],i),this.beads=pa(),this.root.add(this.rain,this.rings,ca(i),this.beads)}step(e,r,i,n=-1){let o=this.u;o.seconds.value=(o.seconds.value+e)%1200,o.weather.value=er(o.weather.value,xt(r,0,1),4.11,e),o.lamp.value=i,this.rain.visible=this.rings.visible=o.weather.value>.014,this.beads.visible=n>0,n>0&&this.beads.children.forEach((a,s)=>{let l=n-(s?1.15:.6);a.visible=l>-.26&&l<1.43;let[u,f]=a.children,m=xt((l+.26)/.26,0,1),h=Math.max(l,0),d=-.011*m-.094*h-.592*h*h;u.position.y=d,u.scale.set(.88*m,(1.14+.24*h)*m,.81*m),f.position.y=d/2,f.position.z=-.004,f.scale.y=Math.abs(d),f.material.opacity=.24*(1-xt((h-.66)*1.7,0,1))})}dispose(){this.root.removeFromParent(),Fe(this.root)}};function dr(){let t=new fe(new Ee(1.93,1.93),new de({transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:"varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 p;void main(){
 vec2 feet=abs(abs(p)-vec2(.166,.168));float r=length(feet);
 float ao=.25*exp(-12.*r)+.71*(1.-smoothstep(.014,.039,r));
 float outer=length(p);ao+=.26*exp(-13.*outer*outer);
 vec2 axis=abs(p-vec2(-.087,.121));float m=max(axis.x,axis.y);
 float shadow=.249*(1.-smoothstep(.109,.311,m));
 gl_FragColor=vec4(.016,.031,.042,min(.88,ao+shadow));}`}));return t.rotation.x=-Math.PI/2,t.position.fromArray(te.stool),t.position.y=.004,t.name="红胶凳 · 足底接触影",t.renderOrder=2,t}var wi=["省电","均衡","精细"],da=Z,ua=["far","mid","near"],fa=["全景","隔街","斜侧","细节","全景灰模","雨夜"];function ha(t){t.setRenderTarget(null),t.setScissorTest(!1),t.autoClear=!0,t.setPixelRatio(1),t.setClearColor(594969,1),t.outputColorSpace=co,t.toneMapping=lo,t.toneMappingExposure=1.36,t.shadowMap.enabled=!1,t.info.autoReset=!1}function va(){let t=new yo(13295103,12552549,.63),e=new Et(16768156,10,6,2);e.position.fromArray(te.lamp);let r=new Et(11919359,3.34,6,2);r.position.set(-3.3,1.81,.749);let i=new Et(12244991,6.17,7,2);return i.position.set(.7,2.3,3.85),{ambient:t,key:e,left:r,rim:i}}var ur=class{constructor(e,r){this.r=e,ha(e),this.quality=r,this.tier=ua[r],this.scene=new ho,this.camera=new fo(56,1,.044,100),this.camera.rotation.order="YXZ",this.p=new da,this.views=[],this.proof=null,this.pose=null,this.frames=0,this.drawTime=0,this.settings={lamp:1,dark:0,water:.95},this.dynamic=1,this.burst=[],this.releaseSoon=!1}async mount(){let e=performance.now(),[r,i]=await Promise.allSettled([ar({THREE:ye,scene:this.scene,renderer:this.r,loadGLB:dt,loadTexture:bo,quality:this.quality,base:"front/"}),dt("stool/"+this.tier+".glb")]);if(this.releaseSoon||r.status==="rejected"||i.status==="rejected")throw r.value?.dispose(),Fe(i.value?.scene),r.reason||i.reason||Error("中断加载");if(this.front=r.value,this.views=fa.filter(o=>this.front.meta.views[o]),this.stool=i.value.scene,this.stool.position.fromArray(te.stool),this.stool.traverse(o=>{if(o.isMesh){this.c03=o;for(let a of[o.material.map,o.material.normalMap,o.material.roughnessMap])a.anisotropy=Math.min(this.quality?8:2,this.r.capabilities.getMaxAnisotropy()),a.needsUpdate=!0}}),!this.c03||this.c03.geometry.index.count/3!==ROOM.tiers[this.tier].tri)throw Error("红凳副本与工艺件不符。");this.light=va(),this.dark=dr(),this.sky=nr(),this.mist=sr(this.front,this.sky),this.scene.add(this.stool,this.dark,this.sky,...Object.values(this.light)),this.passing=new Qt(this.front,this.scene),this.rain=new Yt(this.scene,this.quality);let n=new xo(.83,1,40);this.ripple=new fe(n,new wt({color:16771245,transparent:!0,opacity:.35,toneMapped:!1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),this.ripple.rotation.x=-Math.PI/2,this.ripple.position.fromArray(te.stool),this.ripple.position.y=.006,this.ripple.name="回响落水 · 水圈",this.ripple.renderOrder=4,this.splash=new fe(new Xe(.0074,12,8),new Rt({color:14085631,clearcoat:1,roughness:.07,metalness:.13,emissive:3556432})),this.splash.name="孔底水滴",this.ripple.visible=this.splash.visible=!1,this.scene.add(this.ripple,this.splash),this.ready=performance.now()-e,this.resize()}resize(){if(this.releaseSoon||!this.front)return;let e=this.r.domElement,{width:r,height:i}=e.parentElement.getBoundingClientRect();if(r<=0||i<=0)return;let n=r,o=i;if(this.proof){let u=this.front.setView(this.camera,this.proof);n=Math.min(r,i*u.aspect),o=n/u.aspect}else{let u=r/i;this.camera.aspect=u,this.camera.fov=xt(65.1+14*(2.08-u),62.5,87),this.camera.near=.042,this.camera.far=110,this.camera.zoom=1,this.camera.updateProjectionMatrix()}this.w=n,this.h=o;let[a,s]=[[1.21,56e4],[1.84,121e4],[2.51,262e4]][this.quality],l=Math.min(devicePixelRatio||1,a,Math.sqrt(s/(n*o)))*(this.proof?1:this.dynamic);this.dpr=l,Object.assign(e.style,{position:"absolute",left:"50%",top:"50%",width:n+"px",height:o+"px",transform:"translate(-50%,-50%)"}),this.r.setSize(Math.max(1,Math.round(n*l)),Math.max(1,Math.round(o*l)),!1)}inspect(e=null){e&&!this.views.includes(e)||(this.proof=e,this.stool.visible=this.dark.visible=this.rain.root.visible=this.sky.visible=!e,this.resize())}respond(e,r,i){let n=this.stool,o=0;e>=0&&(o=(r?.031:.013)*Math.exp(-6.45*e)*Math.sin(36*e)),n.rotation.z=o,n.position.y=te.stool[1]+.178*Math.abs(Math.sin(o));let a=Math.sqrt(2*(.408-.0075)/9.81),s=i>=0&&i<a;this.splash.visible=s,s&&(this.splash.position.set(te.stool[0],.408-4.905*i*i,te.stool[2]),this.splash.scale.set(.76,1+i*2.1,.76));let l=i>=0?i-a:e;if(this.ripple.visible=l>=0&&l<.58,this.ripple.visible){let u=1-Math.pow(1-l/.58,2);this.ripple.scale.setScalar(.012+u*(r?.246:.181)),this.ripple.material.opacity=(.22+(r?.13:0))*Math.pow(1-u,.65)}}draw(e,r,{lamp:i=1,dark:n=0,water:o=.83,drip:a=-1,impact:s=-1,last:l=!1,fall:u=-1}={}){if(this.releaseSoon||!this.front)return;let f=this.camera,m=this.r;m.info.reset(),this.mist(e,!!this.proof,r?.calm),this.passing.run(e,!!this.proof||!!r?.calm),this.proof?this.front.update(e,f,{wet:this.proof==="雨夜"?.9:.12,gray:this.proof.includes("灰模"),dark:0,lamp:1,traffic:!1}):(f.zoom!==(r.zoom||1)&&(f.zoom=r.zoom||1,f.updateProjectionMatrix()),this.respond(s,l,u),f.position.set(r.x,r.y,r.z),f.rotation.set(r.pitch,r.yaw,r.roll||0,"YXZ"),f.updateMatrixWorld(!0),this.sky.position.copy(f.position),this.rain.step(e,o,i,a),this.light.key.intensity=12.2*i,this.light.ambient.intensity=.66*(1-n*.85),this.light.left.intensity=3.34*(1-n*.59),this.light.rim.intensity=6.17*(1-n*.74),this.front.update(e,f,{wet:.79+o*.18,dark:n,lamp:i,traffic:!1})),this.settings={lamp:i,dark:n,water:o},this.pose=r,m.render(this.scene,f),this.frames++}project(e){let r=this.p.fromArray(e).project(this.camera),i=(r.x+1)*this.w*.5,n=(1-r.y)*this.h*.5;return{x:i,y:n,ok:r.z>=-1&&r.z<=1&&i>=0&&i<=this.w&&n>=0&&n<=this.h}}stats(){let{calls:e,triangles:r,lines:i}=this.r.info.render,n=this.camera,o=this.r.getContext();return{quality:this.quality,tier:this.tier,buffer:[o.drawingBufferWidth,o.drawingBufferHeight],viewport:[this.w,this.h],frames:this.frames,proof:this.proof,draws:e,triangles:r,lines:i,mirrors:this.front?.reflectionCount,traffic:this.passing?.stats(),memory:{...this.r.info.memory},settings:{...this.settings},ready:this.ready,camera:{position:n.position.toArray(),quaternion:n.quaternion.toArray(),view:n.matrixWorld.toArray(),verticalFov:n.fov,aspect:n.aspect,projection:n.projectionMatrix.toArray()},master:this.front?.meta.master,variant:this.front?.meta.version,c03:this.c03?.geometry.index.count/3}}dispose(){if(!this.releaseSoon){this.releaseSoon=!0,this.passing?.dispose(),this.passing=null,this.front?.dispose(),this.rain?.dispose();for(let e of[this.stool,this.dark,this.sky,this.ripple,this.splash])Fe(e);this.scene.clear(),this.r.renderLists.dispose(),this.r.setRenderTarget(null),this.r.domElement.removeAttribute("style"),this.front=null,this.stool=null,this.c03=null}}};function Mi(t,e){let r=new ct,i=ko(442917),n=[],o=[],a=[],s=(d,p,w,L,A,W,D=1,P=0)=>{n.push(d,p,w),o.push(L,W,D,P);let T=new uo(A);a.push(T.r,T.g,T.b)};for(let d of[-1,1]){let p=["#ffc78a","#ffeead","#89dbd8","#ff6238","#eec37d","#bedbe7"];for(let w=0;w<48;w++){let L=d*(11.33+16*i()),A=.2+i()*14.76,W=.37+i()*3.54,D=p[Math.floor(i()*p.length)],P=.042+i()*.088;s(L,W,A,.25+i()*.52,D,P*(W>=2?.74:1)),W<2.24&&s(L,-W-.21,A,1.38+i()*1.42,D,P*.29,.093,1)}for(let w=0;w<5;w++){let L=d*(10.52+3.8*w),A=5.31+.34*i();s(L,3.25,A,.96,"#ffda96",.116),s(L,3.25,A,3.62,"#ff9b60",.025),s(L,-3.6,A,4,"#ff9846",.021,.134,1)}}for(let d=0;d<34;d++){let p=-15+i()*30,w=11.8+i()*7.5,L=.92+2.54*i();s(p,L,w,.36+i()*.61,d%2?"#ffe1b3":"#a4ded9",.069)}for(let d=0;d<7;d++){let p=8.45+d*2.73,w=7.53,L=d%2?"#fd5831":"#ffedb5";for(let A of[-.61,.61])s(-p,.74,w+A,.409,L,.358),s(-p,.738,w+A,1.32,L,.081),s(-p,-.925,w+A,1.433,L,.134,.14,1)}let l=new Ke;for(let[d,p,w]of[["position",n,3],["aLight",o,4],["aColor",a,3]])l.setAttribute(d,new Ve(p,w));let u={pixel:{value:760},t:e,power:{value:1}},f=new de({uniforms:u,transparent:!0,depthWrite:!1,blending:at,vertexShader:`attribute vec3 aColor;attribute vec4 aLight;uniform float pixel; varying vec3 tint;varying vec2 uvScale;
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
 }`}),m=new _t(l,f);m.frustumCulled=!1,m.renderOrder=2,r.add(m);let h=new fe(new Ee(69,41),new de({depthWrite:!1,transparent:!0,depthTest:!0,uniforms:u,vertexShader:"varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:`uniform float t,power;varying vec3 p;
   float grain(vec2 q){vec3 v=fract(q.xyx*vec3(.113,.197,.137)); v+=dot(v,v.yzx+19.1);return fract((v.x+v.y)*v.z);}
   void main(){
    float w=max(max(smoothstep(8.,9.95,-p.x),smoothstep(10.6,12.29,p.x)),smoothstep(6.09,7.73,p.z));
    if(w<.0001)discard;
    float n=grain(floor(p.xz*vec2(27.,88.))),n2=grain(floor(p.xz*vec2(16.,16.)));
    float strip=1.-smoothstep(.001,.024,abs(mod(p.z+.085,.69)-.344));
    float g=smoothstep(.2,1.,cos(p.x*.65+p.z*.23+.32*n));
    vec3 c=mix(vec3(.027,.079,.085),vec3(.142,.108,.076),g)*(.61+.3*n2+.39*n-.43*strip);
    gl_FragColor=vec4(c*(.55+.45*power),w*.76*(1.-smoothstep(10.,22.,length(p-cameraPosition))));
   }`}));return h.rotation.x=-Math.PI/2,h.position.set(0,-.056,4),h.renderOrder=1,r.add(h),t.scene.add(r),{root:r,step:d=>{u.pixel.value=t.r.domElement.height,u.power.value=.27+.73*d},dispose(){r.removeFromParent();for(let d of[h,m])d.geometry.dispose(),d.material.dispose()}}}export{ma as a,Mo as b,wi as c,ur as d,Mi as e,Jo as f};
