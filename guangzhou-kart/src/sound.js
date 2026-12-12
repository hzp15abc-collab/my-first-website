// 就到喇！ Original music and sound design. PCM generated on the device.
// Each chart is a pair of four-bar call/answer phrases. One symbol per
// sixteenth note, five steps per octave. A dot leaves space for the band.
const major=[0,2,4,7,9],minor=[0,3,5,7,10];
const stations = [
  // 市桥 · Buskers dart between the stalls. Horn and wooden clappers.
  {key:62,bpm:146,swing:.07,scale:major,lead:'horn',reply:'silk',roots:[0,-1,1,3,0,2,-1,3],
   tune:['0.1.3..4..3.2..1','0..2..1.0...3.4.','5..4.3..1.3.4.5.','6...5.4.3.....1.',
         '0.1.3..4..5..3.4','5.6.75..4...2.3.','1..0..1.3..4..3.','2.3.1...0.......']},
  // 西关 · Tin cups on a swinging teahouse rhythm.
  {key:65,bpm:132,swing:.25,scale:major,lead:'gaohu',reply:'reed',roots:[0,1,3,0,-1,0,3,0],
   tune:['0..13.4.3...1...','2..34...1.3.4...','5...6.5.4..31...','3..21...0.......',
         '4..35...6...5.4.','3.4.3...1...0...','1..34...3.1.2..1','0.........3...1.']},
  // 海珠 · Walking bass, sax pops and replies from across the river.
  {key:64,bpm:142,swing:.09,scale:minor,lead:'wah',reply:'horn',roots:[0,-2,-3,-1,0,-2,-3,-1],
   tune:['0.1.3..4..3..1..','0...0.1.3.....4.','5..4..3...1.0.1.','3...4...1.......',
         '0.1.3..4..5..4..','3...6.5.4....3..','1..3..4.3..1..0.','1...0...0.......']},
  // 北京路 · A theatre procession breaks into a chase.
  {key:60,bpm:152,swing:.035,scale:major,lead:'suona',reply:'gaohu',roots:[0,3,4,3,0,3,1,0],
   tune:['5...3.5.6.5.3..4','5.43..1.3...1.3.','4..5..6.5..43.1.','3.3...1.0.......',
         '0.13..4.3..5..4.','3..1..3.4..5..6.','7...6.5.3..4.3.1','0.3.1...0.......']},
  // 江南西 · Neon boogie on the way to 宝业路.
  {key:63,bpm:138,swing:.16,scale:minor,lead:'reed',reply:'wah',roots:[0,-2,-3,3,-1,-2,3,0],
   tune:['3..1.0..3.4.5...','..4.3..1..0...1.','3.4.5...6.5.4.3.','1..3..1.0.......',
         '5.4...3...1.0..1','3..4..5...4.3.1.','3..4..3.1..3..1.','0...3.1.0.......']}
];
const lounge = {key:62,bpm:108,swing:.22,scale:major,lead:'gaohu',reply:'horn',roots:[0,-1,1,3,0,1,3,0],
  tune:['0..13.4.....3...','2...1..0....3...','1...3.4.5...4.3.','1...............',
        '0..13.4.....5...','6...5.4.3...1...','3..41.....2...1.','0...............']};
