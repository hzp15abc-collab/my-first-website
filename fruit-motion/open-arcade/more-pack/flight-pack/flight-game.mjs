import { PoseDetector } from './js/poseDetector.js';
    import { FilterPipeline } from './js/filterPipeline.js';

    // ---- Tuning parameters (live-adjustable; see the panel) ---------------
    const MODEL = new URL('../../../assets/models/pose_landmarker_lite.task', import.meta.url).href;
    // 1-Euro landmark smoothing (live-tunable). Lets lite/full/heavy all feel
    // responsive: fast motion passes through, only resting jitter is damped.
    let FILTER_ON = true;
    let FILTER_MINCUTOFF = 1.0; // lower = smoother (more lag at rest)
    let FILTER_BETA = 0.007;    // higher = snappier response to fast motion
    const VIS_MIN = 0.4;       // min landmark visibility to trust a shoulder/elbow
    const LANDMARK = { LSHOULDER: 11, RSHOULDER: 12, LELBOW: 13, RELBOW: 14 };
    let THETA_MAX  = 0.40;      // rad of wing tilt that maps to full steering (~28 deg)
    let DEADZONE   = 0.05;     // rad near level that reads as "fly straight"
    let STEER_SIGN = -1;       // confirmed 2026-07 on real camera: default was mirrored (see DEVLOG)
    let WINGS_SPAN = 0.15;     // min normalized x-gap between elbows to count as "arms out" (elbows sit closer together than wrists, hence the smaller default vs. the old wrist-based 0.40)
    let PLANE_SPEED = 1.7;     // worldX units / sec at full tilt (steering acts as velocity)
    let STEER_SMOOTH = 12;     // how fast displayed steering chases the target (per sec)
    let GATE_SPEED = 0.30;     // z units / sec a gate travels toward you (z: 1 far -> 0 near)
    let GATE_INTERVAL = 1.6;   // seconds between gate spawns
    let GATE_HALF = 0.44;      // half-width of the gate opening, in worldX units (pass tolerance)

    // ---- Elements --------------------------------------------------------
    const game = document.getElementById('game');
    const gctx = game.getContext('2d');
    const ov = document.getElementById('overlay-canvas');
    const octx = ov.getContext('2d');
    const video = document.getElementById('webcam');
    const curtain = document.getElementById('curtain');
    const startBtn = document.getElementById('start-btn');
    const errEl = document.getElementById('err');
    const W = game.width, H = game.height;

