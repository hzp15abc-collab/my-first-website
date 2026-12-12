// Weathered flagstones. Both render paths sample the same aggregate and light map.
import * as T from './three.module.js';
import {blocks} from './court.js';
const {min,max,floor,abs,sin,cos,exp,sqrt,hypot,pow}=Math;
function packedTexture(bytes,w,h,loop=false){
 const t=new T.DataTexture(bytes,w,h);
 if(loop)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipMapLinearFilter;
 t.needsUpdate=true;return t
}
function stones(){
 let seed=7312;const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296;
 const n=512,field=new Float32Array(n*n),bytes=new Uint8Array(n*n*4);
 for(let size=4;size<=n;size*=2){
   const f=Float32Array.from({length:size*size},()=>rnd()-.5);
   const sc=size/n,amp=(4/size)**.46;
   for(let j=0,p=0;j<n;j++){
     const y=j*sc,i=floor(y)*size,k=(i+size)%(size*size),a=y-floor(y),v=a*a*(3-2*a);
     for(let x=0;x<n;x++,p++){
       const l=floor(x*sc),r=(l+1)%size,b=x*sc-l,u=b*b*(3-2*b);
       field[p]+=((f[i+l]*(1-u)+f[i+r]*u)*(1-v)+(f[k+l]*(1-u)+f[k+r]*u)*v)*amp
     }
   }
 }
 for(let y=0,j=0;y<n;y++)for(let x=0;x<n;x++,j++){
   const a=field[j],p=j*4,grain=rnd()-.5;
   const dx=a-field[(x+1)%n+y*n],dy=a-field[x+((y+1)%n)*n];
   bytes[p]=max(0,min(255,125+110*a+grain*50));
   bytes[p+1]=max(0,min(255,128+dx*1260+grain*21));
   bytes[p+2]=max(0,min(255,128+dy*1260+grain*21));
   bytes[p+3]=max(0,min(255,95+field[((x*5)%512)+((y*5)%512)*512]*137+grain*89));
 }
 return bytes
}
function bake(lights){
 const W=480,H=560,b=new Uint8Array(W*H*4);
 for(let i=0;i<b.length;i+=4)b[i]=b[i+3]=255;
 function patch(x,z,w,d,f){
   const l=max(0,floor((x-w)*2.5+240)),r=min(W,(x+w)*2.5+240);
   for(let y=max(0,floor((z-d)*2.5+280));y<min(H,(z+d)*2.5+280);y++)
    for(let i=l;i<r;i++)f((i+y*W)*4,(i-239.5)*.4-x,(y-279.5)*.4-z)
 }
 for(const a of blocks){
   const {x,z,w,d,h}=a,k=min(.84,h*.24),span=h*.54;
   patch(x,z,w/2+span+3,d/2+span+3,(i,u,v)=>{
     let edge=hypot(max(0,abs(u)-w*.5),max(0,abs(v)-d*.5));
     const ao=1-k*.78*exp(-edge*1.25);
     const center=min(1,max(0,(u*.53+v*.83)/span));
     edge=hypot(max(0,abs(u-center*span*.54)-w*.5),max(0,abs(v-center*span*.82)-d*.5));
     const cast=1-.44*exp(-edge*edge/(.13+span*.16));
     b[i]=min(b[i],255*ao*cast)
   })
 }
 for(const a of lights){
   patch(a.x,a.z,12,12,(i,x,z)=>{
     const r=x*x+z*z;
     b[i+1]=min(255,b[i+1]+(192/(1+r*.32))*(1-min(1,r/144)));
     b[i+2]=min(255,b[i+2]+195*exp(-r*.105))
   })
 }
 return b
}
export function paving(scene,lights,lite){
 const stone=stones(),light=bake(lights);
 if(lite){scene.userData.paving={stone,light};return ()=>{}}
 const plane=new T.PlaneGeometry(194,224).rotateX(-Math.PI/2);
 const buffer=new T.WebGLRenderTarget(360,182,{depthBuffer:true});
 const mirror=new T.PerspectiveCamera(),forward=new T.Vector3(),transform=new T.Matrix4();
 const mat=new T.ShaderMaterial({
  uniforms:{surface:{value:packedTexture(stone,512,512,true)},baked:{value:packedTexture(light,480,560)},pond:{value:buffer.texture},reflected:{value:transform},wet:{value:0}},
  vertexShader:`varying vec3 p; varying vec4 refl;uniform mat4 reflected;
  void main(){p=position;refl=reflected*vec4(p,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec3 p; varying vec4 refl;
   uniform sampler2D surface,baked,pond;uniform float wet;
   float rand(vec2 q){vec3 a=fract(q.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);}
   void main(){
    vec2 u=p.xz;
    vec3 b=texture2D(baked,u/vec2(192.,224.)+.5).rgb;
    vec4 s=texture2D(surface,u*.151),t=texture2D(surface,u*.43);
    vec3 v=cameraPosition-p;float len=length(v);v/=len;
    float axis=1.-smoothstep(2.3,2.35,abs(u.x));
    vec2 tile=u*vec2(.79,1.48);tile.x+=mod(floor(tile.y),2.)*.5;
    tile.x=mix(tile.x,u.x*.65+.5,axis);
    float tone=rand(floor(tile));
    vec2 edge=abs(fract(tile+.006*(t.ra-.5))-.5);
    vec2 w=max(vec2(.0001),fwidth(tile));
    vec2 mortar=smoothstep(.48-w*.53,.499+w*.64,edge)*(1.-smoothstep(.06,.39,w));
    float seam=max(mortar.x,mortar.y);
    float wetness=smoothstep(.21,.67,s.r*.86+t.a*.36+tone*.1);
    float pale=1.-smoothstep(.016,.047,abs(abs(p.x)-2.32));
    vec3 color=(vec3(.061,.091,.114)*(.42+.47*s.r+.32*t.a+.26*tone+.21*axis)+.28*pale);
    color*=1.-.37*wetness;
    color+=vec3(.59,.197,.034)*b.g*(.43+s.a);
    vec3 norm=normalize(vec3(s.g-.5,6.,s.b-.5)+vec3(t.g-.5,0.,t.b-.5));
    vec3 reflectedDirection=reflect(-v,norm);
    float shine=max(dot(reflectedDirection,normalize(vec3(-.60,.313,-1.))),0.);
    vec3 glint=(pow(shine,48.)*.46+pow(shine,270.)*.87)*vec3(.51,.78,.89);
    color+=glint*(.13+wetness)+vec3(.91,.48,.19)*b.b*smoothstep(.16,.91,t.a)*.34;
    if(wet>.0 && refl.w>.0){
      vec2 uv=refl.xy/refl.w*.5+.5;
      uv+=(s.gb+t.gb-1.)*vec2(.008,.042)*(.45+wetness*.55);
      vec2 rim=smoothstep(vec2(.0),vec2(.07),min(uv,1.-uv));
      vec3 ray=texture2D(pond,uv).rgb;
      float fresnel=pow(1.-clamp(v.y,0.,1.),2.);
      color=mix(color,ray*(.84+.45*t.a),wet*rim.x*rim.y*min(.64,(.045+.28*wetness+fresnel*.37)));
    }
    color*=b.r*(1.-.64*seam);
    float mist=1.-exp(-len*len*.000196);
    gl_FragColor=vec4(mix(color,vec3(.0908,.178,.254),mist),1.);
    #include <colorspace_fragment>
   }`
 });
 const floorMesh=new T.Mesh(plane,mat);scene.add(floorMesh);
 let prev=-100,done=false;
 return (renderer,camera,t,quality,force=false)=>{
   if(quality<.79){mat.uniforms.wet.value=0;return}
   if(!force&&done&&t>=prev&&t-prev<.074)return;
   prev=t;done=true;
   mirror.position.copy(camera.position);mirror.position.y*=-1;
   camera.getWorldDirection(forward);forward.y*=-1;
   mirror.up.set(0,-1,0);mirror.lookAt(forward.add(mirror.position));
   mirror.aspect=camera.aspect;mirror.fov=camera.fov+9;mirror.far=camera.far;mirror.near=.09;
   mirror.updateProjectionMatrix();mirror.updateMatrixWorld();
   transform.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   floorMesh.visible=false;renderer.setRenderTarget(buffer);
   renderer.render(scene,mirror);renderer.setRenderTarget(null);floorMesh.visible=true;
   mat.uniforms.wet.value=1
 }
}
