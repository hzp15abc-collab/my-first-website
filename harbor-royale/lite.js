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
     if(cv){const n=original/4*cs;r*=cv[n];g*=cv[n+1];bv*=cv[n+2]}
     if(ns){
       const s=original*.75,f=area*flip>0&&mat.side===2?-1:1,nx=ns[s]*f,ny=ns[s+1]*f,nz=ns[s+2]*f,scale=sqrt(normal[0]**2+normal[1]**2+normal[2]**2)||1;
       const lam=max(0,min(1,(a*nx+b*ny+k*nz)/scale)),sky=.56+.36*max(-1,min(1,(nx*normal[1]+ny*normal[4]+nz*normal[7])/scale));
       r=r*(hemi[0]*sky+sun[0]*lam)+er;g=g*(hemi[1]*sky+sun[1]*lam)+eg;bv=bv*(hemi[2]*sky+sun[2]*lam)+eb;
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
   const rgb=fc.clone().convertLinearToSRGB();
   const dir=camera.getWorldDirection(new T.Vector3()),vert=2*Math.tan(camera.fov*Math.PI/360);
   const horizon=.5+dir.y/vert;
   const solar=new T.Vector3(50,22,114).normalize().multiplyScalar(260).add(camera.position).project(camera);
   const yy=(1-solar.y)*h*.5,xx=(1+solar.x)*w*.5,radius=h*.067;
   const ramp=[[249,156,125],[251,133,128],[170,102,169],[79,68,153],[32,37,102]];
   for(let y=0;y<h;y++){
     const u=min(3.99,max(0,(horizon-y/h)*vert*4.2)),a=ramp[floor(u)],z=ramp[floor(u)+1],k=u-floor(u);
     const r=a[0]+(z[0]-a[0])*k,g=a[1]+(z[1]-a[1])*k,b=a[2]+(z[2]-a[2])*k;
     buf.fill(0xff000000|(b<<16)|(g<<8)|r,y*w,(y+1)*w)
   }
   if(solar.z<1&&solar.z>0)for(let y=max(0,floor(yy-radius));y<min(h,yy+radius);y++){
      const span=sqrt(max(0,radius**2-(y-yy)**2));
      if(xx+span>0&&xx-span<w)buf.fill(0xffb3f8ff,y*w+max(0,floor(xx-span)),y*w+min(w,ceil(xx+span)))
   }
   let queue=[],glass=[];
   dx=-.36;dy=.86;dz=.37;
   scene.traverseVisible(o=>{
     if(o.isDirectionalLight){const d=o.position.clone().normalize();dx=d.x;dy=d.y;dz=d.z;sun=o.color.toArray().map(u=>u*o.intensity/Math.PI)}
     if(o.isHemisphereLight)hemi=o.color.toArray().map(u=>u*o.intensity/Math.PI);
     if(!o.isMesh||o.userData.noLite||o.frustumCulled&&!frustum.intersectsObject(o))return;
     (o.material.transparent?glass:queue).push(o)
   });
   for(const list of [queue,glass])for(const o of list){
     const mat=Array.isArray(o.material)?o.material[0]:o.material;
     if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,world);world.premultiply(o.matrixWorld);raster(o,mat,world,i)}}
     else raster(o,mat,o.matrixWorld)
   }
   context.putImageData(frame,0,0)
 }
 return {render,setSize,isLite:true};
}
