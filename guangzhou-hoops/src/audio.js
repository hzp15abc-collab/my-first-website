// 开波喇 · Music, court foley and live commentary. All instrumental voices and
// sounds are generated here. No network request or external audio recording.
import {roster} from './roster.js';

const T = 2*Math.PI, {sin, exp, min, max, floor, abs} = Math;
const st = n => 2**(n/12), clip = n => min(1,max(0,n));
const safely = p => p?.catch?.(()=>{});

// Construct a sample library once. The stereo room is synthesized separately
// from the attack so a basket made at the sideline still fills the arena.
function makeBank(ctx){
  const bank={}, rate=24000;
  let seed=1707;
  const white=()=>(seed=Math.imul(seed,1664525)+1013904223|0)/2147483648;
  function sample(name,duration,synth,attack=.001){
    const len=Math.ceil(rate*duration),buf=ctx.createBuffer(1,len,rate), pcm=buf.getChannelData(0);
    let brown=0, mid=0, prev=0;
    for(let i=0;i<len;i++){
      const t=i/rate,raw=white(), high=(raw-prev)*.71;
      mid+=(raw-mid)*.27;brown+=(mid-brown)*.098;prev=raw;
      pcm[i]=synth(t,high,mid-brown,brown,raw)*min(1,t/attack,(duration-t)*82);
    }
    bank[name]=buf;
  }

  // Rimhead vibration, air cavity and the small leading slap of the leather.
  sample('dribble',.38,(t,h,m,l,n)=>{
    const p=T*(83*t+.45*(1-exp(-81*t)));
    return (.76*sin(p)+.45*sin(1.47*p))*exp(-22*t)
      +(.51*sin(2.81*p)+.3*sin(4.46*p)+.9*m+.51*l)*exp(-39*t)
      +(h*.34+n*.37)*exp(-132*t);
  },.00055);
  sample('catch',.16,(t,h,m,l)=> (.45*sin(T*169*t)+.27*sin(T*326*t)+m+.46*h+l)*exp(-38*t));
  sample('paint',.34,(t,h,m,l)=> (.72*sin(T*109*t)+.39*sin(T*276*t)+.21*sin(T*516*t)+1.3*l)*exp(-19*t)
    +(m+h*.68)*exp(-90*t));
  sample('ring',.66,(t,h,m,l)=> (.57*sin(T*311*t)+.27*sin(T*495*t)+.22*sin(T*886*t))*exp(-8*t)
    +(.26*sin(T*1512*t)+.19*sin(T*2172*t)+.42*h+m)*exp(-29*t));
  sample('rimShake',.49,(t,h,m,l)=> (.35*sin(T*215*t)+.32*sin(T*505*t)+.75*m+.43*h+.53*l)
    *exp(-9*t)*(.57+.43*sin(94*t+.63*sin(142*t))));
  sample('net',.34,(t,h,m,l,n)=>{
    const w=clip(t*27)*exp(-8.8*t);
    return w*(.8*n+.68*h+1.65*m+.6*l)*(.78+.17*sin(132*t)+.22*sin(202*t));
  });
  sample('shoe',.25,(t,h,m,l)=>{
    const w=T*(1350*t+153*t*t+65*(t-.115)**2+3.5*sin(12*t)+.12*sin(117*t)+.033*sin(473*t));
    return (sin(w)*.62+sin(w*2.003)*.19+sin(w*3.02)*.085+.34*m+.55*l+.072*h)
      *sin(Math.PI*t/.25)**.76*(.65+.35*sin(47*t+.86*sin(67*t)));
  },.01);
  sample('flight',.24,(t,h,m,l)=> (1.7*l+.89*m+.11*h)*sin(Math.PI*t/.24)**1.4);
  sample('whistle',.38,(t,h,m,l)=>{
    const p=T*(2220*t-1.6*sin(10*t)+.085*sin(91*t));
    return (.51*sin(p)+.31*sin(1.018*p)+.12*sin(1.99*p)+.25*m+.11*h)
      *(.66+.29*sin(121*t))*clip((.35-t)*16);
  },.026);
  sample('buzzer',.75,t=>{
    const p=T*164*t;return Math.tanh((.5*sin(p)+.36*sin(p*1.45)+.16*sin(p*2.02))*1.73) *clip((.75-t)*6);
  },.012);
  // Many independent, band-limited voices and soft far-field crowd wash.
  // A different random draw for each ear avoids a mono listener-in-a-box sound.
  for(let side=0;side<2;side++){
    const sr=16000, duration=3.6, len=floor(sr*duration);
    const buf=ctx.createBuffer(1,len,sr), pcm=buf.getChannelData(0);
    let last=0,form=0,low=0;
    for(let i=0;i<len;i++){
      const n=white();last+=.38*(n-last);form+=.26*(last-form);low+=.17*(form-low);
      pcm[i]=2.9*(form-low)+.14*(n-form);
    }
    for(let v=0;v<64;v++){
      const start=floor(abs(white())*.7*sr), f=188+176*abs(white()), slope=white()*.03;
      const size=min(len-start,floor((1.8+white()*1.03)*sr));
      const k=.077+.051*white(),r=4+white();
      let a=white()*T,osc=0;
      for(let i=0;i<size;i++){
        const t=i/sr, frac=i/size;
        osc+=T*(f*(1+slope*t+.044*sin(6*t)) + 3*sin(T*r*t+a))/sr;
        pcm[i+start]+=k*(sin(osc)+.61*sin(osc*2)+.31*sin(osc*3))*sin(frac*Math.PI);
      }
    }
    for(let i=0;i<len;i++)pcm[i]*=min(1,i/(.226*sr), (len-i)/(sr*1.9));
    bank['cheer'+side]=buf;
  }
  sample('clap',.26,(t,h,m,l,n)=>{
    const a=t<.03?exp(-137*(t%.01)):exp(-23*(t-.03));
    return (n*.33+m*1.5+.29*h)*a;
  });

  // Rhythm section. Electric piano, bass and reeds are tuned to A4 except for
  // the electric bass sample at A2. All layers have finite tails on slow devices.
  sample('kick',.43,(t,h)=>sin(T*(53*t+2.2*(1-exp(-59*t))))*exp(-12*t)+.27*h*exp(-120*t));
  sample('snare',.31,(t,h,m,l,n)=>
    (.47*sin(T*183*t-.75*exp(-62*t))+.3*sin(T*370*t)+.5*h)*exp(-25*t)
    +(.43*n+.96*m)*exp(-15*t));
  sample('hat',.29,(t,h)=>h*(.78+.19*sin(T*6070*t)+.13*sin(T*3791*t))*exp(-21*t));
  sample('wood',.14,(t,h,m)=>(.59*sin(T*689*t)+.39*sin(T*1163*t)+.38*h+.31*m)*exp(-51*t));
  sample('tom',.4,(t,h,m)=> (.71*sin(T*(101*t+.54*(1-exp(-91*t))))+.33*sin(T*195*t)+.57*m)*exp(-13*t));
  sample('coin',.67,(t,h)=> (.55*sin(T*440*t)+.21*sin(T*885*t)+.12*sin(T*1756*t)+.17*h*exp(-86*t))*exp(-6.5*t));
  sample('luo',.96,(t,h,m)=>{
    const p=T*(409*t+5.2*exp(-15*t));
    return (.48*sin(p+.37*sin(p*3.51))+.26*sin(p*1.37)+.22*sin(p*2.84)+(.43*m+.27*h)*exp(-11*t))*exp(-4.5*t);
  });
  sample('bass',.71,(t,h,m,l)=>{
    const p=T*110*t-.35*exp(-32*t);
    return (.67*sin(p)+.36*sin(2*p)+.15*sin(3*p))*exp(-5.4*t)
      +(.21*sin(4*p)+.12*sin(5*p)+.21*m+.19*l)*exp(-29*t);
  },.003);
  sample('keys',1.34,t=>{
    const p=T*440*t;
    return (.59*sin(p+(.39+.85*exp(-16*t))*sin(2.001*p))+.32*sin(.997*p)+.09*sin(p*4.004))*exp(-3.1*t);
  },.005);
  sample('pipa',.95,(t,h,m)=>{
    const p=T*440*t;
    return (.52*sin(p)+.34*sin(p*1.005))*exp(-4.7*t)+(.3*sin(2.005*p)+.15*sin(p*3.011))*exp(-8*t)
      +(.16*sin(p*4.02)+.16*sin(5.03*p)+.33*h+.24*m)*exp(-32*t);
  },.002);
  sample('brass',.56,(t,h,m)=>{
    const p=T*440*t+6.6*exp(-55*t)-298*max(0,t-.18)**2;
    return (.71*sin(p)+(.43*sin(2*p)+.19*sin(3*p)+.081*sin(5*p))*exp(-4.8*t)+.13*m)*exp(-6.5*t);
  },.014);
  sample('dizi',.83,(t,h,m)=>{
    const p=T*440*t+1.94*exp(-48*t)+.38*sin(T*5.8*t)*clip((t-.04)*7);
    return (.77*sin(p)+.18*sin(2*p)+.082*sin(p*3)+.097*m+.031*h)*exp(-2.85*t);
  },.034);
  sample('bow',.85,(t,h,m)=>{
    const p=T*440*t+4.75*exp(-54*t)+.66*sin(T*5.35*t)*clip((t-.05)*7);
    return (.64*sin(p)+.31*sin(2*p)+.19*sin(3*p)+.064*sin(5*p)+.11*m+.047*h)
      *(.94+.06*sin(T*5.35*t))*exp(-2.78*t);
  },.026);
  return bank;
}

