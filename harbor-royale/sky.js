// The view out over the harbour at blue hour.
import * as T from './three.module.js';
export function dusk(scene){
 const t={value:0},sun=new T.Vector3(50,22,114).normalize();
 const dome=new T.Mesh(new T.SphereGeometry(325,34,20),new T.ShaderMaterial({
   uniforms:{sun:{value:sun},seconds:t},depthWrite:false,side:T.BackSide,
   vertexShader:'varying vec3 ray; void main(){ray=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 ray;
   uniform vec3 sun;
   uniform float seconds;
   float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float noise(vec2 v){vec2 g=floor(v),f=fract(v);f=f*f*(3.-2.*f);
   return mix(mix(hash(g),hash(g+vec2(1.,0.)),f.x),mix(hash(g+vec2(0.,1.)),hash(g+vec2(1.)),f.x),f.y);}
   void main(){
     vec3 p=normalize(ray);float d=distance(p,sun),h=p.y;
     float haze=pow(max(0.,dot(p,sun)),3.);
     vec3 base=mix(vec3(.62,.27,.53),vec3(1.,.31,.115),haze);
     vec3 col=mix(base,vec3(.16,.075,.42),smoothstep(.025,.64,h));
     col=mix(col,vec3(.016,.031,.17),smoothstep(.37,1.,h));
     vec2 q=p.xz/max(.08,h+.052)*1.56; q.x+=seconds*.013;
     float a=noise(q)*.59+noise(q*2.7)*.27+noise(q*6.1)*.14;
     float body=smoothstep(.57,.63,a),edge=smoothstep(.53,.58,a)-body;
     col=mix(col,vec3(.43,.159,.389),body*.37);
     col+=vec3(.4,.135,.073)*edge*.5;
     col+=vec3(1.,.532,.185)*(.29*exp(-d*6.)+.53*exp(-d*14.));
     float disk=1.-smoothstep(.058,.061,d);
     col=mix(col,vec3(1.,.95,.6),disk);
     col+=.035*vec3(1.,.47,.15)*smoothstep(.06,.35,h);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`
 }));
 dome.renderOrder=-10;scene.add(dome);
 const hemi=new T.HemisphereLight(0xffeaff,0xc3affe,1.95);
 const light=new T.DirectionalLight(0xffdcac,2.44);light.position.set(4,7,5);
 const fill=new T.DirectionalLight(0xa9eeff,1.73);fill.position.set(-3,2,-5);
 scene.fog=new T.FogExp2(0xb690bd,.0053);scene.background=new T.Color(0x955897);
 scene.add(hemi,fill,light);
 const birdGeo=new T.BufferGeometry();
 birdGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,.18,.68,.08,-.19,0,0,-.14],3));
 const birds=new T.InstancedMesh(birdGeo,new T.MeshBasicMaterial({color:0x312953,side:T.DoubleSide}),22);
 const bone=new T.Object3D();birds.frustumCulled=false;scene.add(birds);
 return (camera,time)=>{
   t.value=time;dome.position.copy(camera.position);
   for(let i=0;i<11;i++){
     const offset=i*1.72+2*Math.sin(i*21.22),a=time*.093+offset*.047;
     const x=38*Math.sin(a),y=10+Math.sin(i*32)*1.5+.74*Math.cos(a+i*2),z=3+19*Math.cos(a)+2*i;
     bone.position.set(x,y,z);
     const flap=.46*Math.sin(time*6.4+i*10)+.15;
     for(let j=0;j<2;j++){
       bone.rotation.set(.04,-1.57-a,(j?Math.PI-flap:flap),'YXZ');
       bone.updateMatrix();birds.setMatrixAt(i*2+j,bone.matrix)
     }
   }
   birds.instanceMatrix.needsUpdate=true
 }
}
