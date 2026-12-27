import{A as Xt,O as Io,f as Go,g as wt,h as Oe,i as It,j as re,k as Ut,l as Kt,n as bt,z as vo}from"./R737CMGF.js";import{$ as et,$a as Gt,C as Fo,G as Vt,H as Ce,Ha as Be,I as U,Ia as Co,J as Wo,Ja as tt,Na as Ht,P as Dt,Q as qt,R as jt,S as Ct,T as Bo,V as _t,X as Et,Za as No,_ as Ne,aa as he,c as _o,da as de,ea as Oo,f as ft,fa as xt,fb as Ho,ha as Vo,i as Eo,ia as Do,ja as ho,k as ht,lb as ze,oa as yt,q as vt,qa as qo,s as mt,t as Ot,va as jo,w as gt,ya as Nt}from"./KT6QCSR7.js";var ot=window.visualViewport,He=document.body,Ir=new Set(["urban","walk","sight","trip","duel","beat","seat","shell","friends"]),xo=()=>Ir.has(He.dataset.page),Qt=new Set,Se=document.createElement("button");Se.type="button";Se.hidden=!0;Se.id="viewRecovery";Se.dataset.viewReset="";Se.setAttribute("aria-label","恢复镜头与界面尺寸");Se.textContent="恢复画面";He.appendChild(Se);var rt=document.createElement("output");rt.id="viewStatus";rt.setAttribute("role","status");rt.hidden=!0;He.appendChild(rt);var Ge=0,Ie=0,ye=1,Wt=0,Ft=0,Ko=0,Xo=0,Qo="",Uo=0,mo=null,go=.009,Yo=()=>({w:innerWidth,h:innerHeight,scale:ot?.scale||1,vw:ot?.width||innerWidth,vh:ot?.height||innerHeight,ox:ot?.offsetLeft||0,oy:ot?.offsetTop||0});function Zo(e){Qt.add(e)}function kt(e){Xo++,Qo=e;for(let t of Qt)t.reset();window.dispatchEvent(new Event("ys-view-cancel"))}function Yt(e){return{x:(e.clientX-Ge)/ye,y:(e.clientY-Ie)/ye}}function yo(e){let t=e.getBoundingClientRect();return ye===1&&!Ge&&!Ie?t:{left:(t.left-Ge)/ye,top:(t.top-Ie)/ye,right:(t.right-Ge)/ye,bottom:(t.bottom-Ie)/ye,width:t.width/ye,height:t.height/ye}}function Jo(){Wt=0;let{w:e,h:t,scale:r,vw:a,vh:n,ox:o,oy:i}=Yo();if(Math.min(a,n,e,t)<1)return;(Math.abs(Ft-r)>go||r<1+go)&&(Ft=0);let s=r>1+go&&a<e-1,l=s&&(xo()||Ft>0),u=l?Math.min(1,a/e,n/t):1,f=l?o+(a-e*u)/2:0,h=l?i+(n-t*u)/2:0;if(l!==mo||Math.abs(u-ye)>1e-4||!l&&ye!==1||Math.abs(f-Ge)>.1||Math.abs(h-Ie)>.1)if(mo!==null&&kt("visualViewport"),mo=l,l){He.style.transform="translate3d("+f+"px,"+h+"px,0) scale("+u+")";let c=He.getBoundingClientRect();Ge=c.left,Ie=c.top,ye=c.width/e||u}else He.style.removeProperty("transform"),Ge=Ie=0,ye=1;let d=!!document.querySelector("#ui [data-view-reset]");if(Se.hidden=!s||l&&(d||Ft>0),!Se.hidden&&!l){let c=Math.min(1/r,a/e,n/t);Se.style.transform="translate3d("+(o+a)+"px,"+i+"px,0) scale("+c+") translate(calc(-100% - var(--right, 12px)),var(--top,12px))"}else Se.style.transform=Se.hidden?"":"translate(var(--left,12px),var(--top,12px))"}function Mt(){Wt||(Wt=requestAnimationFrame(Jo))}function Ur(){kt("restore"),Ko++,Ft=ot?.scale||1,Wt&&cancelAnimationFrame(Wt),Jo();let e=!1;for(let r of[...Qt].reverse())if(r.cb.home?.()){e=!0;break}clearTimeout(Uo),rt.textContent=e?"已恢复镜头与画面":"已恢复画面尺寸",rt.hidden=!1;let t=document.querySelector("#ui [data-view-reset]");t?.classList.add("reframed"),Uo=setTimeout(()=>{rt.hidden=!0,t?.classList.remove("reframed")},1140),Mt()}function $o(){if(He.dataset.page==="walk"){let e=document.querySelector("#ui .walktop .tools,#ui .hudtop .railbar");if(e&&!e.querySelector("[data-view-reset]")){let t=document.createElement("button");t.type="button",t.dataset.viewReset="",t.className="viewCentre",t.title="恢复镜头与尺寸",t.setAttribute("aria-label",t.title),t.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"/><circle cx="12" cy="12" r="4"/></svg>',e.prepend(t)}}Mt()}document.addEventListener("click",e=>{e.target.closest?.("[data-view-reset]")&&(e.preventDefault(),e.stopPropagation(),Ur())},!0);var Kr=e=>{!xo()||!e.cancelable||e.type==="touchmove"&&e.touches.length<2||e.target.closest?.("input,textarea,select,[contenteditable],.inside,.wscroll,.scroll")||e.preventDefault()};for(let e of["gesturestart","gesturechange","gestureend","touchmove","dblclick"])document.addEventListener(e,Kr,{passive:!1,capture:!0});for(let e of["pointercancel","touchcancel"])document.addEventListener(e,t=>{xo()&&kt(e)},{passive:!0,capture:!0});for(let e of["pagehide","blur","orientationchange","pageshow","resize"])addEventListener(e,()=>{kt(e),Mt()});for(let e of["freeze","resume"])document.addEventListener(e,()=>{kt(e),Mt()});document.addEventListener("visibilitychange",()=>{kt(document.hidden?"hidden":"visible"),Mt()});for(let e of["resize","scroll"])ot?.addEventListener(e,Mt,{passive:!0});var er=new MutationObserver($o);er.observe(He,{attributes:!0,attributeFilter:["data-page"]});er.observe(document.getElementById("ui"),{childList:!0});$o();Object.defineProperty(window,"gzViewport",{get:()=>({...Yo(),fit:ye,x:Ge,y:Ie,resets:Ko,cancels:Xo,last:Qo,hands:[...Qt].map(e=>({fingers:e.fingers.size,keys:e.keys.size}))})});var Zt=Math.PI;function wo(e,t){let r=0,a=-1;for(let n of[0,1,-1,2,-2,3,-3,4,-4,6,-6,8]){let o=n*Zt/8,i=e(o);if(i>a&&(a=i,r=o),a>=t)break}return r}function Ya(e){if(!e?.cam||!e.p||e.transfer||e.battle||e.ride||e.failed)return!1;if(e.page==="sight"&&e.play(),e.flight?.active)return e.controls.reset(),e.flight.reset(),e.pan=0,e.freeYaw=0,e.p.yaw=e.p.body,e.p.pitch=.097,e.redraw=!0,!0;if(!["play","settings","help"].includes(e.page)||e.f.mode==="sit")return!1;let t=e.p;e.controls.reset(),e.motor?.reset(!0),e.stop(!0),e.faceGoal=null,e.arrival=null,e.mood=0,e.freeYaw=0,e.pan=0,e.cameraId=-1,t.pitch=t.driving?.097:e.inside?.077:.055;let r=t.body-(t.driving?0:Zt),a=Object.create(e);a.cam=e.cam.clone(),a.p={...t,yaw:r},a.temp=e.temp.clone(),a.redraw=!0;let n=wo(o=>(a.p.yaw=r+o,a.camera(0),a.camDist),t.driving?4:e.inside?2.3:3.3);return t.yaw=r+(t.driving?0:n),e.freeYaw=t.driving?n:0,e.camDist=null,e.cam.zoom=1,e.redraw=!0,e.camera(0),e.cam.updateProjectionMatrix(),!0}function Za(e,t,r){if(r&&t==="friends")return r.pointer=null,r.goal=r.angle=.29,r.near=!0,r.drawPanel(),!0;if(!e?.p||!["walk","settings","options","menu"].includes(t))return!1;let a=e.p,n=a.body-Zt;return e.feet.reset(),e.feet.look=0,a.pitch=-.136,a.yaw=n+wo(o=>{let i=Math.sin(n+o),s=Math.cos(n+o);for(let l=.36;l<3.04;l+=.14)if(!e.map.clear(a.x+i*l,a.z+s*l,.083,!0))return l-.14;return 3.04},2.7),e.distance=3.04,e.cam.zoom=1,e.cam.updateProjectionMatrix(),!0}function Ja(e,t,r){if(!t||e.film!=="walk"||!e.s?.pose)return!1;r(),e.walker.clear(),e.landing=null,e.guideTarget="",e.walker.pan=0;let a=e.s.pose,n=a.body-Zt,o=Object.create(t);return a.pitch=-.154,a.yaw=n+wo(i=>(o.arm=null,o.follow(0,{...e.s,pose:{...a,yaw:n+i}},e),o.arm),2.3),t.arm=null,!0}var Jt=(e,t,r)=>Math.max(t,Math.min(r,e)),Xr=new Set(["KeyW","KeyA","KeyS","KeyD","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);function ti(e,t,r){for(let a of document.querySelectorAll(e)){if(a.disabled||a.hidden)continue;let n=yo(a);if(n.width&&t>=n.left&&t<=n.right&&r>=n.top&&r<=n.bottom)return a.click(),!0}return!1}var tr=class{constructor(t,r,a){this.area=t,this.stick=r,this.cb=a,this.keys=new Set,this.fingers=new Map,this.reset(),this.attach(),Zo(this)}center(){let t=this.stick;t.classList.remove("held"),t.style.left=t.style.top="",t.style.setProperty("--x","0px"),t.style.setProperty("--y","0px"),this.walkId=null,this.strafe=this.forward=0}reset(){for(let t of this.fingers.keys())try{this.area.hasPointerCapture(t)&&this.area.releasePointerCapture(t)}catch{}this.keys.clear(),this.fingers.clear(),this.center(),this.lookId=null,this.turnX=this.turnY=0,this.frameStamp=performance.now(),this.loop&&cancelAnimationFrame(this.loop),this.loop=0}read(){let t=r=>+this.keys.has(r);return{forward:this.forward+t("KeyW")-t("KeyS"),strafe:this.strafe+t("KeyD")-t("KeyA"),fast:!!(t("ShiftLeft")+t("ShiftRight")),yawSpeed:1.85*(t("ArrowLeft")-t("ArrowRight")),pitchSpeed:1.34*(t("ArrowUp")-t("ArrowDown"))}}tilt(t,r){if(!t&&!r||(this.turnX+=t,this.turnY+=r,this.loop))return;let a=n=>{if(this.loop=0,!this.cb.live()){this.turnX=this.turnY=0;return}let o=this.lookId==null||n-this.frameStamp>84?1:1-Math.exp(-Jt(n-this.frameStamp,8,40)/14),i=this.turnX*o,s=this.turnY*o;this.frameStamp=n,this.turnX-=i,this.turnY-=s,Math.abs(this.turnX)+Math.abs(this.turnY)<25e-5&&(i+=this.turnX,s+=this.turnY,this.turnX=this.turnY=0),this.cb.turn(i,s),(this.turnX||this.turnY)&&(this.loop=requestAnimationFrame(a))};this.loop=requestAnimationFrame(a)}axis(t,r,a){let n=r-t.cx,o=a-t.cy,i=Math.hypot(n,o),s=t.r,l=Jt((i/s-.14)/.86,0,1),u=Math.abs(n)<i*.085?0:n,f=Math.abs(o)<i*.085?0:o,h=Math.hypot(u,f)||1;this.strafe=l*u/h,this.forward=-l*f/h,this.stick.style.setProperty("--x",this.strafe*s+"px"),this.stick.style.setProperty("--y",-this.forward*s+"px"),l&&(t.drag=!0)}attach(){let t=this.area,r=this.stick;t.addEventListener("pointerdown",o=>{if(!this.cb.live()||o.button!==0||this.fingers.size>=2||o.target.closest("button"))return;let{x:i,y:s}=Yt(o),l=yo(r),u=l.left+l.width/2,f=l.top+l.height/2,h=Math.hypot(i-u,s-f),v=l.width>0&&!r.hidden&&h<=l.width*.54,d=o.pointerType!=="mouse",c=!r.hidden&&(v||d&&i<innerWidth*.4&&s>innerHeight*.38);if(c?this.walkId!==null:this.lookId!==null)return;let w={x:i,y:s,startX:i,startY:s,drag:!1,motion:c,t:o.timeStamp,fixed:v};if(this.fingers.size){w.multi=!0;for(let L of this.fingers.values())L.multi=!0}this.fingers.set(o.pointerId,w);try{t.setPointerCapture(o.pointerId)}catch{}c?(this.walkId=o.pointerId,w.r=Jt(l.width*.315,28,50),w.cx=v?u:i,w.cy=v?f:s,v||(r.style.left=i+"px",r.style.top=s+"px"),r.classList.add("held"),this.axis(w,i,s)):this.lookId=o.pointerId,this.cb.press?.(c)});let a=o=>{let i=this.fingers.get(o.pointerId);if(!i||!this.cb.live())return;let{x:s,y:l}=Yt(o),u=s-i.startX,f=l-i.startY;if(i.motion)this.axis(i,s,l),Math.hypot(u,f)>5&&(i.drag=!0);else{if(!i.drag&&Math.hypot(u,f)<(o.pointerType==="mouse"?3:5))return;i.drag=!0;let h=(o.pointerType==="mouse"?2.94:3.74)/Jt(innerWidth,400,1120);this.tilt(-(s-i.x)*h,-(l-i.y)*h*.88)}i.x=s,i.y=l};t.addEventListener("pointermove",a);let n=o=>{let i=this.fingers.get(o.pointerId);if(!i)return;let{x:s,y:l}=Yt(o);o.type==="pointerup"&&(s!==i.x||l!==i.y)&&a(o),this.fingers.delete(o.pointerId),i.motion?this.center():this.lookId=null,o.type==="pointerup"&&!i.multi&&!i.fixed&&!i.drag&&this.cb.live()&&o.timeStamp-i.t<450&&this.cb.tap(s,l)};for(let o of["pointercancel","pointerup","lostpointercapture"])t.addEventListener(o,n);t.addEventListener("contextmenu",o=>o.preventDefault()),addEventListener("keydown",o=>{!this.cb.live()||!Xr.has(o.code)||o.ctrlKey||o.altKey||o.metaKey||(o.preventDefault(),this.keys.add(o.code))}),addEventListener("keyup",o=>this.keys.delete(o.code))}};var ai=2*Math.PI,zt=(e,t,r)=>Math.min(r,Math.max(t,e));var or=(e,t,r,a)=>t+(e-t)*Math.exp(-r*a);var ii=re.spawn[1],Ue=re.stool;var ni=[["redSeat",Ue[0],Ue[2],Ue[0],Ue[2],.243]];var si={blue:{id:"blue",name:"蓝色水牌",xyz:re.left,center:re.leftStand,range:1.48},green:{id:"green",name:"绿色灯带",xyz:re.right,center:re.rightStand,range:1.84},red:{id:"red",name:"红胶凳",xyz:[Ue[0],.36,Ue[2]],center:[Ue[0],Ue[2]],range:1.55},watch:{id:"watch",name:"街沿",xyz:[.12,.057,4.91],center:[.12,4.91],range:2.24},door:{id:"door",name:"门前红毯",xyz:[re.entrance[0],.048,re.entrance[2]],center:[re.entrance[0],re.entrance[2]],range:.9}},li={left:{name:"蓝招牌",xyz:[-3.5,2.42,.317],feedback:"蓝招牌一直亮。两滴声来自底下的水牌。"},pendant:{name:"吊灯",xyz:re.lamp,feedback:"滴声落下之后，门心的吊灯才暗。"},right:{name:"绿灯带",xyz:re.right,feedback:"整条绿灯都没动。回想站在右边时，哪儿的白光暗了？"}};var rr=`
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
}`,ar=`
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
}`;function ir(e,t,r){let a=[],n=[],o=[],i=[],s=[],l=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],u=[2,1,0,3,2,0,4,5,6,4,6,7,0,1,5,0,5,4,7,6,2,7,2,3,3,0,4,3,4,7,1,2,6,1,6,5];for(let[d,c,w,L,S,B,V]of t){let P=a.length/3,A=d===208?[1,.041,.026]:d===221?[1,.86,.28]:d===284?[.86,.51,.24]:d===32||d===197?[1,.84,.54]:[.75,.91,1];for(let[T,g,k]of l)a.push(c+(S+B*2.28)*T,w+B*2.28*g,L+B*2.28*k),n.push(c,w,L,S),o.push(B,V,+(d===180)),i.push(...A);for(let T of u)s.push(P+T)}let f=new e.BufferGeometry;for(let[d,c,w]of[["position",a,3],["source",n,4],["fall",o,3],["tint",i,3]])f.setAttribute(d,new e.Float32BufferAttribute(c,w));f.setIndex(s);let h=new e.ShaderMaterial({name:"S1 • radiance",uniforms:r,transparent:!0,depthTest:!0,depthWrite:!1,side:e.FrontSide,blending:e.AdditiveBlending,toneMapped:!1,vertexShader:`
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
    }`}),v=new e.Mesh(f,h);return v.name="litAir",v.renderOrder=8,v.userData.kind="haze",v}var St=e=>Math.min(1,Math.max(0,e)),Qr={ground:"GROUND",boards:"PRINT",glass:"GLAZE",car0:"PAINT",car1:"PAINT",bike:"PAINT",leaf:"FOLIAGE",fascia:"SIGN"};async function nr({THREE:e,scene:t,renderer:r,loadGLB:a,loadTexture:n,quality:o=1,base:i="门前/实时化/交接/"}){if(!Number.isInteger(o)||o<0||o>2)throw new RangeError("quality is 0, 1 or 2");i.endsWith("/")||(i+="/");let{scene:s}=await a(i+"front"+o+".glb"),l=s.userData,u={...l,anchors:re,bounds:It,colliders:Ut};if(l.quality!==o||!l.views)throw new Error("S1 批次或档位不匹配");let f={},h=new Set,v=new Map,d=new Set,c=[],w=[],L=!1,S=null,B=null;s.traverse(z=>{z.isMesh&&(h.add(z.geometry),d.add(z.material))});let P=(await Promise.allSettled(Object.entries(l.textures).map(async([z,q])=>{let m=await n(i+q);f[z]=m,m.flipY=!1,m.colorSpace=z==="art"||z==="vehicle"?e.SRGBColorSpace:e.NoColorSpace,m.anisotropy=z==="art"?Math.min(o?8:2,r.capabilities.getMaxAnisotropy()):1,z==="noise"&&(m.wrapS=m.wrapT=e.RepeatWrapping),z==="bake"&&(m.minFilter=e.LinearFilter,m.generateMipmaps=!1),m.needsUpdate=!0}))).find(z=>z.status==="rejected");if(P)throw me(),P.reason;let A=z=>({value:z}),T=new e.Vector3,g=new e.Matrix4,k=new e.Matrix4,_=new e.Matrix4,b=new e.Frustum,R=[],Q=new Set(["fixtures","car0","car1","bike"]),D={uWorldToFront:A(g),uEye:A(T),uMirrorVP:A(k),uGrain:A(f.noise),uIrr:A(f.bake),uSpill:A(f.spill),uArt:A(f.art),uPaint:A(f.vehicle),uTime:A(0),uDark:A(0),uWet:A(.12),uLamp:A(1),uGray:A(0),uExposure:A(1.074),uMirror:A(null),uMirrorWeight:A(0),uGlassVP:A(_),uGlassTex:A(null),uGlazeWeight:A(0)},I=o>0,M=new e.PerspectiveCamera,ee=new e.Matrix4().makeScale(1,-1,1),C=new e.Matrix4,Y=new e.Matrix4,p=new e.Matrix4,x=new e.Matrix4,G=new e.Matrix4().makeScale(1,1,-1),W=new e.Matrix4().makeScale(-1,1,1);G.setPosition(0,0,.08);let K=-1,y=0,N=0;s.traverse(z=>{if(!z.isMesh)return;let q=z.userData.kind,m=Qr[q]||"REGULAR";if(!v.has(m)){let O=m==="GLAZE",E={[m]:1};m==="GROUND"&&I&&(E.MIRROR=1),m==="GLAZE"&&I&&(E.PANES=1);let F=new e.ShaderMaterial({name:"S1 • "+m,vertexShader:rr,fragmentShader:ar,defines:E,uniforms:D,side:e.DoubleSide,transparent:O,depthTest:!0,depthWrite:!O,forceSinglePass:!0,toneMapped:!1});v.set(m,F)}z.material=v.get(m),q==="glass"&&(z.renderOrder=5),(q==="car0"||q==="car1")&&(c.push(z),z.visible=!1),["glass","ground","leaf","wood"].includes(q)&&w.push(z)});for(let z of d)z.dispose();if(d.clear(),l.emission?.length){let z=ir(e,l.emission,D);h.add(z.geometry),v.set("AIR",z.material),w.push(z),s.add(z)}t.add(s),s.updateWorldMatrix(!0,!0),s.traverse(z=>{if(!z.isMesh)return;z.geometry.boundingBox||z.geometry.computeBoundingBox();let q=z.geometry.boundingBox.clone().applyMatrix4(z.matrix).expandByScalar(.036);R.push({o:z,box:q,source:Q.has(z.userData.kind),car:c.includes(z)})});function te(z,q){let m=l.views[q];if(!m)throw new RangeError("Unknown S1 camera: "+q);return s.updateWorldMatrix(!0,!1),C.set(...m.matrix.flat()).premultiply(s.matrixWorld),z.parent&&C.premultiply(Y.copy(z.parent.matrixWorld).invert()),C.decompose(z.position,z.quaternion,z.scale),z.scale.setScalar(1),z.near=.045,z.far=160,z.aspect=m.aspect,z.fov=2*Math.atan(1/m.projection[1][1])*180/Math.PI,z.projectionMatrix.set(...m.projection.flat()),z.projectionMatrixInverse.copy(z.projectionMatrix).invert(),z.updateMatrixWorld(!0),m}function le(z,q,m,O){let E=M;!S&&m&&(S=new e.WebGLRenderTarget(o===1?368:608,o===1?224:368,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),S.texture.name="S1 / pavement",D.uMirror.value=S.texture),E.matrixAutoUpdate=!1,E.matrix.copy(s.matrixWorld).multiply(ee).multiply(g).multiply(z.matrixWorld).multiply(ee),E.updateMatrixWorld(!0),E.near=z.near,E.far=z.far,E.projectionMatrix.copy(z.projectionMatrix),E.projectionMatrix.elements[9]*=-1,E.projectionMatrixInverse.copy(E.projectionMatrix).invert(),k.copy(E.projectionMatrix).multiply(E.matrixWorldInverse).multiply(s.matrixWorld);let F=r.getRenderTarget(),oe=r.getActiveCubeFace(),$=r.getActiveMipmapLevel(),Z=r.xr.enabled,H=r.autoClear,ce=r.getClearColor(new e.Color),ie=r.getClearAlpha(),pe=r.shadowMap.autoUpdate,ge=w.map(fe=>fe.visible),se=T.y;try{if(w.forEach(fe=>fe.visible=!1),r.xr.enabled=!1,r.autoClear=!0,r.shadowMap.autoUpdate=!1,m&&(r.setRenderTarget(S),r.setClearColor(593684,1)),T.y*=-1,m&&(r.render(s,E),N++),T.y=se,O){B||(B=new e.WebGLRenderTarget(o===1?320:512,o===1?176:288,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1}),B.texture.name="S1 / vertical glazing",D.uGlassTex.value=B.texture),E.matrix.copy(s.matrixWorld).multiply(G).multiply(g).multiply(z.matrixWorld).multiply(W),E.updateMatrixWorld(!0),E.projectionMatrix.copy(z.projectionMatrix),E.projectionMatrix.elements[8]*=-1,E.projectionMatrixInverse.copy(E.projectionMatrix).invert(),_.copy(E.projectionMatrix).multiply(E.matrixWorldInverse).multiply(s.matrixWorld);for(let fe of R)fe.o.visible=fe.source&&(!fe.car||c[0].visible);T.z=.08-T.z,r.setRenderTarget(B),r.setClearColor(0,0),r.render(s,E),N++}}finally{T.setFromMatrixPosition(z.matrixWorld).applyMatrix4(g),w.forEach((fe,Me)=>fe.visible=ge[Me]),r.setRenderTarget(F,oe,$),r.setClearColor(ce,ie),r.xr.enabled=Z,r.autoClear=H,r.shadowMap.autoUpdate=pe}p.copy(z.matrixWorld),x.copy(z.projectionMatrix),K=q,y=0}function J(z,q,{wet:m=.16,dark:O=0,lamp:E=1,traffic:F=!1,gray:oe=!1,exposure:$=1.074,reflect:Z=!0}={}){if(L)throw new Error("S1 已卸载");s.updateWorldMatrix(!0,!1),q.updateWorldMatrix(!0,!1),g.copy(s.matrixWorld).invert(),T.setFromMatrixPosition(q.matrixWorld).applyMatrix4(g),D.uTime.value=(D.uTime.value+Math.max(0,z))%2e3,D.uWet.value=St(m),D.uLamp.value=St(E),D.uDark.value=St(O),D.uGray.value=oe?1:0,D.uExposure.value=Math.max(.01,$);let H=C.copy(q.projectionMatrix).multiply(q.matrixWorldInverse).multiply(s.matrixWorld);b.setFromProjectionMatrix(H);let ce=!1,ie=!1;for(let se of R)se.inView=(!se.car||!!F)&&b.intersectsBox(se.box),se.o.visible=!se.car||!!F,se.o.userData.kind==="glass"&&(ce=se.inView),se.o.userData.kind==="ground"&&se.inView&&(ie=!0);y+=Math.max(0,z);let pe=I&&Z&&(m>.27||T.z>5.61)&&!oe&&T.y>0&&T.z>.44&&ie,ge=I&&Z&&ce&&T.z>.36&&T.z<9.95&&!oe;if(D.uGlazeWeight.value=ge?1:0,D.uMirrorWeight.value=pe?Math.max(T.z>5.61?.23:0,St((m-.27)/.24)):0,pe||ge){let se=+!!pe*4e3+ +!!ge*2e3+ +!!F*1e3+Math.round(St(O)*20)*32+Math.round(St(E)*20),fe=!p.equals(q.matrixWorld)||!x.equals(q.projectionMatrix);(K<0||se!==K||fe&&(y>=(o===1?.08:.046)||z===0))&&le(q,se,pe,ge)}else K=-1;for(let se of R)se.o.visible=se.inView}function me(){if(!L){L=!0,s.removeFromParent();for(let z of h)z.dispose();for(let z of d)z.dispose();for(let z of v.values())z.dispose();for(let z of Object.values(f))z.dispose();S?.dispose(),B?.dispose()}}return{root:s,meta:u,move:Kt,setView:te,update:J,dispose:me,get reflectionCount(){return N}}}function Yr(){let t=new Uint8Array(65536),r=57433,a=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=s=>{let l=Float32Array.from({length:s*s},a),u=h=>h*h*(3-2*h),f=(h,v,d)=>h+(v-h)*d;return(h,v)=>{let d=s*h,c=s*v,w=Math.floor(d),L=Math.floor(c),S=(w+1)%s,B=(L+1)%s,V=u(d-w),P=u(c-L);return f(f(l[L*s+w],l[L*s+S],V),f(l[B*s+w],l[B*s+S],V),P)}},o=[5,9,23,47,8,19,39].map(n);for(let s=0;s<128;s++)for(let l=0;l<128;l++){let u=(s*128+l)*4,f=h=>o[h](l/128,s/128);t[u]=255*(.476*f(0)+.294*f(1)+.154*f(2)+.076*f(3)),t[u+1]=255*(.573*f(4)+.279*f(5)+.148*f(6)),t[u+2]=255*a(),t[u+3]=255}let i=new yt(t,128,128,gt);return i.minFilter=mt,i.magFilter=vt,i.generateMipmaps=!0,i.wrapS=i.wrapT=ht,i.needsUpdate=!0,i}var sr=`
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
 }`,Zr=`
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
`;function lr(){let e=new tt(48,24,12),t=new de({side:_o,depthWrite:!1,toneMapped:!1,uniforms:{uStreet:{value:1},uVeilMap:{value:null},uRainTick:{value:0},uClouds:{value:Yr()},uTraffic:{value:new U(22,7.83,0)}},vertexShader:"varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:sr+"varying vec3 ray;void main(){gl_FragColor=vec4(roadNight(ray,cameraPosition),1.);}"});t.addEventListener("dispose",()=>t.uniforms.uClouds.value.dispose());let r=new he(e,t);return r.renderOrder=-300,r.name="街外 · 雨雾",r}function cr(e,t){let r=t.material.uniforms,a=new Set;if(e.root.traverse(n=>{if(!n.isMesh)return;let o=n.material;if(!o?.isShaderMaterial||a.has(o)||!o.uniforms?.uGrain||!o.fragmentShader.includes("vec3 mappedOut="))return;a.add(o),r.uVeilMap.value=o.uniforms.uGrain.value,Object.assign(o.uniforms,r);let i=o.defines.GROUND?o.fragmentShader.replace("mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);","if(uStreet<.5)mappedOut=mix(mappedOut,lin(hazeTint),edgeFade);").replace("vec3 mappedOut=tonemap(response);",Zr+`
 vec3 mappedOut=tonemap(response);`):o.fragmentShader;o.fragmentShader=sr+i.replace("#include <colorspace_fragment>",`
      #include <colorspace_fragment>
      if(uStreet>.5){
         float w=beyondBlock(p);
         if(w>.00001){
           vec3 c=roadNight(p-uEye,uEye);
           gl_FragColor.rgb=mix(gl_FragColor.rgb,c,w);
         }
      }
    `),o.needsUpdate=!0}),!r.uVeilMap.value||a.size<5)throw Error("缺少街面参数，夜雾未能接入。");return function(o,i=!1,s=!1){r.uStreet.value=i?0:1,!i&&!s&&(r.uRainTick.value+=Math.min(.067,o))}}var pr=7.69,$t=1.376,Jr=.322,$r=.178,ur=(e,t,r)=>{let a=Math.max(0,Math.min(1,(e-t)/(r-t)));return a*a*(3-2*a)};function ea(e){let t=e.geometry,{position:r,normal:a}=t.attributes,n=r.count,o=t.clone(),i=new U,s=new Wo().setFromMatrix4(e.matrixWorld),l=Math.atan2(.074,2.751),u=Math.cos(l),f=Math.sin(l),h=new Float32Array(n*3),v=new Float32Array(n*3),d=new Float32Array(n),c=new Float32Array(n),w=Int32Array.from({length:n},(P,A)=>A),L=P=>{for(;P!==w[P];)w[P]=w[w[P]],P=w[P];return P},S=t.index.array;for(let P=0;P<S.length;P+=3){let A=L(S[P]);w[L(S[P+1])]=A,w[L(S[P+2])]=A}let B=new Map;for(let P=0;P<n;P++){i.fromBufferAttribute(r,P).applyMatrix4(e.matrixWorld);let A=i.x+.3005,T=i.z-7.361,g=h[P*3]=u*A+f*T,k=h[P*3+2]=u*T-f*A;h[P*3+1]=i.y;let _=Math.sign(g)||1,b=L(P);B.has(b)||B.set(b,{front:_,side:Math.sign(k),turn:!0,n:0,high:0,wide:0});let R=B.get(b);R.n++,R.high=Math.max(R.high,i.y),R.wide=Math.max(R.wide,Math.abs(k)),R.turn&&=Math.abs(k)>.697&&Math.abs(k)<1.037&&Math.hypot(g-_*$t,i.y-$r)<.329,i.fromBufferAttribute(a,P).applyMatrix3(s).normalize(),v[P*3]=u*i.x+f*i.z,v[P*3+1]=i.y,v[P*3+2]=u*i.z-f*i.x}let V=[0,0,0,0];for(let P=0;P<n;P++){let A=B.get(L(P));A.high>1.214&&A.wide>.61&&(A.n===39||A.n===56)&&(c[P]=A.n===39?1:2),A.turn&&(d[P]=A.front*$t,V[(A.front>0?2:0)+(A.side>0?1:0)]++)}if(Math.min(...V)<260||Math.max(...V)>930)throw Error("车轮索引变化，请复查车轴。");for(let P=0;P<S.length;P+=3)if(d[S[P]]!==d[S[P+1]]||d[S[P+2]]!==d[S[P]])throw Error("车轮与轮眉未分开。");return o.setAttribute("position",new Et(h,3)),o.setAttribute("normal",new Et(v,3)),o.setAttribute("hub",new Et(d,1)),o.setAttribute("pane",new Et(c,1)),o.computeBoundingSphere(),o.computeBoundingBox(),o.userData={rotating:V,total:n,parts:B.size,window:c.filter(P=>P>0).length},o}var ta=`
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
`,oa=`
  autoPane=pane;
  vec3 carP=position,carN=normal;
  if(abs(hub)>1.){
     vec2 centre=vec2(hub,.178);
     mat2 R=mat2(uRolling.x,uRolling.y,-uRolling.y,uRolling.x);
     carP.xy=centre+R*(position.xy-centre);
     carN.xy=R*normal.xy;
  }
`;function ra(e){if(!e.uniforms.uTraffic||!e.vertexShader.includes("*normal)")||!e.fragmentShader.includes("light*=.232;"))throw Error("街面材质更新，请重查车辆高光。");let t=e.vertexShader.replaceAll("vec4(position,","vec4(carP,").replace("*normal)","*carN)").replace("void main() {","void main() {"+oa);return new de({name:"雨夜 · 流动车漆",side:e.side,toneMapped:!1,defines:{PAINT:1},uniforms:{...e.uniforms,uRolling:{value:new Vt(1,0)}},vertexShader:`attribute float hub,pane;varying float autoPane;uniform vec2 uRolling;
`+t,fragmentShader:`varying float autoPane;
`+e.fragmentShader.replace("spec*=.68;",ta)})}function aa(e){let t=new et,r=[],a=[],n=[];for(let s of[-1,1])for(let l of[-.6,.6]){let u=r.length/3,f=s<0;for(let[h,v]of[[-1,-1],[1,-1],[1,1],[-1,1]])r.push(f?-2.316:2.269,f?.401:.55,l),a.push(h,v);n.push(u,u+1,u+2,u,u+2,u+3)}t.setAttribute("position",new Ne(r,3)),t.setAttribute("uv",new Ne(a,2)),t.setIndex(n),t.computeBoundingSphere(),t.boundingSphere.radius+=.77;let o=new de({uniforms:{uTraffic:e.uniforms.uTraffic},transparent:!0,blending:ft,depthWrite:!1,toneMapped:!1,vertexShader:`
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
     }`}),i=new he(t,o);return i.renderOrder=4,i.name="雨丝 · 灯前散射",i}function ia(e){let t=[],r=s=>.5+.5*Math.sin(s*1521.7592);for(let s of[-$t,$t])for(let l of[-1,1])for(let u=0;u<47;u++){let f=u+s+l*19;t.push(s,r(.133+f),.877*l,r(2.937*f),r(4.23+f*1.38),r(3.17+f*1.367))}let a=new de({uniforms:{uTraffic:e.uniforms.uTraffic,uRainTick:e.uniforms.uRainTick},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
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
   }`}),n=new et,o=new Do(new Float32Array(t),6);n.setAttribute("position",new ho(o,3,0)),n.setAttribute("seed",new ho(o,3,3)),n.computeBoundingSphere(),n.boundingSphere.radius+=1.63;let i=new Nt(n,a);return i.renderOrder=3,i.name="车轮 · 路沿积水",i}var eo=class{constructor(t,r){let a=null;if(t.root.traverse(i=>{i.isMesh&&i.userData.kind==="car1"&&(a=i)}),!a)throw Error("无牌车母件缺失。");let n=ea(a),o=ra(a.material);this.body=new he(n,o),this.body.visible=!1,this.body.name="隔街 · 过路车",this.body.add(aa(o)),t.meta.quality>0&&this.body.add(ia(o)),this.live=o.uniforms.uTraffic.value,this.wheel=o.uniforms.uRolling.value,this.travel=0,this.round=0,this.muted=!1,r.add(this.body)}run(t,r){if(r){this.body.visible=!1,this.live.z=0,this.muted=!0;return}this.muted=!1,this.travel+=t,this.travel>=11.83&&(this.travel-=11.83,this.round++);let n=this.travel*4.43,o=17.15-n,i=ur(o,-14,-9.22)*(1-ur(o,12.13,17.15));this.live.set(o,pr,i),this.body.position.set(o,0,pr),this.body.visible=o>=-14.23&&o<=17.15;let s=n/Jr;this.wheel.set(Math.cos(s),Math.sin(s))}stats(){return{phase:this.travel,pass:this.round,active:this.body.visible,position:this.body.position.toArray(),strength:this.live.z,rotation:this.wheel.toArray(),wheels:this.body.geometry.userData.rotating,window:this.body.geometry.userData.window,muted:this.muted}}dispose(){this.body.removeFromParent(),this.body.traverse(t=>{t.material?.dispose(),t.geometry?.dispose()})}};function dr(e){return()=>(e=Math.imul(1664525,e)+1013904223>>>0,e/4294967296)}function na(e,t){let r=[],a=[],n=dr(46831);for(let s=0;s<e;s++){let l=-10+22*n(),u=1.36+n()*8.7,f=n(),h=n();for(let v of[0,1])r.push(l,0,u),a.push(f,h,v)}let o=new et;o.setAttribute("position",new Ne(r,3)),o.setAttribute("phase",new Ne(a,3));let i=new jo(o,new de({transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:t,vertexShader:`attribute vec3 phase; uniform float seconds,weather,lamp; varying vec4 light;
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
}`,fragmentShader:"varying vec4 light;void main(){gl_FragColor=light;}"}));return i.name="雨丝 · 屋檐以外",i.frustumCulled=!1,i.renderOrder=8,i}function sa(e,t){let r=new Be(1,1),a=new Ho().copy(r),n=dr(181),o=[];for(let s=0;s<e;s++){let l=-6+14*n(),u=1.5+n()*3.96;Math.abs(l+.96)<.22&&Math.abs(u-2.33)<.22&&(u+=.75),o.push(l,u,n(),n())}a.instanceCount=e,a.setAttribute("phase",new qo(new Float32Array(o),4)),r.dispose();let i=new he(a,new de({uniforms:t,toneMapped:!1,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:`attribute vec4 phase;uniform float seconds,weather;varying vec2 v;varying float energy;
void main(){
 float age=fract(phase.z+seconds*(.44+.35*phase.w));
 float r=(.018+.285*sqrt(age))*(.7+.48*phase.w);
 vec3 pos=vec3(phase.x,.0035,phase.y)+vec3(position.x,0.,-position.y)*r;
 v=position.xy;energy=weather*(1.-smoothstep(.03,.44,age));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`,fragmentShader:`varying vec2 v;varying float energy;
void main(){float d=length(v);float width=max(.025,.82*fwidth(d));
 float ring=1.-smoothstep(.006,.006+width,abs(d-.4));
 gl_FragColor=vec4(.85,.87,.74,energy*ring*.428*min(1.,.067/width));}`}));return i.name="雨点 · 地砖水圈",i.frustumCulled=!1,i.renderOrder=3,i}function la(e){let t=new he(new Be(1,1),new de({uniforms:e,transparent:!0,depthWrite:!1,toneMapped:!1,blending:ft,vertexShader:`varying vec2 v;void main(){
 vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);v=position.xy;
 p.xy+=position.xy*vec2(1.63,1.42);p.z+=.137;gl_Position=projectionMatrix*p;}`,fragmentShader:"uniform float lamp;varying vec2 v;void main(){float r=length(v); float q=(.018*exp(-5.*r)+.081*exp(-16.*r)+.125*exp(-68.*r))*(1.-smoothstep(.28,.5,r)); gl_FragColor=vec4(1.,.88,.66,q*lamp);}"}));return t.name="门盏 · 小范围湿气散射",t.position.fromArray(re.lamp),t.position.y-=.034,t.renderOrder=7,t}function ca(){let e=new xt;e.name="水牌边缘 · 滴落";for(let t=0;t<2;t++){let r=new xt;r.position.set(-2.057+(t?.148:-.116),1.944,1.265);let a=new he(new tt(.0115,18,14),new Ht({color:10407628,roughness:.084,metalness:.12,opacity:.79,transparent:!0,clearcoat:1,clearcoatRoughness:.03,specularIntensity:.9,emissive:3168355,depthWrite:!1}));a.renderOrder=10;let n=new he(new tt(.0032,10,7),new _t({color:16775134,toneMapped:!1}));n.position.set(-.004,.003,.01),a.add(n);let o=new he(new Be(.004,1),new _t({color:12840447,transparent:!0,opacity:.24,toneMapped:!1,depthWrite:!1}));o.renderOrder=9,r.add(a,o),e.add(r)}return e}var to=class{constructor(t,r){let a=this.u={seconds:{value:0},weather:{value:.83},lamp:{value:1}};this.root=new xt,t.add(this.root),this.rain=na([510,1170,1730][r],a),this.rings=sa([43,107,168][r],a),this.beads=ca(),this.root.add(this.rain,this.rings,la(a),this.beads)}step(t,r,a,n=-1){let o=this.u;o.seconds.value=(o.seconds.value+t)%1200,o.weather.value=or(o.weather.value,zt(r,0,1),4.11,t),o.lamp.value=a,this.rain.visible=this.rings.visible=o.weather.value>.014,this.beads.visible=n>0,n>0&&this.beads.children.forEach((i,s)=>{let l=n-(s?1.15:.6);i.visible=l>-.26&&l<1.43;let[u,f]=i.children,h=zt((l+.26)/.26,0,1),v=Math.max(l,0),d=-.011*h-.094*v-.592*v*v;u.position.y=d,u.scale.set(.88*h,(1.14+.24*v)*h,.81*h),f.position.y=d/2,f.position.z=-.004,f.scale.y=Math.abs(d),f.material.opacity=.24*(1-zt((v-.66)*1.7,0,1))})}dispose(){this.root.removeFromParent(),Oe(this.root)}};function fr(){let e=new he(new Be(1.93,1.93),new de({transparent:!0,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:"varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec2 p;void main(){
 vec2 feet=abs(abs(p)-vec2(.166,.168));float r=length(feet);
 float ao=.25*exp(-12.*r)+.71*(1.-smoothstep(.014,.039,r));
 float outer=length(p);ao+=.26*exp(-13.*outer*outer);
 vec2 axis=abs(p-vec2(-.087,.121));float m=max(axis.x,axis.y);
 float shadow=.249*(1.-smoothstep(.109,.311,m));
 gl_FragColor=vec4(.016,.031,.042,min(.88,ao+shadow));}`}));return e.rotation.x=-Math.PI/2,e.position.fromArray(re.stool),e.position.y=.004,e.name="红胶凳 · 足底接触影",e.renderOrder=2,e}var Ai=["省电","均衡","精细"],pa=U,ua=["far","mid","near"],da=["全景","隔街","斜侧","细节","全景灰模","雨夜"];function fa(e){e.setRenderTarget(null),e.setScissorTest(!1),e.autoClear=!0,e.setPixelRatio(1),e.setClearColor(594969,1),e.outputColorSpace=Fo,e.toneMapping=Eo,e.toneMappingExposure=1.36,e.shadowMap.enabled=!1,e.info.autoReset=!1}function ha(){let e=new No(13295103,12552549,.63),t=new Gt(16768156,10,6,2);t.position.fromArray(re.lamp);let r=new Gt(11919359,3.34,6,2);r.position.set(-3.3,1.81,.749);let a=new Gt(12244991,6.17,7,2);return a.position.set(.7,2.3,3.85),{ambient:e,key:t,left:r,rim:a}}var hr=class{constructor(t,r){this.r=t,fa(t),this.quality=r,this.tier=ua[r],this.scene=new Vo,this.camera=new Oo(56,1,.044,100),this.camera.rotation.order="YXZ",this.p=new pa,this.views=[],this.proof=null,this.pose=null,this.frames=0,this.drawTime=0,this.settings={lamp:1,dark:0,water:.95},this.dynamic=1,this.burst=[],this.releaseSoon=!1}async mount(){let t=performance.now(),[r,a]=await Promise.allSettled([nr({THREE:ze,scene:this.scene,renderer:this.r,loadGLB:wt,loadTexture:Go,quality:this.quality,base:"front/"}),wt("stool/"+this.tier+".glb")]);if(this.releaseSoon||r.status==="rejected"||a.status==="rejected")throw r.value?.dispose(),Oe(a.value?.scene),r.reason||a.reason||Error("中断加载");if(this.front=r.value,this.views=da.filter(o=>this.front.meta.views[o]),this.stool=a.value.scene,this.stool.position.fromArray(re.stool),this.stool.traverse(o=>{if(o.isMesh){this.c03=o;for(let i of[o.material.map,o.material.normalMap,o.material.roughnessMap])i.anisotropy=Math.min(this.quality?8:2,this.r.capabilities.getMaxAnisotropy()),i.needsUpdate=!0}}),!this.c03||this.c03.geometry.index.count/3!==ROOM.tiers[this.tier].tri)throw Error("红凳副本与工艺件不符。");this.light=ha(),this.dark=fr(),this.sky=lr(),this.mist=cr(this.front,this.sky),this.scene.add(this.stool,this.dark,this.sky,...Object.values(this.light)),this.passing=new eo(this.front,this.scene),this.rain=new to(this.scene,this.quality);let n=new Co(.83,1,40);this.ripple=new he(n,new _t({color:16771245,transparent:!0,opacity:.35,toneMapped:!1,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),this.ripple.rotation.x=-Math.PI/2,this.ripple.position.fromArray(re.stool),this.ripple.position.y=.006,this.ripple.name="回响落水 · 水圈",this.ripple.renderOrder=4,this.splash=new he(new tt(.0074,12,8),new Ht({color:14085631,clearcoat:1,roughness:.07,metalness:.13,emissive:3556432})),this.splash.name="孔底水滴",this.ripple.visible=this.splash.visible=!1,this.scene.add(this.ripple,this.splash),this.ready=performance.now()-t,this.resize()}resize(){if(this.releaseSoon||!this.front)return;let t=this.r.domElement,{width:r,height:a}=t.parentElement.getBoundingClientRect();if(r<=0||a<=0)return;let n=r,o=a;if(this.proof){let u=this.front.setView(this.camera,this.proof);n=Math.min(r,a*u.aspect),o=n/u.aspect}else{let u=r/a;this.camera.aspect=u,this.camera.fov=zt(65.1+14*(2.08-u),62.5,87),this.camera.near=.042,this.camera.far=110,this.camera.zoom=1,this.camera.updateProjectionMatrix()}this.w=n,this.h=o;let[i,s]=[[1.21,56e4],[1.84,121e4],[2.51,262e4]][this.quality],l=Math.min(devicePixelRatio||1,i,Math.sqrt(s/(n*o)))*(this.proof?1:this.dynamic);this.dpr=l,Object.assign(t.style,{position:"absolute",left:"50%",top:"50%",width:n+"px",height:o+"px",transform:"translate(-50%,-50%)"}),this.r.setSize(Math.max(1,Math.round(n*l)),Math.max(1,Math.round(o*l)),!1)}inspect(t=null){t&&!this.views.includes(t)||(this.proof=t,this.stool.visible=this.dark.visible=this.rain.root.visible=this.sky.visible=!t,this.resize())}respond(t,r,a){let n=this.stool,o=0;t>=0&&(o=(r?.031:.013)*Math.exp(-6.45*t)*Math.sin(36*t)),n.rotation.z=o,n.position.y=re.stool[1]+.178*Math.abs(Math.sin(o));let i=Math.sqrt(2*(.408-.0075)/9.81),s=a>=0&&a<i;this.splash.visible=s,s&&(this.splash.position.set(re.stool[0],.408-4.905*a*a,re.stool[2]),this.splash.scale.set(.76,1+a*2.1,.76));let l=a>=0?a-i:t;if(this.ripple.visible=l>=0&&l<.58,this.ripple.visible){let u=1-Math.pow(1-l/.58,2);this.ripple.scale.setScalar(.012+u*(r?.246:.181)),this.ripple.material.opacity=(.22+(r?.13:0))*Math.pow(1-u,.65)}}draw(t,r,{lamp:a=1,dark:n=0,water:o=.83,drip:i=-1,impact:s=-1,last:l=!1,fall:u=-1}={}){if(this.releaseSoon||!this.front)return;let f=this.camera,h=this.r;h.info.reset(),this.mist(t,!!this.proof,r?.calm),this.passing.run(t,!!this.proof||!!r?.calm),this.proof?this.front.update(t,f,{wet:this.proof==="雨夜"?.9:.12,gray:this.proof.includes("灰模"),dark:0,lamp:1,traffic:!1}):(f.zoom!==(r.zoom||1)&&(f.zoom=r.zoom||1,f.updateProjectionMatrix()),this.respond(s,l,u),f.position.set(r.x,r.y,r.z),f.rotation.set(r.pitch,r.yaw,r.roll||0,"YXZ"),f.updateMatrixWorld(!0),this.sky.position.copy(f.position),this.rain.step(t,o,a,i),this.light.key.intensity=12.2*a,this.light.ambient.intensity=.66*(1-n*.85),this.light.left.intensity=3.34*(1-n*.59),this.light.rim.intensity=6.17*(1-n*.74),this.front.update(t,f,{wet:.79+o*.18,dark:n,lamp:a,traffic:!1})),this.settings={lamp:a,dark:n,water:o},this.pose=r,h.render(this.scene,f),this.frames++}project(t){let r=this.p.fromArray(t).project(this.camera),a=(r.x+1)*this.w*.5,n=(1-r.y)*this.h*.5;return{x:a,y:n,ok:r.z>=-1&&r.z<=1&&a>=0&&a<=this.w&&n>=0&&n<=this.h}}stats(){let{calls:t,triangles:r,lines:a}=this.r.info.render,n=this.camera,o=this.r.getContext();return{quality:this.quality,tier:this.tier,buffer:[o.drawingBufferWidth,o.drawingBufferHeight],viewport:[this.w,this.h],frames:this.frames,proof:this.proof,draws:t,triangles:r,lines:a,mirrors:this.front?.reflectionCount,traffic:this.passing?.stats(),memory:{...this.r.info.memory},settings:{...this.settings},ready:this.ready,camera:{position:n.position.toArray(),quaternion:n.quaternion.toArray(),view:n.matrixWorld.toArray(),verticalFov:n.fov,aspect:n.aspect,projection:n.projectionMatrix.toArray()},master:this.front?.meta.master,variant:this.front?.meta.version,c03:this.c03?.geometry.index.count/3}}dispose(){if(!this.releaseSoon){this.releaseSoon=!0,this.passing?.dispose(),this.passing=null,this.front?.dispose(),this.rain?.dispose();for(let t of[this.stool,this.dark,this.sky,this.ripple,this.splash])Oe(t);this.scene.clear(),this.r.renderLists.dispose(),this.r.setRenderTarget(null),this.r.domElement.removeAttribute("style"),this.front=null,this.stool=null,this.c03=null}}};function _i(e,t){let r=new xt,a=Io(442917),n=[],o=[],i=[],s=(d,c,w,L,S,B,V=1,P=0)=>{n.push(d,c,w),o.push(L,B,V,P);let A=new Bo(S);i.push(A.r,A.g,A.b)};for(let d of[-1,1]){let c=["#ffc78a","#ffeead","#89dbd8","#ff6238","#eec37d","#bedbe7"];for(let w=0;w<48;w++){let L=d*(11.33+16*a()),S=.2+a()*14.76,B=.37+a()*3.54,V=c[Math.floor(a()*c.length)],P=.042+a()*.088;s(L,B,S,.25+a()*.52,V,P*(B>=2?.74:1)),B<2.24&&s(L,-B-.21,S,1.38+a()*1.42,V,P*.29,.093,1)}for(let w=0;w<5;w++){let L=d*(10.52+3.8*w),S=5.31+.34*a();s(L,3.25,S,.96,"#ffda96",.116),s(L,3.25,S,3.62,"#ff9b60",.025),s(L,-3.6,S,4,"#ff9846",.021,.134,1)}}for(let d=0;d<34;d++){let c=-15+a()*30,w=11.8+a()*7.5,L=.92+2.54*a();s(c,L,w,.36+a()*.61,d%2?"#ffe1b3":"#a4ded9",.069)}for(let d=0;d<7;d++){let c=8.45+d*2.73,w=7.53,L=d%2?"#fd5831":"#ffedb5";for(let S of[-.61,.61])s(-c,.74,w+S,.409,L,.358),s(-c,.738,w+S,1.32,L,.081),s(-c,-.925,w+S,1.433,L,.134,.14,1)}let l=new et;for(let[d,c,w]of[["position",n,3],["aLight",o,4],["aColor",i,3]])l.setAttribute(d,new Ne(c,w));let u={pixel:{value:760},t,power:{value:1}},f=new de({uniforms:u,transparent:!0,depthWrite:!1,blending:ft,vertexShader:`attribute vec3 aColor;attribute vec4 aLight;uniform float pixel; varying vec3 tint;varying vec2 uvScale;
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
 }`}),h=new Nt(l,f);h.frustumCulled=!1,h.renderOrder=2,r.add(h);let v=new he(new Be(69,41),new de({depthWrite:!1,transparent:!0,depthTest:!0,uniforms:u,vertexShader:"varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",fragmentShader:`uniform float t,power;varying vec3 p;
   float grain(vec2 q){vec3 v=fract(q.xyx*vec3(.113,.197,.137)); v+=dot(v,v.yzx+19.1);return fract((v.x+v.y)*v.z);}
   void main(){
    float w=max(max(smoothstep(8.,9.95,-p.x),smoothstep(10.6,12.29,p.x)),smoothstep(6.09,7.73,p.z));
    if(w<.0001)discard;
    float n=grain(floor(p.xz*vec2(27.,88.))),n2=grain(floor(p.xz*vec2(16.,16.)));
    float strip=1.-smoothstep(.001,.024,abs(mod(p.z+.085,.69)-.344));
    float g=smoothstep(.2,1.,cos(p.x*.65+p.z*.23+.32*n));
    vec3 c=mix(vec3(.027,.079,.085),vec3(.142,.108,.076),g)*(.61+.3*n2+.39*n-.43*strip);
    gl_FragColor=vec4(c*(.55+.45*power),w*.76*(1.-smoothstep(10.,22.,length(p-cameraPosition))));
   }`}));return v.rotation.x=-Math.PI/2,v.position.set(0,-.056,4),v.renderOrder=1,r.add(v),e.scene.add(r),{root:r,step:d=>{u.pixel.value=e.r.domElement.height,u.power.value=.27+.73*d},dispose(){r.removeFromParent();for(let d of[v,h])d.geometry.dispose(),d.material.dispose()}}}var vr=`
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
}`;var oo=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,va={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function mr(e,t){let r={uPGrade:{value:t},uPKey:{value:new e.Vector3},uPColor:{value:new e.Vector3},uPAmbient:{value:new e.Vector3},uPRim:{value:new e.Vector3},uPExposure:{value:1}};function a(n={}){let o=(i,s)=>{let l=n[i]??va[i];l?.isVector3?s.value.copy(l):l?.isColor?s.value.set(l.r,l.g,l.b):s.value.fromArray(l)};o("key",r.uPKey),r.uPKey.value.normalize(),o("color",r.uPColor),o("ambient",r.uPAmbient),o("rim",r.uPRim),r.uPExposure.value=n.exposure??1}return a(),{uniforms:r,setLight:a}}var gr=oo+`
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
}`;var Ve=(e,t,r)=>Math.min(r,Math.max(t,e)),at=(e,t=0)=>Number.isFinite(e)?e:t,ma="881807c91119ec95c6a7ebfdfe0b6734531b2ce1e4c3875c6cec408eea92c2d0",ve=e=>({value:e});function xr(e,t,{width:r,height:a,depth:n,channels:o}){let i=n?new e.Data3DTexture(t,r,a,n):new e.DataTexture(t,r,a);return i.format=o===1?e.RedFormat:e.RGBAFormat,i.type=e.UnsignedByteType,i.colorSpace=e.NoColorSpace,i.magFilter=e.LinearFilter,i.minFilter=e.LinearFilter,i.generateMipmaps=!1,i.unpackAlignment=1,n||(i.wrapS=e.RepeatWrapping),i.needsUpdate=!0,i}function ga(e){let r=new Uint8Array(442368),a=18370537;for(let o=0;o<r.length;o++)a^=a<<13,a^=a>>>17,a^=a<<5,r[o]=a&255;let n=xr(e,r,{width:48,height:48,depth:48,channels:4});return n.wrapS=n.wrapT=n.wrapR=e.RepeatWrapping,n.generateMipmaps=!0,n.minFilter=e.LinearMipmapLinearFilter,n.needsUpdate=!0,n}async function yr({THREE:e,loadGLB:t,quality:r=1,base:a="ji/",shirt:n=!1,gltf:o=null}={}){if(![0,1,2].includes(r)||!e||!o&&!t)throw Error("缺少人物三维加载器或档位。");let i=o||await t(a+"ji"+r+".glb"),s=i.scene,l=s.userData,u=new e.Group;u.name="鸡霸 · M1-03",u.add(s);let f=new Set,h=new Set,v=new Set,d=new Set,c={},w=!1;function L(){if(!w){w=!0,u.removeFromParent();for(let S of[...d,...f,...h,...v])S.dispose();u.clear()}}try{let D=function(p={}){A=p,T||P(p)},I=function(p){p?.isQuaternion?b.uTurn.value.copy(p).normalize():p&&(Array.isArray(p)||ArrayBuffer.isView(p))?b.uTurn.value.fromArray(p).normalize():b.uTurn.value.identity();let x=b.uTurn.value;Number.isFinite(x.lengthSq())||x.identity(),x.w<0&&x.set(-x.x,-x.y,-x.z,-x.w)},M=function(p){k=!!p,c.shirt.visible=k,b.uBent.value=+k},ee=function(p=0,x={}){let G=Ve(at(x.jaw,g?.34:0),0,1);b.uAct.value.set(Ve(at(x.blink),0,1),Ve(at(x.brow),-1,1),Ve(1-G/.34,0,1),Ve((G-.34)/.66,0,1)),b.uTalk.value.set(Ve(at(x.round),0,1),Ve(at(x.smile),-1,1),0,0),b.uGaze.value.set(Ve(at(x.gazeX),-1,1)*.239,Ve(at(x.gazeY),-1,1)*.136),"turn"in x&&I(x.turn)},Y=function(p,x=null,{keepCamera:G=!1}={}){x&&l.views[x]&&!C.has(p)&&C.set(p,{position:p.position.clone(),q:p.quaternion.clone(),scale:p.scale.clone(),aspect:p.aspect,zoom:p.zoom,fov:p.fov,near:p.near,far:p.far,filmOffset:p.filmOffset,view:p.view?{...p.view}:null,projection:p.projectionMatrix.clone(),inverse:p.projectionMatrixInverse.clone()});let W=x?l.views[x]:null;if(x&&!W)throw Error("没有该人物机位 "+x);T=x,g=!!W;let K=W?.rig==="窗";b.uRig.value=W?K?2:1:0,b.uClay.value=+!!W?.clay,b.uBare.value=+!!W?.noFrames;for(let y of["metal","frame","lens"])c[y].visible=!W?.noFrames;for(let y of["hair","volume","brow"])c[y].visible=!W?.clay;if(W){let y=new e.Matrix4().set(...W.world.flat());u.updateWorldMatrix(!0,!1),y.premultiply(u.matrixWorld),p.parent&&(p.parent.updateWorldMatrix(!0,!1),y.premultiply(p.parent.matrixWorld.clone().invert())),y.decompose(p.position,p.quaternion,p.scale),p.scale.setScalar(1),p.view=null,p.filmOffset=0,p.aspect=.75,p.zoom=1,p.fov=W.fov,p.near=.01,p.far=15,p.updateProjectionMatrix(),p.updateMatrixWorld(!0),P({key:K?[.594,.193,.092]:[-.325,.345,.501],color:K?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:K?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,W.exposure)}),I(null),ee()}else{let y=C.get(p);if(y&&!G){p.position.copy(y.position),p.quaternion.copy(y.q),p.scale.copy(y.scale);for(let N of["aspect","zoom","fov","near","far","filmOffset","view"])p[N]=y[N];p.projectionMatrix.copy(y.projection),p.projectionMatrixInverse.copy(y.inverse),p.updateMatrixWorld(!0)}C.delete(p),P(A),ee()}return W?{...W,aspect:.75,background:K?13025719:2371380}:null};if(s.traverse(p=>{p.isMesh&&(d.add(p.material),f.add(p.geometry),c[p.userData.kind]=p)}),l.project!==ma||l.quality!==r||!l.textures?.skip||!l.textures?.density||!c.skin)throw Error("胸像或机位批次不一致。");let S={};for(let[p,x]of Object.entries(l.textures)){let G=await i.parser.getDependency("bufferView",x.bufferView);if(G.byteLength!==x.bytes)throw Error("材质数据解码错误 "+p);let W=xr(e,new Uint8Array(G),x);S[p]=W,v.add(W)}let B=ga(e);v.add(B);let{uniforms:V,setLight:P}=mr(e,S.grade),A={},T=null,g=!1,k=n,_=l.textures.density,b={uRig:ve(0),uClay:ve(0),uBare:ve(0),uBent:ve(+k),uPixelGain:ve(32e-5),uTurn:ve(new e.Quaternion),uAct:ve(new e.Vector4(0,0,1,0)),uTalk:ve(new e.Vector4),uHinge:ve(new e.Vector3(0,-.076,-.09)),uGaze:ve(new e.Vector2),uBaseNoise:ve(B),uEyePigment:ve(S.eye),uDensity:ve(S.density),uSkip:ve(S.skip),uVScale:ve(l.textures.skip.extent),uLow:ve(new e.Vector3().fromArray(_.lo)),uHigh:ve(new e.Vector3().fromArray(_.hi))},R={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},Q=new e.Vector4;for(let[p,x]of Object.entries(c)){let G={[p.toUpperCase()]:1,HAIR_STEPS:[28,45,64][r]},W=Object.hasOwn(R,p),K=new e.ShaderMaterial({name:"鸡霸 · "+p,defines:G,vertexShader:vr,fragmentShader:gr,uniforms:{...V,...b,uCentre:ve(x.position.clone()),uHalf:ve(x.scale.x)},transparent:W,toneMapped:!1,depthTest:!0,depthWrite:!W,side:["brow","hair","teeth"].includes(p)?e.DoubleSide:e.FrontSide,forceSinglePass:!0});x.material=K,h.add(K),x.renderOrder=W?11+R[p]:0,x.geometry.computeBoundingSphere(),x.geometry.boundingSphere.radius+=.125/x.scale.x,(p==="hair"||p==="brow")&&(x.onBeforeRender=(y,N,te)=>{y.getCurrentViewport(Q),b.uPixelGain.value=2/Math.max(1,Q.w*te.projectionMatrix.elements[5])})}for(let p of d)p.dispose();d.clear();let C=new WeakMap;return M(n),ee(),{root:u,update:ee,setLight:D,poseNeck:I,setView:Y,setShirt:M,dispose:L,meta:l,uniforms:V,tonemapGLSL:oo,get mode(){return T},get turn(){return b.uTurn.value},get source(){return s},get controls(){return{act:b.uAct.value.toArray(),talk:b.uTalk.value.toArray(),gaze:b.uGaze.value.toArray(),turn:b.uTurn.value.toArray()}}}}catch(S){throw L(),S}}function xa(){let t=new Uint8Array(262144),r=8799189,a=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=Float32Array.from({length:32*256},()=>2*a()-1),o=(l,u)=>{let f=(l+256&255)*32,h=u>>3&31,v=h+1&31,d=(u&7)/8,c=d*d*(3-2*d);return(1-c)*n[f+h]+c*n[f+v]},i=l=>Math.sin(l*2*Math.PI);for(let l=0;l<256;l++)for(let u=0;u<256;u++){let f=l/256,h=u/256,v=(l*256+u)*4,d=i(64*f+i(56*h)*.151),c=i(56*h+.126*d),w=.72*o(l,u)+.165*o(l-1,u+5)+.115*o(l+1,u+2),L=.38*i(5*h+f)+.31*i(16*f+.27*d)+.31*i(3*f+h);t[v]=126+67*d+48*c+23*(a()-.5),t[v+1]=127+64*i(59*(f+h)+.059*d)+34*L+44*(a()-.5),t[v+2]=127+114*w+18*(a()-.5),t[v+3]=255*a()}let s=new yt(t,256,256,gt,Ot);return s.magFilter=vt,s.minFilter=mt,s.generateMipmaps=!0,s.wrapS=s.wrapT=ht,s.needsUpdate=!0,s}var ya=`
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
 }`,wa=`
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
 }`;function wr(e,t){if(!t?.tonemapGLSL||!t?.uniforms?.uPGrade)return null;let r=xa(),a={uHead:{value:new U},uHandL:{value:new U},uHandR:{value:new U},uCotton:{value:r}};for(let n of e){let o=n.userData.fabric.toUpperCase(),i=n.material,s=new de({name:"衣身 · "+n.userData.fabric,uniforms:{...t.uniforms,...a},vertexColors:!0,vertexShader:ya,fragmentShader:t.tonemapGLSL+wa,defines:{[o]:1},side:i.side,toneMapped:!1});n.material=s,i.dispose()}return{draw(n){let o=n.eyes.getWorldQuaternion(ba);a.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(n.eyes.getWorldPosition(ka)),n.handL.getWorldPosition(a.uHandL.value),n.handR.getWorldPosition(a.uHandR.value)},dispose(){r.dispose()}}}var ba=new Ce,ka=new U;var Pt=Math.PI,Sr=2*Pt,Pr=new U(0,1,0),zo=new U(0,0,1),Ma=new U(1,0,0),j=(e=0,t=0,r=0)=>new U(e,t,r),Ee=()=>new Ce,Ae=(e,t)=>e.clone().sub(t),qe=e=>e.normalize(),ae=(e,t,r)=>e+(t-e)*r,za=(e,t,r)=>e.clone().lerp(t,r),Ke=e=>Math.max(0,Math.min(1,e)),De=(e,t,r)=>Math.min(r,Math.max(t,e)),ke=(e,t=0,r=1)=>{let a=Ke((e-t)/(r-t));return a*a*(3-2*a)},ao=(e,t,r,a,n)=>ke(e,t,r)*(1-ke(e,a,n)),br=(e,t,r)=>Math.exp(-((e-t)*(e-t)/(r*r))),it=(e,t,r)=>Ee().setFromEuler(new jt(e,t,r,"YXZ")),nt=(e,t)=>Ee().setFromAxisAngle(e,t),Qe=(e,t)=>j().crossVectors(e,t),Xe=(e,t)=>qe(Ae(t,e)),Tt=(e,t)=>e.clone().addScaledVector(t,-e.dot(t)),kr=e=>e-Math.floor(e),we=(e,t=0)=>Number.isFinite(e)?e:t,xe=(e,t)=>{let r=e.clone().normalize(),a=Tt(t,r);return a.lengthSq()<1e-7&&a.copy(Tt(Math.abs(r.z)<.9?zo:Pr,r)),a.normalize(),Ee().setFromRotationMatrix(new qt().makeBasis(r,a,Qe(r,a)))},io=(e,t)=>Ee().setFromUnitVectors(e.clone().normalize(),t.clone().normalize()),bo=["index","middle","ring","pinky","thumb"],ko=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),Mo=1.108;function Tr(e,t,r,a,n){let o=Ae(t,e),i=De(o.length(),Math.abs(a-n)+.0012,a+n-44e-5);o.normalize();let s=(a*a-n*n+i*i)/(2*i),l=Tt(r,o);return l.lengthSq()<1e-6&&(l=Tt(Math.abs(o.x)>.9?zo:Ma,o)),{at:e.clone().addScaledVector(o,s).addScaledVector(l.normalize(),Math.sqrt(Math.max(0,a*a-s*s))),end:e.clone().addScaledVector(o,i)}}function Sa(e,t,r){let a={};for(let o of ko)a[o]=0;if(!ko.includes(e)||e==="idle")return a;let n=e==="strike"?ao(t,.004,.241,.709,.995):e==="stagger"?ao(t,0,.226,.501,1):ao(t,0,.316,.689,1);return a[e]=n*r,a}function Pa(e,t,r,a,n,o,i,s=1){let l=e.sign,u=(s-1)/1.24,f=Mo*s,h=.557/s+.048*u,v=.276+.045*u,d=v-f*h,c,w,L;if(t<h)c=v-t*f,w=-.176*(1-ke(t*s,.001,.112))+.47*ke(t*s,.396,.557),L=0;else{let b=(t-h)/(1-h);c=ae(d,v,ke(b))-f*(1-h)*(b-3*b*b+2*b*b*b),w=ae(.47,-.176,ke(b,.117,.789))+.12*Math.sin(Math.PI*ke(b,.012,.401)),L=(.068+.191*u)*Math.sin(Pt*b)**(1.55-.25*u)}let S=it(w*r,.102*l+n*.069+i*l*.046,0),B=0,V=Math.sin(w*r),P=Math.cos(w*r);for(let b=0;b<e.sole.length;b+=2)B=Math.max(B,e.sole[b+1]*V-e.sole[b]*P);let A=w<0?-.058:.179,T=j(0,-e.height,A),g=A-T.applyQuaternion(S).z,k=l<0?o*.139:o*.018;return{at:j(l*(ae(.131,.092,r)+.054*i),B+L*r,ae(-l*.035,c,r)+g-.017*r-k+l*i*.089),rot:S,lift:L*r,ground:B,u:t,dist:c}}function Ta(e){if(!e?.isObject3D||!["ji","nan"].includes(e.userData?.actor)||![1,2,3,4].includes(e.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let t={},r=[];if(e.traverse(i=>{i.isBone&&i.userData.bodyJoint&&(t[i.userData.bodyJoint]={node:i,rest:j(),pos:j(),rot:Ee(),offset:i.position.clone(),tip:j().fromArray(i.userData.tip)}),i.isSkinnedMesh&&r.push(i)}),Object.keys(t).length!==[0,52,64,66,66][e.userData.bodySpec]||r.length!==5)throw Error("缺少人物衣片或肢体骨。");let a=i=>{if(i.done)return;let s=t[i.node.parent?.userData.bodyJoint];s&&(a(s),i.parent=s),i.rest.copy(i.offset),s&&i.rest.add(s.rest),i.pos.copy(i.rest),i.done=!0};Object.values(t).forEach(a);let n={},o=r.find(i=>i.userData.fabric==="Rubber").geometry.attributes.position;for(let i of["l","r"]){let s=i==="l"?1:-1,l=t["thigh_"+i],u=t["calf_"+i],f=t["foot_"+i],h=t["upperarm_"+i],v=t["lowerarm_"+i],d=t["hand_"+i],c=t["middle_01_"+i].rest,w=Xe(d.rest,c),L=Xe(t["pinky_01_"+i].rest,t["index_01_"+i].rest),S=qe(Qe(w,L)).multiplyScalar(s),B=Qe(w,S).normalize(),V=Xe(h.rest,v.rest),P=Xe(v.rest,d.rest),A=e.userData.bends||1,T=[];for(let _=1;_<A;_++){let b=_/A,R=xe(za(V,P,b),Ae(P,V));T.push({node:t["arc"+_+"_"+i],t:b,inverse:R.invert()})}let g=bo.slice(0,4).map(_=>[1,2,3].map(b=>{let R=t[_+"_0"+b+"_"+i],Q=Xe(R.rest,R.tip);return xe(Q,Qe(Q,S)).invert()})),k=[];for(let _=0;_<o.count;_++){let b=o.getX(_),R=o.getY(_),Q=o.getZ(_);b*s>0&&R<.021&&k.push(R-f.rest.y,Q-f.rest.z)}n[i]={sign:s,arc:T,digitFrames:g,band:e.userData.elbowLength||0,wrist:t["wrist_"+i],sole:k,height:f.rest.y,L1:u.offset.length(),L2:f.offset.length(),leg:l,shin:u,ankle:f,toe:t["ball_"+i],clav:t["clavicle_"+i],upper:h,lower:v,hand:d,upperDir:V,sleeve:t["sleeve_"+i],twist:t["twist_"+i],A:v.offset.length(),B:v.rest.distanceTo(d.rest),basisA:xe(V,P).invert(),basisB:xe(P,V).invert(),basisPalm:xe(w,L).invert(),across:L,palmDir:w,palmN:S,bendAxis:B}}if(e.userData.grip){let i=e.userData.grip;Object.assign(n.r,{phoneQ:Ee().fromArray(i.q),phoneP:j().fromArray(i.center),grip:i.joints.map(s=>Ee().fromArray(s))})}for(let i of r)i.boundingSphere=new Dt(j(0,.87,.005),1.09),i.castShadow=!0,i.receiveShadow=!0;return{b:t,feet:n,meshes:r}}function Pe(e,t,r){let a=e.parent;a?(e.pos.copy(e.offset).applyQuaternion(a.rot).add(a.pos),e.node.quaternion.copy(a.rot).invert().multiply(t)):(e.pos.copy(r||e.rest),e.node.position.copy(e.pos),e.node.quaternion.copy(t)),e.rot.copy(t)}function st(e,t){let r=e.parent;e.pos.copy(e.offset).applyQuaternion(r.rot).add(r.pos),e.rot.copy(r.rot).multiply(t),e.node.quaternion.copy(t)}function _e(e,t,r){let a=new Ct;return a.name="ji_anchor_"+r,a.position.copy(t),e.add(a),a}function Aa(e,t){let r=e.leg.offset.clone().applyQuaternion(e.leg.parent.rot).add(e.leg.parent.pos),a=j(.13*e.sign,.006,1).applyQuaternion(t.rot),{at:n,end:o}=Tr(r,t.at,a,e.L1,e.L2);Pe(e.leg,io(e.shin.offset,Ae(n,r))),Pe(e.shin,io(e.ankle.offset,Ae(o,n))),Pe(e.ankle,t.rot),st(e.toe,Ee())}function La(e,t,r,a){let n=r.angleTo(a),o=e.band/Math.max(1e-6,Math.tan(.5*n)),i=qe(Tt(a,r));for(let{node:s,t:l,inverse:u}of e.arc){let f=l*n,h=t.clone().addScaledVector(r,-e.band+o*Math.sin(f)).addScaledVector(i,o*(1-Math.cos(f))),v=r.clone().multiplyScalar(Math.cos(f)).addScaledVector(i,Math.sin(f)),d=xe(v,Ae(a,r)).multiply(u);s.offset.copy(h).sub(e.upper.pos).applyQuaternion(e.upper.rot.clone().invert()),s.node.position.copy(s.offset),Pe(s,d)}}var ro={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Mr=Pt/180;function Ra(e,t,r,a,n,o){let i=e.digitFrames[a][t-1],s=e.palmDir.clone().applyQuaternion(nt(e.palmN,r*o*Mr)),l=Qe(s,e.palmN).normalize();return s.applyQuaternion(nt(l,n*Mr)),xe(s,l).multiply(i)}function zr(e,t,r,a){let{phase:n,g:o,walk:i,wave:s,clock:l,twist:u,strike:f,knock:h,follow:v}=a,d=r==="l",c=t.sign,w=d?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,L=o.guard+.56*o.stagger,S=Ke(w+.56*L),V=(a.nan?1:0)*(d?-.023:.027)+(.081*S+.028*o.stagger)+i*.021*Math.sin(s-Pt*.4)*c,P=d?-.045*o.guard:.059*o.listen-.22*o.point-.245*f-.085*o.phone-.133*o.knock;st(t.clav,it(.012,c*P,c*V));let A=t.upper.offset.clone().applyQuaternion(t.clav.rot).add(t.clav.pos),T=Math.sin(l*1.61+c*.49)*.006,g=-c*i*Math.cos(s-.097-.174*a.run),k=j(c*(.093+.018*i+.0039*Math.sin(.98*l)+.003*c),-.452+T*.26+.059*g*g+.004*c,.069+T+g*.174+.019*c-.009*c*Math.cos(l*.937)).add(A);a.run>0&&(k.y+=a.run*(.224+.081*g),k.z+=a.run*(.093+.094*g),k.x-=c*a.run*(.018+.032*g)),a.nan&&(k.z+=d?.027:-.021,k.y+=d?.017:-.001,k.x+=c*(d?.011:.006)),k.x=c*Math.max(c*k.x,.267+.029*i+.019*L);let _=xe(j(.041*c,-1,.058+g*.23+.046*c),j(.16*c,.046,1)).multiply(t.basisPalm),b=j(.457*c,-.24,-.911),R=(m,O,E,F,oe,$,Z)=>{m<=0||(k.lerp(A.clone().add(j(O*c,E,F)),m),_.slerp(xe(j(...oe),j(...$)).multiply(t.basisPalm),m),b.lerp(j(...Z),m))};if(d?(R(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),R(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),R(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),R(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(R(o.point,-.066,-.327+.013*Math.sin(Sr*n),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),R(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),R(o.phone,.026,-.176+.019*Math.sin(n*Pt),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),R(o.knock,-.041,-.335-.062*h,.237+.023*h,[.194,-.151-.244*h,.935],[.096,.931,.223],[-.779,-.93,-.662]),R(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),R(o.strike,-.136+.078*f,-.113+.103*f-.114*v,.219+.226*f,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),R(o.stagger,.123,-.097-.126*n,.217,[-.32*c,.75,.611],[-.75*c,-.03,.417],[c,-.916,-.64]),d||(k.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),k.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!d&&o.knock>0){let m=a.contact,O=j(m.x-.00236,m.y+.11698+.087*(1-h),m.z-.13186-.021*(1-h)),E=4*o.knock*(1-o.knock);k.lerp(O,o.knock),k.x-=.041*E,k.y+=.055*E,k.z+=.038*E,b.lerp(j(-.94,-.66,-.49),o.knock)}if(a.sit>0){let m=a.bite,O=ke(m,.04,.98),E=j(ae(-.154,-.145,O),ae(.887,1.097,O),ae(.239,.204,O)),F=j(.159,.856,.304);k.lerp(d?F:E,a.sit),b.lerp(j(.94*c,-.88,-.315),a.sit);let oe=d?j(-.5,-.34,.862):j(.87,.23,.37);if(_.slerp(xe(oe,j(.02,.91,.12)).multiply(t.basisPalm),a.sit),a.cabin>0){let $=a.steer*.17;k.lerp(j(c*.154,.854-$*c,.398+$*c*.22),a.cabin),b.lerp(j(.76*c,-1,-.27),a.cabin)}}let Q=Ae(k,A),D=Q.length(),I=t.A+t.B-.011;D>I-.018&&k.copy(A).addScaledVector(Q,(I-.018+.018*Math.tanh((D-I+.018)/.018))/D);let{at:M,end:ee}=Tr(A,k,b,t.A,t.B),C=Xe(A,M),Y=Xe(M,ee),p=xe(C,Y).multiply(t.basisA),x=xe(Y,C).multiply(t.basisB),G=qe(t.palmDir.clone().applyQuaternion(_)),W=qe(Tt(t.across.clone().applyQuaternion(x),Y)),K=io(Y,G),y=-c*(.478+.136*i-.037*Math.sin(l*1.42));d?(y=ae(y,1.304,o.guard),y=ae(y,-.533,o.strike),y=ae(y,1.184,o.stagger),y=ae(y,.987,o.support)):(y=ae(y,.683,o.point),y=ae(y,-.62,o.listen),y=ae(y,.41-.12*h,o.knock),y=ae(y,.86,o.guard),y=ae(y,-.506-.795*f,o.strike),y=ae(y,-1.223,o.stagger),y=ae(y,.215,o.phone));let N=.523+.336*(d?0:o.strike)+.133*o.support+(d?0:.19*o.listen),te=K.angleTo(Ee());te>N&&K.slerp(Ee(),1-N/te);let le=xe(Y,W).multiply(t.basisPalm);if(_=K.multiply(nt(Y,y)).multiply(le),!d&&o.knock>0){let m=xe(j(.007,-.351+.12*(1-h),.936),j(.997,.019,-.023)).multiply(t.basisPalm);_.slerp(m,o.knock),y=ae(y,-1.037,o.knock)}if(!d&&t.phoneQ&&o.phone>0){let m=qe(j(.289,.678+.093*Math.cos(n*Pt),-.793)),O=qe(Qe(Pr,m)),E=qe(Qe(m,O)),F=xe(O,E).multiply(nt(zo,.196)).multiply(t.phoneQ.clone().invert());_.slerp(F,o.phone),y=ae(y,.31,o.phone)}if(Pe(t.upper,p),Pe(t.lower,x),Pe(t.twist,nt(Y,y*.839).multiply(x)),Pe(t.hand,_),t.sleeve){let O=io(t.upperDir.clone().applyQuaternion(t.clav.rot),C).multiply(t.clav.rot).slerp(p,.147);Pe(t.sleeve,O)}La(t,M,C,Y),t.wrist&&Pe(t.wrist,t.twist.rot.clone().slerp(_,.5));let J=d?o.support:o.phone,me=d?.132*o.guard:.029*o.knock+.59*o.point,z=.72*o.guard+.59*o.strike+.83*o.stagger+(d?.38*o.support:.62*o.listen);for(let m=0;m<5;m++){let O=bo[m],E=d?"guard":"cover";for(let F=1;F<=3;F++){let oe=e[O+"_0"+F+"_"+r];if(m===4){let $=Xe(oe.rest,oe.tip),Z=t.palmDir.clone().multiplyScalar(.88).addScaledVector(t.palmN,.26).addScaledVector(t.across,-.17),H=qe(Qe($,Z)),ce=(.217+.084*me+.086*J-.113*z)*[0,.36,.69,.87][F],ie=nt(H,ce);F===1&&ie.premultiply(nt(t.palmDir,c*(-.121+.056*J+.046*z-.316*me+.069*o.knock))),st(oe,ie)}else{let $=ro.idle[m][F]+1.46*Math.sin(l*1.521+m*.69+c*.41)*(.42+.21*F)+1.17*i,Z=ro.idle[m][0]+.36*Math.sin(l*.831+m*.913+c),H=(ie,pe)=>{if(!pe)return;let ge=ke(pe,.021*(F-1)+.014*m,.847+.032*F+.018*m);$=ae($,ro[ie][m][F],ge),Z=ae(Z,ro[ie][m][0],ke(pe))};d?H("support",o.support):(H("point",o.point),H("listen",o.listen),H("knock",o.knock),H("phone",o.phone),H("phone",.75*a.sit)),H(E,o.guard),H(d?"cover":"strike",o.strike),H("stagger",o.stagger);let ce=Ra(t,F,c,m,$,Z);Pe(oe,t.hand.rot.clone().multiply(ce))}}}let q=a.phoneHeld?1:ke(o.phone,.037,.917);if(t.grip&&q>0)for(let m=0;m<5;m++)for(let O=1;O<=3;O++){let E=e[bo[m]+"_0"+O+"_"+r];st(E,E.node.quaternion.clone().slerp(t.grip[3*m+O-1],q))}}function Ar(e,t=null){let{b:r,feet:a,meshes:n}=Ta(e),o=r.spine_03,i=r.pelvis,s=j().fromArray(e.userData.headOrigin),l=_e(o.node,Ae(s,o.rest),"neck");t?.root&&l.add(t.root);let u={eyes:_e(l,j(),"eyes"),neck:l,chest:_e(o.node,Ae(j(0,1.271,.081),o.rest),"chest"),pelvis:_e(i.node,j(),"pelvis")};for(let T of["l","r"]){let g=a[T],k=T.toUpperCase();u["hand"+k]=_e(g.hand.node,g.palmDir.clone().multiplyScalar(.065),"hand"+k),u["wrist"+k]=_e(g.hand.node,j(),"wrist"+k),u["sole"+k]=_e(g.ankle.node,j(0,-g.height,0),"sole"+k),u["knock"+k]=_e(r["middle_03_"+T].node,Ae(r["middle_03_"+T].tip,r["middle_03_"+T].rest).add(j(.00228*g.sign,.00218,63e-5)),"knock"+k),u["index"+k]=_e(r["index_03_"+T].node,Ae(r["index_03_"+T].tip,r["index_03_"+T].rest),"index"+k)}a.r.phoneP&&(u.phoneR=_e(a.r.hand.node,a.r.phoneP,"phoneR"),u.phoneR.quaternion.copy(a.r.phoneQ));let f=wr(n,t),h=j(0,-.076,-.09),v=0,d=0,c=0,w=0,L=null,S=!1;function B(T=0,g={}){if(S)return;let k=De(we(T),0,.1);v=Number.isFinite(g.clipTime)?g.clipTime:v+k;let _=De(we(g.speed),-4.8,4.8),b=De(we(g.turn),-2.62,2.62),R=g.snap===!0||!L?1:1-Math.exp(-k*16.2);c=ae(c,ke(Math.abs(_),.037,.97),R),w=ae(w,De(b*.465,-1,1),R),d=we(g.travel,d+_*k);let Q=kr(d/Mo),D=Q*Sr,I=Ke(we(g.phase,.48)),M=Sa(g.gesture||"idle",I,Ke(we(g.weight,1))),ee=M.guard+.673*M.strike+.36*M.stagger,C=ao(I,.176,.48,.506,.916)*M.strike,Y=br(I,.525,.087)*M.knock,p=br(I,.722,.156)*M.strike,x=g.calm===!0?.19:1,G=(Math.sin(v*1.582)+.242*Math.sin(v*3.012+.315))*x,W=.041*M.guard+.116*M.point+.213*M.knock+.172*M.support+.119*C-.098*M.stagger+.061*M.phone,K=e.userData.actor==="nan",y=Ke(we(g.cabin)),N=Ke(we(g.duck)),te=ke(Math.abs(_),1.56,4.42),le=K*(1-c)*(1-Math.min(1,ko.reduce((fe,Me)=>fe+M[Me],0))),J=le*.014+.0078*Math.sin(v*.758)*x-(.021-.007*te)*c*Math.sin(D+.391)-w*.015*te,me=le*-.091+c*(.104+.039*te)*Math.cos(D-.075)-.185*M.point-.098*M.knock-.057*M.phone+.136*M.guard-.073*M.strike+.271*C-.14*M.stagger,z=it(.018*c,.072*c*Math.cos(D)+.33*me+.066*w,.032*c*Math.sin(D)-J*.43),q=Ke(we(g.seated,0)),m=Ke(we(g.bite,0)),O=De(we(g.strideScale,1),1,2.24),E=(O-1)/1.24*c,F=i.rest.clone();F.x+=J+.026*M.guard-.036*C-.019*M.knock,F.y+=E*(.014-.034*Math.cos(2*D-1.44)),F.y-=.012+.019*c+.0076*c*Math.cos(D*2)-.0019*G+.069*ee+.065*M.knock+.042*M.support+.05*M.stagger,F.z+=.021*Math.cos(v*.853)*x*(1-c)-.048*M.guard-.111*M.stagger+.056*C-.026*M.knock;for(let fe of["l","r"]){let Me=a[fe],Rt=Pa(Me,kr(Q+(fe==="r"?.5:0)),c,Me.sign,w,M.stagger,ee,O);q>0&&Rt.at.lerp(j(Me.sign*.139,Me.height+.145*y,.367+.115*y),q),Me.goal=Rt;let fo=Me.leg.offset.clone().applyQuaternion(z),Lo=F.x+fo.x-Rt.at.x,Ro=F.z+fo.z-Rt.at.z,Gr=Math.sqrt(Math.max(0,(Me.L1+Me.L2-.0017)**2-Lo*Lo-Ro*Ro));F.y=Math.min(F.y,Rt.at.y+Gr-fo.y)}q>0&&(F.y=ae(F.y,.546+.002*G-.086*y-.048*N,q),F.z=ae(F.z,-.011+.011*m,q)),Pe(i,z,F);for(let fe of["l","r"])Aa(a[fe],a[fe].goal);let oe=De(we(g.lookYaw),-1.27,1.27),$=De(we(g.lookPitch),-.497,.682),Z=le*.033+oe*.298+w*.116+.039*Math.sin(v*.72)*x,H=W+.154*E+.28*N+q*(.185-.065*m-.095*y)+.034*c-.011*G+.34*$,ce=-1.78*me,ie=le*-.034-.021*M.point+.069*M.listen+.037*M.knock+.051*M.phone+.11*M.stagger-.048*M.strike;st(r.spine_01,it(.31*H,.28*ce,-.34*J)),st(r.spine_02,it(.33*H,.32*ce+.31*Z,.41*ie-.38*J)),st(o,it(.36*H,.4*ce+.69*Z,.59*ie-.61*J));let pe=it(.65*$-.46*W+.016*Math.sin(1.41*v)*x+.086*M.phone+.058*M.knock,oe*.703+.072*w-.31*me+.032*Math.sin(.987*v+1.6)*x,-.54*ie+.019*Math.sin(.874*v+.916)*x);u.eyes.position.copy(h).negate().applyQuaternion(pe).add(h),u.eyes.quaternion.copy(pe),t?.poseNeck?.(pe);let ge=Array.isArray(g.contact)&&g.contact.length===3&&g.contact.every(Number.isFinite)?j(...g.contact):j(-.183,.745,.409),se={phase:I,g:M,sit:q,bite:m,run:E,contact:ge,cabin:y,steer:De(we(g.steer),-1,1),phoneHeld:g.phoneHeld===!0,nan:e.userData.actor==="nan",walk:c,wave:D,clock:v,twist:me,strike:C,knock:Y,follow:p};return zr(r,a.l,"l",se),zr(r,a.r,"r",se),e.updateWorldMatrix(!0,!1),e.updateMatrixWorld(!0),f?.draw(u),L={clock:v,sit:q,bite:m,walk:c,phase:I,action:g.gesture||"idle",stance:ee,travel:d,impact:Math.max(C,Y),stride:Mo*O,contactL:a.l.goal.lift<3e-4,contactR:a.r.goal.lift<3e-4},L}function V(T={}){t?.setLight?.(T)}function P(){if(!S){S=!0,t?.root?.parent===l&&t.root.removeFromParent();for(let T of Object.values(u))T.removeFromParent();f?.dispose();for(let T of n)T.geometry.dispose(),T.material.dispose(),T.skeleton.dispose();e.removeFromParent()}}let A={root:e,anchors:u,head:t,update:B,setLight:V,dispose:P,get state(){return L}};return B(),A}var Lr=`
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
}`;var no=`
 uniform highp sampler3D uPGrade;
 uniform vec3 uPKey,uPColor,uPAmbient,uPRim;
 uniform float uPExposure;
 vec3 gradeBody(vec3 c){
   vec3 uv=sqrt(sqrt(clamp(c*uPExposure*.0625,0.,1.)));
   vec3 a=texture(uPGrade,(uv*31.+.5)*(1./32.)).rgb;
   vec3 lin=mix(a*(1./12.92),pow(max(vec3(.0),(a+.055)*(1./1.055)),vec3(2.4)),step(vec3(.04045),a));
   return lin;
 }