// Original pentatonic call & response. The base phrase and turnaround are
// interleaved with a rhythm break and a short solo every 32 bars.
const hooks=[
  '4.5.6..4..3.1.3.', '5...4.3.1....01.', '2..1.0..2.3.4..3', '1...3..2..1.....',
  '4..56.4...3.1.3.', '5..43...1...3.4.', '5..6..7.6..54.3.', '1..0..1.3.......',
  '7..6..4.7..6..4.', '5.6.5..3..1.3.5.', '6.5.3.2...3..1..', '3...1..4..3...1.',
  '4.5.6..7..6.4..3', '5...6.5.3.1..3..', '2.3.5..3..2.1..0', '1..3..1.0.......'
];
const bassline=['0..5..3.0..5..3.','0....03..0..5..3','0..5..3...0..53.','0....3.50..3....'];
const courtMusic=[
  [62,108,'bow','brass',.18],
  [65,99,'keys','dizi',.15],
  [60,115,'pipa','bow',.13],
  [63,112,'brass','keys',.095]
];
const major=[0,2,4,7,9], chords=[
  [-3,0,4,7],[-7,-3,0,4],[0,4,7,11],[-5,2,7,9],
  [-3,0,4,7],[-7,-3,0,4],[0,4,7,9],[-5,-1,2,5]
];

