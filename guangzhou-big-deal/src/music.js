// 发围喇！广州大生意 · original score and foley, generated entirely on device.
// One reusable sample per instrument. Only playback, gain and pan run at note time.
const {sin,exp,min,max,abs,floor}=Math;
const T=2*Math.PI, SR=24000, rate=n=>2**(n/12);
const clamp=x=>max(0,min(1,x));
const piano=(t,p)=>.67*sin(p+(.23+1.23*exp(-13*t))*sin(2.004*p))
  +.32*sin(.996*p)+.13*sin(3*p+.2)*exp(-7*t);

// [duration, synthesis function, attack]. All pitched sounds centre on A4
// except the electric bass on A2. p is the phase of an A4 sine.
const recipes={
  block:[.135,(t,p,h,m)=>(sin(1.68*p)+.49*sin(2.61*p)+.51*m+.28*h)*exp(-45*t)],
  kick:[.47,(t,p,h)=>sin(T*(55*t-1.65*exp(-65*t)))*exp(-10*t)+.29*h*exp(-125*t)],
  bass:[1.05,(t,p,h,m)=>{
    const q=.25*p-.64*exp(-44*t);
    return (.71*sin(q)+.45*sin(q*2)+.19*sin(q*3))*exp(-3.7*t)
      +(.26*sin(q*4)+.18*sin(q*6)+.31*m)*exp(-23*t);
  },.003],
  ep:[1.9,(t,p)=>piano(t,p)*exp(-2*t),.004],
  // The two bridges of a hammered dulcimer are tuned a few cents apart.
  yangqin:[1.45,(t,p,h,m)=>{
    const q=p+.31*(1-exp(-42*t));
    return (.5*sin(q)+.49*sin(1.004*q))*exp(-3.3*t)
      +(.37*sin(2.006*q)+.26*sin(3.015*q)+.18*sin(4.032*q))*exp(-6*t)
      +(.15*sin(6.1*q)+.14*sin(7.12*q)+.27*h+.53*m)*exp(-30*t);
  }],
  gaohu:[1.65,(t,p,h,m)=>{
    const bow=.55*sin(35*t+.19*sin(17*t))*clamp((t-.064)*8);
    const q=p+3.24*exp(-44*t)+bow+.013*sin(302*t);
    return (.63*sin(q)+.32*sin(2*q)+.21*sin(3*q)+.11*sin(4*q)+.14*sin(5*q)+.08*sin(6*q)
      +.047*sin(7*q)+.12*m+.016*h)*(.88+.105*sin(32*t))*exp(-1.51*t);
  },.026],
  flute:[1.94,(t,p,h,m,l)=>{
    const q=p+1.58*exp(-41*t)+.3*sin(32*t)*clamp((t-.13)*6);
    return (.86*sin(q)+.21*sin(2*q)+.096*sin(3*q)+.043*sin(4*q)+.15*m+.16*l
      +.054*h*exp(-11*t))*exp(-1.4*t);
  },.043],
  lute:[.91,(t,p,h,m)=>{
    const q=p-.75*exp(-27*t);
    return (.65*sin(q)+.29*sin(2.001*q)+.32*sin(3.005*q))*exp(-6.3*t)
      +(.25*sin(4.021*q)+.14*sin(6.03*q)+.09*sin(8.03*q)+.4*h+.51*m)*exp(-44*t);
  }],
  guitar:[1.56,(t,p,h,m)=>{
    const q=p+.16*sin(17*t)-.9*exp(-29*t);
    return (.61*sin(q)+.37*sin(1.002*q)+.26*sin(2.002*q))*exp(-3*t)
      +(.24*sin(3.004*q)+.13*sin(4.009*q)+.11*sin(5.014*q))*exp(-6*t)
      +(.36*m+.14*h+.15*sin(7.04*q))*exp(-65*t);
  },.002],
  // Chorus pad, a shorter nasal polysynth, and a scooped brass section.
  pad:[2.48,(t,p)=>{
    const q=p+.36*sin(8*t);
    return (.52*sin(q)+.4*sin(.994*p)+.22*sin(1.006*p)+.2*sin(2*q)+.12*sin(3.005*q)
      +.1*sin(4*q)+.063*sin(6*q))*exp(-.68*t);
  },.16],
  neon:[1.47,(t,p)=>{
    const q=p+.28*sin(32*t)*clamp((t-.1)*7)+1.4*exp(-42*t);
    return (.6*sin(q)+.21*sin(1.005*q)+.24*sin(2*q)+.13*sin(3.006*q)
      +.09*sin(5*q)+.06*sin(6*q)*exp(-8*t))*exp(-1.97*t);
  },.015],
  horn:[.79,(t,p,h,m)=>{
    const q=p+3.1*exp(-63*t)+.38*sin(34*t)-72*max(0,t-.32)**2;
    return (.55*sin(q)+.29*sin(.991*q)+.47*sin(2*q)+.26*sin(3*q)+.17*sin(4*q)
      +.1*sin(6*q)+.14*m)*exp(-4.05*t);
  },.022],
  wah:[.82,(t,p)=>{
    const q=p+7.1*exp(-29*t)-T*(134*t*t+1.5*sin(11*t)*t);
    return (sin(q)+.44*sin(2*q)+.17*sin(3*q)+.33*sin(1.007*q))*exp(-3.3*t);
  },.016],
  hat:[.31,(t,p,h,m)=>h*(.81+.22*sin(10.37*p)+.18*sin(13.1*p))*exp(-17*t)+.47*m*exp(-40*t)],
  snare:[.38,(t,p,h,m,l,n)=>(.65*sin(.42*p-1.16*exp(-40*t))+.27*sin(.76*p))*exp(-27*t)
    +(.39*n+.47*h+1.46*m)*exp(-16*t)],
  clap:[.32,(t,p,h,m,l,n)=>(.63*h+2.3*m+.27*n)*exp(-24*(t<.034?t%.012:t-.033))],
  drum:[.54,(t,p,h,m,l)=>{
    const q=T*132*t-1.94*exp(-61*t);
    return (.68*sin(q)+.33*sin(1.52*q)+.3*sin(2.21*q))*exp(-10.9*t)+(.16*h+.65*m+l)*exp(-56*t);
  }],
  gong:[1.32,(t,p,h,m)=>{
    const q=p*.93+7.1*exp(-21*t);
    return (.47*sin(q+.53*sin(2.42*q))+.29*sin(1.37*q)+.17*sin(2.06*q)+.13*sin(3.17*q)
      +(.44*m+.14*h)*exp(-14*t))*exp(-3.42*t);
  }],
  bell:[1.18,(t,p,h)=> (.72*sin(p)+.23*sin(2.013*p)+.19*sin(3.44*p)
    +.11*sin(5.76*p)+.18*h*exp(-57*t))*exp(-3.7*t)],
  // Dice bounce, stamp on a desk, auction gavel, paper and coins.
  die:[.124,(t,p,h,m,l)=>(.43*sin(1.61*p)+.34*sin(2.42*p)+.45*sin(4.31*p)+.6*h+1.1*m+l)*exp(-73*t)
    +.62*sin(.76*p)*exp(-38*t),.00041],
  stamp:[.31,(t,p,h,m,l)=>(.74*sin(.31*p)+.42*sin(.61*p)+1.37*l+.93*m)*exp(-23*t)
    +(.38*h+.51*sin(1.28*p))*exp(-82*t)],
  gavel:[.46,(t,p,h,m,l)=>(.66*sin(.56*p)+.39*sin(.88*p)+.31*sin(1.34*p)+l)*exp(-18*t)
    +(.42*sin(2.05*p)+.4*h+.68*m)*exp(-90*t),.00045],
  paper:[.19,(t,p,h,m,l)=>(.4*h+1.4*m+l)*(.75+.18*sin(233*t)+.14*sin(551*t))
    *sin(16.535*t)**1.7],
  sweep:[.325,(t,p,h,m,l)=>(1.65*l+.72*m+.088*h)*sin(t*9.666)**2],
  coin:[.59,(t,p,h,m)=>(.51*sin(3.49*p)+.38*sin(5.2*p)+.26*sin(7.81*p)+.26*sin(10.17*p))
    *exp(-13*t)+(.32*h+.39*m)*exp(-108*t)],
  // Short steel ring on wood, then the sliding rubble of a shop sign coming down.
  mallet:[.26,(t,p,h,m,l)=>(.71*sin(.47*p)+.3*sin(.71*p)+1.2*l+.43*m)*exp(-37*t)
    +(.26*sin(3.12*p)+.18*sin(4.72*p)+.42*h)*exp(-21*t),.00045],
  rubble:[.55,(t,p,h,m,l,n)=>{
    const chips=.55+.22*sin(149*t)+.18*sin(431*t)+.16*sin(197*t);
    return (1.8*l+.87*m+.17*h+.18*n)*chips*exp(-5*t)+.37*sin(.28*p-142*t*t)*exp(-13*t);
  }],
  // Small, infrequent exterior sounds. No recorded voices or asset fetches.
  ferry:[2.3,(t,p,h,m,l)=>{
    const q=.304*p+.57*sin(11*t);
    return (sin(q)+.5*sin(1.004*q)+.55*sin(1.5*q)+.42*sin(2*q)+.21*sin(3*q)+.51*l)
      *sin(t*Math.PI/2.3)**2;
  }],
  wash:[2.42,(t,p,h,m,l)=>(2*l+.38*m+.075*h)*(1+.24*sin(9*t)+.08*sin(27*t))
    *sin(t*Math.PI/2.42)**2],
  bike:[.96,(t,p,h)=>(.59*sin(3.87*p)+.38*sin(3.9*p)+.27*sin(6.08*p)+.13*h*exp(-51*t))*exp(-6*t)],
};

