// Imported MIT alyhxn/hand-tracking-pong 2D physics, AI and procedural sound.
// Camera is always visible, controlled by the local pose wrist, no external tracking scripts.
import {createARGame,chooseHand} from "../shared/arcade-host.js";
const canvasElement=document.getElementById("gameCanvas"),canvasCtx=canvasElement.getContext("2d",{alpha:true});
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function initAudio() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, type, duration, vol = 0.065, freqSweep = null) {
    if (!audioCtx || audioCtx.state !== "running") return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    if (freqSweep) {
        oscillator.frequency.exponentialRampToValueAtTime(freqSweep, audioCtx.currentTime + duration);
    }
    
    gainNode.gain.setValueAtTime(vol, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

const sfx = {
    paddle: () => playTone(600, 'square', 0.1),
    wall: () => playTone(300, 'square', 0.1),
    // Friendly, happy double-beep for the player
    playerScore: () => {
        playTone(600, 'sine', 0.1, 0.08, 800);
        setTimeout(() => playTone(800, 'sine', 0.2, 0.08, 1200), 100);
    },
    // Dull, sad descending tone for the AI
    aiScore: () => playTone(150, 'sawtooth', 0.4, 0.08, 50),
    start: () => playTone(400, 'square', 0.3, 0.1, 800)
};


let isVertical=true,isSwapped=false,isPlaying=true;
const PADDLE_LONG=124,PADDLE_SHORT=17;
let handId=null;
const SUBSTEPS = 10; 

// --- POINTER TRACKING VARIABLES ---
let targetPointerX = 320; 
let targetPointerY = 240;
let currentPointerX = 320; 
let currentPointerY = 240;
const SMOOTHING_FACTOR = 0.5;

// --- GAME VARIABLES ---
const ball = { x: 320, y: 240, vx: 0, vy: 0, radius: 12, speed: 4, minSpeed: 4, maxSpeed: 13 };
const player = { width: PADDLE_SHORT, height: PADDLE_LONG, score: 0 };
const ai = { x: 600, y: 240, width: PADDLE_SHORT, height: PADDLE_LONG, score: 0, speed: 3.7 };

function updatePaddleDimensions() {
    player.width = isVertical ? PADDLE_LONG : PADDLE_SHORT;
    player.height = isVertical ? PADDLE_SHORT : PADDLE_LONG;
    ai.width = isVertical ? PADDLE_LONG : PADDLE_SHORT;
    ai.height = isVertical ? PADDLE_SHORT : PADDLE_LONG;
}

function resetGame() {
    player.score = 0;
    ai.score = 0;
    resetBall();
}

function resetBall() {
    ball.x = canvasElement.width / 2;
    ball.y = canvasElement.height / 2;
    ball.speed = ball.minSpeed; 
    
    if (!isVertical) {
        const directionX = isSwapped ? 1 : -1;
        ball.vx = directionX * ball.speed;
        ball.vy = (Math.random() * 2 - 1) * ball.speed * 0.7;
    } else {
        const directionY = isSwapped ? -1 : 1;
        ball.vy = directionY * ball.speed;
        ball.vx = (Math.random() * 2 - 1) * ball.speed * 0.7;
    }
}

function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

function getBallColor(currentSpeed, min, max) {
    const ratio = (currentSpeed - min) / (max - min);
    if (ratio < 0.5) {
        const normalized = ratio * 2; 
        const blue = Math.round(255 * (1 - normalized));
        return `rgb(255, 255, ${blue})`;
    } else {
        const normalized = (ratio - 0.5) * 2; 
        const green = Math.round(255 * (1 - normalized));
        return `rgb(255, ${green}, 0)`;
    }
}

function handleRectCollision(rectCenterX, rectCenterY, rectWidth, rectHeight, paddleVelocityX, paddleVelocityY) {
    const left = rectCenterX - rectWidth / 2;
    const right = rectCenterX + rectWidth / 2;
    const top = rectCenterY - rectHeight / 2;
    const bottom = rectCenterY + rectHeight / 2;

    const closestX = clamp(ball.x, left, right);
    const closestY = clamp(ball.y, top, bottom);

    const distanceX = ball.x - closestX;
    const distanceY = ball.y - closestY;
    const distanceSquared = (distanceX * distanceX) + (distanceY * distanceY);

    if (distanceSquared <= ball.radius * ball.radius) {
        let bounced = false;
        const overlapLeft = (ball.x + ball.radius) - left;
        const overlapRight = right - (ball.x - ball.radius);
        const overlapTop = (ball.y + ball.radius) - top;
        const overlapBottom = bottom - (ball.y - ball.radius);

        const minOverlap = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);

        if (minOverlap === overlapLeft) { ball.x = left - ball.radius; ball.vx = -Math.abs(ball.vx); bounced = true; } 
        else if (minOverlap === overlapRight) { ball.x = right + ball.radius; ball.vx = Math.abs(ball.vx); bounced = true; } 
        else if (minOverlap === overlapTop) { ball.y = top - ball.radius; ball.vy = -Math.abs(ball.vy); bounced = true; } 
        else if (minOverlap === overlapBottom) { ball.y = bottom + ball.radius; ball.vy = Math.abs(ball.vy); bounced = true; }

        if (bounced) sfx.paddle(); 

        ball.vx += paddleVelocityX * 0.7; 
        ball.vy += paddleVelocityY * 0.7;

        if (!isVertical && (minOverlap === overlapLeft || minOverlap === overlapRight)) {
            const relativeIntersectY = (rectCenterY - ball.y) / (rectHeight / 2);
            ball.vy -= relativeIntersectY * 4; 
        } else if (isVertical && (minOverlap === overlapTop || minOverlap === overlapBottom)) {
            const relativeIntersectX = (rectCenterX - ball.x) / (rectWidth / 2);
            ball.vx -= relativeIntersectX * 4; 
        }

        let rawSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        ball.speed = clamp(rawSpeed, ball.minSpeed, ball.maxSpeed);

        ball.vx = rawSpeed > .001 ? (ball.vx / rawSpeed) * ball.speed : ball.minSpeed;
        ball.vy = rawSpeed > .001 ? (ball.vy / rawSpeed) * ball.speed : -ball.minSpeed;
    }
}


function reset(f){handId=null;isPlaying=true;targetPointerX=currentPointerX=canvasElement.width/2;targetPointerY=currentPointerY=canvasElement.height*.75;ai.x=canvasElement.width/2;ai.y=40;updatePaddleDimensions();resetGame();f.hud("🏓 你 0 : 电脑 0");}
function update(f,dt){
 const h=chooseHand(f.hands,handId);if(!h)return;handId=h.id;
 // Mirror-projected wrist/palm controls the original free-moving green paddle.
 targetPointerX=clamp(h.x,player.width/2,canvasElement.width-player.width/2);
 targetPointerY=clamp(h.y,player.height/2,canvasElement.height-player.height/2);
    let totalPaddleDx = (targetPointerX - currentPointerX) * SMOOTHING_FACTOR;
    let totalPaddleDy = (targetPointerY - currentPointerY) * SMOOTHING_FACTOR;

    if (isPlaying && ball.speed > ball.minSpeed) {
        ball.speed = Math.max(ball.minSpeed, ball.speed * 0.997);
        const currentVectorSpeed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        ball.vx = (ball.vx / currentVectorSpeed) * ball.speed;
        ball.vy = (ball.vy / currentVectorSpeed) * ball.speed;
    }

    let totalAiDx = 0;
    let totalAiDy = 0;
    if (!isVertical) {
        if (ai.y < ball.y - 15) totalAiDy = ai.speed;
        else if (ai.y > ball.y + 15) totalAiDy = -ai.speed;
    } else {
        if (ai.x < ball.x - 15) totalAiDx = ai.speed;
        else if (ai.x > ball.x + 15) totalAiDx = -ai.speed;
    }

    for (let i = 0; i < SUBSTEPS; i++) {
        currentPointerX += totalPaddleDx / SUBSTEPS;
        currentPointerY += totalPaddleDy / SUBSTEPS;

        ai.x += totalAiDx / SUBSTEPS;
        ai.y += totalAiDy / SUBSTEPS;
        
        if (!isVertical) {
            ai.x = isSwapped ? 40 : 600; 
            ai.y = Math.max(ai.height / 2, Math.min(canvasElement.height - ai.height / 2, ai.y));
        } else {
            ai.y = isSwapped ? 440 : 40; 
            ai.x = Math.max(ai.width / 2, Math.min(canvasElement.width - ai.width / 2, ai.x));
        }

        if (isPlaying) {
            ball.x += ball.vx / SUBSTEPS;
            ball.y += ball.vy / SUBSTEPS;

            if (!isVertical) {
                if (ball.y - ball.radius <= 0) { ball.vy = Math.abs(ball.vy); ball.y = ball.radius; sfx.wall(); } 
                else if (ball.y + ball.radius >= canvasElement.height) { ball.vy = -Math.abs(ball.vy); ball.y = canvasElement.height - ball.radius; sfx.wall(); }

                if (ball.x < 0) {
                    if (!isSwapped) { ai.score++; sfx.aiScore(); } 
                    else { player.score++; sfx.playerScore(); }
                    resetBall(); break; 
                } else if (ball.x > canvasElement.width) {
                    if (!isSwapped) { player.score++; sfx.playerScore(); } 
                    else { ai.score++; sfx.aiScore(); }
                    resetBall(); break; 
                }
            } else {
                if (ball.x - ball.radius <= 0) { ball.vx = Math.abs(ball.vx); ball.x = ball.radius; sfx.wall(); } 
                else if (ball.x + ball.radius >= canvasElement.width) { ball.vx = -Math.abs(ball.vx); ball.x = canvasElement.width - ball.radius; sfx.wall(); }

                if (ball.y < 0) {
                    if (!isSwapped) { player.score++; sfx.playerScore(); } 
                    else { ai.score++; sfx.aiScore(); }
                    resetBall(); break;
                } else if (ball.y > canvasElement.height) {
                    if (!isSwapped) { ai.score++; sfx.aiScore(); } 
                    else { player.score++; sfx.playerScore(); }
                    resetBall(); break;
                }
            }

            handleRectCollision(currentPointerX, currentPointerY, player.width, player.height, totalPaddleDx, totalPaddleDy);
            handleRectCollision(ai.x, ai.y, ai.width, ai.height, 0, 0); 
        }
    }


 f.hud("🏓 你 "+player.score+" : 电脑 "+ai.score);
 if(player.score>=5||ai.score>=5||f.elapsed>=45)f.finish("你 "+player.score+" 分 · 电脑 "+ai.score+" 分。");
}
function render(f){canvasCtx.clearRect(0,0,canvasElement.width,canvasElement.height);
    canvasCtx.beginPath();
    if (!isVertical) {
        canvasCtx.moveTo(canvasElement.width / 2, 0);
        canvasCtx.lineTo(canvasElement.width / 2, canvasElement.height);
    } else {
        canvasCtx.moveTo(0, canvasElement.height / 2);
        canvasCtx.lineTo(canvasElement.width, canvasElement.height / 2);
    }
    canvasCtx.strokeStyle = "rgba(255, 255, 255, 0.2)";
    canvasCtx.setLineDash([10, 10]);
    canvasCtx.lineWidth = 2;
    canvasCtx.stroke();
    canvasCtx.setLineDash([]);

    canvasCtx.fillStyle = 'rgba(0, 230, 118, 0.9)'; 
    canvasCtx.fillRect(currentPointerX - player.width / 2, currentPointerY - player.height / 2, player.width, player.height);
    canvasCtx.strokeStyle = '#FFFFFF';
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeRect(currentPointerX - player.width / 2, currentPointerY - player.height / 2, player.width, player.height);

    canvasCtx.fillStyle = 'rgba(255, 82, 82, 0.9)'; 
    canvasCtx.fillRect(ai.x - ai.width / 2, ai.y - ai.height / 2, ai.width, ai.height);
    canvasCtx.strokeStyle = '#FFFFFF';
    canvasCtx.lineWidth = 2;
    canvasCtx.strokeRect(ai.x - ai.width / 2, ai.y - ai.height / 2, ai.width, ai.height);

    canvasCtx.beginPath();
    canvasCtx.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
    canvasCtx.fillStyle = getBallColor(ball.speed, ball.minSpeed, ball.maxSpeed);
    canvasCtx.fill();
    canvasCtx.shadowBlur = ball.speed; 
    canvasCtx.shadowColor = canvasCtx.fillStyle;
    canvasCtx.shadowBlur = 0; 
    

}
createARGame({reset,update,render,onAudioStart:initAudio,onPause:()=>{if(audioCtx)audioCtx.suspend().catch(()=>{});}});