function phrase(engine,index,time){
  const {step,arrangement,bus}=engine;
  const [key,,call,reply,swing]=arrangement;
  const menu=engine.scene!=='game', peak=engine.tension;
  const bar=floor(index/16)%32, tick=index%16,m=bar%8;
  const tune=hooks[(bar<16?bar:bar+4)%16], chord=chords[m];
  const solo=bar>=16&&bar<24, final=bar>=24, fill=m===3||m===7;
  const hit=(name,v,s=1,pan=0,d=0,len=0)=>
    engine.play(bus,name,time+step*swing*(tick%2)+d,v,s,pan,len);
  const note=(name,n,v,pan=0,d=0,len=0)=>hit(name,v,st(n-69),pan,d,len);
  const degree=i=>key+major[i%5]+12*floor(i/5);
  const gate=(str,cap=4)=>{
    for(let i=1;i<cap;i++)if(str[tick+i]&&str[tick+i]!=='.')return step*(i-.27);
    return step*(cap-.29);
  };

  // Alternate the rhythm break with a comedy-opera stop and two tom pickups.
  if(fill&&tick>=12&&!peak){
    if(tick===12){hit(m===7?'luo':'wood',.143,1.16,-.18);hit('kick',.24)}
    if(tick===13&&m===3)note('brass',key-5,.155,.21);
    if(tick>=14)hit('tom',tick===14 ? .15 : .21,tick===14?1.36:.97,tick===14 ? .31 : -.27);
    return;
  }
  const ghost=m%2&&tick===3;
  if(!tick||tick===6||tick===10||ghost||peak&&tick===14)hit('kick',ghost ? .221 : .4);
  if(tick===4||tick===12){
    hit('snare',.23,1,0,.008);
    hit('clap',menu ? .121 : .085,1.04,.14,.022);
  }else if((m%2&&tick===11)||tick===15&&fill)hit('snare',.077,1.19,.12);
  if(!(tick%2))hit('hat',tick%4 ? .078 : .052,tick===14 ? .76 : 1.1,-.24,0,tick===14?0:.084);
  if((peak||final||tick===7||tick===13)&&tick%2)hit('hat',.038,1.28,.29);
  if((menu||engine.court===2||solo)&&(tick===3||tick===9||tick===15))
    hit('wood',.087,tick===9 ? .88 : 1.32,.25);
  if(!(bar%8)&&!tick)hit('luo',.095,.91,.14);

  const bass=bassline[m%4], b=bass[tick];
  if(b!=='.'){
    const root=chord[0];
    const n=(b==='0'?root:b==='5'?root+12:root+7)+key-24;
    hit('bass',.264,st(n-45),0,.003,gate(bass));
  }
  if((!solo||m%2)&&(tick===2||tick===10||(tick===7&&m%2===0))){
    for(let j=1;j<4;j++)note('keys',key+chord[j],j===2 ? .076 : .059,-.22,.008*j,tick===2 ? .19 : .096);
    if(!menu&&m%2===1)note('pipa',key+chord[1]+12,.056,.39,.025,.078);
  }
  const n=tune[tick];
  if(n!=='.'&&(!solo||m%2===0)&&(!peak||tick%4===0)){
    const melody=degree(+n);
    const answer=(m%2===1)!==(bar>=8&&bar<16);
    const voice=solo?'pipa':answer?reply:call;
    const pan=answer ? .16 : -.14;
    const grace=+n>=2&&tick===0&&(m===0||m===5)&&!peak;
    if(grace)note('pipa',degree(+n-1),.086,pan,0,.038);
    note(voice,melody,voice==='keys' ? .16 : .126,pan,grace ? .04 : .004,gate(tune));
    if(final&&tick%4===0)note('pipa',melody+12,.064,-pan,.019);
    if(solo&&tick%4===0)note('dizi',melody,.068,-pan,step*1.5,step*1.19);
  }
}

