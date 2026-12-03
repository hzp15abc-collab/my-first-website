// Adapted from Cuong908/Webcam-Gesture-Controlled-Games games/airJuggler.js
// MIT (see LICENSE); the ball physics, collision response and draw routines are retained.
import {createARGame} from "../shared/arcade-host.js";
const canvas=document.getElementById("gameCanvas"),ctx=canvas.getContext("2d");
const config={ballCount:1,ballRadius:24,gravity:0.14,bounceVelocity:-7,handRadius:48,countdownTime:3};
let gameState={balls:[],hands:[],score:0,gameOver:false,countdown:3,isCountingDown:true,isActive:true};
let survived=0;
  function initBalls() {
    gameState.balls = [];
    for (let i = 0; i < config.ballCount; i++) {
      gameState.balls.push({
        x: canvas.width / 2,
        y: canvas.height * 0.2,
        vx: 0,
        vy: 0,
        radius: config.ballRadius,
        color: `hsl(${i * 120}, 70%, 60%)`,
      });
    }
  }

  function updateBalls() {
    gameState.balls.forEach((ball) => {
      ball.vy += config.gravity;
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Reverse horizontal direction when collided with left/right wall
      if (ball.x - ball.radius < 0 || ball.x + ball.radius > canvas.width) {
        ball.vx *= -1;
        ball.x =
          ball.x < canvas.width / 2 ? ball.radius : canvas.width - ball.radius;
      }

      // Reverse vertical direction when collided with ceiling
      if (ball.y - ball.radius < 0) {
        ball.vy *= -1;
        ball.y = ball.radius;
      }
    });
  }

  function checkCollisions() {
    gameState.balls.forEach((ball) => {
      gameState.hands.forEach((hand) => {
        const dx = ball.x - hand.x;
        const dy = ball.y - hand.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < ball.radius + config.handRadius) {
          ball.vy = config.bounceVelocity;
          ball.vx += dx * 0.1;

          // Bounce the ball when collided with the outside hand radius to prevent sticking
          const angle = Math.atan2(dy, dx);
          ball.x = hand.x + Math.cos(angle) * (ball.radius + config.handRadius);
          ball.y = hand.y + Math.sin(angle) * (ball.radius + config.handRadius);
        }
      });
    });
  }

  function checkGameOver() {
    return gameState.balls.some((ball) => ball.y - ball.radius > canvas.height);
  }


function reset(f){gameState={balls:[],hands:[],score:0,gameOver:false,countdown:config.countdownTime,isCountingDown:true,isActive:true};survived=0;initBalls();f.hud("🤹 托球挑战 · 0 秒");}
function update(f,dt){
  gameState.hands=f.hands.map(p=>({...p,handedness:p.id}));
  if(gameState.isCountingDown){gameState.countdown-=dt;if(gameState.countdown<=0)gameState.isCountingDown=false;return;}
  survived+=dt;updateBalls();checkCollisions();gameState.score=Math.floor(survived);
  f.hud("🤹 已托球 "+gameState.score+" 秒");
  if(checkGameOver()||survived>=45){gameState.gameOver=true;f.finish("保持球不落地 "+gameState.score+" 秒！");}
}
function render(f){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  gameState.hands=f.hands.map(p=>({...p,handedness:p.id}));
    // Draw balls only if game is active
    if (gameState.isActive) {
      gameState.balls.forEach((ball) => {
        ctx.fillStyle = ball.color;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    // Draw hand zones around each tracked hand
    gameState.hands.forEach((hand, index) => {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, config.handRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(100, 200, 255, 0.3)";
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.beginPath();
      ctx.arc(hand.x, hand.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "white";
      ctx.font = "bold 16px Arial";
      ctx.textAlign = "center";
      ctx.fillText(hand.handedness || `Hand ${index + 1}`, hand.x, hand.y - config.handRadius - 10);
    });


  if(gameState.isCountingDown){ctx.save();ctx.font="bold 72px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.strokeStyle="#17353f";ctx.lineWidth=8;ctx.strokeText(Math.max(1,Math.ceil(gameState.countdown)),canvas.width/2,canvas.height/2);ctx.fillStyle="white";ctx.fillText(Math.max(1,Math.ceil(gameState.countdown)),canvas.width/2,canvas.height/2);ctx.restore();}
}
createARGame({reset,update,render});