function makeSample(name,ctx){
  const [dur,synth,attack=.001]=recipes[name],len=Math.ceil(SR*dur);
  const out=ctx?ctx.createBuffer(1,len,SR):new AudioBuffer({length:len,sampleRate:SR});
  const pcm=out.getChannelData(0);
  let prev=0,mid=0,lo=0,peak=0,seed=name.charCodeAt(0)*7459+len;
  for(let i=0;i<len;i++){
    const t=i/SR,n=(seed=(Math.imul(1664525,seed)+1013904223)|0)/2147483648;
    mid+=(n-mid)*.29;lo+=(mid-lo)*.09;
    const x=synth(t,T*440*t,(n-prev)*.69,mid-lo,lo,n)*min(1,t/attack,(dur-t)*41);
    prev=n;pcm[i]=x;peak=max(abs(x),peak);
  }
  for(let i=0;i<len;i++)pcm[i]*=.92/peak;
  return out;
}

// C4-relative voicings. First value is the bass. Upper voices leave a gap
// for the soloist and the dialogue, especially on small mono speakers.
const chords={
  C:[-24,-5,-1,2,4], C6:[-24,-5,-3,0,4], CE:[-20,-5,-1,0,7],
  Dm:[-22,-7,-3,0,4], D7:[-22,-6,-3,0,4], Em:[-20,-5,-1,2,7],
  E7:[-20,-4,-1,2,4], F:[-19,-3,0,4,7], Fm:[-19,-4,0,2,5],
  G:[-17,-5,-1,2,5], G6:[-17,-5,-1,2,4], GB:[-25,-5,2,5,7],
  Sus:[-17,-3,0,2,5], Am:[-27,-5,0,4,7], A7:[-27,-5,1,4,7],
  Bb:[-26,-5,-2,2,5], Bdim:[-25,-3,-1,2,5]
};
const pitch={C:0,D:2,E:4,F:5,G:7,A:9,B:11,c:12,d:14,e:16,f:17,g:19,a:21,
  L:-3,S:-5,H:8,X:6,J:1,W:10};
