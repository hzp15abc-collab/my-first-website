// The Sunken City. World-space stonework, decorative metalwork and living reef.
import * as T from './three.module.js';
const { PI, sin, cos, abs, floor, ceil, round, min, max, hypot } = Math, TAU = PI * 2;
const schemes = [
  null,
  // tile • trim • body • rock • distance • tower • light • dark frond • leaf • fan • bud • sponge
  [0x589598,0x95dfd5,0x20546b,0x12304e,0x285875,0x478495,0x56ffe1,0x107272,0x4debb1,0xff5762,0xff9b5b,0xffce66],
  [0x6371a7,0xb7acfc,0x384771,0x211e4a,0x37466f,0x635e9a,0x6be5ff,0x2e739d,0x68cffa,0xdf64cb,0xffadd4,0x909aff],
  [0x8b6166,0xe7a676,0x583441,0x321b3d,0x432640,0x96505b,0xff8041,0x853650,0xfa5b4e,0xff593a,0xffca61,0xffca69]
];

export function environment(stage,pads) {
  const root = new T.Group(), occluders = [], bins = [], plants = [], shoal = [], clock = {value:0};
  root.name = 'Sunken city';
  let seed = 174551 + stage * 7793;
  const rng = (a=0,b=1) => a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const color = hex => new T.Color(hex);
  const [tile,trim,body,rock,distance,tower,light,kelp,leaf,fan,bud,sponge] = schemes[stage].map(color);
  const gold=color(0xf4bf68), ochre=color(0x966644), sand=color(0xffedae);
  const scale=(c,f)=>c.clone().multiplyScalar(f), mix=(c,b,f)=>c.clone().lerp(b,f);
  const surface = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const luminous = new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const land = surface.clone();

  // Tileable mineral washes. Smaller striations disappear into the mip chain
  // rather than shimmering as the camera runs over them.
  function patina(){
    const size=256,mask=size-1;
    const coat=new Uint8ClampedArray(size*size*4);
    coat.fill(255);
    for(let i=0;i<coat.length;i+=4)coat[i]=coat[i+1]=coat[i+2]=rng(220,232);
    for(let i=0;i<2800;i++){
      const width=i<300?rng(8,33):rng(1,9),h=rng(.3,.48)*width;
      const x0=floor(rng(0,size)),z0=floor(rng(0,size)),r=rng(-.46,.37);
      const shade=rng(-26,24),tint=rng(-5,7);
      for(let x=-floor(width);x<=width;x++){
        const depth=h*(1-abs(x)/width),cz=round(z0+x*r);
        for(let z=-floor(depth);z<=depth;z++){
          const j=4*(((cz+z)&mask)*size+((x0+x)&mask));
          const f=(1-abs(z)/(depth+.2))*(1-abs(x)/(width+.2));
          coat[j]+=f*(shade+tint);coat[j+1]+=f*shade;coat[j+2]+=f*(shade-tint)
        }
      }
    }
    const tex=new T.DataTexture(new Uint8Array(coat.buffer),size,size);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;
    tex.generateMipmaps=tex.needsUpdate=true;
    return tex
  }

  // Keep the camera-facing detail in its own unlit pass only on the near reef.
  // Architectural highlights use bright vertex colours in the stonework pass.
  let solids,shine;
  function begin(){solids={p:[],c:[]};shine={p:[],c:[]}}
  function emit(name,range=90,isLand=false,obstacle=null){
    let piece;
    if(!name.startsWith('Coral')&&shine.p.length){
      for(let i=0;i<shine.p.length;i++){
        solids.p.push(shine.p[i]);solids.c.push(1.87*shine.c[i])
      }
      shine.p.length=0;
    }
    for(const batch of [solids,shine]){
      if(!batch.p.length)continue;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
      if(isLand){
        const uv=new Float32Array(2*batch.p.length/3);
        for(let i=0,j=0;i<batch.p.length;i+=3){
          uv[j++]=batch.p[i]*.209;uv[j++]=batch.p[i+2]*.237
        }
        geo.setAttribute('uv',new T.BufferAttribute(uv,2))
      }
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,batch===shine?luminous:isLand?land:surface);
      if(batch.clumps){
        const attr=geo.attributes.position;
        attr.setUsage(T.DynamicDrawUsage);
        plants.push({attr,rest:attr.array.slice(),clumps:batch.clumps})
      }
      mesh.name=name+(batch===shine?' • glow':''); mesh.receiveShadow=isLand;
      if(!piece){piece=new T.Group();piece.name=name;root.add(piece)}
      piece.add(mesh);
    }
    if(!piece)return;
    const sphere=new T.Box3().setFromObject(piece).getBoundingSphere(new T.Sphere());
    bins.push({piece,range,sphere,obstacle});
    if(obstacle)occluders.push(piece);
  }
  function pt(buf,a,c){buf.p.push(a[0],a[1],a[2]);buf.c.push(c.r,c.g,c.b)}
  function tri(a,b,c,c1,c2=c1,c3=c1,buf=solids){pt(buf,a,c1);pt(buf,b,c2);pt(buf,c,c3)}
  function quad(a,b,c,d,col,top=col,buf=solids){
    tri(a,b,d,col,top,col,buf);tri(d,b,c,col,top,top,buf)
  }
  function band(a,b,c1,c2=c1,buf=solids){
    for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(a[i],b[i],b[j],a[j],c1,c2,buf)}
  }
  function cap(r,c,buf=solids){for(let i=2;i<r.length;i++)tri(r[0],r[i],r[i-1],c,c,c,buf)}
  function box(x,y,z,w,h,d,c,top=c,buf=solids){
    const a=w*.5,b=d*.5;
    const q=yy=>[[x-a,yy,z-b],[x+a,yy,z-b],[x+a,yy,z+b],[x-a,yy,z+b]];
    const r=q(y+h);band(q(y),r,c,top,buf);cap(r,top,buf)
  }
  function circ(x,y,z,r,n,ang=0,ry=r){
    return Array.from({length:n},(_,i)=>[x+cos(ang+TAU*i/n)*r,y,z+sin(ang+TAU*i/n)*ry])
  }
  function drum(x,y,z,r,h,r2,c,c2=c,n=8,buf=solids,angle=PI/8){
    const a=circ(x,y,z,r,n,angle),b=circ(x,y+h,z,r2,n,angle);
    if(r2<.001){
      for(let i=0;i<n;i++)tri(a[i],b[i],a[(i+1)%n],c,c2,c,buf)
    }else{band(a,b,c,c2,buf);cap(b,c2,buf)}
  }
  function stem(a,b,ra,rb,c1,c2,n=4,buf=solids){
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    const u=new T.Vector3(abs(axis.y)>.91?1:0,abs(axis.y)>.91?0:1,0).cross(axis).normalize();
    const v=u.clone().cross(axis);
    const A=[],B=[];
    for(let j=0;j<n;j++){
      const q=TAU*j/n,k=u.clone().multiplyScalar(cos(q)).addScaledVector(v,sin(q));
      A.push([a[0]+k.x*ra,a[1]+k.y*ra,a[2]+k.z*ra]);
      B.push([b[0]+k.x*rb,b[1]+k.y*rb,b[2]+k.z*rb]);
    }
    band(A,B,c1,c2,buf); cap(B,c2,buf);
  }
  function strip(x1,z1,x2,z2,y,width,c,buf=solids){
    const len=hypot(x2-x1,z2-z1)||1, dx=(z1-z2)*width/(len*2),dz=(x2-x1)*width/(len*2);
    quad([x1-dx,y,z1-dz],[x1+dx,y,z1+dz],[x2+dx,y,z2+dz],[x2-dx,y,z2-dz],c,c,buf)
  }
  // Tessellated compass rose at each landing. The longest blade aims at the next island.
  function rose(x,y,z,r,angle){
    function vec(a,f,lift=0){return [x+sin(a)*f*r,y+lift,z-cos(a)*f*r]}
    for(let i=0;i<40;i++){
      let a=i*TAU/40,b=a+.153;
      quad(vec(a,.925),vec(b,.925),vec(b,1),vec(a,1),body,body);
      if(i%10!==0)quad(vec(a,.943,.003),vec(b,.943,.003),vec(b,.97,.003),vec(a,.97,.003),gold,gold);
      if(i%5!==0){
        const s=i%2?.826:.786;
        tri(vec(a-.022,.907),vec(a+.022,.907),vec(a,s),trim)
      }
      if(i%5===0) {
        let q=a+angle, l=i===0?1.19:i%10===0?.86:.60;
        const head=vec(q,l),heel=vec(q,.20);
        tri(head,vec(q-.21,.42),heel,i===0?gold:trim);
        tri(head,heel,vec(q+.21,.42),i===0?sand:body);
      }
    }
    cap(circ(x,y+.004,z,.23*r,8),body);cap(circ(x,y+.009,z,.13*r,4),gold)
  }
  function landing(p,i){
    const {x,y,z,w,d}=p, X=x-w/2,Z=z-d/2;
    begin();
    box(x,y-.77,z,w,.707,d,rock,body);
    box(x,y-.60,z,w+.08,.09,d+.08,ochre,gold);
    box(x,y-.43,z,w+.14,.32,d+.14,body,trim);
    const nx=max(2,round(w/1.65)),nz=max(2,round(d/1.38));
    const gw=w/nx,gd=d/nz;
    for(let j=0;j<nz;j++)for(let k=0;k<nx;k++){
      const x0=X+gw*k+.012,x1=x0+gw-.024,z0=Z+gd*j+.012,z1=z0+gd-.024;
      const l=rng(.025,.14), e=rng(.03,.20);
      const rail=min(k,nx-1-k),edge=!rail||j===0||j===nz-1;
      const stain=sin((z1+x0)*.87)+.68*cos((x1-2*z0)*1.31);
      const v=scale(mix(tile,trim,rng(.04,.14)+stain*.03),rng(.85,1.06)*(edge?.63:rail===1?.83:1)),hl=scale(v,1.14);
      const q=[[x0+l,y,z0],[x1,y,z0],[x1,y,z1-e],[x1-e,y,z1],[x0,y,z1],[x0,y,z0+l]];
      const C=[(x0+x1)/2,y,(z0+z1)/2];
      for(let k=0;k<6;k++){
        const a=q[k],b=q[(k+1)%6],v1=k<2?hl:v;
        tri(C,b,a,hl,v1,scale(v,.88));
        const lower=([u,h,v])=>[u+Math.sign(u-C[0])*.01,h-.055,v+Math.sign(v-C[2])*.01];
        quad(lower(a),a,b,lower(b),body,v1);
      }
      if(rng()<.39){
        const a=x0+l,b=z0+.02;
        const J=[a+rng(.1,.44),y+.003,b+.18],K=[a+.28,y+.003,b+.21];
        tri([a,y+.003,b],K,J,scale(v,.54));
        tri(J,K,[a+rng(.23,.6),y+.003,b+.34],v,scale(v,.70),body)
      }
      if(!rail&&nx>3){
        // Recessed scallop in the kerb stones, lighter on their worn inner rim.
        const u=k===0?1:-1,xx=(k===0?x0:x1)+.55*u,zz=(z0+z1)*.5;
        const A=[xx,y+.004,zz],B=[xx+.61*u,y+.004,zz],C=[xx+.31*u,y+.004,zz-.31],D=[xx+.31*u,y+.004,zz+.31];
        tri(A,C,B,body);tri(A,B,D,scale(body,1.25));
        cap(circ(xx+.32*u,y+.006,zz,.15,4),trim);
      }
    }
    for(const side of [-1,1]){
      for(const mul of [1,0]){
        const sign=1-mul;
        const a=x+side*(w/2-.25)*mul,b=z+side*(d/2-.25)*sign;
        const dx=(w/2-.18)*sign,dz=(d/2-.18)*mul;
        strip(a-dx,b-dz,a+dx,b+dz,y+.008,.32,body);
        strip(a-dx,b-dz,a+dx,b+dz,y+.009,.224,trim);
        strip(a-dx,b-dz,a+dx,b+dz,y+.010,.159,body);
        strip(a-dx,b-dz,a+dx,b+dz,y+.012,.053,gold);
        const n=max(2,floor((dx+dz)*1.28));
        for(let h=0;h<=n;h++){
          const t=2*h/n-1, cx=a+t*dx,cz=b+t*dz;
          cap(circ(cx,y+.016,cz,.205,4),ochre);
          cap(circ(cx,y+.018,cz,.142,4),sand);
          cap(circ(cx,y+.02,cz,.081,4),light,shine);
        }
      }
    }
    const next=!p.side && !pads[i+1]?.side ? pads[i+1] : null;
    const r=min(2.28,w*.244,d*.22);
    if(r>.9)rose(x,y+.014,z,r,next?Math.atan2(next.x-x,z-next.z):0);
    if(next&&d>=6) {
      const end=z-d*.5+.66;
      const tx=x+max(-w*.5+.9,min(w*.5-.9,(next.x-x)*(d*.5)/max(1,z-next.z)));
      const dx=tx-x,dz=end-z,len=hypot(dx,dz);
      for(let sign of [-1,1]){
        const offX=sign*dz/len*.14,offZ=-sign*dx/len*.14;
        if(len>r*1.25){
          strip(x+dx/len*r*1.2+offX,z+dz/len*r*1.2+offZ,tx+offX,end+offZ,y+.023,.05,gold);
          const tail=[tx+3*offX-.57*dx/len,y+.024,end+3*offZ-.57*dz/len];
          tri([tx+.13*dx/len,y+.024,end+.13*dz/len],tail,[tx-.14*dx/len,y+.024,end-.14*dz/len],sand)
        }
      }
    }
    const base=circ(x,y-.69,z,w*.695,12,PI/12,d*.695);
    for(let j=0;j<12;j++){
      const a=PI/12+j*TAU/12;
      base[j][0]=x+max(-w/2+.05,min(w/2-.05,cos(a)*w*.74));
      base[j][2]=z+max(-d/2+.05,min(d/2-.05,sin(a)*d*.74));
    }
    const middle=base.map(([a,b,c])=>[x+rng(.75,1.03)*(a-x),b-rng(1,2.6),z+rng(.75,1.03)*(c-z)]);
    const low=middle.map(([a,b,c])=>[x+(a-x)*.5,b-rng(2,5.8),z+(c-z)*.55]);
    band(base,middle,body,rock);band(middle,low,rock,scale(rock,.5));
    for(const s of [-1,1])for(let j=0;j<5;j++){
      const cx=x+s*(w*.45-rng(.08,.6)),cz=z+rng(-.4,.4)*d;
      drum(cx,y-.65,cz,.35+rng()*.64,-rng(2.7,5),.01,body,rock,5)
    }
    emit('Terrace '+i,64,true)
  }
  // Two-sided leaves catch the blue rim from either direction in the orbit camera.
  function fronds(x,y,z,H,n){
    for(let i=0;i<n;i++){
      const a=TAU*i/n+rng(-.2,.2),h=H*rng(.43,1.21),w=H*rng(.045,.15),u=cos(a),v=sin(a),b=h*rng(.36,1);
      const foot=[x+u*b*.07,y,z+v*b*.07],tip=[x+u*b,y+h,z+v*b];
      const mx=x+u*b*.48,mz=z+v*b*.48;
      const l=[mx-v*w,y+h*.58,mz+u*w],r=[mx+v*w,y+h*.58,mz-u*w],m=[mx+u*w*.4,y+h*.64,mz+v*w*.4];
      const shade=scale(kelp,rng(.52,1)),azure=mix(kelp,leaf,rng(.32,.7));
      tri(foot,l,m,shade,kelp,azure);tri(l,tip,m,kelp,leaf,azure);
      tri(foot,m,r,rock,kelp,shade);tri(m,tip,r,kelp,light,kelp)
    }
  }
  function coral(x,y,z,H){
    const a=rng(.3,1.2),u=cos(a),v=sin(a);
    const at=(r,b,g)=>[x+H*(u*r-v*g),y+H*b,z+H*(v*r+u*g)];
    const mid=at(.07,.40,0),top=at(.01,.76,0);
    const low=mix(fan,rock,.52);
    stem(at(0,0,0),mid,.112*H,.075*H,low,fan,5);
    stem(mid,top,.08*H,.051*H,fan,bud);
    for(let i=0;i<5;i++){
      const s=i%2?1:-1;
      const foot=i<2?mid:top, f=i<2?.52:.88;
      const m=at(s*rng(.13,.43),f,rng(-.16,.16));
      const tip=[m[0]+rng(-.16,.16)*H,m[1]+rng(.11,.32)*H,m[2]+rng(-.16,.16)*H];
      stem(foot,m,.057*H,.046*H,fan,fan);
      stem(m,tip,.047*H,.034*H,fan,bud);
      if(i<3)stem(m,[m[0]+.12*s*H,m[1]+.13*H,m[2]+.13*s*H],.045*H,.02*H,fan,sand,3);
      drum(...tip,.05*H,.067*H,.01,bud,sand,4,shine)
    }
  }
  function tubes(x,y,z,h){
    for(let k=0;k<4;k++){
      const a=k*1.61,X=x+cos(a)*.17*h,Z=z+sin(a)*.17*h,H=rng(.34,.73)*h,R=rng(.08,.153)*h;
      if(stage===3){
        drum(X,y,Z,R,H,.77*R,rock,fan,5);
        drum(X,y+H,Z,.77*R,H*.4,0,fan,sand,5,shine)
      }else{
        drum(X,y,Z,R*.46,H,R,mix(body,sponge,.35),sponge,6);
        cap(circ(X,y+H+.006,Z,R*.64,6,PI/8),mix(rock,sponge,.16));
      }
    }
  }
  function reef(x,y,z,h){
    for(let j=0;j<4;j++){
      const a=x+rng(-.5,.5)*h,b=z+rng(-.52,.52)*h,r=rng(.16,.38)*h;
      drum(a,y-.12,b,r,r,.58*r,rock,kelp,5);fronds(a,y,b,h*rng(.47,.88),8)
    }
    coral(x,y,z,h*1.16);
    tubes(x+.28*h,y,z-.32*h,.9*h)
  }
  function column(x,y,z,H,w){
    begin();
    const drumAt=(a,dh,r1,r2,c,c2=c,n=8)=>drum(x,y+a,z,r1*w,dh,r2*w,c,c2,n);
    drumAt(-1.45,1.56,1.24,1.14,rock,body);
    drumAt(.1,.18,1.24,1.05,body,trim);drumAt(.28,.13,.98,.96,ochre,gold);
    drumAt(.41,.39,.93,.65,body,tower);
    drumAt(.8,H-.8,.64,.49,body,tower,12);
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      stem([x+w*.60*cos(a),y+.8,z+w*.60*sin(a)],[x+w*.49*cos(a),y+H,z+w*.49*sin(a)],
           w*.043,w*.018,body,trim,3)
    }
    drumAt(1.06,.095,.686,.68,ochre,gold);
    drumAt(H-.21,.16,.58,.63,ochre,gold);
    drumAt(H,.37,.63,1.10,tower,trim);
    drumAt(H+.36,.23,1.09,1.03,body,tower);
    drumAt(H+.59,.07,1.14,1.14,gold,sand);
    if(H>3){
      for(let j=0;j<4;j++){
        const a=j*PI/2;
        drum(x+w*.79*cos(a),y+H+.66,z+w*.79*sin(a),w*.18,.75,0,gold,trim,4)
      }
      drum(x,y+H+.66,z,w*.51,.32,w*.32,ochre,gold,8);
      drum(x,y+H+.98,z,w*.33,.92,0,light,sand,6,shine);
      for(let j=0;j<7;j++){
        const a=j*.92,X=x+w*cos(a),Z=z+w*sin(a);
        stem([X,y+H+.61,Z],[X+w*.22,y+H-rng(.05,1.65),Z+w*.21],.087,.01,kelp,leaf,3)
      }
    }else fronds(x,y+H+.64,z,.72,9);
    emit('Lantern pillar',44,false,{x,z,r:w*1.4,y:y+H+2})
  }
  function gardens(p,i){
    const {x,y,z,w,d}=p;
    begin();
    // Remember each tuft's bounds within the combined buffer. When a close
    // camera passes over it the tuft folds flat without hiding the whole bed.
    const tuft=(x,z,r,build)=>{
      const a=solids.p.length,b=shine.p.length;
      build();
      for(const [buf,start] of [[solids,a],[shine,b]]){
        if(buf.p.length===start)continue;
        (buf.clumps??=[]).push({x,y,z,r,start:start+1,end:buf.p.length,scale:1})
      }
    };
    let columns=[];
    for(const s of [-1,1]){
      let X=x+s*w*.5, count=ceil(d/4.3);
      for(let j=0;j<count;j++){
        const Z=z-d/2+(j+.48+rng(-.13,.13))*d/count;
        const neighbor=pads.some(q=>q!==p&&abs(q.x-X)<q.w/2+2.5&&abs(q.z-Z)<q.d/2+1.8);
        if(neighbor)continue;
        if(j%2===0){
          const h=rng(.88,1.68);
          tuft(X,Z,1.26*h,()=>reef(X-s*.15,y,Z,h));
          if(j===0||j===count-1){
            if(!p.side||rng()<.3)columns.push([X+s*.73,y-.14,Z-.3,j?rng(1.44,3.9):rng(4.1,6.7),rng(.62,.87)])
          }
        }else{
          tuft(X,Z,1.6,()=>{
            fronds(X-s*.2,y,Z,rng(.65,1.12),11);
            if(rng()<.52)tubes(X-s*.44,y,Z,.76);
            if(rng()<.68)coral(X-.3*s,y,Z-.6,rng(.74,1.28));
          })
        }
        for(let k=0;k<4;k++){
          const zz=Z+rng(-1.25,1.25),xx=X+s*rng(.09,.17);
          stem([xx,y,zz],[xx+s*.08,y-rng(.48,2.4),zz+.21],rng(.076,.16),.017,leaf,kelp,3)
        }
      }
    }
    // Frame arenas and the start behind the player without blocking the central course.
    if(!p.side&&(i===0||!pads[i+1]||pads[i+1].side)){
      for(const s of [-1,1])for(let k=0;k<2;k++){
        const X=x+w*s*(.22+.19*k),Z=z+(i===0?1:-1)*(d*.5-.28);
        tuft(X,Z,1.7,()=>reef(X,y,Z,rng(.61,1.29)))
      }
    }
    emit('Coral garden '+i,32);
    for(const data of columns)column(...data)
  }
  // Receding colonnades are true hollow arches with a continuous intrados.
  function arch(x,z,ux,uz,len,y,rise,width,c,segments=8){
    const at=(d,b,f)=>[x+ux*d-uz*f,b,z+uz*d+ux*f];
    const depth=width/2;
    const seg=(t,inner,f)=>{
      const r=len*.5-(inner?width*.33:0);
      return at(len*.5-r*cos(t),y+(inner?rise:rise+width*.41)*sin(t),f)
    };
    let i0=seg(0,1,-depth),i1=seg(0,1,depth),o0=seg(0,0,-depth),o1=seg(0,0,depth);
    for(let j=1;j<=segments;j++){
      const a=PI*j/segments,b=j%3===0?scale(c,1.15):c;
      const u=seg(a,1,-depth),v=seg(a,1,depth),w=seg(a,0,-depth),q=seg(a,0,depth);
      quad(i0,o0,w,u,c,b);quad(i1,o1,q,v,c,b);quad(i0,u,v,i1,rock,c);quad(o0,w,q,o1,c,b);
      i0=u;i1=v;o0=w;o1=q;
    }
  }
  function colonnade(x,z,X,Z,n,level,rise,width){
    const dx=X-x,dz=Z-z,len=hypot(dx,dz),ux=dx/len,uz=dz/len,d=len/n;
    begin();
    for(let j=0;j<=n;j++){
      const cx=x+ux*d*j,cz=z+uz*d*j;
      const height=level+rise;
      const broken=rng()<.14&&j>1&&j<n-1;
      const top=broken?level-rng(1,4):height+width;
      drum(cx,-22,cz,1.48*width,top+22,.64*width,rock,distance,6);
      drum(cx,top-.51,cz,.81*width,.54,.98*width,distance,tower,6);
      if(broken)continue;
      if(rng()<.4)drum(cx,top,cz,.47*width,rng(.5,3.7),.13*width,distance,tower,6);
      if(j===n)break;
      arch(cx,cz,ux,uz,d,level,rise,width,distance);
      const right=height+width*.55;
      const a=[cx,right,cz],b=[cx+ux*d,right,cz+uz*d];
      stem(a,b,.82*width,.82*width,distance,tower,4);
      if(j%3===0)fronds(cx,right,cz,width*1.86,6);
      if(stage===3&&j%3===1){
        const xx=cx+uz*width*.75,zz=cz-ux*width*.75;
        stem([xx,right,zz],[xx,-15,zz],.29,.59,light,fan,4,shine)
      }
    }
    emit('Arcade',80)
  }
  // A ceremonial span over the middle landing. The pendant crest, repeated
  // voussoirs and pilaster capitals use the same palette as the compass rose.
  function greatSpan(z){
    const half=16.6, height=3.8, rise=4.62, width=1.55, crest=height+rise;
    begin();
    arch(-half,z,1,0,2*half,height,rise,width,body,24);
    for(let s of [-1,1]){
      const x=s*half;
      drum(x,-19,z,2.27,height+19,1.16,rock,distance,8);
      drum(x,height-1.38,z,1.18,1.18,1.62,body,tower);
      drum(x,height-.22,z,1.68,.29,1.63,ochre,gold);
      drum(x,height,z,1.69,.88,1.23,body,tower);
      drum(x,height+.85,z,1.23,3.79,.78,body,distance);
      drum(x,height+4.35,z,1.11,.57,1.31,tower,trim);
      drum(x,height+4.88,z,.74,1.77,.01,tower,gold);
      for(let j=0;j<12;j++){
        const a=j*PI/24,b=(j+1)*PI/24;
        function v(angle,bias,depth){return [x*cos(angle),height+rise*sin(angle)+bias,z+depth]}
        for(const d of [-.81,.81]){
          stem(v(a,.36,d),v(b,.36,d),.082,.082,ochre,gold,4);
          if(j%2!==0)continue;
          stem(v(a,.01,d),v(a,.64,d),.13,.20,tower,trim,4)
        }
        if(j%2===0)fronds(x*cos(a),height+rise*sin(a)+.38,z,rng(.6,1.31),8);
        if(j===3||j===7||j===9){
          const a1=v(a,-.03,0),l=.48+.35*(j===3?2:1);
          stem(a1,v(a,-l,0),.041,.041,gold,ochre);
          drum(a1[0],a1[1]-l,z,.22,-.52,0,light,sand,4,shine)
        }
      }
    }
    const n=stage===2?24:8;
    const ring=(r,base,depth)=>Array.from({length:n},(_,i)=>[sin(i*TAU/n)*r,base+cos(i*TAU/n)*r,z+depth]);
    for(const s of [-1,1]){
      const a=ring(1.18,crest+.18,s*1),b=ring(.92,crest+.18,s*1.14);
      band(a,b,ochre,gold);cap(b,body);
      const c=ring(.73,crest+.18,s*1.19);
      band(c,ring(.66,crest+.18,s*1.23),trim,sand);
      const u=ring(.46,crest+.18,s*1.23),j=n/4;
      for(let i=0;i<4;i++)tri(u[i*j],u[(i+1)*j%n],[0,crest+.18,z+s*1.52],i%2?light:leaf,light,sand,shine);
    }
    emit('Tidal span',74,false,{x:0,z,half,y:crest+2.4})
  }
  function moonJellies(){
    const pearl=color(0xf5fff9),pink=color(0xff9edb);
    const silk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,
      transparent:true,opacity:.71,depthWrite:false,forceSinglePass:true});
    function bell(x,y,z,r,c){
      const n=16;
      const brim=circ(x,y,z,r,n),waist=circ(x,y+.46*r,z,.86*r,n),tip=circ(x,y+.74*r,z,.4*r,n);
      const skirt=circ(x,y-.07*r,z,r*.94,n);
      for(let j=0;j<n;j+=2)skirt[j][1]-=.19*r;
      band(skirt,brim,c,pearl);band(brim,waist,c,c);band(waist,tip,c,pearl);cap(tip,pearl);
      drum(x,y-.08*r,z,.42*r,-.32*r,0,pearl,c);
      for(let i=0;i<6;i++){
        const phase=i*1.07,h=r*rng(1.21,2.23);
        const pos=t=>[x+r*(.69*cos(phase)+.24*t*sin(t*7+phase)),y-.03*r-h*t,z+r*(.68*sin(phase)+.21*t)];
        for(let j=0;j<6;j++){
          const t=j/6,thick=r*(.09-.075*t);
          stem(pos(t),pos(t+1/6),thick,thick*.84,j%2?c:pearl,c,3)
        }
      }
    }
    for(let i=0;i<6;i++){
      const s=i%2?1:-1;
      begin();
      bell(0,0,0,1.37,s<0?light:pink);
      bell(-s*2.65,-1.62,1.43,.59,s>0?light:pink);
      bell(s*2.11,1.52,-1.25,.72,light);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(solids.p,3));
      g.setAttribute('color',new T.Float32BufferAttribute(solids.c,3));
      const obj=new T.Mesh(g,silk);
      obj.name='Moon jellies';root.add(obj);
      const z=-22-i*12,edge=max(...pads.filter(p=>abs(z-p.z)<p.d/2+8).map(p=>s*p.x+p.w/2),7);
      shoal.push({obj,x:s*(edge+9.9),z,y:rng(2.7,5.4),phase:i*2.33})
    }
  }
  function palace(x,z,y,r,spire){
    const n=8,main=r>2.7;
    drum(x,-26,z,r*1.35,26+y,r,rock,distance,n);
    drum(x,y-.73,z,r*1.24,.64,r*1.17,distance,tower,n);
    const roof=y+r*.96;
    if(main){
      for(let k=0;k<n;k++){
        const a=(2*k+1)*PI/n;
        const X=x+cos(a)*r*.92,Z=z+sin(a)*r*.92;
        drum(X,y-.2,Z,r*.12,r*1.12,r*.085,distance,tower,5)
      }
      drum(x,y,z,r*.48,r,.48*r,distance,tower,n)
    }else drum(x,y,z,r*.9,r,.72*r,distance,tower,n);
    drum(x,roof-.2,z,r*1.14,.38,r*1.06,distance,tower,n);
    if(stage===3){
      for(let j=0;j<3;j++)drum(x,roof+r*.25*j,z,r*(1.04-j*.24),r*.25,r*(.91-j*.24),tower,distance,4)
    }else{
      drum(x,roof,z,r,.50*r,.83*r,tower,distance,10);
      drum(x,roof+.5*r,z,.83*r,.36*r,.44*r,distance,tower,10);
      drum(x,roof+.86*r,z,.44*r,.08*r,.32*r,distance,tower,10)
    }
    drum(x,roof+.73*r,z,.27*r,spire*r,.015,tower,trim,6);
    if(main)drum(x,roof+.60*r+spire*r,z,.31,.89,0,light,sand,5,shine)
  }
  function skyline(){
    const front=min(...pads.map(p=>p.z-p.d/2)),back=max(...pads.map(p=>p.z+p.d/2));
    const line=front-13;
    for(const s of [-1,1]){
      // Leave an orbit corridor behind the side landings and the boss platform.
      function shore(z,reach){
        return max(...pads.map(p=>s*p.x+p.w/2-max(0,abs(p.z-z)-p.d/2-reach)))
      }
      const run=back-front+52;
      for(let j=0;j<ceil(run/28);j++){
        begin();
        for(let k=0;k<4;k++){
          const z=back+21-j*28-k*7+rng(-3.5,3.5);
          const x=s*max(shore(z,8)+14,rng(24,37)),r=rng(1.4,4.8),y=rng(-10,10);
          drum(x,-27,z,r*2.4,21+y,r*1.17,rock,distance,7);
          palace(x,z,y,r,stage===3?1.9:stage===2?1.4:.85);
          if(k%2===0)palace(x+s*rng(5,7),z+1.3,y+rng(-3,6),r*.68,1.44)
        }
        for(let k=0;k<12;k++){
          const z=back+20-j*28-rng(0,28),x=s*max(shore(z,7)+11,rng(18,27));
          const r=rng(1.2,4.2),h=rng(-10,3);
          drum(x,-21,z,r*1.53,21+h,r*.52,rock,body,6);
          drum(x,h,z,r*.53,rng(1,4),.02,body,distance,6)
        }
        emit('Citadel',75)
      }
      const n=ceil(run/35);
      for(let j=0;j<n;j++){
        const Z=back+15-run*j/n;
        const offset=i=>s*max(shore(back+15-run*i/n,run*.65/n)+9,(stage===2?18:19)+cos(i)*1.7);
        colonnade(offset(j),Z,offset(j+1),Z-run/n,3,rng(-4,2)+s*1.8,rng(3.6,6),1.24);
      }
      for(const end of [line,back+19]){
        begin();
        for(let j=0;j<4;j++)palace(s*(5.6+j*7),end+(end<0?-1:1)*rng(4,13),rng(-5,8),rng(1.6,4.34),rng(.9,1.84));
        emit('Horizon',82)
      }
    }
    colonnade(-27,line,27,line,5,-2.4,5.1,1.4);
    colonnade(-29,back+17,29,back+17,5,-1,5,1.5);
    begin();
    palace(0,line-16,9,6.4,stage===3?1.68:.85);
    for(let s of [-1,1])palace(s*9,line-13,6.8,2.2,1.45);
    emit('High temple',95);
    begin();
    // Deep floor seen only from elevated views. Radially faceted, no gameplay collision.
    for(let i=0;i<42;i++){
      const x=rng(-28,28),z=rng(front-12,back+9),r=rng(1,4);
      drum(x,-24,z,r*1.55,rng(5,15),.2,rock,distance,5)
    }
    box(0,-25,(back+front)/2,184,1,back-front+140,rock,rock);
    emit('Trench',120)
  }
  for(let i=0;i<pads.length;i++){landing(pads[i],i);gardens(pads[i],i)}
  skyline();
  if(pads.length>1)greatSpan(-33.5);
  if(stage===2&&pads.length>1)moonJellies();
  land.map=patina();
  land.addEventListener('dispose',()=>land.map.dispose());

  // Blue caustic threads are deliberately low-contrast to keep the reticle and collectible paths clear.
  land.onBeforeCompile=program=>{
    program.uniforms.seaClock=clock;
    program.vertexShader='varying vec3 reefPos;\n'+program.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n reefPos = position;');
    program.fragmentShader='varying vec3 reefPos;\nuniform float seaClock;\n'+program.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 seaUV = reefPos.xz * 1.85;
      vec2 seaA = seaUV + 0.6 * sin(seaUV.yx * 0.78 + vec2(seaClock*.37, -seaClock*.28));
      vec2 seaB = sin(seaA + vec2(seaClock*.39,-seaClock*.41));
      float waveNet = abs(seaB.x + seaB.y + .35 * sin(seaUV.y*.45 + seaClock*.6));
      float web = (1.-smoothstep(.01,.16,waveNet))*.16 + .097*seaB.x*seaB.y;
      diffuseColor.rgb *= 1.115 + web * smoothstep(-.6,.0,reefPos.y);
    `);
  };
  function update(t,dt,camera,target){
    clock.value=t;
    if(!camera)return;
    const pos=camera.position||camera;
    for(const {obj,x,y,z,phase} of shoal){
      obj.visible=hypot(x-pos.x,z-pos.z)<48;
      if(!obj.visible)continue;
      const a=t*.8+phase,k=sin(a*2.6);
      obj.position.set(x+.52*cos(a*.9),y+.59*sin(a)+.18*k,z+1.47*sin(a*.43));
      obj.rotation.z=.087*sin(a*.98);
      obj.scale.set(1+.059*k,1-.115*k,1+.059*k)
    }
    if(target){
      const dx=target.x-pos.x,dz=target.z-pos.z,lenSq=dx*dx+dz*dz+.001;
      for(const {attr,rest,clumps} of plants)for(const c of clumps){
        const x=c.x-pos.x,z=c.z-pos.z;
        const a=max(0,min(1,(x*dx+z*dz)/lenSq));
        const gap=hypot(x-a*dx,z-a*dz)-c.r;
        const f=.19+.81*min(1,max(0,gap+.14));
        if(abs(c.scale-f)<.002)continue;
        c.scale=f;
        for(let j=c.start;j<c.end;j+=3)attr.array[j]=c.y+(rest[j]-c.y)*f;
        attr.needsUpdate=true
      }
    }
    for(const {piece,range,sphere,obstacle:o} of bins){
      const q=sphere.center;
      const d=hypot(pos.x-q.x,pos.y-q.y,pos.z-q.z);
      let on=d<range+sphere.radius;
      if(on&&o){
        const x=o.x-pos.x,z=o.z-pos.z;
        if(o.half){
          // Orbiting high above a jump can bring the camera into the arch.
          const dx=(target?.x??pos.x)-pos.x,dz=(target?.z??pos.z)-pos.z;
          for(let i=0;i<=12&&on;i++){
            const f=i/12,h=pos.y+((target?.y??pos.y)+1-pos.y)*f;
            const a=abs(x-dx*f);
            if(abs(z-dz*f)<2.4&&(a>o.half-2.6||h>6.1-3.4*(a/o.half)**2))on=false
          }
        }
        else if(hypot(x,z)<o.r+1.2&&pos.y<o.y+1.1)on=false;
        else if(target){
          const dx=target.x-pos.x,dz=target.z-pos.z;
          const u=max(0,min(1,(x*dx+z*dz)/(dx*dx+dz*dz+.001)));
          if(hypot(x-dx*u,z-dz*u)<o.r+.5&&pos.y+((target.y||0)+1-pos.y)*u<o.y+1)on=false
        }
      }
      piece.visible=on
    }
  }
  return {root,update,occluders}
}
