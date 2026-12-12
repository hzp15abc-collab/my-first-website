// Fixed step basketball simulation, independent of the renderer and wall clock.
// World in metres, positive Z faces the near sideline camera, hoop height 3.05 m.
import {roster} from './roster.js';

const RIM=12.42, LINE=6.75, PI=Math.PI;
const {hypot,abs,sin,cos,atan2,min,max,exp}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const dist=(a,b)=>hypot(b.x-a.x,b.z-a.z);
const arc=(a)=>abs(a.x)>=6.60||hypot(a.x,a.z+RIM)>=LINE;
const ang=(p,x,z)=>atan2(x-p.x,z-p.z);
function turn(p,a,k) {
  p.yaw+=atan2(sin(a-p.yaw),cos(a-p.yaw))*k;
}
// Each rating applies to the individual, not to their side.
//                    speed  finish  outside  disrupt  strength
const ratings=[
  [5.95,.83,.52,.94,.76], [6.48,.92,.46,.88,.78], [5.98,.78,.63,.86,.82],
  [5.36,.89,.39,.96,.96], [5.15,.98,.27,.96,1.05],
  [6.13,.83,.49,.92,.75], [6.26,.76,.62,.81,.76], [5.87,.91,.51,.97,.85],
  [5.36,.91,.36,.94,.97], [5.21,.96,.29,1.00,1.04]
];
const spots=[[-6.95,-12.42],[-4.98,-7.44],[0,-5.39],[4.98,-7.44],[6.95,-12.42]];
const roles=[[-.12,7.55],[-5.75,4.25],[5.86,3.7],[-3,1.25],[2.45,2.6]];
const asDir=(x=0,z=0)=>{
  const l=hypot(x,z)||1;
  return {x:x/l,z:z/l};
};
const makePlayer=(id,team,idx,slot)=>{
  const [speed,finish,outside,defense,power]=ratings[id];
  return {id,team,idx,slot,height:roster[id].height,speed,finish,outside,defense,power,
    x:0,z:0,vx:0,vz:0,yaw:0,jump:0,phase:0,action:'idle',anim:null,hasBall:false,stamina:1,
    hand:1,beat:.5,dribbling:false,hold:0,cool:0,delay:0,stun:0,dash:0,dx:0,dz:0,guard:-1};
};
const ratingStats=()=>({pts:0,fga:0,fgm:0,threeA:0,threeM:0,ast:0,reb:0,stl:0,blk:0,tov:0});
function play(p,act,duration,lift=0,trigger=0,extra={}) {
  p.action=act; p.phase=0; p.jump=0;
  p.anim={duration,lift,trigger,...extra};
}
function stop(p) { p.anim=null;p.phase=0;p.jump=0;p.action='idle' }

export class Game {
  constructor({mode='1v1',home=[],away=[],difficulty=1,seed=7,auto=false}={}) {
    this.mode=mode;this.difficulty=clamp(difficulty,0,2);this.seed=seed>>>0;this.auto=auto;
    this.three=mode==='three';this.training=mode==='training';this.solo=this.three||this.training;
    this.clutch=mode==='clutch';this.full=this.clutch||mode==='5v5';
    const n=this.n=this.clutch?clamp(home.length||5,1,5):this.full?5:mode==='3v3'?3:1;
    this.players=[];this.ball={x:0,y:.12,z:0};this.owner=-1;this.control=0;
    for(let team=0;team<(this.solo?1:2);team++){
      const list=team?away:home;
      for(let i=0;i<n;i++){
        const id=list[i]??(team*5+i);
        this.players.push(makePlayer(id,team,this.players.length,i));
      }
    }
    this.stats=this.players.map(ratingStats);
    this.scout=[null,null];
    this.winner=-1;this.done=false;this.events=[];this.time=0;this.liveTime=0;
    this.period=this.clutch?4:1;this.ot=false;this.targetZ=-RIM;this.charge=-1;
    this.clock=this.clutch?24:this.three?60:this.full?120:0;
    this.maxShot=this.full?24:this.solo?0:12;this.shotClock=this.maxShot;
    this.score=this.clutch?[68,70]:[0,0];this.goal=this.full||this.solo?0:11;
    this.possession=0;this.offense=0;this.dead=0;this.needClear=false;this.held=0;
    this.lastShot=null;this.flight=null;this.screen=null;this.assist=null;this.lastPass=null;
    this.lastSqueak=0;this.lastTip=-1;this.aiNext=.6;this.left=25;
    this.input={x:0,z:0};this.facing={x:0,z:-1};
    this._reset(0,true);
  }

