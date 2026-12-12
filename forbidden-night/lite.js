// A small depth-buffered, flat-shaded renderer for devices without WebGL 2.
// Reads the same scene graph, triangles and perspective camera as the main renderer.
import * as T from './three.module.js';
const {min,max,floor,ceil,sqrt,abs,exp}=Math;
const levels=new Uint8Array(2048);
for(let i=0;i<2048;i++)levels[i]=255*new T.Color(i/2048,0,0).convertLinearToSRGB().r;
const encode=v=>levels[min(2047,max(0,(v*2048)|0))];
export function lite(canvas){
 const context=canvas.getContext('2d',{alpha:false}),frustum=new T.Frustum(),pv=new T.Matrix4(),mv=new T.Matrix4(),nmat=new T.Matrix3(),world=new T.Matrix4();
 let w,h,frame,buf,zs,proj=new Float32Array(10240);
 let xr,yg,zb,dx,dy,dz,fog,hemi=[.5,.65,.73],sun=[.71,.69,.62];
 function setSize(W,H){
   w=canvas.width=W;h=canvas.height=H;
   frame=context.createImageData(w,h);buf=new Uint32Array(frame.data.buffer);zs=new Float32Array(w*h)
 }
 function raster(o,mat,m,id=0){
   const geo=o.geometry,pos=geo.attributes.position,idx=geo.index?.array;
   if(!pos||!mat||mat.isShaderMaterial||!mat.visible||mat.opacity<.04)return;
   const p=pos.array,l=pos.count,col=mat.vertexColors?geo.attributes.color:null,cv=col?.array,cs=col?.itemSize||3;
   const shade=!mat.isMeshBasicMaterial&&geo.attributes.normal,ns=shade?.array;
   if(proj.length<l*4+20)proj=new Float32Array(l*4+20);
   const v=proj,M=mv.multiplyMatrices(pv,m).elements,normal=nmat.getNormalMatrix(m).elements;
   const a=normal[0]*dx+normal[1]*dy+normal[2]*dz,b=normal[3]*dx+normal[4]*dy+normal[5]*dz,k=normal[6]*dx+normal[7]*dy+normal[8]*dz;
   const flip=m.determinant()<0?-1:1,aw=w*.5,ah=h*.5;
   for(let j=0,i=0;i<l;j+=3,i++){
     let x=p[j],y=p[j+1],z=p[j+2],d=M[3]*x+M[7]*y+M[11]*z+M[15],iv=1/max(.12,d);
     let X=aw+(M[0]*x+M[4]*y+M[8]*z+M[12])*aw*iv,Y=ah-(M[1]*x+M[5]*y+M[9]*z+M[13])*ah*iv;
     v[i*4]=X;v[i*4+1]=Y;v[i*4+2]=d;v[i*4+3]=(X<0?1:X>w?2:0)|(Y<0?4:Y>h?8:0)|(d<.12?16:d>450?32:0)
   }
   const alpha=mat.opacity??1,op=1-alpha,depthWrite=mat.depthWrite!==false;
   const tint=o.instanceColor?.array,cr=tint?.[id*3]??mat.color?.r??1,cg=tint?.[id*3+1]??mat.color?.g??1,cb=tint?.[id*3+2]??mat.color?.b??1,em=mat.emissive,emStrength=mat.emissiveIntensity||0;
   const er=em?em.r*emStrength:0,eg=em?em.g*emStrength:0,eb=em?em.b*emStrength:0;
   const end=min(idx?idx.length:l,geo.drawRange.start+geo.drawRange.count);
   const cut=new Int32Array(4);
   for(let j=geo.drawRange.start;j<end;j+=3){
     const original=(idx?idx[j]:j)*4,second=(idx?idx[j+1]:j+1)*4,third=(idx?idx[j+2]:j+2)*4;
     if(v[original+3]&v[second+3]&v[third+3])continue;
     // Clip in homogeneous space before perspective division. This matters for
     // long pavement strips straddling the camera while it swings past a corner.
     let cnt=3;
     if((v[original+3]|v[second+3]|v[third+3])&16){
       cnt=0;
       let last=third,next=l*4;
       for(let n=0;n<3;n++){
         const cur=n===0?original:n===1?second:third;
         const da=v[last+2],db=v[cur+2];
         if((da<.12)!==(db<.12)){
           const frac=(.12-da)/(db-da);
           const f=(1-frac)*max(.12,da)/.12,g=frac*max(.12,db)/.12;
           v[next]=v[last]*f+v[cur]*g;v[next+1]=v[last+1]*f+v[cur+1]*g;
           v[next+2]=.12;cut[cnt++]=next;next+=4
         }
         if(db>=.12)cut[cnt++]=cur;
         last=cur
       }
     }else{cut[0]=original;cut[1]=second;cut[2]=third}
     for(let n=1;n<cnt-1;n++){
     const ia=cut[0],ib=cut[n],ic=cut[n+1];
     const x=v[ia],y=v[ia+1],xx=v[ib],yy=v[ib+1],xxx=v[ic],yyy=v[ic+1];
     const ax=xx-x,ay=yy-y,bx=xxx-x,by=yyy-y,area=ax*by-ay*bx;
     if(abs(area)<.24||area*flip>0&&mat.side===0||area*flip<0&&mat.side===1)continue;
     const left=max(0,ceil(min(x,xx,xxx))),right=min(w-1,floor(max(x,xx,xxx)));
     const top=max(0,ceil(min(y,yy,yyy))),bottom=min(h-1,floor(max(y,yy,yyy)));
     if(left>right||top>bottom)continue;
     const z=1/v[ia+2],za=1/v[ib+2]-z,zbias=1/v[ic+2]-z;
     const q=fog*3/(z*3+za+zbias),mix=mat.fog?1-exp(-q*q):0,lit=1-mix;
     let r=cr,g=cg,bv=cb;
     if(cv){const n=original/4*cs;if(mat.blending===T.AdditiveBlending){const y=second/4*cs,q=third/4*cs;r*=(cv[n]+cv[y]+cv[q])/3;g*=(cv[n+1]+cv[y+1]+cv[q+1])/3;bv*=(cv[n+2]+cv[y+2]+cv[q+2])/3}else{r*=cv[n];g*=cv[n+1];bv*=cv[n+2]}}
     if(ns){
       const s=original*.75,f=area*flip>0&&mat.side===2?-1:1,nx=ns[s]*f,ny=ns[s+1]*f,nz=ns[s+2]*f,scale=sqrt(normal[0]**2+normal[1]**2+normal[2]**2)||1;
       const lam=max(0,min(1,(a*nx+b*ny+k*nz)/scale)),sky=.56+.36*max(-1,min(1,(nx*normal[1]+ny*normal[4]+nz*normal[7])/scale));
       const fill=.17+.13*(1-lam)*sky;
       r=r*(hemi[0]*sky+sun[0]*lam+fill)+er;g=g*(hemi[1]*sky+sun[1]*lam+fill*.67)+eg;bv=bv*(hemi[2]*sky+sun[2]*lam+fill*.43)+eb;
     }
     const R=encode(r*lit+xr*mix),G=encode(g*lit+yg*mix),B=encode(bv*lit+zb*mix),color=(255<<24)|(B<<16)|(G<<8)|R;
     const x1=by/area,y1=-bx/area,x2=-ay/area,y2=ax/area;
     for(let row=top;row<=bottom;row++){
       let u=x1*(left-x)+y1*(row-y),v0=x2*(left-x)+y2*(row-y),i=row*w+left;
       for(let col=left;col<=right;col++,i++,u+=x1,v0+=x2){
         if(u<0||v0<0||u+v0>1)continue;
         const depth=z+za*u+zbias*v0;
         if(depth<zs[i])continue;
         if(depthWrite)zs[i]=depth;
         if(alpha>=.995)buf[i]=color;
         else{const old=buf[i];buf[i]=0xff000000|((R*alpha+(old&255)*op)|0)|((G*alpha+((old>>8)&255)*op)<<8)|((B*alpha+((old>>16)&255)*op)<<16)}
       }
     }
   }
 }
 }
 function render(scene,camera){
   scene.updateMatrixWorld();camera.updateMatrixWorld();
   pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   frustum.setFromProjectionMatrix(pv);zs.fill(0);
   const fc=scene.fog?.color||new T.Color(0x51bad2);
   xr=fc.r;yg=fc.g;zb=fc.b;fog=scene.fog?.density||.03;
   // Cast a ray through each pixel. Sky and courtyard share a baked light field.
   const e=camera.matrixWorld.elements,eye=camera.position,f=camera.projectionMatrix.elements[5]*h*.5,
     sea=scene.userData.paving,stone=sea?.stone,light=sea?.light;
   const mx=-.496909278,my=.259221007,mz=-.828182129;
   const mproj=new T.Vector3(mx,my,mz).transformDirection(camera.matrixWorldInverse);
   const mrad=(.043*f)**2,mx0=w*.5-f*mproj.x/mproj.z,my0=h*.5+f*mproj.y/mproj.z;
   for(let row=0;row<h;row++){
     const uy=(h*.5-row-.5)/f;
     let rx=uy*e[4]-e[8]+(.5-w*.5)/f*e[0],ry=uy*e[5]-e[9]+(.5-w*.5)/f*e[1],rz=uy*e[6]-e[10]+(.5-w*.5)/f*e[2];
     for(let i=row*w,end=i+w;i<end;i++,rx+=e[0]/f,ry+=e[1]/f,rz+=e[2]/f){
       let R,G,B;
       if(ry<-.0001&&sea){
         const d=-eye.y/ry;
         const X=eye.x+d*rx,Z=eye.z+d*rz;
         if(abs(X)>95||abs(Z)>111){buf[i]=0xff907359;continue}
         zs[i]=1/d;
         const u=(floor(X*76)&511)+512*(floor(Z*76)&511)<<2;
         const l=(floor(X*2.5+240)+480*floor(Z*2.5+280))<<2;
         const iz=Z*1.48,ix=X*.79+.5*(floor(iz)&1),a=ix-floor(ix),b=iz-floor(iz);
         const groove=d<18&&(a<.014||b<.019);
         let k=light[l]/255*(.52+stone[u]*.0027+stone[u+3]*.0012+((floor(ix)*7+floor(iz)*23)&7)*.020)*(groove?.43:1);
         if(abs(X)<2.4)k*=abs(X)>2.31?1.83:1.15;
         const gray=k*(.067+.02*rx*rx),sunshine=light[l+1]/255*(.43+stone[u+3]/230);
         const fac=d*d*.00019,weight=1/(1+fac);
         const dot=max(0,(mx*rx-my*ry+mz*rz)/sqrt(rx*rx+ry*ry+rz*rz));
         const glow=.38*dot**56*stone[u]*.0065;
         R=encode((gray+sunshine*.61+glow*.61+xr*fac)*weight);
         G=encode((gray*1.45+sunshine*.208+glow*.85+yg*fac)*weight);
         B=encode((gray*1.91+sunshine*.057+glow+zb*fac)*weight)
       }else{
         const f=1/sqrt(rx*rx+ry*ry+rz*rz);
         const d=max(.0,2*(1-(rx*mx+ry*my+rz*mz)*f)),moon=mproj.z<0&&(i-row*w-mx0+.5)**2+(row-my0+.5)**2<mrad?128:0;
         const sc=(.021/(d+.021));
         const s=stone?stone[((floor(rx*376*f)&511)+(floor(ry*807*f)&511)*512)<<2]/255:.5;
         const t=max(0,1-ry*f*1.86),mist=s*18-9;
         R=min(255,7+83*t**1.6+mist+sc*70+moon);
         G=min(255,23+95*t**1.6+mist+sc*96+moon);
         B=min(255,37+103*t**1.6+mist+sc*112+moon)
       }
       buf[i]=0xff000000|((B|0)<<16)|((G|0)<<8)|(R|0)
     }
   }
   let queue=[],glass=[];
   dx=-.36;dy=.86;dz=.37;
   scene.traverseVisible(o=>{
     if(o.isDirectionalLight&&o.intensity>1.5){const d=o.position.clone().normalize();dx=d.x;dy=d.y;dz=d.z;sun=o.color.toArray().map(u=>u*o.intensity/Math.PI)}
     if(o.isHemisphereLight)hemi=o.color.toArray().map(u=>u*o.intensity/Math.PI);
     if(!o.isMesh||o.userData.noLite||o.frustumCulled&&!frustum.intersectsObject(o))return;
     (o.material.transparent?glass:queue).push(o)
   });
   for(const list of [queue,glass])for(const o of list){
     const mat=Array.isArray(o.material)?o.material[0]:o.material;
     if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,world);world.premultiply(o.matrixWorld);raster(o,mat,world,i)}}
     else raster(o,mat,o.matrixWorld)
   }
   context.putImageData(frame,0,0);
   context.save();context.globalCompositeOperation='lighter';
   for(const v of scene.userData.lamps||[]){
     const p=new T.Vector3(v.x,v.y,v.z).project(camera);
     if(p.z<0||p.z>=1||abs(p.x)>=1||abs(p.y)>=1)continue;
     const d=eye.distanceTo(v),x=(p.x+1)*w*.5,y=(1-p.y)*h*.5;
     if(d>60||zs[floor(x)+floor(y)*w]>1.36/d)continue;
     const r=min(h*.29,f*2.1/d),g=context.createRadialGradient(x,y,0,x,y,r);
     g.addColorStop(0,'rgba(255,142,44,.76)');g.addColorStop(.3,'rgba(241,84,12,.21)');g.addColorStop(1,'rgba(235,91,12,0)');
     context.fillStyle=g;context.fillRect(x-r,y-r,r*2,r*2)
   }
   context.restore()
 }
 return {render,setSize,isLite:true};
}
