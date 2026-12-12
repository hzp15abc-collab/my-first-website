// 就到喇！ — original score & mechanical sounds. No downloaded sound or samples.
// The four-note greeting changes orchestration between the market, teahouse and river.
const stations = [
  {key:62,bpm:133,swing:.07,scale:[0,2,4,7,9],roots:[0,-1,1,3,0,2,-1,3],
   tune:['0.1.3..4..3.2..1','0..2..1.0...3.4.','5..4.3..1.3.4.5.','6...5.4.3.....1.',
         '0.1.3..4..5..3.4','5.6.75..4...2.3.','1..0..1.3..4..3.','2.3.1...0.......']},
  {key:65,bpm:127,swing:.19,scale:[0,2,4,7,9],roots:[0,1,3,0,-1,0,3,0],
   tune:['0..13.4.3...1...','2..34...1.3.4...','5...6.5.4..31...','3..21...0.......',
         '4..35...6...5.4.','3.4.3...1...0...','1..34...3.1.2..1','0.........3...1.']},
  {key:64,bpm:141,swing:0,scale:[0,3,5,7,10],roots:[0,-2,-3,-1,0,-2,-3,-1],
   tune:['0.1.3..4..3..1..','0...0.1.3.....4.','5..4..3...1.0.1.','3...4...1.......',
         '0.1.3..4..5..4..','3...6.5.4....3..','1..3..4.3..1..0.','1...0...0.......']}
];
const lounge = {key:62,bpm:98,swing:.16,scale:[0,2,4,7,9],roots:[0,-1,1,3,0,1,3,0],
  tune:['0..13.4.....3...','2...1..0....3...','1...3.4.5...4.3.','1...............',
        '0..13.4.....5...','6...5.4.3...1...','3..41.....2...1.','0...............']};
const clip=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const PI2=Math.PI*2, sin=Math.sin, exp=Math.exp;
const rate=n=>2**(n/12);
const note=(s,n)=>s.key+s.scale[(n%5+5)%5]+12*Math.floor(n/5);

// Bake short mono instruments once. The paired strings beat against one another,
// while the ceramic cup and wok have irregularly spaced partials.
function bake(c){
  let seed=937, last=0, low=0;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)/2147483648);
  const b={},sr=24000;
  function sample(name,duration,calc,attack=.001){
    const buf=c.createBuffer(1,Math.ceil(sr*duration),sr), out=buf.getChannelData(0);
    last=low=0;
    for(let i=0;i<out.length;i++){
      const v=rnd(), t=i/sr, hi=(v-last)*.65;
      last=v; low+=.13*(v-low);
      out[i]=calc(t,hi,low,v)*Math.min(1,t/attack,(duration-t)*100);
    }
    b[name]=buf;
  }
  sample('silk',1.25,(t,h)=>{
    const p=PI2*440*t;
    return ((.53*sin(p)+.29*sin(1.0031*p))*exp(-4.2*t)+
      (.31*sin(2.002*p)+.17*sin(3.006*p))*exp(-7.3*t)+
      (.13*sin(5.018*p)+.081*sin(6.048*p)+h*.26)*exp(-37*t));
  },.0028);
  sample('reed',1.45,(t,h,l)=>{
    const p=PI2*440*t+.26*sin(PI2*t*5.2)*Math.min(1,t*6)+1.6*exp(-39*t);
    return (.81*sin(p)+.16*sin(2*p)+.08*sin(3*p)+.09*l)*exp(-2.35*t);
  },.047);
  sample('bass',.59,t=>{
    const p=PI2*110*t-.21*exp(-50*t);
    return (.75*sin(p)+.32*sin(2*p)+.21*sin(3*p)*exp(-15*t)+.09*sin(4*p))*exp(-6.9*t);
  },.005);
  sample('pluck',.68,t=>{
    const p=440*PI2*t;
    return (.68*sin(p)+.24*sin(2*p)+.19*sin(p*.997)+.11*sin(3*p)*exp(-14*t))*exp(-6*t);
  },.006);
  sample('kick',.39,(t,h)=>sin(PI2*(51*t+2.62*(1-exp(-51*t))))*exp(-13*t)+h*.23*exp(-160*t));
  sample('clap',.24,(t,h,l,n)=>{
    const top=t<.031?exp(-116*(t%.011)):exp(-23*(t-.031));
    return (n-l)*.66*top+(sin(PI2*191*t)*.41)*exp(-39*t);
  });
  sample('hat',.18,(t,h)=>h*exp(-33*t)*(.72+.28*sin(PI2*6830*t)));
  sample('wood',.15,(t,h)=> (.73*sin(PI2*770*t)+.39*sin(PI2*1115*t)+.2*h)*exp(-46*t));
  sample('cup',.69,(t,h)=> (.58*sin(PI2*880*t)+.23*sin(PI2*2340*t)+.15*h*exp(-200*t))*exp(-9*t));
  sample('pan',.78,(t,h,l)=>(.5*sin(PI2*364*t)+.36*sin(PI2*523*t)+.25*sin(PI2*832*t)+h*.22+l*.71)*exp(-6*t));
  sample('thud',.42,(t,h,l,n)=>(.56*sin(PI2*(62*t+.68*(1-exp(-96*t))))+.28*n+.94*l)*exp(-14*t));
  sample('air',2.3,(t,h,l,n)=>.59*n+.45*l);
  sample('swoop',.44,(t,h,l)=>(.61*l+.18*h+.16*sin(PI2*(520*t-418*t*t)))*sin(Math.PI*t/.44),.045);
  sample('rubber',.26,(t,h,l)=> (.55*l+.21*h+.19*sin(PI2*(1460*t-840*t*t)+.35*sin(137*t)))*exp(-11*t),.019);
  sample('zip',.54,(t,h,l)=> (.94*l+.25*h+.2*sin(PI2*(116*t+541*t*t)))*exp(-5.2*t),.014);
  sample('bell',.75,(t,h)=> (.76*sin(PI2*440*t)+.24*sin(PI2*882*t)+.08*h*exp(-80*t))*exp(-6.4*t),.005);
  return b;
}