// ---- State -----------------------------------------------------------
    let detector = null, pipeline = null, stream = null, running = false;
    let useRVFC = false, lastDetectTs = 0, lastTs = 0;
    let steering = 0, steeringTarget = 0, planeX = 0; // planeX, gate.worldX in [-1, 1]
    let lastPose = null, wingsActive = false, lastTheta = 0, detFps = 0;
    let gates = [], spawnTimer = 0, scrollPhase = 0;
    let score = 0, missed = 0;
    let flashColor = null, flashT = 0;

    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));


    // Adapted local-camera lifecycle. No automatic permission requests, accounts, remote uploads or recording.
    const status = document.getElementById('status');
    const stopBtn = document.getElementById('stop');
    let generation=0, preparing=false, rafId=0, frameId=null, roundTime=0, videoReady=false;
    const stopStreams=(s)=>s?.getTracks().forEach(t=>t.stop());
    function releaseCamera(){
      ++generation; running=false; preparing=false;
      if(rafId) cancelAnimationFrame(rafId); rafId=0;
      if(frameId!==null && video.cancelVideoFrameCallback) video.cancelVideoFrameCallback(frameId);
      frameId=null; stopStreams(stream); stream=null; video.srcObject=null; videoReady=false;
      try{detector?.close()}catch(e){} detector=null; pipeline=null; lastPose=null; wingsActive=false;
      startBtn.disabled=false; stopBtn.disabled=true; startBtn.textContent='开启相机 · 新一局';
    }
    function finish(text){
      releaseCamera();
      status.textContent=text+' · 摄像头已关闭';
      curtain.classList.remove('hidden');
      document.getElementById('summary').textContent='本局穿过 '+score+' 个彩环。休息一下再玩吧！';
      renderGame();
    }
    stopBtn.addEventListener('click',()=>finish('已暂停'));
    addEventListener('pagehide',()=>releaseCamera());
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&(preparing||running||stream)) finish('已暂停');});
    startBtn.addEventListener('click',start);
    async function start(){
      if(preparing||running||document.hidden)return;
      preparing=true;const token=++generation;
      let opened=null,model=null;
      startBtn.disabled=true;errEl.textContent='';status.textContent='正在开启前置摄像头…';startBtn.textContent='准备相机…';
      try{
        if(!navigator.mediaDevices?.getUserMedia)throw Error('请用 HTTPS 网页并允许摄像头。');
        opened=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:600},frameRate:{ideal:30}}});
        if(token!==generation||document.hidden){stopStreams(opened);return;}
        stream=opened;video.srcObject=stream;
        await video.play();
        if(video.readyState<2)await new Promise((resolve,reject)=>{
          const ready=()=>{clearTimeout(timer);video.removeEventListener('loadeddata',ready);resolve();};
          const timer=setTimeout(()=>{video.removeEventListener('loadeddata',ready);reject(Error('摄像头没有画面'));},6500);
          video.addEventListener('loadeddata',ready,{once:true});
        });
        if(token!==generation||document.hidden){stopStreams(opened);return;}
        videoReady=true;status.textContent='正在加载本机动作识别模型…';
        renderGame();
        
        model=new PoseDetector({detector:{modelPath:MODEL,runningMode:'VIDEO',numPoses:1,minDetectionConfidence:.5,minPosePresenceConfidence:.5,minTrackingConfidence:.5},performance:{enableGpu:true},coordinates:{normalized:true,pixel:false,world:false}});
        await model.initialize();
        if(token!==generation||document.hidden){model.close();stopStreams(opened);return;}
        detector=model;
        pipeline=new FilterPipeline({filtering:{enabled:FILTER_ON,oneEuroConfig:{minCutoff:FILTER_MINCUTOFF,beta:FILTER_BETA,dCutoff:1}},performance:{targetFps:30}});
        steering = steeringTarget = 0; planeX = 0; lastTheta = 0;
        gates=[];spawnTimer=0;scrollPhase=0;score=0;missed=0;roundTime=0;flashT=0;lastPose=null;
        preparing=false;running=true;stopBtn.disabled=false;curtain.classList.add('hidden');lastTs=performance.now();lastDetectTs=0;
        status.textContent='实时镜像画面 · 动作识别运行中';
        // Only callbacks belonging to this camera session may schedule work.
        useRVFC=typeof video.requestVideoFrameCallback==='function';
        if(useRVFC){const onCam=()=>{if(running&&token===generation){runDetection();frameId=video.requestVideoFrameCallback(onCam);}};frameId=video.requestVideoFrameCallback(onCam);}
        rafId=requestAnimationFrame(gameLoop);
      }catch(err){
        if(token!==generation){try{model?.close()}catch(e){} stopStreams(opened);return;}
        try{model?.close()}catch(e){}releaseCamera();
        renderGame();status.textContent='尚未开启相机';
        errEl.textContent=err.name==='NotAllowedError'?'请允许 Safari 摄像头权限，然后重试。':'暂时无法开始：'+err.message;
      }
    }
    // Mirrored video is drawn FIRST onto the main game canvas every frame.
    // Keep the whole camera frame visible (contain, no cropping). The rings
    // and plane/bird are drawn above the actual player, never an opaque scene.
    function drawCameraBackdrop(){
      gctx.fillStyle='#071525';gctx.fillRect(0,0,W,H);
      if(!videoReady||video.readyState<2||!video.videoWidth||!video.videoHeight)return;
      const k=Math.min(W/video.videoWidth,H/video.videoHeight),vw=video.videoWidth*k,vh=video.videoHeight*k,x=(W-vw)/2,y=(H-vh)/2;
      gctx.save();gctx.translate(x+vw,y);gctx.scale(-1,1);gctx.drawImage(video,0,0,vw,vh);gctx.restore();
      if(lastPose){
        // A thin pair of wing lines shows which body movement controls flight.
        const p=i=>({x:x+(1-lastPose[i].x)*vw,y:y+lastPose[i].y*vh,v:lastPose[i].visibility});
        gctx.save();gctx.strokeStyle='rgba(113,244,222,.84)';gctx.lineWidth=4;gctx.lineCap='round';
        for(const [a,b] of [[11,13],[12,14],[11,12]]){const u=p(a),v=p(b);if(u.v>.4&&v.v>.4){gctx.beginPath();gctx.moveTo(u.x,u.y);gctx.lineTo(v.x,v.y);gctx.stroke();}}
        gctx.restore();
      }
    }
    function afterDetection(dt){
      if(!videoReady||!lastPose){renderGame();rafId=requestAnimationFrame(gameLoop);return false;}
      roundTime+=dt;
      if(roundTime>=45){finish('本局结束');return false;}
      return true;
    }

    // ---- Detection: derive the steering axis from the elbow line ---------
    function runDetection() {
      if (!detector || video.readyState < 2) return;
      let result;
      try { result = detector.detect(video, performance.now()); }
      catch (e) { console.error('[Wings] detect error', e); return; }
      if (pipeline) result = pipeline.process(result);
      detFps = result.fps || detFps;

      if (result.detected && result.pose && result.pose.normalized) {
        lastPose = result.pose.normalized;
        updateSteering(lastPose);
      } else {
        lastPose = null; wingsActive = false; steeringTarget = 0;
      }
    }

    function updateSteering(n) {
      // Elbows, not wrists: same "wing line" idea, but the elbow is proximal
      // enough to the torso that you don't need to reach your hands out to the
      // frame edges to be seen — arms can stay bent and close to your body.
      const le = n[LANDMARK.LELBOW], re = n[LANDMARK.RELBOW];
      const visOk = le.visibility > VIS_MIN && re.visibility > VIS_MIN;
      const span = Math.abs(le.x - re.x);
      wingsActive = visOk && span > WINGS_SPAN;
      if (!wingsActive) { steeringTarget = 0; return; }

      // Work in mirrored (selfie) screen space so it matches the overlay: a hand
      // dipped on the screen-right banks right. Order the two elbows by screen-x
      // so the wing vector always points left->right and theta's sign is stable.
      const a = { x: 1 - le.x, y: le.y }, b = { x: 1 - re.x, y: re.y };
      const [p1, p2] = a.x <= b.x ? [a, b] : [b, a];
      const theta = Math.atan2(p2.y - p1.y, p2.x - p1.x); // + when screen-right elbow is lower
      lastTheta = theta;
      let s = Math.abs(theta) < DEADZONE ? 0 : theta / THETA_MAX;
      steeringTarget = STEER_SIGN * clamp(s, -1, 1);
    }

    // ---- Game loop -------------------------------------------------------
    function gameLoop(ts) {
      if (!running) return;
      let dt = (ts - lastTs) / 1000; lastTs = ts;
      dt = clamp(dt, 0, 0.05);

      // rVFC unavailable (e.g. some headless tabs): poll detection at ~30Hz here.
      if (!useRVFC && ts - lastDetectTs > 30) { lastDetectTs = ts; runDetection(); }
      if(!afterDetection(dt)) return;

      // Smooth steering toward the pose target; integrate as lateral velocity.
      // Sign is negated to match drawPlane's bank (-steering*0.5, confirmed
      // correct on a real camera): a real plane turns TOWARD the side that
      // dips, so travel must track the same side as the visual bank, not
      // steering's raw sign directly.
      steering += (steeringTarget - steering) * Math.min(1, dt * STEER_SMOOTH);
      planeX = clamp(planeX - steering * PLANE_SPEED * dt, -1, 1);

      // Spawn + advance gates; resolve a gate the moment it reaches the plane.
      spawnTimer += dt;
      if (spawnTimer >= GATE_INTERVAL) { spawnTimer -= GATE_INTERVAL; gates.push({ worldX: Math.random() * 1.3 - 0.65, z: 1, done: false }); }
      for (const g of gates) {
        g.z -= GATE_SPEED * dt;
        if (!g.done && g.z <= 0.015) {
          g.done = true;
          if (Math.abs(planeX - g.worldX) < GATE_HALF) { score++; flash('var(--good)', '#39d98a'); }
          else { missed++; flash('var(--bad)', '#ff5a6a'); }
        }
      }
      gates = gates.filter(g => !g.done);
      scrollPhase = (scrollPhase + dt * GATE_SPEED) % 1;
      if (flashT > 0) flashT -= dt;

      renderGame();
      rafId=requestAnimationFrame(gameLoop);
    }

    function flash(_unused, color) { flashColor = color; flashT = 0.5; }

    // ---- Pseudo-3D projection: worldX in [-1,1], z in [0 near, 1 far] -----
    const HORIZON_Y = H * 0.30, BASE_Y = H * 0.90, HALF_SPREAD = W * 0.46;
    function project(worldX, z) {
      const persp = 0.18 + 0.82 * (1 - z);            // near=1.0, far=0.18
      return {
        x: W / 2 + worldX * HALF_SPREAD * persp,
        y: BASE_Y + (HORIZON_Y - BASE_Y) * z,
        scale: persp
      };
    }

    // ---- Render game -----------------------------------------------------
    function renderGame() {
      drawCameraBackdrop();

      // Horizon glow
      gctx.fillStyle = 'rgba(120,180,255,0.18)';
      gctx.fillRect(0, HORIZON_Y - 2, W, 4);

      // Ground perspective lines (longitudinal -> vanishing point)
      gctx.strokeStyle = 'rgba(90,140,220,0.25)'; gctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        const wx = i / 6;
        const near = project(wx, 0), far = project(wx, 1);
        gctx.beginPath(); gctx.moveTo(near.x, near.y); gctx.lineTo(far.x, far.y); gctx.stroke();
      }
      // Lateral scrolling lines (speed sensation)
      for (let k = 0; k < 7; k++) {
        const z = ((k + scrollPhase) / 7); // 0..1
        const y = BASE_Y + (HORIZON_Y - BASE_Y) * z;
        const a = 0.30 * (1 - z);
        gctx.strokeStyle = `rgba(90,140,220,${a.toFixed(3)})`;
        gctx.beginPath(); gctx.moveTo(0, y); gctx.lineTo(W, y); gctx.stroke();
      }

      // Gates (far first so near draws over)
      for (const g of [...gates].sort((a, b) => b.z - a.z)) {
        const p = project(g.worldX, g.z);
        const rx = GATE_HALF * HALF_SPREAD * p.scale;
        const ry = rx * 0.62;
        const aligned = Math.abs(planeX - g.worldX) < GATE_HALF;
        const col = aligned ? '57,217,138' : '255,196,84';
        gctx.lineWidth = Math.max(2, 8 * p.scale);
        gctx.strokeStyle = `rgba(${col},${(0.35 + 0.6 * (1 - g.z)).toFixed(2)})`;
        gctx.beginPath(); gctx.ellipse(p.x, p.y - ry, rx, ry, 0, 0, Math.PI * 2); gctx.stroke();
        // posts
        gctx.beginPath();
        gctx.moveTo(p.x - rx, p.y - ry); gctx.lineTo(p.x - rx, p.y + ry * 0.4);
        gctx.moveTo(p.x + rx, p.y - ry); gctx.lineTo(p.x + rx, p.y + ry * 0.4);
        gctx.stroke();
      }

      // Plane (banks with steering)
      const pp = project(planeX, 0);
      drawPlane(pp.x, pp.y, -steering * 0.5);

      // HUD
      gctx.fillStyle = '#e8f0ff'; gctx.font = '600 22px Segoe UI, sans-serif'; gctx.textBaseline = 'top';
      gctx.fillText(`穿环 ${score}  ·  ${Math.max(0, Math.ceil(45-roundTime))} 秒`, 18, 16);
      gctx.fillStyle = '#8aa0c8'; gctx.font = '500 14px Segoe UI, sans-serif';
      gctx.fillText(`错过 ${missed}`, 20, 44);
      gctx.fillText(`cam ${Math.round(detFps)} fps`, 20, 64);

      // Steering indicator bar
      const bw = 220, bx = (W - bw) / 2, by = H - 26;
      gctx.fillStyle = 'rgba(255,255,255,0.10)'; roundRect(bx, by, bw, 8, 4); gctx.fill();
      const cx = bx + bw / 2;
      gctx.fillStyle = wingsActive ? '#4ad6ff' : '#637097';
      const sx = cx + steering * (bw / 2 - 6);
      gctx.beginPath(); gctx.arc(sx, by + 4, 7, 0, Math.PI * 2); gctx.fill();

      // "Spread your wings" hint
      if (!wingsActive) {
        gctx.fillStyle = 'rgba(255,255,255,0.85)'; gctx.font = '600 18px Segoe UI, sans-serif';
        gctx.textAlign = 'center';
        gctx.fillText(lastPose ? '双臂轻轻张开' : '让肩膀和手肘进入镜头', W / 2, H * 0.16);
        gctx.textAlign = 'left';
      }

      // Pass / miss flash vignette
      if (flashT > 0 && flashColor) {
        const a = (flashT / 0.5) * 0.09;
        const vg = gctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, hexA(flashColor, a));
        gctx.fillStyle = vg; gctx.fillRect(0, 0, W, H);
      }
    }

    function drawPlane(x, y, bank) {
      gctx.save(); gctx.translate(x, y); gctx.rotate(bank);
      gctx.fillStyle = '#eaf4ff';
      gctx.strokeStyle = 'rgba(74,214,255,0.9)'; gctx.lineWidth = 2;
      // fuselage
      gctx.beginPath(); gctx.moveTo(0, -26); gctx.lineTo(7, 14); gctx.lineTo(0, 8); gctx.lineTo(-7, 14); gctx.closePath();
      gctx.fill(); gctx.stroke();
      // wings
      gctx.beginPath(); gctx.moveTo(-34, 6); gctx.lineTo(0, -6); gctx.lineTo(34, 6); gctx.lineTo(0, 2); gctx.closePath();
      gctx.fillStyle = '#cfe6ff'; gctx.fill(); gctx.stroke();
      gctx.restore();
    }

    function roundRect(x, y, w, h, r) { gctx.beginPath(); gctx.moveTo(x + r, y); gctx.arcTo(x + w, y, x + w, y + h, r); gctx.arcTo(x + w, y + h, x, y + h, r); gctx.arcTo(x, y + h, x, y, r); gctx.arcTo(x, y, x + w, y, r); gctx.closePath(); }
    function hexA(hex, a) {
      const m = hex.replace('#', ''); const n = parseInt(m, 16);
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      return `rgba(${r},${g},${b},${a.toFixed(3)})`;
    }

    renderGame();
    window.__gameBooted = true; // boot canary — see the classic script above