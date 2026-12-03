// Adapted camera/dependency interface from Cuong908/Webcam-Gesture-Controlled-Games.
// Retains the upstream 768×512 palm/fingertip mapping and callbacks, but uses
// the local, pinned Tasks Vision runtime instead of CDN TensorFlow scripts.
import {createHandLandmarker,openVideo,stopVideo} from "../shared/hand-model.js";
let detector = null;
let video = null;
let isDetecting = false;
let activeGame = null;
let gameCallbacks = {};
let timer = null, lastTime = -1, generation = 0;

function registerGame(gameName, callback) { gameCallbacks[gameName] = callback; }
function setActiveGame(gameName) { activeGame = gameName; }
function resetGame() { stopDetection(); activeGame = null; }

async function setupHandTracking(videoElement) {
  stopDetection();
  const id=++generation;
  let localDetector = null;
  video = videoElement;
  try {
    localDetector = await createHandLandmarker({numHands:2});
    if(id!==generation || document.hidden){localDetector.close();return false;}
    await openVideo(video,()=>generation===id, {width:{ideal:768},height:{ideal:512}});
    if(id!==generation || document.hidden){localDetector.close();stopVideo(video);return false;}
    detector=localDetector; return true;
  } catch (error) {
    if(localDetector)try{localDetector.close()}catch(_){}
    if(id===generation)stopDetection();
    return false;
  }
}

function startDetection() {
  if(!detector || !video || isDetecting || document.hidden)return;
  isDetecting = true;
  lastTime=-1;
  detectHands();
}

function stopDetection() {
  generation++;
  isDetecting = false;
  if(timer!==null)clearTimeout(timer);
  timer=null;
  if(video) stopVideo(video);
  if(detector) try{detector.close()}catch(_){}
  detector=null;lastTime=-1;
}

function detectHands() {
  if (!isDetecting || !detector || !video || document.hidden) return;
  try {
    if(video.readyState>=2 && video.currentTime!==lastTime){
      lastTime=video.currentTime;
      const result=detector.detectForVideo(video,performance.now());
      const hands=(result.landmarks || []).map((h,i)=>({
        keypoints:h.map(lm=>({x:lm.x*768,y:lm.y*512})),
        handedness:(result.handedness?.[i]?.[0]?.categoryName || result.handednesses?.[i]?.[0]?.categoryName || "Right"),
        score:(result.handedness?.[i]?.[0]?.score ?? result.handednesses?.[i]?.[0]?.score ?? 1)
      }));
      const handPositions=hands
        .filter(hand=>hand.score>0.8)
        .sort((a,b)=>({Right:0,Left:1}[a.handedness])-({Right:0,Left:1}[b.handedness]))
        .map((hand)=>{
          const palmBase = [0,5,9,13,17].map(i=>hand.keypoints[i]);
          const avgX=palmBase.reduce((sum,kp)=>sum+kp.x,0)/palmBase.length;
          const avgY=palmBase.reduce((sum,kp)=>sum+kp.y,0)/palmBase.length;
          const fingerTips=[8,12].map(i=>({x:hand.keypoints[i].x,y:hand.keypoints[i].y}));
          const isIndexExtended=hand.keypoints[8].y<hand.keypoints[6].y;
          const isMiddleExtended=hand.keypoints[12].y<hand.keypoints[10].y;
          return {x:768-avgX,y:avgY,handedness:hand.handedness==="Left"?"Right":"Left",
            fingerTips:{
              index:isIndexExtended?{x:768-fingerTips[0].x,y:fingerTips[0].y}:null,
              middle:isMiddleExtended?{x:768-fingerTips[1].x,y:fingerTips[1].y}:null
            }
          };
        });
      if(activeGame && gameCallbacks[activeGame])gameCallbacks[activeGame](handPositions);
    }
  } catch(error) {
    // No recursive camera request; safely stop and show status in the game.
    stopDetection();
    window.dispatchEvent(new CustomEvent("handTrackerError"));
    return;
  }
  if(isDetecting)timer=setTimeout(detectHands,33);
}
window.addEventListener("pagehide",stopDetection);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopDetection();});
window.handTracking = {setupHandTracking,startDetection,stopDetection,registerGame,setActiveGame,resetGame};
