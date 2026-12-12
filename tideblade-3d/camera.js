// Local right and down on the stick map to the camera's horizontal plane.
const {sin,cos,min,max,hypot,exp,atan2}=Math;
export function axes(x,z,yaw){
  const m=max(1,hypot(x,z)),c=cos(yaw),s=sin(yaw);
  return {x:(x*c+z*s)/m,z:(z*c-x*s)/m,yaw}
}
const clamp=(v,a,b)=>min(b,max(a,v)),wrap=a=>atan2(sin(a),cos(a));
const lerp=(a,b,d,k)=>a+(b-a)*(1-exp(-k*d));
export class Follow{
  constructor(cam,p){
    this.cam=cam;this.pitch=.36;this.yaw=this.goal=0;
    this.x=p.x;this.y=p.y;this.z=p.z;this.dist=5.1;this.manual=0;
    this.focus=0;this.jolt=0;
  }
  drag(dx,dy){
    this.goal-=dx;this.pitch=clamp(this.pitch+dy,.071,.91);this.manual=2.4
  }
  center(g){
    const aim=(g.mode==='story'&&g.pads[g.p.pad]!==g.main.at(-1))?g.nav:g.target||g.nav||g.gate;
    const yaw=aim?atan2(g.p.x-aim.x,g.p.z-aim.z):g.p.yaw;
    this.goal=this.yaw+wrap(yaw-this.yaw);this.pitch=.36;this.manual=.62
  }
  update(g,dt,keys={}){
    const {p}=g,c=this.cam;
    this.manual=max(0,this.manual-dt);
    const locked=g.target&&g.target.hp>0&&(keys.cannon||keys.sword);
    const boss=g.boss&&g.boss.hp>0&&g.boss.awake;
    const threat=locked?g.target:boss?g.boss:null;
    // Target assists only during attacks or a duel. Never rotate from the strafe vector.
    const crossing=g.mode==='story'&&g.pads[p.pad]!==g.main.at(-1);
    if(threat&&!this.manual&&!crossing&&p.ground){
      const d=hypot(threat.z-p.z,threat.x-p.x);
      if(d>(threat.kind==='boss'?1.95:1.08)){
        const diff=wrap(atan2(p.x-threat.x,p.z-threat.z)-this.goal);
        this.goal+=clamp(diff*(1-exp(-dt*4)),-2.45*dt,2.45*dt)
      }
    }
    this.yaw+=wrap(this.goal-this.yaw)*(1-exp(-dt*16));
    this.x=lerp(this.x,p.x,dt,17);this.z=lerp(this.z,p.z,dt,17);
    const py=p.ground?p.y:(g.pads[p.pad]?.y||0)+clamp((p.y-(g.pads[p.pad]?.y||0))*.63,-.72,2.4);
    this.y=lerp(this.y,py,dt,p.ground?14:10);
    if(hypot(this.x-p.x,this.z-p.z)>4){this.x=p.x;this.z=p.z}
    const duel=!!boss||g.mode==='boss',fast=p.action==='dash';
    this.dist=lerp(this.dist,(duel?6.9:g.mode==='endless'?6.24:5.1)+(fast?.88:p.speed*.046)+(p.ground?0:.84),dt,5.3);
    const pitch=this.pitch+(duel?.116:0),front=this.dist*cos(pitch),yaw=this.yaw;
    const up=1.22+(duel?.58:0);
    this.jolt=max(0,this.jolt-1.25*dt);
    c.position.set(this.x+front*sin(yaw),this.y+up+this.dist*sin(pitch),this.z+front*cos(yaw));
    // Rails or high side platforms must not cover the player when panning from below.
    const initialY=c.position.y;
    for(const f of g.pads)if(f.y>p.y+.68){
      for(let i=1;i<=8;i++){
        const dx=this.x+(c.position.x-this.x)*i/8-f.x,dz=this.z+(c.position.z-this.z)*i/8-f.z;
        if(Math.abs(dx)<f.w/2+.16&&Math.abs(dz)<f.d/2+.16)
          c.position.y=max(c.position.y,this.y+1.03+(f.y+.21-this.y-1.03)*8/i)
      }
    }
    this.adjust=lerp(this.adjust||0,c.position.y-initialY,dt,15);c.position.y=initialY+this.adjust;
    const look=duel?2.2:2.32-max(0,pitch-.45)*1.34;
    c.lookAt(this.x-look*sin(yaw),this.y+up+.01+this.jolt*sin(g.time*159),this.z-look*cos(yaw));
    c.position.x+=this.jolt*sin(g.time*173);
    const desired=clamp(54+(1.79-c.aspect)*6,50,61)+(duel?3:0)+(fast?5:0);
    c.fov=lerp(c.fov,desired,dt,7.1);c.updateProjectionMatrix();c.updateMatrixWorld();
  }
}
