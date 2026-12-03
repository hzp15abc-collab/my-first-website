/* Adapted upstream game physics: maiermic/face-ball, MIT Copyright (c) 2020 Michael Maier.
   Original index.html at commit 88dd9f329ca615cc73e90579db00aa49ce3186e8.
   Original face-api and Victor dependencies are replaced by same-origin pose detection and
   the minimal vector operations required by the original BallWithHeadCollision.
   No real objects or impact are involved. Gentle body sway only. */
import { PoseDetector } from '../flight-pack/js/poseDetector.js';
class Victor{
  constructor(x,y){this.x=x;this.y=y}
  length(){return Math.hypot(this.x,this.y)}
  subtract(v){this.x-=v.x;this.y-=v.y;return this}
  normalize(){const n=this.length()||1;this.x/=n;this.y/=n;return this}
  multiply(v){this.x*=v.x;this.y*=v.y;return this}
}
      function clamp(min, max, value) {
        if (typeof min === 'number') {
          if (value < min) {
            return min;
          }
        }
        if (typeof max === 'number') {
          if (value > max) {
            return max;
          }
        }
        return value;
      }

      function negative(value) {
        return -Math.abs(value);
      }

      function positive(value) {
        return Math.abs(value);
      }

      class ClampedCoordinate {
        constructor({x, xMin, xMax, y, yMin, yMax}) {
          this._xMin = xMin;
          this._xMax = xMax;
          this._yMin = yMin;
          this._yMax = yMax;
          this._xInit = x;
          this._yInit = y;
          this.x = this._xInit;
          this.y = this._yInit;
        }

        reset() {
          this.x = this._xInit;
          this.y = this._yInit;
        }

        get x() {
          return this._x;
        }

        set x(value) {
          this._x = clamp(this._xMin, this._xMax, value);
        }

        get y() {
          return this._y;
        }

        set y(value) {
          this._y = clamp(this._yMin, this._yMax, value);
        }
      }

      class Game {
        /**
         * @param canvas HTMLCanvasElement
         */
        constructor(canvas) {
          this.ctx = canvas.getContext("2d");
          this.board = {
            width: canvas.width,
            height: canvas.height,
          };
          const maxAcceleration = 0.55;
          const minAcceleration = -maxAcceleration;
          const maxSpeed = 13;
          const minSpeed = -maxSpeed;
          const radius = 35;
          this.ball = {
            pos: new ClampedCoordinate({
              x: this.board.width / 2,
              xMin: 0,
              xMax: this.board.width,
              y: radius / 2,
              yMin: 0,
              yMax: this.board.height,
            }),
            acceleration: new ClampedCoordinate({
              x: 0,
              xMin: minAcceleration,
              xMax: maxAcceleration,
              y: 0,
              yMin: minAcceleration,
              yMax: maxAcceleration,
            }),
            speed: new ClampedCoordinate({
              x: 0,
              xMin: minSpeed,
              xMax: maxSpeed,
              y: 0,
              yMin: minSpeed,
              yMax: maxSpeed,
            }),
            radius,
          };
          this.playerHead = {
            pos: {
              x: 0,
              y: 0,
            },
            speed: {
              x: 0,
              y: 0,
            },
            radius,
          };
          this._ballWithHeadCollision = new BallWithHeadCollision();
          this.hitCount=0; this.touching=false; this.headTracked=false;
        }

        update() {
          const gravity = 0.055;
          this.ball.acceleration.y += gravity;
          this.ball.speed.x += this.ball.acceleration.x;
          this.ball.speed.y += this.ball.acceleration.y;
          this.ball.pos.x += this.ball.speed.x;
          this.ball.pos.y += this.ball.speed.y;
          if (this.ball.pos.y >= this.board.height) {
            this.resetBall();
          }
          const hit=this.headTracked && this._isCollisionBallWithHead();
          if (hit && !this.touching && this.ball.speed.y >= 0) {
            this._ballWithHeadCollision.calculate(this.ball, this.playerHead);
            this.hitCount += 1;
            // Small, friendly, predictable bounce; the child can sway the body without jerking the neck.
            this.ball.speed.y = Math.min(this.ball.speed.y, -5.5);
            this.ball.acceleration.y = 0;
          }
          this.touching=hit;
          if (this._isCollisionBallWithLeftWall()) {
            this.ball.speed.x = positive(this.ball.speed.x);
            this.ball.acceleration.x = positive(this.ball.acceleration.x);
          }
          if (this._isCollisionBallWithRightWall()) {
            this.ball.speed.x = negative(this.ball.speed.x);
            this.ball.acceleration.x = negative(this.ball.acceleration.x);
          }
        }

        draw() {
          this.ctx.clearRect(0, 0, this.board.width, this.board.height);
          this._drawCircle(this.ball.pos.x, this.ball.pos.y, this.ball.radius);
          this.ctx.fillStyle = '#ffcc55';
          this.ctx.fill();

          this.ctx.lineWidth = 4;
          this.ctx.strokeStyle = '#fff';
          this._drawCircle(this.ball.pos.x, this.ball.pos.y, this.ball.radius);
          this.ctx.stroke();
          if(this.headTracked){
            this.ctx.lineWidth=4;
            this.ctx.strokeStyle='rgba(121,255,217,.9)';
            this._drawCircle(this.playerHead.pos.x,this.playerHead.pos.y,this.playerHead.radius);
            this.ctx.stroke();
          }
        }

        _drawCircle(centerX, centerY, radius) {
          this.ctx.beginPath();
          this.ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        }

        resetBall() {
          this.touching=false;
          this.ball.pos.reset();
          this.ball.acceleration.reset();
          this.ball.speed.reset();
        }

        _isCollisionBallWithHead() {
          const {x: bx, y: by} = this.ball.pos;
          const {x: px, y: py} = this.playerHead.pos;
          const distance = Math.hypot(bx - px, by - py);
          return this.ball.radius + this.playerHead.radius > distance;
        }

        _isCollisionBallWithLeftWall() {
          return this.ball.pos.x - this.ball.radius < 0;
        }

        _isCollisionBallWithRightWall() {
          return this.ball.pos.x + this.ball.radius > this.board.width;
        }
      }

      class BallWithHeadCollision {
        constructor() {
          this._ball = new Victor(0, 0);
          this._ballSpeed = new Victor(0, 0);
          this._playerHead = new Victor(0, 0);
          this._scalar = new Victor(0, 0);
        }

        calculate(ball, playerHead) {
          this._ballSpeed.x = ball.speed.x;
          this._ballSpeed.y = ball.speed.y;
          const s = this._ballSpeed.length();
          this._scalar.x = s;
          this._scalar.y = s * 7; // gentle upward bounce
          this._ball.x = ball.pos.x;
          this._ball.y = ball.pos.y;
          this._playerHead.x = playerHead.pos.x;
          this._playerHead.y = playerHead.pos.y;
          const dest = this._ball
            .subtract(this._playerHead)
            .normalize()
            .multiply(this._scalar);
          ball.speed.x = dest.x;
          ball.speed.y = dest.y;
        }
      }


