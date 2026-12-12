// Tideblade · Cut stone gardens. Only the portal and lanterns animate per frame.
window.Reef = (() => {
  'use strict';
  const TAU = 2*Math.PI, {sin,cos} = Math;
  const themes = [
    ['#071332','#12284b','#174565','#22647a','#388a91','#4edbbb','#b4ffe3','#167e76','#fe7669','#ffbe89'],
    ['#100f34','#25204e','#393979','#485297','#746bb6','#7aced7','#e8faff','#6260a6','#ff71aa','#ffd1b6'],
    ['#160e2a','#321833','#52223f','#854054','#c46066','#ff9161','#ffe4a8','#aa4856','#ff553e','#ffdf92']
  ];
  function poly(c,color,...a) {
    c.fillStyle=color;
    c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2) c.lineTo(a[i],a[i+1]);
    c.closePath(); c.fill();
  }
  function dot(c,x,y,r,color) {
    c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  }
  function line(c,col,w,...a) {
    c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.stroke();
  }
  function circle(c,color,r,w,a=0,b=TAU) {
    c.strokeStyle=color; c.lineWidth=w; c.beginPath(); c.arc(0,0,r,a,b); c.stroke();
  }
  function grad(c,top,end,...cols) {
    const g=c.createLinearGradient(0,top,0,end);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
    return g;
  }
  function glow(c,x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,col+'b0');g.addColorStop(.35,col+'55');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function gem(c,x,y,k,lit=true) {
    c.save(); c.translate(x,y); c.scale(k,k);
    poly(c,'#2b2444',0,-16,10,0,0,16,-10,0);
    poly(c,lit?'#ffc261':'#9e7d6e',0,-15,9,0,0,15,-9,0);
    poly(c,lit?'#27fff6':'#32576e',0,-11,6.5,0,0,11,-6.5,0);
    poly(c,lit?'#0689ab':'#1e334b',-6.5,0,2,-1,6.5,0,0,11);
    poly(c,lit?'#fffce7':'#81aaaa',0,-11,2,-1,-6.5,0);
    c.restore();
  }
  function build(w,h,stage,seed,floating) {
    const can=document.createElement('canvas');
    can.width=w+80;can.height=h+80;
    const c=can.getContext('2d'), p=themes[stage-1]||themes[0];
    c.translate(40,80);c.lineJoin=c.lineCap='round';
    let state=(seed|0)^Math.imul(w,52372129);
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
    const R=(a,b)=>a+rnd()*(b-a);
    // Carve a separate broken silhouette for each ledge.
    c.save();
    c.beginPath();c.moveTo(1,5);c.lineTo(w-2,4);
    if(floating){
      c.lineTo(w-4,h*.42); c.lineTo(w-13,h*.48);
      for(let x=w-18;x>14;x-=R(13,38)){
        const y=h*(.54+.28*sin(x/w*Math.PI))+R(-4,7);
        c.lineTo(x,y-5);c.lineTo(x-7,y);
      }
      c.lineTo(5,h*.44);
    }else{
      for(let y=18;y<h;y+=R(24,44)){
        const x=w-R(0,10);c.lineTo(x,y);c.lineTo(x-6,y+7);
      }
      c.lineTo(w-3,h); c.lineTo(4,h);
      for(let y=h-20;y>20;y-=R(26,48)){
        const x=R(0,9);c.lineTo(x,y);c.lineTo(x+7,y-6);
      }
    }
    c.closePath();c.clip(); c.fillStyle=p[0];c.fillRect(0,0,w,h);
    let lastGem=-240;
    for(let y=14;y<h;){
      let depth=R(33,63);
      for(let x=-R(12,60);x<w;){
        const b=x+R(48,121),q=y+R(.5,3.5),z=y+depth-R(.5,2.5), cut=R(4,13);
        const f=grad(c,q,z,p[2],rnd()<.4?p[1]:p[2],p[1]);
        poly(c,f,x+4,q,b-cut,q,b-2,q+7,b-3,z-5,b-8,z,x+cut,z,x,z-7,x,q+3);
        poly(c,p[3],x,q+3,x+4,q,b-cut,q,b-5,q+4,x+7,q+3,x+1,q+14);
        poly(c,p[0]+'95',b-3,z-5,b-8,z,x+cut,z,x,z-7,x+R(7,14),z-R(2,9),b-19,z-R(3,8),b-4,q+14);
        poly(c,p[4]+'35',x+6,q+3,b-cut,q+3,x+18,q+R(6,16),x+5,z-8);
        for(let i=0;i<15;i++){
          const u=R(x+7,b-10),v=R(q+5,z-4),d=R(.8,5);
          poly(c,rnd()<.5?'#98efe821':'#030f2c44',u,v,u+d,v-1,u+d*1.6,v+d*.35,u+1,v+d*.78);
        }
        if(rnd()<.51) {
          const u=R(x+15,b-12),d=R(-12,12);
          poly(c,p[0]+'d0',u,q,u+3,q,u+d,q+10,u+d-5,q+15,u+2*d,q+25,u+d-7,q+15,u+d-2,q+10);
        }else if (y<25 && b-x>68 && x>=0 && b<=w+4 && (x+b)/2-lastGem>152 && (!floating || h>64)) {
          const u=(x+b)/2,v=(q+z)/2; lastGem=u;
          for(const a of [-1,1]) {
            line(c,'#0b1538',3,u+a*8,v,u+a*14,v-6,u+a*26,v-6,u+a*26,v,u+a*19,v,u+a*15,v+5);
            line(c,'#dc9860',1.2,u+a*8,v-1,u+a*14,v-7,u+a*26,v-7,u+a*26,v-1,u+a*19,v-1,u+a*15,v+4);
          }
          gem(c,u,v,.65);
        }
        x=b;
      }
      y+=depth;
    }
    c.fillStyle=grad(c,10,h,'#040d2700',p[0]+'77',p[0]+'e8'); c.fillRect(0,10,w,h);
    c.restore();
    // Hanging kelp rosettes
    function ivy(x,y,len){
      let dx=R(-2,2);
      for(let k=0;k<len;k+=5){
        dx=.7*dx+R(-1.6,1.6);
        line(c,p[7],1.3,x,y,x+dx,y+6);
        x+=dx;y+=5;
        const a=rnd()<.5?-1:1,d=R(2,7)*(1-k/(len*1.6));
        poly(c,rnd()<.3?p[4]:p[7],x,y-2,x+d*a,y-1,x+d*a,y+d+2,x,y+2);
        line(c,p[5]+'ab',1,x,y-2,x+a*d,y-1);
        if(rnd()<.25)dot(c,x-a*2,y,1.5,p[5]);
      }
    }
    for(let x=R(5,22);x<w;x+=R(39,112)){
      const n=R(1,5),len=R(13,Math.min(h-17,90));
      for(let i=0;i<n && x+7*i<w-3;i++)ivy(x+7*i,10,len*R(.38,1));
    }
    // Irregular dressed stones with a clean, high-contrast landing line.
    for(let x=0;x<w;){
      let b=x+R(53,112);
      if(w-b<28)b=w;
      const z=R(13,20),k=R(3,7);
      poly(c,p[0],x,4,x+3,0,b-3,0,b,5,b-1,z-3,b-6,z+3,x+6,z+4,x,z);
      poly(c,grad(c,2,z,p[4],p[2],p[1]),x+1,4,b-2,4,b-2,z-4,b-6,z,x+6,z+1,x+1,z-1);
      poly(c,p[3],x+1,4,x+7,5,x+6,z+1,x+1,z-1);
      poly(c,p[5]+'6a',x+3,6,b-6,6,b-16,8,x+14,10);
      poly(c,p[5],x,4,x+3,0,b-3,0,b-1,4,b-k,7,x+4,6);
      poly(c,p[6],x,3,x+3,-1,b-3,-1,b-2,1,b-9,2,x+11,3,x+4,5);
      for(let q=x+7;q<b-5;q+=R(6,18)) {
        const y=R(5,z-4);line(c,rnd()<.5?p[5]+'89':p[0]+'88',1.4,q,y,q+R(1,6),y-.6);
      }
      x=b;
    }
    // Branching coral and water plants grow behind the player's silhouette.
    function fan(x,y,d,a,n) {
      const u=x+d*sin(a),v=y-d*cos(a);
      const mid=x+d*sin(a+.26)*.5;
      const pts=[x,y,mid,(y+v)/2,u,v];
      line(c,'#8e3658',n*1.35+2,...pts);
      line(c,p[8],n*1.25+1,...pts);
      line(c,p[9],n*.4+.4,x-.6,y-1,mid-.6,(y+v)/2-1,u-.7,v-.6);
      if(n>0) {
        fan(u,v,d*R(.58,.95),a+R(-.55,.28),n-1);
        fan(mid,(y+v)/2,d*R(.51,.85),a+R(.32,.97),n-1);
      }else dot(c,u,v,1.4,p[9]);
    }
    function tuft(x,d,bright) {
      for(let i=0;i<8;i++){
        const a=R(-1,1),u=x+a*d*.67,v=-d*R(.32,1)*(1-.3*Math.abs(a));
        const j=R(-6,6);
        c.fillStyle=grad(c,v,4,bright?p[5]:p[4],p[7],p[2]);c.beginPath();c.moveTo(x-3,2);
        c.bezierCurveTo(x-5,v*.54,u+j-4,v*.64,u,v);
        c.bezierCurveTo(u+1,v*.66,x+4,v*.48,x+3,2);c.fill();
        if(bright && i%3===0){dot(c,u,v,1.35,p[6]);glow(c,u,v,7,p[5]);}
      }
    }
    for(let x=R(10,42);x<w-12;x+=R(85,192)){
      const coral=rnd()<.6 || x<37;
      tuft(x,R(10,coral?27:18),false);
      if(coral) {
        const d=R(7,16);
        c.save(); c.translate(x,1); c.scale(rnd()<.42?-1:1,1); c.translate(-x,-1);
        fan(x,1,d,R(-.65,-.12),3);
        fan(x+3,1,d*.67,R(-1.2,-.9),2);
        c.restore();
      }
      tuft(x+7,R(8,18),true);
      if(x+39<w && rnd()<.8){
        for(let j=0;j<3;j++) {
          const u=x+R(12,35),d=R(2.5,7);
          poly(c,p[2],u-d,1,u-d*.6,-d*.65,u,-d,u+d*.7,-d*.65,u+d,1);
          poly(c,p[4],u-d,0,u-d*.6,-d*.65,u,-d,u+d*.7,-d*.65,u+1,-d*.43);
        }
      }
    }
    for(let x=12;x<w-10;x+=R(22,70)) {
      if(rnd()<.3){
        const r=R(4,7);
        for(let i=-3;i<=3;i++)line(c,i%2?p[9]:'#ffead3',2,x,1,x+r*sin(i*.38),-r*cos(i*.38));
        line(c,p[8],2,x-2,1,x+2,1);
      }else tuft(x,R(3,8),rnd()<.5);
    }
    // Tiny spillover on the front of the stone, below the landing edge.
    for(let x=R(7,49);x<w-26;x+=R(64,162)){
      const end=Math.min(w-4,x+R(18,53));
      for(let u=x;u<end;u+=R(3,8)){
        const v=R(3,7),d=R(1,4);
        poly(c,p[7],u-d,v-1,u+d,v,u+d,v+d,u,v+d*1.9,u-d,v+d*.75);
        poly(c,p[5],u-d,v-1,u+d,v,u+1,v+d,u-d,v+d*.75);
        line(c,p[6],1.2,u-d,v-1,u+d,v);
      }
    }
    return can;
  }
  function gate(c,t,open) {
    c.save(); c.translate(0,-75); c.lineCap='round'; c.lineJoin='round';
    const light=open?'#74fff5':'#638391', gold=open?'#ffd583':'#a48772';
    // Twin stone flukes hold up a ring of engraved bronze.
    for(const a of [-1,1]){
      c.save();c.scale(a,1);
      poly(c,'#131936',18,74,20,49,35,12,47,13,45,45,56,61,58,74);
      poly(c,'#296370',24,68,37,18,44,18,41,47,50,68);
      poly(c,'#20405a',28,67,39,20,41,45,47,68);
      line(c,gold,2,34,65,36,54,44,55,47,62);
      poly(c,'#142740',42,7,52,-11,61,-29,62,-9,55,7,43,18);
      poly(c,'#327a80',45,6,52,-8,60,-24,58,-8,49,10);
      line(c,gold,2,58,-19,55,-4,49,4);c.restore();
    }
    dot(c,0,0,55,'#10152e');
    circle(c,'#316774',51,5);
    circle(c,gold,49,1.5);
    circle(c,'#1d3852',44,8);
    circle(c,gold,40,2);
    c.save();
    c.rotate(open?t*.16:0);
    for(let i=0;i<24;i++){
      c.rotate(TAU/24);
      if(i%3===0)poly(c,gold,0,-48,3,-44,0,-41,-3,-44);
      else if(i%2) line(c,'#49949b',1.7,-2,-46,0,-43,2,-46);
      else line(c,'#49949b',1.7,0,-46,0,-43);
    }
    c.restore();
    for(let i=-1;i<=1;i++){
      c.save();c.rotate(.43*i);
      poly(c,'#122542',-11,-49,-9,-63,0,i?-68:-82,10,-62,11,-49,0,-43);
      poly(c,'#33717a',-8,-55,0,i?-66:-78,8,-55);
      line(c,gold,1.7,-8,-57,0,i?-65:-77,8,-57);c.restore();
    }
    gem(c,0,-57,1.08,open);
    for(const side of [-1,1])gem(c,side*52,1,.72,open);
    poly(c,'#0e1730',-62,75,-58,66,-35,65,-26,58,26,58,35,65,58,66,62,75);
    line(c,'#539795',3,-56,67,-34,67,-26,60,26,60,34,67,56,67);
    line(c,gold,1.7,-48,71,48,71);
    if(open){
      glow(c,0,0,91,'#00ffe3');
      const core=c.createRadialGradient(0,0,0,0,0,39);
      core.addColorStop(0,'#edfff8');core.addColorStop(.23,'#3bf6ed');
      core.addColorStop(.68,'#007ea9');core.addColorStop(1,'#0de4e4');
      dot(c,0,0,39,core);
      c.save();
      c.rotate(-t*1.5);
      for(let i=0;i<6;i++){
        c.rotate(TAU/6);c.beginPath();c.moveTo(0,-37);
        c.bezierCurveTo(-33,-30,-26,5,-5,8);
        c.bezierCurveTo(-23,2,-24,-23,0,-37);
        c.fillStyle=i%2?'#c0fff8aa':'#23e1ea';c.fill();
      }
      c.restore();
      circle(c,light,38,2+sin(3*t));
      for(let i=0;i<16;i++){
        const k=(i*.618+t*.42)%1;
        dot(c,36*sin(i*181+k*2),66-126*k,1.8*sin(k*Math.PI),'#c0fff7');
      }
    }else{
      dot(c,0,0,38,'#0e1934');circle(c,'#314456',32,1.5);
      for(const a of [-1,1]){
        line(c,'#2a475f',4,27*a,27,-27*a,-27);
        line(c,light,1,27*a,26,-27*a,-28);
      }
      circle(c,'#a48976',11,4,Math.PI,TAU);
      poly(c,'#c19a70',-13,14,-15,11,-15,-2,15,-2,15,11,13,14);
      line(c,'#f6cc98',1.5,-13,-1,13,-1);
      dot(c,0,5,3,'#132042');line(c,'#132042',2,0,6,0,10);
    }
    c.restore();
  }
  function beacon(c,t,lit) {
    c.save();c.lineJoin='round';c.lineCap='round';
    const gold=lit?'#fff1a1':'#bf9769', light=lit?'#65ffff':'#628994';
    poly(c,'#11203c',-23,0,-18,-10,-10,-13,-9,-27,9,-27,10,-13,18,-10,23,0);
    poly(c,'#265975',-18,-2,-13,-9,-7,-12,-5,-26,5,-26,7,-12,13,-9,18,-2);
    line(c,gold,2,-15,-6,15,-6);
    line(c,light,2,-4,-17,0,-12,4,-17);
    for(const a of [-1,1]){
      c.save();c.scale(a,1);
      poly(c,'#172544',-6,-21,9,-35,24,-47,18,-27,5,-21);
      poly(c,'#30747c',0,-23,19,-39,15,-29);
      line(c,gold,2,2,-24,20,-41,17,-32);
      c.restore();
    }
    if(lit){
      glow(c,0,-45,54,'#00ffe1');
      for(let i=0;i<7;i++){
        const k=(t*.62+i*.14286)%1;
        dot(c,23*sin(i*32+k*3),-20-k*59,1.6*sin(k*Math.PI),'#dcfff2');
      }
    }
    c.translate(0,-51-3*sin(t*2.4));
    if(!lit)glow(c,0,0,27,'#ffb44b');
    c.save();c.rotate(t*.9);
    for(let i=0;i<4;i++)circle(c,lit?light:gold,19,1.5,i*1.571,i*1.571+.88);
    c.restore();
    gem(c,0,0,1.12,lit);
    if(lit)glow(c,0,0,17,'#d0fff8');
    c.restore();
  }
  return {build,gate,beacon};
})();