// Each group represents a beat in sixteenths. A dash sustains a note,
// a dot releases it. Lower-case letters mark the next octave.
// L/S = low A/G, H = G#, X = F#, J = C#, W = Bb.
const scores={
  // 《开门见喜》 · street procession meets the opening of a TV comedy.
  menu:{bpm:111,key:2,swing:.15,parts:['horn','gaohu','yangqin'],lines:[
    ['C6','G-.E D.C. .EG. A--.'], ['G','B.d- -.G. ED.. D--.'],
    ['Am','c..A G.E- -.Ac e-.d'], ['Em','B--- .G.. .DE. G-.B'],
    ['F','A-.c .AG. E.G. A-.G'], ['CE','E--D C--- ..DE G--.'],
    ['Dm','F.A. G-.F E-.D A-.c'], ['G','B-.A G--- ..D. E.G.'],
    ['F','c--- A.cd e-.d c--.'], ['G6','B.G- -.Ad B--- .GB.'],
    ['Em','e-.d .BG. E--. d-.e'], ['A7','e--J E-G. A--- ....'],
    ['Dm','A.cd .AG. F.D- -.FA'], ['Fm','H-.G F--D C--- ..DC'],
    ['G','B..d B.AG .D.G B--.'], ['C6','c--G E.C. C--- ....']
  ]},
  // 《骑楼底，饮啖茶》 · quick ornaments passed between bowed and plucked strings.
  old:{bpm:102,key:5,swing:.24,parts:['gaohu','yangqin','flute'],lines:[
    ['C6','E.GA G--E D.C. .D.E'], ['Am','A--. G.E. C--- ..CL'],
    ['Dm','D.FA .G.F D-.A G.F.'], ['G','D--- ..EG B.A. G---'],
    ['C','G.Ac e--d c.A. G-.E'], ['F','A-.G .EGA c--- .AG.'],
    ['G','B.G. D-.G A.Bd B.AG'], ['C6','E-D. C--- .... .DEG'],
    ['Am','A.c. e--- .d.c A.GE'], ['Em','G.B. d--B G--- .GAB'],
    ['F','c--A F.GA G.F. A--c'], ['CE','G--E D.C. E--- ..DE'],
    ['Dm','F..D .FA. c.A. G.FD'], ['Sus','D.F. A.c. d--c A.G.'],
    ['G','B--d B.AG D..E G-.D'], ['C6','E.G. A.GE C--- ....']
  ]},
  // 《霓虹收市》 · straight pop backbeat, offbeat electric piano, rising bridge.
  city:{bpm:116,key:-2,swing:.04,parts:['neon','ep','horn'],lines:[
    ['F','..A. c--G .EA- --.G'], ['G6','B--. .d-- .B.A G---'],
    ['Em','..G. B--d .e-- d-B.'], ['Am','c--- .G.E .Ac- -.G.'],
    ['Dm','F--. .A-c ---A G-F.'], ['G','D--G .Bd- -.G. A-B.'],
    ['C','e--- --d. ..B. d--G'], ['C6','A.G- -.E. C--- .E.G'],
    ['F','A--- .G.A c--d e---'], ['E7','H-B. .de- -.B. H--.'],
    ['Am','A.c- -.Ae ---c .AG.'], ['Bb','W--- .d-f ---d W---'],
    ['Dm','..A. c--. .d-A ---F'], ['G','G--- .B.d ---B .G.A'],
    ['C','B--G .e-- -d-c --G.'], ['C6','E-G- -.A. G--- ....']
  ]},
  // 《晚风开往南沙》 · muted strums and a slowly answering flute.
  river:{bpm:86,key:2,swing:.12,parts:['guitar','flute','ep'],lines:[
    ['C','..E- -.G. B--G --..'], ['GB','D--. ..G- ---B .A.G'],
    ['Am','c--- .G.E A--- --..'], ['Em','..B. .G-- -.E- ----'],
    ['F','..A. G.E- -.C. E---'], ['CE','G--E ---- ..D- --.C'],
    ['Dm','F--- ..A. c--A --G.'], ['Sus','D--- ---C ---- ..DG'],
    ['F','A--- .c-- -.d- --.c'], ['G6','..B. G--A G--- ....'],
    ['Em','..G. B-d- --.G E--.'], ['Am','E--G .A-- --.. ..EG'],
    ['Dm','A--. .c-- -.F. D---'], ['G','B--G ..D- --.G .AG.'],
    ['C','E--- ..G. B--- .G.D'], ['C6','C--- ---- .... ....']
  ]},
  // 《边个再加？》 · a ticking, unresolved A minor figure.
  bid:{bpm:126,key:0,swing:.07,parts:['lute','horn','yangqin'],lines:[
    ['Am','A..E ..C. A..E ..G.'], ['E7','H--. ..B. .d.B H--.'],
    ['F','A..F ..C. A..c ..A.'], ['Bdim','F--- .D.. F..A B...'],
    ['Am','E.A. c..A .EA. c-.e'], ['Dm','d.A. F..D .FA. c-.d'],
    ['E7','H.B. d..B ..H. B.d.'], ['E7','e... ..B. H... ....']
  ]},
  // 《发围喇》 · reprise the three-beat call with a longer answer.
  victory:{bpm:118,key:2,swing:.12,parts:['horn','neon','gaohu'],lines:[
    ['C6','G-.E D.C. .EG. A--c'], ['G','B--d .GB. d--- ..BG'],
    ['Am','A.ce .d.c A--- .G.E'], ['Em','G--B .d-- e--- ....'],
    ['F','A-cd .e-- .d.c A--G'], ['Dm','F--A .c-- .A.F D--.'],
    ['G','G.B. d..B .G.B d-.e'], ['C6','c--- G.E. c--- ....']
  ]},
  // 《听朝再嚟》 · descending answer, then a warm major-sixth turnaround.
  loss:{bpm:76,key:0,swing:.29,parts:['ep','gaohu','flute'],lines:[
    ['Am','E--- .C.. .L-- ----'], ['Em','G--E D--- ..B. G---'],
    ['F','A--- .G.E C--- ....'], ['Fm','H--G F--- ..D. C---'],
    ['Em','G--B --.E D--- ....'], ['Am','E-G. A--- ..G. E---'],
    ['Dm','F--- .D.F A--- .G.F'], ['G','G--- .D-- ---- ....']
  ]}
};
for(const s of Object.values(scores)){
  s.lines=s.lines.map(([ch,tune])=>[chords[ch],tune.replace(/ /g,'')]);
  s.step=15/s.bpm;
}

