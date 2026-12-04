/** W12 bundled English pronunciation: same-origin, pre-rendered local sprites.
 * No microphone, remote TTS or dependence on OS speechSynthesis for default
 * pronunciation. An OS voice is an explicitly selected, local-only option. */
export const BUNDLED_VOICE_URI='bundled-en-us';
const BUNDLED_VOICE=Object.freeze({name:'内置英语读音',lang:'en-US',voiceURI:BUNDLED_VOICE_URI,localService:true,bundled:true,default:true});
const MANIFEST_URL='./assets/pronunciation/manifest.json';
const SPRITE_PATH=/^assets\/pronunciation\/sprite-\d{2,3}\.mp3$/;
const MAX_DECODED=8;
const equalText=(a,b)=>String(a??'').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US')===String(b??'').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-US');
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const nonnegative=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
function bounded(promise,ms){
  let timer;
  return Promise.race([Promise.resolve(promise),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('audio deadline')),ms)})]).finally(()=>clearTimeout(timer));
}
function decode(context,bytes){
  return new Promise((resolve,reject)=>{
    // Both Promise-returning and older Safari callback-only APIs work.
    try{const p=context.decodeAudioData(bytes.slice(0),resolve,reject);if(p?.then)p.then(resolve,reject)}catch(e){reject(e)}
  });
}
/** Validate all approved catalog keys and exact English text before enabling
 * bundled listening. Never route to arbitrary audio URLs supplied by a word. */