// Short lines survive a change of possession. The five friends each have
// their own Cantonese remarks. Mandarin play by play follows the game state.
const mic={
  '1v1':['一对一，谁能先拿十一分？','单挑开场，看谁先得手！','这球场今天只留一个赢家。'],
  '3v3':['三对三，十二秒一次进攻！','看谁先把挡拆打出来。','半场对决，换球权记得出线。'],
  '5v5':['两队首发登场，全场开打！','节奏要快，退防要更快。','五对五，第一节开始！'],
  clutch:['落后两分，只剩二十四秒。','二十四秒，能逆转吗？'],
  three:['五个点位，别漏掉花球！','一分钟，向三分王发起挑战。'],
  training:['先找节奏，松手，再看弧线。','热热手，换个位置试试看。'],
  score:['@，这手感真不错！','@，得分！','漂亮！这球算在@头上。','@把握住了机会。','稳稳拿下，@！','这球有了！'],
  threePt:['@，远投命中！','射程够远，@！','外线开火，正中靶心！','敢投就敢进！','这记远投真漂亮！','球进了！好漂亮的弧线。'],
  pass:['@把球送了出去。','传得快，接球要跟上。','@选择了分球。','球转移起来了。'],
  block:['@，好一记大帽！','这球被@拦了下来！','漂亮的封盖！','这下谁也别想轻松得分。'],
  steal:['@，抢断得手！','手真快，球权到手！','断了！@的判断很准。','这次防守抓住了机会！'],
  screen:['掩护来了，看看防守怎么换。','挡拆配合，注意顺下。','看这一挡，能不能出机会？'],
  dunk:['@，单刀直入，暴扣！','漂亮！篮圈都在晃！','直接扣进！现场沸腾了！','这一球扣得真痛快！'],
  rebound:['@保护住了篮板。','篮板落在@手里。','@，这个位置卡得好。','篮下争夺，@拿到球！'],
  cross:['@，一个变向！','突然提速，防守得跟上。','看这一步！'],
  fake:['一个假动作，骗得过吗？','@一点，防守没敢放松。'],
  miss:['这球没进。','差了一点儿。','没中，继续！','这一投偏了。','可惜，手感还差一点儿。'],
  tie:['进了！双方打平！','这一球追平比分！','好球，又回到同一起跑线。'],
  lead:['@，反超了！','这一球让比分逆转！','领先的一方换人了！'],
  multi:['@，又中！','连着得分，谁来防一下？','@，手感来了！'],
  threeGold:['花球进了，两分！','这颗花球让得分翻倍！','两分到手！'],
  win:['比赛结束，广州够脚队拿下胜利！','漂亮！今天的赢家是广州队。','这场胜利，值得再看一遍！'],
  lose:['比赛结束，下场再战！','这一局没能拿下，继续加油。','留点悬念，下场见！']
};
const banter={
  score:[
    ['啱啱好，七号仔！','我都识射㗎！','行开少少，等我嚟。'],
    ['哗，快过架地铁！','差啲就俾你追到。','有波就有办法！'],
    ['呢球，冻柠茶走冰！','多谢晒，再嚟一球！','有手感喇，继续畀我。'],
    ['好彩我冇瞌眼瞓。','估唔到我都得啩！','呢分有我份！'],
    ['篮底系我地头！','够钟收工未啊？','唔使客气，稳阵。']
  ],
  pass:[['睇住个波，接实！','你走先，个波就到。'],['畀你！','接住，唔好跌啊！'],['呢罐请你！','轮到你喇。'],['我睇到你喇。','有空位，起手！'],['攞去！','快啲起手！']],
  screen:['借个位，唔该！','帮我挡一挡啊！','帮拖啊，兄弟！','企定，我嚟挡！','行呢边，我帮你顶！'],
  rebound:['接实喇！','呢球到我！','到手！','板我执，波你射！','咪同我争！'],
  miss:['啱啱试手啫。','差嗰少少！','手冻，杯茶仲冻。','唉，咁都唔入！','个篮好似细咗喎。'],
  block:['过唔到喇！','睇清楚先射喇！','唔好意思啊！','醒咗喇！','收埋你个波！'],
  steal:['多谢你个波！','快你一步。','唔客气，收咗！','你冇睇住我呀？','我攞先喇！'],
  cross:['跟住我！','唔该借借！','左右左！','睇清楚啊！','畀条路行下！']
};
const now=()=>globalThis.performance?.now?.()??Date.now();
const spacing={go:1,win:1,lose:1,score:2.22,block:4.9,steal:5,rebound:6.5,screen:8,pass:6,cross:8,miss:5.8,fake:8};
const priority={win:4,lose:4,score:3,go:2,block:2,steal:2};
const interval={click:.045,bounce:.115,squeak:.13,pass:.15,rim:.081,switch:.1,net:.1,score:.17,miss:.17,whistle:.24,shoot:.13};

