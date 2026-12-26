'use strict';
const surface=document.querySelector('canvas'),ctx=surface.getContext('2d',{alpha:false,willReadFrequently:false});
const D=1032.6,TAU=Math.PI*2,S=Math.sin,C=Math.cos,min=Math.min,max=Math.max,abs=Math.abs;
const scores=new Map(),pending=new Map();
let target=0;
const blockAt=t=>min(103,Math.floor(t/10));
const files=new Map(), embedded=i=>document.getElementById('data'+i);
const blockName=i=>String(i).padStart(3,'0')+'.bin';
async function readBlock(i,signal){
 const node=embedded(i);
 if(node){const s=atob(node.textContent),b=new Uint8Array(s.length);for(let j=0;j<b.length;j++)b[j]=s.charCodeAt(j);return new Blob([b])}
 if(files.has(i))return files.get(i);
 const r=await fetch('data/'+blockName(i),{signal});if(!r.ok)throw Error('参数读取失败 '+r.status);
 return r.blob()
}
async function unpack(blob){
 const input=new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 const [first,last,knots,count]=new Uint32Array(input.buffer,0,4),ticks=(last-first)/5;
 const zone=input.subarray(16,16+ticks*240),pulse=input.subarray(16+ticks*240,16+ticks*245);
 let pos=16+ticks*245;const lights=[],buckets=Array.from({length:ticks+12},()=>[]);
 for(let k=0;k<ticks;k++){let n=input[pos++];lights.push(input.subarray(pos,pos+n*7));pos+=n*7}
 const head=pos,mode=input[head+count*2],base=head+count*2+1;
 if(base+knots*12!==input.length||mode>2)throw Error('参数不完整');
 const bytes=new Uint8Array(3*count+knots*12),words=new DataView(bytes.buffer);
 let p=0,v=0;
 for(let j=0;j<count;j++){
  const k=input[head+j],n=input[head+count+j];
  for(let a=max(0,k-1);a<=k+n;a++)buckets[a].push(p);
  bytes[p]=k;bytes[p+2]=n;p+=3;
  for(let h=0;h<=n>>1;h++,v++)for(let c=0;c<12;c++){
   const index=base+(mode?c*knots+v:v*12+c);
   if(mode===2&&v)input[index]+=input[index-1];
   bytes[p++]=input[index]
  }
 }
 if(p!==bytes.length)throw Error('轨迹长度异常');
 return {first,last,zone,pulse,lights,buckets,bytes,words,count}
}
function trim(){
 for(const i of scores.keys())if(i<target-1||i>target+3)scores.delete(i);
 for(const [i,job] of pending)if(i<target-1||i>target+3){job.controller.abort();pending.delete(i)}
}
function getScore(i){
 if(scores.has(i))return Promise.resolve(scores.get(i));
 if(pending.has(i))return pending.get(i).promise;
 const controller=new AbortController(),job={controller};
 job.promise=(async()=>{
  for(let tryNo=0;tryNo<2;tryNo++){
   const timer=setTimeout(()=>controller.abort(),22000);
   try{
    const data=await unpack(await readBlock(i,controller.signal));
    if(controller.signal.aborted)throw Error('读取中止');
    scores.set(i,data);return data
   }catch(e){if(controller.signal.aborted||tryNo)throw Error('未能读取 '+i*10+' 秒处的数据');await new Promise(r=>setTimeout(r,400))}
   finally{clearTimeout(timer)}
  }
 })().finally(()=>{if(pending.get(i)===job)pending.delete(i)});
 pending.set(i,job);return job.promise
}
let seed=5321;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const noise=new Float32Array(65536),random=new Float32Array(65536);
for(let i=0;i<65536;i++){noise[i]=rand()-.5;random[i]=rand()}
function wind(x,y){
 let a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;a&=255;b=(b&255)<<8;
 const c=(a+1)&255,d=(b+256)&65535;
 return (noise[a+b]*(1-u)+noise[c+b]*u)*(1-v)+(noise[a+d]*(1-u)+noise[c+d]*u)*v
}
const W=960,H=540,river=437;
surface.width=W;surface.height=H;
const buf=ctx.createImageData(W,H),pix=buf.data,words32=new Uint32Array(pix.buffer);
const skyW=240,skyH=110,sky=new Float32Array(skyW*skyH*3),illum=new Float32Array(240),shore=new Uint8Array(960*83),lamps=[];
function building(x,y,w){
 for(let i=x;i<min(W,x+w);i++)for(let j=y;j<river;j++)shore[(j-354)*W+i]=140+Math.floor(rand()*24);
 for(let i=x;i<x+w;i+=3)for(let j=y+2;j<431;j+=4)if(rand()<.35)lamps.push([i,j,42,41,47,1])
}
for(let i=0;i<W;i+=9)building(i,410+Math.floor(rand()*24),6+Math.floor(rand()*12));
for(let v of [[7,373,12],[24,374,10],[61,403,23],[329,405,14],[363,400,8],[443,394,22],[509,407,35],[578,397,43],[661,401,12],[703,378,12],[726,389,9],[748,387,9],[864,399,15],[950,402,10]])building(...v);
for(let i=0;i<480;i++){let a=rand();lamps.push([Math.floor(rand()*956),427+Math.floor(rand()*8),80+110*a,75+85*a,45+rand()*80,rand()*3])}
for(let j=0;j<4;j++){let r=12-j*2;for(let i=-r;i<=r;i++)lamps.push([177+i,428-5*j-Math.floor((Math.abs(i)/r)**5*3),220,155,65,1])}
lamps.push([449,388,182,219,255,6]);
const row=new Float32Array(720),smoke=new Float32Array(skyW*skyH);
function atmosphere(s,k,f,t,power){
 const a=k*240,b=min(a+240,s.zone.length-240),z=s.zone;
 for(let j=0;j<240;j++)illum[j]=((1-f)*z[a+j]+f*z[b+j])*power;
 smoke.fill(0);
 // History is reconstructed from nearby ignition events, even after a seek.
 for(let j=max(0,k-9);j<=k;j++){
  const l=s.lights[j],age=(k-j+f)*.1;
  for(let i=0;i<l.length;i+=7){
   const X=l[i]*1.25+age*4,Y=l[i+1]*1.235-age*5,r=5+age*10+l[i+6]*.025,p=l[i+5]*(1-age)*.021*min(1,age*6);
   for(let y=max(0,Math.floor(Y-r));y<min(110,Y+r);y++)for(let x=max(0,Math.floor(X-r));x<min(240,X+r);x++){
    const h=1-((y-Y)**2+(x-X)**2)/(r*r);if(h>0)smoke[y*240+x]+=p*h*h
   }
  }
 }
 for(let y=0;y<110;y++){
  let h=y<44?(y-13)/30:y<72?1+(y-44)/27:2+(y-72)/31;
  h=min(3,max(0,h));let lo=min(2,h|0),v=h-lo;
  for(let x=0;x<240;x++){
   let g=min(15,max(0,(x-7+3*wind(x*.038-t*.06,y*.05))/15)),i=min(14,g|0),u=g-i;
   let a=lo*48+i*3,o=(y*240+x)*3;
   const j=wind(x*.049-t*.15,y*.067+t*.09)+.54*wind(x*.115-t*.23,y*.18)+.28*wind(x*.31-t*.37,y*.34);
   let lit=smoke[o/3],grain=j*(.13+min(.25,lit*.032)),factor=(1+grain)*(y<12?.92+.006*y:1);
   for(let c=0;c<3;c++,a++){
    let col=(illum[a]*(1-u)+illum[a+3]*u)*(1-v)+(illum[a+48]*(1-u)+illum[a+51]*u)*v;
    sky[o+c]=col*factor*(y<98?.927:.90)+min(22,lit)*(.36+j*.51)
   }
  }
 }
 // Upsample procedurally lit smoke; no source texture is loaded.
 for(let y=0;y<437;y++){
  let m=(y>>2)*720,n=min(m+720,109*720),f=(y&3)*.25;
  for(let i=0;i<720;i++)row[i]=sky[m+i]*(1-f)+sky[n+i]*f;
  let idx=4*y*960;
  for(let j=0;j<720;j+=3){
   let j2=min(717,j+3),r=row[j],g=row[j+1],b=row[j+2],dr=(row[j2]-r)*.25,dg=(row[j2+1]-g)*.25,db=(row[j2+2]-b)*.25;
   for(let l=0;l<4;l++){pix[idx++]=r;pix[idx++]=g;pix[idx++]=b;pix[idx++]=255;r+=dr;g+=dg;b+=db}
  }
 }
}
const ripples=new Float32Array(103*960);
for(let y=0;y<103;y++)for(let x=0;x<960;x++)ripples[y*960+x]=wind(x*.042,y*.72)*.58+wind(x*.10,y*.99)*.26+wind(x*.014,y*.37)*.28;
function water(t){
 for(let y=0;y<103;y++){
  let p=(y+437)*3840,dx=(t*16+y*6)%960,dy=((y+Math.floor(t*8))%103)*960,frac=t*8%1;
  const h=(1.13-y*.0025);
  for(let x=0;x<960;x++){
   let i=(x+(dx|0))%960,w=ripples[dy+i]*(1-frac)+ripples[(dy+960)%ripples.length+i]*frac;
   let u=min(15,max(0,(x-30+w*(45+y*.7))/60)),j=min(14,u|0);u-=j;
   const f=h*(1+1.12*w);j=192+3*j;
   pix[p++]=f*(illum[j]+(illum[j+3]-illum[j])*u);pix[p++]=f*(illum[j+1]+(illum[j+4]-illum[j+1])*u);pix[p++]=f*(illum[j+2]+(illum[j+5]-illum[j+2])*u);pix[p++]=255
  }
 }
}
function dot(x,y,r,g,b,w){
 if(x<0||x>=959||y<0||y>=436)return;
 let i=((y|0)*960+(x|0))*4,u=x%1,v=y%1;
 const a=w*(1-u)*(1-v),c=w*u*(1-v),d=w*(1-u)*v,e=w*u*v;
 pix[i]+=r*a;pix[i+1]+=g*a;pix[i+2]+=b*a;pix[i+4]+=r*c;pix[i+5]+=g*c;pix[i+6]+=b*c;
 i+=3840;pix[i]+=r*d;pix[i+1]+=g*d;pix[i+2]+=b*d;pix[i+4]+=r*e;pix[i+5]+=g*e;pix[i+6]+=b*e
}
function glow(x,y,rad,r,g,b,p){
 const rr=1/(rad*rad);
 for(let j=max(0,(y-rad)|0);j<min(436,y+rad);j++){
  let dy=(j-y)**2;
  for(let i=max(0,(x-rad)|0);i<min(959,x+rad);i++){
   const d=(dy+(i-x)**2)*rr;if(d>=1)continue;
   const a=p*(1-d)**2/(1+5*d),o=(j*960+i)*4;pix[o]+=r*a;pix[o+1]+=g*a;pix[o+2]+=b*a
  }
 }
}
function lightSources(s,k,f){
 for(let m=0;m<2;m++){
  let v=s.lights[min(s.lights.length-1,k+m)],a=m?f:1-f;
  for(let j=0;j<v.length;j+=7){
   let x=v[j]*5,y=v[j+1]*4.94,p=v[j+5],l=v[j+6],r=v[j+2],g=v[j+3],b=v[j+4];
   glow(x,y,14+l*.16,r,g,b,a*p*.0033);
   if(min(r,g,b)>186)glow(x,y,5+l*.042,r,g,b,.88*a)
  }
 }
}
function stars(s,k,f,t){
 const a=s.bytes,view=s.words,ids=s.buckets[k],now=k+f;
 for(let i=0;i<ids.length;i++){
  let q=ids[i],start=view.getUint16(q,true),life=a[q+2],age=now-start;
  if(age<=-1||age>=life)continue;
  const u=min(life-1,max(0,age)),n=min((u*.5)|0,Math.max(0,Math.ceil((life-1)*.5)-1));
  const A=q+3+12*n,B=life===1?A:A+12,h=min(2,max(1,life-1-2*n)),p=(u-2*n)/h;
  const ax=view.getUint16(A,true),ay=view.getUint16(A+2,true),vx=(view.getUint16(B,true)-ax)/h,vy=(view.getUint16(B+2,true)-ay)/h;
  const xx=(ax+vx*(age-2*n))*.3125,yy=(ay+vy*(age-2*n))*.3125-.21*p*(1-p);
  const r=a[A+4]+p*(a[B+4]-a[A+4]),g=a[A+5]+p*(a[B+5]-a[A+5]),b=a[A+6]+p*(a[B+6]-a[A+6]);
  const l=a[A+7]+p*(a[B+7]-a[A+7]),st=(a[A+9]+p*(a[B+9]-a[A+9]))/255;
  let da=a[B+8]-a[A+8];if(da>128)da-=256;if(da< -128)da+=256;
  const angle=(a[A+8]+da*p)*Math.PI/255;
  let m=(a[A+10]+p*(a[B+10]-a[A+10])),spread=(a[A+11]+p*(a[B+11]-a[A+11]))*.105;
  const e=min(1,age+1,life-age),id=(view.getUint16(q+3,true)*3277+view.getUint16(q+5,true)*97+(start+s.first/5)*13)&65535;
  const amp=e*(.22+min(1.4,l*.009))*(1+.07*S(id+t*13));
  const count=min(24,Math.ceil(m*1.24)),base=amp*m*1.26/count;
  if(m>2||l>78)glow(xx,yy,3.8+spread*.75,r,g,b,.083*amp);
  for(let j=0;j<count;j++){
   let z=(id+j*29)&65531,phase=random[z]*TAU,d=j?spread*(.43+random[z+1]):0;
   let X=xx+d*C(phase+t*.14),Y=yy+d*S(phase+t*.14)+.045*age*age*random[z+3];
   const fire=base*(.72+random[z+1]*.55),length=1+st*st*(3.1+7.5*random[z+2])+(random[z+2]>.74?st*(5+min(11,Math.hypot(vx,vy)*.25)):0),ang=angle+(random[z+3]-.5)*(.81-.75*st);
   let dx=C(ang),dy=S(ang);
   const size=fire*(1.6-.48*st);
   // Moving embers cool along a short ballistic wake in addition to the streak tangent.
   if(j===0&&life>1&&(abs(vx)+abs(vy)>5)){
    for(let w=1;w<=9;w++){const dt=w*.088;
     dot(X-vx*.3125*dt,Y-vy*.3125*dt+.68*dt*dt,r,g*(1-.19*dt),b*(1-.34*dt),fire*(1-dt)*.6)}
   }
   dot(X,Y,r,g,b,size);
   for(let h=1;h<=length;h++){
    const q=h/length,w=fire*(1-q*.83)*.79;if(h>2&&((z+h)%11===0))continue;
    dot(X+dx*h,Y+dy*h+.009*h*h,r,g,b,w);dot(X-dx*h,Y-dy*h+.009*h*h,r,g,b,w*.87)
   }
  }
 }
}
function draw(t,explicit){
 const s=explicit||scores.get(blockAt(t));if(!s)return false;
 const frame=min(s.last-1,max(s.first,t*50))-s.first,a=min(s.lights.length-1,frame/5),k=Math.floor(a),f=a-k;
 const l=frame|0,p=(s.pulse[l]+(frame-l)*((s.pulse[l+1]||s.pulse[l])-s.pulse[l]))/128;
 atmosphere(s,k,f,t,p);lightSources(s,k,f);stars(s,k,f,t);
 for(let i=0;i<shore.length;i++)if(shore[i]){let j=(354*960+i)*4,f=1-shore[i]*.0036;pix[j]*=f;pix[j+1]*=f;pix[j+2]*=f}
 for(const [x,y,r,g,b,w] of lamps)for(let i=0;i<w;i++)dot(x+i,y,r,g,b,.88);
 // Warm quay lights plus local incident light on the facade, feathered into the sky.
 for(let y=378;y<437;y++){
  const edge=min(1,(y-378)/12),gain=1+.186*edge,fill=3.8*edge;
  for(let o=y*3840;o<(y+1)*3840;o+=4){
   pix[o]=pix[o]*gain+fill;pix[o+1]=pix[o+1]*gain+fill*.89;pix[o+2]=pix[o+2]*gain+fill*.72
  }
 }
 water(t);ctx.putImageData(buf,0,0);return true
}
