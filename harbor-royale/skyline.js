// Victoria Harbour, blue hour. Scenery beyond the arena has no collision shapes.
import * as T from './three.module.js';

const {sin,cos,PI,max,min,abs,floor,round,hypot,pow}=Math,TAU=PI*2;
const sat=v=>max(0,min(1,v));
const C=n=>typeof n==='number'?new T.Color(n):n;
const tint=(c,k)=>C(c).clone().multiplyScalar(k);
const mix=(a,b,f)=>C(a).clone().lerp(C(b),sat(f));
const V=(x,y,z)=>[x,y,z];

export function skyline(menu=false){
  const root=new T.Group(); root.name='Victoria Harbour';
  let seed=6317;
  const rnd=(a=0,b=1)=>a+(b-a)*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=a=>a[floor(rnd(0,a.length))];
  const clock={value:0};
  // Geometry is baked once with hand-graded highlights. One draw per district.
  const batch=()=>({p:[],c:[],u:[]});
  let geo=batch();
  function tri(a,b,c,ca,cb=ca,cc=ca,ua=0,ub=0,uc=0){
    geo.p.push(...a,...b,...c);
    for(const col of [ca,cb,cc]){
      const k=C(col); geo.c.push(k.r,k.g,k.b)
    }
    geo.u.push(ua,a[1],ub,b[1],uc,c[1]);
  }
  function quad(a,b,c,d,low,hi=low,width=0){
    tri(a,b,d,low,low,hi,0,width,0);
    tri(b,c,d,low,hi,hi,width,width,0)
  }
  function flush(name,opts={}){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(geo.p,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(geo.c,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(geo.u,2));
    const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
    if(opts.office){
      // UV x is facade distance. Unlit trim has zero horizontal UV span.
      material.onBeforeCompile=s=>{
        s.vertexShader='varying vec2 hkUv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hkUv=uv;');
        s.fragmentShader='varying vec2 hkUv;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 grid=hkUv*vec2(2.2,1.9);
        vec2 fw=fwidth(grid);
        vec2 id=floor(grid);
        vec3 h3=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
        h3+=dot(h3,h3.yzx+33.33);
        float k=fract((h3.x+h3.y)*h3.z);
        float fade=step(.001,hkUv.x)*max(.0,1.-max(fw.x,fw.y)*.91);
        vec2 edge=abs(fract(grid)-.5);
        vec2 gap=smoothstep(vec2(.25,.16)-.25*fw,vec2(.45,.39)+fw*.18,edge);
        float cells=(1.-gap.x)*(1.-gap.y);
        vec3 lamps=mix(vec3(.13,.36,.75),vec3(1.,.51,.17),step(.864,k));
        diffuseColor.rgb*=1.-.23*fade*(1.-cells);
        diffuseColor.rgb+=fade*cells*lamps*(.042+.44*step(.737,k));
        `);
      }
      material.customProgramCacheKey=()=> 'hk-glass-3';
    }
    const m=new T.Mesh(geometry,material);m.name=name;root.add(m);geo=batch();
    return m
  }
  const corner=(x,z,y,w,d)=>[V(x-w*.5,y,z-d*.5),V(x+w*.5,y,z-d*.5),V(x+w*.5,y,z+d*.5),V(x-w*.5,y,z+d*.5)];
  function box(x,y,z,w,h,d,col,upper=col,windows=false){
    const base=corner(x,z,y,w,d),top=corner(x,z,y+h,w,d);
    for(let i=0;i<4;i++){
      const k=[1,1.2,.86,.66][i],j=(i+1)%4;
      quad(base[i],base[j],top[j],top[i],tint(col,k),tint(upper,k),windows?(i%2?d:w):0)
    }
    quad(...top,tint(upper,1.13))
  }
  function panel(x,y,z,w,h,c,up=c){
    quad(V(x-w*.5,y,z),V(x+w*.5,y,z),V(x+w*.5,y+h,z),V(x-w*.5,y+h,z),c,up)
  }
  function bar(x,y,z,X,Y,Z,width,col){
    let a=new T.Vector3(X-x,Y-y,Z-z).normalize();
    let b=new T.Vector3(a.z,0,-a.x); if(b.lengthSq()<.002)b.set(1,0,0);
    b.normalize().multiplyScalar(width*.5);
    let c=new T.Vector3().crossVectors(a,b);
    for(const v of [b,c])quad(V(x-v.x,y-v.y,z-v.z),V(x+v.x,y+v.y,z+v.z),V(X+v.x,Y+v.y,Z+v.z),V(X-v.x,Y-v.y,Z-v.z),col);
  }
  const section=(x,z,y,rw,rd,n=12,rot=0)=>Array.from({length:n},(_,j)=>{
    const a=rot+TAU*(j+.5)/n;
    return V(x+rw*sin(a),y,z-rd*cos(a));
  });
  function drum(x,y,z,h,r,b,rim,wall=rim,n=12){
    let lo=section(x,z,y,r,r,n),hi=section(x,z,y+h,b,b,n);
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      quad(lo[j],lo[k],hi[k],hi[j],tint(wall,.82+.22*sin(j*TAU/n)));
      if(j>0&&j<n-1)tri(hi[0],hi[j],hi[k],rim)
    }
  }
  const lamp=[0xffbe86,0xee8693,0xffdb91,0x7dc9fc,0x9aaaee,0xffdebc];
  const tower=[0x2c3969,0x47386a,0x643d74,0x2c4377,0x41568a,0x3b417e,0x623a67];
  const trim=[0xff7d7a,0xffbb7d,0x8cfdff,0xf476be,0x88beff,0xafa9fc];
  // Island ridges and the foothills behind Kowloon.
  for(const s of [-1,1]){
    const island=s===1;
    for(let layer=0;layer<3;layer++){
      const d=196-layer*31;
      let prev,pp;
      for(let i=-53;i<=53;i++){
        const x=i*5.3;
        let y=(12+6*sin(x*.031+layer*2)+6*sin(x*.09)+4*cos(x*.22)+rnd(-2,2))
          +(island?27:25)*Math.exp(-(((x+42)/56)**2))
          +(island?19:20)*Math.exp(-(((x-135)/48)**2));
        if(!island)y+=7*sin(x*.061)+18;
        y=max(.5,(y+6)*(1-layer*.19));
        const z=s*(d+rnd(-4,4)),p=V(x,y,z);
        const warm=island?pow(sat(1-abs(x/d-.43)),3):0;
        let fill=[0x856692,0x64578b,0x4f477f][layer];
        const face=mix(fill,0xf59287,warm*(.86-.19*layer));
        if(prev){
          const m=V(x-2,-.3,z-5*s),sh=tint(face,rnd(.79,.98));
          tri(prev,pp,m,face,sh,sh);
          tri(prev,p,m,face,tint(face,1.13),sh);
          tri(m,p,V(x,-.3,z),sh,face,sh)
        }
        prev=p;pp=V(x,-.3,z);
      }
    }
    // Distant valleys at either end of the harbour.
    for(const sign of [-1,1]){
      let last;
      for(let j=0;j<=34;j++){
        const z=sign*(200-j*5.87);
        const y=(22+13*sin(j*.73+s)+rnd(-4,4))*max(.15,min(1,abs(z)*.037));
        const p=V(s*(182+rnd(-7,7)),y,z);
        const c=mix(0x64528b,0xc57c91,j/45);
        if(last)quad(V(last[0],-1,last[2]),V(p[0],-1,p[2]),p,last,tint(c,.83),c);
        last=p
      }
    }
    box(0,-1,s*119,340,.95,86,0x252951,0x32335a);
    for(const dx of [-1,1])box(dx*131.6,-1,s*47,71.2,.95,62,0x383559,0x38385a);
    flush(island?'Peak and foothills':'Lion Rock and foothills')
  }

  // Each district has a different slope of apartment roofs and lit floor slabs.
  for(const s of [-1,1]){
    const island=s===1,key=island?[-32,-8,10,22,70]:[-45,-26,-16,16,34,68];
    for(let layer=0;layer<3;layer++){
      let x=-172;
      while(x<172){
        const w=rnd(3,7.8),d=rnd(4,9),z=s*(85+layer*12+rnd(-1.1,1.7));
        x+=w*.54+rnd(.5,1.3);
        const close=key.some(k=>abs(x-k)<w*.5+5.4);
        let h=rnd(9,23)+(layer===1?rnd(1,6):0);
        if(island){
          if(x>-55&&x<28)h+=rnd(2,5);
          if(x>26&&x<61)h*=.42+abs(x-43)*.015;
          if(abs(x)<13)h*=.57;
          if(close)h*=.78;
        }else if(layer===1)h+=3;
        if(layer<1&&close){x+=w*.56;continue}
        const warm=island?pow(sat(1-abs(x/(s*z)-.43)),3):0;
        const front=layer===0;
        const glass=mix(pick(tower),0xb58aa6,.1+layer*.135);
        const top=mix(glass,0xff9a8f,.12*layer+warm*.39);
        const shape=rnd();
        const roof=tint(top,.75);
        box(x,0,z,w,h,d,mix(tint(glass,.48),top,.31),top,true);
        if(shape<.41)box(x,h,z,w*.68,rnd(.42,2.04),d*.71,roof);
        if(front&&shape<.28){
          const a=x+w*.27;
          box(a,h,z,.14,2.6,.14,0x544474);
          box(a,h+2.6,z,.22,.19,.22,0xff674f)
        }
        const screenZ=z-s*(d*.5+.02),band=pick(trim);
        if(shape>.24){
          panel(x,h-.49,screenZ,w*.96,.14,pick(trim));
          if(front)panel(x+w*.45,3,screenZ,.105,h-3,band)
        }
        const layers=front?12:layer===1?6:3;
        for(let j=0;j<layers;j++){
          let ty=.74+floor(rnd(.18,.97)*h/.69)*.69;
          let ww=w*rnd(.13,.62);
          const cell=pick(lamp);
          let tx=x+rnd(-1,1)*(w-ww)*.45;
          panel(tx,ty,screenZ,ww,.24,tint(cell,rnd(.35,.99)));
          if(j%4===1&&shape<.47)panel(tx,ty-.65,screenZ,ww,.24,tint(cell,.4))
        }
        x+=w*.56;
      }
      flush((island?'Central':'Tsim Sha Tsui')+' terraces '+layer,{office:true})
    }
    // Rows of waterside buildings lead from both scenery edges toward the hills.
    for(const sign of [-1,1]){
      for(let i=0;i<12;i++){
        const x=sign*(105+rnd(-3,7)),w=rnd(5,8),z=s*(23+i*5.45),h=rnd(5,22);
        const top=pick(tower),front=x-sign*w*.5;
        box(x,0,z,w,h,5.1,tint(top,.41),top,true);
        for(let j=0;j<8;j++){
          const y=h-j*.74-.41;
          if(y<2)break;
          const a=z+rnd(-2,-.5);
          quad(V(front-sign*.02,y,a),V(front-sign*.02,y,a+2),V(front-sign*.02,y+.24,a+2),V(front-sign*.02,y+.24,a),pick(lamp));
        }
      }
    }
    flush((island?'Island':'Peninsula')+' headlands',{office:true})
  }

  // Two IFC. Rounded crown with a ring of individually lit vertical fins.
  function finance(x,z){
    const n=16,aquamarine=0x80eeff;
    const steps=[[0,5.75],[22,5.45],[24,5.11],[36,4.77],[38,4.36],[44,4.31],[49.6,3.85]];
    for(let j=1;j<steps.length;j++){
      const [base,rb]=steps[j-1],[y,r]=steps[j];
      const bot=section(x,z,base,rb,rb,n),top=section(x,z,y,r,r,n);
      for(let i=0;i<n;i++){
        const l=(i+1)%n,k=.5+.5*sin((i+1)*TAU/n);
        const a=mix(0x17284b,0x3884b0,k),b=mix(0x5774c4,0x78dcfe,k);
        const gl=h=>mix(a,b,(h/50)**1.59);
        const side=abs(cos((i+1)*TAU/n)),pane=side>.93;
        quad(bot[i],bot[l],top[l],top[i],gl(base),gl(y),1.6);
        if(j>4||i<5||i>10){
          const v=bot[i],u=top[i];
          bar(...v,...u,pane?.086:.067,pane?0xd1efff:0x7cbfe9);
        }
        const line=top.map((v,k)=>k===i||k===l?V(v[0]+(v[0]-x)*.01,y-.19,v[2]+(v[2]-z)*.01):v);
        quad(line[i],line[l],top[l],top[i],j===2||j===4?0x0b2242:0xaffcfe)
      }
      for(let floorY=base+.43;floorY<y-.13;floorY+=.79){
        const f=(floorY-base)/(y-base);
        const r2=rb*(1-f)+r*f+.025;
        const band=section(x,z,floorY,r2,r2,n);
        for(const i of [13,14,15,0,1]){
          const a=band[i],b=band[(i+1)%n];
          let c=rnd()>.78?0xfadab2:rnd()>.4?0x2e5793:0x76c4ee;
          quad(a,b,V(b[0],floorY+.166,b[2]),V(a[0],floorY+.166,a[2]),c)
        }
      }
    }
    drum(x,49.6,z,1.2,3.8,3.6,0x95cbea,0x83e3fc,n);
    drum(x,50.8,z,1.48,3.3,3.08,0x7594c1,0x214a78,n);
    for(let i=0;i<24;i++){
      let a=TAU*i/24,h=3.68+1.92*abs(sin(a))+.42*cos(a*4);
      let u=sin(a),v=cos(a);
      bar(x+u*3.88,49.4,z+v*3.88,x+u*3.72,49.4+h,z+v*3.72,.24,i%2===0?aquamarine:0xd3f6fa);
    }
    for(let sign of [-1,1])box(x+sign*3.5,55.06,z,.16,.27,.16,0xff625e);
  }
  finance(-32,84);

  // Bank of China. Four crystalline triangular prisms, interlocking diagonal trusses.
  function bank(x,z){
    const n=V(x,0,z-6),w=V(x-6,0,z),e=V(x+6,0,z),c=V(x,0,z),s=V(x,0,z+6);
    const at=(a,y,k=1)=>V(x+(a[0]-x)*k,y,z+(a[2]-z)*k);
    const strut=(a,lo,b,hi,wide=.19)=>bar(...at(a,lo,1.012),...at(b,hi,1.012),wide,0xdefaff);
    for(const [i,[a,b,level]] of [[n,e,4],[e,s,3],[s,w,5],[w,n,6]].entries()){
      const left=(i===1||i===3),high=level*6.1,lo=high-6.1;
      let cols=[0x253975,0x472769,0x3f4983,0x346395];
      const dark=cols[i];
      for(let k=0;k<3;k++){
        const f=[a,b,c][k],g=[a,b,c][(k+1)%3];
        const fa=(f===a&&left)||(f===b&&!left)||f===c;
        const ga=(g===a&&left)||(g===b&&!left)||g===c;
        const u=fa?high:lo,v=ga?high:lo;
        const col=[dark,tint(dark,.78),tint(dark,1.3)][k];
        quad(at(f,0),at(g,0),at(g,v),at(f,u),tint(col,.56),mix(col,0x79d5f8,.51),5.4);
        strut(f,0,f,u,.18);strut(f,u,g,v,.22)
      }
      const ya=left?high:lo,yb=left?lo:high;
      tri(at(a,ya),at(b,yb),at(c,high),0x8edafb,0x84b4d5,0x85e5f9);
      for(let j=0;j<level-1;j++){
        const y=j*6.1;
        if(left?j%2:!(j%2))strut(a,y,b,y+6.1,.27);
        else strut(b,y,a,y+6.1,.27);
        if(j>0)strut(a,y,b,y,.1);
        if(i===0||i===3){
          for(let k=1;k<=6;k++)if(rnd()>.24){
            let h=y+k*.8,f=rnd(.035,.63);
            let m=V(a[0]*(1-f)+b[0]*f,0,a[2]*(1-f)+b[2]*f),u=V(a[0]*.23+b[0]*.77,0,a[2]*.23+b[2]*.77);
            bar(...at(m,h,1.015),...at(u,h,1.015),.138,pick([0x2d3774,0xb5eaee,0x65e3e7,0xadd7ee]))
          }
        }
      }
    }
    for(const u of [-4.31,-2.52]){
      const h=u<-3?8:6.24;
      box(x+u,36.4,z-.02,.22,h,.22,0xbff3fe);
      box(x+u,36.4+h,z,.23,.29,.23,0xff3e66)
    }
  }
  bank(-8,84);
  function centralPlaza(x,z){
    let bot=section(x,z,0,5.19,5.19,6),cap=section(x,z,30.5,4.95,4.95,6);
    for(let i=0;i<6;i++){
      const j=(i+1)%6;
      quad(bot[i],bot[j],cap[j],cap[i],0x2c305a,i%2?0xb77982:0xe6a981,4.4);
      bar(...bot[i],...cap[i],.21,0xffc880);
      for(let k=1;k<39;k++){
        if(i>0&&i<4)continue;
        const y=k*.763;
        const a=section(x,z,y,5.21-y*.008,5.21-y*.008,6);
        bar(...a[i],...a[j],.17,k%8===0?0xffeba6:0x665483)
      }
    }
    drum(x,30.5,z,2.4,5,4.4,0xff9e75,0xb75393,6);
    for(let i=0;i<4;i++)drum(x,30.59+i*.51,z,.24,5-i*.11,5-i*.11,0xffcf81,[0xff5464,0xff8e3a,0xf472e4,0xffb44b][i],6);
    drum(x,32.9,z,5.3,4.65,.82,0xffed70,0xffac46,6);
    bar(x,38,z,x,44.61,z,.19,0xffeaa6);box(x,44.6,z,.2,.23,.2,0xff4057);
  }
  centralPlaza(10,86);
  drum(70,0,84,26,4.25,3.88,0xab7792,0x53417a,16);
  drum(70,26,84,1.5,4.84,4.4,0xffeba2,0xe6a868,16);
  drum(70,27.5,84,1,3.6,2.62,0xc6e1ff,0x356393);
  flush('IFC, Bank of China, Central Plaza',{office:true});

  // The gull-wing silhouette of the Convention Centre.
  const hallX=22.7;
  box(hallX,.22,83,25,8.6,10,0x1e2d62,0x426694,true);
  for(let j=1;j<15;j++)box(hallX,j*.56,77.9,24.98,.13,.1,j%3===0?0xf79c8d:0xaebfe6);
  for(let i=0;i<17;i++)bar(hallX-12+1.5*i,0,77.68,hallX-12+1.5*i,10+cos(i)*1.26,77.68,.14,0x708ba6);
  for(let j=0;j<20;j++){
    let last,lo;
    for(let i=0;i<=12;i++){
      const p=(j-10)*1.45,q=(i-6)*.78;
      const shape=(x,t)=>9.1+3.6*pow(abs(x/15),1.1)+2.4*sin((t-2.8)*.53+x*.166)+.6*sin(t*.41)-.08*abs(t);
      let a=V(hallX+p,shape(p,q),83+q),b=V(hallX+p+1.45,shape(p+1.45,q),83+q);
      if(last)quad(last,lo,b,a,mix(0x435974,0xffb989,sat(.4-q*.11)),0x9ebad8);
      if(!i){bar(...a,...b,.39,0xfff3d3);bar(a[0],a[1]-.3,a[2],b[0],b[1]-.3,b[2],.16,0xe77276)}
      last=a;lo=b
    }
  }
  flush('Exhibition Centre',{office:true});

  // West Kowloon, ICC and the Union Square cluster.
  function icc(x,z){
    const outline=(y,d,w)=>[[-.8,1],[.8,1],[1,.8],[1,-.8],[.8,-1],[-.8,-1],[-1,-.8],[-1,.8]].map(([u,v])=>V(x+u*w,y,z+d*v));
    const stages=[[0,6.5,6.35],[13,5.33,5.32],[32,5.11,5.25],[49,5.16,5.09],[55,5.7,5.27]];
    for(let j=1;j<stages.length;j++){
      const a=outline(...stages[j-1]),b=outline(...stages[j]);
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length,light=i%2;
        const c=light?0x76f4f5:i===2?0x534494:0x165882;
        quad(a[i],a[k],b[k],b[i],c,mix(c,0xffb494,j*.12),light?0:7);
        bar(...a[i],...b[i],.18,0x99ebff);
        if(!light)bar(...b[i],...b[k],.16,0xe6f4f6)
      }
      if(j===4)for(let k=0;k<7;k++)tri(b[0],b[k],b[k+1],0x4c739c)
    }
    for(let i=0;i<71;i++){
      const y=i*.731+1.41;
      const z1=z+(y>49?5.21+(y-49)*.1:y>32?5.23:y>13?5.41:6.59-.086*y);
      panel(x,y,z1,7.97,.23,i%5===0?0x3b6bad:i%3===0?0x66bee9:0x44519b);
      if(i%3!==0)panel(x+rnd(-2.8,2.8),y,z1+.039,rnd(.37,2.14),.23,pick(lamp))
    }
    for(const dx of [-3.79,3.79])bar(x+dx,53,z+5.5,x+dx,56,z+5.86,.16,0xffffe2)
  }
  icc(-45,-85);
  for(const [x,h] of [[-26,36],[-16,31],[16,28],[34,34],[68,27]]){
    const z=-84;
    box(x,0,z,7,h,8,0x20335f,0x3589ae,true);
    for(let i=0;i<6;i++)panel(x-3.07+i*1.21,0,z+4.03,.18,h-.26,i%2===1?0x79c3f8:0x326095);
    for(let i=0;i<24;i++){
      let j=floor(rnd(.2,.92)*h*1.7);
      panel(x+rnd(-2.28,2.28),j*.57,z+4.06,rnd(.45,2.18),.246,pick(lamp));
    }
    box(x,h,z,6.45,1.3,7.41,0x666497);
    box(x,h+1.3,z,6.45,.21,7.41,0x80e7fa);
    if(x===16)drum(x,h+1.5,z,2.6,3.4,2.15,0xefd8ce,0xf18f56);
    else if(x>0){
      for(const dx of [-2.88,2.88])bar(x+dx,h,z,x+dx,h+2.8,z,.17,0xf8f0cb)
    }
  }
  box(-21,26.5,-84,4.15,2.5,6.2,0x765ea4,0x3c6582,true);
  panel(-21,26.52,-80.8,3.6,.29,0xbaf3ff);
  flush('Kowloon ICC and waterfront',{office:true});

  // An orthographic strip of each waterfront is baked into a small linear texture.
  // Reflections sample this atlas after wave perturbation without re-rendering the scene.
  function bake(){
    const size=896,h=156,scale=size/320;
    const texels=new Uint8Array(size*h*2*4),depth=new Float32Array(size*h*2);depth.fill(500);
    for(const m of root.children){
      const p=m.geometry.attributes.position.array,c=m.geometry.attributes.color.array;
      for(let i=0;i<p.length;i+=9){
        const a=p[i]*scale+size*.5,b=p[i+1]*h/60;
        const u=p[i+3]*scale+size*.5-a,v=p[i+4]*h/60-b;
        const w=p[i+6]*scale+size*.5-a,q=p[i+7]*h/60-b;
        const det=u*q-v*w;
        if(abs(det)<.002)continue;
        const z=abs(p[i+2]),s=p[i+2]>0?0:size*h;
        const x0=max(0,floor(a+min(0,u,w))),x1=min(size-1,floor(a+max(0,u,w)));
        const y0=max(0,floor(b+min(0,q,v))),y1=min(h-1,floor(b+max(0,q,v)));
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const k=s+y*size+x;
          if(z>depth[k])continue;
          const r=((x+.5-a)*q-(y+.5-b)*w)/det,t=((y+.5-b)*u-(x+.5-a)*v)/det;
          if(r<0||t<0||t+r>1)continue;
          for(let n=0;n<3;n++)texels[k*4+n]=min(255,255*(c[i+n]*(1-r-t)+c[i+3+n]*r+c[i+6+n]*t));
          depth[k]=z;texels[k*4+3]=255
        }
      }
    }
    const tex=new T.DataTexture(texels,size,h*2);
    tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
    tex.generateMipmaps=tex.needsUpdate=true;return tex;
  }
  const horizon={value:bake()},boat={value:new T.Vector4()};
  // CPU fallback gets a coarser version of the blue and gold bands on the same surface.
  const duskWater=[0x293e78,0x43387c,0x32498c,0x3a5692,0x334683,0x434982];
  const grid=(i,j)=>V(i*2.48+sin(j*7.59+i*1.2)*.73,-.44,j*.63+sin(i*3+j*17.4)*.13);
  for(let i=-42;i<42;i++){
    const tintBase=pick(duskWater);
    for(let j=-26;j<26;j++){
      const x=i*2.48,z=j*.63;
      const lightPath=abs(x-(z+19)*.42-.91*sin(j*5.1));
      const tintSun=sat(1-lightPath*.194)*rnd(.39,1.);
      const tintIfc=sat(1-abs(x+(z+19)*.295+cos(j*1.6))*.27)*rnd(.18,.78);
      const hue=mix(tintBase,pick(duskWater),.7);
      const fill=mix(mix(hue,0xc87399,tintSun),0x61addb,tintIfc*.5);
      const a=grid(i,j),b=grid(i+1,j),c=grid(i+1,j+1),d=grid(i,j+1);
      tri(a,b,d,fill);
      tri(b,c,d,tint(fill,rnd(.84,1.13)));
      if(rnd()<.27||lightPath<6.4){
        let u=x+rnd(0,1.84),v=z+rnd(.14,.57),w=rnd(.12,1.98),h=rnd(.025,.138),y=-.436;
        const glint=lightPath<3.1?pick([0xffb485,0xffc189,0xffa26d,0xe97972]):lightPath<5.6?
          pick([0xd8848e,0xf29a7a,0xd88483]):pick([0x617ac7,0x5565a9,0x6caada,0x495f9b]);
        quad(V(u-w*.64,y,v),V(u,y,v-h),V(u+w*.64,y,v),V(u+w*.1,y,v+h),glint)
      }
    }
  }
  for(const d of [-1,1])for(let j=-8;j<8;j++){
    const z=j*15;
    quad(V(d*104,-.445,z),V(d*233,-.445,z),V(d*233,-.445,z+15),V(d*104,-.445,z+15),0x41487e)
  }
  const ocean=flush('Prismatic tide');
  ocean.material.onBeforeCompile=s=>{
    s.uniforms.hkTime=clock;s.uniforms.hkShore=horizon;s.uniforms.hkBoats=boat;
    s.vertexShader='varying vec3 tidePos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n tidePos=position;');
    s.fragmentShader='varying vec3 tidePos;\nuniform float hkTime;\nuniform sampler2D hkShore;\nuniform vec4 hkBoats;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 ray=normalize(tidePos-cameraPosition);
      vec2 p=tidePos.xz;
      float t=hkTime;
      vec2 d=fwidth(p);
      float fade=1.-smoothstep(.11,1.8,max(d.y,d.x));
      float r1=sin(p.y*4.4+p.x*.58+t*1.82+sin(p.x*.81-t*.56)*2.);
      float r2=sin(p.y*7.7-p.x*.72-t*1.6+sin(p.x*2.21+t*.76)*1.91);
      float r3=sin(p.y*15.4+p.x*1.8+t*3.28+sin(p.x*1.21+p.y*3.6+t*.97)*4.);
      float r4=sin(p.y*1.75+p.x*.43-t+cos(p.x*.51+t*.84));
      float swell=((r1*.43+r2*.28+r3*.26)*fade+r4*.27);
      vec3 view=vec3(ray.x+(.019*r2+.008*r4)*fade,-ray.y+swell*.165,ray.z);
      vec3 sun=normalize(vec3(50.,22.,114.));
      float dSun=length((view.xz-sun.xz)*vec2(1.1,.71));
      float sunset=pow(max(.0,1.-dSun),3.);
      vec3 sky=mix(vec3(.34,.267,.56),vec3(1.06,.37,.226),sunset);
      float dst=(86.-p.y*sign(view.z))/max(.055,abs(view.z));
      vec2 lookup=vec2((p.x+view.x*dst)/320.+.5,max(.008,view.y*dst/60.));
      vec4 shore=texture2D(hkShore,vec2(lookup.x,min(lookup.y,.997)*.5+step(view.z,0.)*.5));
      float exists=step(.0,lookup.x)*step(lookup.x,1.)*step(lookup.y,.996)*shore.a;
      vec3 reflection=mix(sky,shore.rgb+vec3(.002,.021,.068),exists*.91);
      float fresnel=.15+.73*pow(max(0.,1.+ray.y),3.);
      vec3 body=mix(vec3(.044,.04,.15),vec3(.018,.178,.318),smoothstep(7.5,16.,abs(p.y)));
      vec3 water=mix(body,reflection,fresnel);
      water+=swell*.075*vec3(.42,.88,1.);
      float shine=pow(max(0.,1.-dSun),12.)*max(.0,.76-abs(view.y-sun.y))*max(.0,1.+ray.y);
      water+=vec3(1.,.27,.056)*shine*1.02;
      water+=vec3(1.,.73,.28)*smoothstep(.861,.978,1.-dSun-abs(view.y-sun.y)*.45)*(.58+.47*swell);
      water+=vec3(.38,.51,.65)*smoothstep(.55,.81,swell)*fade;
      water+=vec3(.038,.12,.21)*(1.-smoothstep(.03,.31,abs(abs(p.y)-15.88-.15*swell)));
      // Streaks below the waterfront wheel and the two ships.
      vec2 distanceToShips=vec2(length((p-hkBoats.xy)*vec2(.245,.85)),length((p-hkBoats.zw)*vec2(.213,.81)));
      float cabin=min(distanceToShips.x,distanceToShips.y);
      float sgn=step(0.,view.z);
      float sail=abs(hkBoats.x-p.x-view.x*(hkBoats.y-p.y)/max(.1,view.z)+swell*.69);
      water=mix(water,vec3(.37,.015,.056),.58*sgn*step(p.y,hkBoats.y)*step(hkBoats.y-p.y,10.)*(1.-smoothstep(.4,3.,sail))*fade);
      float wheel=abs(21.-p.x-view.x*(23.-p.y)/max(.1,view.z)+swell*2.);
      water+=sgn*vec3(.28,.024,.062)*(1.-smoothstep(0.,5.,wheel))*max(.0,swell+.48);
      water*=.44+.56*smoothstep(.81,1.38,cabin+swell*.14);
      diffuseColor.rgb=max(vec3(.003),water);
    `);
  };
  ocean.material.customProgramCacheKey=()=> 'hk-ebb-8';
  ocean.material.addEventListener('dispose',()=>horizon.value.dispose());

  function hull(length,width,keel,gunwale,junk){
    let left;
    for(let j=-4;j<=4;j++){
      const x=length*j/8,k=abs(j*.25),w=.5*width*(1-.81*k*k*k);
      const y=(junk?.79:.69)+(junk?.56:.04)*k*k;
      let row=[V(x,y,-w),V(x*.95,-.18,-w*.61),V(x*.95,-.18,w*.61),V(x,y,w)];
      if(left){
        for(let i=0;i<3;i++)quad(left[i],row[i],row[i+1],left[i+1],i===1?keel:gunwale,i===1?keel:keel);
        quad(left[0],left[3],row[3],row[0],junk?0x954525:0xebe2b8);
        for(const i of [0,3]){
          bar(...left[i],...row[i],.061,0xffd480);
          if(junk)bar(left[i][0],left[i][1]-.11,left[i][2],row[i][0],row[i][1]-.11,row[i][2],.086,0xdc472f)
        }
      }
      if(abs(j)===4)quad(...row,keel);left=row
    }
    for(const sgn of [-1,1])for(let i=0;i<7;i++){
      const a=length*(.3-i*.179),d=sgn*width*(.45+i*.047);
      tri(V(a,.017,d),V(a-.84,.022,d+.22*sgn),V(a-1.91,.018,d+sgn*.42),i%2?0xa9c3dc:0x8c9ece)
    }
  }
  hull(8.25,1.77,0x361932,0x662735,true);
  box(-1.63,.83,0,2.63,.56,1.32,0x732d22);box(-1.63,1.37,0,2.93,.12,1.59,0xd94b36);
  for(let i=0;i<7;i++)box(-2.7+i*.36,1.05,0,.217,.21,1.37,0xffc565);
  bar(-3.91,1.37,0,-4.41,2,0,.095,0x281832);
  bar(3.72,1.22,0,4.77,1.78,0,.08,0x281832);
  for(const [x,y,w,h] of [[-2.52,1.83,1.88,3.3],[-.16,1.44,2.52,5.2],[2.21,1.48,1.88,3.61]]){
    const mast=0x301528;
    box(x,y-.71,0,.081,h+1.01,.085,mast);
    bar(x,y+h+.14,0,x-w*.86,.92,0,.019,mast);
    bar(x,y+h+.14,0,x+w*.78,1,0,.019,mast);
    let last;
    for(let i=0;i<=8;i++){
      const k=i/8,size=w*(.84+.16*sin(k*PI)-.27*k*k),b=x+.21*k*size;
      const row=[];
      for(let j=0;j<=4;j++){
        const a=j*.25;
        const X=b+size*(a-.49)+w*.1*sin(k*PI),Y=y+h*k+(.35-.19*k)*(1-a)-a*.38*k;
        const Z=-.1-sin(a*PI)*.34*(.56+.44*sin(k*PI));
        row.push(V(X,Y,Z));
        if(j>0){
          const ca=[0xba1138,0xf02c37,0xfd4c33,0xe61f23][j-1];
          if(last)quad(last[j-1],last[j],row[j],row[j-1],ca,mix(ca,0xff773d,.48));
          bar(...row[j-1],...row[j],.033,0x751333)
        }
        if(last&&(j===0||j===4))bar(...last[j],...row[j],.043,0x711933)
      }
      last=row
    }
    tri(V(x,y+h+.25,0),V(x-.65,y+h+.19,0),V(x,y+h+.03,0),0xf64941);
  }
  const junk=flush('Red-sail junk');
  hull(9.3,2.13,0x0c3438,0x137b68,false);
  for(const k of [0,1]){
    let len=7.96-k*.38,y=.68+k*.71;
    box(0,y,0,len,.71,1.96,k?0xf9e7b9:0x218776);
    box(0,y+.63,0,len+.24,.082,2.14,0xfbf5cf);
    for(let i=0;i<15;i++)box(-len*.46+i*len*.0656,y+.175,0,.36,.392,2.01,i%4?0x313e59:0xffcd86);
    for(let m of [-1,1]){
      box(m*(len*.5+.04),y+.17,0,.11,.4,1.35,0x2a4b68);
      for(let n of [-1,1])drum(m*2.97,y+.07,n*1.07,.27,.107,.107,0xfd552d,0xdd4924,5)
    }
  }
  box(0,2.09,0,2.12,.56,1.48,0xffefd3);
  box(0,2.35,0,2.16,.19,1.51,0x22375d);
  box(0,2.64,0,2.32,.066,1.71,0xf7f3ca);
  drum(0,2.7,0,.51,.31,.29,0x18765d,0x13825b,8);
  drum(0,3.21,0,.15,.29,.29,0x19243c,0x172d40,8);
  for(const s of [-1,1]){
    bar(s*2.42,2.02,0,s*2.42,3.45,0,.051,0xd9d7c5);
    bar(s*2.42,3.17,-.31,s*2.42,3.17,.31,.053,0xd9d7c5);
    box(s*2.42,3.45,0,.071,.072,.071,0xffb155)
  }
  const ferry=flush('Green and ivory passenger ferry');
  function update(t,dt,camera,opening=menu){
    clock.value=t;
    const y=-.428;
    junk.position.set(opening?-1.8+sin(t*.143)*1.8:110+sin(t*.069)*7.36,y+.037*sin(t*1.72),opening?.36+1.1*sin(t*.16):2.7+4.05*sin(t*.17));
    junk.rotation.set(.038*sin(1.34*t),opening?.12*cos(t*.29):1.23+.36*sin(.135*t),.017*cos(1.13*t));
    ferry.position.set(opening?-16+sin(.17*t)*7.46:-122+8*cos(t*.18),y+.067*cos(t*.9),opening?8.3:-3.47+4.63*cos(.21*t));
    boat.value.set(junk.position.x,junk.position.z,ferry.position.x,ferry.position.z);
    ferry.rotation.set(.017*sin(t*.95),opening?-.26*sin(t*.23):.71*sin(t*.23),.023*cos(.9*t));
  }
  update(0,0,null);
  return {root,update};
}

