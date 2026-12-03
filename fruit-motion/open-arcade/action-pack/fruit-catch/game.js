// Original Fruit Catch Challenge, LEVIYAAZH/fruit-catch-game (MIT); see LICENSE.
// Falling object, proximity collision, random resets and score retained.
import {createARGame,ring} from "../shared/arcade-host.js";
const canvas=document.getElementById("gameCanvas"),ctx=canvas.getContext("2d");
let score=0, timeLeft=30;
const fruits = ['🍎', '🍌', '🍇', '🍉'];
let fallingFruit = {
  x: Math.random() * canvas.width,
  y: 50,
  speed: 4,
  emoji: fruits[Math.floor(Math.random() * fruits.length)],
  size: 50
};

function resetFruit() {
  fallingFruit.y = 25;
  fallingFruit.x = 32+Math.random() * (canvas.width-64);
  fallingFruit.emoji = fruits[Math.floor(Math.random() * fruits.length)];
  fallingFruit.speed = 1.7 + Math.random() * 1.5;
}


let lastPop=0,audio;
function audioStart(){if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(AC)audio=new AC();}if(audio?.state==="suspended")audio.resume().catch(()=>{});}
function pop(){if(!audio||audio.state!=="running")return;const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.setValueAtTime(580,t);o.frequency.linearRampToValueAtTime(850,t+.07);g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.14);}
function reset(f){score=0;timeLeft=30;lastPop=0;resetFruit();f.hud("🍓 0 分 · 30 秒");}
function update(f,dt){
  fallingFruit.y+=fallingFruit.speed;
  // Original proximity-hit rule, broadened to either of both visible hands.
  for(const h of f.hands) {
    const dx=fallingFruit.x-h.x,dy=fallingFruit.y-h.y;
    if(Math.sqrt(dx*dx+dy*dy)<40+fallingFruit.size/2){score++;lastPop=f.elapsed;pop();resetFruit();break;}
  }
  if(fallingFruit.y>canvas.height+fallingFruit.size)resetFruit();
  timeLeft=Math.max(0,30-f.elapsed);f.hud("🍓 "+score+" 分 · "+Math.ceil(timeLeft)+" 秒");
  if(timeLeft<=0)f.finish("这一轮接到了 "+score+" 个水果！");
}
function render(f){ctx.clearRect(0,0,canvas.width,canvas.height); for(const p of f.hands)ring(ctx,p,40,"#bdfaa0");
  ctx.save();ctx.font=fallingFruit.size+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="#031d29";ctx.shadowBlur=7;ctx.fillText(fallingFruit.emoji,fallingFruit.x,fallingFruit.y);ctx.restore();
  if(lastPop&&f.elapsed-lastPop<.33){ctx.save();ctx.font="bold 23px system-ui";ctx.fillStyle="#eeffa1";ctx.fillText("+1",canvas.width/2,70);ctx.restore();}
}
createARGame({reset,update,render,onAudioStart:audioStart,onPause:()=>{if(audio)audio.suspend().catch(()=>{});}});