export function createSound(){
  let c, bank, master, music, cues, motor, echo, compressor, drive, oldTune;
  let phase='menu', stage=0, paused=false, closed=false, unlocked=false;
  let opts={music:true,fx:true,voice:true};
  let wet=0, lastDrive=-1, lap=1, clock=null, index=0, next=0, slice=0;
  let person=null, line=null, lastSaid=-99, voiceTimer, talkId=0, nextScan=0;
  const triggered=Object.create(null);
  const api=typeof window!=='undefined'?window:globalThis;
  // Prepare PCM only during the title screen. The actual audio device remains
  // unopened until the user gestures, which is essential on iOS.
  let warmJob;
  function prepare(){
    if(closed||c||bank||!api.AudioBuffer)return;
    try{
      bank=bake({createBuffer:(numberOfChannels,length,sampleRate)=>
        new api.AudioBuffer({numberOfChannels,length,sampleRate})});
    }catch{/* Older WebKit uses AudioContext.createBuffer in init. */}
  }
  if(api.AudioBuffer){
    warmJob=api.requestIdleCallback?api.requestIdleCallback(prepare):setTimeout(prepare,320);
  }
  const send=(param,val,time=.022)=>param.setTargetAtTime(val,c.currentTime,time);
  function gain(out,val){
    const g=c.createGain();g.gain.value=val;g.connect(out);return g;
  }
  function play(out,name,time,volume,pitch=1,pan=0){
    const s=c.createBufferSource();s.buffer=bank[name];s.playbackRate.value=pitch;
    let bus=out;
    if(pan && c.createStereoPanner){
      const p=c.createStereoPanner();p.pan.value=pan;p.connect(out);bus=p;
    }
    const g=gain(bus,volume);
    s.onended=()=>{s.disconnect();g.disconnect();if(bus!==out)bus.disconnect()};
    s.connect(g);s.start(time);
  }
  function engine(){
    // Constant phase, continuously changing load. Engine speed falls on each shift.
    const loops=[];
    function stream(src,type,hz,q){
      const f=c.createBiquadFilter();f.type=type;f.frequency.value=hz;f.Q.value=q;
      const g=gain(motor,0);src.connect(f);f.connect(g);src.start();loops.push(src);
      return {src,g:g.gain,filter:f.frequency};
    }
    function band(hz,q){
      const src=c.createBufferSource();src.buffer=bank.air;src.loop=true;
      return stream(src,'bandpass',hz,q);
    }
    const pistons=c.createOscillator(), turbo=c.createOscillator();
    pistons.setPeriodicWave(c.createPeriodicWave(new Float32Array(10),new Float32Array([0,.62,.42,.22,.12,.12,.075,.03,.018,.01])));
    turbo.type='triangle';
    const body=stream(pistons,'lowpass',630,.55), whine=stream(turbo,'lowpass',1020,.36);
    const road=band(490,.77), tire=band(1330,2.7), jet=band(330,.83);
    function set(speed,drifting,boosting,now){
      const x=clip(speed/41), k=boosting?1:0;
      const gear=speed<10?0:speed<19?1:speed<27?2:speed<35?3:4;
      const rpm=55+x*117-gear*15+Math.sin(now*17)*.54+8*k;
      const on=phase==='race', idle=phase==='count';
      send(pistons.frequency,rpm,.051);send(turbo.frequency,rpm*2.025+17*x,.045);
      send(body.filter,375+720*x);send(body.g,on?.077+.035*x:idle?.057:0,.04);
      send(whine.g,on?.013+x*.023:0);send(road.g,on?x*.112:0);
      send(road.filter,360+510*x);send(tire.filter,1110+470*x+Math.sin(now*22)*94);
      send(tire.g,on&&drifting?.16:0,.036);
      send(jet.filter,310+x*275);send(jet.g,on&&k?.32:0,.066);
    }
    return {set,stop:()=>loops.forEach(s=>s.stop())};
  }
  function mixer(){
    if(!c)return;
    send(master.gain,paused?0:.86);
    send(music.gain,opts.music?(line?.47:wet?.76:1):0,.06);
    send(cues.gain,opts.fx?1:0,.011);
    send(motor.gain,opts.fx?(line?.68:1):0,.037);
  }
  function init(){
    const CTX=api.AudioContext||api.webkitAudioContext;
    if(!CTX)return;
    c=new CTX();
    // Prime the output directly inside the gesture, before any sample creation.
    const prime=c.createBufferSource();prime.buffer=c.createBuffer(1,1,c.sampleRate);
    prime.connect(c.destination);prime.start();
    c.resume?.()?.catch?.(()=>{});
    if(!bank)bank=bake(c);
    compressor=c.createDynamicsCompressor();
    compressor.threshold.value=-9;compressor.ratio.value=4;compressor.knee.value=9;
    compressor.attack.value=.003;compressor.release.value=.19;compressor.connect(c.destination);
    master=gain(compressor,0); music=gain(master,0); cues=gain(master,0);motor=gain(master,0);
    const delay=c.createDelay(1);delay.delayTime.value=.19;
    const tone=c.createBiquadFilter();tone.type='lowpass';tone.frequency.value=3300;
    delay.connect(tone);tone.connect(gain(delay,.24));tone.connect(gain(music,.19));
    echo=delay;drive=engine();mixer();
    drive.set(0,false,false,c.currentTime);
    startScore();
  }
  function unlock(){
    if(closed||paused)return;
    unlocked=true;
    if(!person)voices();
    try{
      if(!c)init();
      else if(c.state!=='running')c.resume()?.catch?.(()=>{});
    }catch{/* Continue the race silently if the audio device is unavailable. */}
  }

  function scoreStep(i,t){
    if(!opts.music||!oldTune)return;
    const race=phase==='race', s=race?stations[stage]:lounge;
    const third=race&&lap>=3, bar=Math.floor(i/16), m=bar%8, p=i%16, root=s.roots[m];
    const o=oldTune, keyup=third?2:0;
    const beat=t+(p%2?s.swing*slice:0);
    const hit=(name,v,r=1,pan=0,d=0)=>play(o,name,beat+d,v,r,pan);
    const silk=(n,v,pan=0,d=0,sound='silk')=>hit(sound,v,rate(note(s,n)+keyup-69),pan,d);
    const bass=(n,v,d=0)=>hit('bass',v,rate(note(s,n)+keyup-24-45),0,d);
    const lead=s.tune[m][p];
    const phrase=(bar>>3)%2;
    if(lead!=='.'){
      const n=+lead;
      const voice=race&&stage===2?'pluck':'silk';
      if((p===0||p===8)&&n>=2&&(m===2||m===6))silk(n-1,.066,-.25,0);
      silk(n,race?.136:.133,.12,(p===0&&n>=2&&m===2)?.045:0,voice);
      if(race&&stage===1&&p%4===0) silk(n-5,.075,-.25,0,'reed');
      if(phrase&&p%4===0) silk(n-2,.061,-.25,.015,'pluck');
      if(third&&p%4===0) silk(n+5,.042,-.14,.009,voice);
    }
    if(!race){
      if(p===0||p===10)bass(root,p===0?.17:.112);
      if(p===4||p===12)hit('wood',.054,.92,.21);
      if(p%4===2)hit('hat',.028,1.18,-.2);
      if(p===0){silk(root-3,.069,-.18,.005,'pluck');silk(root,.058,-.08,.033,'pluck')}
      if((m===3||m===7)&&p===12)hit('cup',.066,.81,-.4);
      return;
    }
    // Each part of the city has its own bottom line, percussion and offbeats.
    if(p%4===0||((m===3||m===7)&&p===14)||(stage===0&&p===7))hit('kick',.27,stage===2?1.045:1);
    if(p===4||p===12){hit('clap',.137,1);hit('wood',.047,1.21,-.13,.013)}
    if(p%4===2)hit('hat',.078,p===14?.74:1.12,-.29);
    if((p%2===1&&third)||(p===15&&m%2))hit('hat',.046,1.31,.18);
    if(p===0||p===10||p===6||(stage===2&&p===14))bass(root,.223);
    if(p===3||p===12)bass(root+(p===3?5:3),.131);
    if(p===2||p===10){
      silk(root-2,.079,-.33,.006,'pluck');silk(root,.059,-.26,.022,'pluck');
    }
    if(lap>=2&&(p===5||p===13))silk(root+3,.053,-.22,.016);
    if(stage===0&&(p===3||p===9||p===15))hit('wood',.079,p===9?.99:1.3,.32);
    if(stage===1&&(p===6||p===14))hit('cup',.051,p===6?1:.75,.37);
    if(stage===2&&(p===7||p===15))hit('clap',.058,1.56,.31);
    if(m===7&&p>=12)hit('clap',.04+(p-12)*.014,.92+(p-12)*.13);
    if(m===0&&p===0)hit('pan',.06,1.24,-.21);
  }
  function schedule(){
    if(!c||paused||closed||!oldTune)return;
    const s=phase==='race'?stations[stage]:lounge;
    slice=15/(s.bpm+(phase==='race'&&lap===3?6:0));
    const now=c.currentTime;
    // If a frame stalls, skip old notes rather than playing a burst of catch-up notes.
    if(next<now-.02){
      const skip=Math.ceil((now-next)/slice);next+=skip*slice;index+=skip;
    }
    while(next<now+.21){scoreStep(index++,Math.max(next,now));next+=slice}
  }
  function stopScore(){
    if(clock!=null)clearInterval(clock);clock=null;
    if(oldTune){
      const old=oldTune;oldTune=null;send(old.gain,0,.029);
      setTimeout(()=>old.disconnect(),350);
    }
  }
  function startScore(){
    stopScore();
    if(!c||closed||!opts.music||!['menu','race','finish'].includes(phase))return;
    oldTune=gain(music,phase==='race' ? .91 : phase==='finish' ? .95 : 1.16);oldTune.connect(echo);
    index=0;next=c.currentTime+(phase==='finish'?1.6:.03);
    if(!paused){schedule();clock=setInterval(schedule,56)}
  }
  function mode(name,trackId=stage){
    const id=stations[trackId]?+trackId:0;
    if(closed||(name===phase&&stage===id))return;
    if(name==='menu'||name==='off'||name==='count')endVoice();
    phase=name;stage=id;lap=1;wet=0;lastDrive=-1;
    for(const key in triggered)delete triggered[key];
    if(c){
      mixer();drive?.set(0,false,false,c.currentTime);startScore();
    }
  }
  function tick(speed=0,drift=false,boost=false,round=1){
    if(!c||paused||closed||phase!=='race')return;
    lap=clip(round,1,3);
    const t=c.currentTime;
    if(t-lastDrive<.027)return;
    lastDrive=t;
    const duck=boost?1:0;if(wet!==duck){wet=duck;mixer()}
    drive.set(speed,drift,boost,t);
  }
  function event(name){
    if(!c||closed||paused||!opts.fx||!cues)return;
    const t=c.currentTime;
    const cooldown={wall:.48,hit:.24,pass:.62,drift:.37,click:.045}[name]??.085;
    if(t-triggered[name]<cooldown)return;
    triggered[name]=t;
    const fx=(k,v,r=1,d=0,pan=0)=>play(cues,k,t+d,v,r,pan);
    const ring=(notes,period=.065,v=.2,instr='bell')=>notes.forEach((n,i)=>fx(instr,v,rate(n-69),period*i,i%2?-.09:.09));
    switch(name){
      case 'beep':ring([69],0,.29);fx('wood',.16,1.3);break;
      case 'go':ring([76,81],.083,.3);fx('kick',.32);fx('zip',.33);break;
      case 'click':fx('wood',.156,1.27);fx('cup',.066,1.05,.025);break;
      case 'drift':fx('rubber',.265);break;
      case 'mini':fx('zip',.44,1.57);fx('kick',.19,1.22);break;
      case 'boost':fx('zip',.67,.87);fx('zip',.41,1.31,.068);fx('kick',.26,.94);ring([62,69,74],.04,.115,'pluck');break;
      case 'food':fx('cup',.185,.87);ring([74,78,81],.069,.176,'silk');break;
      case 'hit':fx('thud',.49);fx('pan',.21,.93,.022);break;
      case 'wall':fx('thud',.34,1.19);fx('swoop',.14,1.76);break;
      case 'pass':fx('swoop',.45,1.41,0,.39);fx('swoop',.33,1.32,.09,-.42);break;
      case 'lap':ring([69,74,76,81],.092,.187,'silk');fx('cup',.13,1.2,.27);break;
      case 'finish':fx('pan',.24,1.06);ring([62,66,69,74],.078,.186,'silk');break;
      case 'win':ring([62,66,69,71,74,78,81,86],.108,.217,'silk');fx('pan',.16,1.4,.71);fx('kick',.243,1,.73);break;
      case 'lose':ring([74,71,69,66,62],.159,.169,'pluck');fx('wood',.18,.83,.81);break;
    }
  }
  function voices(){
    if(Date.now()<nextScan)return;
    nextScan=Date.now()+1000;
    try{
      // Never default to a browser's Mandarin/English voice or a network service.
      const suitable=api.speechSynthesis?.getVoices()?.filter(v=>v.localService!==false&&
        /^(yue(-|$)|zh-(hant-)?(hk|yue)(-|$))/i.test(v.lang.replace(/_/g,'-'))&&
        !/(mandarin|普通话|普通話|國語|国语)/i.test(v.name))||[];
      person=suitable.find(v=>v.localService&&/^yue/i.test(v.lang))||suitable[0]||null;
    }catch{person=null}
  }
  function endVoice(cancel=true){
    if(!line)return;
    talkId++;line.onend=line.onerror=null;line=null;
    clearTimeout(voiceTimer);
    if(cancel)try{api.speechSynthesis.cancel()}catch{}
    mixer();
  }
  function say(text){
    if(!opts.voice||!unlocked||closed||paused||line||!text)return;
    if(!person)voices();
    if(!person||!api.SpeechSynthesisUtterance)return;
    const now=Date.now()/1000;
    if(now-lastSaid<1.85)return;
    try{
      const u=new api.SpeechSynthesisUtterance(text);
      u.voice=person;u.lang=person.lang;u.rate=1.09;u.pitch=1.05;u.volume=.82;
      const id=++talkId;
      u.onend=u.onerror=()=>{if(talkId===id)endVoice(false)};
      line=u;lastSaid=now;mixer();
      voiceTimer=setTimeout(()=>{if(talkId===id)endVoice()},4800);
      api.speechSynthesis.speak(u);
    }catch{endVoice()}
  }
  function set(p={}){
    if(closed)return;
    const wasMusic=opts.music;
    for(const k of ['music','fx','voice'])if(typeof p[k]==='boolean')opts[k]=p[k];
    if(!opts.voice)endVoice();
    if(c&&wasMusic!==opts.music){if(opts.music)startScore();else stopScore()}
    mixer();
  }
  function pause(){
    if(paused||closed)return;
    paused=true;endVoice();mixer();
    if(clock!=null){clearInterval(clock);clock=null}
    if(c)try{c.suspend()?.catch?.(()=>{})}catch{}
  }
  function resume(){
    if(closed)return;
    paused=false;unlock();mixer();
    if(oldTune&&clock==null){schedule();clock=setInterval(schedule,56)}
  }
  function dispose(){
    if(closed)return;
    if(warmJob!=null){
      if(api.cancelIdleCallback)api.cancelIdleCallback(warmJob);
      else clearTimeout(warmJob);
    }
    closed=true;stopScore();endVoice();drive?.stop();
    if(c)try{c.close()?.catch?.(()=>{})}catch{}
    c=bank=drive=null;
  }
  return {unlock,set,mode,tick,event,say,pause,resume,dispose};
}
