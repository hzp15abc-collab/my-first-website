// Night air. All stochastic fields are seeded independently of the simulation.
import * as T from './three.module.js';
const {min,max,exp,floor}=Math;
const clamp=x=>min(1,max(0,x));
function rng(initial){
  let n=initial;
  return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
}
// One small, tileable field is shared by the cirrus, moon and mist. Its channels
// hold fractal noise, smooth noise, and a grain field for detailed highlights.
function cloudField(){
  const r=rng(26423),s=256,grid=new Float32Array(s*s),rgba=new Uint8Array(s*s*4);
  for(let i=0;i<grid.length;i++)grid[i]=r();
  function value(u,v,k){
    const i=u|0,j=v|0,dx=u-i,dy=v-j;
    const a=dx*dx*(3-2*dx),b=dy*dy*(3-2*dy);
    const l=j*s,h=((j+1)&k)*s,w=(i+1)&k;
    return (1-b)*((1-a)*grid[l+i]+a*grid[l+w])+b*((1-a)*grid[h+i]+a*grid[h+w])
  }
  for(let y=0,i=0;y<s;y++){
    for(let x=0;x<s;x++,i+=4){
      const u=x/s,v=y/s;
      const base=value(u*8,v*8,7);
      const fbm=.37*base+.27*value(u*16,v*16,15)+.16*value(u*32,v*32,31)
        +.10*value(u*64,v*64,63)+.065*value(u*128,v*128,127)+.035*r();
      rgba[i]=clamp((fbm-.5)*1.28+.5)*255;rgba[i+1]=base*255;
      rgba[i+2]=floor(r()*256);rgba[i+3]=255
    }
  }
  const tex=new T.DataTexture(rgba,s,s,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
  tex.needsUpdate=true;return tex
}

const skyFrag=`
uniform vec3 moon;
uniform float hour;
uniform sampler2D wisps;
varying vec3 dir;
void main(){
  vec3 d=normalize(dir);
  float h=max(.0,d.y);
  // Convert the disc to angular distance on a plane facing the eye. This
  // cancels the elliptical stretch of perspective at wide mobile aspects.
  vec3 vm=mat3(viewMatrix)*moon;
  vec3 ve=mat3(viewMatrix)*d;
  vec2 gap=vm.xy/max(.04,-vm.z)-ve.xy/max(.04,-ve.z);
  float x=mix(distance(d,moon),length(gap)*.95,smoothstep(.38,.70,-vm.z));
  vec2 uv=d.xz/(h+.12)*.126;
  vec2 offset=hour*vec2(.00114,.00028);
  vec3 a=texture2D(wisps,uv+offset).rgb;
  vec2 shear=vec2(.027*a.r,.043*a.g);
  vec3 b=texture2D(wisps,(uv*2.83+shear)-offset*.5).rgb;
  vec3 c=texture2D(wisps,(uv*6.5+shear)+offset*1.7).rgb;
  float cloud=a.r*.60+b.r*.28+c.r*.12;
  // The moon is visible through the thinner layer, with a blue scattering halo.
  float body=smoothstep(.335,.615,cloud)*(1.-.53*exp(-12.*x));
  float rim=smoothstep(.273,.43,cloud)*(1.-smoothstep(.4,.59,cloud));
  vec3 sky=mix(vec3(.055,.121,.149),vec3(.0013,.005,.009),smoothstep(.0,.38,h));
  vec3 cold=vec3(.50,.75,.895);
  sky+=cold*(.24*exp(-10.6*x)+.34*exp(-26.*x)+.048*exp(-3.8*x));
  float grain=texture2D(wisps,uv*2.5).b;
  sky+=.22*smoothstep(.94,.994,grain)*smoothstep(.25,.7,h);
  vec3 bank=vec3(.009,.024,.036)*(.42+1.48*(1.-cloud));
  bank+=cold*(.072*exp(-5.9*x)*(.25+.75*b.r));
  sky=mix(sky,bank,body*.94);
  sky+=rim*cold*(.007+.27*exp(-7.7*x))*(.41+b.r);
  float rr=.041,disc=1.-smoothstep(rr-.0014,rr+.0014,x);
  vec2 m=d.xy/rr;
  float crater=texture2D(wisps,m*.34).r*.72+texture2D(wisps,m*1.1).r*.28;
  vec3 face=mix(vec3(.3,.42,.48),vec3(.94,1.,1.),smoothstep(.26,.67,crater));
  float cirrus=texture2D(wisps,uv*1.3*vec2(1.,3.)+offset*.42).r;
  sky=mix(sky,face*(1.-.56*body-.14*cirrus),disc);
  sky+=cold*exp(-4.8*x)*smoothstep(.49,.8,cirrus)*.135;
  sky+=cold*(.17*exp(-58.*abs(x-rr)));
  // Far silhouettes wrap continuously around the horizon.
  float angle=atan(d.z,d.x)/6.2831853;
  float line=texture2D(wisps,vec2(angle*4.,.37)).r;
  float tooth=texture2D(wisps,vec2(angle*22.,.11)).r;
  float ridge=.024+.105*line+.015*tooth;
  sky=mix(sky,vec3(.036,.069,.094),1.-smoothstep(ridge-.004,ridge+.004,h));
  sky=mix(sky,vec3(.025,.051,.069),1.-smoothstep(.036,.04,h-.058*tooth-.015*line));
  sky=mix(vec3(.091,.178,.252),sky,smoothstep(.0,.145,d.y));
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
}`;

// Small batched quads. Depth test against the scene keeps the glows behind
// gates without using expensive per-light screen-space passes on mobile.
function quads(count,vertexShader,fragmentShader,uniforms,order,additive=false){
  const g=new T.InstancedBufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);g.instanceCount=0;
  const centers=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
  g.setAttribute('centers',centers);
  const o=new T.Mesh(g,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,
    transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending}));
  o.frustumCulled=false;o.renderOrder=order;
  return o
}
const glowVertex=`
attribute vec4 centers;
varying vec2 r;
varying float strength;
uniform float hour;
void main(){
  r=position.xy;
  vec4 pos=viewMatrix*vec4(centers.xyz,1.);
  float d=length(pos.xyz);
  strength=(.964+.036*sin(centers.w+hour*5.5))*smoothstep(.72,2.8,d)*(1.-smoothstep(35.,68.,d));
  pos.z+=.51;
  pos.xy+=position.xy*(1.96+d*.018);
  gl_Position=projectionMatrix*pos;
}`;
const glowFrag=`
varying vec2 r;
varying float strength;
void main(){
  float f=length(r);
  float a=(.53*exp(-f*4.3)+.066*exp(-f*2.1)+.093*exp(-f*10.))*(1.-smoothstep(.55,1.,f));
  gl_FragColor=vec4(1.,.474,.156,a*strength);
}`;
const mistVertex=`
attribute vec4 centers;
varying vec2 r;
varying vec2 cloudUV;
varying float visibility;
uniform float hour;
void main(){
  r=position.xy;
  vec4 mv=viewMatrix*vec4(centers.xyz,1.);
  float depth=length(centers.xz-cameraPosition.xz);
  visibility=smoothstep(14.,20.,depth)*(1.-smoothstep(34.,43.,depth));
  cloudUV=r*vec2(.36,.085)+vec2(centers.w,.019*centers.w)+vec2(hour*.009,-hour*.001);
  mv.xy+=r*vec2(13.,1.6);
  gl_Position=projectionMatrix*mv;
}`;
const mistFrag=`
uniform sampler2D wisps;
varying vec2 r;
varying vec2 cloudUV;
varying float visibility;
void main(){
  float edge=1.-smoothstep(.18,1.,dot(r,r));
  float fog=texture2D(wisps,cloudUV).r;
  gl_FragColor=vec4(.6,.74,.79,visibility*edge*smoothstep(.23,.79,fog)*.166);
}`;
const dustVertex=`
attribute vec4 centers;
varying vec2 r;
varying float intensity;
uniform float hour;
void main(){
  vec3 p=centers.xyz-cameraPosition+vec3(hour*.39,-hour*.52,hour*.17);
  p=mod(p,vec3(26.,12.,26.))-vec3(13.,6.,13.);
  p.x+=.28*sin(centers.z+hour*.7);
  p.z+=.15*cos(centers.y+hour*.54);
  float d=length(p);
  vec4 mv=viewMatrix*vec4(p+cameraPosition,1.);
  intensity=(1.-smoothstep(8.4,12.,d))*smoothstep(.95,3.,d)*(.52+.48*centers.w);
  r=position.xy;
  mv.xy+=vec2(.012*r.x-.006*r.y,.023*r.y)*(.72+.74*centers.w);
  gl_Position=projectionMatrix*mv;
}`;
const dustFrag=`
varying vec2 r;
varying float intensity;
void main(){
  float f=max(0.,1.-dot(r,r));
  gl_FragColor=vec4(.84,.91,.96,.61*intensity*f);
}`;

