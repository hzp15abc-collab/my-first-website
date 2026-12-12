// Tideblade · Far water, schools and the broken aqueduct.
window.Water=(()=>{
  'use strict';
  const {sin,cos,max,min,PI}=Math, TAU=2*PI;
  const depths=[
    null,
    ['#4feae6','#0b78b1','#061951','#08245a','#60e9f0','#dcffd4','#073d6f'],
    ['#5275ad','#23407e','#110e34','#110e36','#9884ed','#d2bbff','#99bcff'],
    ['#ffba7a','#9a525b','#240f32','#210e31','#ffa169','#ffc781','#29143a']
  ];
  const cycle=(v,n)=>v-n*Math.floor(v/n);
  let strip,theme;
  // Only one cached midground is needed across a campaign.
  function aqueduct(stage,colors){
    const band=document.createElement('canvas');
    band.width=2176;band.height=284;
    const c=band.getContext('2d'),stone=colors[3],rim=colors[4];
    let seed=1247+stage*19;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
    const path=(color,...a)=>{
      c.fillStyle=color;c.beginPath();
      for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
      c.closePath();c.fill();
    };
    function fronds(x,y,s) {
      c.fillStyle=stone;
      for(let k=0;k<7;k++){
        const reach=s*(rand()-.5)*2,height=s*(.3+rand());
        c.beginPath();c.moveTo(x-4,y);
        c.bezierCurveTo(x,y-height*.7,x+reach*.6,y-height*.45,x+reach,y-height);
        c.quadraticCurveTo(x+3+reach*.36,y-height*.4,x+3,y);c.fill();
      }
    }
    function spire(x,y,w){
      c.save(); c.translate(x,y);c.rotate((rand()-.5)*.38);
      path(stone,-w,280,-w,11,-w-6,5,-w-7,-2,-6,0,2,-9,4,-4,w+7,-6,w+6,5,w,11,w,280);
      path(rim+'2a',-w,11,-w*.67,15,-w*.67,150,-w,166);
      path(rim+'28',-w-7,-2,-6,0,2,-9,4,-4,w+7,-6,w+7,-3,0,4,-w-6,2);
      for(let i=0;i<4;i++) {
        let x=(rand()-.5)*w*2;
        c.strokeStyle=stone;c.lineWidth=1.8;
        c.beginPath();c.moveTo(x,4);
        c.quadraticCurveTo(x+24,30,x+8,35+rand()*31);c.stroke();
      }
      fronds(-w*.4,2,w);
      c.restore();
    }
    function span(x,y,size) {
      c.save();c.translate(x,y);c.scale(size,size);
      // Broken arches have no full horizontal surface that suggests a playable ledge.
      c.fillStyle=stone;c.beginPath();c.moveTo(-72,38);
      c.lineTo(-56,18);c.lineTo(-23,11);c.lineTo(-13,-2);
      c.lineTo(32,5);c.lineTo(119,3);c.lineTo(165,9);
      c.lineTo(174,19);c.lineTo(187,24);c.lineTo(183,38);
      c.quadraticCurveTo(143,36,137,97);
      c.lineTo(135,320);c.lineTo(105,320);c.lineTo(108,90);
      c.bezierCurveTo(108,3,12,6,12,90);c.lineTo(13,320);c.lineTo(-18,320);c.lineTo(-13,92);
      c.quadraticCurveTo(-16,25,-72,38);c.fill();
      path(rim+'23',-54,18,-23,11,-13,-2,32,5,119,3,165,9,161,13,72,9,-6,7);
      // Thin seams and chips make the broken stone readable at very low opacity.
      for(let k=0;k<11;k++){
        const angle=PI*(k+.5)/11, dx=cos(angle),dy=sin(angle);
        path(rim+'27',60+50*dx,84-58*dy,60+64*dx,84-73*dy,61+61*dx,84-68*dy);
      }
      for(let k=0;k<10;k++){
        const x=15+k*10,y=3+3*sin(k*3.33);
        path(stone,x,y,x+2,y-5,x+8,y-4,x+9,y+7,x,y+8);
      }
      for(const x of [0,123]){
        path(stone,x-22,69,x+20,69,x+18,82,x+11,87,x-12,88,x-20,82);
        path(rim+'2c',x-22,69,x+20,69,x+19,73,x-21,73);
        path(rim+'17',x-12,88,x-7,89,x-7,260,x-13,260);
      }
      for(let x=-33;x<150;x+=17+rand()*25)fronds(x,11,4+rand()*20);
      c.restore();
    }
    for(const [x,y,s] of [[215,103,.72],[946,68,1.13],[1627,113,.92]])span(x,y,s);
    for(const [x,y,w] of [[92,61,19],[436,133,15],[735,82,17],[1267,117,19],[1325,146,20],[1840,58,17],[2020,140,12]])spire(x,y,w);
    for(let x=8;x<2110;x+=18+rand()*66)fronds(x,223+rand()*40,20+rand()*63);
    return band;
  }
  function shoal(c,x,y,dir,scale,t,color,id){
    c.save();c.translate(x,y);c.scale(scale*dir,scale);
    c.fillStyle=color;c.beginPath();
    for(let i=0;i<17;i++){
      const a=i*7.71+id, z=1+.28*sin(a+t*.76),
        u=-8*i+sin(a*5)*9+cos(a+t)*5,
        v=sin(a)*(4+i*.93)+sin(t*.9+a)*2.9+i*.55,
        tail=sin(t*6+a)*1.16;
      c.moveTo(u+5*z,v);
      c.quadraticCurveTo(u+z,v-3*z,u-3*z,v-.3*z);
      c.lineTo(u-6*z,v+tail-2*z);c.lineTo(u-5*z,v+tail);c.lineTo(u-6*z,v+tail+2*z);
      c.lineTo(u-3*z,v+.3*z);
      c.quadraticCurveTo(u+z,v+2.8*z,u+5*z,v);
    }
    c.fill();c.restore();
  }
  function medusa(c,x,y,s,t) {
    c.save();c.translate(x,y); c.scale(s,s);c.strokeStyle='#c19dffc0'; c.lineWidth=1;
    c.beginPath();
    for(let i=-2;i<=2;i++) {
      const end=22+8*cos(i);
      c.moveTo(i*4,1);
      c.bezierCurveTo(i*2-7*sin(t+i),10,i*2+8*cos(t),18,i*5+6*sin(t+2),end);
    }
    c.stroke();
    c.scale(1+.14*sin(t),1-.14*sin(t)); c.beginPath();c.moveTo(-13,1);
    c.bezierCurveTo(-14,-15,13,-15,13,1); c.quadraticCurveTo(0,5,-13,1);
    c.fillStyle='#b785ff88';c.fill();c.stroke();
    c.beginPath();c.moveTo(-10,-4);c.quadraticCurveTo(0,-16,10,-4);
    c.quadraticCurveTo(0,-9,-10,-4);c.fillStyle='#cebfff88';c.fill();
    c.beginPath();c.moveTo(-5,1);c.quadraticCurveTo(-6,-14,0,-9);
    c.quadraticCurveTo(5,-10,6,1);c.strokeStyle='#ffdfffa0';c.stroke();
    c.beginPath(); c.ellipse(0,0,7,2,0,0,TAU); c.fillStyle='#ffdcff';c.fill();
    c.restore();
  }
  function draw(c,img,w,h,stage,cam,len,t){
    c.save();
    const colors=depths[stage]||depths[1],alpha=c.globalAlpha;
    let focus=w*.47;
    const iw=img&&(img.naturalWidth??img.width),ih=img&&(img.naturalHeight??img.height);
    if(iw&&ih&&img.complete!==false){
      // Exclude the seam between panels, even on bilinear downsampling.
      const sh=stage===1?ih:ih/2-4, sy=stage===3?ih/2+4:0;
      const zoom=max(h/sh,(w+min(114,w*.105))/iw);
      const progress=len-w>480?min(1,max(0,cam/(len-w))):min(.8,max(.2,.5+(cam-(len-w)/2)*.001));
      const start=stage===1?.30:stage===2?.32:.16;
      const left=(iw*zoom-w)*(start+(1-start)*progress);
      const top=(sh*zoom-h)*(stage===3?.13:.035);
      c.drawImage(img,left/zoom,sy+top/zoom,w/zoom,h/zoom,0,0,w,h);
      focus=(stage===1?.445:.505)*iw*zoom-left;
    }else{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,colors[0]);g.addColorStop(.46,colors[1]);g.addColorStop(1,colors[2]);
      c.fillStyle=g;c.fillRect(0,0,w,h);
    }
    // Sun columns drift across the water surface; they fade well above the player.
    const rays=c.createLinearGradient(0,0,0,h*.66);
    rays.addColorStop(0,colors[5]+'25');rays.addColorStop(.47,colors[5]+'14');rays.addColorStop(1,colors[5]+'00');
    c.fillStyle=rays;
    for(let j=0;j<7;j++){
      const x=focus+(j-3)*28+13*sin(t*.51+j*17),
        vx=(j-4)*41+sin(t*.45+j)*16,d=16+12*sin(j*3.8+.35*t);
      c.globalAlpha=alpha*(.66+.31*sin(t*.8+j));c.beginPath();
      c.moveTo(x,0);c.lineTo(x+d,0); c.lineTo(x+vx+2*d+10,h*.66);c.lineTo(x+vx,h*.66); c.fill();
    }
    const range=w+360;
    c.globalAlpha=alpha*(stage===2?.45:.51);
    shoal(c,cycle(.41*w+180+t*25-cam*.17,range)-180,
      h*.285+sin(t*.67)*11,1,.91,t,colors[6],1);
    c.globalAlpha=alpha*.37;
    shoal(c,cycle(.76*w+180-t*19-cam*.21,range)-180,
      h*.448+cos(t*.45)*13,-1,.65,t,colors[6],2);
    if(stage===2)for(let i=0;i<3;i++){
      const a=i*7.9+t;
      c.globalAlpha=alpha*(.56+.12*sin(a));
      medusa(c,cycle((.16+i*.4)*w-cam*.205+8*cos(.62*a),w+64)-32,
        h*(.23+i*.09)+sin(1.36*a)*9,.52+.19*i,1.68*a);
    }
    if(theme!==stage){strip=aqueduct(stage,colors);theme=stage;}
    c.globalAlpha=alpha*(stage===1?.38:.31);
    for(let x=-cycle(cam*.38,strip.width);x<w;x+=strip.width)c.drawImage(strip,x,h-284);
    const shade=c.createLinearGradient(0,h*.34,0,h);
    shade.addColorStop(0,colors[2]+'00');shade.addColorStop(.55,colors[2]+'45');shade.addColorStop(1,colors[2]+'dc');
    c.globalAlpha=alpha;c.fillStyle=shade;c.fillRect(0,h*.34,w,h*.66);
    // Keep water bubbles round and dim so they cannot be mistaken for gems.
    c.lineWidth=.85;c.strokeStyle=colors[5];
    for(let layer=0;layer<2;layer++){
      const count=layer?11:17;
      c.beginPath();
      for(let i=0;i<count;i++){
        const a=i*41.28+layer*3.62;
        const x=cycle(a*94+8*sin(t*.75+a)-cam*(layer?.57:.25),w+25)-12;
        const y=cycle(a*372-t*(11+sin(a)*4+layer*8),h+20)-10;
        const r=1.05+(layer?2.2:1.15)*(.5+.5*cos(a));
        c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);
        c.moveTo(x-.66*r,y);c.arc(x,y,r*.66,PI,PI*1.48);
      }
      c.globalAlpha=alpha*(layer?.34:.26);c.stroke();
    }
    c.restore();
  }
  return {draw};
})();
