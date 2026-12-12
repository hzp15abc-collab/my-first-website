// A single cylindrical textile pattern per costume. Each piece is drawn once
// at asset creation; the vertex colours still carry the shading of the folds.
import * as T from 'three';

const cache=new Map();
const W=512,H=288;
export function textile(id,base) {
  if(cache.has(id))return cache.get(id);
  if(typeof document==='undefined')return null;
  const page=document.createElement('canvas');
  page.width=W;page.height=H;
  const pen=page.getContext('2d',{alpha:false});
  if(!pen)return null;
  pen.fillStyle='#'+base.toString(16).padStart(6,'0');
  pen.fillRect(0,0,W,H);
  pen.lineJoin='round';pen.lineCap='round';
  function draw(path,colour,r=0){
    const p=new Path2D(path);
    if(r){pen.lineWidth=r;pen.strokeStyle=colour;pen.stroke(p)}
    else {pen.fillStyle=colour;pen.fill(p)}
  }
  function ring(x,y,r,col,weight=0){
    pen.beginPath();pen.arc(x,y,r,0,2*Math.PI);
    pen.fillStyle=pen.strokeStyle=col;pen.lineWidth=weight||1;
    if(weight)pen.stroke();else pen.fill();
  }
  function at(x,y,scale,paint){
    pen.save();pen.translate(x,y);pen.scale(scale*1.10,scale);paint();pen.restore();
  }
  const suit=id==='liangguan'||id==='baolong';
  const singer=id==='chaoluoming',kun=id==='kun';
  const gold='#e6a03d',pale='#ffe4a5',thread='rgba(255,255,255,.18)',shadow='rgba(8,5,24,.42)';
  if(suit||kun) {
    for(let x=0;x<W;x+=8)draw('M'+x+' 0v255','rgba(221,225,248,.08)',.9);
  }
  for(const x of [0,256,512]){
    pen.save();pen.translate(x,0);
    draw('M-8 0Q-30 41 -8 100L-10 238H10L8 100Q30 41 8 0','rgba(17,9,34,.22)');
    draw('M0 0V239',shadow,3);
    draw('M2 0V239',thread,1);
    pen.restore();
  }
  for(let y of [suit?228:214,suit?231:217]){
    draw('M0 '+y+'h512',shadow,1.2);
    draw('M0 '+(y+1)+'h512',thread,.8);
  }
  pen.save();pen.translate(384,0);
  draw('M-95 25Q0 68 95 25',shadow,2);
  draw('M-95 27Q0 70 95 27',thread,.9);
  if(suit){
    draw('M0 27v213',shadow,2);
    draw('M1 27v213',thread,.8);
    for(let s of [-1,1]){
      pen.save();pen.scale(s,1);
      draw('M72 47Q38 120 57 183L62 245',shadow,2);
      draw('M74 47Q40 120 59 183L64 245',thread,.9);
      pen.restore();
    }
  }
  if(id==='jiba'){
    // Copper-red cockerel on a washed cotton tee.
    at(0,104,.91,()=>{
      const red='#ae3134',ember='#dc5926';
      ring(0,0,49,'#a4a8bd',1.6);ring(0,0,44,'#a4a8bd',.8);
      draw('M-37 31Q-34 3 -5 -12Q-17 -10 -26 -18Q-15 -16 -14 -34Q-7 -30 -5 -23Q-1 -40 6 -43L7 -25Q17 -36 22 -36Q21 -26 15 -19Q31 -20 32 -26Q36 -13 22 -9L35 -1L21 1Q21 7 29 12Q14 20 13 5Q4 14 20 34Q-5 28 -3 10Q-15 16 -16 39Q-23 22 -15 9Q-26 15 -37 31Z',red);
      draw('M-28 14Q-10 -7 10 -10L22 -8Q14 -7 13 -4Q8 -2 7 -6Q-8 -3 -28 14Z','#f9c45f');
      draw('M-4 42Q-2 31 8 32Q23 42 41 16Q32 38 15 43Q6 45 -4 42Z',ember);
      ring(11,-6,1.8,'#362439');
    });
  }else if(id==='linghun'){
    at(0,105,1,()=>{
      ring(0,0,46,'#38558c',1.4);ring(0,0,39,'#38558c',.7);
      draw('M-1 -53V53M-55 0H55','#38558c',1);
      draw('M5 44C-33 42 -45 13 -23 -13Q-25 2 -17 4C-30 -21 7 -33 1 -57C20 -39 6 -16 18 -12Q28 -14 26 -28C52 20 22 40 5 44Z','#174bba');
      draw('M-6 39Q-34 19 -20 5Q-15 13 -11 9C-21 -17 9 -20 6 -40Q12 -31 9 -18C5 -1 32 4 30 -7Q37 30 9 39C26 14 8 10 5 -6Q-16 11 -6 39Z','#56bdff');
      draw('M2 32Q-11 22 4 6Q18 21 2 32Z','#cffcff');
      for(const [x,y] of [[-37,-29],[43,20],[-42,33],[27,-43]])ring(x,y,2,'#a0e4ff');
    });
  }else if(id==='nansha'){
    at(0,102,.94,()=>{
      ring(0,0,52,'#7eb7ee',1.2);
      for(let j=0;j<20;j++){
        pen.rotate(Math.PI/10);
        draw('M0 -19Q-12 -30 0 -49Q12 -30 0 -19Z',j%2?'#ffbf21':'#f68c08');
        draw('M0 -20V-40','#ffe683',1);
      }
      ring(0,0,22,'#4c2533');ring(0,0,20,gold,1.5);
      for(let j=0;j<40;j++){
        pen.rotate(2.4);ring(2.65*Math.sqrt(j),0,1.5,'#e99239');
      }
    });
  }else if(id==='maoshen'){
    at(0,101,.96,()=>{
      const pink='#ec71a7',ivory='#f7e5d3';
      ring(0,0,47,pink,2);
      draw('M-35 6L-34 -34L-15 -22Q-1 -28 15 -22L34 -34L35 6Q34 34 0 37Q-33 35 -35 6Z',ivory);
      for(const s of [-1,1]){
        pen.save();pen.scale(s,1);
        draw('M5 -22Q12 -22 16 -19L31 -29L31 -3Q12 6 5 -22Z','#504658');
        draw('M18 -16L29 -24L28 -11Z',pink);
        draw('M8 5Q15 -2 21 4M21 12L41 8M22 17L43 19','#262330',2.8);
        pen.restore();
      }
      draw('M-5 11H5L0 16Z',pink);draw('M-8 19Q-5 23 0 16Q4 23 8 19','#262330',2.4);
    });
  }else if(singer||id==='baolong'){
    // Mirrored chain-stitched scrolls along the shoulder yoke.
    for(let s of [-1,1]){
      pen.save();pen.scale(s,1);
      draw('M5 46C40 34 65 47 70 71C73 88 51 86 55 72Q58 66 62 73M77 54Q89 91 50 106Q18 117 20 145',gold,2.4);
      draw('M14 52C38 30 67 54 49 72Q48 58 32 53Q67 77 30 93Q38 68 14 52Z',gold);
      draw('M8 56Q43 95 6 126Q16 105 12 90Q11 104 1 108Q14 80 8 56Z',pale);
      draw('M29 97Q47 96 57 88Q51 102 29 97Z',pale);
      pen.restore();
    }
    draw('M0 28L8 39L0 56L-8 39Z',gold);ring(0,40,3,pale);
  }
  pen.restore();
  if(kun){
    // Y-back braces, shaped to the garment UVs to avoid clipping on turns.
    for(const s of [-1,1]){
      for(const back of [false,true]){
        pen.save();pen.translate(back?384:128,0);pen.scale(s,1);
        const strap=back?'M65 0Q52 32 43 62L0 129V200':'M65 0Q50 30 48 73L39 194';
        draw(strap,'#15121c',19);draw(strap,'#cebdb4',16);draw(strap,'#8f8484',10);
        draw(strap,'#d2c3b7',7);
        if(!back){
          draw('M31 153H50V164H31Z','#635352',4);
          draw('M31 153H50V164H31Z','#ddd4c4',2);
        }
        pen.restore();
      }
    }
    pen.fillStyle='#b19899';pen.fillRect(0,187,W,67);
    draw('M0 189H512M0 198H512','#84767d',2);
    draw('M0 191H512M0 200H512','#dac5be',1);
    for(const x of [29,90,166,227,288,378,469]){
      pen.fillStyle='#817377';pen.fillRect(x,188,12,16);
      pen.fillStyle='#ae9392';pen.fillRect(x+1,188,9,14);
    }
    at(384,128,1,()=>{
      draw('M-17 -14Q0 -5 17 -14L9 17H-9Z','#805342');
      draw('M-15 -11Q0 -3 15 -11L8 16H-8Z','#d4ae89',1);
      ring(0,6,3,'#edd0a7');
    });
  }
  // A woven tab on the front hem and two tone-on-tone rows of stitching.
  if(!suit&&!singer&&!kun){
    const accent={jiba:'#ac4741',nansha:'#f2b746',linghun:'#4b88ca',maoshen:'#e476a6'}[id];
    pen.fillStyle=accent||'#7d7a93';pen.fillRect(67,204,13,8);
    draw('M69 206h6M69 209h9','#fffbef',1.2);
  }
  // Neutral swatch sampled by the collar, lapels, buttons and neck.
  pen.fillStyle='#fff';pen.fillRect(0,258,W,30);
  const tex=new T.CanvasTexture(page);
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=1; // Constant UV swatches can speckle under anisotropic sampling in WebKit.
  cache.set(id,tex);
  return tex;
}