export function atmosphere(scene,lite=false){
  scene.fog=new T.FogExp2(0x55758a,.014);
  scene.background=new T.Color(0x55758a);
  const vault=new T.HemisphereLight(0xd1e2ff,0x908379,1.85);
  const key=new T.DirectionalLight(0xbee7ff,2.5);
  key.position.set(-5,7,-8);scene.add(vault,key);
  const fill=new T.DirectionalLight(0xffbd88,1.1);
  fill.position.set(5,3,6);
  const lantern=new T.PointLight(0xff902f,0,6.5,1.7);
  if(lite)return ()=>{};
  scene.add(fill,lantern);
  const moon={value:new T.Vector3(-.60,.313,-1).normalize()},hour={value:0};
  const wisps={value:cloudField()},uniforms={moon,hour,wisps};
  const dome=new T.Mesh(new T.SphereGeometry(1,20,10),new T.ShaderMaterial({
    uniforms,depthWrite:false,side:T.BackSide,fragmentShader:skyFrag,
    vertexShader:`varying vec3 dir;
      void main(){
        dir=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*dir,1.);
        gl_Position=p.xyww;
      }`
  }));
  dome.frustumCulled=false;dome.renderOrder=1000;dome.name='High clouds';
  dome.geometry.addEventListener('dispose',()=>wisps.value.dispose());
  const lamps=quads(144,glowVertex,glowFrag,uniforms,7,true);
  const mist=quads(50,mistVertex,mistFrag,uniforms,4);
  const dust=quads(412,dustVertex,dustFrag,uniforms,8);
  const r=rng(41),plumes=[];
  const ash=dust.geometry.attributes.centers;
  for(let i=0;i<ash.count;i++)ash.setXYZW(i,r()*26,r()*12,r()*26,r());
  dust.geometry.instanceCount=ash.count;
  for(let x=-95;x<=95;x+=19)for(let z=-105;z<=105;z+=17)
    plumes.push([x+(r()-.5)*12,r()*.93+.16,z+(r()-.5)*9,20*r()]);
  scene.add(dome,lamps,mist,dust);

  let previous=null;
  return (t,dt,camera,p,lights=[])=>{
    hour.value=t;
    let closest=null,score=42.25,n=0;
    const eye=camera.position,c=lamps.geometry.attributes.centers;
    for(const v of lights){
      const dx=v.x-eye.x,dz=v.z-eye.z;
      if(dx*dx+dz*dz>68*68)continue;
      if(n<c.count)c.setXYZW(n++,v.x,v.y,v.z,v.x*1.97+v.z*.63);
      const x=v.x-p.x,z=v.z-p.z,d=x*x+z*z;
      if(d<score){closest=v;score=d}
    }
    lamps.geometry.instanceCount=n;c.needsUpdate=true;
    // Fade to zero before assigning a new nearest light to avoid pops.
    let goal=closest?(1.-Math.sqrt(score)/6.5)*11.5:0;
    if(closest!==previous){
      if(lantern.intensity>.06)goal=0;
      else{
        previous=closest;
        if(closest)lantern.position.set(closest.x,closest.y-.09,closest.z)
      }
    }
    lantern.intensity+=(goal-lantern.intensity)*(1-exp(-dt*14));
    const m=mist.geometry.attributes.centers;
    n=0;
    for(const v of plumes){
      const dx=v[0]-eye.x,dz=v[2]-eye.z,d=dx*dx+dz*dz;
      if(d>43*43||d<14*14)continue;
      if(n<m.count)m.setXYZW(n++,v[0],v[1],v[2],v[3])
    }
    mist.geometry.instanceCount=n;m.needsUpdate=true
  }
}