function arrange(band,i,at){
  const scene=band.scene,s=scores[scene],{key,step,parts,lines}=s;
  const section=floor(i/128)% (lines.length===16?4:2);
  const bar=floor(i/16)%8,k=i%16;
  const interlude=section===2,reprise=section===3;
  const row=lines.length===8?bar:bar+((section===1||interlude)?8:0);
  const [ch,tune]=lines[row];
  const old=scene==='old',city=scene==='city',river=scene==='river',
        bid=scene==='bid',humble=scene==='loss',light=river||humble;
  const end=bar===7,fill=bar===3||end;
  const time=at+step*(k%2)*s.swing;
  const hit=(id,v,speed=1,pan=0,dt=0,gate=0)=>
    band.play(band.track,id,time+dt,v,speed,pan,gate);
  const note=(id,n,v,pan,beats,dt=0)=>hit(id,v,rate(n+key-9),pan,dt,step*beats);
  const beat=k%4===0;
  // Each section has its own breath. Keep the auction's last beat empty.
  const stop=end&&k>=12;
  if(!k&&!bar){
    if(old||scene==='menu'||scene==='victory')hit('gong',.073,old?1.1 : .86,-.32);
    if(band.opts.fx){
      const air=(name,v,r,x,d)=>band.play(band.effects,name,time+d,v,r,x,0,true);
      if(old&&section%2===0){
        air('bike',.039,1,-.67,.06);air('bike',.029,1.07,-.53,.24);
      }else if(river){
        air('wash',.092,.86,.57,0);
        if(section%2===0)air('ferry',.030,.88,-.54,.18);
      }else if(city&&section%2)air('sweep',.06,.37,.6,0);
    }
  }
  if(!stop){
    if(old||bid){
      if(k===0||k===8||k===6&&bar%2)hit('drum',bid ? .16 : .136,k===6?1 : .88,-.07);
      if((bid&&!(k%2))||k===4||k===10||k===12||k===15&&bar%2)
        hit('block',k%4 ? .047 : .079,k%4?1.16 : .9,.38);
      if(old&&(k===7||k===14||k===3&&interlude))hit('hat',.041,1.31,-.37,0,.07);
      if(bid&&k===12)hit('snare',.095,1.18);
    }else{
      if(!k||k===8||!light&&(k===6||k===11&&bar%2)||river&&k===7)
        hit('kick',light ? .155:k%4 ? .183 : .241,city ? .97:1.05);
      if(k===4||k===12){
        if(light)hit('block',.078,.71,.12,.011);
        else {
          hit('snare',.139,city ? .93:1.02,.06,.01);
          hit('clap',city ? .093 : .064,1.07,.24,.021);
        }
      }
      if(k%2===0&&(!humble||k%4)&&(!interlude||k%4)){
        const open=!light&&k===14;
        hit('hat',light ? .027:k%4 ? .059 : .043,open ? .87:1.19,-.36,0,open ? .21 : .063);
      }else if(!light&&k%2&&(k===7||reprise))hit('hat',.023,1.44,.28);
    }
  }else if(k===12&&!light){
    hit(bid?'gavel':old?'gong':'drum',.119,old?1.18 : .87,.14);
  }
  if(fill&&k>=12&&!light&&!bid&&!(old&&end)){
    if(k===12||k===14||k===15&&end)hit('drum',.106,1.36-(k-12)*.18,.54-(k-12)*.3);
  }

  // Bass syncopation and chord texture are written separately per region.
  let root=ch[0],len;
  if(!k)len=light?6.4:bid?1.85:3.55;
  else if(k===8){root+=old||bid?7:0;len=light?5.8:3.15}
  else if(!light&&!stop){
    if(k===6&&(!old||bar%2)){root+=12;len=1.45}
    if(k===12&&(bid||old)){root+=12;len=1.35}
    if(k===11&&!bid&&!old){root+=12;len=1.31}
    if(k===14&&!old){
      const next=lines[(row+1)%lines.length][0][0];
      root=next+(bar%2?1:-1);len=1.46;
    }
  }
  if(len)hit('bass',k%8 ? .136 : .195,rate(root+key+15),0,.004,step*len);
  if(!stop){
    if(city||light||reprise){
      if(k===0&&(!interlude||bar%2))
        for(let j=1;j<=3;j++)note('pad',ch[j],light ? .031 : .039,(j-2)*.51,13,.017*j);
    }
    if(river||old||bid){
      if([0,3,6,10,12,14].includes(k)){
        const j=({0:1,3:3,6:2,10:4,12:2,14:3})[k];
        note(river?'guitar':old?'lute':'ep',ch[j],river ? .092 : .075,-.39,river?4:1.42,.012);
        if(river&&k===6)note('guitar',ch[4],.052,-.27,2.23,.03);
      }
      if(old&&k%8===4)note('yangqin',ch[3],.057,.34,2.35);
    }else if(k===2||k===10||k===7&&bar%2||humble&&!k){
      for(let j=1;j<=4;j++)
        note(humble?'guitar':'ep',ch[j],humble ? .048 : .064,-.34+.081*j,humble?3.42:k===2?1.82:1.16,.008*j);
    }
    if((city||reprise)&&!light&&(k===6||k===14||k===3&&bar%2))
      note('guitar',ch[3]+12,.061,.44,.76);
  }
  // A low answering figure takes the spotlight every third section.
  if(interlude&&bar%2===1){
    if(k===0||k===4||k===7||k===10||k===14&&!end){
      const j=({0:2,4:3,7:4,10:3,14:2})[k];
      note(parts[2],ch[j]+(k<4?0:12),.117,.16,2.6);
      if(k===10)note('yangqin',ch[2]+12,.043,-.23,2,.067);
    }
    return;
  }
  const n=pitch[tune[k]];
  if(n===undefined)return;
  const answer=!!((bar%2)^(section===1));
  const voice=interlude?parts[2]:parts[+answer],pan=answer ? .18:-.13;
  let ticks=1;
  while(tune[k+ticks]==='-')ticks++;
  const grace=(old||scene==='menu')&&ticks>1&&(k===0||k===8)&&bar%3===1;
  const level=(voice==='ep'||voice==='guitar' ? .154:voice==='flute' ? .112 : .13)
    *(beat?1:k%2 ? .79 : .94);
  if(grace)note('lute',n-2,.079,pan,.27);
  note(voice,n,level,pan,ticks-(ticks>1 ? .24 : .21),grace ? .039 : .005);
  if(old&&voice==='yangqin'&&ticks>=3)note('yangqin',n,.069,.26,1.5,step*1.17);
  if(reprise&&beat&&n<=12)note(old?'lute':'ep',n+12,.048,-pan,1.5,.023);
  if(city&&ticks>2)note('ep',n,.04,-.44,1.81,step*2.91);
}