// Separate bass riffs and breakbeats for the rap-rock arrangements. Each
// supports the same station hook, played over a half-time backbeat.
const riffs=[
  ['0..0..3.0.4...3.','0.0...1..03.1...'],
  ['0...0.3..4..3.1.','0..1..0.5...3.1.'],
  ['0.5..0..3.4..3..','0..0..1.0..3..1.'],
  ['0.0.3..0..3.4.3.','0...5.4.3..1.0..'],
  ['0..1..0..03..1..','0.0..5..4..3.1..']
];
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
  // Bowed vibrato opens after the attack. Horn bends up into pitch, with
  // a short off-key tail to answer the clappers like a comic double take.
  sample('gaohu',.81,(t,h,l)=>{
    const p=PI2*440*t+4.8*exp(-49*t)+.87*sin(PI2*6*t)*clip((t-.047)*11);
    return (.65*sin(p)+.28*sin(2*p)+.14*sin(3*p)+.11*sin(4*p)+.068*sin(6*p)+.113*l+.028*h)
      *(.96+.04*sin(PI2*6*t))*exp(-2.7*t);
  },.024);
  sample('horn',.49,(t,h,l)=>{
    const p=PI2*440*t+7*exp(-55*t)-275*Math.max(0,t-.14)**2;
    return (.69*sin(p)+(.42*sin(2*p)+.28*sin(3*p)+.091*sin(4*p))*exp(-9*t)+.094*l)
      *exp(-6.7*t);
  },.013);
  sample('suona',.64,(t,h,l)=>{
    const p=PI2*440*t+4*exp(-56*t)+.71*sin(PI2*6.3*t)*clip(t*6);
    return (.52*sin(p)+.27*sin(2*p)-.33*sin(3*p)+.24*sin(4*p)+.098*sin(5*p)+.12*l)
      *(.9+.1*sin(PI2*t*6))*exp(-4.7*t);
  },.015);
  sample('wah',.58,(t,h,l)=>{
    const p=PI2*440*t+2.1*exp(-42*t), bend=3.08*exp(-15*t);
    return (.75*sin(p+bend*sin(p))+.2*sin(2*p)+.21*sin(3*p)*exp(-21*t)+.12*l)*exp(-7*t);
  },.011);
  sample('bass',.59,t=>{
    const p=PI2*110*t-.21*exp(-50*t);
    return (.75*sin(p)+.32*sin(2*p)+.21*sin(3*p)*exp(-15*t)+.09*sin(4*p))*exp(-6.9*t);
  },.005);
  sample('pluck',.68,t=>{
    const p=440*PI2*t;
    return (.68*sin(p)+.24*sin(2*p)+.19*sin(p*.997)+.11*sin(3*p)*exp(-14*t))*exp(-6*t);
  },.006);
  sample('oom',.39,t=>{
    const p=PI2*110*t+3*exp(-38*t);
    return (.74*sin(p)+.35*sin(2*p)+.24*sin(3*p)+.15*sin(4*p)+.09*sin(5*p))*exp(-9.3*t);
  },.014);
  sample('pick',.61,(t,h,l)=>{
    const p=PI2*110*t-.42*exp(-51*t);
    return (.83*sin(p)+.3*sin(2*p)+.21*sin(3*p)+.13*sin(4*p)
     +(.12*sin(6*p)+.13*l+.08*h)*exp(-25*t))*exp(-4.2*t);
  },.003);
  // A synthetic guitar power chord, slightly detuned and soft clipped.
  sample('crunch',.8,(t,h,l)=>{
    const p=PI2*110*t-1.04*exp(-58*t), up=p*1.501;
    const strings=.53*sin(p)+.23*sin(1.013*p)+.44*sin(up)+.18*sin(2.003*p)+.12*sin(2*up);
    return (.77*Math.tanh((strings+l*.08)*3.9)+.11*l+.22*h*exp(-70*t))*exp(-5.1*t);
  },.003);
  sample('kick',.39,(t,h)=>sin(PI2*(51*t+2.62*(1-exp(-51*t))))*exp(-13*t)+h*.23*exp(-160*t));
  sample('clap',.24,(t,h,l,n)=>{
    const top=t<.031?exp(-116*(t%.011)):exp(-23*(t-.031));
    return (n-l)*.66*top+(sin(PI2*191*t)*.41)*exp(-39*t);
  });
  sample('hat',.18,(t,h)=>h*exp(-33*t)*(.72+.28*sin(PI2*6830*t)));
  sample('snare',.32,(t,h,l,n)=>(.59*sin(PI2*189*t-.81*exp(-68*t))+.22*sin(PI2*345*t))*exp(-24*t)
    +(.54*n-.18*l)*exp(-16*t)+.42*h*exp(-52*t));
  sample('drum',.49,(t,h,l)=>{
    const p=PI2*(129*t+.73*(1-exp(-66*t)));
    return (.68*sin(p)+.39*sin(1.54*p)+.13*sin(2.44*p)+.55*l*exp(-68*t))*exp(-12*t);
  });
  sample('gong',1.21,(t,h,l)=>{
    const p=PI2*(306*t+3.3*(1-exp(-21*t)));
    return (.49*sin(p+.75*sin(3.9*p)*exp(-11*t))+.33*sin(1.483*p)+.19*sin(2.39*p)
        +(.19*sin(3.62*p)+.44*l+h*.24)*exp(-8*t))*exp(-3.6*t);
  });
  sample('luo',.54,(t,h,l)=>{
    const p=PI2*(725*t-10.4*(1-exp(-15*t)));
    return (.63*sin(p)+.23*sin(1.63*p)+(.21*sin(2.28*p)+.29*h+.29*l)*exp(-14*t))*exp(-5.7*t);
  });
  sample('wood',.15,(t,h)=> (.73*sin(PI2*770*t)+.39*sin(PI2*1115*t)+.2*h)*exp(-46*t));
  sample('cup',.69,(t,h)=> (.58*sin(PI2*880*t)+.23*sin(PI2*2340*t)+.15*h*exp(-200*t))*exp(-9*t));
  sample('pan',.78,(t,h,l)=>(.5*sin(PI2*364*t)+.36*sin(PI2*523*t)+.25*sin(PI2*832*t)+h*.22+l*.71)*exp(-6*t));
  sample('thud',.42,(t,h,l,n)=>(.56*sin(PI2*(62*t+.68*(1-exp(-96*t))))+.28*n+.94*l)*exp(-14*t));
  sample('air',2.3,(t,h,l,n)=>.59*n+.45*l);
  sample('swoop',.44,(t,h,l)=>(.61*l+.18*h+.16*sin(PI2*(520*t-418*t*t)))*sin(Math.PI*t/.44),.045);
  sample('rubber',.26,(t,h,l)=> (.55*l+.21*h+.19*sin(PI2*(1460*t-840*t*t)+.35*sin(137*t)))*exp(-11*t),.019);
  sample('zip',.54,(t,h,l)=> (.94*l+.25*h+.2*sin(PI2*(116*t+541*t*t)))*exp(-5.2*t),.014);
  sample('slide',.58,(t,h,l)=>{
    const p=PI2*(351*t+1003*t*t-749*t*t*t)+.32*sin(PI2*8*t);
    return (.71*sin(p)+.19*sin(2*p)+.16*l)*Math.sin(Math.PI*t/.58);
  },.022);
  sample('spring',.63,(t,h,l)=>{
    const p=PI2*(155*t+13*(1-exp(-5*t)*Math.cos(PI2*5.6*t)));
    return (.7*sin(p)+.23*sin(2*p)+.15*l)*exp(-5*t);
  });
  sample('scratch',.27,(t,h,l,n)=>{
    const x=t/.27,p=PI2*(190*t+13.6*(1-Math.cos(PI2*x)));
    return (.26*sin(p)+.3*sin(2.98*p)+.47*l+.16*n+.14*h)*Math.sin(Math.PI*x);
  });
  sample('bell',.75,(t,h)=> (.76*sin(PI2*440*t)+.24*sin(PI2*882*t)+.08*h*exp(-80*t))*exp(-6.4*t),.005);
  return b;
}