export class AudioEngine{
  constructor(){
    this.opts={music:true,fx:true,voice:true,captions:true};
    this.onLine=null;
    this.scene='menu';this.court=0;this.tension=false;this.alert=0;
    this.hot={};this.fired={};this.spoken={};this.picks={};
    this.voices=[[],[]];this.nextScan=0;this.until=0;this.quoted=0;
    this.active=false;this.closed=false;this.pending=null;
    this.scan=()=>{
      this.nextScan=now()+4500;
      try{
        const list=(globalThis.speechSynthesis?.getVoices()||[]).filter(v=>v.localService!==false);
        this.voices=[[],[]];
        for(const v of list){
          const lang=(v.lang||'').toLowerCase().replace(/_/g,'-');
          if(/^(yue|zh-(?:hant-)?(?:yue|hk|mo))\b/.test(lang)||/cantonese|粤语|粵語|广东话|廣東話/i.test(v.name)){
            if(!/普通话|普通話|国语|國語|mandarin/i.test(v.name))this.voices[1].push(v);
          }else if(/^(zh|cmn)\b/.test(lang))this.voices[0].push(v);
        }
        const cn=this.voices[0].filter(v=>/(?:cn|hans|sg)\b/i.test(v.lang));
        if(cn.length)this.voices[0]=cn;
      }catch{}
    };
    // Prepare PCM in idle time without opening an audio device before a tap.
    if(globalThis.AudioBuffer){
      const warm=()=>{
        if(this.closed||this.bank||this.ctx)return;
        try{this.bank=makeBank({createBuffer:(numberOfChannels,length,sampleRate)=>
          new AudioBuffer({numberOfChannels,length,sampleRate})})}catch{}
      };
      this.warmJob=globalThis.requestIdleCallback?requestIdleCallback(warm):setTimeout(warm,430);
    }
  }
  get paused(){return this.scene==='pause'||this.scene==='silent'}
  unlock(){
    if(this.closed)return;
    if(!this.active){
      this.active=true;
      try{globalThis.speechSynthesis?.addEventListener?.('voiceschanged',this.scan)}catch{}
      this.scan();
    }
    if(this.ctx){
      if(!this.paused&&this.ctx.state!=='running')this.resume();
      return;
    }
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!AC)return;
    try{
      const c=this.ctx=new AC();
      const one=c.createBufferSource();
      one.buffer=c.createBuffer(1,1,c.sampleRate);one.connect(c.destination);one.start();
      this.resume();
      if(!this.bank)this.bank=makeBank(c);
      const limiter=c.createDynamicsCompressor();
      limiter.threshold.value=-9;limiter.knee.value=7;limiter.ratio.value=5.2;
      limiter.attack.value=.003;limiter.release.value=.14;
      // Compressor make-up differs between engines. Trim before a soft ceiling
      // for coincident buzzer / dunk / crowd transients, linear below -5 dB.
      const guard=c.createWaveShaper(), curve=new Float32Array(2049);
      for(let j=0;j<curve.length;j++){
        const x=(j-1024)/1024, y=abs(x);
        curve[j]=y<=.56?x:Math.sign(x)*(.56+.36*Math.tanh((y-.56)/.36));
      }
      guard.curve=curve;guard.connect(c.destination);
      limiter.connect(this.gain(guard,.78));this.master=this.gain(limiter,0);
      this.music=this.gain(this.master,0);this.fx=this.gain(this.master,0);
      this.courtSound=this.gain(this.fx,1);
      // Two unequal, damped reflection paths give a short hall tail on impact.
      this.room=this.gain(this.fx,.11);
      for(const [d,pan] of [[.042,-.7],[.071,.7]]){
        const delay=c.createDelay(.15),filter=c.createBiquadFilter();
        delay.delayTime.value=d;filter.type='lowpass';filter.frequency.value=2900;
        this.courtSound.connect(delay);delay.connect(filter);filter.connect(this.gain(delay,.34));
        if(c.createStereoPanner){
          const side=c.createStereoPanner();side.pan.value=pan;filter.connect(side);side.connect(this.room);
        }else filter.connect(this.room);
      }
      this.mix();this.startBand();
      if(this.paused)this.suspend();
    }catch{
      try{safely(this.ctx?.close?.())}catch{}
      this.ctx=null;
    }
  }
  resume(){try{safely(this.ctx?.resume?.())}catch{}}
  suspend(){try{safely(this.ctx?.suspend?.())}catch{}}
  gain(to,value){
    const g=this.ctx.createGain();g.gain.value=value;g.connect(to);
    return g;
  }
  fade(g,value,duration=.021){
    if(!this.ctx||!g)return;
    g.gain.cancelScheduledValues(this.ctx.currentTime);
    g.gain.setTargetAtTime(value,this.ctx.currentTime,duration);
  }
  mix(){
    if(!this.ctx)return;
    this.fade(this.master,this.paused?0:.86);
    this.fade(this.music,this.opts.music?(this.line ? .31 : 1):0,(this.line||!this.opts.music) ? .026 : .135);
    this.fade(this.fx,this.opts.fx?(this.line ? .69 : 1):0,.016);
    this.fade(this.room,[.083,.095,.121,.235][this.court]);
  }
  play(out,label,time,volume,speed=1,pan=0,gate=0){
    const c=this.ctx;
    if(!c||!this.bank[label])return;
    const src=c.createBufferSource();src.buffer=this.bank[label];
    src.playbackRate.value=speed;
    let bus=out;
    if(pan&&c.createStereoPanner){
      bus=c.createStereoPanner();bus.pan.value=pan;bus.connect(out);
    }
    const g=this.gain(bus,volume);
    src.onended=()=>{src.disconnect();g.disconnect();if(bus!==out)bus.disconnect()};
    src.connect(g);src.start(time);
    if(gate&&gate+.019<src.buffer.duration/speed){
      g.gain.setValueAtTime(volume,time+gate);
      g.gain.linearRampToValueAtTime(0,time+gate+.018);
      src.stop(time+gate+.019);
    }
  }
  stepBand(){
    if(!this.ctx||this.paused||!this.bus)return;
    const clock=this.ctx.currentTime, step=this.step;
    // Never replay missed beats as a burst after the phone drops a frame.
    if(this.nextBeat<clock-.021){
      const count=Math.ceil((clock-this.nextBeat)/step);
      this.nextBeat+=count*step;this.index+=count;
    }
    while(this.nextBeat<clock+.24){
      phrase(this,this.index++,max(this.nextBeat,clock));this.nextBeat+=step;
    }
  }
  stopBand(){
    clearInterval(this.clock);this.clock=null;
    if(this.bus){
      const old=this.bus;this.bus=null;this.fade(old,0,.028);
      setTimeout(()=>old.disconnect(),260);
    }
  }
  startBand(keep=false){
    this.stopBand();
    if(this.closed||!this.ctx||!this.opts.music||this.paused)return;
    this.arrangement=this.scene==='game'?courtMusic[this.court]:this.scene==='result'?
      [65,114,'brass','bow',.125]:[62,102,'pipa','brass',.2];
    this.step=15/this.arrangement[1];
    this.bus=this.gain(this.music,this.scene==='game' ? .73 : 1.02);
    this.nextBeat=this.ctx.currentTime+(this.scene==='result'?1.19:.033);
    this.index=keep?this.index||0:0;
    this.stepBand();this.clock=setInterval(()=>this.stepBand(),61);
  }
  set(values={}){
    if(this.closed)return;
    const prev=this.opts.music;
    for(const key of Object.keys(this.opts))if(typeof values[key]==='boolean')this.opts[key]=values[key];
    if(!this.opts.voice)this.finishSpeech();
    if(!this.opts.captions&&!this.opts.voice)this.clearSpeech();
    this.mix();
    if(prev!==this.opts.music)this.startBand(true);
  }
  mode(name,court=this.court){
    if(this.closed)return;
    const id=courtMusic[court]?+court:0;
    if(this.scene===name&&this.court===id)return;
    const keep=this.scene==='pause'&&name===this.prev&&this.court===id;
    if(!this.paused)this.prev=this.scene;
    this.scene=name;this.court=id;
    this.clearSpeech();this.hot={};this.fired={};this.alert=0;this.tension=false;
    if(!keep)this.streak=null;
    if(!this.ctx)return;
    this.mix();
    if(this.paused){clearInterval(this.clock);this.clock=null;this.suspend();return}
    this.resume();
    if(keep&&this.bus&&this.opts.music){
      this.stepBand();this.clock=setInterval(()=>this.stepBand(),61);
    }else this.startBand();
  }
  dispose(){
    if(this.closed)return;
    this.closed=true;
    if(globalThis.cancelIdleCallback)cancelIdleCallback(this.warmJob);else clearTimeout(this.warmJob);
    try{globalThis.speechSynthesis?.removeEventListener?.('voiceschanged',this.scan)}catch{}
    this.stopBand();this.clearSpeech();
    try{safely(this.ctx?.close?.())}catch{}
    this.ctx=this.bank=null;
  }
  // Tick is optional. One click per real second of the final countdown.
  tick(game){
    if(!game||this.scene!=='game'||this.closed)return;
    const left=game.full||game.three?game.clock:Infinity;
    this.tension=left<18&&left>0&&!game.done;
    const count=!game.dead&&!game.done?Math.ceil(min(left,game.owner>=0&&game.maxShot?game.shotClock:Infinity)):0;
    if(count>0&&count<=3&&count!==this.alert)this.event({type:'clock',pts:count},game);
    this.alert=count;
  }
  event(event,game){
    if(!event||this.paused||this.closed)return;
    const e=typeof event==='string'?{type:event}:event;
    const key=e.type;
    if(key==='tip')return;
    if(spacing[key])this.comment(e,game);
    if(!this.ctx||!this.opts.fx)return;
    const t=this.ctx.currentTime;
    if(t-this.fired[key]<(interval[key]??.063))return;
    this.fired[key]=t;
    const player=game?.players?.[e.player];
    const x=(key==='bounce'?game?.ball?.x:null)??player?.x??0;
    const loc=e.pan??max(-.63,min(.63,x*.081));
    const r=()=>.94+Math.random()*.12;
    const hit=(id,v,speed=1,dt=0,pan=loc,gate=0)=>this.play(this.courtSound,id,t+dt,v,speed,pan,gate);
    const ring=(a,vol=.19,v='coin',step=.086)=>a.forEach((n,i)=>hit(v,vol,st(n-69),step*i,(i%2 ? .1 : -.1)));
    const cheer=(v)=>{
      const a=v*[.72,.76,.92,1.04][this.court];
      hit('cheer0',a,r(),.027,-.84);
      hit('cheer1',a,r(),.06,.83);
      for(let i=0;i<6;i++)hit('clap',a*.95,r()*1.18,.18+i*.122+.105*Math.random(),i%2 ? .6 : -.7);
    };
    switch(key){
      case 'click':hit('wood',.14,1.38);hit('coin',.082,1.46,.024);break;
      case 'beep':hit('wood',.124,.9);hit('coin',.177,1);break;
      case 'clock':hit('wood',.169,.96+(3-e.pts)*.18);hit('coin',.093,1.334,.006,0,.122);break;
      case 'go':ring([74,81]);hit('kick',.33);hit('whistle',.134,1.09,.107,-.12,.161);cheer(.087);break;
      case 'bounce':hit('dribble',game?.dead ? .303 : .386,r());break;
      case 'squeak':hit('shoe',.165,.84+.44*Math.random());break;
      case 'pass':hit('catch',.196,1.25);hit('flight',.31,r(),.018);break;
      case 'shoot':hit('catch',.17,1.36);hit('flight',.19,.8,.025);break;
      case 'board':hit('paint',.32,r());hit('ring',.086,.87,.012);break;
      case 'rim':hit('ring',.294,r());hit('catch',.27,.94);hit('paint',.16,1.14,.012);break;
      case 'net':hit('net',.51,r());hit('catch',.149,1.54,.089);break;
      case 'dunk':hit('rimShake',.43);hit('paint',.452,.88);hit('ring',.238,.92,.022);hit('kick',.212,.91);break;
      case 'whistle':
        if(e.text?.includes('节')||e.text==='完场'||e.text?.includes('加时'))hit('buzzer',.157,1.03);
        else hit('whistle',.178,r());
        break;
      case 'rebound':hit('catch',.39,r());hit('shoe',.128,1.39,.135);break;
      case 'steal':hit('catch',.385,1.21);hit('flight',.229,1.06,.016);hit('shoe',.174,1.26,.067);break;
      case 'block':hit('catch',.523,.9);hit('paint',.228,1.41);hit('clap',.166,1.39,.019);cheer(.092);break;
      case 'cross':hit('flight',.205,1.61);hit('shoe',.104,.97,.19);break;
      case 'fake':hit('catch',.221,1.32);hit('shoe',.084,1.41,.038);break;
      case 'screen':hit('shoe',.12,.94);hit('paint',.137,1.12,.073);break;
      case 'switch':hit('wood',.097,1.43);break;
      case 'score':
        if(!game?.training)cheer((e.team ? .113 : .178)*(e.style==='dunk'?1.41:game?.three ? .55 : 1));
        if(e.team===0)ring(e.pts===3||game?.three&&e.pts===2?[74,81,86]:[74,81],.106,'pipa',.074);
        else hit('wood',.094,.88,.108);
        break;
      case 'miss':
        if(t-this.fired.block<.09)break;
        if(Math.random()<.34)hit('clap',.07,1.32,.227,.65);
        break;
      case 'win':ring([62,66,69,74,78,81,86],.208,'brass',.11);hit('luo',.174,.92,.652);cheer(.233);break;
      case 'lose':ring([72,69,64,62],.159,'bow',.183);hit('luo',.094,.83,.772);break;
    }
  }
  choice(list,key){
    if(typeof list==='string')return list;
    let n=(Math.random()*list.length)|0;
    if(this.picks[key]===n)n=(n+1)%list.length;
    this.picks[key]=n;
    return list[n];
  }
  comment(e,g){
    if(!this.opts.voice&&!this.opts.captions)return;
    const at=now(),type=e.type;
    if(at-this.hot[type]<1000*spacing[type])return;
    const who=g?.players?.[e.player]?.id;
    const player=roster[who],team=e.team??0;
    const rank=priority[type]??1;
    if(type!=='go'&&type!=='win'&&type!=='lose'&&this.scene!=='game')return;
    if(type==='miss'&&g?.lastShot?.blocked)return;
    // Aim for a mix of quiet space, narration and banter between stops.
    if(rank<2&&Math.random()>((type==='pass'||type==='cross') ? .46 : .71))return;
    if(rank<3&&(this.line||this.pending||at<this.until))return;
    let topic=type==='go'?g?.mode??'1v1':type;
    if(type==='score'){
      const a=g?.score?.[team]??0, b=g?.score?.[1-team]??0;
      if(e.style==='dunk')topic='dunk';
      else if(g?.three&&e.pts===2)topic='threeGold';
      else if(!g?.solo&&a===b&&a>0)topic='tie';
      else if(!g?.solo&&a>b&&a-e.pts<b)topic='lead';
      else if(this.streak===who&&who!==undefined&&!g?.solo)topic='multi';
      else if(g?.lastShot?.deep||e.pts===3)topic='threePt';
      this.streak=who;
    }
    if(type==='win'&&g?.three){
      this.enqueue({rank,name:'解说',text:'挑战结束，拿到'+g.score[0]+'分！',yue:false});
      return;
    }
    if(!mic[topic])return;
    const reply=banter[topic]?.[who];
    // Rotate formats instead of changing the pronunciation of a Mandarin line.
    const yue=!!reply&&(this.quoted++%3===0);
    const text=yue?this.choice(reply,topic+who):this.choice(mic[topic],topic).replace('@',player?.name||'他');
    if(this.spoken[text]>at-14000)return;
    this.hot[type]=at;this.spoken[text]=at;
    this.enqueue({rank,name:yue?player.name:'解说',text,yue,who});
  }
  enqueue(line){
    // A scoring call can briefly wait for the end of a short line. Never keep
    // stale reactions queued up while play is moving to the other end.
    const at=now();
    if(line.rank>=4){this.clearSpeech();this.present(line);return}
    if(!this.line&&at>=this.until){this.present(line);return}
    if(line.rank<3)return;
    clearTimeout(this.pending);this.pending=setTimeout(()=>{
      this.pending=null;
      if(this.closed||this.paused||now()-at>1450)return;
      if(this.line)this.finishSpeech();
      this.present(line);
    },min(830,max(110,this.until-at)));
  }
  present(data){
    this.until=now()+min(4100,max(2300,data.text.length*209));
    if(this.opts.captions)this.onLine?.(data.name,data.text);
    const api=globalThis;
    if(!this.active||!this.opts.voice||!api.SpeechSynthesisUtterance)return;
    if(now()>=this.nextScan)this.scan();
    const options=this.voices[+data.yue];
    if(!options.length)return;
    try{
      const synth=api.speechSynthesis,voice=options[(data.yue?data.who:0)%options.length];
      const line=new api.SpeechSynthesisUtterance(data.text);
      line.lang=voice.lang;line.voice=voice;
      line.rate=data.yue?[1.06,1.16,1.09,1.02,.99][data.who]:1.17;
      line.pitch=data.yue?[.97,1.13,1.02,.9,.82][data.who]:.96;
      line.volume=data.yue ? .88 : .93;
      line.onend=line.onerror=()=>{if(this.line===line)this.finishSpeech(false)};
      this.line=line;this.mix();
      this.watchdog=setTimeout(()=>{if(this.line===line)this.finishSpeech()},min(7300,2100+data.text.length*294));
      synth.speak(line);
    }catch{this.finishSpeech()}
  }
  finishSpeech(cancel=true){
    if(!this.line)return;
    clearTimeout(this.watchdog);
    this.line.onend=this.line.onerror=null;this.line=null;
    if(cancel)try{globalThis.speechSynthesis?.cancel()}catch{}
    this.mix();
    if(!this.paused&&!this.closed&&this.ctx?.state==='interrupted')this.resume();
  }
  clearSpeech(){
    clearTimeout(this.pending);this.pending=null;this.until=0;
    this.finishSpeech();
  }
}