const intervals={tap:.055,step:.078,deal:.22,buy:.26,upgrade:.34,negative:.47,rent:.25,cash:.19,
  pay:.27,stamp:.16,hammer:.105,tear:.36,open:.33,
  news:.49,auction:.53,bid:.15,card:.17,turn:.35,win:1.5,lose:1.5,select:.081,whoosh:.19,dice:.42};
// Hold the score down until the last physical accent. Release is independent
// of voice ducking, so cancelling a line cannot mask a closing till.
const foregroundSeconds={pay:.61,rent:.69,cash:.42,stamp:.26,hammer:.18,tear:.48,open:.62,buy:.47,upgrade:.56};
const quiet=p=>p?.catch?.(()=>{});
const areas=['old','city','river'];
// Offset the difference between the sparse acoustic trio and the full city mix.
const trim={menu:.89,old:1.27,city:.77,river:1,bid:1.05,victory:.96,loss:1.04};
export class Band{
  constructor(){
    this.scene='menu';this.opts={music:true,fx:true,voice:true};
    this.ctx=null;this.clock=null;this.closed=false;
    this.nodes=new Set();this.bank={};this.fired={};this.cursors={};
    this.hidden=!!globalThis.document?.hidden;
    this.recoveryNeeded=false;this.blocked=false;
    this.visibility=()=>this.hide(!!document.hidden);
    this.pageHide=()=>this.hide(true);
    this.pageShow=()=>this.hide(!!globalThis.document?.hidden);
    this.focus=()=>{if(this.active&&this.ctx)this.checkDevice()};
    globalThis.document?.addEventListener('visibilitychange',this.visibility);
    globalThis.addEventListener?.('pagehide',this.pageHide);
    globalThis.addEventListener?.('pageshow',this.pageShow);
    globalThis.addEventListener?.('focus',this.focus);
    // A gesture may arrive before priming finishes. Only missing instruments
    // are then made on demand. Never open an audio device during warm-up.
    if(globalThis.AudioBuffer){
      const names=Object.keys(recipes);
      const warm=()=>{
        if(this.closed||!names.length)return;
        if(!this.hidden){
          const id=names.shift();
          if(!this.bank[id])try{this.bank[id]=makeSample(id,this.ctx)}catch{return}
        }
        this.idle=globalThis.requestIdleCallback?
          requestIdleCallback(warm,{timeout:320}):setTimeout(warm,this.hidden?800:37);
      };
      warm();
    }
  }
  get paused(){return this.hidden||this.scene==='pause'}
  get enabled(){return this.opts.music||this.opts.fx||this.opts.voice}
  get active(){return !this.closed&&!this.paused&&this.enabled}
  gain(to,v){
    const g=this.ctx.createGain();g.gain.value=v;g.connect(to);return g;
  }
  unlock(){
    if(this.closed)return;
    this.gesture=true;
    if(!this.active)return;
    if(this.ctx){
      if(this.ctx.state==='closed'){this.reconnect();return}
      // A tap can resume a session even if a previous, non-gesture resume is pending.
      if(this.ctx.state!=='running')this.wake();
      return;
    }
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;
    if(!AC){this.notify(true);return}
    try{
      const c=this.ctx=new AC();
      // Warm the device synchronously inside pointerdown for mobile Safari.
      const sample=c.createBufferSource();
      sample.buffer=c.createBuffer(1,1,c.sampleRate);
      sample.connect(c.destination);sample.start();
      const ceiling=this.ceiling=c.createWaveShaper(),curve=new Float32Array(2049);
      for(let j=0;j<curve.length;j++){
        const x=(j-1024)/1024,a=abs(x);
        curve[j]=a<=.53?x:Math.sign(x)*(.53+.24*Math.tanh((a-.53)/.24));
      }
      ceiling.curve=curve;ceiling.connect(c.destination);
      // Optional unity-gain input for decoded dialogue, outside music ducking.
      this.output=this.gain(ceiling,1);
      this.master=this.gain(this.output,1.18);
      this.music=this.gain(this.master,1);
      this.effects=this.gain(this.master,1);
      this.actions=this.gain(this.master,1);
      this.track=this.gain(this.music,1);
      // Two damped stereo reflections. No feedback or unbounded reverb.
      for(const [dt,pan,v] of [[.071,-.64,.091],[.143,.68,.078]]){
        const d=c.createDelay(.2),lp=c.createBiquadFilter();
        d.delayTime.value=dt;lp.type='lowpass';lp.frequency.value=3300;
        this.track.connect(d);d.connect(lp);
        lp.connect(this.pan(this.gain(this.music,v),pan));
      }
      this.stateChange=()=>{if(this.ctx===c&&this.active)this.checkDevice()};
      c.addEventListener?.('statechange',this.stateChange);
      this.watch();
      this.wake();
      this.startMusic();
    }catch{
      this.detachDevice();
      this.notify(true);
    }
  }
  notify(needed){
    needed=!!(this.active&&needed);
    if(this.recoveryNeeded===needed)return;
    this.recoveryNeeded=needed;
    this.onRecovery?.(needed);
  }
  settle(ok){
    const pending=this.pending;
    this.pending=null;
    pending?.resolve(ok);
  }
  // Must construct and prime the replacement in the click stack. Awaiting
  // close() or an earlier resume() here can lose iOS user activation.
  reconnect(){
    if(!this.active)return Promise.resolve(false);
    if(this.pending)return this.pending.promise;
    this.detachDevice();
    let resolve;
    const promise=new Promise(r=>{resolve=r});
    this.pending={resolve,promise};
    this.unlock();
    if(!this.ctx)this.settle(false);
    return promise;
  }
  detachDevice(){
    const c=this.ctx;
    if(!c)return;
    c.removeEventListener?.('statechange',this.stateChange);
    this.unwatch();
    this.quietGraph();
    // Disconnect even if the native close() promise hangs. Never leave the old
    // graph audible alongside a freshly unlocked one.
    try{this.ceiling?.disconnect()}catch{}
    try{quiet(c.close())}catch{}
    this.ctx=this.output=this.master=this.ceiling=null;
    this.music=this.effects=this.actions=this.track=null;
    this.blocked=false;
  }
  quietGraph(){
    this.onAudioDrop?.();
    this.stopMusic(true);
    this.stop('fx',true);
    this.duck(0);
  }
  unwatch(){
    clearTimeout(this.probe);
    this.probe=null;
    this.settle(false);
  }
  watch(){
    if(!this.active||!this.ctx)return;
    this.mark=this.ctx.currentTime;
    this.stalls=0;
    this.scheduleProbe(240);
  }
  scheduleProbe(ms){
    clearTimeout(this.probe);
    const c=this.ctx;
    this.probe=setTimeout(()=>{
      if(this.ctx!==c||!this.active)return;
      // A running state alone is insufficient on WebKit. Use progression of
      // the render clock, without opening a microphone or probing output IDs.
      if(c.state==='running'&&c.currentTime>this.mark){
        this.stalls=0;
        if(this.blocked){this.blocked=false;this.startMusic()}
        this.notify(false);
        this.settle(true);
      }else{
        ++this.stalls;
        if(this.stalls===1)this.checkDevice(true);
        if(this.stalls>=4||c.state==='closed'){
          this.notify(true);
          this.settle(false);
        }
      }
      this.mark=c.currentTime;
      if(this.active&&this.ctx===c)this.scheduleProbe(this.stalls&&this.stalls<4?240:1000);
    },ms);
  }
  checkDevice(stalled=false){
    const c=this.ctx;
    if(!c||!this.active)return;
    if(c.state==='running'&&!stalled){
      // A suspend event can arrive after the page was already shown again.
      // Resume its scheduler promptly, but never trust this event on a frozen clock.
      if(this.blocked&&!this.stalls){this.blocked=false;this.startMusic()}
      return;
    }
    if(!this.blocked){
      this.blocked=true;
      this.quietGraph();
      if(!stalled)this.watch();
      // One automatic retry per interruption. Queue resume immediately, even
      // when suspend never resolves. Stay quiet on failure until the clock runs.
      if(c.state==='running')this.sleep();
      if(c.state!=='closed')this.wake();
    }
    if(c.state==='closed'){this.notify(true);this.settle(false)}
  }
  wake(){if(this.active)try{quiet(this.ctx?.resume())}catch{}}
  sleep(){try{quiet(this.ctx?.suspend())}catch{}}
  hide(value){
    if(this.hidden===value||this.closed)return;
    this.hidden=value;
    if(this.ctx)this.refresh();
  }
  refresh(){
    if(!this.active){
      this.unwatch();
      this.blocked=false;
      this.quietGraph();
      this.notify(false);
      this.sleep();
    }else{
      if(this.probe==null){
        this.watch();
        this.wake();
      }else if(this.ctx.state!=='running')this.wake();
      this.startMusic();
    }
  }
  mode(theme){
    if(this.closed||theme===this.scene||!(Object.prototype.hasOwnProperty.call(scores,theme)||theme==='pause'))return;
    this.stopMusic(theme==='pause');
    this.scene=theme;
    if(theme==='menu')this.cursors={};
    if(this.ctx)this.refresh();
  }
  set(values={}){
    const {music,fx,voice}=values;
    if(this.closed)return;
    const wasEnabled=this.enabled;
    if(typeof voice==='boolean')this.opts.voice=voice;
    if(typeof fx==='boolean'&&this.opts.fx!==fx){
      this.opts.fx=fx;
      if(!fx){this.stop('fx');this.fired={}}
    }
    if(typeof music==='boolean'&&this.opts.music!==music){
      this.opts.music=music;
      if(music)this.startMusic();else this.stopMusic();
    }
    if(wasEnabled!==this.enabled){
      if(this.ctx)this.refresh();
      else if(this.enabled&&this.gesture)this.unlock();
      else this.notify(false);
    }
  }
  duck(seconds=0){
    if(!this.ctx||!this.actions||this.closed)return;
    const t=this.ctx.currentTime;
    this.until=seconds>0?max(this.until||0,t+min(60,seconds)):0;
    for(const [bus,depth] of [[this.music,.235],[this.effects,.52],[this.actions,.84]]){
      const g=bus.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(this.until?depth:1,t,this.until ? .014 : .076);
      if(this.until)g.setTargetAtTime(1,this.until,.105);
    }
  }
  spotlight(duration=0){
    if(!this.track)return;
    const t=this.ctx.currentTime,g=this.track.gain;
    this.actionUntil=duration?max(t+duration,this.actionUntil||0):0;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(duration ? .55 : 1,t,duration ? .016 : .06);
    if(duration)g.setTargetAtTime(1,this.actionUntil,.12);
  }
  pan(to,amount){
    if(!amount||!this.ctx.createStereoPanner)return to;
    const p=this.ctx.createStereoPanner();p.pan.value=amount;p.connect(to);return p;
  }
  play(to,id,at,vol,speed=1,pan=0,gate=0,ambience=false){
    const c=this.ctx;
    if(!c||!to||this.paused||this.closed)return;
    const kind=to===this.track?'music':'fx';
    if(!this.opts[kind])return;
    // Bound fast-forwarded events independently of music polyphony.
    let count=0;
    for(const node of this.nodes){
      if(node.end<=c.currentTime){this.nodes.delete(node);continue}
      if(node.kind===kind)count++;
    }
    if(count>=(kind==='fx'?24:36))return;
    if(!this.bank[id])this.bank[id]=makeSample(id,c);
    vol*=kind==='music'?trim[this.scene]:ambience?1:1.28;
    const src=c.createBufferSource(),side=this.pan(to,pan),amp=this.gain(side,vol);
    src.buffer=this.bank[id];src.playbackRate.value=speed;
    src.connect(amp);
    const full=src.buffer.duration/speed;
    const tail=gate?min(.06,max(.016,gate*.16)):0;
    const cut=gate&&gate+tail<full;
    const item={kind,ambience,amp,src,end:at+(cut?gate+tail:full)};
    item.free=()=>{
      this.nodes.delete(item);
      src.onended=null;src.disconnect();amp.disconnect();if(side!==to)side.disconnect();
    };
    this.nodes.add(item);src.onended=item.free;
    src.start(at);
    if(cut){
      amp.gain.setValueAtTime(vol,at+gate);
      amp.gain.linearRampToValueAtTime(0,at+gate+tail);
      src.stop(item.end);
    }
  }
  stop(kind,immediate=false){
    if(kind==='fx'){
      if(immediate)this.fired={};
      this.spotlight();
    }
    if(!this.ctx)return;
    const t=this.ctx.currentTime;
    for(const node of this.nodes){
      if(node.kind!==kind&&!(kind==='music'&&node.ambience))continue;
      const g=node.amp.gain;
      if(!immediate){
        const value=g.value;
        g.cancelScheduledValues(t);g.setValueAtTime(value,t);
        g.linearRampToValueAtTime(0,t+.022);
      }
      try{node.src.stop(t+(immediate?0 : .023))}catch{}
      this.nodes.delete(node);
      if(immediate)node.free();
    }
  }
  startMusic(){
    if(!this.ctx||this.blocked||this.paused||this.closed||!this.opts.music||this.clock!=null)return;
    this.index=this.cursors[this.scene]||0;
    const result=this.scene==='victory'||this.scene==='loss';
    this.next=this.ctx.currentTime+(!this.index&&result ? .92 : .033);
    this.pump();
    this.clock=setInterval(()=>this.pump(),67);
  }
  stopMusic(immediate=false){
    if(this.clock==null)return;
    clearInterval(this.clock);this.clock=null;
    const s=scores[this.scene];
    if(s&&(areas.includes(this.scene)||this.paused)){
      const heard=this.index-Math.ceil(max(0,this.next-this.ctx.currentTime)/s.step);
      this.cursors[this.scene]=max(0,Math.ceil(heard/4)*4);
    }
    this.stop('music',immediate||this.paused);
  }
  pump(){
    if(!this.ctx||this.paused||this.closed||!this.opts.music)return;
    const now=this.ctx.currentTime,step=scores[this.scene].step;
    // The audio clock remains authoritative across a dropped animation frame.
    if(this.next<now-.024){
      const skipped=Math.ceil((now-this.next)/step);
      this.index+=skipped;this.next+=step*skipped;
    }
    while(this.next<now+.285){
      arrange(this,this.index++,max(now,this.next));
      this.next+=step;
    }
  }
  cue(name){
    if(!this.ctx||this.blocked||!this.opts.fx||this.closed||this.paused||!Object.prototype.hasOwnProperty.call(intervals,name))return;
    const t=this.ctx.currentTime;
    if(t-this.fired[name]<intervals[name])return;
    this.fired[name]=t;
    const key=scores[this.scene].key;
    const foreground=foregroundSeconds[name];
    if(foreground)this.spotlight(foreground);
    const bus=foreground?this.actions:this.effects;
    const hit=(id,v,r=1,d=0,pan=0,gate=0)=>this.play(bus,id,t+d,v,r,pan,gate);
    const tune=(voice,notes,v,spacing=.07,delay=0,tonic=key,gate=0)=>{
      notes.forEach((n,i)=>hit(voice,v*(i===notes.length-1?1 : .88),
        rate(n+tonic-9),delay+spacing*i,i%2 ? .17:-.13,gate));
    };
    const money=(amount,direction)=>{
      for(let j=0;j<amount;j++){
        const x=direction*(j/(amount-1)-.5);
        hit('coin',.147,.985+.51*x,.05+.115*j,.56*x,.23);
      }
    };
    const jitter=()=>.94+Math.random()*.115;
    switch(name){
      case 'tap':
        hit('block',.13,1.47);hit('ep',.071,1.51,.007,0,.058);break;
      case 'select':
        hit('die',.097,1.17);tune('lute',[4,12],.126,.046);break;
      case 'step':
        this.foot=!this.foot;
        hit('block',.128,jitter()*(this.foot ? .81 : .97),0,this.foot?-.17 : .17);
        hit('stamp',.094,1.44,.006,0,.052);break;
      case 'whoosh':
        hit('sweep',.177,1.32,0,-.31);hit('paper',.079,.92,.069,.36);break;
      case 'dice':
        hit('paper',.12,.9);
        for(const [i,d] of [.013,.051,.094,.166,.209,.249,.306,.337,.36].entries()){
          hit('die',(i===2||i===3 ? .24 : .145)*(1-d*1.5),jitter()*(i%2 ? .87:1.17),d,(i-4)*.13);
        }
        hit('stamp',.109,1.1,.162);break;
      case 'deal':
        hit('paper',.181,1.17);hit('stamp',.281,.89,.111);
        hit('block',.128,.79,.145);tune('yangqin',[7,12],.125,.059,.16);break;
      case 'buy':
        hit('stamp',.249,.91);hit('paper',.128,1.4,.052);
        tune('lute',[0,7,12,16],.163,.06,.069);hit('bell',.095,rate(key+7),.25);break;
      case 'upgrade':
        hit('gavel',.184,.87);hit('gavel',.137,1.17,.104);
        tune('yangqin',[0,4,7,14,16,19],.176,.057,.071);
        hit('gong',.099,1.22,.39,.22);break;
      case 'cash':
        money(3,1);tune('bell',[7,16],.148,.134,.17,key,.23);break;
      case 'rent':
        hit('stamp',.205,1.41);money(5,1);
        tune('yangqin',[4,7,12],.143,.123,.165,key,.29);
        tune('bell',[19],.149,0,.523,key,.27);break;
      case 'pay':
        hit('paper',.155,.95);money(4,-1);
        tune('ep',[12,7,2],.17,.128,.074,key,.235);
        hit('stamp',.274,.94,.48);hit('drum',.126,.74,.48,0,.18);break;
      case 'stamp':
        hit('paper',.188,1.4);hit('stamp',.334,.96,.086);
        hit('block',.133,.79,.121,.09);break;
      case 'hammer':
        hit('mallet',.302,jitter(),0,this.rail?-.13:.13,.159);
        this.rail=!this.rail;break;
      case 'tear':
        hit('gavel',.216,.82);hit('rubble',.305,1.04,.03);
        hit('block',.142,.62,.186,.24);hit('die',.157,.74,.322,-.28);break;
      case 'open':
        hit('gong',.164,1.23,0,0,.45);
        tune('lute',[0,4,7,12],.18,.091,.063,key,.28);
        tune('bell',[16,19],.136,.109,.374,key,.24);break;
      case 'negative':
        hit('drum',.168,.81);hit('wah',.184,rate(key-5),.048,-.16);
        hit('block',.106,.71,.429,.23);break;
      case 'news':
        hit('paper',.188,.86,0,-.29);hit('paper',.121,1.18,.091,.43);
        tune('horn',[7,5,11,12],.154,.097,.032,key,.143);break;
      case 'auction':
        hit('gavel',.29,1.17);hit('gavel',.33,.88,.174);
        hit('gong',.123,.91,.215);tune('horn',[4,8,11],.126,.012,.204,0,.22);break;
      case 'bid':
        hit('block',.192,.92);hit('die',.113,1.45,.028);
        tune('yangqin',[4,9],.153,.052,.021,0);break;
      case 'card':
        hit('paper',.171,1.12,0,-.37);
        hit('paper',.141,1.58,.073,.34);hit('die',.121,1.01,.164);
        tune('lute',[7,9,14],.099,.061,.035);break;
      case 'turn':
        hit('paper',.114,.88);tune('guitar',[2,7,12],.131,.069);break;
      case 'win':
        hit('drum',.21);hit('drum',.139,1.26,.182);
        tune('horn',[7,4,0,4,7,12],.172,.096,0,2);
        tune('yangqin',[12,16,19,21,24],.137,.065,.312,2);
        hit('gong',.129,1.18,.512);break;
      case 'lose':
        tune('horn',[9,7,4],.147,.139,0,0,.145);
        hit('wah',.171,.66,.414);hit('gong',.074,.63,.56);break;
    }
  }
  dispose(){
    if(this.closed)return;
    this.closed=true;
    globalThis.document?.removeEventListener('visibilitychange',this.visibility);
    globalThis.removeEventListener?.('pagehide',this.pageHide);
    globalThis.removeEventListener?.('pageshow',this.pageShow);
    globalThis.removeEventListener?.('focus',this.focus);
    if(globalThis.cancelIdleCallback)cancelIdleCallback(this.idle);else clearTimeout(this.idle);
    this.detachDevice();
    this.notify(false);
    this.onAudioDrop=this.onRecovery=null;
    this.bank={};
  }
}
