import {Engine} from './engine.mjs';
import {fetchCatalog,inCategory,groupCategories} from './catalog-loader.mjs';
import {loadImage} from './art.mjs';
import {AudioController,MUSIC} from './audio.mjs';
import {MotionTracker,cameraViewport} from './legacy/motion.js';
import {requestFrontCamera} from './legacy/camera-capture.js';
import {coverCameraLayout,mapCameraPoint,belongsToCameraLayout} from './legacy/camera-layout.js';
import {SelfPlaySession} from './self-play.mjs';
const $=id=>document.getElementById(id),canvas=$('stage'),video=$('camera'),audio=new AudioController({onMusic:s=>{if(screen==='home')$('music-preview').title=s}});
const labels={fruit:'水果',food:'饮食与粤式食材',vehicles:'交通工具',home:'家居与生活用品',animal:'动物',body:'身体',clothes:'衣着',nature:'自然',places:'地点',toys:'玩具'};
let screen='home',mode='explore',input='none',engine=null,tracker=null,words=[],activeWords=[],loaded=false,epoch=0,feedbackSeq=0,currentWord=null,geometry=null,geomKey='',geomEpoch=-Infinity,lastTracked=0,lastFrame=null,learned=new Map(),ptr=new Set(),voiceInitialized=false,musicPreview=false,runSeed=1,voiceError=false,trackHistory=[];
const uiPanels=['home','game','result'], overlays=['loading','paused','error'];
const selfPlay=new SelfPlaySession(),gestureScreens=['ready','replay','countdown'];
let lastGestureView='';
const gestureActive=()=>gestureScreens.includes(screen);
const observingGesture=()=>screen==='ready'||screen==='replay';
const setText=(id,text)=>{if($(id).textContent!==String(text))$(id).textContent=String(text);};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function screenTo(s){
 screen=s;
 const waiting=gestureActive();
 for(const k of uiPanels)$(k).hidden=k!==(overlays.includes(s)||waiting||s==='playing'?'game':s);
 $('overlay').hidden=!overlays.includes(s)&&!waiting;
 $('overlay').classList.toggle('gesture-overlay',waiting);
 for(const k of overlays)$(k).hidden=k!==s;
 $('gesture').hidden=!waiting;$('gesture-panel').hidden=!waiting;$('learn-panel').dataset.gesture=String(waiting);
 $('gesture-countdown').hidden=s!=='countdown';
 $('prompt').hidden=s!=='playing'||mode!=='find';
 $('pause').disabled=s!=='playing';$('repeat').disabled=s!=='playing'||!audio.canSpeak();
 $('stage-tip').hidden=s!=='playing';
 $('time-label').textContent=s==='replay'?'本局结束':waiting?'等待开始':'游戏时间';
 if(waiting){$('time').textContent='—';$('time-fill').style.width='0%';}
}
function renderGesture(state){
 if(gestureScreens.includes(state.state)&&screen!==state.state){screenTo(state.state);lastGestureView='';}
 if(!gestureActive())return;
 const fingerprint=[state.state,state.rounds,state.armed,state.reason,Math.round(state.progress*100),state.seconds].join('|');
 if(fingerprint===lastGestureView)return;
 lastGestureView=fingerprint;
 const replay=state.rounds>0,lower=!state.armed&&state.state==='replay',counting=state.state==='countdown';
 const title=counting?'马上开始！':lower?'先放下双手':'举起双手';
 const msg=counting?'双手放松，轻轻挥动就能玩。':lower?'先把双手放到肩膀下面，让镜头看得到。':state.reason==='holding'?'保持双手举起，再等一下！':'把双手举到肩膀以上，保持片刻。';
 setText('gesture-title',title);setText('gesture-stage-message',counting?'准备好，马上开始':title);setText('gesture-message',msg);
 setText('gesture-eyebrow',replay?'太棒啦 · 再来一局':'准备好啦 · READY');
 $('gesture-mini-result').hidden=!replay;
 $('gesture-panel').dataset.lower=String(lower);
 const left=lower?'M64 54 43 66 35 85':'M64 54 40 43 32 16',right=lower?'M96 54 117 66 125 85':'M96 54 120 43 128 16';
 if($('gesture-arm-l').getAttribute('d')!==left)$('gesture-arm-l').setAttribute('d',left);
 if($('gesture-arm-r').getAttribute('d')!==right)$('gesture-arm-r').setAttribute('d',right);
 const progress=Math.round(state.progress*100)+'%';if($('gesture-progress').style.width!==progress)$('gesture-progress').style.width=progress;
 $('gesture-start-now').disabled=counting;
 setText('gesture-start-now',replay?'点击再玩':'点击开始');
 if(counting)setText('gesture-countdown',state.seconds);
 status(counting?'体感已确认 · 即将开始':'本地摄像头 · 等待双手');
}
function closeGestureWait(message=''){
 // Every voluntary or background exit ends capture. Preserve the result
 // already earned before a replay wait; no implicit permissions on return.
 const hadRound=selfPlay.rounds>0;
 if(hadRound){finish();if(message)$('result-note').textContent=message;}
 else {home();if(message)$('catalog-status').textContent=message;}
}
function status(s){setText('tracking',s)}
function setMode(m){
 if(m==='find'&&!audio.canSpeak())m='explore';
 mode=m;$('game').dataset.mode=m;for(const x of ['explore','find']){$(x).classList.toggle('selected',x===m);$(x).setAttribute('aria-pressed',String(x===m))}
 $('mode-label').textContent=m==='find'?'听音寻物':'自由探索';
}
function setVoiceState(){
 const capable=audio.canSpeak();
 $('find').disabled=!capable;$('voice-preview').disabled=!capable;$('repeat').disabled=!capable||screen!=='playing';
 $('find-note').textContent=capable?'听英文，找到对应物品':'无本地可用读音 · 暂停开放';
 $('voice-state').textContent=capable?'已选具体设备本地英语声音':'无可用本地英语声音，可自由探索';
 if(!capable&&mode==='find'){
  if(screen==='playing'||screen==='paused'||screen==='loading')voiceFailure('本机英语读音不可用，听音寻物已停止。可改用自由探索。');
  else setMode('explore');
 }
}
function refreshVoices(){
 const old=$('voice').value,voices=audio.voices(),sel=$('voice');
 sel.replaceChildren(new Option(voices.length?'关闭英语读音':'无可用本地英语语音',''));
 for(const v of voices)sel.add(new Option(v.name+' · '+v.lang+' · 本地',v.voiceURI));
 if(voices.some(v=>v.voiceURI===old))sel.value=old;
 else if(!voiceInitialized&&voices.length){sel.value=voices.find(v=>v.lang.toLowerCase()==='en-us')?.voiceURI??voices[0].voiceURI;voiceInitialized=true}
 else sel.value='';
 audio.setVoice(sel.value);setVoiceState();
}
function setLevels(){
 audio.setLevels({music:Number($('music-volume').value)/100,sfx:Number($('sfx-volume').value)/100,voice:Number($('voice-volume').value)/100});
 setVoiceState();
}
$('voice').onchange=()=>{voiceInitialized=true;audio.cancelVoice();audio.setVoice($('voice').value);setVoiceState()};
$('mute').onclick=()=>{audio.setMuted(!audio.muted);$('mute').setAttribute('aria-pressed',String(audio.muted));$('mute').textContent=audio.muted?'取消静音':'静音';setVoiceState()};
for(const id of ['music-volume','sfx-volume','voice-volume'])$(id).oninput=setLevels;
globalThis.speechSynthesis?.addEventListener?.('voiceschanged',refreshVoices);refreshVoices();
for(const x of MUSIC){
 $('music').add(new Option(x.label,x.id));
 const div=document.createElement('div');const a=document.createElement('a');a.href=x.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent=x.title+' — '+x.author;div.append(a,' · '+x.license+(x.id==='retro'?' · 已剪辑、循环处理、归一化与MP3编码':''));$('music-credits').append(div);
}
$('music').onchange=()=>{musicPreview=false;audio.stopMusic();$('music-preview').textContent='试听音乐';$('music-preview').disabled=!$('music').value};
$('music-preview').onclick=()=>{if(musicPreview){musicPreview=false;audio.stopMusic();$('music-preview').textContent='试听音乐'}else{musicPreview=true;$('music-preview').textContent='停止试听';void audio.playMusic($('music').value,{preview:true})}};
$('voice-preview').onclick=async()=>{const r=await audio.say({en:'Hello! Apple.'});if(screen==='home')$('voice-state').textContent=r.status==='local'?'本地语音完成，可再次试听':'本地语音暂未成功，请重试或自由探索'};
$('about-open').onclick=()=>{if(screen==='playing')pause('打开试玩说明，摄像头已停止。');else if(gestureActive())closeGestureWait('查看说明时摄像头已关闭。');else if(screen==='loading')home();else audio.stop();$('about').showModal()};
$('about-close').onclick=()=>$('about').close();
$('explore').onclick=()=>setMode('explore');$('find').onclick=()=>setMode('find');
$('topic').onchange=()=>{$('catalog-status').textContent='已选 '+inCategory(words,$('topic').value).length+' 个生活词汇；每局抽取一组。'};
$('reduced').checked=matchMedia('(prefers-reduced-motion: reduce)').matches;
$('reduced').onchange=()=>document.body.classList.toggle('reduced-motion',$('reduced').checked);
document.body.classList.toggle('reduced-motion',$('reduced').checked);
async function initialize(){
 try{
  const catalog=await fetchCatalog();words=catalog.words;
  $('catalog-status').textContent='验证 '+words.length+' 个实际词图…';
  const failures=[];let done=0;
  // Bounded local image decode, not a network service; all 250 genuine cards.
  for(let i=0;i<words.length;i+=25){
   const batch=words.slice(i,i+25);const r=await Promise.allSettled(batch.map(w=>loadImage(w)));
   r.forEach((v,j)=>{if(v.status==='rejected')failures.push(batch[j].id);else done++});
   $('catalog-status').textContent='真实图像加载 '+done+' / '+words.length;
  }
  if(failures.length)throw new Error('实际词图缺失：'+failures.join('、'));
  loaded=true;$('total').textContent=String(words.length);
  const topic=$('topic');topic.replaceChildren(new Option('全部生活词汇 · '+words.length,'all'));
  for(const [cat,count] of groupCategories(words))topic.add(new Option((labels[cat]??cat)+' · '+count,cat));
  topic.disabled=false;$('start-touch').disabled=false;$('start-camera').disabled=false;
  $('catalog-status').textContent='250 个真实图词已加载 · 视觉与真人验收待完成';
 }catch(e){$('catalog-status').textContent=e.message+' · 资料未齐，不使用占位图。';console.error(e)}
}
void initialize();
function invalidateVoice(){++feedbackSeq;audio.cancelVoice()}
function stopCamera(){
 ++epoch;const old=tracker;tracker=null;selfPlay.stop();
 const tracks=video.srcObject?.getTracks?.()??[];
 // Explicitly end all tracks; tracker also cancels unresolved permission/model work.
 try{old?.stop()}catch{}
 for(const t of tracks){try{t.stop()}catch{}trackHistory.push({kind:t.kind,readyState:t.readyState});}
 if(trackHistory.length>12)trackHistory=trackHistory.slice(-12);
 video.srcObject=null;video.hidden=true;geometry=null;geomKey='';geomEpoch=-Infinity;
}
function clearRoundState({keepMusic=false}={}){
 invalidateVoice();if(!keepMusic)audio.stop();ptr.clear();engine?.stop();engine=null;currentWord=null;learned.clear();
 $('card').hidden=true;$('card-empty').hidden=false;$('learned-strip').replaceChildren();$('gesture-learned-strip').replaceChildren();$('learn-count').textContent='0 个词';$('score').textContent='0';$('time').textContent='1:15';$('time-fill').style.width='100%';
}
function clearRound(){clearRoundState();stopCamera();}
function freshSeed(){return (crypto?.getRandomValues?.(new Uint32Array(1))?.[0]??Date.now())>>>0;}
function home(){
 clearRound();input='none';voiceError=false;musicPreview=false;$('music-preview').textContent='试听音乐';screenTo('home');if(mode==='find'&&!audio.canSpeak())setMode('explore');
}
function updateInputLabel(){
 $('input-label').textContent=input==='camera'?'本地摄像头体感':'触屏练习 · 非真实体感';
 $('stage-tip').textContent=input==='camera'?'双脚站稳，轻轻挥手即可':'点击物品，或轻轻划过';
 status(input==='camera'?'准备体感识别':'触屏练习 · 非真实体感');
}
function createEngine(){
 engine=new Engine({canvas,words:activeWords,onHit:reveal,onPrompt:promptWord,onWrong:wrong,onScore:s=>$('score').textContent=String(Math.floor(s/10)),onTime:t=>{
  $('time').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('time-fill').style.width=(t/75*100)+'%';
 },onEnd:result=>finish(result,{natural:true}),onUnavailable:pairFailure});
 engine.setReducedMotion($('reduced').checked);engine.resize();
}
function playMusic(){musicPreview=false;$('music-preview').textContent='试听音乐';if($('music').value)void audio.playMusic($('music').value);else audio.stopMusic()}
function selectRound(next){
 clearRound();input=next;voiceError=false;activeWords=inCategory(words,$('topic').value);
 if(mode==='find'&&!audio.canSpeak())setMode('explore');runSeed=freshSeed();
 $('loading-title').textContent=next==='camera'?'准备体感识别':'准备触屏练习';
 $('loading-msg').textContent=next==='camera'?'请允许前置摄像头':'真实词图加载完成';
 screenTo('loading');updateInputLabel();
 playMusic();
}
function startRound(){
 // Gesture replay intentionally keeps the same visible local capture, but
 // clears every old word, score, trajectory and late audio callback.
 if(input==='camera'){
  const replay=selfPlay.rounds>1;
  clearRoundState({keepMusic:!replay});runSeed=freshSeed();
  if(replay)playMusic();
 }
 screenTo('playing');createEngine();lastTracked=performance.now();lastFrame=null;
 if(input==='camera'){geomKey='';syncGeometry();geomEpoch=performance.now();tracker?.resetHandFilter?.();engine.resetInputHistory();}
 engine.start({mode,words:activeWords,duration:75,choices:2,seed:runSeed});
}
function beginTouch(){
 if(!loaded)return;
 selectRound('touch');screenTo('playing');startRound();
}
function syncGeometry(){
 if(input!=='camera'||!video.videoWidth||!video.videoHeight)return false;
 const c=canvas.getBoundingClientRect(),fit=cameraViewport(video.videoWidth,video.videoHeight,c.width,c.height,'adaptive');
 if(!fit)return false;
 // The actual mirrored video uses a precisely sized rectangle; contain when cropped limbs would exceed 28%.
 const layoutKey=[video.videoWidth,video.videoHeight,c.width,c.height,fit.fit].join(':');
 if(layoutKey===geomKey)return Boolean(geometry);
 geomKey=layoutKey;
 video.style.left=fit.left+'px';video.style.top=fit.top+'px';video.style.width=fit.width+'px';video.style.height=fit.height+'px';
 const b=video.getBoundingClientRect();
 geometry=coverCameraLayout(video.videoWidth,video.videoHeight,b,c);geomEpoch=performance.now();
 engine?.resize();engine?.setCameraBounds(geometry?.visible??null);engine?.resetInputHistory();tracker?.resetHandFilter?.();
 if(observingGesture())selfPlay.invalidate(geomEpoch);
 return Boolean(geometry);
}
function cameraError(msg){
 if(gestureActive()&&selfPlay.rounds>0){closeGestureWait('体感画面中断，摄像头已关闭。已保留本局学习结果。');return;}
 invalidateVoice();audio.stop();stopCamera();engine?.pause();
 $('error-title').textContent='摄像头暂时无法开启';$('error-text').textContent=msg||'请检查摄像头权限和设备。你仍可以选择触屏练习。';
 $('error-touch').textContent='改用触屏练习';$('retry-camera').hidden=false;screenTo('error');
}
function voiceFailure(msg){
 if(screen==='home'){setMode('explore');return}
 voiceError=true;invalidateVoice();audio.stop();stopCamera();engine?.pause();setMode('explore');
 $('error-title').textContent='英语声音暂不可用';$('error-text').textContent=msg;
 $('error-touch').textContent='开始自由探索';$('retry-camera').hidden=true;screenTo('error');
}
function pairFailure(msg){
 voiceError=true;invalidateVoice();audio.stop();stopCamera();engine?.pause();setMode('explore');
 $('error-title').textContent='当前主题暂不能配对';$('error-text').textContent=msg;
 $('error-touch').textContent='开始自由探索';$('retry-camera').hidden=true;screenTo('error');
}
async function acquireCamera(resuming=false){
 const ticket=++epoch;
 video.hidden=false;video.style.left='0';video.style.top='0';video.style.width='100%';video.style.height='100%';
 const t=new MotionTracker({video,cameraRequest:requestFrontCamera,onStatus:s=>{
  if(ticket===epoch&&screen==='loading')$('loading-msg').textContent=s.message||'正在加载本地体感模型';
 },wantsStartPose:()=>ticket===epoch&&observingGesture(),onError:e=>{if(ticket===epoch)cameraError(e?.message)},onHands:(hands,timestamp,pose)=>{
  if(ticket!==epoch)return;
  const readyGeometry=syncGeometry(),received=performance.now();
  if(observingGesture()){
   if(!readyGeometry||!belongsToCameraLayout(timestamp,geomEpoch))return;
   const state=selfPlay.observe({active:true,hands,timestamp,now:received,pose,geometry});
   if(state.event==='expired')closeGestureWait('等待太久，摄像头已自动关闭。');
   else renderGesture(state);
   return;
  }
  if(screen!=='playing'||!engine||!readyGeometry||!belongsToCameraLayout(timestamp,geomEpoch))return;
  const p=['left','right'].map(k=>[k,mapCameraPoint(hands?.[k],geometry)]);
  if(p.some(x=>x[1])){lastTracked=received;status('已识别小手 · 轻轻挥动')}
  else status('请让头、肩、双手进入画面');
  for(const [k,pt] of p)engine.setHand(k,pt,timestamp,{receivedAt:received});
 }});
 tracker=t;
 const ok=await t.start();
 if(ticket!==epoch||tracker!==t)return;
 if(!ok){cameraError('体感模型或摄像头未能启动。你可以触屏练习。');return}
 if(resuming){selfPlay.resumePlaying(performance.now());screenTo('playing');lastTracked=performance.now();lastFrame=null;syncGeometry();engine.resume();resumePhase();}
 else {
  renderGesture(selfPlay.begin(performance.now()));geomKey='';syncGeometry();
  // No target, countdown or score changes while waiting. The visible video
  // is the single already-permitted camera; no second detector is started.
  const ctx=canvas.getContext('2d');ctx?.clearRect(0,0,canvas.width,canvas.height);
 }
}
function beginCamera(){
 if(!loaded)return;
 selectRound('camera');
 if(!navigator.mediaDevices?.getUserMedia){cameraError('当前页面没有可用摄像头权限。请使用 HTTPS 或本机 localhost 试玩。');return;}
 void acquireCamera(false);
}
function showWord(w){
 currentWord=w;learned.set(w.id,w);$('word-image').src=w.image;$('word-image').alt=w.zh;$('word-en').textContent=w.en;$('word-zh').textContent=w.zh;
 $('card-empty').hidden=true;$('card').hidden=false;$('learn-count').textContent=learned.size+' 个词';
 $('learned-strip').replaceChildren(...[...learned.values()].map(x=>{const n=document.createElement('span');n.textContent=x.en;return n}));
 $('repeat').disabled=!audio.canSpeak();
}
function localResult(r){
 return r.status==='local'?'设备本地英语读音完成':r.status==='cancelled'?'读音已停止':r.status==='timeout'?'设备读音超时，可再听':'本地读音不可用 · 保留图词';
}
async function reveal(w,{repeat=false}={}){
 if(screen!=='playing'||!engine)return;
 const seq=++feedbackSeq;showWord(w);
 if(mode==='find'){$('prompt').hidden=false;$('prompt-title').textContent='找对了！';$('prompt-status').textContent='认识这个词';$('replay-prompt').disabled=true;}else $('prompt').hidden=true;
 if(!repeat)audio.playHit(w);
 const started=performance.now();
 $('word-voice').textContent=audio.canSpeak()?'正在读音…':'读音不可用或静音';
 if(!repeat&&audio.canSpeak()&&!audio.muted&&audio.levels.sfx>0){await sleep(110);if(seq!==feedbackSeq||screen!=='playing')return;}
 const r=await audio.say(w);if(seq!==feedbackSeq||screen!=='playing')return;
 $('word-voice').textContent=localResult(r);
 await sleep(Math.max(0,1900-(performance.now()-started)));
 if(seq!==feedbackSeq||screen!=='playing')return;
 if(engine.phase==='feedback')engine.finishFeedback();
}
async function promptWord(w){
 const seq=++feedbackSeq;
 $('prompt').hidden=false;$('prompt-title').textContent='听一听，再找一找';$('prompt-status').textContent='正在读音…';$('replay-prompt').disabled=true;$('repeat').disabled=true;
 const r=await audio.say(w);
 if(seq!==feedbackSeq||screen!=='playing')return;
 if(r.status!=='local'){voiceFailure('本机英语读音未能完成，请回到自由探索，或检查系统英语语音。');return}
 $('prompt-status').textContent='找到你刚刚听到的物品';$('replay-prompt').disabled=false;engine.enableChoices();
}
function wrong(){if(screen==='playing')$('prompt-status').textContent='没关系，再试一次！'}
function pause(msg='已暂停；摄像头已关闭。'){
 if(screen!=='playing'||!engine)return;
 invalidateVoice();audio.stop();stopCamera();engine.pause();ptr.clear();$('pause-msg').textContent=msg;
 $('paused-touch').hidden=input!=='camera';$('resume').textContent=input==='camera'?'重新开启体感并继续':'继续游戏';screenTo('paused');
}
function resumePhase(){
 if(engine.phase==='feedback'&&currentWord)void reveal(currentWord,{repeat:true});
 else if(mode==='find'&&engine.targetWord)engine.replayPrompt();
}
function resume(forceTouch=false){
 if(screen!=='paused'||!engine)return;
 if(forceTouch){input='touch';engine.setCameraBounds(null);engine.setReachZone(null);updateInputLabel();}
 playMusic();
 if(input==='camera'){
  $('loading-title').textContent='重新开启体感';$('loading-msg').textContent='请允许前置摄像头；暂停时捕获已停止';screenTo('loading');
  void acquireCamera(true);
 }else{screenTo('playing');lastFrame=null;engine.resume();resumePhase()}
}
function finish(result={}, {natural=false}={}){
 const score=Number(result.score??engine?.score??0);
 invalidateVoice();audio.stop();engine?.stop();ptr.clear();
 $('final-score').textContent=String(Math.floor(score/10));$('final-words').textContent=String(learned.size);
 $('learned').replaceChildren(...[...learned.values()].map(w=>{const d=document.createElement('div'),img=document.createElement('img'),en=document.createElement('b'),zh=document.createElement('small');img.src=w.image;img.alt=w.zh;en.textContent=w.en;zh.textContent=w.zh;d.append(img,en,zh);return d}));
 $('result-note').textContent='本次为公开试玩，欢迎体验和反馈。';
 // Keep the result-ready preview visibly on the same game stage. Only a
 // natural completion may continue capture, and only within bounded session.
 const live=input==='camera'&&tracker&&video.srcObject?.getVideoTracks?.().some(t=>t.readyState==='live');
 if(natural&&screen==='playing'&&live&&selfPlay.enterReplay(performance.now())){
  $('gesture-mini-score').textContent=String(Math.floor(score/10));$('gesture-mini-words').textContent=String(learned.size);
  $('gesture-learned-strip').replaceChildren(...[...learned.values()].map(w=>{const n=document.createElement('span');n.textContent=w.en;return n}));
  $('score').textContent=String(Math.floor(score/10));
  renderGesture(selfPlay.status(performance.now()));
  engine?.draw();geomKey='';syncGeometry();tracker?.resetHandFilter?.();
  return;
 }
 stopCamera();screenTo('result');
 if(natural&&live)$('result-note').textContent='连续体感试玩已到本次会话上限，摄像头已自动关闭。';
}
$('repeat').onclick=()=>{if(screen==='playing'&&currentWord&&audio.canSpeak()&&mode==='explore')void reveal(currentWord,{repeat:true});else if(screen==='playing'&&engine?.phase==='feedback'&&currentWord)void reveal(currentWord,{repeat:true})};
$('replay-prompt').onclick=()=>{if(screen==='playing'&&audio.canSpeak())engine?.replayPrompt()};
$('start-touch').onclick=beginTouch;$('start-camera').onclick=beginCamera;
$('cancel-loading').onclick=home;$('error-home').onclick=home;$('retry-camera').onclick=beginCamera;$('error-touch').onclick=()=>{if(voiceError)setMode('explore');beginTouch()};
$('pause').onclick=()=>pause();$('resume').onclick=()=>resume();$('paused-touch').onclick=()=>resume(true);
$('exit').onclick=()=>finish();$('quit').onclick=()=>finish();$('again').onclick=()=>input==='camera'?beginCamera():beginTouch();$('result-home').onclick=home;
$('gesture-start-now').onclick=()=>{const state=selfPlay.manualStart(performance.now());if(state.event==='expired')closeGestureWait('等待太久，摄像头已自动关闭。');else renderGesture(state);};
$('gesture-quit').onclick=()=>closeGestureWait('摄像头已关闭。');
$('gesture-touch').onclick=()=>beginTouch();
function pt(e){const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
canvas.addEventListener('pointerdown',e=>{if(screen!=='playing'||input!=='touch')return;e.preventDefault();ptr.add(e.pointerId);try{canvas.setPointerCapture(e.pointerId)}catch{}engine?.setHand('p'+e.pointerId,pt(e),performance.now(),{force:true})});
canvas.addEventListener('pointermove',e=>{if(screen==='playing'&&input==='touch'&&ptr.has(e.pointerId)){e.preventDefault();engine?.setHand('p'+e.pointerId,pt(e),performance.now(),{force:true})}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{ptr.delete(e.pointerId);engine?.setHand('p'+e.pointerId,null,performance.now(),{force:true})});
function loop(now){
 if(gestureActive()){
  syncGeometry();
  const state=selfPlay.tick(now);
  if(state.event==='expired')closeGestureWait('等待太久，摄像头已自动关闭。');
  else if(state.event==='start')startRound();
  else renderGesture(state);
 }
 if(screen==='playing'&&engine){
  if(input==='camera'){
   syncGeometry();
   if(now-lastTracked>=5500){pause('暂时没有识别到小手，已停止摄像头；准备好后再继续。');}
  }
  if(screen==='playing'){
   const dt=lastFrame===null?0:Math.min(.075,(now-lastFrame)/1000);
   if(dt>0)engine.update(dt);
   if(screen==='playing'){engine.draw();if(input==='camera')engine.recordFrame(now);}
  }
 }
 lastFrame=now;requestAnimationFrame(loop);
}
window.addEventListener('resize',()=>{engine?.resize();geomKey='';syncGeometry()});
video.addEventListener('loadedmetadata',()=>{geomKey='';syncGeometry()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(screen==='playing')pause('页面已进入后台，摄像头和声音均已停止。');else if(gestureActive())closeGestureWait('页面已进入后台，摄像头已自动关闭。');else if(screen==='loading')home();else audio.stop();}});
window.addEventListener('pagehide',()=>{
 if(gestureActive())closeGestureWait('离开页面时摄像头已关闭。');
 else if(screen==='playing')pause('离开页面时摄像头和声音均已停止。');
 else if(screen==='loading')home();
 else {invalidateVoice();audio.stop();stopCamera();ptr.clear();if(screen==='paused')engine?.pause();else engine?.stop();}
});
// A back/forward-cached page never silently reacquires a camera, even if
// the browser had suspended it before the usual visibility/pagehide event.
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 const live=tracker&&video.srcObject?.getVideoTracks?.().some(t=>t.readyState==='live');
 if(gestureActive()&&!live)closeGestureWait('返回页面时摄像头保持关闭。');
 else if(screen==='playing'&&input==='camera'&&!live)pause('返回页面，请重新开启体感。');
 else if(screen==='loading')home();
});
requestAnimationFrame(loop);
// Read-only QA diagnostics: no injection, simulated hit, fake voice, bypass or camera frames.
window.englishW10=Object.freeze({state:()=>({screen,mode,input,loaded,catalogCount:words.length,phase:engine?.phase,remaining:engine?.remaining,score:engine?.score,targets:(engine?.fruits??[]).map(f=>({id:f.id,type:f.type,x:f.x,y:f.y,r:f.r})),currentWord:currentWord?.id,tracks:video.srcObject?.getTracks?.().map(t=>({kind:t.kind,readyState:t.readyState}))??[],stoppedTracks:[...trackHistory],learned:[...learned.keys()],localEnglishVoice:audio.selected()?.voiceURI??null,voiceAvailable:audio.canSpeak(),musicDucked:Boolean(audio.pending),muted:audio.muted,reducedMotion:engine?.shouldReduceMotion,gesture:selfPlay.status(performance.now())})});
window.englishW11=window.englishW10;