  rand() {
    this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;
    return this.seed/4294967296;
  }
  _event(type,player=this.owner,text='',pts=0,style='') {
    const p=this.players[player];
    this.events.push({type,team:p?.team??this.offense,player,pts,text,style});
    if(this.events.length>96)this.events.splice(0,48);
  }
  _tip(text) {
    if(this.time-this.lastTip<.8)return;
    this._event('tip',this.control,text);this.lastTip=this.time;
  }
  _distance(p) {return hypot(p.x,p.z-this.targetZ)}
  _nearest(p,team,skip=-1) {
    let best=null,d=Infinity;
    for(const q of this.players)if(q.team===team&&q.idx!==skip) {
      const l=dist(p,q);if(l<d){best=q;d=l}
    }
    return best;
  }
  _free(p){
    const q=this._nearest(p,1-p.team);
    return q?dist(q,p):10;
  }
  _cancel(){
    const p=this.players[this.owner];
    if(p?.action==='gather') stop(p);
    this.held=0;this.charge=-1;
  }
  _drop() {
    const p=this.players[this.owner];
    if(p) p.hasBall=false;
    this._cancel();this.owner=-1;this.possession++;
  }
  _take(p,kind) {
    const change=this.offense!==p.team;
    this._drop();this.flight=null;this.owner=p.idx;p.hasBall=true;
    this.offense=p.team;this.targetZ=this.full&&p.team===1?RIM:-RIM;
    p.hold=0;p.beat=.5;p.stun=0;p.dash=0;p.delay=0;
    p.hand=1;
    p.incoming=kind==='reset'?null:{...this.ball};
    if(p.action!=='rebound'||p.phase<.4)stop(p);
    if(!p.anim)p.action='dribble';
    if(change||kind==='reset'){
      this.assist=null;this.lastPass=null;this.screen=null;this.attackTime=0;
      this.shotClock=this.maxShot;
      this.needClear=!this.full&&!this.solo&&kind!=='reset'&&!arc(p);
      if(this.needClear&&p.team===0)this._event('tip',p.idx,'换攻 · 先运出三分线');
      this.cutSlot=this.n===1?0:1+Math.floor(this.rand()*(this.n-1));
      this.cutSign=this.rand()>.5?1:-1;
      this.control=p.team===0?p.idx:this._nearest(p,0).idx;
      this._match();
    }else {
      if(!p.team)this.control=p.idx;
      if(kind==='rebound'){
        this.shotClock=this.full?14:this.maxShot;this.attackTime=0;
        this.assist=null;this.screen=null;
      }
    }
    this.aiNext=.36+this.rand()*.36;this.aiAim=0;this.aiLane=this.rand()>.5?1:-1;
    this._stick(p,0);
  }
  _match() {
    const n=this.n;
    // Match the nearest free defender, starting with the ball-handler.
    const offense=this.players.filter(q=>q.team===this.offense).sort((a,b)=>+(b.idx===this.owner)-+(a.idx===this.owner));
    const available=this.players.filter(q=>q.team!==this.offense);
    for(const p of offense){
      if(!available.length)break;
      let best=0;
      for(let i=1;i<available.length;i++)if(dist(available[i],p)<dist(available[best],p))best=i;
      available.splice(best,1)[0].guard=p.idx;
    }
  }
  _reset(team,front=false) {
    this.dead=0; this.flight=null;this.waiting='';this._drop();
    const sz=team&&this.full?1:-1;
    const handler=this.players[team*this.n];
    const back=this.full&&!front;
    for(const p of this.players){
      stop(p);p.vx=p.vz=p.stun=p.cool=p.dash=p.delay=0; p.tried=false; p.lastDrive=-10;
      const o=p.team===team;
      let [x,z]=roles[p.slot];
      if(this.n===3&&p.slot===2){x=3.5;z=2.5}
      if(back){
        x=[0,-4.7,4.7,-3,3][p.slot];z=[24,19.2,18,14,13][p.slot];
      }
      if(!o){
        x*=back?.83:.86;z-=back?4:1.65;
      }
      p.x=p.slot===0?0:x;p.z=sz*(RIM-z);
      p.yaw=sz*(o?-1:1)>0?PI:0;
    }
    if(this.three){
      const [x,z]=spots[min(4,Math.floor(this.stats[0].fga/5))];
      handler.x=x;handler.z=z;handler.yaw=ang(handler,0,-RIM);
    }
    this._take(handler,'reset');
    this._stick(handler,0);
  }
  _end() {
    this.done=true;this.winner=this.solo?0:this.score[0]===this.score[1]?-1:+(this.score[1]>this.score[0]);
    this._drop();this.flight=null;this._event('whistle',this.control,'完场');
  }
  _periodEnd() {
    if(this.three||this.period>=4&&this.score[0]!==this.score[1]) {this._end();return}
    this._drop();this.flight=null;this.dead=1.05;
    if(this.period>=4){
      this.ot=true;this.period=5;this.clock=30;
      this._event('whistle',this.control,'加时赛 · 先进球赢');
    }else{
      this.period++;this.clock=120;
      this._event('whistle',this.control,'第 '+this.period+' 节');
    }
    for(const p of this.players)p.stamina=min(1,p.stamina+.5);
    this.waiting='period';this.nextTeam=this.period===2||this.period===3?1:0;
  }
  _dead(dt,team,kind='reset'){
    this._drop();this.flight=null;this.dead=dt;this.nextTeam=team;this.waiting=kind;
    this.dropV=-2.2;
  }
  _wait(dt){
    this.dead-=dt;
    if(this.waiting==='basket'){
      const b=this.ball;this.dropV-=9.81*dt;b.y+=this.dropV*dt;
      if(b.y<.12){b.y=.12;this.dropV*=-.46;this._event('bounce',this.lastShot.player)}
    }
    for(const p of this.players){
      if(p.anim)this._animate(p,dt);
      p.vx*=.8;p.vz*=.8;
    }
    if(this.dead>1e-6||this.done)return;
    this.dead=0;
    if(this.waiting==='finish'||this.waiting==='basket'&&!this.solo&&(this.ot||!this.full&&max(...this.score)>=11)
      ||this.three&&this.left===0){this._end();return}
    if((this.full||this.three)&&this.clock<=0&&this.waiting!=='period'){this._periodEnd();return}
    if(this.training){
      this._take(this.players[0],'reset');
      return;
    }
    this._reset(this.nextTeam,this.waiting==='period');
  }
  _canHandle(p) {
    return !!p&&p.hasBall&&!this.dead&&!this.done&&(!p.anim||p.action==='cross'&&p.phase>.24||p.action==='rebound'&&p.phase>.72);
  }

