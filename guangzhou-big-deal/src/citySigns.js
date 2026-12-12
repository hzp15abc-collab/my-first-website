// Local sign painter. Packed regions have gutters to keep mip levels clean on phone GPUs.
import { Batch,surface,TAU } from './cityGeometry.js';

const families='"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
const ivory='#fff5d6', navy='#233d50';
function block(g,x,y,w,h,c) {g.fillStyle=c;g.fillRect(x,y,w,h);}
function circle(g,x,y,r,c) {g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
function label(g,str,x,y,size,color,w) {
  g.textAlign='center';g.textBaseline='middle';g.font='900 '+size+'px '+families;
  g.fillStyle=color;g.fillText(str,x,y,w);
}

export function createPainter(random) {
  const side=2048, {ctx,texture}=surface(side);
  const signs=new Batch(texture), walls=new Batch(texture),cache=new Map();
  const rows=new Map();let nextY=0;
  function pack(id,w,h,draw) {
    if(cache.has(id))return cache.get(id);
    let row=rows.get(h);
    if(!row||row.x+w>side){
      row={x:0,y:nextY};rows.set(h,row);nextY+=h;
    }
    const {x,y}=row;
    if (y+h>side)throw Error('City façade texture is full');
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();draw(ctx,w,h);ctx.restore();
    const u=(x+3)/side,U=(x+w-3)/side,V=1-(y+3)/side,v=1-(y+h-3)/side;
    const uv=[[u,v],[U,v],[U,V],[u,V]];
    row.x+=w;cache.set(id,uv);
    return uv;
  }
  function banner(name,bg,fg=ivory) {
    return pack('b'+name,256,64,(g,w,h)=>{
      block(g,0,0,w,h,bg);
      g.lineWidth=2;g.strokeStyle=fg;g.strokeRect(7,6,242,52);
      for(let u of [15,241]){
        circle(g,u,32,5,fg); circle(g,u,32,2,bg);
        for(const s of [-1,1])circle(g,u,32+s*11,2.2,fg);
      }
      label(g,name,130,34,43,'#24102399',204);label(g,name,128,31,43,fg,204);
    });
  }
  function blade(name,bg,fg=ivory) {
    return pack('v'+name,64,192,(g,w,h)=>{
      block(g,0,0,w,h,bg);g.lineWidth=2;g.strokeStyle=fg;g.strokeRect(8,7,48,178);
      const chars=Array.from(name).slice(0,4);
      const pitch=154/chars.length;
      chars.forEach((c,i)=>label(g,c,32,17+pitch*(i+.5),Math.min(41,pitch),fg,40));
      circle(g,32,14,3.7,fg);circle(g,32,178,3.7,fg);
    });
  }
  function glass(style) {
    return pack('g'+(style%5),256,256,(g,w,h)=>{
      const [a,b,c,d]=[
        ['#225980','#8edcec','#233e62','#bdfffa'],['#377e90','#75d1c2','#23375b','#ddffff'],
        ['#4b567e','#e27760','#3b3a66','#ffdc8a'],['#156e95','#b8edf6','#247baf','#83efef'],
        ['#423858','#8591d2','#3d416d','#e0deff']
      ][style%5];
      const grad=g.createLinearGradient(0,0,98,256);
      grad.addColorStop(0,b); grad.addColorStop(.37,a); grad.addColorStop(1,c);
      block(g,0,0,w,h,grad);
      const floors=[9,6,7,10,9][style%5],cols=[8,6,7,4,8][style%5];
      for(let j=0;j<floors;j++){
        const t=j*h/floors;
        block(g,0,t,w,3,c);block(g,0,t+3,w,1.5,b);
        for(let i=0;i<cols;i++){
          if(random()>.49)block(g,i*w/cols,t+4,w/cols,h/floors-4,random()>.88?d+'cc':c+'44');
        }
      }
      for(let i=0;i<=cols;i++) {
        const u=i*w/cols;
        block(g,u-1,0,2.5,h,c);block(g,u+1,0,1,h,d+'7b');
      }
      for (let i=-250;i<220;i+=115) {
        g.beginPath();g.moveTo(i+138,0);g.lineTo(i+187,0);g.lineTo(i+49,h);g.lineTo(i,h);g.closePath();g.fillStyle='#afffff22';g.fill();
      }
    });
  }
  // Colourful display window with bakery trays, flowers, fabric bolts or a menu.
  function door(style){
    return pack('d'+style,256,128,(g,w,h)=>{
      const colors=['#ffae43','#ff704e','#ffda7c','#a8dfb9','#f8e0be','#e04754','#84ddde'];
      const glow=g.createLinearGradient(0,0,0,h);
      glow.addColorStop(0,'#37233b');glow.addColorStop(.6,style===3?'#467782':'#995844');glow.addColorStop(1,'#311e31');
      block(g,0,0,w,h,glow);
      for(let i=0;i<8;i++)circle(g,i*32+17,15,3.8,'#fff78e');
      for(const u of [8,157]){
        if (style===3){
          block(g,u,18,88,86,'#6bc4d566');block(g,u+8,25,23,80,'#dcffff44');
        }else if(style===2){
          block(g,u+4,23,76,48,ivory);
          for(let i=0;i<5;i++){
            label(g,['茶','饭','面','粥','粉'][i],u+14+14*i,37,14,'#b03932',14);
            for(let j=0;j<3;j++)block(g,u+10+14*i,48+6*j,9,3,'#62322f');
          }
          block(g,u,78,86,30,'#ffc361');
        }else{
          for(let j=0;j<3;j++){
            const top=48+j*29;
            block(g,u,top,90,4,'#ea985e');
            for(let i=0;i<9;i++){
              const c=colors[Math.floor(random()*colors.length)];
              if(style===1)block(g,u+i*10,top-23,8,23,c);
              else circle(g,u+i*10+7,top-6,5+random()*3,c);
            }
          }
        }
        block(g,u,102,90,26,'#7c442e');block(g,u,105,90,4,'#f4b15b');
      }
      block(g,102,16,51,111,'#32788b');
      block(g,111,20,10,96,'#8dbac8');block(g,141,59,5,13,ivory);
      for(const u of [0,96,150,245])block(g,u,0,9,h,navy);
      block(g,0,0,w,8,navy);
    });
  }
  function period(style){
    return pack('a'+style,256,128,(g,w,h)=>{
      const wall=['#fcd39c','#ffebbf','#ac5439','#87c0ac','#f1b167','#ffbaa0','#9caeae'][style%7];
      const wood=['#934736','#1e6158','#67372c','#285b5f','#cc6540','#944343','#45778a'][style%7];
      block(g,0,0,w,h,wall);
      for(let k=0;k<12;k++) {
        block(g,0,k*12,256,1.5,'#79352934');
        if(style===2)for(let u=-1;u<9;u++)block(g,32*u+(k%2)*16,k*12,2,12,'#ffae7a80');
      }
      for(let n=0;n<3;n++){
        const px=46+n*82;
        const arch=style===1||style===2||style===3;
        function windowPath(r,y0,y1,c) {
          g.beginPath();g.moveTo(px-r, y1);
          if(arch)g.arc(px, y0+r,r,Math.PI,2*Math.PI);
          else{g.lineTo(px-r,y0);g.lineTo(px+r,y0);}
          g.lineTo(px+r,y1);g.closePath();g.fillStyle=c;g.fill();
        }
        windowPath(32,11,114,ivory);windowPath(27,17,110,wood);
        windowPath(22,22,104,(n+style)%4===0?'#ffbe5c':'#255067');
        block(g,px-19,41,8,57,'#fff6ca3d');
        block(g,px-22,45,44,4,wood);
        for (let q=-1;q<=1;q++)block(g,px-1.5+q*11,45,3,60,wood);
        block(g,px-22,77,44,4,wood);
        block(g,px-33,111,66,7,ivory);block(g,px-33,118,66,4,'#5d3f3860');
      }
      block(g,0,0,w,7,'#5033334a');
    });
  }
  const wing=pack('trim',256,32,g=>{
    block(g,0,0,256,32,'#ae482e');
    for(let i=0;i<16;i++) {
      block(g,i*16,0,6,32,'#ffc886');block(g,i*16+12,0,4,32,'#883733');
    }
    block(g,0,24,256,4,'#ffc065');
  });
  return {walls,signs,banner,blade,door,period,glass,wing,
    mount(root){walls.mount(root,'骑楼花窗 · 橱窗');signs.mount(root,'广府招牌 · 霓虹灯箱',{unlit:true});}};
}
