import{B as xt,C as wt,Ca as tt,D as kt,E as bt,M as no,Na as Ct,Oa as zt,P as et,Qa as ot,W as Mt,ab as Kt,bb as Pt,i as vt,ka as ro,l as mt,m as ht,n as gt,q as yt,u as oo,v as Ve,w as J}from"./KJLUEJBP.js";var Be=ROOM.audio,St=new Map,He=new Map,io=new Set,_t=[],W,nt,pt,so,co,le=!1,ze="porch",ue=null,Rt=0,jo=0,ao=0,Oe=(e,t,n=.09)=>{!e||!W||(e.gain.cancelScheduledValues(W.currentTime),e.gain.setTargetAtTime(t,W.currentTime,n))};function lt(e,t){let n=W.createGain();return n.gain.value=t,n.connect(e),n}function Co(){if(W&&W.state!=="closed")return;W=new(window.AudioContext||window.webkitAudioContext);let e=W.createDynamicsCompressor();e.threshold.value=-4,e.ratio.value=5,e.knee.value=7,e.connect(W.destination),nt=lt(e,.94),pt=lt(nt,1),so=lt(nt,1),co=lt(nt,1.17)}function ut(e){return!Be[e]||!W?Promise.resolve(null):(St.has(e)||St.set(e,fetch("sounds/"+Be[e].id,{credentials:"omit"}).then(t=>{if(!t.ok)throw Error();return t.arrayBuffer()}).then(t=>W.decodeAudioData(t)).catch(()=>(io.add(e),St.delete(e),null))),St.get(e))}function It(e,t,n,a=1,s=0,o=!1){let r=W.createBufferSource();r.buffer=t,r.loop=o,o&&t.duration>Be[e].duration+.015&&(r.loopStart=Math.min(1105/44100,t.duration-Be[e].duration),r.loopEnd=r.loopStart+Be[e].duration);let u=null,c=n;s&&W.createStereoPanner&&(u=W.createStereoPanner(),u.pan.value=Math.max(-1,Math.min(1,s)),u.connect(c),c=u);let m=lt(c,a);r.connect(m),r.start(0,{hit:.12,hard:.12,step:.08,step2:.08,ring:.07,knock:.095,reply:.06,tea:.11,bell:.09}[e]||0);let w=W.currentTime;return _t.push([e,Math.round(w*100)/100]),_t.length>50&&_t.shift(),r.onended=()=>{r.disconnect(),m.disconnect(),u?.disconnect()},{src:r,g:m,start:w}}var dt=.2,Qt=.25;function Ko(){if(ze.startsWith("free")){let t=ze==="freeRoom",n=ze==="freeCar";return{music:t?.245:.275,traffic:t?.045:n?.24:.25+Qt*.085,...dt>.01?{rain:dt*(t?.11:.36)}:{},...n?{engine:.5}:{}}}return{...ze==="battle"?{battle:.53}:{music:ze==="porch"?.39:.36},...{porch:{rain:.43,traffic:.1},street:{traffic:.32,rain:.15},hall:{rain:.088},metro:{rail:.51},drive:{engine:.55,traffic:.16},battle:{},end:{rain:.2}}[ze]||{}}}function Lt(){let e=++ao,t=le?Ko():{};for(let[n,a]of He)if(!(n in t)){He.delete(n),Oe(a.g,0,.13);try{a.src.stop(W.currentTime+.68)}catch{}}for(let[n,a]of Object.entries(t)){if(He.has(n)){Oe(He.get(n).g,a);continue}ut(n).then(s=>{if(!s||!le||e!==ao||He.has(n))return;let o=It(n,s,pt,0,0,!0);He.set(n,o),Oe(o.g,a,.31)})}}function At(){if(Rt++,ue?.src)try{ue.src.stop()}catch{}ue=null,Oe(pt,1,.2)}var _n={get on(){return le},get speaking(){return ue?.k||""},progress(e){return!ue||ue.k!==e?1:ue.src?Math.min(1,Math.max(0,(W.currentTime-ue.start)/Be[e].duration)):0},get level(){if(!ue?.src||!W||W.state!=="running")return 0;let e=Be[ue.k].curve,t=Math.floor((W.currentTime-ue.start-.056)*50);return[t-1,t,t+1].reduce((n,a)=>n+(parseInt(e[a],16)||0),0)/45},has(e){return!!Be[e]?.curve},stats(){return{on:le,state:W?.state||"new",mode:ze,line:ue?.k||"",level:this.level,errors:Array.from(io),loops:Array.from(He.keys()),trail:_t.slice(-16)}},async unlock(e=!0){try{if(!e)return le=!1,At(),Lt(),Oe(nt,0,.025),!0;Co();let t=W.resume();le=!0,Oe(nt,.94,.04),Lt();for(let n of["step","step2","tea","knock","reply","bell"])ut(n);return await t,!0}catch{return le=!1,!1}},toggle(){return this.unlock(!le)},climate(e,t){(Math.abs(e-dt)+Math.abs(t-Qt)>.13||e===0&&dt>0)&&(dt=e,Qt=t,le&&ze.startsWith("free")&&Lt())},set(e){e!==ze&&(ze=e,Lt())},speed(e){let t=He.get("engine");t&&t.src.playbackRate.setTargetAtTime(.79+Math.min(1,Math.abs(e)/16)*.55,W.currentTime,.13)},warm(e=[]){if(le)for(let t of e)ut(t)},say(e){if(At(),!le||!this.has(e))return!1;let t=Rt;return ue={k:e},ut(e).then(n=>{if(!(t!==Rt||!le)){if(!n){At();return}Oe(pt,.34,.04),ue={k:e,...It(e,n,co,{J4:1.28,J5:1.58,M2:1.52}[e]||1)},ue.src.addEventListener("ended",()=>{t===Rt&&(ue=null,Oe(pt,1,.17))},{once:!0})}}),!0},stop:At,play(e,t=1,n=0){if(!le||e==="rain")return;let a={foot:++jo%2?"step":"step2",water:"tea",click:"page",win:"bell",carStart:"motor",drive:"motor",turn:"latch",brake:"rub",arrive:"bell",error:"knock",select:"page",throw:"swipe",parry:"ring",guard:"knock",strike:"hit",block:"hard",crack:"dust",hurt:"hard",cue:"tea",charge:"breath",warning:"swipe",dodge:"swipe"}[e]||e,s=performance.now();ut(a).then(o=>{o&&le&&performance.now()-s<850&&It(a,o,so,Math.min(1.3,t*.9),n)})}};document.addEventListener("visibilitychange",()=>{!W||!le||(document.hidden?W.suspend():W.resume()).catch(()=>{})});window.addEventListener("pagehide",()=>{W&&W.suspend().catch(()=>{})});window.addEventListener("pageshow",()=>{W&&le&&W.resume().catch(()=>{})});for(let e of["pointerdown","touchend","keydown"])addEventListener(e,()=>{le&&W&&W.state!=="running"&&W.resume().catch(()=>{})},{passive:!0,capture:!0});var lo=`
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
}`;var Tt=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,Io={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function uo(e,t){let n={uPGrade:{value:t},uPKey:{value:new e.Vector3},uPColor:{value:new e.Vector3},uPAmbient:{value:new e.Vector3},uPRim:{value:new e.Vector3},uPExposure:{value:1}};function a(s={}){let o=(r,u)=>{let c=s[r]??Io[r];c?.isVector3?u.value.copy(c):c?.isColor?u.value.set(c.r,c.g,c.b):u.value.fromArray(c)};o("key",n.uPKey),n.uPKey.value.normalize(),o("color",n.uPColor),o("ambient",n.uPAmbient),o("rim",n.uPRim),n.uPExposure.value=s.exposure??1}return a(),{uniforms:n,setLight:a}}var po=Tt+`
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
}`;var Re=(e,t,n)=>Math.min(n,Math.max(t,e)),Ie=(e,t=0)=>Number.isFinite(e)?e:t,Qo="881807c91119ec95c6a7ebfdfe0b6734531b2ce1e4c3875c6cec408eea92c2d0",ae=e=>({value:e});function fo(e,t,{width:n,height:a,depth:s,channels:o}){let r=s?new e.Data3DTexture(t,n,a,s):new e.DataTexture(t,n,a);return r.format=o===1?e.RedFormat:e.RGBAFormat,r.type=e.UnsignedByteType,r.colorSpace=e.NoColorSpace,r.magFilter=e.LinearFilter,r.minFilter=e.LinearFilter,r.generateMipmaps=!1,r.unpackAlignment=1,s||(r.wrapS=e.RepeatWrapping),r.needsUpdate=!0,r}function Uo(e){let n=new Uint8Array(442368),a=18370537;for(let o=0;o<n.length;o++)a^=a<<13,a^=a>>>17,a^=a<<5,n[o]=a&255;let s=fo(e,n,{width:48,height:48,depth:48,channels:4});return s.wrapS=s.wrapT=s.wrapR=e.RepeatWrapping,s.generateMipmaps=!0,s.minFilter=e.LinearMipmapLinearFilter,s.needsUpdate=!0,s}async function vo({THREE:e,loadGLB:t,quality:n=1,base:a="ji/",shirt:s=!1,gltf:o=null}={}){if(![0,1,2].includes(n)||!e||!o&&!t)throw Error("缺少人物三维加载器或档位。");let r=o||await t(a+"ji"+n+".glb"),u=r.scene,c=u.userData,m=new e.Group;m.name="鸡霸 · M1-03",m.add(u);let w=new Set,b=new Set,k=new Set,p=new Set,l={},L=!1;function _(){if(!L){L=!0,m.removeFromParent();for(let A of[...p,...w,...b,...k])A.dispose();m.clear()}}try{let I=function(i={}){T=i,M||q(i)},j=function(i){i?.isQuaternion?x.uTurn.value.copy(i).normalize():i&&(Array.isArray(i)||ArrayBuffer.isView(i))?x.uTurn.value.fromArray(i).normalize():x.uTurn.value.identity();let d=x.uTurn.value;Number.isFinite(d.lengthSq())||d.identity(),d.w<0&&d.set(-d.x,-d.y,-d.z,-d.w)},h=function(i){y=!!i,l.shirt.visible=y,x.uBent.value=+y},Z=function(i=0,d={}){let O=Re(Ie(d.jaw,v?.34:0),0,1);x.uAct.value.set(Re(Ie(d.blink),0,1),Re(Ie(d.brow),-1,1),Re(1-O/.34,0,1),Re((O-.34)/.66,0,1)),x.uTalk.value.set(Re(Ie(d.round),0,1),Re(Ie(d.smile),-1,1),0,0),x.uGaze.value.set(Re(Ie(d.gazeX),-1,1)*.239,Re(Ie(d.gazeY),-1,1)*.136),"turn"in d&&j(d.turn)},K=function(i,d=null,{keepCamera:O=!1}={}){d&&c.views[d]&&!H.has(i)&&H.set(i,{position:i.position.clone(),q:i.quaternion.clone(),scale:i.scale.clone(),aspect:i.aspect,zoom:i.zoom,fov:i.fov,near:i.near,far:i.far,filmOffset:i.filmOffset,view:i.view?{...i.view}:null,projection:i.projectionMatrix.clone(),inverse:i.projectionMatrixInverse.clone()});let P=d?c.views[d]:null;if(d&&!P)throw Error("没有该人物机位 "+d);M=d,v=!!P;let U=P?.rig==="窗";x.uRig.value=P?U?2:1:0,x.uClay.value=+!!P?.clay,x.uBare.value=+!!P?.noFrames;for(let f of["metal","frame","lens"])l[f].visible=!P?.noFrames;for(let f of["hair","volume","brow"])l[f].visible=!P?.clay;if(P){let f=new e.Matrix4().set(...P.world.flat());m.updateWorldMatrix(!0,!1),f.premultiply(m.matrixWorld),i.parent&&(i.parent.updateWorldMatrix(!0,!1),f.premultiply(i.parent.matrixWorld.clone().invert())),f.decompose(i.position,i.quaternion,i.scale),i.scale.setScalar(1),i.view=null,i.filmOffset=0,i.aspect=.75,i.zoom=1,i.fov=P.fov,i.near=.01,i.far=15,i.updateProjectionMatrix(),i.updateMatrixWorld(!0),q({key:U?[.594,.193,.092]:[-.325,.345,.501],color:U?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:U?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,P.exposure)}),j(null),Z()}else{let f=H.get(i);if(f&&!O){i.position.copy(f.position),i.quaternion.copy(f.q),i.scale.copy(f.scale);for(let X of["aspect","zoom","fov","near","far","filmOffset","view"])i[X]=f[X];i.projectionMatrix.copy(f.projection),i.projectionMatrixInverse.copy(f.inverse),i.updateMatrixWorld(!0)}H.delete(i),q(T),Z()}return P?{...P,aspect:.75,background:U?13025719:2371380}:null};if(u.traverse(i=>{i.isMesh&&(p.add(i.material),w.add(i.geometry),l[i.userData.kind]=i)}),c.project!==Qo||c.quality!==n||!c.textures?.skip||!c.textures?.density||!l.skin)throw Error("胸像或机位批次不一致。");let A={};for(let[i,d]of Object.entries(c.textures)){let O=await r.parser.getDependency("bufferView",d.bufferView);if(O.byteLength!==d.bytes)throw Error("材质数据解码错误 "+i);let P=fo(e,new Uint8Array(O),d);A[i]=P,k.add(P)}let Q=Uo(e);k.add(Q);let{uniforms:F,setLight:q}=uo(e,A.grade),T={},M=null,v=!1,y=s,z=c.textures.density,x={uRig:ae(0),uClay:ae(0),uBare:ae(0),uBent:ae(+y),uPixelGain:ae(32e-5),uTurn:ae(new e.Quaternion),uAct:ae(new e.Vector4(0,0,1,0)),uTalk:ae(new e.Vector4),uHinge:ae(new e.Vector3(0,-.076,-.09)),uGaze:ae(new e.Vector2),uBaseNoise:ae(Q),uEyePigment:ae(A.eye),uDensity:ae(A.density),uSkip:ae(A.skip),uVScale:ae(c.textures.skip.extent),uLow:ae(new e.Vector3().fromArray(z.lo)),uHigh:ae(new e.Vector3().fromArray(z.hi))},S={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},C=new e.Vector4;for(let[i,d]of Object.entries(l)){let O={[i.toUpperCase()]:1,HAIR_STEPS:[28,45,64][n]},P=Object.hasOwn(S,i),U=new e.ShaderMaterial({name:"鸡霸 · "+i,defines:O,vertexShader:lo,fragmentShader:po,uniforms:{...F,...x,uCentre:ae(d.position.clone()),uHalf:ae(d.scale.x)},transparent:P,toneMapped:!1,depthTest:!0,depthWrite:!P,side:["brow","hair","teeth"].includes(i)?e.DoubleSide:e.FrontSide,forceSinglePass:!0});d.material=U,b.add(U),d.renderOrder=P?11+S[i]:0,d.geometry.computeBoundingSphere(),d.geometry.boundingSphere.radius+=.125/d.scale.x,(i==="hair"||i==="brow")&&(d.onBeforeRender=(f,X,re)=>{f.getCurrentViewport(C),x.uPixelGain.value=2/Math.max(1,C.w*re.projectionMatrix.elements[5])})}for(let i of p)i.dispose();p.clear();let H=new WeakMap;return h(s),Z(),{root:m,update:Z,setLight:I,poseNeck:j,setView:K,setShirt:h,dispose:_,meta:c,uniforms:F,tonemapGLSL:Tt,get mode(){return M},get turn(){return x.uTurn.value},get source(){return u},get controls(){return{act:x.uAct.value.toArray(),talk:x.uTalk.value.toArray(),gaze:x.uGaze.value.toArray(),turn:x.uTurn.value.toArray()}}}}catch(A){throw _(),A}}function Xo(){let t=new Uint8Array(262144),n=8799189,a=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),s=Float32Array.from({length:32*256},()=>2*a()-1),o=(c,m)=>{let w=(c+256&255)*32,b=m>>3&31,k=b+1&31,p=(m&7)/8,l=p*p*(3-2*p);return(1-l)*s[w+b]+l*s[w+k]},r=c=>Math.sin(c*2*Math.PI);for(let c=0;c<256;c++)for(let m=0;m<256;m++){let w=c/256,b=m/256,k=(c*256+m)*4,p=r(64*w+r(56*b)*.151),l=r(56*b+.126*p),L=.72*o(c,m)+.165*o(c-1,m+5)+.115*o(c+1,m+2),_=.38*r(5*b+w)+.31*r(16*w+.27*p)+.31*r(3*w+b);t[k]=126+67*p+48*l+23*(a()-.5),t[k+1]=127+64*r(59*(w+b)+.059*p)+34*_+44*(a()-.5),t[k+2]=127+114*L+18*(a()-.5),t[k+3]=255*a()}let u=new Mt(t,256,256,yt,gt);return u.magFilter=mt,u.minFilter=ht,u.generateMipmaps=!0,u.wrapS=u.wrapT=vt,u.needsUpdate=!0,u}var Go=`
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
 }`,Yo=`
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
 }`;function mo(e,t){if(!t?.tonemapGLSL||!t?.uniforms?.uPGrade)return null;let n=Xo(),a={uHead:{value:new J},uHandL:{value:new J},uHandR:{value:new J},uCotton:{value:n}};for(let s of e){let o=s.userData.fabric.toUpperCase(),r=s.material,u=new et({name:"衣身 · "+s.userData.fabric,uniforms:{...t.uniforms,...a},vertexColors:!0,vertexShader:Go,fragmentShader:t.tonemapGLSL+Yo,defines:{[o]:1},side:r.side,toneMapped:!1});s.material=u,r.dispose()}return{draw(s){let o=s.eyes.getWorldQuaternion(Zo);a.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(s.eyes.getWorldPosition(Jo)),s.handL.getWorldPosition(a.uHandL.value),s.handR.getWorldPosition(a.uHandR.value)},dispose(){n.dispose()}}}var Zo=new Ve,Jo=new J;var at=Math.PI,wo=2*at,ko=new J(0,1,0),Yt=new J(0,0,1),$o=new J(1,0,0),V=(e=0,t=0,n=0)=>new J(e,t,n),Se=()=>new Ve,ke=(e,t)=>e.clone().sub(t),Te=e=>e.normalize(),Y=(e,t,n)=>e+(t-e)*n,en=(e,t,n)=>e.clone().lerp(t,n),rt=e=>Math.max(0,Math.min(1,e)),Ne=(e,t,n)=>Math.min(n,Math.max(t,e)),ye=(e,t=0,n=1)=>{let a=rt((e-t)/(n-t));return a*a*(3-2*a)},Vt=(e,t,n,a,s)=>ye(e,t,n)*(1-ye(e,a,s)),ho=(e,t,n)=>Math.exp(-((e-t)*(e-t)/(n*n))),Qe=(e,t,n)=>Se().setFromEuler(new kt(e,t,n,"YXZ")),Ue=(e,t)=>Se().setFromAxisAngle(e,t),De=(e,t)=>V().crossVectors(e,t),We=(e,t)=>Te(ke(t,e)),it=(e,t)=>e.clone().addScaledVector(t,-e.dot(t)),go=e=>e-Math.floor(e),we=(e,t=0)=>Number.isFinite(e)?e:t,de=(e,t)=>{let n=e.clone().normalize(),a=it(t,n);return a.lengthSq()<1e-7&&a.copy(it(Math.abs(n.z)<.9?Yt:ko,n)),a.normalize(),Se().setFromRotationMatrix(new wt().makeBasis(n,a,De(n,a)))},Ht=(e,t)=>Se().setFromUnitVectors(e.clone().normalize(),t.clone().normalize()),Ut=["index","middle","ring","pinky","thumb"],Xt=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),Gt=1.108;function bo(e,t,n,a,s){let o=ke(t,e),r=Ne(o.length(),Math.abs(a-s)+.0012,a+s-44e-5);o.normalize();let u=(a*a-s*s+r*r)/(2*r),c=it(n,o);return c.lengthSq()<1e-6&&(c=it(Math.abs(o.x)>.9?Yt:$o,o)),{at:e.clone().addScaledVector(o,u).addScaledVector(c.normalize(),Math.sqrt(Math.max(0,a*a-u*u))),end:e.clone().addScaledVector(o,r)}}function tn(e,t,n){let a={};for(let o of Xt)a[o]=0;if(!Xt.includes(e)||e==="idle")return a;let s=e==="strike"?Vt(t,.004,.241,.709,.995):e==="stagger"?Vt(t,0,.226,.501,1):Vt(t,0,.316,.689,1);return a[e]=s*n,a}function on(e,t,n,a,s,o,r,u=1){let c=e.sign,m=(u-1)/1.24,w=Gt*u,b=.557/u,k=.276,p=k-w*b,l,L,_;if(t<b)l=k-t*w,L=-.176*(1-ye(t*u,.001,.112))+.47*ye(t*u,.396,.557),_=0;else{let x=(t-b)/(1-b);l=Y(p,k,ye(x))-w*(1-b)*(x-3*x*x+2*x*x*x),L=Y(.47,-.176,ye(x,.117,.789))+.12*Math.sin(Math.PI*ye(x,.012,.401)),_=(.076+.158*m)*Math.sin(at*x)**(1.55-.25*m)}let A=Qe(L*n,.102*c+s*.069+r*c*.046,0),Q=0,F=Math.sin(L*n),q=Math.cos(L*n);for(let x=0;x<e.sole.length;x+=2)Q=Math.max(Q,e.sole[x+1]*F-e.sole[x]*q);let T=L<0?-.058:.179,M=V(0,-e.height,T),v=T-M.applyQuaternion(A).z,y=c<0?o*.139:o*.018;return{at:V(c*(Y(.131,.092,n)+.054*r),Q+_*n,Y(-c*.035,l,n)+v-.017*n-y+c*r*.089),rot:A,lift:_*n,ground:Q,u:t,dist:l}}function nn(e){if(!e?.isObject3D||!["ji","nan"].includes(e.userData?.actor)||![1,2,3,4].includes(e.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let t={},n=[];if(e.traverse(r=>{r.isBone&&r.userData.bodyJoint&&(t[r.userData.bodyJoint]={node:r,rest:V(),pos:V(),rot:Se(),offset:r.position.clone(),tip:V().fromArray(r.userData.tip)}),r.isSkinnedMesh&&n.push(r)}),Object.keys(t).length!==[0,52,64,66,66][e.userData.bodySpec]||n.length!==5)throw Error("缺少人物衣片或肢体骨。");let a=r=>{if(r.done)return;let u=t[r.node.parent?.userData.bodyJoint];u&&(a(u),r.parent=u),r.rest.copy(r.offset),u&&r.rest.add(u.rest),r.pos.copy(r.rest),r.done=!0};Object.values(t).forEach(a);let s={},o=n.find(r=>r.userData.fabric==="Rubber").geometry.attributes.position;for(let r of["l","r"]){let u=r==="l"?1:-1,c=t["thigh_"+r],m=t["calf_"+r],w=t["foot_"+r],b=t["upperarm_"+r],k=t["lowerarm_"+r],p=t["hand_"+r],l=t["middle_01_"+r].rest,L=We(p.rest,l),_=We(t["pinky_01_"+r].rest,t["index_01_"+r].rest),A=Te(De(L,_)).multiplyScalar(u),Q=De(L,A).normalize(),F=We(b.rest,k.rest),q=We(k.rest,p.rest),T=e.userData.bends||1,M=[];for(let z=1;z<T;z++){let x=z/T,S=de(en(F,q,x),ke(q,F));M.push({node:t["arc"+z+"_"+r],t:x,inverse:S.invert()})}let v=Ut.slice(0,4).map(z=>[1,2,3].map(x=>{let S=t[z+"_0"+x+"_"+r],C=We(S.rest,S.tip);return de(C,De(C,A)).invert()})),y=[];for(let z=0;z<o.count;z++){let x=o.getX(z),S=o.getY(z),C=o.getZ(z);x*u>0&&S<.021&&y.push(S-w.rest.y,C-w.rest.z)}s[r]={sign:u,arc:M,digitFrames:v,band:e.userData.elbowLength||0,wrist:t["wrist_"+r],sole:y,height:w.rest.y,L1:m.offset.length(),L2:w.offset.length(),leg:c,shin:m,ankle:w,toe:t["ball_"+r],clav:t["clavicle_"+r],upper:b,lower:k,hand:p,upperDir:F,sleeve:t["sleeve_"+r],twist:t["twist_"+r],A:k.offset.length(),B:k.rest.distanceTo(p.rest),basisA:de(F,q).invert(),basisB:de(q,F).invert(),basisPalm:de(L,_).invert(),across:_,palmDir:L,palmN:A,bendAxis:Q}}if(e.userData.grip){let r=e.userData.grip;Object.assign(s.r,{phoneQ:Se().fromArray(r.q),phoneP:V().fromArray(r.center),grip:r.joints.map(u=>Se().fromArray(u))})}for(let r of n)r.boundingSphere=new xt(V(0,.87,.005),1.09),r.castShadow=!0,r.receiveShadow=!0;return{b:t,feet:s,meshes:n}}function ge(e,t,n){let a=e.parent;a?(e.pos.copy(e.offset).applyQuaternion(a.rot).add(a.pos),e.node.quaternion.copy(a.rot).invert().multiply(t)):(e.pos.copy(n||e.rest),e.node.position.copy(e.pos),e.node.quaternion.copy(t)),e.rot.copy(t)}function Xe(e,t){let n=e.parent;e.pos.copy(e.offset).applyQuaternion(n.rot).add(n.pos),e.rot.copy(n.rot).multiply(t),e.node.quaternion.copy(t)}function Pe(e,t,n){let a=new bt;return a.name="ji_anchor_"+n,a.position.copy(t),e.add(a),a}function rn(e,t){let n=e.leg.offset.clone().applyQuaternion(e.leg.parent.rot).add(e.leg.parent.pos),a=V(.13*e.sign,.006,1).applyQuaternion(t.rot),{at:s,end:o}=bo(n,t.at,a,e.L1,e.L2);ge(e.leg,Ht(e.shin.offset,ke(s,n))),ge(e.shin,Ht(e.ankle.offset,ke(o,s))),ge(e.ankle,t.rot),Xe(e.toe,Se())}function an(e,t,n,a){let s=n.angleTo(a),o=e.band/Math.max(1e-6,Math.tan(.5*s)),r=Te(it(a,n));for(let{node:u,t:c,inverse:m}of e.arc){let w=c*s,b=t.clone().addScaledVector(n,-e.band+o*Math.sin(w)).addScaledVector(r,o*(1-Math.cos(w))),k=n.clone().multiplyScalar(Math.cos(w)).addScaledVector(r,Math.sin(w)),p=de(k,ke(a,n)).multiply(m);u.offset.copy(b).sub(e.upper.pos).applyQuaternion(e.upper.rot.clone().invert()),u.node.position.copy(u.offset),ge(u,p)}}var Et={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},yo=at/180;function sn(e,t,n,a,s,o){let r=e.digitFrames[a][t-1],u=e.palmDir.clone().applyQuaternion(Ue(e.palmN,n*o*yo)),c=De(u,e.palmN).normalize();return u.applyQuaternion(Ue(c,s*yo)),de(u,c).multiply(r)}function xo(e,t,n,a){let{phase:s,g:o,walk:r,wave:u,clock:c,twist:m,strike:w,knock:b,follow:k}=a,p=n==="l",l=t.sign,L=p?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,_=o.guard+.56*o.stagger,A=rt(L+.56*_),F=(a.nan?1:0)*(p?-.023:.027)+(.081*A+.028*o.stagger)+r*.021*Math.sin(u-at*.4)*l,q=p?-.045*o.guard:.059*o.listen-.22*o.point-.245*w-.085*o.phone-.133*o.knock;Xe(t.clav,Qe(.012,l*q,l*F));let T=t.upper.offset.clone().applyQuaternion(t.clav.rot).add(t.clav.pos),M=Math.sin(c*1.61+l*.49)*.006,v=-l*r*Math.cos(u-.012),y=V(l*(.093+.018*r+.0039*Math.sin(.98*c)+.003*l),-.452+M*.26+.059*v*v+.004*l,.069+M+v*.174+.019*l-.009*l*Math.cos(c*.937)).add(T);a.run>0&&(y.y+=a.run*(.193+.057*v),y.z+=a.run*(.108+.046*v)),a.nan&&(y.z+=p?.027:-.021,y.y+=p?.017:-.001,y.x+=l*(p?.011:.006)),y.x=l*Math.max(l*y.x,.267+.029*r+.019*_);let z=de(V(.041*l,-1,.058+v*.23+.046*l),V(.16*l,.046,1)).multiply(t.basisPalm),x=V(.457*l,-.24,-.911),S=(g,R,N,E,oe,te,G)=>{g<=0||(y.lerp(T.clone().add(V(R*l,N,E)),g),z.slerp(de(V(...oe),V(...te)).multiply(t.basisPalm),g),x.lerp(V(...G),g))};if(p?(S(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),S(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),S(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),S(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(S(o.point,-.066,-.327+.013*Math.sin(wo*s),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),S(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),S(o.phone,.026,-.176+.019*Math.sin(s*at),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),S(o.knock,-.041,-.335-.062*b,.237+.023*b,[.194,-.151-.244*b,.935],[.096,.931,.223],[-.779,-.93,-.662]),S(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),S(o.strike,-.136+.078*w,-.113+.103*w-.114*k,.219+.226*w,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),S(o.stagger,.123,-.097-.126*s,.217,[-.32*l,.75,.611],[-.75*l,-.03,.417],[l,-.916,-.64]),p||(y.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),y.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!p&&o.knock>0){let g=a.contact,R=V(g.x-.00236,g.y+.11698+.087*(1-b),g.z-.13186-.021*(1-b)),N=4*o.knock*(1-o.knock);y.lerp(R,o.knock),y.x-=.041*N,y.y+=.055*N,y.z+=.038*N,x.lerp(V(-.94,-.66,-.49),o.knock)}if(a.sit>0){let g=a.bite,R=ye(g,.04,.98),N=V(Y(-.154,-.145,R),Y(.887,1.097,R),Y(.239,.204,R)),E=V(.159,.856,.304);y.lerp(p?E:N,a.sit),x.lerp(V(.94*l,-.88,-.315),a.sit);let oe=p?V(-.5,-.34,.862):V(.87,.23,.37);z.slerp(de(oe,V(.02,.91,.12)).multiply(t.basisPalm),a.sit)}let C=ke(y,T),I=C.length(),j=t.A+t.B-.011;I>j-.018&&y.copy(T).addScaledVector(C,(j-.018+.018*Math.tanh((I-j+.018)/.018))/I);let{at:h,end:Z}=bo(T,y,x,t.A,t.B),H=We(T,h),K=We(h,Z),i=de(H,K).multiply(t.basisA),d=de(K,H).multiply(t.basisB),O=Te(t.palmDir.clone().applyQuaternion(z)),P=Te(it(t.across.clone().applyQuaternion(d),K)),U=Ht(K,O),f=-l*(.478+.136*r-.037*Math.sin(c*1.42));p?(f=Y(f,1.304,o.guard),f=Y(f,-.533,o.strike),f=Y(f,1.184,o.stagger),f=Y(f,.987,o.support)):(f=Y(f,.683,o.point),f=Y(f,-.62,o.listen),f=Y(f,.41-.12*b,o.knock),f=Y(f,.86,o.guard),f=Y(f,-.506-.795*w,o.strike),f=Y(f,-1.223,o.stagger),f=Y(f,.215,o.phone));let X=.523+.336*(p?0:o.strike)+.133*o.support+(p?0:.19*o.listen),re=U.angleTo(Se());re>X&&U.slerp(Se(),1-X/re);let _e=de(K,P).multiply(t.basisPalm);if(z=U.multiply(Ue(K,f)).multiply(_e),!p&&o.knock>0){let g=de(V(.007,-.351+.12*(1-b),.936),V(.997,.019,-.023)).multiply(t.basisPalm);z.slerp(g,o.knock),f=Y(f,-1.037,o.knock)}if(!p&&t.phoneQ&&o.phone>0){let g=Te(V(.289,.678+.093*Math.cos(s*at),-.793)),R=Te(De(ko,g)),N=Te(De(g,R)),E=de(R,N).multiply(Ue(Yt,.196)).multiply(t.phoneQ.clone().invert());z.slerp(E,o.phone),f=Y(f,.31,o.phone)}if(ge(t.upper,i),ge(t.lower,d),ge(t.twist,Ue(K,f*.839).multiply(d)),ge(t.hand,z),t.sleeve){let R=Ht(t.upperDir.clone().applyQuaternion(t.clav.rot),H).multiply(t.clav.rot).slerp(i,.147);ge(t.sleeve,R)}an(t,h,H,K),t.wrist&&ge(t.wrist,t.twist.rot.clone().slerp(z,.5));let $=p?o.support:o.phone,ve=p?.132*o.guard:.029*o.knock+.59*o.point,me=.72*o.guard+.59*o.strike+.83*o.stagger+(p?.38*o.support:.62*o.listen);for(let g=0;g<5;g++){let R=Ut[g],N=p?"guard":"cover";for(let E=1;E<=3;E++){let oe=e[R+"_0"+E+"_"+n];if(g===4){let te=We(oe.rest,oe.tip),G=t.palmDir.clone().multiplyScalar(.88).addScaledVector(t.palmN,.26).addScaledVector(t.across,-.17),B=Te(De(te,G)),pe=(.217+.084*ve+.086*$-.113*me)*[0,.36,.69,.87][E],ie=Ue(B,pe);E===1&&ie.premultiply(Ue(t.palmDir,l*(-.121+.056*$+.046*me-.316*ve+.069*o.knock))),Xe(oe,ie)}else{let te=Et.idle[g][E]+1.46*Math.sin(c*1.521+g*.69+l*.41)*(.42+.21*E)+1.17*r,G=Et.idle[g][0]+.36*Math.sin(c*.831+g*.913+l),B=(ie,se)=>{if(!se)return;let ce=ye(se,.021*(E-1)+.014*g,.847+.032*E+.018*g);te=Y(te,Et[ie][g][E],ce),G=Y(G,Et[ie][g][0],ye(se))};p?B("support",o.support):(B("point",o.point),B("listen",o.listen),B("knock",o.knock),B("phone",o.phone),B("phone",.75*a.sit)),B(N,o.guard),B(p?"cover":"strike",o.strike),B("stagger",o.stagger);let pe=sn(t,E,l,g,te,G);ge(oe,t.hand.rot.clone().multiply(pe))}}}let he=a.phoneHeld?1:ye(o.phone,.037,.917);if(t.grip&&he>0)for(let g=0;g<5;g++)for(let R=1;R<=3;R++){let N=e[Ut[g]+"_0"+R+"_"+n];Xe(N,N.node.quaternion.clone().slerp(t.grip[3*g+R-1],he))}}function Mo(e,t=null){let{b:n,feet:a,meshes:s}=nn(e),o=n.spine_03,r=n.pelvis,u=V().fromArray(e.userData.headOrigin),c=Pe(o.node,ke(u,o.rest),"neck");t?.root&&c.add(t.root);let m={eyes:Pe(c,V(),"eyes"),neck:c,chest:Pe(o.node,ke(V(0,1.271,.081),o.rest),"chest"),pelvis:Pe(r.node,V(),"pelvis")};for(let M of["l","r"]){let v=a[M],y=M.toUpperCase();m["hand"+y]=Pe(v.hand.node,v.palmDir.clone().multiplyScalar(.065),"hand"+y),m["wrist"+y]=Pe(v.hand.node,V(),"wrist"+y),m["sole"+y]=Pe(v.ankle.node,V(0,-v.height,0),"sole"+y),m["knock"+y]=Pe(n["middle_03_"+M].node,ke(n["middle_03_"+M].tip,n["middle_03_"+M].rest).add(V(.00228*v.sign,.00218,63e-5)),"knock"+y),m["index"+y]=Pe(n["index_03_"+M].node,ke(n["index_03_"+M].tip,n["index_03_"+M].rest),"index"+y)}a.r.phoneP&&(m.phoneR=Pe(a.r.hand.node,a.r.phoneP,"phoneR"),m.phoneR.quaternion.copy(a.r.phoneQ));let w=mo(s,t),b=V(0,-.076,-.09),k=0,p=0,l=0,L=0,_=null,A=!1;function Q(M=0,v={}){if(A)return;let y=Ne(we(M),0,.1);k=Number.isFinite(v.clipTime)?v.clipTime:k+y;let z=Ne(we(v.speed),-3.2,3.2),x=Ne(we(v.turn),-2.62,2.62),S=v.snap===!0||!_?1:1-Math.exp(-y*16.2);l=Y(l,ye(Math.abs(z),.037,.97),S),L=Y(L,Ne(x*.465,-1,1),S),p=we(v.travel,p+z*y);let C=go(p/Gt),I=C*wo,j=rt(we(v.phase,.48)),h=tn(v.gesture||"idle",j,rt(we(v.weight,1))),Z=h.guard+.673*h.strike+.36*h.stagger,H=Vt(j,.176,.48,.506,.916)*h.strike,K=ho(j,.525,.087)*h.knock,i=ho(j,.722,.156)*h.strike,d=v.calm===!0?.19:1,O=(Math.sin(k*1.582)+.242*Math.sin(k*3.012+.315))*d,P=.041*h.guard+.116*h.point+.213*h.knock+.172*h.support+.119*H-.098*h.stagger+.061*h.phone,f=(e.userData.actor==="nan")*(1-l)*(1-Math.min(1,Xt.reduce((se,ce)=>se+h[ce],0))),X=f*.014+.0078*Math.sin(k*.758)*d-.021*l*Math.sin(I+.391),re=f*-.091+l*.107*Math.cos(I)-.185*h.point-.098*h.knock-.057*h.phone+.136*h.guard-.073*h.strike+.271*H-.14*h.stagger,_e=Qe(.018*l,.072*l*Math.cos(I)+.33*re+.066*L,.032*l*Math.sin(I)-X*.43),$=rt(we(v.seated,0)),ve=rt(we(v.bite,0)),me=Ne(we(v.strideScale,1),1,2.24),he=(me-1)/1.24*l,g=r.rest.clone();g.x+=X+.026*h.guard-.036*H-.019*h.knock,g.y+=he*(.014-.027*Math.cos(2*I-1.44)),g.y-=.012+.019*l+.0076*l*Math.cos(I*2)-.0019*O+.069*Z+.065*h.knock+.042*h.support+.05*h.stagger,g.z+=.021*Math.cos(k*.853)*d*(1-l)-.048*h.guard-.111*h.stagger+.056*H-.026*h.knock;for(let se of["l","r"]){let ce=a[se],Ke=on(ce,go(C+(se==="r"?.5:0)),l,ce.sign,L,h.stagger,Z,me);$>0&&Ke.at.lerp(V(ce.sign*.146,ce.height,.367),$),ce.goal=Ke;let jt=ce.leg.offset.clone().applyQuaternion(_e),eo=g.x+jt.x-Ke.at.x,to=g.z+jt.z-Ke.at.z,qo=Math.sqrt(Math.max(0,(ce.L1+ce.L2-.0017)**2-eo*eo-to*to));g.y=Math.min(g.y,Ke.at.y+qo-jt.y)}$>0&&(g.y=Y(g.y,.546+.002*O,$),g.z=Y(g.z,-.011+.011*ve,$)),ge(r,_e,g);for(let se of["l","r"])rn(a[se],a[se].goal);let R=Ne(we(v.lookYaw),-1.27,1.27),N=Ne(we(v.lookPitch),-.497,.682),E=f*.033+R*.298+L*.116+.039*Math.sin(k*.72)*d,oe=P+.12*he+$*(.185-.065*ve)+.034*l-.011*O+.34*N,te=-1.78*re,G=f*-.034-.021*h.point+.069*h.listen+.037*h.knock+.051*h.phone+.11*h.stagger-.048*h.strike;Xe(n.spine_01,Qe(.31*oe,.28*te,-.34*X)),Xe(n.spine_02,Qe(.33*oe,.32*te+.31*E,.41*G-.38*X)),Xe(o,Qe(.36*oe,.4*te+.69*E,.59*G-.61*X));let B=Qe(.65*N-.46*P+.016*Math.sin(1.41*k)*d+.086*h.phone+.058*h.knock,R*.703+.072*L-.31*re+.032*Math.sin(.987*k+1.6)*d,-.54*G+.019*Math.sin(.874*k+.916)*d);m.eyes.position.copy(b).negate().applyQuaternion(B).add(b),m.eyes.quaternion.copy(B),t?.poseNeck?.(B);let pe=Array.isArray(v.contact)&&v.contact.length===3&&v.contact.every(Number.isFinite)?V(...v.contact):V(-.183,.745,.409),ie={phase:j,g:h,sit:$,bite:ve,run:he,contact:pe,phoneHeld:v.phoneHeld===!0,nan:e.userData.actor==="nan",walk:l,wave:I,clock:k,twist:re,strike:H,knock:K,follow:i};return xo(n,a.l,"l",ie),xo(n,a.r,"r",ie),e.updateWorldMatrix(!0,!1),e.updateMatrixWorld(!0),w?.draw(m),_={clock:k,sit:$,bite:ve,walk:l,phase:j,action:v.gesture||"idle",stance:Z,travel:p,impact:Math.max(H,K),stride:Gt*me,contactL:a.l.goal.lift<3e-4,contactR:a.r.goal.lift<3e-4},_}function F(M={}){t?.setLight?.(M)}function q(){if(!A){A=!0,t?.root?.parent===c&&t.root.removeFromParent();for(let M of Object.values(m))M.removeFromParent();w?.dispose();for(let M of s)M.geometry.dispose(),M.material.dispose(),M.skeleton.dispose();e.removeFromParent()}}let T={root:e,anchors:m,head:t,update:Q,setLight:F,dispose:q,get state(){return _}};return Q(),T}var zo=`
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
}`;var Ot=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,cn={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function Po(e,t){let n={uPGrade:{value:t},uPKey:{value:new e.Vector3},uPColor:{value:new e.Vector3},uPAmbient:{value:new e.Vector3},uPRim:{value:new e.Vector3},uPExposure:{value:1}};function a(s={}){let o=(r,u)=>{let c=s[r]??cn[r];c?.isVector3?u.value.copy(c):c?.isColor?u.value.set(c.r,c.g,c.b):u.value.fromArray(c)};o("key",n.uPKey),n.uPKey.value.normalize(),o("color",n.uPColor),o("ambient",n.uPAmbient),o("rim",n.uPRim),n.uPExposure.value=s.exposure??1}return a(),{uniforms:n,setLight:a}}var So=Ot+`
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
}`;var Fe=(e,t,n)=>Math.min(n,Math.max(t,e)),Ge=(e,t=0)=>Number.isFinite(e)?e:t,ln="ebd9d2f2ed5f2470511b6793ab238938a95778d6ee173a6bd26882d3852bfd63",ee=e=>({value:e});function Lo(e,t,{width:n,height:a,depth:s,channels:o}){let r=s?new e.Data3DTexture(t,n,a,s):new e.DataTexture(t,n,a);return r.format=o===1?e.RedFormat:o===2?e.RGFormat:e.RGBAFormat,r.type=e.UnsignedByteType,r.colorSpace=e.NoColorSpace,r.magFilter=e.LinearFilter,r.minFilter=e.LinearFilter,r.generateMipmaps=!1,r.unpackAlignment=1,!s&&o!==2&&(r.wrapS=e.RepeatWrapping),o===2&&(r.generateMipmaps=!0,r.minFilter=e.LinearMipmapLinearFilter),r.needsUpdate=!0,r}function un(e){let n=new Uint8Array(442368),a=18370537;for(let o=0;o<n.length;o++)a^=a<<13,a^=a>>>17,a^=a<<5,n[o]=a&255;let s=Lo(e,n,{width:48,height:48,depth:48,channels:4});return s.wrapS=s.wrapT=s.wrapR=e.RepeatWrapping,s.generateMipmaps=!0,s.minFilter=e.LinearMipmapLinearFilter,s.needsUpdate=!0,s}async function Ao({THREE:e,loadGLB:t,quality:n=1,base:a="nan/",shirt:s=!1,gltf:o=null}={}){if(![0,1,2].includes(n)||!e||!o&&!t)throw Error("缺少人物三维加载器或档位。");let r=o||await t(a+"nan"+n+".glb"),u=r.scene,c=u.userData,m=new e.Group;m.name="南沙 · M2-01",m.add(u);let w=new Set,b=new Set,k=new Set,p=new Set,l={},L=!1;function _(){if(!L){L=!0,m.removeFromParent();for(let A of[...p,...w,...b,...k])A.dispose();m.clear()}}try{let I=function(i={}){T=i,M||q(i)},j=function(i){i?.isQuaternion?x.uTurn.value.copy(i).normalize():i&&(Array.isArray(i)||ArrayBuffer.isView(i))?x.uTurn.value.fromArray(i).normalize():x.uTurn.value.identity();let d=x.uTurn.value;Number.isFinite(d.lengthSq())||d.identity(),d.w<0&&d.set(-d.x,-d.y,-d.z,-d.w)},h=function(i){y=!!i,l.shirt.visible=y,x.uBent.value=+y},Z=function(i=0,d={}){let O=Fe(Ge(d.jaw,v?.eat??0),0,1),P=v&&!("jaw"in d)?0:Fe(1-O/.138,0,1);x.uAct.value.set(Fe(Ge(d.blink),0,1),Fe(Ge(d.brow),-1,1),P,O),x.uTalk.value.set(Fe(Ge(d.round),0,1),Fe(Ge(d.smile),-1,1),0,0),x.uGaze.value.set(Fe(Ge(d.gazeX),-1,1)*.239,Fe(Ge(d.gazeY),-1,1)*.136),"turn"in d&&j(d.turn)},K=function(i,d=null,{keepCamera:O=!1}={}){d&&c.views[d]&&!H.has(i)&&H.set(i,{position:i.position.clone(),q:i.quaternion.clone(),scale:i.scale.clone(),aspect:i.aspect,zoom:i.zoom,fov:i.fov,near:i.near,far:i.far,filmOffset:i.filmOffset,view:i.view?{...i.view}:null,projection:i.projectionMatrix.clone(),inverse:i.projectionMatrixInverse.clone()});let P=d?c.views[d]:null;if(d&&!P)throw Error("没有该人物机位 "+d);M=d,v=P,x.uDirected.value=P?.gaze?1:0;let U=P?.rig==="窗";x.uRig.value=P?U?2:1:0,x.uClay.value=+!!P?.clay,x.uBare.value=+!!P?.noFrames;for(let f of["metal","frame","lens"])l[f].visible=!P?.noFrames;for(let f of["hair","volume","brow"])l[f].visible=!P?.clay;if(P){let f=new e.Matrix4().set(...P.world.flat());m.updateWorldMatrix(!0,!1),f.premultiply(m.matrixWorld),i.parent&&(i.parent.updateWorldMatrix(!0,!1),f.premultiply(i.parent.matrixWorld.clone().invert())),f.decompose(i.position,i.quaternion,i.scale),i.scale.setScalar(1),i.view=null,i.filmOffset=0,i.aspect=.75,i.zoom=1,i.fov=P.fov,i.near=.01,i.far=15,i.updateProjectionMatrix(),i.updateMatrixWorld(!0),q({key:U?[-.181,.568,.466]:[-.325,.345,.501],color:U?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:U?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,P.exposure)}),j(null),Z()}else{let f=H.get(i);if(f&&!O){i.position.copy(f.position),i.quaternion.copy(f.q),i.scale.copy(f.scale);for(let X of["aspect","zoom","fov","near","far","filmOffset","view"])i[X]=f[X];i.projectionMatrix.copy(f.projection),i.projectionMatrixInverse.copy(f.inverse),i.updateMatrixWorld(!0)}H.delete(i),q(T),Z()}return P?{...P,aspect:.75,background:U?12830927:2371380}:null};if(u.traverse(i=>{i.isMesh&&(p.add(i.material),w.add(i.geometry),l[i.userData.kind]=i)}),c.project!==ln||c.quality!==n||!c.textures?.skip||!c.textures?.density||!l.skin)throw Error("胸像或机位批次不一致。");let A={};for(let[i,d]of Object.entries(c.textures)){let O=await r.parser.getDependency("bufferView",d.bufferView);if(O.byteLength!==d.bytes)throw Error("材质数据解码错误 "+i);let P=Lo(e,new Uint8Array(O),d);A[i]=P,k.add(P)}let Q=un(e);k.add(Q);let{uniforms:F,setLight:q}=Po(e,A.grade),T={},M=null,v=null,y=s,z=c.textures.density,x={uRig:ee(0),uClay:ee(0),uBare:ee(0),uBent:ee(+y),uPixelGain:ee(32e-5),uTurn:ee(new e.Quaternion),uAct:ee(new e.Vector4(0,0,1,0)),uTalk:ee(new e.Vector4),uHinge:ee(new e.Vector3(0,-.076,-.09)),uGaze:ee(new e.Vector2),uDirected:ee(0),uEyeA:ee(new e.Matrix3().set(...c.eyeTurns[0].flat())),uEyeB:ee(new e.Matrix3().set(...c.eyeTurns[1].flat())),uCropped:ee(A.fibre),uBaseNoise:ee(Q),uEyePigment:ee(A.eye),uDensity:ee(A.density),uSkip:ee(A.skip),uVScale:ee(c.textures.skip.extent),uLow:ee(new e.Vector3().fromArray(z.lo)),uHigh:ee(new e.Vector3().fromArray(z.hi))},S={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},C=new e.Vector4;for(let[i,d]of Object.entries(l)){let O={[i.toUpperCase()]:1,HAIR_STEPS:[28,45,64][n]},P=Object.hasOwn(S,i),U=new e.ShaderMaterial({name:"南沙 · "+i,defines:O,vertexShader:zo,fragmentShader:So,uniforms:{...F,...x,uCentre:ee(d.position.clone()),uHalf:ee(d.scale.x)},transparent:P,toneMapped:!1,depthTest:!0,depthWrite:!P,side:["brow","hair","teeth"].includes(i)?e.DoubleSide:e.FrontSide,forceSinglePass:!0});d.material=U,b.add(U),d.renderOrder=P?11+S[i]:0,d.geometry.computeBoundingSphere(),d.geometry.boundingSphere.radius+=.125/d.scale.x,(i==="hair"||i==="brow")&&(d.onBeforeRender=(f,X,re)=>{f.getCurrentViewport(C),x.uPixelGain.value=2/Math.max(1,C.w*re.projectionMatrix.elements[5])})}for(let i of p)i.dispose();p.clear();let H=new WeakMap;return h(s),Z(),{root:m,update:Z,setLight:I,poseNeck:j,setView:K,setShirt:h,dispose:_,meta:c,uniforms:F,tonemapGLSL:Ot,get mode(){return M},get turn(){return x.uTurn.value},get source(){return u},get controls(){return{viewGaze:x.uDirected.value,act:x.uAct.value.toArray(),talk:x.uTalk.value.toArray(),gaze:x.uGaze.value.toArray(),turn:x.uTurn.value.toArray()}}}}catch(A){throw _(),A}}function dn(){let t=new Uint8Array(262144),n=8799189,a=()=>(n=Math.imul(n,1664525)+1013904223>>>0,n/4294967296),s=Float32Array.from({length:32*256},()=>2*a()-1),o=(c,m)=>{let w=(c+256&255)*32,b=m>>3&31,k=b+1&31,p=(m&7)/8,l=p*p*(3-2*p);return(1-l)*s[w+b]+l*s[w+k]},r=c=>Math.sin(c*2*Math.PI);for(let c=0;c<256;c++)for(let m=0;m<256;m++){let w=c/256,b=m/256,k=(c*256+m)*4,p=r(64*w+r(56*b)*.151),l=r(56*b+.126*p),L=.72*o(c,m)+.165*o(c-1,m+5)+.115*o(c+1,m+2),_=.38*r(5*b+w)+.31*r(16*w+.27*p)+.31*r(3*w+b);t[k]=126+67*p+48*l+23*(a()-.5),t[k+1]=127+64*r(59*(w+b)+.059*p)+34*_+44*(a()-.5),t[k+2]=127+114*L+18*(a()-.5),t[k+3]=255*a()}let u=new Mt(t,256,256,yt,gt);return u.magFilter=mt,u.minFilter=ht,u.generateMipmaps=!0,u.wrapS=u.wrapT=vt,u.needsUpdate=!0,u}var pn=`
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
 }`,fn=`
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
 }`;function _o(e,t){if(!t?.tonemapGLSL||!t?.uniforms?.uPGrade)return null;let n=dn(),a={uHead:{value:new J},uHandL:{value:new J},uHandR:{value:new J},uCotton:{value:n}};for(let s of e){let o=s.userData.fabric.toUpperCase(),r=s.material,u=new et({name:"衣身 · "+s.userData.fabric,uniforms:{...t.uniforms,...a},vertexColors:!0,vertexShader:pn,fragmentShader:t.tonemapGLSL+fn,defines:{[o]:1},side:r.side,toneMapped:!1});s.material=u,r.dispose()}return{draw(s){let o=s.eyes.getWorldQuaternion(vn);a.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(s.eyes.getWorldPosition(mn)),s.handL.getWorldPosition(a.uHandL.value),s.handR.getWorldPosition(a.uHandR.value)},dispose(){n.dispose()}}}var vn=new Ve,mn=new J;var st=Math.PI,Ho=2*st,Oo=new J(0,1,0),$t=new J(0,0,1),hn=new J(1,0,0),D=(e=0,t=0,n=0)=>new J(e,t,n),Ae=()=>new Ve,Me=(e,t)=>e.clone().sub(t),Ee=e=>e.normalize(),ne=(e,t,n)=>e+(t-e)*n,gn=(e,t,n)=>e.clone().lerp(t,n),Wt=e=>Math.max(0,Math.min(1,e)),Ye=(e,t,n)=>Math.min(n,Math.max(t,e)),be=(e,t=0,n=1)=>{let a=Wt((e-t)/(n-t));return a*a*(3-2*a)},Nt=(e,t,n,a,s)=>be(e,t,n)*(1-be(e,a,s)),Ro=(e,t,n)=>Math.exp(-((e-t)*(e-t)/(n*n))),Ze=(e,t,n)=>Ae().setFromEuler(new kt(e,t,n,"YXZ")),Je=(e,t)=>Ae().setFromAxisAngle(e,t),Ce=(e,t)=>D().crossVectors(e,t),je=(e,t)=>Ee(Me(t,e)),ct=(e,t)=>e.clone().addScaledVector(t,-e.dot(t)),To=e=>e-Math.floor(e),qe=(e,t=0)=>Number.isFinite(e)?e:t,fe=(e,t)=>{let n=e.clone().normalize(),a=ct(t,n);return a.lengthSq()<1e-7&&a.copy(ct(Math.abs(n.z)<.9?$t:Oo,n)),a.normalize(),Ae().setFromRotationMatrix(new wt().makeBasis(n,a,Ce(n,a)))},Dt=(e,t)=>Ae().setFromUnitVectors(e.clone().normalize(),t.clone().normalize()),Zt=["index","middle","ring","pinky","thumb"],Jt=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),ft=1.108;function Bo(e,t,n,a,s){let o=Me(t,e),r=Ye(o.length(),Math.abs(a-s)+.0012,a+s-44e-5);o.normalize();let u=(a*a-s*s+r*r)/(2*r),c=ct(n,o);return c.lengthSq()<1e-6&&(c=ct(Math.abs(o.x)>.9?$t:hn,o)),{at:e.clone().addScaledVector(o,u).addScaledVector(c.normalize(),Math.sqrt(Math.max(0,a*a-u*u))),end:e.clone().addScaledVector(o,r)}}function yn(e,t,n){let a={};for(let o of Jt)a[o]=0;if(!Jt.includes(e)||e==="idle")return a;let s=e==="strike"?Nt(t,.004,.241,.709,.995):e==="stagger"?Nt(t,0,.226,.501,1):Nt(t,0,.316,.689,1);return a[e]=s*n,a}function xn(e,t,n,a,s,o,r){let u=e.sign,c=.557,m=.276,w=m-ft*c,b,k,p;if(t<c)b=m-t*ft,k=-.176*(1-be(t,.001,.112))+.47*be(t,.396,c),p=0;else{let v=(t-c)/(1-c);b=ne(w,m,be(v))-ft*(1-c)*(v-3*v*v+2*v*v*v),k=ne(.47,-.176,be(v,.117,.789))+.12*Math.sin(Math.PI*be(v,.012,.401)),p=.076*Math.sin(st*v)**1.55}let l=Ze(k*n,.102*u+s*.069+r*u*.046,0),L=0,_=Math.sin(k*n),A=Math.cos(k*n);for(let v=0;v<e.sole.length;v+=2)L=Math.max(L,e.sole[v+1]*_-e.sole[v]*A);let Q=k<0?-.058:.179,F=D(0,-e.height,Q),q=Q-F.applyQuaternion(l).z,T=u<0?o*.139:o*.018;return{at:D(u*(ne(.131,.092,n)+.054*r),L+p*n,ne(-u*.035,b,n)+q-.017*n-T+u*r*.089),rot:l,lift:p*n,ground:L,u:t,dist:b}}function wn(e){if(!e?.isObject3D||!["ji","nan"].includes(e.userData?.actor)||![1,2,3,4].includes(e.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let t={},n=[];if(e.traverse(r=>{r.isBone&&r.userData.bodyJoint&&(t[r.userData.bodyJoint]={node:r,rest:D(),pos:D(),rot:Ae(),offset:r.position.clone(),tip:D().fromArray(r.userData.tip)}),r.isSkinnedMesh&&n.push(r)}),Object.keys(t).length!==[0,52,64,66,66][e.userData.bodySpec]||n.length!==5)throw Error("缺少人物衣片或肢体骨。");let a=r=>{if(r.done)return;let u=t[r.node.parent?.userData.bodyJoint];u&&(a(u),r.parent=u),r.rest.copy(r.offset),u&&r.rest.add(u.rest),r.pos.copy(r.rest),r.done=!0};Object.values(t).forEach(a);let s={},o=n.find(r=>r.userData.fabric==="Rubber").geometry.attributes.position;for(let r of["l","r"]){let u=r==="l"?1:-1,c=t["thigh_"+r],m=t["calf_"+r],w=t["foot_"+r],b=t["upperarm_"+r],k=t["lowerarm_"+r],p=t["hand_"+r],l=t["middle_01_"+r].rest,L=je(p.rest,l),_=je(t["pinky_01_"+r].rest,t["index_01_"+r].rest),A=Ee(Ce(L,_)).multiplyScalar(u),Q=Ce(L,A).normalize(),F=je(b.rest,k.rest),q=je(k.rest,p.rest),T=e.userData.bends||1,M=[];for(let z=1;z<T;z++){let x=z/T,S=fe(gn(F,q,x),Me(q,F));M.push({node:t["arc"+z+"_"+r],t:x,inverse:S.invert()})}let v=Zt.slice(0,4).map(z=>[1,2,3].map(x=>{let S=t[z+"_0"+x+"_"+r],C=je(S.rest,S.tip);return fe(C,Ce(C,A)).invert()})),y=[];for(let z=0;z<o.count;z++){let x=o.getX(z),S=o.getY(z),C=o.getZ(z);x*u>0&&S<.021&&y.push(S-w.rest.y,C-w.rest.z)}s[r]={sign:u,arc:M,digitFrames:v,band:e.userData.elbowLength||0,wrist:t["wrist_"+r],sole:y,height:w.rest.y,L1:m.offset.length(),L2:w.offset.length(),leg:c,shin:m,ankle:w,toe:t["ball_"+r],clav:t["clavicle_"+r],upper:b,lower:k,hand:p,upperDir:F,sleeve:t["sleeve_"+r],twist:t["twist_"+r],A:k.offset.length(),B:k.rest.distanceTo(p.rest),basisA:fe(F,q).invert(),basisB:fe(q,F).invert(),basisPalm:fe(L,_).invert(),across:_,palmDir:L,palmN:A,bendAxis:Q}}if(e.userData.grip){let r=e.userData.grip;Object.assign(s.r,{phoneQ:Ae().fromArray(r.q),phoneP:D().fromArray(r.center),grip:r.joints.map(u=>Ae().fromArray(u))})}for(let r of n)r.boundingSphere=new xt(D(0,.87,.005),1.09),r.castShadow=!0,r.receiveShadow=!0;return{b:t,feet:s,meshes:n}}function xe(e,t,n){let a=e.parent;a?(e.pos.copy(e.offset).applyQuaternion(a.rot).add(a.pos),e.node.quaternion.copy(a.rot).invert().multiply(t)):(e.pos.copy(n||e.rest),e.node.position.copy(e.pos),e.node.quaternion.copy(t)),e.rot.copy(t)}function $e(e,t){let n=e.parent;e.pos.copy(e.offset).applyQuaternion(n.rot).add(n.pos),e.rot.copy(n.rot).multiply(t),e.node.quaternion.copy(t)}function Le(e,t,n){let a=new bt;return a.name="ji_anchor_"+n,a.position.copy(t),e.add(a),a}function kn(e,t){let n=e.leg.offset.clone().applyQuaternion(e.leg.parent.rot).add(e.leg.parent.pos),a=D(.13*e.sign,.006,1).applyQuaternion(t.rot),{at:s,end:o}=Bo(n,t.at,a,e.L1,e.L2);xe(e.leg,Dt(e.shin.offset,Me(s,n))),xe(e.shin,Dt(e.ankle.offset,Me(o,s))),xe(e.ankle,t.rot),$e(e.toe,Ae())}function bn(e,t,n,a){let s=n.angleTo(a),o=e.band/Math.max(1e-6,Math.tan(.5*s)),r=Ee(ct(a,n));for(let{node:u,t:c,inverse:m}of e.arc){let w=c*s,b=t.clone().addScaledVector(n,-e.band+o*Math.sin(w)).addScaledVector(r,o*(1-Math.cos(w))),k=n.clone().multiplyScalar(Math.cos(w)).addScaledVector(r,Math.sin(w)),p=fe(k,Me(a,n)).multiply(m);u.offset.copy(b).sub(e.upper.pos).applyQuaternion(e.upper.rot.clone().invert()),u.node.position.copy(u.offset),xe(u,p)}}var Bt={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Eo=st/180;function Mn(e,t,n,a,s,o){let r=e.digitFrames[a][t-1],u=e.palmDir.clone().applyQuaternion(Je(e.palmN,n*o*Eo)),c=Ce(u,e.palmN).normalize();return u.applyQuaternion(Je(c,s*Eo)),fe(u,c).multiply(r)}function Vo(e,t,n,a){let{phase:s,g:o,walk:r,wave:u,clock:c,twist:m,strike:w,knock:b,follow:k}=a,p=n==="l",l=t.sign,L=p?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,_=o.guard+.56*o.stagger,A=Wt(L+.56*_),F=(a.nan?1:0)*(p?-.023:.027)+(.081*A+.028*o.stagger)+r*.021*Math.sin(u-st*.4)*l,q=p?-.045*o.guard:.059*o.listen-.22*o.point-.245*w-.085*o.phone-.133*o.knock;$e(t.clav,Ze(.012,l*q,l*F));let T=t.upper.offset.clone().applyQuaternion(t.clav.rot).add(t.clav.pos),M=Math.sin(c*1.61+l*.49)*.006,v=-l*r*Math.cos(u-.012),y=D(l*(.093+.018*r+.0039*Math.sin(.98*c)+.003*l),-.452+M*.26+.059*v*v+.004*l,.069+M+v*.174+.019*l-.009*l*Math.cos(c*.937)).add(T);a.nan&&(y.z+=p?.027:-.021,y.y+=p?.017:-.001,y.x+=l*(p?.011:.006)),y.x=l*Math.max(l*y.x,.267+.029*r+.019*_);let z=fe(D(.041*l,-1,.058+v*.23+.046*l),D(.16*l,.046,1)).multiply(t.basisPalm),x=D(.457*l,-.24,-.911),S=(g,R,N,E,oe,te,G)=>{g<=0||(y.lerp(T.clone().add(D(R*l,N,E)),g),z.slerp(fe(D(...oe),D(...te)).multiply(t.basisPalm),g),x.lerp(D(...G),g))};if(p?(S(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),S(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),S(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),S(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(S(o.point,-.066,-.327+.013*Math.sin(Ho*s),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),S(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),S(o.phone,.026,-.176+.019*Math.sin(s*st),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),S(o.knock,-.041,-.335-.062*b,.237+.023*b,[.194,-.151-.244*b,.935],[.096,.931,.223],[-.779,-.93,-.662]),S(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),S(o.strike,-.136+.078*w,-.113+.103*w-.114*k,.219+.226*w,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),S(o.stagger,.123,-.097-.126*s,.217,[-.32*l,.75,.611],[-.75*l,-.03,.417],[l,-.916,-.64]),p||(y.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),y.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!p&&o.knock>0){let g=a.contact,R=D(g.x-.00236,g.y+.11698+.087*(1-b),g.z-.13186-.021*(1-b)),N=4*o.knock*(1-o.knock);y.lerp(R,o.knock),y.x-=.041*N,y.y+=.055*N,y.z+=.038*N,x.lerp(D(-.94,-.66,-.49),o.knock)}let C=Me(y,T),I=C.length(),j=t.A+t.B-.011;I>j-.018&&y.copy(T).addScaledVector(C,(j-.018+.018*Math.tanh((I-j+.018)/.018))/I);let{at:h,end:Z}=Bo(T,y,x,t.A,t.B),H=je(T,h),K=je(h,Z),i=fe(H,K).multiply(t.basisA),d=fe(K,H).multiply(t.basisB),O=Ee(t.palmDir.clone().applyQuaternion(z)),P=Ee(ct(t.across.clone().applyQuaternion(d),K)),U=Dt(K,O),f=-l*(.478+.136*r-.037*Math.sin(c*1.42));p?(f=ne(f,1.304,o.guard),f=ne(f,-.533,o.strike),f=ne(f,1.184,o.stagger),f=ne(f,.987,o.support)):(f=ne(f,.683,o.point),f=ne(f,-.62,o.listen),f=ne(f,.41-.12*b,o.knock),f=ne(f,.86,o.guard),f=ne(f,-.506-.795*w,o.strike),f=ne(f,-1.223,o.stagger),f=ne(f,.215,o.phone));let X=.523+.336*(p?0:o.strike)+.133*o.support+(p?0:.19*o.listen),re=U.angleTo(Ae());re>X&&U.slerp(Ae(),1-X/re);let _e=fe(K,P).multiply(t.basisPalm);if(z=U.multiply(Je(K,f)).multiply(_e),!p&&o.knock>0){let g=fe(D(.007,-.351+.12*(1-b),.936),D(.997,.019,-.023)).multiply(t.basisPalm);z.slerp(g,o.knock),f=ne(f,-1.037,o.knock)}if(!p&&t.phoneQ&&o.phone>0){let g=Ee(D(.289,.678+.093*Math.cos(s*st),-.793)),R=Ee(Ce(Oo,g)),N=Ee(Ce(g,R)),E=fe(R,N).multiply(Je($t,.196)).multiply(t.phoneQ.clone().invert());z.slerp(E,o.phone),f=ne(f,.31,o.phone)}if(xe(t.upper,i),xe(t.lower,d),xe(t.twist,Je(K,f*.839).multiply(d)),xe(t.hand,z),t.sleeve){let R=Dt(t.upperDir.clone().applyQuaternion(t.clav.rot),H).multiply(t.clav.rot).slerp(i,.147);xe(t.sleeve,R)}bn(t,h,H,K),t.wrist&&xe(t.wrist,t.twist.rot.clone().slerp(z,.5));let $=p?o.support:o.phone,ve=p?.132*o.guard:.029*o.knock+.59*o.point,me=.72*o.guard+.59*o.strike+.83*o.stagger+(p?.38*o.support:.62*o.listen);for(let g=0;g<5;g++){let R=Zt[g],N=p?"guard":"cover";for(let E=1;E<=3;E++){let oe=e[R+"_0"+E+"_"+n];if(g===4){let te=je(oe.rest,oe.tip),G=t.palmDir.clone().multiplyScalar(.88).addScaledVector(t.palmN,.26).addScaledVector(t.across,-.17),B=Ee(Ce(te,G)),pe=(.217+.084*ve+.086*$-.113*me)*[0,.36,.69,.87][E],ie=Je(B,pe);E===1&&ie.premultiply(Je(t.palmDir,l*(-.121+.056*$+.046*me-.316*ve+.069*o.knock))),$e(oe,ie)}else{let te=Bt.idle[g][E]+1.46*Math.sin(c*1.521+g*.69+l*.41)*(.42+.21*E)+1.17*r,G=Bt.idle[g][0]+.36*Math.sin(c*.831+g*.913+l),B=(ie,se)=>{if(!se)return;let ce=be(se,.021*(E-1)+.014*g,.847+.032*E+.018*g);te=ne(te,Bt[ie][g][E],ce),G=ne(G,Bt[ie][g][0],be(se))};p?B("support",o.support):(B("point",o.point),B("listen",o.listen),B("knock",o.knock),B("phone",o.phone)),B(N,o.guard),B(p?"cover":"strike",o.strike),B("stagger",o.stagger);let pe=Mn(t,E,l,g,te,G);xe(oe,t.hand.rot.clone().multiply(pe))}}}let he=a.phoneHeld?1:be(o.phone,.037,.917);if(t.grip&&he>0)for(let g=0;g<5;g++)for(let R=1;R<=3;R++){let N=e[Zt[g]+"_0"+R+"_"+n];$e(N,N.node.quaternion.clone().slerp(t.grip[3*g+R-1],he))}}function No(e,t=null){let{b:n,feet:a,meshes:s}=wn(e),o=n.spine_03,r=n.pelvis,u=D().fromArray(e.userData.headOrigin),c=Le(o.node,Me(u,o.rest),"neck");t?.root&&c.add(t.root);let m={eyes:Le(c,D(),"eyes"),neck:c,chest:Le(o.node,Me(D(0,1.271,.081),o.rest),"chest"),pelvis:Le(r.node,D(),"pelvis")};for(let M of["l","r"]){let v=a[M],y=M.toUpperCase();m["hand"+y]=Le(v.hand.node,v.palmDir.clone().multiplyScalar(.065),"hand"+y),m["wrist"+y]=Le(v.hand.node,D(),"wrist"+y),m["sole"+y]=Le(v.ankle.node,D(0,-v.height,0),"sole"+y),m["knock"+y]=Le(n["middle_03_"+M].node,Me(n["middle_03_"+M].tip,n["middle_03_"+M].rest).add(D(.00228*v.sign,.00218,63e-5)),"knock"+y),m["index"+y]=Le(n["index_03_"+M].node,Me(n["index_03_"+M].tip,n["index_03_"+M].rest),"index"+y)}a.r.phoneP&&(m.phoneR=Le(a.r.hand.node,a.r.phoneP,"phoneR"),m.phoneR.quaternion.copy(a.r.phoneQ));let w=_o(s,t),b=D(0,-.076,-.09),k=0,p=0,l=0,L=0,_=null,A=!1;function Q(M=0,v={}){if(A)return;let y=Ye(qe(M),0,.1);k=Number.isFinite(v.clipTime)?v.clipTime:k+y;let z=Ye(qe(v.speed),-3.2,3.2),x=Ye(qe(v.turn),-2.62,2.62),S=v.snap===!0||!_?1:1-Math.exp(-y*16.2);l=ne(l,be(Math.abs(z),.037,.97),S),L=ne(L,Ye(x*.465,-1,1),S),p=qe(v.travel,p+z*y);let C=To(p/ft),I=C*Ho,j=Wt(qe(v.phase,.48)),h=yn(v.gesture||"idle",j,Wt(qe(v.weight,1))),Z=h.guard+.673*h.strike+.36*h.stagger,H=Nt(j,.176,.48,.506,.916)*h.strike,K=Ro(j,.525,.087)*h.knock,i=Ro(j,.722,.156)*h.strike,d=v.calm===!0?.19:1,O=(Math.sin(k*1.582)+.242*Math.sin(k*3.012+.315))*d,P=.041*h.guard+.116*h.point+.213*h.knock+.172*h.support+.119*H-.098*h.stagger+.061*h.phone,f=(e.userData.actor==="nan")*(1-l)*(1-Math.min(1,Jt.reduce((G,B)=>G+h[B],0))),X=f*.014+.0078*Math.sin(k*.758)*d-.021*l*Math.sin(I+.391),re=f*-.091+l*.107*Math.cos(I)-.185*h.point-.098*h.knock-.057*h.phone+.136*h.guard-.073*h.strike+.271*H-.14*h.stagger,_e=Ze(.018*l,.072*l*Math.cos(I)+.33*re+.066*L,.032*l*Math.sin(I)-X*.43),$=r.rest.clone();$.x+=X+.026*h.guard-.036*H-.019*h.knock,$.y-=.012+.019*l+.0076*l*Math.cos(I*2)-.0019*O+.069*Z+.065*h.knock+.042*h.support+.05*h.stagger,$.z+=.021*Math.cos(k*.853)*d*(1-l)-.048*h.guard-.111*h.stagger+.056*H-.026*h.knock;for(let G of["l","r"]){let B=a[G],pe=xn(B,To(C+(G==="r"?.5:0)),l,B.sign,L,h.stagger,Z);B.goal=pe;let ie=B.leg.offset.clone().applyQuaternion(_e),se=$.x+ie.x-pe.at.x,ce=$.z+ie.z-pe.at.z,Ke=Math.sqrt(Math.max(0,(B.L1+B.L2-.0017)**2-se*se-ce*ce));$.y=Math.min($.y,pe.at.y+Ke-ie.y)}xe(r,_e,$);for(let G of["l","r"])kn(a[G],a[G].goal);let ve=Ye(qe(v.lookYaw),-1.27,1.27),me=Ye(qe(v.lookPitch),-.497,.682),he=f*.033+ve*.298+L*.116+.039*Math.sin(k*.72)*d,g=P+.034*l-.011*O+.34*me,R=-1.78*re,N=f*-.034-.021*h.point+.069*h.listen+.037*h.knock+.051*h.phone+.11*h.stagger-.048*h.strike;$e(n.spine_01,Ze(.31*g,.28*R,-.34*X)),$e(n.spine_02,Ze(.33*g,.32*R+.31*he,.41*N-.38*X)),$e(o,Ze(.36*g,.4*R+.69*he,.59*N-.61*X));let E=Ze(.65*me-.46*P+.016*Math.sin(1.41*k)*d+.086*h.phone+.058*h.knock,ve*.703+.072*L-.31*re+.032*Math.sin(.987*k+1.6)*d,-.54*N+.019*Math.sin(.874*k+.916)*d);m.eyes.position.copy(b).negate().applyQuaternion(E).add(b),m.eyes.quaternion.copy(E),t?.poseNeck?.(E);let oe=Array.isArray(v.contact)&&v.contact.length===3&&v.contact.every(Number.isFinite)?D(...v.contact):D(-.183,.745,.409),te={phase:j,g:h,contact:oe,phoneHeld:v.phoneHeld===!0,nan:e.userData.actor==="nan",walk:l,wave:I,clock:k,twist:re,strike:H,knock:K,follow:i};return Vo(n,a.l,"l",te),Vo(n,a.r,"r",te),e.updateWorldMatrix(!0,!1),e.updateMatrixWorld(!0),w?.draw(m),_={clock:k,walk:l,phase:j,action:v.gesture||"idle",stance:Z,travel:p,impact:Math.max(H,K),stride:ft,contactL:a.l.goal.lift<3e-4,contactR:a.r.goal.lift<3e-4},_}function F(M={}){t?.setLight?.(M)}function q(){if(!A){A=!0,t?.root?.parent===c&&t.root.removeFromParent();for(let M of Object.values(m))M.removeFromParent();w?.dispose();for(let M of s)M.geometry.dispose(),M.material.dispose(),M.skeleton.dispose();e.removeFromParent()}}let T={root:e,anchors:m,head:t,update:Q,setLight:F,dispose:q,get state(){return _}};return Q(),T}var zn={ji:{head:vo,body:Mo},nan:{head:Ao,body:No}},Do=new J,Ft=(e,t,n)=>Math.exp(-(((e-t)/n)**2));function Pn(){let e=new ro(2.43,2.43);e.rotateX(-Math.PI*.5);let t=new et({name:"实骨落点 · 两脚与躯干",transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{l:{value:new J},r:{value:new J},centre:{value:new J},axis:{value:new oo}},vertexShader:"varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}",fragmentShader:`varying vec3 p;uniform vec3 l,r,centre;uniform vec2 axis;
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
    }`}),n=new no(e,t);return n.name="脚下 · 接触影",n.renderOrder=2,n}function Sn(e,t,n,a){let s=a*.742,o=Math.exp(-((e+4.12)**2+(t-1.984)**2)*.393),r=Math.exp(-((e+2.83)**2+(t-.477)**2)*.241),u=Math.exp(-((e-.113)**2+(t-.881)**2)*.46),c=1-.757*s,m=Do.set(-.23-e-.73*o*(e+4.21),1.53,1.04-t+.86*o);return m.normalize(),{key:m.toArray(),color:[c*(1.109+o*.41+u*.272),c*(.794+.135*o+.208*r),c*(.565+.284*r)],ambient:[.353+.062*o-.282*s,.419+.033*r-.309*s,.478+.102*r-.306*s],rim:[.46+o*.214,.609,.744+.09*Math.cos(n*.74)],exposure:1.02-.146*s}}var Wo=class e{static async create(t,n,a){let s=zn[n];if(!s||!ROOM.cast[n])throw new Error("缺少已授权两人模型 "+n);let[o,r]=await Promise.allSettled([s.head({THREE:tt,loadGLB:Ct,quality:a,base:n+"/",shirt:!1}),Ct(n+"/"+n+"-body-"+a+".glb")]);if(o.status!=="fulfilled"||r.status!=="fulfilled")throw o.value?.dispose(),zt(r.value?.scene),o.reason||r.reason;try{return new e(t,n,s.body(r.value.scene,o.value),o.value)}catch(u){throw o.value.dispose(),zt(r.value.scene),u}}constructor(t,n,a,s){this.body=a,this.head=s,this.key=n,this.root=a.root,this.shadow=Pn(),this.a=a.anchors,this.lookX=0,this.lookY=0,this.yaw=null,this.speed=0,this.active=!0,this.age=0,this.gesture="idle",this.gestureWeight=0,this.gesturePhase=.51,t.scene.add(this.root,this.shadow)}viewCamera(t){this.root.visible=!!t,this.shadow.visible=!!t,this.active=!!t}step(t,{pose:n,speed:a=0,distance:s=0,strideScale:o=1,gesture:r="idle",phase:u=.53,weight:c=1,calm:m=!1,time:w=0,look:b=null,night:k=0,talk:p=0,smile:l=0,brow:L=0,snap:_=!1,off:A=!1,phoneHeld:Q=!1,seated:F=0,bite:q=0}){if(this.viewCamera(!A),this.age+=t,A)return;let{x:T,z:M,body:v}=n,y=this.yaw==null||t<.002?0:Kt(v-this.yaw)/t;this.yaw=v,this.root.position.set(T,T<-3.06&&M<2.094&&M>.38?.009:0,M),this.root.rotation.y=v;let z=Math.sin(v),x=Math.cos(v),S=_?1:1-Math.exp(-t*8.12),C=m?0:.037*Math.sin(w*.81+1.1)+.036*Math.sin(w*.24),I=b?Kt(Math.atan2(b[0]-T,b[2]-M)-v):C,j=b?Math.atan2(b[1]-1.596,Math.hypot(b[0]-T,b[2]-M)):-.012;this.lookX+=S*(ot(I,-.493,.493)-this.lookX),this.lookY+=S*(ot(j,-.31,.23)-this.lookY),this.speed=Pt(this.speed,a,17,t);let h=r;r!==this.gesture&&r==="idle"&&this.gestureWeight>.03?(this.gestureWeight=Pt(this.gestureWeight,0,15,t),h=this.gesture,u=this.gesturePhase):(r!==this.gesture&&(this.gestureWeight=0),this.gesture=r,this.gesturePhase=u,this.gestureWeight=r==="idle"?0:_?c:Pt(this.gestureWeight,c,r==="strike"?49:r==="knock"?44:21,t));let Z=w+(this.key==="ji"?1.227:3.312),H=Z%9.167,K=Math.max(Ft(H,1.344,.084),Ft(H,4.69,.073),Ft(H,4.937,.071)*.46,Ft(H,8.21,.077)),i=Math.sin(Z*1.36)+.18*Math.sin(Z*3.91),d=ot(p*(.171+.307*Math.pow(Math.sin(w*12.2+.32),2)+.18*Math.pow(Math.cos(w*9.31),2)),0,.789);this.head.update(t,{jaw:d,round:p*(.241+.49*Math.cos(w*8.76)),smile:l,brow:L,blink:K,gazeX:ot(this.lookX*.71+i*.138,-.87,.87),gazeY:ot(this.lookY*.36-.038,-.65,.438)}),this.lastStep=this.body.update(t,{speed:this.speed,strideScale:o,travel:s,seated:F,bite:q,turn:y,lookYaw:this.lookX,lookPitch:this.lookY,phase:u,weight:this.gestureWeight,gesture:h,phoneHeld:Q,contact:h==="knock"?[-.183,.745,.409]:void 0,calm:m,snap:_}),this.body.setLight(Sn(T,M,w,k));let O=this.shadow.material.uniforms;this.a.soleL.getWorldPosition(O.l.value),this.a.soleR.getWorldPosition(O.r.value),this.shadow.position.set(T,this.root.position.y+.0047,M),O.axis.value.set(z,x),O.centre.value.copy(this.shadow.position)}anchor(t="eyes"){return this.a[t].getWorldPosition(Do).toArray()}data(){return{who:this.key,visible:this.active,pose:this.gesture,body:this.body.state,eyes:this.anchor(),look:[this.lookX,this.lookY],transform:this.root.position.toArray(),controls:this.head.controls,head:this.head.meta?.project}}dispose(){this.body.dispose(),this.head.dispose(),this.shadow.removeFromParent(),zt(this.shadow)}};var Fo={back:"M10 5 3 12l7 7M4 12h17",close:"M6 6l12 12M6 18 18 6",go:"M2.5 12h18M14 5l7 7-7 7",reset:"M5 9H1.8V5M2.8 9A9.2 9.2 0 1 1 3.5 17m8.5-9v4l3.4 2",more:"M5 7h14M5 12h10M5 17h14",next:"M8 4l8 8-8 8",down:"M5 9l7 7 7-7",visit:"M3 14l6-6 3 3 7-7M12 21 3 14M19 4l2 13-9 4",hud:"M3 10V4h6m6 0h6v6M3 14v6h6m6 0h6v-6M9 12h6m-3-3v6",step:"M14 6a2 2 0 1 0-3-3 2 2 0 0 0 3 3M4 12l3-3 4.5-1 3.5 3 4 1m-8-3-1.5 5L14 17l1 5M9.5 14l-2 4-4 2",book:"M5 4h6q2 0 2 2v15q0-2-2-2H4V5Q4 4 5 4Zm8 1q2-1 6-1h1v15q-5 0-7 1M7 8h3m-3 3h2m7-3h1",sound:"M10 4 5 9H2v6h3l5 5zM14 9q3 3 0 6m3-9q6 6 0 12",quiet:"M10 4 5 9H2v6h3l5 5zM15 9l6 6M15 15l6-6",beat:"M4 14a8 3 0 1 0 16 0 8 3 0 1 0-16 0M4 14v3q0 3 8 3t8-3v-3M9 11 5 4m8 7 6-9",wave:"M2 11v2m4-6v10m4-14v18m4-13v8m4-11v14m4-8v2",bell:"M4 17h16q-2-2-2-7a6 6 0 0 0-12 0q0 5-2 7ZM12 4V2m-3 18q3 3 6 0",chair:"M5 7l7-3 7 3-7 3L5 7Zm0 0-1 11 2 .8 1-7m12-5 1 11-2 .8-1-7m-5-2v11M7 11l5 2 5-2",drop:"M12 2C10 6 5 11 5 15a7 7 0 1 0 14 0c0-4-5-9-7-13Zm-4 13q1 3 3 3",shell:"M10 17q-6 1-7-3T6 5q5-4 10-1 6 3 5 9t-8 8q-4-1-5-5-1-5 2-7t6 1q2 3 0 5-2 2-4 0-1-2 1-3",thread:"M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M9 6h9a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h9",lamp:"M12 2v4m-3 0h6l5 8H4ZM9 16q3 4 6 0m-3 4v2M5 18l-1 1m15-1 1 1",talk:"M3 5Q3 3 6 3h12q3 0 3 3v8q0 3-3 3h-7l-6 4v-4q-2 0-2-2zm4 4h10m-10 4h6",shield:"M12 2 3 5v7q0 5 9 10 9-5 9-10V5Zm0 4v11M7 9h10",hit:"M16 3l4 4M8 15 20 3M5 11l8 8m-4-4-6 6M8 8l6-6m2 14 6-6",dodge:"M8 4l8 8-8 8M2 7l5 5-5 5m14-9 4 4-4 4",eye:"M2 12q10-16 20 0-10 16-20 0m7 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",tea:"M3 10h14l-1 7q-1 3-6 3t-6-3zm14 1q6-2 4 3-1 2-4 2M7 7q-2-1 0-4m5 4q-2-2 0-5M3 21h15",pause:"M8 5v14m8-14v14",play:"M6 4 20 12 6 20Z",ok:"M3 12l6 6 12-13",minus:"M5 12h14",plus:"M5 12h14m-7-7v14",pin:"M12 2v20m-10-10h20M5 12a7 7 0 1 0 14 0 7 7 0 1 0-14 0",slot:"M4 4h12l4 4v12H4zM8 5v5h7V5M8 20v-6h8v6",map:"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15",knob:"M3 6h8m4 0h6M3 12h2m4 0h12M3 18h12m4 0h2M11 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM5 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0zM15 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0z",seal:"M12 1l3.5 7.1L23 12l-7.5 3.9L12 23l-3.5-7.1L1 12l7.5-3.9ZM12 8v8M8 12h8"},Ln=e=>Fo[e]?'<svg class="symbol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.64" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+Fo[e]+'"/></svg>':"",qt=(e,t,n="",a="",s="")=>'<button type="button" data-do="'+e+'" class="'+a+'" '+s+">"+Ln(n)+(t?"<span>"+t+"</span>":"")+"</button>",An=(e,t,n,a="")=>qt(e,"",n,"round "+a,'aria-label="'+t+'" title="'+t+'"'),cr=(e,t,n,a="")=>qt(e,t,n,"tag "+a),lr=(e,t,n="",a="")=>qt(e,t,"","small "+n,a),ur=(e,t,n="go",a="")=>qt(e,t,n,"primary",a),dr=e=>Math.floor(e/60)+"分"+("0"+Math.floor(e%60)).slice(-2)+"秒";var pr=(e,t="",n="")=>'<header class="cap">'+An("back","返回","back")+'<span class="capname">'+e+(n?"<small>"+n+"</small>":"")+"</span><nav>"+t+"</nav></header>",fr='<svg class="waterline" aria-hidden="true" viewBox="0 0 306 183" fill="none" stroke="currentColor"><ellipse cx="148" cy="91" rx="144" ry="76" stroke-width="1.1" stroke-dasharray="241 67 74 64 28 177 22 50"/><ellipse cx="148" cy="91" rx="139" ry="73" stroke-width="2" stroke-dasharray="32 91 58 133 21 121 43 120 30 131"/><ellipse cx="148" cy="91" rx="125" ry="69" stroke-width=".8" stroke-dasharray="12 120 85 210 186 248"/><ellipse cx="148" cy="91" rx="122" ry="67" stroke-width="1.5" stroke-dasharray="31 10 140 32 152 192"/></svg>';export{_n as a,Wo as b,Ln as c,qt as d,An as e,cr as f,lr as g,ur as h,dr as i,pr as j,fr as k};