  // Pass selection is projected onto the caller-supplied world direction.
  // With no swipe, favour open shooters, rollers and forward outlets.
  passTarget(dir={}) {
    const p=this.players[this.owner];if(!p||this.n===1)return -1;
    const magnitude=hypot(dir.x||0,dir.z||0);
    let best=-Infinity,target=-1;
    for(const q of this.players)if(q.team===p.team&&q!==p) {
      const l=dist(p,q)||1,d=this._distance(q);
      const ray=magnitude?((q.x-p.x)*dir.x+(q.z-p.z)*dir.z)/magnitude/l:0;
      const rank=ray*13+min(2.7,this._free(q))*.75-min(10,d)*.12-l*.06
        +(d<2.5?.9:0)+(q.idx===this.screen?.idx&&this.screen?.roll?1.7:0)
        +(this.needClear&&arc(q)?4:0)-(q.idx===this.lastPass?.idx&&this.time-this.lastPass.t<1?.7:0);
      if(rank>best){target=q.idx;best=rank}
    }
    return target;
  }
  _pass(p,to) {
    const q=this.players[to];if(!q||q.team!==p.team||q===p)return false;
    play(p,'pass',.39,0,1/3,{to});p.dash=0;return true;
  }
  _drive(p,input) {
    if(p.cool>0||p.stamina<.1)return false;
    const d=hypot(input.x||0,input.z||0)>.1?asDir(input.x,input.z):asDir(-p.x,this.targetZ-p.z);
    p.lastDrive=this.time;p.hand*=-1;p.dx=d.x;p.dz=d.z;p.dash=.39;p.cool=1.14;p.stamina=max(0,p.stamina-.22);
    play(p,'cross',.36);this._event('cross',p.idx);this._event('squeak',p.idx);
    for(const q of this.players)if(q.team!==p.team&&dist(p,q)<1.52&&q.jump<.1){
      if(q.idx!==this.control||this.auto){
        if(this.rand()<.44+max(0,p.speed-5)*.16)q.stun=.24;
      }
    }
    return true;
  }
  _screen(p,side=0) {
    if(this.n===1||this.screen&&this.screen.t<1)return false;
    let q=null,best=-1e9;
    for(const a of this.players)if(a.team===p.team&&p!==a){
      const rank=a.power*7-dist(a,p)*.17;
      if(rank>best){best=rank;q=a}
    }
    if(!q)return false;
    this.screen={idx:q.idx,for:p.idx,x:clamp(p.x+(side?Math.sign(side):p.x>0?-1:1)*.64,-6.8,6.8),z:p.z+Math.sign(this.targetZ)*1.08,t:0,hold:0,set:false,roll:false};
    return true;
  }
  _steal(p) {
    const q=this.players[this.owner];
    if(!q||q.team===p.team||p.cool>0||p.anim)return false;
    play(p,'steal',.43,0,.29,{against:q.idx});
    p.cool=.94;p.yaw=ang(p,q.x,q.z);p.stamina=max(0,p.stamina-.09);
    return true;
  }
  _block(p) {
    if(p.anim||p.cool>.75)return false;
    play(p,'block',.67,.53+.12*p.power);p.cool=.78;p.stamina=max(0,p.stamina-.09);return true;
  }
  _jumpForBoard(p){
    if(p.anim&&p.action!=='defend')return false;
    play(p,'rebound',.58,.51+.12*p.power);return true;
  }
  _fake(p){
    play(p,'fake',.4);this._event('fake',p.idx);
    const q=this._nearest(p,1-p.team);
    if(q&&dist(q,p)<1.7&&(this.auto||q.idx!==this.control)&&this.rand()<.65-.15*this.difficulty)this._block(q);
    return true;
  }
  action(name,data={}) {
    if(name==='cancel'){this._cancel();return true}
    if(this.done||this.dead>0)return false;
    const p=this.players[this.control];
    if(name==='switch'&&this.n>1&&this.offense===1) {
      const b=this.players[this.owner]||this.ball;
      const q=this._nearest(b,0,this.control);
      if(q){this.control=q.idx;this._event('switch',q.idx);return true}
    }
    if(name==='block'){
      if(this.flight?.kind==='loose')return this._jumpForBoard(p);
      return this.offense===1&&this._block(p);
    }
    if(name==='steal')return this.offense===1&&this._steal(p);
    if(name==='shootEnd'){
      if(this.charge<0||!p.hasBall)return false;
      const meter=this.charge,time=this.held;
      this._cancel();
      // A quick tap on easy can start a fast break instead of throwing
      // from your own paint. Holding the shot always overrides this help.
      if(time<.13&&this.full&&this.difficulty===0&&this.n>1&&this.clock>2&&this.shotClock>2&&this._distance(p)>10.3){
        const target=this.passTarget({x:0,z:-1});
        if(target>=0&&this.players[target].z<p.z-1.4){
          this._tip('快攻 · 传给前场队友');
          return this._pass(p,target);
        }
      }
      if(time<.13)return this._shoot(p,.53);
      return this._shoot(p,meter);
    }
    if(!this._canHandle(p))return false;
    if(name==='shootStart'){
      if(this.needClear){this._tip('先运出三分线');return false}
      p.dash=0;this.charge=0;this.held=0;play(p,'gather',1);return true;
    }
    if(this.three)return false;
    if(name==='drive')return this._drive(p,hypot(data.x||0,data.z||0)>.1?data:this.input);
    if(name==='pass')return this.n===1?this._fake(p):this._pass(p,this.passTarget(data));
    if(name==='screen')return this._screen(p,data.x);
    if(name==='fake')return this._fake(p);
    return false;
  }
  _shoot(p,meter) {
    if(this.needClear||!p.hasBall)return false;
    p.dash=0;
    const d=this._distance(p),atRim=d<2.32;
    const powerDunk=this.time-p.lastDrive<.95||p.id===4||p.id===9;
    const slam=d<1.74&&p.stamina>.12&&(powerDunk||this.rand()<(p.power-.61)*1.45);
    const style=slam?'dunk':atRim?'layup':'shoot';
    const lift=slam?3.3-p.height-.43:atRim?.58:.34;
    const deep=hypot(p.x,p.z-this.targetZ)>=LINE||abs(p.x)>=6.6;
    const points=this.three?(this.left%5===1?2:1):this.full||this.training?(deep?3:2):(deep?2:1);
    play(p,style,atRim?.85:.68,lift,atRim?.5:.47,{meter,points,deep,d,fromX:p.x,fromZ:p.z});
    return true;
  }
  _contest(p){
    if(this.solo)return 0;
    const dir=asDir(-p.x,this.targetZ-p.z);
    let c=0;
    for(const q of this.players)if(q.team!==p.team){
      const l=dist(p,q)||1,dot=((q.x-p.x)*dir.x+(q.z-p.z)*dir.z)/l;
      const raised=q.action==='block'?q.jump/.64:0;
      const cover=clamp((2.05-l)/1.52)*clamp(.61+.4*dot,.12,1);
      const base=q.action==='steal'||q.stun>0?.17:.54;
      c+=cover*(base+.83*raised)*q.defense;
    }
    return clamp(c);
  }
  _release(p,a) {
    const d=a.d,meter=a.meter,contest=this._contest(p);
    const quality=clamp(1-max(0,abs(meter-.75)-.062)*1.88);
    const base=d<2.32?p.action==='dunk'?.995:p.finish:d<6.75?mix(p.finish-.075,p.outside+.063,clamp((d-2.32)/4.43)):p.outside;
    const assist=this.assist&&this.assist.to===p.idx&&this.time-this.assist.t<3;
    const setup=assist?(this.players[this.assist.from].id===0?.09:.045):0;
    const help=p.team===0&&!this.auto?(this.difficulty===0?.165:.055):0;
    const timing=d<2.32?.07*quality-.03:.60*quality-.35;
    const chance=clamp(base+timing+setup+help-.065*(1-p.stamina)
      -contest*(p.action==='dunk'?.29:.58)-max(0,d-7.2)*.131,.025,.985);
    const make=this.rand()<chance;
    const rec=this.lastShot={player:p.idx,quality,meter,contest,points:a.points,style:p.action,distance:d,
      made:false,chance,deep:a.deep,assister:assist?this.assist.from:-1,at:this.time};
    const stat=this.stats[p.idx];stat.fga++;if(a.deep)stat.threeA++;
    const prev=this.scout[p.team],spot={x:a.fromX,z:a.fromZ};
    // Repeated long shots from the same patch invite a closer mark.
    // A drive, kick-out or step to the side opens space again.
    this.scout[p.team]=a.deep?{...spot,n:prev&&dist(prev,spot)<2.2?prev.n+1:1}:null;
    if(this.three)this.left--;
    this._drop();this._event('shoot',p.idx,'',a.points,p.action);
    const dur=p.action==='dunk'?.139:p.action==='layup'?.57:clamp(.68+d*.054,.75,2.2);
    const o=this.rand()*PI*2,r=make?.042:.222;
    const bank=p.action==='layup'&&this.rand()<.66;
    const end={x:r*cos(o),z:this.targetZ+r*sin(o),y:make?3.05:3.153};
    const to=bank?{x:Math.sign(p.x)*.23,z:this.targetZ+Math.sign(this.targetZ)*.263,y:3.43}:end;
    this.flight={kind:'shot',start:{...this.ball},elapsed:0,dur:bank?dur*.70:dur,to,bank,end,make,rec,shooter:p.idx};
  }
  _releasePass(p,a){
    const q=this.players[a.to],d=dist(p,q);
    this._drop();
    this._event('pass',p.idx);
    this.flight={kind:'pass',start:{...this.ball},elapsed:0,dur:clamp(d/15,.2,.9),to:q,from:p.idx,
      checked:0};
    this.lastPass={idx:p.idx,t:this.time};
  }
  _trySteal(p,a){
    const q=this.players[a.against];
    if(!q?.hasBall||q.jump>.06||q.action==='rebound'||q.action==='cross'||dist(p,q)>1.67)return;
    const close=clamp((1.72-dist(p,q))/.92);
    const prob=(.27+.31*close+(.95-this.ball.y)*.28)*p.defense;
    if(dist(p,this.ball)<1.64&&this.rand()<prob){
      this.stats[p.idx].stl++;this.stats[q.idx].tov++;
      stop(q);q.stun=.34;this._collect(p,'steal');
    }else p.stun=.21;
  }
  _collect(p,kind){
    const d=dist(p,this.ball);
    if(d>.61){
      // A steal first dislodges the ball. The interceptor only becomes
      // the holder after it has travelled into reach.
      this._drop();
      this.flight={kind:'pickup',start:{...this.ball},to:p,elapsed:0,dur:clamp(d/12,.075,.24),cause:kind};
    }else{
      this._take(p,kind);this._event(kind,p.idx);
    }
  }
  _animate(p,dt) {
    const a=p.anim;if(!a)return;
    if(p.action==='gather'){
      p.phase=this.charge;
      if(!p.hasBall)stop(p);
      return;
    }
    p.phase=clamp(p.phase+dt/a.duration);
    p.jump=a.lift*sin(PI*p.phase);
    if(a.trigger&&p.phase>=a.trigger){
      a.trigger=0;
      if(p.action==='steal')this._trySteal(p,a);
      else if(p.hasBall){
        this._stick(p,0);
        if(p.action==='pass')this._releasePass(p,a);else this._release(p,a);
      }
    }
    if(p.phase>=.99999)stop(p);
  }
  // Ball stays in the moving local hand frame during gather, drive and takeoff.
  _stick(p,dt){
    const b=this.ball,u=p.phase,ox=b.x,oy=b.y,oz=b.z;
    let x=-.32*p.hand,z=.30,y=1.12;
    if(['shoot','layup','dunk'].includes(p.action)){
      const s=clamp(u*2.12);
      x=-.13*p.hand;z=.30+.085*sin(s*PI);
      y=mix(p.height*.71,p.height+.43,s)+p.jump;
    }else if(p.action==='pass'||p.action==='gather'||p.action==='fake'){
      x=0;z=.34+(p.action==='pass'?u*.6:0);
      y=p.height*(p.action==='fake'?.63+.39*sin(u*PI):.65+.085*u);
    }else if(p.action==='rebound'){x=0;y=p.height+.04+p.jump}
    else{
      const speed=hypot(p.vx,p.vz);
      p.beat+=dt*(1.64+.136*speed);
      if(p.beat>=1){p.beat%=1;this._event('bounce',p.idx)}
      y=.12+4*p.beat*(1-p.beat)*(p.action==='cross'?.72:1);
      if(p.action==='cross')x*=(-cos(PI*u));
    }
    b.x=p.x+cos(p.yaw)*x+sin(p.yaw)*z;b.z=p.z-sin(p.yaw)*x+cos(p.yaw)*z;b.y=y;
    if(p.incoming){
      const k=clamp(p.hold/.102);
      b.x=mix(p.incoming.x,b.x,k);b.y=mix(p.incoming.y,b.y,k);b.z=mix(p.incoming.z,b.z,k);
      if(k===1)p.incoming=null;
    }
    // A touch command may arrive while the dribble is at floor level.
    // Scoop it into the gather rather than teleporting it up to chest height.
    if(dt>0){
      const k=min(1,dt*11.6/(hypot(b.x-ox,b.y-oy,b.z-oz)||1));
      b.x=mix(ox,b.x,k);b.y=mix(oy,b.y,k);b.z=mix(oz,b.z,k);
    }
  }
  _score(f){
    const r=f.rec,idx=r.player,p=this.players[idx],stat=this.stats[idx];
    r.made=true;this.score[p.team]+=r.points;stat.pts+=r.points;stat.fgm++;
    if(r.deep)stat.threeM++;
    if(r.assister>=0)this.stats[r.assister].ast++;
    if(r.style==='dunk')this._event('dunk',idx,'',r.points,r.style);
    this._event('score',idx,'',r.points,r.style);this._event('net',idx);
    if(p.jump<.07)play(p,'celebrate',.67);
    this._dead(this.solo?.52:.85,this.solo?0:1-p.team,'basket');
  }
  _loose(by,block=false){
    const rec=this.lastShot;
    if(block){this.stats[by.idx].blk++;this._event('block',by.idx);rec.blocked=true}
    else this._event('rim',rec.player);
    this._event('miss',rec.player,'',0,rec.style);
    if(this.solo){this._dead(.45,0);return}
    if(this.full&&this.clock<=0){this._periodEnd();return}
    // Rebound projects out of the iron into a moving pack. Winner is
    // determined by positions at the catch, never selected on shot release.
    const b=this.ball,r=this.rand();
    const sign=Math.sign(this.targetZ),lateral=(this.rand()-.5)*(block?4.5:5.5);
    const to={x:clamp(b.x+lateral,-7.05,7.05),y:2.25,z:clamp(b.z-sign*(.65+2.3*r),-13.5,this.full?13.5:-.3)};
    this.flight={kind:'loose',start:{...b},elapsed:0,dur:block?.54:.71,to,block};
  }
  _advanceFlight(dt){
    const f=this.flight,b=this.ball;
    f.elapsed+=dt;
    const u=clamp(f.elapsed/f.dur),s=f.start,e=f.to;
    const pass=f.kind==='pass';
    if(f.kind==='pickup'){
      const k=u*min(1,max(.01,1-.42/(dist(s,e)||1)));
      b.x=mix(s.x,e.x,k);b.z=mix(s.z,e.z,k);
      b.y=mix(s.y,1.06+e.jump,u);
      if(u===1){this._take(e,f.cause);this._event(f.cause,e.idx)}
      return;
    }
    b.x=mix(s.x,e.x,u);b.z=mix(s.z,e.z,u);
    const endY=pass?e.height*.64:e.y;
    b.y=mix(s.y,endY,u)+.5*9.81*f.dur*f.dur*u*(1-u)*(pass?.62:1);
    if(pass){
      // Interceptions can only happen on a line actually crossed by a defender.
      if(u>.11&&u<.93&&b.y<2.25)for(const q of this.players) {
        if(q.team===this.offense||q.stun>0||f.checked&(1<<q.idx))continue;
        const extended=q.action==='steal'||q.action==='block';
        if(dist(q,b)>(extended?.79:.41))continue;
        f.checked|=1<<q.idx;
        if(this.rand()<(extended?.88:.22)*q.defense){
          this.stats[q.idx].stl++;this.stats[f.from].tov++;this._collect(q,'steal');return;
        }
      }
      if(u===1){
        this.assist={from:f.from,to:e.idx,t:this.time};
        this._take(e,'pass');
      }
    }else if(f.kind==='loose'){
      if(u<1)return;
      let best=null,value=Infinity;
      for(const p of this.players){
        const v=dist(p,b)-p.jump-(p.height-1.8)*.55-.22*p.power+this.rand()*.27-(p.id===3?.115:0);
        if(v<value){best=p;value=v}
      }
      if(dist(best,b)>.95&&e.y>.9) {
        this.flight={...f,start:{...b},elapsed:0,dur:.48,to:{x:b.x,y:.12,z:b.z}};
        return;
      }
      if(e.y<.9)this._event('bounce',best.idx);
      this.stats[best.idx].reb++;this._collect(best,'rebound');
    }else if(f.kind==='shot'){
      if(!f.banked&&u<.37)for(const q of this.players)if(q.team!==this.offense&&q.action==='block'){
        const d=dist(q,b);
        if(q.jump<.27||d>.74)continue;
        f.reach??={};
        // Keep one reach percentile per defender for the entire flight.
        f.reach[q.idx]??=this.rand();
        const reach=clamp((q.height+.64+q.jump-b.y)/.26);
        const near=clamp((.74-d)/.39);
        if(f.reach[q.idx]<reach*near){
          this._loose(q,true);return;
        }
      }
      if(u<1)return;
      if(f.bank&&!f.banked){
        this._event('board',f.shooter);
        this.flight={...f,banked:true,to:f.end,start:{...b},elapsed:0,dur:.215};
      }else if(f.make)this._score(f);
      else this._loose(this.players[f.shooter]);
    }
  }
  _brain(p){
    const d=this._distance(p),sign=Math.sign(this.targetZ),def=this._nearest(p,1-p.team);
    const space=def?dist(p,def):10,level=p.team===1?this.difficulty:1;
    if(!this._canHandle(p)||this.needClear)return;
    if(this.solo){
      if(p.hold>.74)this._shoot(p,.48+.5*this.rand());
      return;
    }
    const urgent=this.shotClock<1.32||this.full&&this.clock<1.32;
    if(this.aiNext>0&&!urgent)return;
    this.aiNext=.34+this.rand()*.37;
    const meter=.75+(this.rand()-.5)*[.84,.6,.375][level];
    const corner=abs(p.x)>=6.6;
    const wing=p.outside>.57||d<7.61&&this.rand()<p.outside*.92;
    const range=corner||d>=LINE&&d<7.7;
    const pressured=space<1.35,open=space>1.78;
    const late=this.shotClock<this.maxShot*.53||p.hold>4.5;
    const takeThree=this.full&&this.clock<6&&this.score[p.team]+2<this.score[1-p.team]&&this.score[p.team]+4>=this.score[1-p.team];
    if(urgent||d<2.18&&p.hold>.2||!takeThree&&d<4&&open
       ||range&&(wing&&this.rand()<(open?.84:.38)||late||takeThree)
       ||d>=2.32&&d<6.3&&p.hold>.45&&this.rand()<(open?.6:.16)
       ||d<7.3&&late&&(open||this.rand()<.5)){
      this._shoot(p,meter);return;
    }
    if(this.n>1){
      const q=this.players[this.passTarget()];
      const openSpace=q?this._free(q):0;
      if(q){
        const to=this._distance(q),roll=this.screen?.idx===q.idx&&this.screen.roll;
        const outlet=d>9&&to<d-2;
        if(dist(q,p)<14&&to<d+4&&(
          takeThree&&(to>LINE||abs(q.x)>6.6)&&to<8.4
          ||outlet&&this.rand()<.58||roll&&openSpace>1.3
          ||to<2.65&&openSpace>1.12
          ||pressured&&openSpace>space+.18&&this.rand()<.57
          ||p.hold>1.5&&openSpace>space&&this.rand()<.37)){
          this._pass(p,q.idx);return;
        }
      }
      if(d<9&&d>4.5&&pressured&&!this.screen&&this.rand()<.46)this._screen(p);
    }
    if(space<2.4&&p.cool<=0&&d>2.25){
      const line=asDir(-p.x,this.targetZ-p.z);
      if(abs(p.x)>4.5)this.aiLane=-Math.sign(p.x)*-sign;
      const bias=this.aiLane*(space<1.5?.92:.55);
      this._drive(p,{x:line.x-line.z*bias,z:line.z+line.x*bias});
      this.aiLane*=-1;
    }else if(pressured&&d<6.3&&this.rand()<.19)this._fake(p);
  }
  _to(p,x,z,speed=1) {
    const dx=x-p.x,dz=z-p.z,k=speed/max(1.05,hypot(dx,dz));
    return {x:dx*k,z:dz*k};
  }
  _rollScreen(dt) {
    const s=this.screen;if(!s)return;
    s.t+=dt;
    if(s.t>4.2||s.idx===this.owner||this.players[s.idx].team!==this.offense){this.screen=null;return}
    const p=this.players[s.idx];
    if(!s.set&&dist(s,p)<.52){
      s.set=true;this._event('screen',p.idx);p.vx=p.vz=0;
    }
    if(s.set)s.hold+=dt;
    if(s.hold>1||s.t>2.85)s.roll=true;
    if(s.set&&!s.roll){
      for(const q of this.players)if(q.team!==p.team&&dist(p,q)<.92&&q.jump<.1)q.stun=.10;
    }
  }
  _spacing(p,carrier) {
    const sign=Math.sign(this.targetZ),s=this.screen;
    if(s&&s.idx===p.idx){
      if(s.roll)return this._to(p,Math.sign(s.x||1)*1.08,this.targetZ-sign*.83);
      if(s.set){p.action='screen';return this._to(p,p.x,p.z)}
      return this._to(p,s.x,s.z);
    }
    const slot=p.slot===0&&carrier?.slot?carrier.slot:p.slot;
    let [x,off]=roles[slot];
    if(this.n===3&&slot===2){x=4.2;off=2.1}
    if(slot===1||slot===2){
      if(p.outside>.47&&this._distance(carrier)<8){x=Math.sign(x)*6.68;off=2.85}
    }
    const phase=this.attackTime%6.5;
    if(this._distance(carrier)<10&&p.slot===this.cutSlot&&!s&&phase>1.3&&phase<4.25){
      const progress=(phase-1.3)/2.95;
      x=this.cutSign*(progress-.5)*6;off=1.28+1.88*abs(2*progress-1);
    }
    if(this.full&&this._distance(carrier)>12){
      off=max(off,this._distance(carrier)-[4.9,7.8,7.5,8.6,6.9][slot]);
      if(slot===0)x=-3.2;
    }
    return this._to(p,x,this.targetZ-sign*off,.99);
  }
  _defend(p,carrier,isPlayer) {
    let mark=this.players[p.guard]||carrier;
    if(!mark)return this._to(p,p.x,p.z);
    const sign=Math.sign(this.targetZ),owner=carrier.hasBall;
    const skill=p.team===1?this.difficulty:1;
    const isClose=dist(p,carrier)<1.72;
    const scout=this.scout[carrier.team];
    const closing=scout&&skill>0&&dist(scout,carrier)<1.8?clamp((scout.n-1)*.5):0;
    if(owner&&isClose&&!isPlayer&&!p.anim&&p.cool<=0){
      const shooting=carrier.anim&&['shoot','layup','dunk'].includes(carrier.action);
      if(shooting&&carrier.phase>.035&&carrier.phase<.29&&!p.tried){
        p.tried=true;
        if(this.rand()<[.105,.325,.62][skill]+closing*.2)this._block(p);
      }
      if(!shooting){
        p.tried=false;
        if(carrier.hold>.68&&p.delay<=0&&dist(p,carrier)<1.36&&carrier.action==='dribble'){
          p.delay=1.25+this.rand()*.55;
          if(this.rand()<[.045,.19,.39][skill])this._steal(p);
        }
      }
    }
    if(owner&&mark!==carrier&&this._distance(carrier)<3.5&&this._distance(mark)>3
      &&(p.power>.91||this._distance(p)<3)&&dist(p,carrier)<4.35)mark=carrier;
    const isBall=mark===carrier;
    const l=this._distance(mark);
    const v=asDir(-mark.x,this.targetZ-mark.z);
    const gap=isBall?[1.57,1.25,1.06][skill]-closing*.42:1.32;
    let x=mark.x+v.x*gap,z=mark.z+v.z*gap;
    if(l<1.6){x=mark.x*.27;z=this.targetZ-sign*.27}
    else if(l>8.2){x*=.82;z+=sign*min(2.1,(l-8.2)*.4)}
    if(isBall&&l<8){x+=mark.vx*.11*skill;z+=mark.vz*.09*skill}
    return this._to(p,x,z,isPlayer?.85:[.83,.99,1.03][skill]);
  }
  _wish(p,input,dt){
    const user=p.idx===this.control&&!this.auto;
    const manual=user&&hypot(input.x,input.z)>.055;
    const f=this.flight,sign=Math.sign(this.targetZ);
    const carrier=this.players[this.owner]||(f?.kind==='pass'?f.to:null);
    if(p.stun>0||p.action==='pass'||p.action==='shoot'||p.action==='gather'||p.action==='fake'||this.three)return {x:0,z:0};
    if((p.action==='dunk'||p.action==='layup')&&p.anim){
      const a=p.anim,h=clamp(p.phase*2),d=max(.001,a.d),len=(p.action==='dunk'?.36:.69);
      const k=mix(1,min(1,len/d),sin(h*PI*.5));
      p.x=a.fromX*k;p.z=this.targetZ+(a.fromZ-this.targetZ)*k;
      p.vx=p.vz=0;return {x:0,z:0};
    }
    if(p.dash>0)return {x:p.dx*1.54,z:p.dz*1.54};
    if(f?.kind==='loose'&&f.dur-f.elapsed<.32&&dist(p,f.to)<1.7&&p.jump===0&&f.to.y>1)
      this._jumpForBoard(p);
    if(manual)return input;
    if(f?.kind==='loose'||f?.kind==='shot'){
      const spot=f.kind==='loose'?f.to:{x:(p.slot%2?1:-1)*.92,z:this.targetZ-sign*1.25};
      if(dist(p,spot)<5.3||p.power>.89||this.n===1||user)
        return this._to(p,spot.x,spot.z,.97);
      return {x:0,z:0};
    }
    if(p.hasBall){
      if(this.needClear){
        const u=asDir(p.x*.66,1.2+max(0,p.z+RIM));
        return this._to(p,u.x*7.55,-RIM+u.z*7.55);
      }
      if(user){
        if(this.full&&this.difficulty===0&&p.hold>.32&&this._distance(p)>7.65)
          return this._to(p,clamp(p.x,-2.2,2.2),this.targetZ+7.35,.93);
        return {x:0,z:0};
      }
      const d=this._distance(p);
      if(this.solo)return {x:0,z:0};
      if(d>8.08&&this.full)return this._to(p,this.aiLane*1.2,this.targetZ-sign*6,.92);
      if(this.screen&&!this.screen.roll&&this.screen.for===p.idx&&this.screen.t<1.75){
        const s=this.screen;
        return this._to(p,s.x+Math.sign(s.x-p.x||1)*.83,s.z-sign*(s.set?-1.37:1.03),s.set?.88:.3);
      }
      const bias=this.aiLane*min(1.65,max(.14,d*.24));
      if(d>6.84&&d<7.75&&p.hold<.82)return this._to(p,bias,p.z,.12);
      return this._to(p,bias,this.targetZ-sign*.51,.84);
    }
    if(p.team===this.offense){
      if(f?.kind==='pass'&&p===f.to)return {x:0,z:0};
      return carrier?this._spacing(p,carrier):{x:0,z:0};
    }
    return carrier?this._defend(p,carrier,user):{x:0,z:0};
  }
  _move(p,input,dt){
    p.stun=max(0,p.stun-dt);p.cool=max(0,p.cool-dt);p.dash=max(0,p.dash-dt);p.delay=max(0,p.delay-dt);
    if(p.hasBall)p.hold+=dt;
    if(p.action==='screen'&&!p.anim)p.action='idle';
    const w=this._wish(p,input,dt),l=hypot(w.x,w.z);
    const pace=p.speed*(.85+.15*p.stamina)*(p.action==='steal'?.39:p.action==='block'?.34:1);
    const rate=1-exp(-(p.dash>0?25:p.stun>0?14:l>.01?13:22)*dt);
    if(l>.7&&(p.vx*w.x+p.vz*w.z)<-1.85&&this.time-this.lastSqueak>.62){
      this._event('squeak',p.idx);this.lastSqueak=this.time;
    }
    p.vx=mix(p.vx,w.x*pace,rate);p.vz=mix(p.vz,w.z*pace,rate);
    p.x+=p.vx*dt;p.z+=p.vz*dt;
    p.stamina=clamp(p.stamina+dt*(l<.3?.095:l>1.06?-.08:.017));
    const speed=hypot(p.vx,p.vz);
    if(!p.anim&&p.action!=='screen'){
      p.action=p.hasBall?'dribble':p.team!==this.offense&&speed<3.7?'defend':speed>.28?'run':'idle';
      p.phase=(p.phase+dt*speed*.42)%1;
    }
    let aim;
    if(p.action==='pass'&&p.anim){
      const q=this.players[p.anim.to];aim=ang(p,q.x,q.z);
    }
    else if(['gather','shoot','layup','dunk','fake'].includes(p.action))aim=ang(p,0,this.targetZ);
    else if(speed>2.65&&p.action!=='defend')aim=atan2(p.vx,p.vz);
    else if(p.hasBall)aim=ang(p,0,this.targetZ);
    else aim=ang(p,this.ball.x,this.ball.z);
    turn(p,aim,1-exp(-18*dt));
  }
  _resolve(){
    // Symmetric body separation, while planted screens resist displacement.
    const all=this.players;
    for(let i=0;i<all.length;i++){
      const a=all[i];
      for(let j=i+1;j<all.length;j++){
        const b=all[j];
        const r=(a.dash>0||b.dash>0?.48:.665)+.13*(a.power+b.power-1.63);
        const dx=b.x-a.x,dz=b.z-a.z;
        if(abs(dx)>r||abs(dz)>r)continue;
        const d=hypot(dx,dz);if(d>=r)continue;
        const ax=d?dx/d:1,az=d?dz/d:0;
        const frozen=p=>p.action==='screen'||p.jump>.12||p.action==='gather';
        const k=frozen(a)===frozen(b)?Math.sqrt(b.power)/(Math.sqrt(a.power)+Math.sqrt(b.power)):frozen(a)?.02:.98;
        a.x-=ax*(r-d)*k;a.z-=az*(r-d)*k;
        b.x+=ax*(r-d)*(1-k);b.z+=az*(r-d)*(1-k);
      }
    }
    for(const p of all){
      p.x=clamp(p.x,-7.17,7.17);p.z=clamp(p.z,-13.58,this.full?13.58:-.33);
    }
  }
  step(dt,input={x:0,z:0}){
    if(this.done||dt<=0)return;
    this.time+=dt;
    if(this.dead>0){this._wait(dt);return}
    const x=input.x||0,z=input.z||0,k=1/max(1,hypot(x,z));
    this.input={x:x*k,z:z*k};
    this.liveTime+=dt;this.attackTime+=dt;
    const hasClock=this.full||this.three;
    if(hasClock)this.clock=max(0,this.clock-dt);
    if(this.clock<1e-7)this.clock=0;
    const released=this.flight?.kind==='shot';
    if(!released&&this.maxShot>0&&this.flight?.kind!=='loose'&&this.flight?.kind!=='pickup')this.shotClock=max(0,this.shotClock-dt);
    if(!released&&hasClock&&this.clock<=0){this._periodEnd();return}
    if(this.maxShot>0&&this.shotClock<=1e-7&&!released&&this.flight?.kind!=='loose'&&this.flight?.kind!=='pickup'){
      if(this.owner>=0)this.stats[this.owner].tov++;
      this._event('whistle',this.owner,'进攻时间到 · 交换球权');this._dead(.74,1-this.offense);return;
    }
    if(this.charge>=0){
      this.held+=dt;this.charge=clamp(this.held/.8);
      if(this.held>=1)this.action('shootEnd');
    }
    const carrier=this.players[this.owner];
    if(carrier){
      if(this.needClear&&arc(carrier)){
        this.needClear=false;this._event('tip',carrier.idx,'已出线 · 可以进攻');
      }
      this.aiNext-=dt;
      if(this.auto||carrier.team===1)this._brain(carrier);
    }
    this._rollScreen(dt);
    for(const p of this.players)this._move(p,this.input,dt);
    this._resolve();
    for(const p of this.players)if(p.anim)this._animate(p,dt);
    if(this.flight)this._advanceFlight(dt);
    else if(this.owner>=0)this._stick(this.players[this.owner],dt);
  }
}
