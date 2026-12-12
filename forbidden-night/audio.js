// A small self-contained score. The plucked silk string, bamboo flute, watch
// bells, drum skins and air are synthesized into short, reusable mono samples.
(() => {
  'use strict';
  const {sin,cos,exp,PI,pow,max,min,floor,abs}=Math,tau=2*PI;
  const tempo={menu:56,stage1:74,stage2:86,stage3:103,boss:119,clear:64};
  const bank={},recent=Object.create(null);
  let ctx,dry,band,master,off=false,halt=false,interval,nap;
  let label='menu',next=0,step=0,total=0,backing=0,random=0x853d21;
  const rnd=()=>((random=(Math.imul(random,1664525)+1013904223)>>>0)/4294967296);
  const noise=()=>rnd()*2-1;
  const pitch=(k,base)=>pow(2,(k-base)/12);

  function generate(name,seconds,fn){
    // Keep a fixed sample rate for predictable startup latency on phones.
    const rate=24000,n=floor(rate*seconds);
    const s=ctx.createBuffer(1,n,rate),a=s.getChannelData(0);
    let peak=.0001;
    for(let i=0;i<n;i++){
      a[i]=fn(i/rate,i)*min(1,i/30,(n-i-1)/144);
      peak=max(abs(a[i]),peak)
    }
    for(let i=0;i<n;i++)a[i]=a[i]/peak;
    bank[name]=s
  }

  function build(){
    const pluck=(name,length)=>{
      const ring=new Float32Array(length);
      let prev=0;
      for(let j=0;j<length;j++)ring[j]=noise()*.6+sin(j*tau/length)*.53;
      generate(name,2.35,(t,i)=>{
        const j=i%length,x=ring[j];
        ring[j]=.9955*(x*.51+prev*.49);prev=x;
        return x*exp(-1.89*t)+.044*noise()*exp(-95*t)
      })
    };
    pluck('silk',122);pluck('qin',163);
    generate('bell',3.3,t=>{
      // Slowly beating partials of a suspended bronze bell.
      const f=tau*146.83*t;
      return (sin(f)+.49*sin(1.006*f)+.54*sin(2.005*f))*exp(-1.38*t)
        +(.66*sin(f*2.693)+.44*sin(4.139*f)+.23*sin(6.834*f))*exp(-3.4*t)
        +.31*noise()*exp(-160*t)
    });
    let breeze=0;
    generate('flute',2.09,t=>{
      const v=tau*293.66*t+.112*sin(t*29)*min(1,t*2)-.67*(1-exp(-32*t));
      breeze=breeze*.74+.26*noise();
      return (sin(v)+.29*sin(2*v)+.19*sin(3*v)+.044*sin(5*v)+.095*breeze)
         *(1-exp(-12*t))*exp(-.67*t)*min(1,2.5*(2.09-t))*(.96-.04*sin(t*33))
    });
    generate('drum',1.2,t=>{
      const v=tau*(74*t+.67*(1-exp(-130*t))+.27*(1-exp(-29*t)));
      return (sin(v)+.41*sin(v*1.52)+.2*sin(v*2.73))*exp(-6.1*t)
         +(.46*noise()+.15*sin(v*5.13))*exp(-58*t)
    });
    generate('clack',.31,t=>{
      const v=tau*498*t;
      return (.62*sin(v)+.84*sin(v*1.98)+.41*sin(v*3.13))*exp(-26*t)+noise()*exp(-123*t)
    });
    generate('edge',.66,t=>(sin(4014*t)+.54*sin(6168*t)+.46*sin(7805*t)+.58*sin(14999*t))
      *exp(-9.56*t)+noise()*.26*exp(-100*t));
    let low=0;
    generate('air',1.53,t=>{
      low=.93*low+.072*noise();
      return low*.88+noise()*.036
    });
    let deep=0;
    generate('wind',5.42,t=>{
      deep=.985*deep+.015*noise();
      return (deep+.007*noise())*(.48+.21*sin(t*4.8)+.23*cos(t*2.23))*sin(PI*t/5.42)
    });
    let breath=0;
    generate('moan',1.37,t=>{
      const v=tau*(88*t+4.4*sin(3.16*t))+.43*sin(38*t);
      breath=.86*breath+.14*noise();
      return (sin(v)+.3*sin(v*2)+.41*sin(v*3)+.31*sin(v*4.17)+breath*1.64)
        *min(1,t*11)*exp(-2.86*t)*(.62+.16*sin(27*t)+.15*cos(13*t))
    });
    generate('cloth',.35,t=>(.53*sin(751*t)+noise()*.49)*exp(-27*t)
      +noise()*.15*exp(-50*abs(t-.044)));
  }

  function boot(){
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    ctx=new AC();
    dry=ctx.createGain();band=ctx.createGain();master=ctx.createGain();
    const limit=ctx.createDynamicsCompressor();
    limit.threshold.value=-14;limit.ratio.value=5;limit.knee.value=10;
    limit.attack.value=.002;limit.release.value=.13;
    dry.connect(limit);band.connect(limit);limit.connect(master);
    master.gain.value=0;master.connect(ctx.destination);
    // Two damped reflections evoke a large courtyard without convolution.
    for(const [seconds,amount,cutoff] of [[.173,.21,2400],[.317,.16,1480]]){
      const delay=ctx.createDelay(),blur=ctx.createBiquadFilter(),ret=ctx.createGain();
      delay.delayTime.value=seconds;ret.gain.value=amount;
      blur.type='lowpass';blur.frequency.value=cutoff;
      band.connect(delay);delay.connect(blur);blur.connect(ret);
      ret.connect(delay);ret.connect(limit)
    }
    const silent=ctx.createBufferSource();
    silent.buffer=ctx.createBuffer(1,16,ctx.sampleRate);
    silent.connect(master);silent.start();
    build()
  }

  function run(){
    if(!ctx||ctx.state==='closed')return;
    clearTimeout(nap);
    const quiet=off||halt;
    master.gain.setTargetAtTime(quiet?0:.82,ctx.currentTime,.015);
    if(quiet){
      clearInterval(interval);interval=null;
      nap=setTimeout(()=>{
        if((off||halt)&&ctx.state==='running')ctx.suspend().catch(()=>{})
      },155)
    }else{
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
      if(!interval){
        next=ctx.currentTime+.055;
        interval=setInterval(schedule,84);schedule()
      }
    }
  }
  function unlock(){
    if(off)return;
    try{
      if(!ctx)boot();
      if(!interval||ctx?.state!=='running')run()
    }catch(e){ /* Playback may be blocked on the phone. Keep the game responsive. */ }
  }

  // Every note reuses a buffer, with a fixed cap on overlapping voices. Slow
  // exponential releases and a few milliseconds of attack avoid hard edges.
  function note(bus,at,name,rate,level,len,attack=.003,endRate=rate,fall=.13){
    if(total>=30||bus===band&&backing>=14)return;
    const s=ctx.createBufferSource(),v=ctx.createGain();
    s.buffer=bank[name];s.playbackRate.setValueAtTime(rate,at);
    if(endRate!==rate)s.playbackRate.exponentialRampToValueAtTime(endRate,at+len);
    v.gain.setValueAtTime(.0001,at);
    v.gain.linearRampToValueAtTime(level,at+attack);
    v.gain.exponentialRampToValueAtTime(level*fall,at+len*.87);
    v.gain.linearRampToValueAtTime(0,at+len);
    s.connect(v);v.connect(bus);
    total++;if(bus===band)backing++;
    s.onended=()=>{total--;if(bus===band)backing--};
    s.start(at);s.stop(at+len+.005)
  }

  // 8 bars of D minor pentatonic, each divided in eighth notes. The flute
  // answers the strings on alternate phrases, and drums join as the mist closes.
  const song=[
    [50,0,57,0,62,0,0,60],[57,0,55,0,53,0,0,0],
    [48,0,55,0,60,62,0,0],[53,0,57,0,55,0,0,0],
    [45,0,53,0,57,0,62,0],[48,0,60,0,57,0,53,0],
    [43,0,50,0,55,0,0,57],[50,0,0,53,50,0,0,0]
  ];
  function schedule(){
    if(!ctx||ctx.state!=='running'||off||halt)return;
    const unit=30/tempo[label],tense=label==='boss'||label==='stage3';
    const calm=label==='menu'||label==='clear';
    if(next<ctx.currentTime)next=ctx.currentTime+.02;
    while(next<ctx.currentTime+.19){
      const at=next,bar=(step>>3)&7,i=step&7;
      const play=(...args)=>note(band,at,...args);
      if(!i){
        if(bar===0||bar===4)play('bell',bar===4?.748:1,.145,3.15);
        play('wind',.86+rnd()*.18,.114,unit*9,.35,1,.64);
        if(!calm)play('drum',bar%2?.89:1,.256,.99);
        if(bar%2)play('flute',pitch([62,65,62,57][bar>>1],62),.088,unit*5,.17)
      }
      const n=song[bar][i];
      if(n){
        const main=n<53||i===0,rate=pitch(n,main?50:55);
        if(main||label!=='boss')play(main?'qin':'silk',rate,.118,1.66,.004,rate*(i===4?.984:1),.32)
      }
      if(!calm){
        if(i===4||tense&&i===6||i===3&&label==='boss')
          play('drum',i===4?1.28:.97,.17,.85);
        if((i===7&&bar%2===1)||(i===2&&label!=='stage1'))
          play('clack',.65,.064,.29);
        if(tense&&(i&1))play('qin',bar%2?.748:1,.082,unit*.95)
      }
      step++;next+=unit
    }
  }

  const spacing={wake:1.64,claw:.34,step:.157,hit:.06,other:.132,blast:.156,kill:.085,warn:.5};
  function fx(name,variant=1){
    if(!ctx||off||halt||ctx.state==='closed'||ctx.state==='interrupted'||!bank.cloth)return;
    if(total>=25&&!['clear','hurt','death','warn','wave','start'].includes(name))return;
    const t=ctx.currentTime;
    if(t-recent[name]<(spacing[name]||.034))return;
    recent[name]=t;
    const v=(what,rate,amp,len,delay=0,attack=.003,end=rate,fall=.13)=>
      note(dry,t+delay,what,rate,amp,len,attack,end,fall);
    const line=(notes,d=.1,a=.16)=>notes.forEach((n,i)=>v('silk',pitch(n,55),a,1.05,d*i));
    switch(name){
      case 'ui':v('clack',1.32,.108,.22);break;
      case 'start':v('drum',.78,.46,1.5);v('bell',1,.26,2.8,.11);break;
      case 'step':v('cloth',.69+.23*rnd(),.112,.24);break;
      case 'jump':v('air',.55,.26,.21,0,.018,1.4);break;
      case 'land':v('cloth',.64,.28,.27);v('drum',1.22,.198,.26);break;
      case 'swap':v('edge',1.38,.143,.36);v('clack',.7,.142,.25,.073);break;
      case 'dash':v('air',1.48,.68,.33,0,.047,.24,.036);v('cloth',.83,.23,.28,.045);break;
      case 'hit':v('cloth',1.29,.49,.19);v('drum',1.83,.245,.17);break;
      case 'slash':{
        const n=[1,1.21,.91,.68][variant]||1;
        v('air',1.94*n,.72,.26,0,.05,.36*n,.022);
        v('edge',n,.174,.54,.061);
        if(variant===3)v('drum',1.5,.3,.44,.093);break
      }
      case 'shot':v('drum',1.16,.51,.61);v('air',2.28,.9,.47,0,.005,.17,.026);v('bell',1.51,.145,.54,.06);break;
      case 'blast':v('drum',.73,.31,.6);v('air',.84,.45,.42,0,.01,.22);break;
      case 'other':v('drum',.89,.121,.36);break;
      case 'parry':v('edge',1.45,.241,.44);v('edge',1.98,.16,.37,.03);break;
      case 'hurt':v('drum',.85,.45,.36);v('cloth',.49,.47,.33,.06);break;
      case 'wake':case 'enemy':v('moan',.83+.24*rnd(),.224,1.17,0,.064,.91,.52);break;
      case 'claw':v('moan',1.7,.22,.49,0,.026,.84);v('air',2,.49,.26,.066,.028,.37);break;
      case 'kill':v('bell',1.49,.163,.76);v('air',1.63,.214,.28,0,.03,.24);break;
      case 'pickup':line([69,74],.054,.115);break;
      case 'heal':line([57,62,69],.132,.123);break;
      case 'checkpoint':case 'rest':v('bell',2,.18,1.39);line([62,67,69],.12,.127);break;
      case 'warn':v('clack',.83,.239,.28);v('clack',.72,.245,.25,.186);v('drum',.69,.28,.75,.24);break;
      case 'boss':case 'wave':v('bell',.62,.22,2.28);v('drum',.89,.36,.88,.092);v('moan',.77,.174,1.27,.24);break;
      case 'clear':v('bell',1,.225,2.83);line([50,57,62,65,69,74],.14,.21);break;
      case 'death':case 'dead':v('drum',.63,.39,.9);v('bell',.57,.26,2.65,.2);line([57,53,50],.225);break
    }
  }
  window.Snd={
    unlock,fx,
    mute(value){off=!!value;if(!off&&!ctx)unlock();else run()},
    sleep(value){halt=!!value;run()},
    scene(name){
      if(name===label||!Object.prototype.hasOwnProperty.call(tempo,name))return;
      label=name;step=0;
      if(ctx)next=ctx.currentTime+.13
    }
  }
})();
