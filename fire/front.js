// Taihu overture. Static 3D shell projections, drifting reflections and embers.
(() => {
 const {sin,cos,sqrt,exp,min,max,PI,floor}=Math;
 let cache;
 function build(width,height){
  const r=min(1,1950/width,2020/height),w=Math.round(width*r),h=Math.round(height*r);
  const tall=w<h, shore=Math.round(h*(tall?.747:.779)), unit=min(w/(tall?390:1280),h/(tall?844:720));
  let seed=48071;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function layer(){
   const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')
  }
  const light=new Float32Array(w*shore*3),glints=[];
  function point(x,y,col,g){
   if(x<0||x>=w-1||y<0||y>=shore-1)return;
   let i=((x|0)+(y|0)*w)*3,dx=x%1,dy=y%1;
   for(let j=0;j<3;j++,i++){
    const v=col[j]*g;
    light[i]+=v*(1-dx)*(1-dy);light[i+3]+=v*dx*(1-dy);
    light[i+w*3]+=v*(1-dx)*dy;light[i+w*3+3]+=v*dx*dy
   }
  }
  const copper=[255,132,39],gold=[255,190,86],red=[255,22,56],pink=[255,45,133],blue=[76,110,255],ice=[211,215,255],ivory=[255,236,204];
  function star(x,y,col,power){
   const s=max(.48,unit*(tall?.57:.85));
   point(x,y,col,power*s*2);
   for(let k=0;k<8;k++)point(x+s*cos(k*PI/4),y+s*sin(k*PI/4),col,power*s*.14);
   if(rand()<.24)glints.push([x,y,rand()*6,rand()*4+1])
  }
  function shell(cx,cy,size,col,kind,count){
   const R=size*unit;
   for(let i=0;i<count;i++){
    const z=rand()*2-1,theta=rand()*PI*2;
    const perspective=1/(1-z*.075), speed=sqrt(1-z*z)*(.91+.13*rand())*perspective;
    const vx=speed*cos(theta),vy=speed*sin(theta),twist=(rand()-.5)*.09;
    const life=.93+.1*rand(), gravity=kind===2?.31:kind===1?.106:.03;
    const brightness=(.4+rand()*.9)*(tall?.63:.86);
    const n=kind?Math.ceil(R*1.13):3;
    for(let j=kind?floor(n*.085):n;j<=n;j++){
     const a=j/n*life,fall=a*a*(.4+.6*a)*gravity;
     const x=cx*w+R*(vx*a+twist*a*a),y=cy*h+R*(vy*a+fall);
     if(j===n)star(x,y,col,brightness*(kind?.91:1.2));
     else if(rand()>.16){
      let energy=brightness*(.009+.155*a*a)*unit*(rand()<.095?4.35:.82);
      point(x+(rand()-.5)*unit,y+(rand()-.5)*unit,col,energy);
     }
    }
   }
  }
  for(const sign of [-1,1]){
   function side(x,y,size,c,k,n){shell(.5+sign*x,y,size,c,k,n)}
   if(tall){
    side(.39,.282,62,copper,2,212);side(.27,.312,72,red,1,205);
    side(.161,.261,58,gold,1,206);side(.383,.417,40,blue,0,280);side(.383,.417,21,ice,0,116);
    side(.45,.46,31,gold,1,72);side(.066,.436,33,pink,1,75);
    side(.24,.474,23,red,0,141);side(.24,.474,13,gold,0,65);
    side(.118,.51,29,ivory,1,103);side(.33,.497,18,gold,1,31);
   }else{
    side(.376,.316,143,copper,2,332);side(.272,.362,111,sign===1?red:pink,1,167);
    side(.169,.329,104,gold,1,330);side(.38,.488,91,blue,0,400);side(.38,.488,60,ice,0,209);
    side(.46,.508,75,gold,1,146);side(.041,.523,59,pink,1,72);
    side(.234,.535,55,red,0,199);side(.234,.535,33,gold,0,95);
    side(.116,.545,57,ivory,1,129);side(.33,.53,37,gold,1,49);
   }
  }
  shell(.5,tall?.217:.259,tall?74:161,copper,2,tall?284:432);
  for(const [rad,col,n] of [[91,pink,292],[69,blue,193],[42,ice,171]])
   shell(.5,tall?.257:.327,tall?rad*.48:rad,col,0,tall?n*.53:n);
  shell(.5,tall?.555:.586,tall?25:52,gold,1,108);
  function launch(x,y){
   const a=x*w,b=y*h;
   for(let v=shore-1;v>b;v-=.7)point(a+rand()*unit,v,ivory,(.22+rand()*.63)*unit);
   for(let k=0;k<20;k++)point(a+rand()*2,b+rand()*2,ice,1.3)
  }
  for(const x of [.198,.322,.677,.801])launch(x,(tall?.444:.493)+(x<.3||x>.7?.068:0));
  if(tall)for(let i=0;i<5;i++)shell(.09+i*.205,.64,23,copper,2,40);
  for(let i=0;i<17;i++){
   const cx=w*(.075+.85*i/16),size=(tall?36:81)*unit*(.96+rand()*.13);
   for(let k=-6;k<=6;k++){
    let a=k*.18;
    for(let j=0;j<size;j++){
     let u=j/size,x=cx+j*sin(a),y=shore-j*cos(a)-j*.3*(1-u);
     point(x+rand()*.8,y,gold,(.19+rand()*.53)*unit*(tall?.38:.86)*(.34+u));
     if(j+1>=size)star(x,y,ivory,tall?.5:1.45)
    }
   }
  }
  for(let i=0;i<w*1.4;i++)point(rand()*w,shore-2-rand()**3*8*unit,rand()<.65?ivory:ice,rand()**3*1.1);
  const sky=layer(),raw=sky.createImageData(w,shore);
  for(let i=0,j=0;i<light.length;i+=3,j+=4){
   for(let k=0;k<3;k++)raw.data[j+k]=min(255,light[i+k]);
   raw.data[j+3]=255
  }
  sky.putImageData(raw,0,0);
  const final=layer(),tmp=layer();
  final.fillStyle='#060811';final.fillRect(0,0,w,h);
  final.globalCompositeOperation='lighter';final.drawImage(sky.canvas,0,0);
  for(const [radius,gain] of [[1.6,1.2],[5,.83],[18,.74],[42,.53]]){
   tmp.clearRect(0,0,w,h);tmp.filter='blur('+radius*unit+'px)';tmp.drawImage(sky.canvas,0,0);
   final.globalAlpha=min(gain,1);final.drawImage(tmp.canvas,0,0);
  }
  final.globalAlpha=1;
  const pixels=final.getImageData(0,0,w,h),rgba=pixels.data;
  // Sample the actual RGB radiance of the shells at two diffusion distances.
  // A low-resolution light field stays fixed while the density crosses it.
  const spacing=max(1.5,unit*2.6),cols=Math.ceil(w/spacing),rows=Math.ceil(shore/spacing);
  const haze=document.createElement('canvas');haze.width=cols;haze.height=rows;
  const plume=haze.getContext('2d'),vapor=plume.createImageData(cols,rows);
  const lighting=new Float32Array(cols*rows*3);
  for(const [radius,weight] of [[28,.56],[88,.76]]){
   plume.filter='blur('+radius*unit/spacing+'px)';
   plume.clearRect(0,0,cols,rows);
   plume.drawImage(final.canvas,0,0,w,shore,0,0,cols,rows);
   const src=plume.getImageData(0,0,cols,rows).data;
   for(let j=0;j<rows*cols;j++)for(let k=0;k<3;k++){
    lighting[j*3+k]+=weight*max(0,src[4*j+k]-[6,8,17][k]*src[4*j+3]/255);
   }
  }
  plume.filter='none';
  // Cache a tile of warped multi-scale noise. Advection uses two different
  // wind speeds to keep the rising plumes distinct from the high clouds.
  const field=new Float32Array(512*512);
  function octave(n){
   const grid=Float32Array.from({length:n*n},rand);
   return (u,v)=>{
    const a=u*n,b=v*n,x=floor(a),y=floor(b);
    let dx=a-x,dy=b-y;dx*=dx*(3-2*dx);dy*=dy*(3-2*dy);
    const i=x&(n-1),j=(x+1)&(n-1),r=(y&(n-1))*n,t=((y+1)&(n-1))*n;
    return (grid[r+i]*(1-dx)+grid[r+j]*dx)*(1-dy)+(grid[t+i]*(1-dx)+grid[t+j]*dx)*dy-.5
   }
  }
  const wx=octave(8),wy=octave(8),bands=[8,16,32,64,128,256].map(octave);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
   let u=x/512,v=y/512,px=u+.087*wx(u,v),py=v+.087*wy(u,v);
   let val=0,gain=1;
   for(const band of bands){val+=gain*band(px,py);gain*=.71}
   field[512*y+x]=val;
  }
  function density(x,y){
   const i=floor(x),j=floor(y),a=i&511,b=(i+1)&511,c=(j&511)*512,d=((j+1)&511)*512;
   const u=x-i,v=y-j;
   return (field[a+c]*(1-u)+field[b+c]*u)*(1-v)+(field[a+d]*(1-u)+field[b+d]*u)*v;
  }
  function scatter(t){
   const out=vapor.data;
   for(let y=0;y<rows;y++){
    const v=y*spacing/unit,wind=t*(2.7+1.4*sin(v*.009)),ceiling=min(1,y/rows*8);
    for(let x=0;x<cols;x++){
     const u=x*spacing/unit,j=y*cols+x;
     const a=density(u*.69-wind,v*.81+t*1.7),b=density(u*1.41-t*5.1,v*1.45+t*3.1);
     const smoke=max(0,min(1,.42+.78*a+.52*b));
     const strength=ceiling*(.38+1.53*smoke*smoke*(3-2*smoke));
     const i=j*3,r=lighting[i],g=lighting[i+1],bl=lighting[i+2],lum=(r+g+bl)*.333;
     const gain=1.86*strength/(1+.024*lum);
     out[j*4]=(r*.85+lum*.15)*gain;
     out[j*4+1]=(g*.85+lum*.15)*gain;
     out[j*4+2]=(bl*.85+lum*.15)*gain;
     out[j*4+3]=255;
    }
   }
   plume.putImageData(vapor,0,0);
   return haze;
  }
  for(let y=shore;y<h;y++){
   const depth=(y-shore)/(h-shore),opacity=.66-.45*depth;
   let sx=0,sy=0,power=0;
   for(let x=0;x<w;x++){
    if(rand()<.16||x===0){
     sx=(rand()-.5)*w*(.03+.19*depth);
     sy=shore-1-(y-shore)*2.8*(.32+rand()*1.7);
     power=opacity*(.13+1.19*rand()**2);
    }
    let idx=4*(max(0,sy|0)*w+min(w-1,max(0,(x+sx)|0)));
    for(let k=0;k<3;k++)rgba[(y*w+x)*4+k]+=rgba[idx+k]*power;
   }
  }
  final.putImageData(pixels,0,0);
  return {width,height,w,h,shore,glints,layer:final.canvas,unit,scatter}
 }
 window.paintFront=(canvas,t=0)=>{
  const {width,height}=canvas;
  if(!width||!height)return;
  if(!cache||cache.width!==width||cache.height!==height)cache=build(width,height);
  const {w,h,shore,layer,glints,unit,scatter}=cache;
  const ctx=canvas.getContext('2d');ctx.save();ctx.setTransform(width/w,0,0,height/h,0,0);
  ctx.drawImage(layer,0,0);
  for(let y=shore;y<h;y+=2){
   const dx=unit*(1.6+7*(y-shore)/(h-shore))*sin(y*12.5+t*1.9)*cos(y*.072-t);
   ctx.drawImage(layer,0,y,w,2,dx,y,w,2)
  }
  ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fff2d0';
  const lit= scatter(t);
  ctx.drawImage(lit,0,0,w,shore);
  for(let y=shore;y<h;y+=2){
   const z=(y-shore)/(h-shore);
   const dx=(.01+.095*z)*w*sin(y*13.03+t*.7)*cos(y*.39-t*.37);
   const depth=z*(.54+.35*sin(y*28.8+t*.98));
   ctx.globalAlpha=(.85-.39*z)*(.62+.35*sin(y*17.7+t*.9));
   ctx.drawImage(lit,0,(lit.height-2)*(1-depth),lit.width,2,dx,y,w,2);
  }
  for(const [x,y,phase,frequency] of glints){
   const alpha=sin(phase+frequency*t);
   if(alpha>.62){ctx.globalAlpha=(alpha-.62)*1.4;ctx.fillRect(x,y,unit*1.65,unit*1.65)}
  }
  ctx.restore()
 }
})();
