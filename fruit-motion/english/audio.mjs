/** W10 device-local-only speech. No default voice, remote voice, text/audio service,
 * pronunciation recording files, or network fallback. Voice list can change. */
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
 constructor({synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,AudioCtor=globalThis.Audio,timeout=7000,onMusic=()=>{}}={}){
  this.synth=synth;this.Utterance=Utterance;this.timeout=timeout;this.pending=null;this.voiceURI='';this.musicId='';this.onMusic=onMusic;
  this.levels={music:.13,sfx:.16,voice:.85};this.muted=false;this.music=AudioCtor?new AudioCtor():null;this.sfx=AudioCtor?new AudioCtor():null;this.musicEpoch=0;
  if(this.music){this.music.loop=true;this.music.preload='none';this.music.volume=.13;}
  if(this.sfx){this.sfx.preload='none';this.sfx.volume=.16;}
 }
 voices(){return this.Utterance?localEnglishVoices(this.synth):[]}
 setVoice(uri){this.voiceURI=uri||''}
 selected(){return this.voices().find(v=>v.voiceURI===this.voiceURI)??null}
 setDucked(value){if(this.music)this.music.volume=this.muted?0:this.levels.music*(value?.19:1)}
 setLevels(levels){Object.assign(this.levels,levels);this.setDucked(Boolean(this.pending));if(this.sfx)this.sfx.volume=this.muted?0:this.levels.sfx;if(this.muted||this.levels.voice<=0)this.cancelVoice()}
 setMuted(value){this.muted=Boolean(value);this.setLevels({});if(this.muted){try{this.sfx?.pause()}catch{}}}
 canSpeak(){return !this.muted&&this.levels.voice>0&&Boolean(this.selected())}
 cancelVoice(){
  const pending=this.pending;if(pending)pending.done('cancelled');
  // Do not speak or select a browser default during cancellation.
  try{this.synth?.cancel?.()}catch{}
  this.setDucked(false);
 }
 say(word){
  this.cancelVoice();
  const voice=this.selected();
  if(!this.canSpeak()||!voice||!this.Utterance||!this.synth?.speak)return Promise.resolve({status:'unavailable'});
  const text=String(word?.en??'').trim();if(!text)return Promise.resolve({status:'unavailable'});
  this.setDucked(true);
  try{this.sfx?.pause()}catch{}
  return new Promise(resolve=>{
   let timer;const u=new this.Utterance(text),state={done:null};
   const done=status=>{
    if(this.pending!==state)return;
    this.pending=null;clearTimeout(timer);u.onend=null;u.onerror=null;
    this.setDucked(false);if(status==='timeout'){try{this.synth.cancel()}catch{}}
    resolve({status,voiceURI:voice.voiceURI});
   };
   state.done=done;this.pending=state;u.voice=voice;u.lang=voice.lang;u.rate=.82;u.pitch=1;u.volume=this.levels.voice;
   u.onend=()=>done('local');u.onerror=()=>done('unavailable');
   timer=setTimeout(()=>done('timeout'),this.timeout);
   try{this.synth.speak(u)}catch{done('unavailable')}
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
