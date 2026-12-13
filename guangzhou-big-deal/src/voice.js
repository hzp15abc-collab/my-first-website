import {clips} from './clips.js'
import {people} from './data.js'
const getLocal=()=>window.speechSynthesis?.getVoices?.().find(x=>/^(yue|zh[-_]HK|zh[-_]Yue)/i.test(x.lang)&&x.localService)
export class Voice {
 constructor(band,prefs,cap,pose){
   this.band=band;this.prefs=prefs;this.cap=cap;this.pose=pose
   this.recent=[];this.playId=0
   // A replaced or interrupted context must not leak speech into the next turn.
   // Keep captions readable until their original expiry.
   band.onAudioDrop=()=>this.silence()
   getLocal()
 }
 preload(){
   if(!this.prefs.voice||!this.band.ctx||!clips.length||this.retryAt>Date.now())return
   if(!this.loading)this.loading=fetch(clips[0].src).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>this.band.ctx.decodeAudioData(b)).then(b=>this.buffer=b).catch(()=>{this.retryAt=Date.now()+12000;this.loading=null})
   return this.loading
 }
 silence(){
   this.playId++
   if(this.speech){window.speechSynthesis?.cancel();this.speech=null}
   if(this.src){try{this.src.stop()}catch{}this.release?.()}
   if(this.ducked){this.ducked=false;this.band.duck(0)}
 }
 stop(){
   this.silence();clearTimeout(this.hide)
   this.cap.classList.remove('on')
 }
 async say(topic,id=-1,custom=''){
   const arr=clips.filter(c=>c.topic===topic&&(!c.raw||this.prefs.raw))
   const exact=arr.filter(c=>c.id===id)
   const list=exact.length?exact:arr.filter(c=>c.id===-1)
   let pool=list.filter(c=>!this.recent.includes(c.text));if(!pool.length)pool=list
   const v=pool[Math.floor(Math.random()*pool.length)]
   const text=v?.text||custom
   if(!text)return
   this.stop()
   const n=this.playId
   this.recent.push(text);if(this.recent.length>9)this.recent.shift()
   const who=v?v.id:id,sec=v?.duration||Math.max(1.5,text.length/5.2)
   if(this.prefs.captions){
     this.cap.innerHTML=`<b>${people[who]?.name||'街坊台'}</b><span>${text}</span>`
     this.cap.classList.add('on')
     this.hide=setTimeout(()=>this.cap.classList.remove('on'),Math.max(2300,sec*1000+550))
   }
   this.pose(who,sec)
   if(!this.prefs.voice||this.band.paused||this.band.blocked||this.band.closed)return
   const ctx=this.band.ctx
   if(v&&ctx){
     if(!this.buffer)await Promise.race([this.preload(),new Promise(r=>setTimeout(r,750))])
     if(n!==this.playId||!this.prefs.voice||ctx!==this.band.ctx||this.band.paused||this.band.blocked)return
     if(this.buffer){
       const s=this.src=ctx.createBufferSource()
       const vol=ctx.createGain();vol.gain.value=.86
       s.buffer=this.buffer;s.connect(vol);vol.connect(this.band.output||ctx.destination)
       this.ducked=true;this.band.duck(sec+.2)
       s.onended=this.release=()=>{
         s.onended=null;s.disconnect();vol.disconnect()
         if(this.src===s){this.src=null;this.release=null}
       }
       s.start(0,v.start,v.duration)
       return
     }
   }
   const local=getLocal()
   if(local){
     let u=new SpeechSynthesisUtterance(text);u.lang=local.lang;u.voice=local;u.rate=1.02
     this.speech=u;this.ducked=true;this.band.duck(sec)
     u.onend=u.onerror=()=>{if(this.speech===u)this.speech=null}
     window.speechSynthesis.speak(u)
   }
 }
}