const video=document.querySelector('#webcam'), canvas=document.querySelector('#game'), feed=document.querySelector('#feed'), ctx=feed.getContext('2d');
const startBtn=document.querySelector('#start'), stopBtn=document.querySelector('#stop'), curtain=document.querySelector('#curtain'), err=document.querySelector('#err'), status=document.querySelector('#status'), summary=document.querySelector('#summary');
const scoreNode=document.querySelector('#score'), timer=document.querySelector('#timer'), W=canvas.width,H=canvas.height;
const game=new Game(canvas);
let stream=null, detector=null, epoch=0, running=false, pending=false, frame=0,lastTs=0,lastInfer=0,time=0,acc=0, head=null;
const closeTracks=s=>s?.getTracks().forEach(t=>t.stop());
function release(){
  ++epoch;running=false;pending=false; if(frame) cancelAnimationFrame(frame);frame=0;
  closeTracks(stream);stream=null;video.srcObject=null;try{detector?.close()}catch{}detector=null;head=null;game.headTracked=false;
  startBtn.disabled=false;stopBtn.disabled=true;startBtn.textContent='开启相机 · 新一局';
}
function finish(msg){
  release();redraw();curtain.hidden=false;status.textContent=msg+' · 摄像头已关闭';summary.textContent='这局轻轻托起了 '+game.hitCount+' 次软球。';
}
function fit(){
  const k=Math.min(W/video.videoWidth,H/video.videoHeight), w=video.videoWidth*k,h=video.videoHeight*k;
  return {x:(W-w)/2,y:(H-h)/2,w,h};
}
function drawSelf(){
  ctx.fillStyle='#09212e';ctx.fillRect(0,0,W,H);
  if(video.readyState<2||!video.videoWidth||!video.videoHeight)return;
  const f=fit();ctx.save();ctx.translate(f.x+f.w,f.y);ctx.scale(-1,1);ctx.drawImage(video,0,0,f.w,f.h);ctx.restore();
}
function detect(){
  if(!detector||video.readyState<2||!video.videoWidth)return;
  let result;
  try{result=detector.detect(video,performance.now());}catch(e){head=null;game.headTracked=false;return}
  const p=result.pose?.normalized;
  const visible=q=>q && (q.visibility??0)>.38;
  if(!p||!visible(p[0])||!visible(p[7])||!visible(p[8])){head=null;game.headTracked=false;return;}
  const f=fit(),map=q=>({x:f.x+(1-q.x)*f.w,y:f.y+q.y*f.h});
  const nose=map(p[0]),l=map(p[7]),r=map(p[8]),size=Math.hypot(l.x-r.x,l.y-r.y);
  const next={x:nose.x,y:nose.y-size*.13,radius:clamp(22,85,size*.58)};
  head=head?{x:head.x+(next.x-head.x)*.47,y:head.y+(next.y-head.y)*.47,radius:head.radius+(next.radius-head.radius)*.35}:next;
  game.headTracked=true;game.playerHead.pos.x=head.x;game.playerHead.pos.y=head.y;game.playerHead.radius=head.radius;
}
function redraw(){
  drawSelf();game.draw();scoreNode.textContent='托球 '+game.hitCount+' 次';timer.textContent=Math.ceil(Math.max(0,40-time))+' 秒';
}
function loop(ts){
  if(!running)return;
  const dt=Math.min(.07,(ts-lastTs)/1000);lastTs=ts;
  if(ts-lastInfer>=40){lastInfer=ts;detect();}
  if(head){
    time+=dt;acc+=dt;
    while(acc>=1/60){game.update();acc-=1/60;}
    status.textContent='真人镜像 · 轻轻左右移动身体托住软球';
  }else{status.textContent='请站远一点，让完整头部和上半身进入画面'}
  redraw();
  if(time>=40){finish('本局结束');return;}
  frame=requestAnimationFrame(loop);
}
async function start(){
  if(running||pending||document.hidden)return;
  const token=++epoch;pending=true;err.textContent='';summary.textContent='';startBtn.disabled=true;startBtn.textContent='准备相机…';status.textContent='正在开启摄像头…';
  let opened=null,model=null;
  try{
    if(!navigator.mediaDevices?.getUserMedia)throw Error('请用 HTTPS 的 Safari 打开');
    opened=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:600},frameRate:{ideal:30}}});
    if(token!==epoch||document.hidden){closeTracks(opened);return;}
    stream=opened;video.srcObject=stream;await video.play();
    if(video.readyState<2)await new Promise((resolve,reject)=>{const done=()=>{clearTimeout(timeout);resolve()};const timeout=setTimeout(()=>{video.removeEventListener('loadeddata',done);reject(Error('相机画面等待超时'));},6500);video.addEventListener('loadeddata',done,{once:true})});
    if(token!==epoch||document.hidden){closeTracks(opened);return;}
    drawSelf();status.textContent='加载本机动作识别模型…';
    model=new PoseDetector({detector:{modelPath:new URL('../../../assets/models/pose_landmarker_lite.task',import.meta.url).href,runningMode:'VIDEO',numPoses:1,minDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5},performance:{enableGpu:true},coordinates:{normalized:true,pixel:false,world:false}});
    await model.initialize();
    if(token!==epoch||document.hidden){model.close();closeTracks(opened);return;}
    detector=model;game.resetBall();game.hitCount=0;game.headTracked=false;head=null;time=0;acc=0;lastInfer=0;lastTs=performance.now();
    pending=false;running=true;stopBtn.disabled=false;curtain.hidden=true; frame=requestAnimationFrame(loop);
  }catch(e){
    if(token!==epoch){try{model?.close()}catch{}closeTracks(opened);return}
    try{model?.close()}catch{}release();redraw();
    err.textContent=e.name==='NotAllowedError'?'请允许摄像头权限，然后重试。':'暂时无法开始：'+e.message;status.textContent='尚未开启摄像头';
  }
}
startBtn.addEventListener('click',start);
stopBtn.addEventListener('click',()=>finish('已暂停'));
addEventListener('pagehide',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(running||pending||stream))finish('已暂停')});
redraw();