export function createSound(){
  let c, bank, master, music, cues, motor, personal, echo, compressor, drive, oldTune;
  const players=new WeakMap();
  let phase='menu', stage=0, paused=false, closed=false, unlocked=false;
  const opts={music:true,fx:true,voice:true,language:0,soundtrack:0,onSpeaking:null};
  let wet=0, lastDrive=-1, lap=1, clock=null, index=0, next=0, slice=0;
  let speakers=[], line=null, voiceTimer, talkId=0, nextScan=0, listening=false;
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
  function play(out,name,time,volume,pitch=1,pan=0,gate=0){
    const s=c.createBufferSource();s.buffer=bank[name];s.playbackRate.value=pitch;
    let bus=out;
    if(pan && c.createStereoPanner){
      const p=c.createStereoPanner();p.pan.value=pan;p.connect(out);bus=p;
    }
    const g=gain(bus,volume);
    s.onended=()=>{s.disconnect();g.disconnect();if(bus!==out)bus.disconnect()};
    s.connect(g);s.start(time);
    if(gate && gate+.022 < s.buffer.duration/pitch){
      g.gain.setValueAtTime(volume,time+gate);
      g.gain.linearRampToValueAtTime(0,time+gate+.021);
      s.stop(time+gate+.022);
    }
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
    const duck=line?.32:wet?.8:1;
    send(music.gain,opts.music?duck:0,line?.027:.13);
    // Personal music is controlled by the player, separately from the score.
    send(personal.gain,.44*duck,line?.024:.14);
    send(cues.gain,opts.fx?(line?.65:1):0,.011);
    send(motor.gain,opts.fx?(line?.52:1):0,.037);
  }
  function media(element){
    if(!element||!c||!personal||closed||!c.createMediaElementSource)return null;
    if(players.has(element))return players.get(element);
    try{
      const src=c.createMediaElementSource(element);
      src.connect(personal);players.set(element,src);
      return src;
    }catch{return null}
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
    master=gain(compressor,0); music=gain(master,0); cues=gain(master,0);motor=gain(master,0);personal=gain(master,0);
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
    if(!listening){
      try{api.speechSynthesis?.addEventListener('voiceschanged',voices);listening=true}catch{}
    }
    voices();
    try{
      if(!c)init();
      else if(c.state!=='running')c.resume()?.catch?.(()=>{});
    }catch{/* Continue the race silently if the audio device is unavailable. */}
  }

  function scoreStep(i,t){
    if(!opts.music||!oldTune)return;
    const race=phase==='race', s=race?stations[stage]:lounge;
    const last=race&&lap>=3, bar=Math.floor(i/16), m=bar%8, p=i%16, root=s.roots[m];
    const section=(bar>>3)%4, swap=section===1||section===3, fill=m===3||m===7;
    const hip=opts.soundtrack===1, keyup=last?2:0;
    const beat=t+(p%2?(hip?.13:s.swing)*slice:0);
    const hit=(name,v,r=1,pan=0,d=0,len=0)=>play(oldTune,name,beat+d,v,r,pan,len);
    const melody=(name,n,v,pan=0,d=0,len=0)=>hit(name,v,rate(note(s,n)+keyup-69),pan,d,len);
    const low=(name,n,v,d=0,len=0,pan=0)=>hit(name,v,rate(note(s,n)+keyup-24-45),pan,d,len);
    const phrase=s.tune[m], lead=phrase[p];
    // Leave just enough room for the grace note and a clean gap between
    // repeated figures. The longer notes get a natural vibrato tail.
    const length=(onset,max=4)=>{
      for(let j=1;j<max;j++)if(onset[p+j]&&onset[p+j]!=='.')return (j-.32)*slice;
      return (max-.38)*slice;
    };
    if(hip){
      // Snare behind the beat, syncopated picked bass and short muted fifths.
      // Every fourth bar drops the guitar to let the turntable answer.
      const at=race?stage:0, riff=riffs[at][(bar>>1)%2], n=riff[p];
      if(!p||p===6||p===10||(m%2&&p===3)||(m===7&&p===14))hit('kick',.421,.88);
      if(p===4||p===12){
        hit('snare',.232,.98,0,.011);hit('clap',.084,1.09,-.08,.032);
      }else if((p===11&&m%2)||p===15&&fill)hit('snare',.064,1.23,.18);
      if(!(p%2))hit('hat',p%4?.081:.051,p===14?.65:1.14,-.28);
      if((p===7||p===13||last&&p%2)&&!(fill&&p>12))hit('hat',.044,1.31,.24);
      if(n!=='.'&&!(fill&&p>=12)){
        const degree=root+Number(n), life=length(riff,5);
        low('pick',degree,.268,0,life);
        if(p===0||section!==2&&(p<9||!fill)){
          low('crunch',degree,.12,.003,Math.min(life,(n==='0'?1.9:.82)*slice),-.32);
          if(p===0||p===8||last)low('crunch',degree,.082,.014,life,.31);
        }
      }
      if(lead!=='.'&&(swap||m%2===0||fill&&p<=6)){
        melody(swap?'gaohu':'wah',Number(lead),.132,.16,.005,length(phrase));
        if(last&&p%4===0)melody('silk',Number(lead)+5,.047,-.18,.019,.16);
      }
      if(fill&&p===12)hit('scratch',.186,1.05,-.27);
      if(fill&&p===14)hit('scratch',.144,1.62,.3);
      if((m===0||m===4)&&!p)hit('pan',.103,.89,.12);
      if(m===7&&p>=12)hit('snare',.06+.027*(p-12),.83+(p-12)*.105);
      if(at===3&&p===13&&!fill)hit('wood',.057,1.23,.37);
      return;
    }

    // A theatre pit band trades two-bar phrases. In the third eight the
    // bow drops out for percussion and a plucked-string variation.
    const answer=(m%4>=2)!==swap, opening=m===0||m===4;
    if(lead!=='.'){
      const n=Number(lead), grace=p===0&&n>=2&&(m===2||m===4||m===6);
      const solo=section===2?'silk':answer?s.reply:s.lead;
      const pan=answer?-.19:.16;
      if(grace)melody('silk',n-1,.091,pan,0,.048);
      melody(solo,n,solo==='reed'?.19:.164,pan,grace?.041:0,length(phrase));
      if(p%4===0&&section!==2){
        melody('silk',n,.083,-pan,.013);
        if(last)melody('pluck',n+5,.059,-.14,.009);
      }
      if(section===3&&p%4===0)melody('pluck',n-2,.073,-pan,.019);
    }
    if(!race){
      if(!p||p===10)low('oom',root,p===0?.19:.131);
      if(p===4||p===12)hit('wood',.074,.92,.21);
      if(p%4===2)hit('hat',.035,1.18,-.2);
      if(!p){melody('pluck',root-3,.065,-.18,.005);melody('pluck',root,.058,-.08,.033)}
      if(opening&&!p)hit('gong',.106,.95,.08);
      if(fill&&p===10)hit(m===3?'slide':'luo',.085,1.23,-.19);
      if(fill&&p===14)hit('cup',.077,.91,-.39);
      return;
    }
    // A short stop and comic reply before each eight-bar turnaround.
    const stop=fill&&p>=10&&section!==2;
    if(stop){
      if(p===10)hit(m===7?'gong':'wood',.158,m===7?.97:.86,-.12);
      if(p===11)hit(m===7?'slide':'spring',.114,1.27,.18);
      if(p>=13)hit('drum',.09+.035*(p-13),.83+.15*(p-13));
      if(p===15)hit('luo',.087,1.15,-.18);
      return;
    }
    const parade=stage===3, river=stage===2, night=stage===4;
    if(!p||p===8||((river||night)&&p===6)||(!stage&&p===7))hit('kick',.267,river?1.045:1);
    if(p===4||p===12){
      hit(parade?'drum':river?'snare':'clap',.142,parade?1.12:.99);
      hit('wood',.082,1.21,-.13,.012);
    }
    if(p%4===2)hit('hat',.067,p===14?.72:1.18,-.33);
    if((last&&p%2===1)||(p===15&&m%2))hit('hat',.041,1.31,.18);
    const bass=river||night?'bass':'oom';
    if(!p||p===8||river&&p===14)low(bass,root,.235);
    if(p===6||p===12||night&&p===3)low(bass,root+(p===6?3:5),.157);
    if(p===2||p===10||night&&p===13){
      melody('pluck',root-2,.081,-.33,.006,.126);
      melody('pluck',root,.069,-.26,.022,.12);
    }
    if(lap>=2&&(p===5||p===13))melody('silk',root+3,.061,-.22,.016);
    if(!stage&&(p===3||p===9||p===15))hit('wood',.113,p===9?.84:1.35,.32);
    if(stage===1&&(p===6||p===14))hit('cup',.09,p===6?1:.75,.37);
    if(river&&(p===7||p===15))hit('clap',.067,1.56,.31);
    if(parade&&(p===3||p===6||p===11||p===14))hit('drum',.136,p%2?.88:1.16,.13);
    if(night&&(p===7||p===10||p===15))hit('pan',.062,p===10?1.23:1.58,.28);
    if((opening||parade&&m%2===0)&&!p)hit('gong',parade?.23:.146,opening?.91:1.07,-.21);
    if((m===1||m===5)&&p===14)hit('luo',.092,m===1?1.13:.91,.23);
  }
  function schedule(){
    if(!c||paused||closed||!oldTune)return;
    const s=phase==='race'?stations[stage]:lounge;
    const bpm=opts.soundtrack===1?phase==='race'?[104,98,108,112,102][stage]:94:s.bpm;
    slice=15/(bpm+(phase==='race'&&lap===3?6:0));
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
    // The distorted guitar sustains far more energy than a struck string.
    // Balance here so switching styles doesn't jump in perceived level.
    const level=opts.soundtrack===1?(phase==='race'?.71:.615):(phase==='race'?1.055:1.72);
    oldTune=gain(music,level);oldTune.connect(echo);
    index=0;next=c.currentTime+(phase==='finish'?1.6:.03);
    if(!paused){schedule();clock=setInterval(schedule,56)}
  }
  function mode(name,trackId=stage){
    const id=stations[trackId]?+trackId:0;
    if(closed||(name===phase&&stage===id))return;
    if(name!=='race')endVoice();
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
      case 'launch':fx('drum',.26,.92);fx('zip',.53,1.08,.032);ring([62,74,81],.055,.15,'horn');break;
      case 'drift':fx('rubber',.265);break;
      case 'double':fx('zip',.48,1.46);fx('zip',.44,1.81,.117);ring([76,81],.104,.173,'silk');break;
      case 'draft':fx('swoop',.48,1.25,0,-.48);fx('zip',.37,1.42,.106,.39);fx('cup',.131,1.26,.19);break;
      case 'jump':fx('slide',.176,1.09);fx('swoop',.36,1.62);break;
      case 'airboost':fx('zip',.49,1.48);ring([76,81,86],.048,.164,'bell');break;
      case 'land':fx('drum',.285,.82);fx('thud',.19,.87);fx('zip',.4,1.36,.071);break;
      case 'mini':fx('zip',.44,1.57);fx('kick',.19,1.22);break;
      case 'boost':fx('zip',.67,.87);fx('zip',.41,1.31,.068);fx('kick',.26,.94);ring([62,69,74],.04,.115,'pluck');break;
      case 'food':fx('cup',.185,.87);ring([74,78,81],.069,.176,'silk');break;
      case 'hit':fx('thud',.49);fx('pan',.21,.93,.022);break;
      case 'wall':fx('thud',.34,1.19);fx('spring',.157,1.27,.025);break;
      case 'pass':fx('swoop',.45,1.41,0,.39);fx('swoop',.33,1.32,.09,-.42);break;
      case 'lap':ring([69,74,76,81],.092,.187,'silk');fx('cup',.13,1.2,.27);break;
      case 'finish':fx('pan',.24,1.06);ring([62,66,69,74],.078,.186,'silk');break;
      case 'win':ring([62,66,69,71,74,78,81,86],.108,.217,'silk');fx('pan',.16,1.4,.71);fx('kick',.243,1,.73);break;
      case 'lose':ring([74,71,69,66,62],.159,.181,'horn');fx('spring',.16,.86,.68);fx('luo',.16,.88,1.18);break;
    }
  }
  // Discover voices on unlock, when the device finishes loading a voice
  // list, and occasionally if a browser does not dispatch voiceschanged.
  function voices(){
    nextScan=Date.now()+4000;
    speakers=[];
    try{
      const candidates=(api.speechSynthesis?.getVoices()||[]).filter(v=>v.localService!==false);
      const ranked=[];
      for(const v of candidates){
        const code=(v.lang||'').replace(/_/g,'-').toLowerCase();
        const cantonese=/^(yue(-|$)|zh-(hant-)?(hk|yue|mo)(-|$))/.test(code)
          ||/cantonese|粤语|粵語|廣東話|广东话/i.test(v.name);
        const mandarin=/^(zh|cmn)(-|$)/.test(code)&&!cantonese;
        if(opts.language===1){
          if(!cantonese||/(mandarin|普通话|普通話|國語|国语)/i.test(v.name))continue;
        }else if(!mandarin)continue;
        const priority=opts.language===1?(/^yue/.test(code)?0:1):
          (/-(cn|hans|sg)(-|$)/.test(code)?0:1);
        ranked.push({v,priority});
      }
      ranked.sort((a,b)=>a.priority-b.priority);
      // Preserve one dialect across the cast when the phone has only one
      // preferred voice. Rate and pitch carry the four roles in that case.
      speakers=ranked.filter(a=>a.priority===ranked[0].priority).map(a=>a.v);
    }catch{speakers=[]}
  }
  function speaking(value){
    mixer();
    try{opts.onSpeaking?.(value)}catch{}
  }
  function endVoice(cancel=true){
    if(!line)return;
    talkId++;line.onend=line.onerror=null;line=null;
    clearTimeout(voiceTimer);
    if(cancel)try{api.speechSynthesis.cancel()}catch{}
    speaking(false);
    if(!closed&&!paused&&c?.state==='interrupted'){
      try{c.resume()?.catch?.(()=>{})}catch{}
    }
  }
  function say(text,driverId=0,interrupt=false){
    if(!opts.voice||!unlocked||closed||paused||!text||!api.SpeechSynthesisUtterance)return false;
    try{
      const synth=api.speechSynthesis;
      if(!synth)return false;
      if(line){if(interrupt)endVoice();else return false}
      if(Date.now()>=nextScan)voices();
      if(!speakers.length&&opts.language===1)return false;
      const who=driverId&3, person=speakers.length?speakers[who%speakers.length]:null;
      const u=new api.SpeechSynthesisUtterance(text);
      // Some iPhones return an empty inventory on the first user gesture.
      // Asking for zh-CN still lets the OS choose its default Mandarin voice.
      if(person)u.voice=person;
      u.lang=person?.lang||'zh-CN';
      u.rate=[1.18,1.03,1.12,1.05][who];
      u.pitch=[1.14,.99,.84,.93][who];u.volume=[.93,.91,.98,.91][who];
      const id=++talkId;
      u.onend=u.onerror=()=>{if(talkId===id)endVoice(false)};
      line=u;speaking(true);
      voiceTimer=setTimeout(()=>{if(talkId===id)endVoice()},clip(text.length*320+1300,3000,8200));
      synth.speak(u);
      return true;
    }catch{endVoice();return false}
  }
  function set(p={}){
    if(closed)return;
    const wasMusic=opts.music, score=opts.soundtrack;
    for(const k of ['music','fx','voice'])if(typeof p[k]==='boolean')opts[k]=p[k];
    if(p.soundtrack===0||p.soundtrack===1)opts.soundtrack=p.soundtrack;
    if((p.language===0||p.language===1)&&opts.language!==p.language){
      endVoice();opts.language=p.language;
      if(unlocked)voices();
    }
    if(!opts.voice)endVoice();
    if(typeof p.onSpeaking==='function'||p.onSpeaking===null)opts.onSpeaking=p.onSpeaking;
    if(c&&(wasMusic!==opts.music||score!==opts.soundtrack)){
      if(opts.music)startScore();else stopScore()
    }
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
    if(listening)try{api.speechSynthesis?.removeEventListener('voiceschanged',voices)}catch{}
    closed=true;stopScore();endVoice();drive?.stop();
    if(c)try{c.close()?.catch?.(()=>{})}catch{}
    c=bank=drive=null;
  }
  return {unlock,set,mode,tick,event,say,media,pause,resume,dispose};
}