`,_a={key:[.43,.75,.5],color:[1.3,.91,.66],ambient:[.42,.5,.57],rim:[.41,.64,.75],exposure:1};function Rr(e,t){let r={uPGrade:{value:t},uPKey:{value:new e.Vector3},uPColor:{value:new e.Vector3},uPAmbient:{value:new e.Vector3},uPRim:{value:new e.Vector3},uPExposure:{value:1}};function a(n={}){let o=(i,s)=>{let l=n[i]??_a[i];l?.isVector3?s.value.copy(l):l?.isColor?s.value.set(l.r,l.g,l.b):s.value.fromArray(l)};o("key",r.uPKey),r.uPKey.value.normalize(),o("color",r.uPColor),o("ambient",r.uPAmbient),o("rim",r.uPRim),r.uPExposure.value=n.exposure??1}return a(),{uniforms:r,setLight:a}}var _r=no+`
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
}`;var Ye=(e,t,r)=>Math.min(r,Math.max(t,e)),lt=(e,t=0)=>Number.isFinite(e)?e:t,Ea="ebd9d2f2ed5f2470511b6793ab238938a95778d6ee173a6bd26882d3852bfd63",ne=e=>({value:e});function Er(e,t,{width:r,height:a,depth:n,channels:o}){let i=n?new e.Data3DTexture(t,r,a,n):new e.DataTexture(t,r,a);return i.format=o===1?e.RedFormat:o===2?e.RGFormat:e.RGBAFormat,i.type=e.UnsignedByteType,i.colorSpace=e.NoColorSpace,i.magFilter=e.LinearFilter,i.minFilter=e.LinearFilter,i.generateMipmaps=!1,i.unpackAlignment=1,!n&&o!==2&&(i.wrapS=e.RepeatWrapping),o===2&&(i.generateMipmaps=!0,i.minFilter=e.LinearMipmapLinearFilter),i.needsUpdate=!0,i}function Fa(e){let r=new Uint8Array(442368),a=18370537;for(let o=0;o<r.length;o++)a^=a<<13,a^=a>>>17,a^=a<<5,r[o]=a&255;let n=Er(e,r,{width:48,height:48,depth:48,channels:4});return n.wrapS=n.wrapT=n.wrapR=e.RepeatWrapping,n.generateMipmaps=!0,n.minFilter=e.LinearMipmapLinearFilter,n.needsUpdate=!0,n}async function Fr({THREE:e,loadGLB:t,quality:r=1,base:a="nan/",shirt:n=!1,gltf:o=null}={}){if(![0,1,2].includes(r)||!e||!o&&!t)throw Error("缺少人物三维加载器或档位。");let i=o||await t(a+"nan"+r+".glb"),s=i.scene,l=s.userData,u=new e.Group;u.name="南沙 · M2-01",u.add(s);let f=new Set,h=new Set,v=new Set,d=new Set,c={},w=!1;function L(){if(!w){w=!0,u.removeFromParent();for(let S of[...d,...f,...h,...v])S.dispose();u.clear()}}try{let D=function(p={}){A=p,T||P(p)},I=function(p){p?.isQuaternion?b.uTurn.value.copy(p).normalize():p&&(Array.isArray(p)||ArrayBuffer.isView(p))?b.uTurn.value.fromArray(p).normalize():b.uTurn.value.identity();let x=b.uTurn.value;Number.isFinite(x.lengthSq())||x.identity(),x.w<0&&x.set(-x.x,-x.y,-x.z,-x.w)},M=function(p){k=!!p,c.shirt.visible=k,b.uBent.value=+k},ee=function(p=0,x={}){let G=Ye(lt(x.jaw,g?.eat??0),0,1),W=g&&!("jaw"in x)?0:Ye(1-G/.138,0,1);b.uAct.value.set(Ye(lt(x.blink),0,1),Ye(lt(x.brow),-1,1),W,G),b.uTalk.value.set(Ye(lt(x.round),0,1),Ye(lt(x.smile),-1,1),0,0),b.uGaze.value.set(Ye(lt(x.gazeX),-1,1)*.239,Ye(lt(x.gazeY),-1,1)*.136),"turn"in x&&I(x.turn)},Y=function(p,x=null,{keepCamera:G=!1}={}){x&&l.views[x]&&!C.has(p)&&C.set(p,{position:p.position.clone(),q:p.quaternion.clone(),scale:p.scale.clone(),aspect:p.aspect,zoom:p.zoom,fov:p.fov,near:p.near,far:p.far,filmOffset:p.filmOffset,view:p.view?{...p.view}:null,projection:p.projectionMatrix.clone(),inverse:p.projectionMatrixInverse.clone()});let W=x?l.views[x]:null;if(x&&!W)throw Error("没有该人物机位 "+x);T=x,g=W,b.uDirected.value=W?.gaze?1:0;let K=W?.rig==="窗";b.uRig.value=W?K?2:1:0,b.uClay.value=+!!W?.clay,b.uBare.value=+!!W?.noFrames;for(let y of["metal","frame","lens"])c[y].visible=!W?.noFrames;for(let y of["hair","volume","brow"])c[y].visible=!W?.clay;if(W){let y=new e.Matrix4().set(...W.world.flat());u.updateWorldMatrix(!0,!1),y.premultiply(u.matrixWorld),p.parent&&(p.parent.updateWorldMatrix(!0,!1),y.premultiply(p.parent.matrixWorld.clone().invert())),y.decompose(p.position,p.quaternion,p.scale),p.scale.setScalar(1),p.view=null,p.filmOffset=0,p.aspect=.75,p.zoom=1,p.fov=W.fov,p.near=.01,p.far=15,p.updateProjectionMatrix(),p.updateMatrixWorld(!0),P({key:K?[-.181,.568,.466]:[-.325,.345,.501],color:K?[1.46,1.28,1.19]:[1.5,1.39,1.26],ambient:K?[.32,.35,.37]:[.46,.48,.57],rim:[.65,.74,.89],exposure:Math.pow(2,W.exposure)}),I(null),ee()}else{let y=C.get(p);if(y&&!G){p.position.copy(y.position),p.quaternion.copy(y.q),p.scale.copy(y.scale);for(let N of["aspect","zoom","fov","near","far","filmOffset","view"])p[N]=y[N];p.projectionMatrix.copy(y.projection),p.projectionMatrixInverse.copy(y.inverse),p.updateMatrixWorld(!0)}C.delete(p),P(A),ee()}return W?{...W,aspect:.75,background:K?12830927:2371380}:null};if(s.traverse(p=>{p.isMesh&&(d.add(p.material),f.add(p.geometry),c[p.userData.kind]=p)}),l.project!==Ea||l.quality!==r||!l.textures?.skip||!l.textures?.density||!c.skin)throw Error("胸像或机位批次不一致。");let S={};for(let[p,x]of Object.entries(l.textures)){let G=await i.parser.getDependency("bufferView",x.bufferView);if(G.byteLength!==x.bytes)throw Error("材质数据解码错误 "+p);let W=Er(e,new Uint8Array(G),x);S[p]=W,v.add(W)}let B=Fa(e);v.add(B);let{uniforms:V,setLight:P}=Rr(e,S.grade),A={},T=null,g=null,k=n,_=l.textures.density,b={uRig:ne(0),uClay:ne(0),uBare:ne(0),uBent:ne(+k),uPixelGain:ne(32e-5),uTurn:ne(new e.Quaternion),uAct:ne(new e.Vector4(0,0,1,0)),uTalk:ne(new e.Vector4),uHinge:ne(new e.Vector3(0,-.076,-.09)),uGaze:ne(new e.Vector2),uDirected:ne(0),uEyeA:ne(new e.Matrix3().set(...l.eyeTurns[0].flat())),uEyeB:ne(new e.Matrix3().set(...l.eyeTurns[1].flat())),uCropped:ne(S.fibre),uBaseNoise:ne(B),uEyePigment:ne(S.eye),uDensity:ne(S.density),uSkip:ne(S.skip),uVScale:ne(l.textures.skip.extent),uLow:ne(new e.Vector3().fromArray(_.lo)),uHigh:ne(new e.Vector3().fromArray(_.hi))},R={volume:1,hair:2,brow:3,tear:4,lens:5,frame:6},Q=new e.Vector4;for(let[p,x]of Object.entries(c)){let G={[p.toUpperCase()]:1,HAIR_STEPS:[28,45,64][r]},W=Object.hasOwn(R,p),K=new e.ShaderMaterial({name:"南沙 · "+p,defines:G,vertexShader:Lr,fragmentShader:_r,uniforms:{...V,...b,uCentre:ne(x.position.clone()),uHalf:ne(x.scale.x)},transparent:W,toneMapped:!1,depthTest:!0,depthWrite:!W,side:["brow","hair","teeth"].includes(p)?e.DoubleSide:e.FrontSide,forceSinglePass:!0});x.material=K,h.add(K),x.renderOrder=W?11+R[p]:0,x.geometry.computeBoundingSphere(),x.geometry.boundingSphere.radius+=.125/x.scale.x,(p==="hair"||p==="brow")&&(x.onBeforeRender=(y,N,te)=>{y.getCurrentViewport(Q),b.uPixelGain.value=2/Math.max(1,Q.w*te.projectionMatrix.elements[5])})}for(let p of d)p.dispose();d.clear();let C=new WeakMap;return M(n),ee(),{root:u,update:ee,setLight:D,poseNeck:I,setView:Y,setShirt:M,dispose:L,meta:l,uniforms:V,tonemapGLSL:no,get mode(){return T},get turn(){return b.uTurn.value},get source(){return s},get controls(){return{viewGaze:b.uDirected.value,act:b.uAct.value.toArray(),talk:b.uTalk.value.toArray(),gaze:b.uGaze.value.toArray(),turn:b.uTurn.value.toArray()}}}}catch(S){throw L(),S}}function Wa(){let t=new Uint8Array(262144),r=8799189,a=()=>(r=Math.imul(r,1664525)+1013904223>>>0,r/4294967296),n=Float32Array.from({length:32*256},()=>2*a()-1),o=(l,u)=>{let f=(l+256&255)*32,h=u>>3&31,v=h+1&31,d=(u&7)/8,c=d*d*(3-2*d);return(1-c)*n[f+h]+c*n[f+v]},i=l=>Math.sin(l*2*Math.PI);for(let l=0;l<256;l++)for(let u=0;u<256;u++){let f=l/256,h=u/256,v=(l*256+u)*4,d=i(64*f+i(56*h)*.151),c=i(56*h+.126*d),w=.72*o(l,u)+.165*o(l-1,u+5)+.115*o(l+1,u+2),L=.38*i(5*h+f)+.31*i(16*f+.27*d)+.31*i(3*f+h);t[v]=126+67*d+48*c+23*(a()-.5),t[v+1]=127+64*i(59*(f+h)+.059*d)+34*L+44*(a()-.5),t[v+2]=127+114*w+18*(a()-.5),t[v+3]=255*a()}let s=new yt(t,256,256,gt,Ot);return s.magFilter=vt,s.minFilter=mt,s.generateMipmaps=!0,s.wrapS=s.wrapT=ht,s.needsUpdate=!0,s}var Ba=`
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
 }`,Oa=`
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
 }`;function Wr(e,t){if(!t?.tonemapGLSL||!t?.uniforms?.uPGrade)return null;let r=Wa(),a={uHead:{value:new U},uHandL:{value:new U},uHandR:{value:new U},uCotton:{value:r}};for(let n of e){let o=n.userData.fabric.toUpperCase(),i=n.material,s=new de({name:"衣身 · "+n.userData.fabric,uniforms:{...t.uniforms,...a},vertexColors:!0,vertexShader:Ba,fragmentShader:t.tonemapGLSL+Oa,defines:{[o]:1},side:i.side,toneMapped:!1});n.material=s,i.dispose()}return{draw(n){let o=n.eyes.getWorldQuaternion(Va);a.uHead.value.set(0,-.058,-.069).applyQuaternion(o).add(n.eyes.getWorldPosition(Da)),n.handL.getWorldPosition(a.uHandL.value),n.handR.getWorldPosition(a.uHandR.value)},dispose(){r.dispose()}}}var Va=new Ce,Da=new U;var At=Math.PI,qr=2*At,jr=new U(0,1,0),To=new U(0,0,1),qa=new U(1,0,0),X=(e=0,t=0,r=0)=>new U(e,t,r),We=()=>new Ce,Re=(e,t)=>e.clone().sub(t),je=e=>e.normalize(),ue=(e,t,r)=>e+(t-e)*r,ja=(e,t,r)=>e.clone().lerp(t,r),co=e=>Math.max(0,Math.min(1,e)),ct=(e,t,r)=>Math.min(r,Math.max(t,e)),Le=(e,t=0,r=1)=>{let a=co((e-t)/(r-t));return a*a*(3-2*a)},lo=(e,t,r,a,n)=>Le(e,t,r)*(1-Le(e,a,n)),Br=(e,t,r)=>Math.exp(-((e-t)*(e-t)/(r*r))),pt=(e,t,r)=>We().setFromEuler(new jt(e,t,r,"YXZ")),ut=(e,t)=>We().setFromAxisAngle(e,t),$e=(e,t)=>X().crossVectors(e,t),Je=(e,t)=>je(Re(t,e)),Lt=(e,t)=>e.clone().addScaledVector(t,-e.dot(t)),Or=e=>e-Math.floor(e),Ze=(e,t=0)=>Number.isFinite(e)?e:t,be=(e,t)=>{let r=e.clone().normalize(),a=Lt(t,r);return a.lengthSq()<1e-7&&a.copy(Lt(Math.abs(r.z)<.9?To:jr,r)),a.normalize(),We().setFromRotationMatrix(new qt().makeBasis(r,a,$e(r,a)))},po=(e,t)=>We().setFromUnitVectors(e.clone().normalize(),t.clone().normalize()),So=["index","middle","ring","pinky","thumb"],Po=Object.freeze(["idle","point","listen","knock","guard","strike","stagger","phone","support"]),Bt=1.108;function Cr(e,t,r,a,n){let o=Re(t,e),i=ct(o.length(),Math.abs(a-n)+.0012,a+n-44e-5);o.normalize();let s=(a*a-n*n+i*i)/(2*i),l=Lt(r,o);return l.lengthSq()<1e-6&&(l=Lt(Math.abs(o.x)>.9?To:qa,o)),{at:e.clone().addScaledVector(o,s).addScaledVector(l.normalize(),Math.sqrt(Math.max(0,a*a-s*s))),end:e.clone().addScaledVector(o,i)}}function Ca(e,t,r){let a={};for(let o of Po)a[o]=0;if(!Po.includes(e)||e==="idle")return a;let n=e==="strike"?lo(t,.004,.241,.709,.995):e==="stagger"?lo(t,0,.226,.501,1):lo(t,0,.316,.689,1);return a[e]=n*r,a}function Na(e,t,r,a,n,o,i){let s=e.sign,l=.557,u=.276,f=u-Bt*l,h,v,d;if(t<l)h=u-t*Bt,v=-.176*(1-Le(t,.001,.112))+.47*Le(t,.396,l),d=0;else{let g=(t-l)/(1-l);h=ue(f,u,Le(g))-Bt*(1-l)*(g-3*g*g+2*g*g*g),v=ue(.47,-.176,Le(g,.117,.789))+.12*Math.sin(Math.PI*Le(g,.012,.401)),d=.076*Math.sin(At*g)**1.55}let c=pt(v*r,.102*s+n*.069+i*s*.046,0),w=0,L=Math.sin(v*r),S=Math.cos(v*r);for(let g=0;g<e.sole.length;g+=2)w=Math.max(w,e.sole[g+1]*L-e.sole[g]*S);let B=v<0?-.058:.179,V=X(0,-e.height,B),P=B-V.applyQuaternion(c).z,A=s<0?o*.139:o*.018;return{at:X(s*(ue(.131,.092,r)+.054*i),w+d*r,ue(-s*.035,h,r)+P-.017*r-A+s*i*.089),rot:c,lift:d*r,ground:w,u:t,dist:h}}function Ha(e){if(!e?.isObject3D||!["ji","nan"].includes(e.userData?.actor)||![1,2,3,4].includes(e.userData.bodySpec))throw Error("短段演员衣身与实时控制器版本不符。");let t={},r=[];if(e.traverse(i=>{i.isBone&&i.userData.bodyJoint&&(t[i.userData.bodyJoint]={node:i,rest:X(),pos:X(),rot:We(),offset:i.position.clone(),tip:X().fromArray(i.userData.tip)}),i.isSkinnedMesh&&r.push(i)}),Object.keys(t).length!==[0,52,64,66,66][e.userData.bodySpec]||r.length!==5)throw Error("缺少人物衣片或肢体骨。");let a=i=>{if(i.done)return;let s=t[i.node.parent?.userData.bodyJoint];s&&(a(s),i.parent=s),i.rest.copy(i.offset),s&&i.rest.add(s.rest),i.pos.copy(i.rest),i.done=!0};Object.values(t).forEach(a);let n={},o=r.find(i=>i.userData.fabric==="Rubber").geometry.attributes.position;for(let i of["l","r"]){let s=i==="l"?1:-1,l=t["thigh_"+i],u=t["calf_"+i],f=t["foot_"+i],h=t["upperarm_"+i],v=t["lowerarm_"+i],d=t["hand_"+i],c=t["middle_01_"+i].rest,w=Je(d.rest,c),L=Je(t["pinky_01_"+i].rest,t["index_01_"+i].rest),S=je($e(w,L)).multiplyScalar(s),B=$e(w,S).normalize(),V=Je(h.rest,v.rest),P=Je(v.rest,d.rest),A=e.userData.bends||1,T=[];for(let _=1;_<A;_++){let b=_/A,R=be(ja(V,P,b),Re(P,V));T.push({node:t["arc"+_+"_"+i],t:b,inverse:R.invert()})}let g=So.slice(0,4).map(_=>[1,2,3].map(b=>{let R=t[_+"_0"+b+"_"+i],Q=Je(R.rest,R.tip);return be(Q,$e(Q,S)).invert()})),k=[];for(let _=0;_<o.count;_++){let b=o.getX(_),R=o.getY(_),Q=o.getZ(_);b*s>0&&R<.021&&k.push(R-f.rest.y,Q-f.rest.z)}n[i]={sign:s,arc:T,digitFrames:g,band:e.userData.elbowLength||0,wrist:t["wrist_"+i],sole:k,height:f.rest.y,L1:u.offset.length(),L2:f.offset.length(),leg:l,shin:u,ankle:f,toe:t["ball_"+i],clav:t["clavicle_"+i],upper:h,lower:v,hand:d,upperDir:V,sleeve:t["sleeve_"+i],twist:t["twist_"+i],A:v.offset.length(),B:v.rest.distanceTo(d.rest),basisA:be(V,P).invert(),basisB:be(P,V).invert(),basisPalm:be(w,L).invert(),across:L,palmDir:w,palmN:S,bendAxis:B}}if(e.userData.grip){let i=e.userData.grip;Object.assign(n.r,{phoneQ:We().fromArray(i.q),phoneP:X().fromArray(i.center),grip:i.joints.map(s=>We().fromArray(s))})}for(let i of r)i.boundingSphere=new Dt(X(0,.87,.005),1.09),i.castShadow=!0,i.receiveShadow=!0;return{b:t,feet:n,meshes:r}}function Te(e,t,r){let a=e.parent;a?(e.pos.copy(e.offset).applyQuaternion(a.rot).add(a.pos),e.node.quaternion.copy(a.rot).invert().multiply(t)):(e.pos.copy(r||e.rest),e.node.position.copy(e.pos),e.node.quaternion.copy(t)),e.rot.copy(t)}function dt(e,t){let r=e.parent;e.pos.copy(e.offset).applyQuaternion(r.rot).add(r.pos),e.rot.copy(r.rot).multiply(t),e.node.quaternion.copy(t)}function Fe(e,t,r){let a=new Ct;return a.name="ji_anchor_"+r,a.position.copy(t),e.add(a),a}function Ga(e,t){let r=e.leg.offset.clone().applyQuaternion(e.leg.parent.rot).add(e.leg.parent.pos),a=X(.13*e.sign,.006,1).applyQuaternion(t.rot),{at:n,end:o}=Cr(r,t.at,a,e.L1,e.L2);Te(e.leg,po(e.shin.offset,Re(n,r))),Te(e.shin,po(e.ankle.offset,Re(o,n))),Te(e.ankle,t.rot),dt(e.toe,We())}function Ia(e,t,r,a){let n=r.angleTo(a),o=e.band/Math.max(1e-6,Math.tan(.5*n)),i=je(Lt(a,r));for(let{node:s,t:l,inverse:u}of e.arc){let f=l*n,h=t.clone().addScaledVector(r,-e.band+o*Math.sin(f)).addScaledVector(i,o*(1-Math.cos(f))),v=r.clone().multiplyScalar(Math.cos(f)).addScaledVector(i,Math.sin(f)),d=be(v,Re(a,r)).multiply(u);s.offset.copy(h).sub(e.upper.pos).applyQuaternion(e.upper.rot.clone().invert()),s.node.position.copy(s.offset),Te(s,d)}}var so={idle:[[1,21,43,58],[-2,24,49,63],[-4,29,56,69],[-8,33,66,78]],point:[[5,1,4,7],[-3,50,91,117],[-5,57,103,133],[-8,63,109,144]],listen:[[5,11,19,30],[0,13,26,41],[-4,18,33,49],[-10,26,45,61]],guard:[[4,18,32,40],[-1,23,42,55],[-4,30,51,69],[-7,37,63,81]],cover:[[2,21,39,52],[-2,29,51,66],[-4,36,66,88],[-7,45,78,97]],strike:[[6,10,13,20],[0,7,10,13],[-5,12,22,33],[-12,17,32,51]],stagger:[[7,14,27,38],[0,12,21,33],[-7,21,38,52],[-14,27,48,61]],support:[[7,4,5,6],[0,2,3,4],[-7,3,4,6],[-14,6,8,10]],knock:[[4,20,46,68],[0,25,54,74],[-4,30,62,83],[-8,34,71,92]],phone:[[2,24,46,64],[-1,31,54,69],[-4,37,63,82],[-8,43,75,94]]},Vr=At/180;function Ua(e,t,r,a,n,o){let i=e.digitFrames[a][t-1],s=e.palmDir.clone().applyQuaternion(ut(e.palmN,r*o*Vr)),l=$e(s,e.palmN).normalize();return s.applyQuaternion(ut(l,n*Vr)),be(s,l).multiply(i)}function Dr(e,t,r,a){let{phase:n,g:o,walk:i,wave:s,clock:l,twist:u,strike:f,knock:h,follow:v}=a,d=r==="l",c=t.sign,w=d?o.guard:o.point+o.phone+o.knock+o.listen+o.strike,L=o.guard+.56*o.stagger,S=co(w+.56*L),V=(a.nan?1:0)*(d?-.023:.027)+(.081*S+.028*o.stagger)+i*.021*Math.sin(s-At*.4)*c,P=d?-.045*o.guard:.059*o.listen-.22*o.point-.245*f-.085*o.phone-.133*o.knock;dt(t.clav,pt(.012,c*P,c*V));let A=t.upper.offset.clone().applyQuaternion(t.clav.rot).add(t.clav.pos),T=Math.sin(l*1.61+c*.49)*.006,g=-c*i*Math.cos(s-.012),k=X(c*(.093+.018*i+.0039*Math.sin(.98*l)+.003*c),-.452+T*.26+.059*g*g+.004*c,.069+T+g*.174+.019*c-.009*c*Math.cos(l*.937)).add(A);a.nan&&(k.z+=d?.027:-.021,k.y+=d?.017:-.001,k.x+=c*(d?.011:.006)),k.x=c*Math.max(c*k.x,.267+.029*i+.019*L);let _=be(X(.041*c,-1,.058+g*.23+.046*c),X(.16*c,.046,1)).multiply(t.basisPalm),b=X(.457*c,-.24,-.911),R=(m,O,E,F,oe,$,Z)=>{m<=0||(k.lerp(A.clone().add(X(O*c,E,F)),m),_.slerp(be(X(...oe),X(...$)).multiply(t.basisPalm),m),b.lerp(X(...Z),m))};if(d?(R(.51*o.point+.6*o.phone,.029,-.383,.216,[-.048,-.689,.716],[-.216,.711,.582],[.461,-.78,-.765]),R(o.support,.062,-.418,.248,[-.061,-.265,.973],[-.997,.061,.038],[.917,-.81,-.701]),R(o.guard,-.068,-.054,.331,[-.238,.968,.17],[-.915,-.25,.147],[.49,-.896,-.174]),R(o.strike,-.035,-.236,.251,[-.55,.231,.639],[-.25,.208,.976],[.726,-1,-.384])):(R(o.point,-.066,-.327+.013*Math.sin(qr*n),.322,[.185,-.664,.69],[.096,.84,.483],[-.883,-.656,-.403]),R(o.listen,.033,.077,.262,[.088,.905,-.431],[.311,.292,.799],[-.52,-.913,.041]),R(o.phone,.026,-.176+.019*Math.sin(n*At),.312,[.658,.094,.749],[.186,.917,-.248],[-1.044,-.737,-.464]),R(o.knock,-.041,-.335-.062*h,.237+.023*h,[.194,-.151-.244*h,.935],[.096,.931,.223],[-.779,-.93,-.662]),R(o.guard,-.051,-.167,.312,[.669,.492,.236],[.169,.239,.789],[-.927,-.914,.035]),R(o.strike,-.136+.078*f,-.113+.103*f-.114*v,.219+.226*f,[.22,.839,.337],[.945,-.148,.116],[-.815,-.908,-.44])),R(o.stagger,.123,-.097-.126*n,.217,[-.32*c,.75,.611],[-.75*c,-.03,.417],[c,-.916,-.64]),d||(k.x-=.043*4*o.listen*(1-o.listen)+.027*4*o.strike*(1-o.strike),k.z+=.089*4*o.listen*(1-o.listen)+.034*4*o.guard*(1-o.guard)),!d&&o.knock>0){let m=a.contact,O=X(m.x-.00236,m.y+.11698+.087*(1-h),m.z-.13186-.021*(1-h)),E=4*o.knock*(1-o.knock);k.lerp(O,o.knock),k.x-=.041*E,k.y+=.055*E,k.z+=.038*E,b.lerp(X(-.94,-.66,-.49),o.knock)}let Q=Re(k,A),D=Q.length(),I=t.A+t.B-.011;D>I-.018&&k.copy(A).addScaledVector(Q,(I-.018+.018*Math.tanh((D-I+.018)/.018))/D);let{at:M,end:ee}=Cr(A,k,b,t.A,t.B),C=Je(A,M),Y=Je(M,ee),p=be(C,Y).multiply(t.basisA),x=be(Y,C).multiply(t.basisB),G=je(t.palmDir.clone().applyQuaternion(_)),W=je(Lt(t.across.clone().applyQuaternion(x),Y)),K=po(Y,G),y=-c*(.478+.136*i-.037*Math.sin(l*1.42));d?(y=ue(y,1.304,o.guard),y=ue(y,-.533,o.strike),y=ue(y,1.184,o.stagger),y=ue(y,.987,o.support)):(y=ue(y,.683,o.point),y=ue(y,-.62,o.listen),y=ue(y,.41-.12*h,o.knock),y=ue(y,.86,o.guard),y=ue(y,-.506-.795*f,o.strike),y=ue(y,-1.223,o.stagger),y=ue(y,.215,o.phone));let N=.523+.336*(d?0:o.strike)+.133*o.support+(d?0:.19*o.listen),te=K.angleTo(We());te>N&&K.slerp(We(),1-N/te);let le=be(Y,W).multiply(t.basisPalm);if(_=K.multiply(ut(Y,y)).multiply(le),!d&&o.knock>0){let m=be(X(.007,-.351+.12*(1-h),.936),X(.997,.019,-.023)).multiply(t.basisPalm);_.slerp(m,o.knock),y=ue(y,-1.037,o.knock)}if(!d&&t.phoneQ&&o.phone>0){let m=je(X(.289,.678+.093*Math.cos(n*At),-.793)),O=je($e(jr,m)),E=je($e(m,O)),F=be(O,E).multiply(ut(To,.196)).multiply(t.phoneQ.clone().invert());_.slerp(F,o.phone),y=ue(y,.31,o.phone)}if(Te(t.upper,p),Te(t.lower,x),Te(t.twist,ut(Y,y*.839).multiply(x)),Te(t.hand,_),t.sleeve){let O=po(t.upperDir.clone().applyQuaternion(t.clav.rot),C).multiply(t.clav.rot).slerp(p,.147);Te(t.sleeve,O)}Ia(t,M,C,Y),t.wrist&&Te(t.wrist,t.twist.rot.clone().slerp(_,.5));let J=d?o.support:o.phone,me=d?.132*o.guard:.029*o.knock+.59*o.point,z=.72*o.guard+.59*o.strike+.83*o.stagger+(d?.38*o.support:.62*o.listen);for(let m=0;m<5;m++){let O=So[m],E=d?"guard":"cover";for(let F=1;F<=3;F++){let oe=e[O+"_0"+F+"_"+r];if(m===4){let $=Je(oe.rest,oe.tip),Z=t.palmDir.clone().multiplyScalar(.88).addScaledVector(t.palmN,.26).addScaledVector(t.across,-.17),H=je($e($,Z)),ce=(.217+.084*me+.086*J-.113*z)*[0,.36,.69,.87][F],ie=ut(H,ce);F===1&&ie.premultiply(ut(t.palmDir,c*(-.121+.056*J+.046*z-.316*me+.069*o.knock))),dt(oe,ie)}else{let $=so.idle[m][F]+1.46*Math.sin(l*1.521+m*.69+c*.41)*(.42+.21*F)+1.17*i,Z=so.idle[m][0]+.36*Math.sin(l*.831+m*.913+c),H=(ie,pe)=>{if(!pe)return;let ge=Le(pe,.021*(F-1)+.014*m,.847+.032*F+.018*m);$=ue($,so[ie][m][F],ge),Z=ue(Z,so[ie][m][0],Le(pe))};d?H("support",o.support):(H("point",o.point),H("listen",o.listen),H("knock",o.knock),H("phone",o.phone)),H(E,o.guard),H(d?"cover":"strike",o.strike),H("stagger",o.stagger);let ce=Ua(t,F,c,m,$,Z);Te(oe,t.hand.rot.clone().multiply(ce))}}}let q=a.phoneHeld?1:Le(o.phone,.037,.917);if(t.grip&&q>0)for(let m=0;m<5;m++)for(let O=1;O<=3;O++){let E=e[So[m]+"_0"+O+"_"+r];dt(E,E.node.quaternion.clone().slerp(t.grip[3*m+O-1],q))}}function Nr(e,t=null){let{b:r,feet:a,meshes:n}=Ha(e),o=r.spine_03,i=r.pelvis,s=X().fromArray(e.userData.headOrigin),l=Fe(o.node,Re(s,o.rest),"neck");t?.root&&l.add(t.root);let u={eyes:Fe(l,X(),"eyes"),neck:l,chest:Fe(o.node,Re(X(0,1.271,.081),o.rest),"chest"),pelvis:Fe(i.node,X(),"pelvis")};for(let T of["l","r"]){let g=a[T],k=T.toUpperCase();u["hand"+k]=Fe(g.hand.node,g.palmDir.clone().multiplyScalar(.065),"hand"+k),u["wrist"+k]=Fe(g.hand.node,X(),"wrist"+k),u["sole"+k]=Fe(g.ankle.node,X(0,-g.height,0),"sole"+k),u["knock"+k]=Fe(r["middle_03_"+T].node,Re(r["middle_03_"+T].tip,r["middle_03_"+T].rest).add(X(.00228*g.sign,.00218,63e-5)),"knock"+k),u["index"+k]=Fe(r["index_03_"+T].node,Re(r["index_03_"+T].tip,r["index_03_"+T].rest),"index"+k)}a.r.phoneP&&(u.phoneR=Fe(a.r.hand.node,a.r.phoneP,"phoneR"),u.phoneR.quaternion.copy(a.r.phoneQ));let f=Wr(n,t),h=X(0,-.076,-.09),v=0,d=0,c=0,w=0,L=null,S=!1;function B(T=0,g={}){if(S)return;let k=ct(Ze(T),0,.1);v=Number.isFinite(g.clipTime)?g.clipTime:v+k;let _=ct(Ze(g.speed),-3.2,3.2),b=ct(Ze(g.turn),-2.62,2.62),R=g.snap===!0||!L?1:1-Math.exp(-k*16.2);c=ue(c,Le(Math.abs(_),.037,.97),R),w=ue(w,ct(b*.465,-1,1),R),d=Ze(g.travel,d+_*k);let Q=Or(d/Bt),D=Q*qr,I=co(Ze(g.phase,.48)),M=Ca(g.gesture||"idle",I,co(Ze(g.weight,1))),ee=M.guard+.673*M.strike+.36*M.stagger,C=lo(I,.176,.48,.506,.916)*M.strike,Y=Br(I,.525,.087)*M.knock,p=Br(I,.722,.156)*M.strike,x=g.calm===!0?.19:1,G=(Math.sin(v*1.582)+.242*Math.sin(v*3.012+.315))*x,W=.041*M.guard+.116*M.point+.213*M.knock+.172*M.support+.119*C-.098*M.stagger+.061*M.phone,y=(e.userData.actor==="nan")*(1-c)*(1-Math.min(1,Po.reduce((Z,H)=>Z+M[H],0))),N=y*.014+.0078*Math.sin(v*.758)*x-.021*c*Math.sin(D+.391),te=y*-.091+c*.107*Math.cos(D)-.185*M.point-.098*M.knock-.057*M.phone+.136*M.guard-.073*M.strike+.271*C-.14*M.stagger,le=pt(.018*c,.072*c*Math.cos(D)+.33*te+.066*w,.032*c*Math.sin(D)-N*.43),J=i.rest.clone();J.x+=N+.026*M.guard-.036*C-.019*M.knock,J.y-=.012+.019*c+.0076*c*Math.cos(D*2)-.0019*G+.069*ee+.065*M.knock+.042*M.support+.05*M.stagger,J.z+=.021*Math.cos(v*.853)*x*(1-c)-.048*M.guard-.111*M.stagger+.056*C-.026*M.knock;for(let Z of["l","r"]){let H=a[Z],ce=Na(H,Or(Q+(Z==="r"?.5:0)),c,H.sign,w,M.stagger,ee);H.goal=ce;let ie=H.leg.offset.clone().applyQuaternion(le),pe=J.x+ie.x-ce.at.x,ge=J.z+ie.z-ce.at.z,se=Math.sqrt(Math.max(0,(H.L1+H.L2-.0017)**2-pe*pe-ge*ge));J.y=Math.min(J.y,ce.at.y+se-ie.y)}Te(i,le,J);for(let Z of["l","r"])Ga(a[Z],a[Z].goal);let me=ct(Ze(g.lookYaw),-1.27,1.27),z=ct(Ze(g.lookPitch),-.497,.682),q=y*.033+me*.298+w*.116+.039*Math.sin(v*.72)*x,m=W+.034*c-.011*G+.34*z,O=-1.78*te,E=y*-.034-.021*M.point+.069*M.listen+.037*M.knock+.051*M.phone+.11*M.stagger-.048*M.strike;dt(r.spine_01,pt(.31*m,.28*O,-.34*N)),dt(r.spine_02,pt(.33*m,.32*O+.31*q,.41*E-.38*N)),dt(o,pt(.36*m,.4*O+.69*q,.59*E-.61*N));let F=pt(.65*z-.46*W+.016*Math.sin(1.41*v)*x+.086*M.phone+.058*M.knock,me*.703+.072*w-.31*te+.032*Math.sin(.987*v+1.6)*x,-.54*E+.019*Math.sin(.874*v+.916)*x);u.eyes.position.copy(h).negate().applyQuaternion(F).add(h),u.eyes.quaternion.copy(F),t?.poseNeck?.(F);let oe=Array.isArray(g.contact)&&g.contact.length===3&&g.contact.every(Number.isFinite)?X(...g.contact):X(-.183,.745,.409),$={phase:I,g:M,contact:oe,phoneHeld:g.phoneHeld===!0,nan:e.userData.actor==="nan",walk:c,wave:D,clock:v,twist:te,strike:C,knock:Y,follow:p};return Dr(r,a.l,"l",$),Dr(r,a.r,"r",$),e.updateWorldMatrix(!0,!1),e.updateMatrixWorld(!0),f?.draw(u),L={clock:v,walk:c,phase:I,action:g.gesture||"idle",stance:ee,travel:d,impact:Math.max(C,Y),stride:Bt,contactL:a.l.goal.lift<3e-4,contactR:a.r.goal.lift<3e-4},L}function V(T={}){t?.setLight?.(T)}function P(){if(!S){S=!0,t?.root?.parent===l&&t.root.removeFromParent();for(let T of Object.values(u))T.removeFromParent();f?.dispose();for(let T of n)T.geometry.dispose(),T.material.dispose(),T.skeleton.dispose();e.removeFromParent()}}let A={root:e,anchors:u,head:t,update:B,setLight:V,dispose:P,get state(){return L}};return B(),A}var Ka={ji:{head:yr,body:Ar},nan:{head:Fr,body:Nr}},Ao=new U,uo=(e,t,r)=>Math.exp(-(((e-t)/r)**2));function Xa(){let e=new Be(4.75,4.75);e.rotateX(-Math.PI*.5);let t=new de({name:"实骨落点 · 两脚与躯干",transparent:!0,depthWrite:!1,toneMapped:!1,uniforms:{sunProject:{value:new U},hip:{value:new U},eye:{value:new U},armL:{value:new U},armR:{value:new U},l:{value:new U},r:{value:new U},centre:{value:new U},axis:{value:new Vt}},vertexShader:"varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}",fragmentShader:`varying vec3 p;uniform vec3 l,r,centre,sunProject,hip,eye,armL,armR;uniform vec2 axis;
    vec2 hit(vec3 v){return v.xz+sunProject.xy*max(0.,v.y);}
    float seg(vec2 a,vec2 b,float radius,float blur){
      vec2 path=b-a,delta=p.xz-a;
      float k=clamp(dot(path,delta)/max(.0001,dot(path,path)),0.,1.);
      float d=length(delta-k*path);
      return 1.-smoothstep(radius-blur,radius+blur,d);
    }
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
      float body=0.;
      if(sunProject.z>.02){
       vec2 base=hit(hip),head=hit(eye),upper=mix(base,head,.66);
       body=max(seg(hit(l),base,.091,.071),seg(hit(r),base,.091,.071));
       body=max(body,seg(base,upper,.20,.127));
       body=max(body,seg(head,head,.137,.11));
       body=max(body,max(seg(hit(armL),upper,.067,.071),seg(hit(armR),upper,.067,.071)));
      }
      gl_FragColor=vec4(.016,.029,.049,min(.908,dim*.79+foot(l)+foot(r)+body*sunProject.z));
    }`}),r=new he(e,t);return r.name="脚下 · 接触影",r.renderOrder=2,r}function Qa(e,t,r,a){let n=a*.742,o=Math.exp(-((e+4.12)**2+(t-1.984)**2)*.393),i=Math.exp(-((e+2.83)**2+(t-.477)**2)*.241),s=Math.exp(-((e-.113)**2+(t-.881)**2)*.46),l=1-.757*n,u=Ao.set(-.23-e-.73*o*(e+4.21),1.53,1.04-t+.86*o);return u.normalize(),{key:u.toArray(),color:[l*(1.109+o*.41+s*.272),l*(.794+.135*o+.208*i),l*(.565+.284*i)],ambient:[.353+.062*o-.282*n,.419+.033*i-.309*n,.478+.102*i-.306*n],rim:[.46+o*.214,.609,.744+.09*Math.cos(r*.74)],exposure:1.02-.146*n}}var Hr=class e{static async create(t,r,a){let n=Ka[r];if(!n||!ROOM.cast[r])throw new Error("缺少已授权两人模型 "+r);let[o,i]=await Promise.allSettled([n.head({THREE:ze,loadGLB:wt,quality:a,base:r+"/",shirt:!1}),wt(r+"/"+r+"-body-"+a+".glb")]);if(o.status!=="fulfilled"||i.status!=="fulfilled")throw o.value?.dispose(),Oe(i.value?.scene),o.reason||i.reason;try{return new e(t,r,n.body(i.value.scene,o.value),o.value)}catch(s){throw o.value.dispose(),Oe(i.value.scene),s}}constructor(t,r,a,n){this.body=a,this.head=n,this.key=r,this.root=a.root,this.shadow=Xa(),this.a=a.anchors,this.lookX=0,this.lookY=0,this.yaw=null,this.speed=0,this.active=!0,this.age=0,this.gesture="idle",this.gestureWeight=0,this.gesturePhase=.51,t.scene.add(this.root,this.shadow)}viewCamera(t){this.root.visible=!!t,this.shadow.visible=!!t,this.active=!!t}step(t,{pose:r,speed:a=0,distance:n=0,strideScale:o=1,gesture:i="idle",phase:s=.53,weight:l=1,calm:u=!1,time:f=0,look:h=null,night:v=0,talk:d=0,smile:c=0,brow:w=0,illum:L=null,snap:S=!1,off:B=!1,phoneHeld:V=!1,seated:P=0,bite:A=0,cabin:T=0,duck:g=0,steer:k=0}){if(this.viewCamera(!B),this.age+=t,B)return;let{x:_,z:b,body:R}=r,Q=this.yaw==null||t<.002?0:vo(R-this.yaw)/t;this.yaw=R,this.root.position.set(_,_<-3.06&&b<2.094&&b>.38?.009:0,b),this.root.rotation.y=R;let D=Math.sin(R),I=Math.cos(R),M=S?1:1-Math.exp(-t*8.12),ee=u?0:.037*Math.sin(f*.81+1.1)+.036*Math.sin(f*.24),C=h?vo(Math.atan2(h[0]-_,h[2]-b)-R):ee,Y=h?Math.atan2(h[1]-1.596,Math.hypot(h[0]-_,h[2]-b)):-.012;this.lookX+=M*(bt(C,-.493,.493)-this.lookX),this.lookY+=M*(bt(Y,-.31,.23)-this.lookY),this.speed=Xt(this.speed,a,17,t);let p=i;i!==this.gesture&&i==="idle"&&this.gestureWeight>.03?(this.gestureWeight=Xt(this.gestureWeight,0,15,t),p=this.gesture,s=this.gesturePhase):(i!==this.gesture&&(this.gestureWeight=0),this.gesture=i,this.gesturePhase=s,this.gestureWeight=i==="idle"?0:S?l:Xt(this.gestureWeight,l,i==="strike"?49:i==="knock"?44:21,t));let x=f+(this.key==="ji"?1.227:3.312),G=x%9.167,W=Math.max(uo(G,1.344,.084),uo(G,4.69,.073),uo(G,4.937,.071)*.46,uo(G,8.21,.077)),K=Math.sin(x*1.36)+.18*Math.sin(x*3.91),y=bt(d*(.171+.307*Math.pow(Math.sin(f*12.2+.32),2)+.18*Math.pow(Math.cos(f*9.31),2)),0,.789);this.head.update(t,{jaw:y,round:d*(.241+.49*Math.cos(f*8.76)),smile:c,brow:w,blink:W,gazeX:bt(this.lookX*.71+K*.138,-.87,.87),gazeY:bt(this.lookY*.36-.038,-.65,.438)}),this.lastStep=this.body.update(t,{speed:this.speed,strideScale:o,travel:n,seated:P,bite:A,cabin:T,duck:g,steer:k,turn:Q,lookYaw:this.lookX,lookPitch:this.lookY,phase:s,weight:this.gestureWeight,gesture:p,phoneHeld:V,contact:p==="knock"?[-.183,.745,.409]:void 0,calm:u,snap:S});let N=this.shadow.material.uniforms,te=Qa(_,b,f,v);if(L){let{sun:le,dusk:J,hour:me,cloud:z,night:q}=L,m=(me-6)*Math.PI/12,O=Math.cos(m),E=1+Math.max(0,Math.sin(m))*1.31;N.sunProject.value.set(O*.965/E,-.463/E,.336*le*(1-z*.86)+.068*q),this.a.pelvis.getWorldPosition(N.hip.value),this.a.eyes.getWorldPosition(N.eye.value),this.a.handL.getWorldPosition(N.armL.value),this.a.handR.getWorldPosition(N.armR.value),te.key=Ao.set(-O,E*.74,.444).normalize().toArray(),te.color=[.53+.61*le,.56+.5*le-.18*J,.72+.24*le-.32*J].map(F=>F*(1-z*.48)),te.ambient=[.25+.14*le+.06*J,.29+.16*le,.39+.12*le],te.rim=[.49+.39*J,.59+.11*J,.78-.27*J]}else N.sunProject.value.z=0;this.body.setLight(te),this.a.soleL.getWorldPosition(N.l.value),this.a.soleR.getWorldPosition(N.r.value),this.shadow.position.set(_,this.root.position.y+.0047,b),N.axis.value.set(D,I),N.centre.value.copy(this.shadow.position)}anchor(t="eyes"){return this.a[t].getWorldPosition(Ao).toArray()}data(){return{who:this.key,visible:this.active,pose:this.gesture,body:this.body.state,eyes:this.anchor(),look:[this.lookX,this.lookY],transform:this.root.position.toArray(),controls:this.head.controls,head:this.head.meta?.project}}dispose(){this.body.dispose(),this.head.dispose(),this.shadow.removeFromParent(),Oe(this.shadow)}};export{yo as a,Ya as b,Za as c,Ja as d,ti as e,tr as f,Ai as g,hr as h,_i as i,Hr as j};