export function validatePronunciationManifest(manifest,catalog){
  if(manifest?.version!=='W12-piper-ljspeech-v1'||![16000,22050,24000].includes(manifest.sampleRate)||
     !manifest.words||!Array.isArray(manifest.files)||!Array.isArray(catalog)||!catalog.length)
    throw Error('pronunciation manifest format');
  const files=new Map();
  for(const file of manifest.files){
    if(!SPRITE_PATH.test(file?.src??'')||files.has(file.src)||!positive(file.duration)||!/^[a-f0-9]{64}$/i.test(file.sha256??''))
      throw Error('bad pronunciation sprite');
    files.set(file.src,Object.freeze({src:file.src,duration:file.duration,sha256:file.sha256}));
  }
  const byId=new Map(),ranges=new Map();
  for(const w of catalog){
    const id=w?.id,text=w?.en??w?.english;
    if(typeof id!=='string'||!id||!String(text??'').trim()||byId.has(id))throw Error('bad pronunciation catalog ID');
    const clip=Object.prototype.hasOwnProperty.call(manifest.words,id)?manifest.words[id]:null;
    const file=files.get(clip?.src);
    if(!file||!nonnegative(clip.start)||!positive(clip.duration)||!equalText(clip.en??clip.text,text)||
       clip.start+clip.duration>file.duration+.035)
      throw Error('missing or mismatched pronunciation: '+id);
    const entry=Object.freeze({id,en:String(text),src:file.src,start:clip.start,duration:clip.duration});
    byId.set(id,entry);
    if(!ranges.has(file.src))ranges.set(file.src,[]);
    ranges.get(file.src).push(entry);
  }
  if(Object.keys(manifest.words).length!==byId.size||ranges.size!==files.size)
    throw Error('pronunciation catalog count mismatch');
  for(const list of ranges.values()){
    list.sort((a,b)=>a.start-b.start);
    for(let i=1;i<list.length;i++)if(list[i-1].start+list[i-1].duration>list[i].start+.001)
      throw Error('overlapping pronunciation clips');
  }
  return {byId,files};
}
export function localEnglishVoices(synth=globalThis.speechSynthesis){
  try{return (synth?.getVoices?.()??[]).filter(v=>v?.localService===true&&/^en(?:[-_]|$)/i.test(v.lang??''))}catch{return []}
}
export const MUSIC=[
 {id:'groove',label:'水果迪斯科 · Fupi',title:'Funky Disco Beats to Boogie/Woogie to',author:'Fupi',license:'CC0 1.0',source:'https://opengameart.org/content/funky-disco-beats-to-boogiewoogie-to'},
 {id:'action',label:'律动派对 · HoliznaCC0',title:'Funky Pop',author:'HoliznaCC0',license:'CC0 1.0',source:'https://freemusicarchive.org/music/holiznacc0/power-pop/funky-pop/'},
 {id:'retro',label:'像素电音 · congusbongus',title:'Sippy Pop',author:'congusbongus',license:'CC BY 4.0',source:'https://opengameart.org/content/sippy-pop'},
 {id:'space',label:'星际律动 · Vitalezzz',title:'Virtual Rush',author:'Vitalezzz',license:'CC0 1.0',source:'https://opengameart.org/content/virtual-rush'},
 {id:'forest',label:'轻松摇摆 · Joth',title:'Funked Up',author:'Joth',license:'CC0 1.0',source:'https://opengameart.org/content/funked-up'}
];
export class AudioController{
 constructor({synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,AudioCtor=globalThis.Audio,
  AudioContextCtor=globalThis.AudioContext??globalThis.webkitAudioContext,fetcher=globalThis.fetch?.bind(globalThis),
  timeout=5000,loadDeadline=1600,resumeDeadline=650,nativeStartDeadline=1200,onMusic=()=>{}}={}){
  this.synth=synth;this.Utterance=Utterance;this.timeout=timeout;this.loadDeadline=loadDeadline;
  this.resumeDeadline=resumeDeadline;this.nativeStartDeadline=nativeStartDeadline;
  this.AudioContextCtor=AudioContextCtor;this.fetcher=fetcher;this.context=null;this.unlockPending=null;
  this.manifestState='idle';this.manifestError='';this.catalogPromise=null;this.bundle=null;
  this.downloads=new Map();this.downloaded=new Set();this.decoded=new Map();this.decodes=new Map();
  this.pending=null;this.voiceURI=AudioContextCtor?BUNDLED_VOICE_URI:'';this.musicId='';this.onMusic=onMusic;
  this.levels={music:.13,sfx:.16,voice:.85};this.muted=false;this.music=AudioCtor?new AudioCtor():null;this.sfx=AudioCtor?new AudioCtor():null;this.musicEpoch=0;
  if(this.music){this.music.loop=true;this.music.preload='none';this.music.volume=.13;}
  if(this.sfx){this.sfx.preload='none';this.sfx.volume=.16;}
 }
 voices(){
  const local=this.Utterance?localEnglishVoices(this.synth):[];
  return this.AudioContextCtor?[BUNDLED_VOICE,...local.filter(v=>v.voiceURI!==BUNDLED_VOICE_URI)]:local;
 }
 setVoice(uri){if(this.voiceURI!==String(uri??''))this.cancelVoice();this.voiceURI=String(uri??'')}
 selected(){return this.voices().find(v=>v.voiceURI===this.voiceURI)??null}
 status(){return Object.freeze({selection:this.voiceURI,manifest:this.manifestState,context:this.context?.state??'not-created',
  words:this.bundle?.byId.size??0,sprites:this.bundle?.files.size??0,downloaded:this.downloaded.size,
  decoded:this.decoded.size,error:this.manifestError})}
 /** Prefetch all compressed sprites in bounded batches. Decode lazily to avoid
  * keeping several minutes of 48 kHz PCM in iPhone memory. */
 prepareCatalog(words){
  if(this.catalogPromise&&this.manifestState!=='error')return this.catalogPromise;
  if(!this.fetcher||!this.AudioContextCtor){this.manifestState='error';this.manifestError='Web Audio unavailable';return Promise.resolve(false)}
  this.manifestState='loading';this.manifestError='';
  this.catalogPromise=(async()=>{
   try{
    const response=await this.fetcher(MANIFEST_URL,{credentials:'same-origin',cache:'force-cache'});
    if(!response?.ok)throw Error('manifest HTTP '+response?.status);
    this.bundle=validatePronunciationManifest(await response.json(),words);
    this.manifestState='ready';
    // Put the preview sprite first, then let the early-download worker and
    // per-word requests share the same Promise map.
    const first=this.bundle.byId.get('apple')?.src;
    const paths=[...this.bundle.files.keys()].sort((a,b)=>(b===first)-(a===first));
    let cursor=0;
    const worker=async()=>{while(cursor<paths.length){const src=paths[cursor++];try{await this._bytes(src)}catch{/* Retry on demand. */}}};
    void Promise.all(Array.from({length:Math.min(5,paths.length)},worker));
    return true;
   }catch(e){this.bundle=null;this.manifestState='error';this.manifestError=String(e?.message??e);return false}
  })();
  return this.catalogPromise;
 }
 _bytes(src){
  if(!this.bundle?.files.has(src)||!this.fetcher)return Promise.reject(Error('unknown pronunciation sprite'));
  if(this.downloads.has(src))return this.downloads.get(src);
  const promise=(async()=>{
   const response=await this.fetcher('./'+src,{credentials:'same-origin',cache:'force-cache'});
   if(!response?.ok)throw Error('sprite HTTP '+response?.status);
   const raw=await response.arrayBuffer();
   if(!raw?.byteLength)throw Error('empty pronunciation sprite');
   this.downloaded.add(src);return raw;
  })();
  this.downloads.set(src,promise);
  promise.catch(()=>{if(this.downloads.get(src)===promise)this.downloads.delete(src);this.downloaded.delete(src)});
  return promise;
 }
 _buffer(src,context){
  if(this.decoded.has(src)){const b=this.decoded.get(src);this.decoded.delete(src);this.decoded.set(src,b);return Promise.resolve(b)}
  if(this.decodes.has(src))return this.decodes.get(src);
  const promise=(async()=>{
   const data=await this._bytes(src),buffer=await decode(context,data);
   if(context!==this.context||!positive(buffer?.duration))throw Error('invalid pronunciation AudioBuffer');
   // Declared offsets reflect actual decoded MP3 audio; this checks gross
   // corruption without requiring exact resampling on every browser.
   const expected=this.bundle.files.get(src).duration;
   if(Math.abs(buffer.duration-expected)>.12)throw Error('sprite duration mismatch');
   this.decoded.set(src,buffer);
   while(this.decoded.size>MAX_DECODED)this.decoded.delete(this.decoded.keys().next().value);
   return buffer;
  })();
  this.decodes.set(src,promise);
  promise.finally(()=>{if(this.decodes.get(src)===promise)this.decodes.delete(src)}).catch(()=>{});
  return promise;
 }
 /** Call directly and synchronously from a real user event, before any await.
  * Never create a WebAudio context from a camera inference callback. */
 unlock(){
  if(!this.AudioContextCtor)return Promise.resolve(false);
  try{
   if(!this.context||this.context.state==='closed'){
    this.context=new this.AudioContextCtor();
    this.decoded.clear();this.decodes.clear();
   }
   const c=this.context;
   // Calling resume here, not inside a later microtask, preserves the actual
   // activation on Safari. A one-sample silent source covers older iOS.
   const resume=c.state==='running'?Promise.resolve():c.resume();
   try{
    const source=c.createBufferSource();source.buffer=c.createBuffer(1,1,c.sampleRate||22050);
    source.connect(c.destination);source.onended=()=>{try{source.disconnect()}catch{}};source.start(0);
   }catch{}
   const p=bounded(resume,1800).then(()=>c===this.context&&c.state==='running',()=>false);
   this.unlockPending=p;
   p.finally(()=>{if(this.unlockPending===p)this.unlockPending=null}).catch(()=>{});
   return p;
  }catch{return Promise.resolve(false)}
 }
 async _runningContext(){
  const c=this.context;
  if(!c||c.state==='closed')return null;
  if(c.state==='running')return c;
  // Some mobile browsers briefly interrupt WebAudio during camera permission.
  // Try the prior real-gesture activation first; never wait indefinitely.
  try{
   if(this.unlockPending)await bounded(this.unlockPending,this.resumeDeadline);
   else await bounded(c.resume(),this.resumeDeadline);
  }catch{}
  return c===this.context&&c.state==='running'?c:null;
 }
 setDucked(value){if(this.music)this.music.volume=this.muted?0:this.levels.music*(value?.19:1)}
 setLevels(levels){
  for(const k of ['music','sfx','voice'])if(Number.isFinite(levels?.[k]))this.levels[k]=Math.max(0,Math.min(1,levels[k]));
  this.setDucked(Boolean(this.pending));if(this.sfx)this.sfx.volume=this.muted?0:this.levels.sfx;
  if(this.pending?.gain)this.pending.gain.gain.value=this.muted?0:this.levels.voice;
  if(this.muted||this.levels.voice<=0)this.cancelVoice()
 }
 setMuted(value){this.muted=Boolean(value);this.setLevels({});if(this.muted){try{this.sfx?.pause()}catch{}}}
 /** Capability, not a claim of audible output: the bundle may still need a
  * genuine click to unlock WebAudio. The repeat button should stay usable. */
 canSpeak(){
  const voice=this.selected();return !this.muted&&this.levels.voice>0&&Boolean(voice)&&
   (voice.bundled?this.manifestState==='ready':Boolean(this.Utterance&&this.synth?.speak))
 }
 cancelVoice(){
  const pending=this.pending;if(pending)pending.done('cancelled');
  try{this.synth?.cancel?.()}catch{}
  this.setDucked(false);
 }
 _clearPlayback(state){
  clearTimeout(state.timer);clearTimeout(state.startTimer);state.timer=null;state.startTimer=null;
  if(state.utterance){state.utterance.onstart=null;state.utterance.onend=null;state.utterance.onerror=null;state.utterance=null;try{this.synth?.cancel?.()}catch{}}
  if(state.source){const source=state.source;state.source=null;source.onended=null;try{source.stop()}catch{}try{source.disconnect()}catch{}}
  if(state.gain){try{state.gain.disconnect()}catch{}state.gain=null}
 }
 async _playBundled(state,word){
  if(this.pending!==state)return;
  this._clearPlayback(state);
  const started=Date.now();
  try{if(!this.bundle&&this.catalogPromise)await bounded(this.catalogPromise,this.loadDeadline)}catch{}
  if(this.pending!==state)return;
  const clip=this.bundle?.byId.get(word?.id);
  if(!clip||!equalText(clip.en,word?.en??word?.english)){state.done('unavailable');return}
  const context=await this._runningContext();
  if(this.pending!==state)return;
  if(!context){state.done('needs-gesture');return}
  let buffer;
  try{buffer=await bounded(this._buffer(clip.src,context),Math.max(200,this.loadDeadline-(Date.now()-started)))}catch{if(this.pending===state)state.done('unavailable');return}
  if(this.pending!==state)return;
  if(context.state!=='running'){state.done('needs-gesture');return}
  // Last MP3 clip may differ by a few decoded samples after browser
  // resampling; guard silence prevents cutting the actual word.
  const duration=Math.min(clip.duration,buffer.duration-clip.start);
  if(duration<=0||duration<clip.duration-.04){state.done('unavailable');return}
  try{
   const gain=context.createGain(),source=context.createBufferSource();
   state.source=source;state.gain=gain;gain.gain.value=this.levels.voice;
   source.buffer=buffer;source.connect(gain);gain.connect(context.destination);
   source.onended=()=>{if(this.pending===state)state.done(context.state==='running'?'bundled':'needs-gesture')};
   state.timer=setTimeout(()=>{if(this.pending===state)state.done(context.state==='running'?'timeout':'needs-gesture')},Math.max(600,Math.ceil(duration*1000)+450));
   source.start(0,clip.start,duration);
  }catch{if(this.pending===state)state.done('unavailable')}
 }
 _playNative(state,word,voice){
  const text=String(word?.en??word?.english??'').trim();
  if(!text){state.done('unavailable');return}
  const fallback=()=>{
   if(this.pending!==state)return;
   this._clearPlayback(state);
   if(this.bundle?.byId.has(word?.id))void this._playBundled(state,word);else state.done('unavailable');
  };
  try{
   const u=new this.Utterance(text);state.utterance=u;
   u.voice=voice;u.lang=voice.lang;u.rate=.82;u.pitch=1;u.volume=this.levels.voice;
   u.onstart=()=>clearTimeout(state.startTimer);
   u.onend=()=>{if(this.pending===state)state.done('local')};
   u.onerror=fallback;
   state.startTimer=setTimeout(fallback,this.nativeStartDeadline);
   state.timer=setTimeout(fallback,this.timeout);
   this.synth.speak(u);
  }catch{fallback()}
 }
 say(word){
  this.cancelVoice();
  const voice=this.selected();
  if(!voice||this.muted||this.levels.voice<=0)return Promise.resolve({status:'unavailable'});
  this.setDucked(true);try{this.sfx?.pause()}catch{}
  return new Promise(resolve=>{
   const state={done:null,source:null,gain:null,utterance:null,timer:null,startTimer:null};
   state.done=status=>{
    if(this.pending!==state)return;
    this.pending=null;this._clearPlayback(state);this.setDucked(false);
    resolve({status,voiceURI:status==='bundled'?BUNDLED_VOICE_URI:voice.voiceURI});
   };
   this.pending=state;
   if(voice.bundled)void this._playBundled(state,word);
   else this._playNative(state,word,voice);
  });
 }
 async playMusic(id,{preview=false}={}){
  const epoch=++this.musicEpoch;
  if(!this.music||!MUSIC.some(x=>x.id===id)){this.stopMusic();return false}
  if(this.musicId!==id){this.music.src='./assets/music/'+id+'.mp3';this.musicId=id;}
  this.music.currentTime=0;this.music.loop=!preview;
  this.setDucked(Boolean(this.pending));
  try{await this.music.play();if(epoch!==this.musicEpoch)return false;this.onMusic('音乐播放中');return true}catch{if(epoch===this.musicEpoch)this.onMusic('音乐暂不可用，可静音继续');return false}
 }
 stopMusic(){++this.musicEpoch;try{this.music?.pause();if(this.music)this.music.currentTime=0}catch{}this.onMusic('音乐已停止')}
 playHit(word){if(!this.sfx||this.pending||this.muted||this.levels.sfx<=0)return;try{
  this.sfx.pause();this.sfx.src='./assets/sfx/'+(word?.fruit?'juice-slice-'+word.id+'.wav':'chime-combo.wav');this.sfx.currentTime=0;
  Promise.resolve(this.sfx.play()).catch(()=>{});
 }catch{}}
 stop(){this.cancelVoice();this.stopMusic();try{this.sfx?.pause();if(this.sfx)this.sfx.currentTime=0}catch{}}
}
