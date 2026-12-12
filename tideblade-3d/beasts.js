// Tideblade • the coral court. Facets are painted as geometry is built.
// One immutable buffer per distinct articulated plate, shared across spawns.
import * as T from './three.module.js';
const {sin,cos,PI,min,max,abs} = Math, V=T.Vector3, TAU=2*PI;
const GEO = new Map();
const shade=0x281136, plum=0x561543, red=0xab204c, rose=0xe93251,
      sunset=0xff6b68, orange=0xff942f, brass=0xb44d32, gold=0xffbd4b,
      shell=0xffecc0, ice=0x96fffe, fire=0xff3039;
function geometry(key,build){
  if(GEO.has(key))return GEO.get(key);
  let points=[],colors=[];
  function face(a,b,d,c,ref,k=1){
    const n=b.clone().sub(a).cross(d.clone().sub(a));
    if(n.lengthSq()<1e-17)return;
    if(n.dot(a.clone().add(b).add(d).multiplyScalar(1/3).sub(ref))<0)[d,b]=[b,d];
    const rgb=new T.Color(c).multiplyScalar(k);
    for(const p of [a,b,d]){
      points.push(p.x,p.y,p.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
  }
  // Sections are [x,y,z,radius1,radius2,ink] with a shared or transported frame.
  function loft(axis,sections,n=8,base=red){
    const mid=sections.map(q=>new V(...q.slice(0,3)));
    let prev;
    for(let j=0;j<mid.length;j++){
      const q=sections[j], p=mid[j], curr=[];
      let u,v;
      if(axis==='y'){u=new V(1,0,0);v=new V(0,0,1)}
      else if(axis==='z'){u=new V(1,0,0);v=new V(0,1,0)}
      else if(axis==='x'){u=new V(0,1,0);v=new V(0,0,1)}
      else {
        const t=mid[min(j+1,mid.length-1)].clone().sub(mid[max(j-1,0)]).normalize();
        const normal=axis==='flat'?new V(0,1,0):new V(0,0,1);
        if(abs(t.dot(normal))>.96)normal.set(1,0,0);
        u=normal.cross(t).normalize();v=t.clone().cross(u).normalize();
      }
      for(let i=0;i<n;i++){
        const a=i*TAU/n;
        curr.push(p.clone().addScaledVector(u,q[3]*cos(a)).addScaledVector(v,(q[4]??q[3])*sin(a)));
      }
      if(prev){
        const ref=p.clone().lerp(mid[j-1],.5);
        for(let i=0;i<n;i++){
          const next=(i+1)%n,ink=typeof base==='function'?base(j,i):q[5]??base;
          const gain=(ink===shell||ink===ice||ink===fire)?2.55:1;
          face(prev[i],curr[i],prev[next],ink,ref,gain);
          face(curr[i],curr[next],prev[next],ink,ref,gain*.91);
        }
      }
      prev=curr;
    }
  }
  function horn(a,b,r,ink=gold,n=5){
    const m=a.map((x,i)=>x*.87+b[i]*.13);
    loft('t',[ [...a,0],[...m,r,r,ink],[...b,0,0,ink] ],n,ink);
  }
  function jewel(x,y,z,s,ink=fire,edge=gold){
    loft('y',[[x,y-1.36*s,z,0],[x,y,z,s,.54*s],[x,y+1.52*s,z,0]],4,edge);
    z-=.29*s;
    loft('y',[[x,y-.98*s,z,0],[x,y,z,s*.73,s*.53],[x,y+1.1*s,z,0]],4,ink);
    horn([x,y-.37*s,z-.73*s],[x,y+.65*s,z-.65*s],s*.18,shell,4);
  }
  function cap(x,y,z,w,h,d,ink,n=8){
    loft('y',[[x,y-h,z,0],[x,y-h*.35,z,w*.88,d*.88],[x,y+h*.16,z,w,d],[x,y+h*.68,z,w*.69,d*.69],[x,y+h,z,0]],n,ink);
  }
  function line(ink,r,...p){loft('t',p.map((a,j)=>[...a,(j===0||j===p.length-1)?0:r]),4,ink)}
  build({loft,horn,cap,line,jewel});
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.computeVertexNormals(); g.computeBoundingSphere(); GEO.set(key,g);return g;
}
function builder(kind){
  const root=new T.Group();root.name=kind;
  const material=new T.MeshLambertMaterial({vertexColors:true});
  function group(p,x=0,y=0,z=0,s=1){
    const item=new T.Group();item.position.set(x,y,z);item.scale.x=s;p.add(item);return item;
  }
  function mesh(p,name,x,y,z,fn){
    const item=new T.Mesh(geometry(kind+'-'+name,fn),material);
    item.name=name;item.position.set(x,y,z);p.add(item);return item;
  }
  return {root,group,mesh,material};
}
function armor({mesh,group,root},king){
  const base=group(root);
  base.scale.setScalar(king?2.47:.88);
  if(king)base.scale.y=2.245;
  const body=group(base,0,.64,0);
  mesh(body,'carapace',0,0,0,({loft,horn,cap,jewel,line})=>{
    loft('y',[[0,-.33,.02,0],[0,-.2,0,.44,.39,plum],[0,-.05,0,.6,.49,shade],
      [0,.12,0,.64,.54,shade],[0,.18,.01,.71,.57,king?gold:red],[0,.34,.04,.58,.5,rose],
      [0,.43,.08,.32,.32,red],[0,.47,.11,0,0,sunset]],12);
    // Shadowed pleats beneath the shell and its dorsal spine.
    loft('y',[[0,-.406,.028,0],[0,-.351,.04,.272,.273,shade],
      [0,-.304,.034,.361,.316,red],[0,-.271,.031,.386,.343,plum],
      [0,-.232,.025,.41,.379,king?orange:red],[0,-.17,.01,.473,.391,shade],
      [0,-.131,.01,.492,.423,plum]],12);
    loft('y',[[0,.114,.546,0],[0,.235,.534,.122,.069,king?gold:sunset],
      [0,.467,.162,.041,.067,king?brass:rose],[0,.508,.052,0,0,king?gold:sunset]],5);
    // Front diamond and lower fangs.
    jewel(0,.245,-.55,king?.205:.139);
    loft('y',[[0,-.29,-.38,0],[0,-.205,-.425,.18,.085,red],[0,-.124,-.474,.15,.065,plum],[0,-.09,-.43,0,0,shade]],6);
    for(const s of [-1,1]){
      const f=(x,y,z,r,d,c)=>[x*s,y,z,r,d,c];
      // Inset mask eyes, ridged brow and lower tusks.
      loft('x',[f(.055,.011,-.513,0),f(.2,-.02,-.492,.092,.05),f(.342,.048,-.43,.07,.048),f(.483,.116,-.347,0)],6,fire);
      loft('x',[f(.09,.005,-.536,0),f(.211,-.009,-.531,.05,.034),f(.414,.076,-.399,0)],5,shell);
      loft('x',[f(.018,.014,-.56,0),f(.225,.102,-.487,.062,.088,king?gold:rose),f(.536,.253,-.316,.114,.149,king?gold:red),f(.782,.413,-.14,0,0,king?gold:rose)],6);
      horn([s*.08,-.132,-.49],[s*.06,-.307,-.528],.062,king?gold:shell);
      line(king?gold:sunset,.017,[s*.044,.442,-.059],[s*.184,.442,-.232],[s*.34,.364,-.371],[s*.459,.236,-.443]);
      horn([s*.44,.24,.12],[s*.805,.56,.355],.158,king?gold:rose);
      // Back shell facets, spurs and engraved channels.
      loft('y',[f(.27,.09,.345,0),f(.307,.203,.331,.278,.214,plum),f(.246,.316,.29,.259,.231,king?brass:red),f(.174,.459,.196,0,0,rose)],6);
      line(king?gold:sunset,.021,[s*.036,.455,.235],[s*.173,.429,.309],[s*.33,.305,.471],[s*.56,.174,.36]);
      if(king){
        for(let j=0;j<3;j++){
          const z=j*.284-.24, x=.52-.23*z*z;
          loft('t',[f(x,-.048,z,0),f(x+.114,.204,z,.18,.165,plum),f(x+.215,.274,z+.036,.139,.121,red),
            f(x+.327,.349,z+.054,.114,.083,gold),f(x+.416,.529+j*.031,z+.135,0,0,gold)],6);
        }
        horn([s*.535,.095,-.295],[s*.434,-.204,-.355],.082,gold);
        line(shell,.013,[s*.189,.147,-.566],[s*.394,.209,-.514],[s*.606,.311,-.378]);
        horn([s*.242,.364,.175],[s*.478,.852,.53],.135,brass);
      }
    }
    if(!king)return;
    // Crown with a front trident, rear fan and gemstone settings.
    loft('y',[[0,.296,0,.23,.26],[0,.365,0,.438,.401,brass],[0,.437,0,.427,.374,gold],[0,.506,0,.403,.363,plum],
      [0,.554,0,.428,.381,gold],[0,.68,0,.46,.382,red],[0,.714,0,.462,.4,gold],[0,.68,0,.368,.321,gold],[0,.39,0,.311,.3,plum]],12);
    cap(0,.613,0,.384,.251,.332,plum,9);
    for(let i=0;i<6;i++){
      const a=i*PI/3,x=sin(a),z=-cos(a),h=i===0?.31:i%3===0?.24:.172;
      loft('y',[[x*.358,.446,z*.348,0],[x*.393,.578,z*.367,.179,.123,brass],
        [x*.472,.73,z*.406,.133,.132,gold],[x*.59,.768+h,z*.48,.063,.072,gold],[x*.657,.864+h,z*.535,0,0,gold]],6);
      jewel(x*.59,.77+h,z*.49,.072,fire);
      line(shell,.013,[x*.4,.553,z*.533],[x*.5,.72,z*.56],[x*.58,.725+h,z*.576]);
    }
    jewel(0,.715,-.513,.115);
  });
  const arms=[],legs=[];
  for(const side of [-1,1]){
    for(let j=0;j<(king?4:2);j++){
      const anchor=group(base,.323*side,.401,0,side);legs.push([anchor,j,side]);
      mesh(anchor,'stride'+j,0,0,0,({loft,horn})=>{
        const lim=king?4:3;
        for(let k=j;k<lim;k+=king?4:2){
          const bias=k-(lim-1)/2,z=bias*.25,f=.68-bias*bias*.105,h=.249+bias*.026;
          loft('t',[[0,0,z,0],[.079,.068,z,.109,.098,plum],[f*.735,h-.081,z*1.58,.11,.11,red],
            [f*.84,h,z*1.72,.142,.126,king?gold:rose],[f,h-.072,z*1.864,.101,.086,plum],[f-.003,-.143,z*2.2,.098,.073,red],
            [f-.04,-.237,z*2.24,.07,.067,king?gold:sunset],[f-.126,-.402,z*2.54,0,0,king?gold:plum]],6);
          if(king)horn([f*.77,h-.019,z*1.81],[f+.067,h+.185,z*1.94],.073,gold);
        }
      });
    }
    const arm=group(body,side*.481,.004,-.136,side);
    mesh(arm,'bracer',0,0,0,({loft,horn,jewel})=>{
      loft('flat',[[0,0,0,0],[.15,-.02,-.042,.106,.112,shade],[.37,-.043,-.162,.158,.121,red],
        [.456,-.008,-.276,.133,.107,plum],[.456,.028,-.402,.105,.112,king?gold:red],[.449,.042,-.501,0,0,shade]],7);
      if(king){horn([.313,.017,-.126],[.585,.275,-.135],.115,gold);jewel(.33,.051,-.267,.058)}
    });
    const hand=group(arm,.458,.047,-.442);
    mesh(hand,'pincer',0,0,0,({loft,horn,jewel,line})=>{
      loft('z',[[.008,.01,.106,0],[.046,.061,0,.161,.175,plum],
        [.051,.107,-.13,.221,.221,rose],[.018,.163,-.272,.219,.154,red],
        [-.086,.195,-.39,.156,.103,rose],[-.197,.107,-.517,.085,.078,king?gold:sunset],
        [-.326,.007,-.618,0,0,king?gold:sunset]],8);
      horn([.006,.144,-.289],[-.07,.015,-.34],.077,king?gold:shell);
      horn([.057,.255,-.063],[.096,.411,-.028],.092,king?gold:rose);
      line(king?gold:sunset,.034,[.254,.06,-.104],[.204,.137,-.329],[.022,.171,-.464],[-.22,.088,-.526]);
      if(king){
        jewel(.083,.224,-.412,.092);
        horn([.175,.209,-.235],[.336,.378,-.32],.074,gold);
        line(shell,.019,[.02,.306,-.125],[-.13,.266,-.294],[-.237,.132,-.451]);
      }
    });
    const jaw=mesh(hand,'jaw',0,-.027,-.083,({loft,horn})=>{
      loft('z',[[0,0,.13,0],[.051,-.044,-.06,.151,.112,plum],[.02,-.074,-.15,.152,.081,red],
        [-.08,-.086,-.271,.114,.08,rose],[-.193,-.074,-.368,.081,.049,king?gold:sunset],[-.272,.028,-.499,0,0,king?gold:sunset]],7);
      horn([-.05,-.074,-.245],[-.097,.06,-.27],.042,king?gold:shell);
    });
    arms.push([arm,hand,jaw,side]);
  }
  return function(t,walk,prep,hit,e){
    const speed=t*(walk>0?13:3.9);
    body.position.y=.64+sin(t*4)*.028-prep*.119+hit*.063+walk*.015*sin(2*speed);
    body.rotation.x=prep*.178-hit*.19;
    body.rotation.z=sin(t*3.68)*.024;
    for(const [a,j,s] of legs){
      const q=speed+j*PI+(s>0?PI:0);
      a.rotation.y=sin(q)*walk*.246;
      a.rotation.z=s*max(0,cos(q))*.227*walk;
      a.position.y=.401+.017*max(0,sin(t*4+j+2*s));
    }
    for(const [arm,hand,jaw,s] of arms){
      const power=e.pattern===0&&s<0?.38:1;
      arm.rotation.y=.015+sin(t*4.2+s)*.047-prep*.374+hit*.53*power;
      arm.rotation.x=.1+sin(t*3.7+s)*.103+prep*(e.pattern===2?1.101:.79)-hit*.24*power;
      hand.rotation.z=.1-prep*.5+hit*.26;hand.rotation.y=.142+prep*.24;
      jaw.rotation.x=-.217-.113*sin(t*5+s)-prep*.565+hit*.21;
    }
  };
}
function stingray({mesh,group,root}){
  const body=group(root,0,.31,0);
  mesh(body,'mantle',0,0,0,({loft,horn,jewel,line})=>{
    loft('z',[[0,.023,-.528,0],[0,.027,-.378,.261,.137,plum],
      [0,.047,-.163,.33,.218,red],[0,.031,.07,.366,.232,rose],
      [0,0,.34,.193,.141,plum],[0,.022,.596,0,0,shade]],10);
    jewel(0,.13,-.418,.111);
    for(const s of [-1,1]){
      loft('x',[[s*.041,-.008,-.547,0],[s*.138,-.037,-.483,.061,.047],[s*.287,.049,-.379,0]],5,shell);
      horn([s*.222,.005,-.155],[s*.348,.11,-.643],.088,gold);
      line(sunset,.023,[s*.137,.173,-.339],[s*.187,.251,-.064],[s*.082,.201,.269],[0,.043,.55]);
    }
    horn([0,.154,-.013],[0,.48,.355],.12,plum);
    line(gold,.029,[0,.21,-.075],[0,.335,.128],[0,.489,.386]);
  });
  const wings=[],tail=[]; 
  for(const side of [-1,1]){
    const wing=group(body,.135*side,0,0,side);
    mesh(wing,'fin',0,0,0,({loft,horn,line})=>{
      loft('x',[[0,0,.005,0],[.157,.013,.052,.124,.413],
        [.377,.036,.036,.117,.33],[.657,.103,.074,.076,.23],
        [.853,.19,.077,.038,.131],[1.168,.302,.192,0]],8,
        (j,i)=>i===5||i===6?(j===5?shell:gold):i<2||i>5?(j===2||j===4?rose:plum):shade);
      for(let i=0;i<3;i++){
        let x=.56+i*.154;
        loft('x',[[x-.31,.043*i,.16,0],[x,.06*i+.049,.162,.044,.117,red],
          [x+.35,.065*i+.124,.57-i*.074,0,0,sunset]],5);
      }
      line(fire,.02,[.1,.112,.014],[.324,.157,.134],[.734,.19,.021],[1.135,.296,.161]);
      horn([.133,.112,-.206],[.514,.152,-.114],.035,shell);
    });wings.push(wing);
  }
  let pivot=body;
  for(let k=0;k<4;k++){
    const r=.058-k*.008;
    const arm=mesh(pivot,'tail'+k,0,0,k?.273:.411,({loft,jewel})=>{
      loft('z',[[0,0,-.083,0],[0,0,-.039,r,r,rose],[0,0,.186,r*.87,r*.87,plum],[0,0,.238,r,r,gold],[0,0,.327,0,0,rose]],6);
      if(k===3){
        loft('z',[[0,0,.06,0],[0,0,.21,.143,.043,sunset],[0,0,.44,0,0,fire]],5);
        jewel(0,.039,.232,.072);
      }
    });
    tail.push(arm);pivot=arm;
  }
  return function(t,walk,prep,hit){
    body.rotation.x=sin(t*4)*.085+prep*.41-hit*.44;
    body.rotation.z=sin(t*3.1)*.082;
    wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.381*sin(t*6.4)-.118+prep*.61-hit*.42));
    tail.forEach((w,i)=>{w.rotation.x=.277*sin(t*4-i*.68)+.21*prep;w.rotation.y=.27*cos(t*4-i*.68)});
  };
}
function mage({mesh,group,root}){
  const body=group(root,0,.77,0), ring=group(body,0,.177,.047);
  mesh(ring,'nautilus',0,0,0,({loft,horn,cap,line})=>{
    cap(0,0,.035,.642,.646,.424,plum,12);
    // Concentric spiral ridges and a fluted whorl, visible from both sides.
    for(const side of [-1,1]){
      const rows=[];
      for(let i=0;i<=37;i++){
        const a=i*.315,r=.098+i*.015;
        rows.push([cos(a)*r,sin(a)*r,side*(.401-r*r*.62),.065+r*.146,.09+r*.11]);
      }
      loft('t',rows,6,(j,i)=>j%4===0&&i<3?gold:(i%3===0?rose:i%3===1?red:plum));
      const ribbon=rows.map(([x,y,z])=>[x,y,z+side*.143]);
      line(side<0?gold:sunset,.023,...ribbon);
    }
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      horn([cos(a)*.484,sin(a)*.484,.02],[cos(a+.13)*.809,sin(a+.13)*.809,.021],.128,i%3?orange:gold);
    }
  });
  mesh(body,'oracle',0,0,0,({loft,jewel,horn,cap,line})=>{
    loft('y',[[0,-.646,0,0],[0,-.589,-.013,.499,.396,shade],
     [0,-.53,-.029,.47,.384,gold],[0,-.368,-.056,.309,.316,red],
     [0,-.206,-.093,.287,.21,plum],[0,-.143,-.12,0,0,red]],10);
    cap(0,-.002,-.54,.377,.306,.267,shade);
    loft('y',[[0,.06,-.656,.254,.075],[0,.108,-.61,.412,.253,gold],[0,.252,-.538,.338,.232,red],[0,.477,-.41,0,0,plum]],8);
    jewel(0,.224,-.805,.093);
    for(const s of [-1,1]){
      loft('x',[[s*.023,.005,-.812,0],[s*.121,-.037,-.776,.081,.05],[s*.273,.068,-.693,0]],6,shell);
      horn([s*.264,.161,-.478],[s*.494,.439,-.428],.125,gold);
      line(fire,.022,[s*.066,-.072,-.798],[s*.191,-.135,-.719],[s*.273,.034,-.694]);
    }
  });
  const arms=[];
  for(const s of [-1,1]){
    const arm=group(body,.255*s,-.248,-.199,s);
    mesh(arm,'mantle',0,0,0,({loft,horn,jewel})=>{
      loft('x',[[0,.059,-.028,0],[.082,0,-.15,.082,.122,shade],[.233,.037,-.194,.173,.143,red],[.301,.06,-.217,.15,.14,gold],[.303,.06,-.217,0,0,plum]],7);
      jewel(.394,.065,-.266,.088);
      horn([.281,-.026,-.202],[.528,-.164,-.282],.074,rose);
    });
    arms.push(arm);
  }
  const core=mesh(body,'artifact',0,-.255,-.956,({loft,jewel,horn})=>{
    jewel(0,0,0,.152);
    for(const s of [-1,1]){
      loft('t',[[s*.155,.172,0,0],[s*.199,.024,0,.032,.037],[s*.174,-.101,0,.038,.028],[0,-.26,0,0]],5,gold);
    }
  });
  return function(t,walk,prep,hit){
    body.position.y=.782+.051*sin(3.4*t)+prep*.095-.094*hit;
    body.rotation.x=prep*.169-.233*hit;
    ring.rotation.z=t*.471+prep*.7;
    arms.forEach((a,i)=>{a.rotation.z=(i?1:-1)*(.12+.101*sin(t*4+i)+prep*.813-hit*.33)});
    core.position.z=-.963-hit*.235;core.rotation.y=t*3;
    core.scale.setScalar(1+.098*sin(t*4)+prep*.6);
  };
}
export function beast(kind){
  const rig=builder(kind),init=kind==='ray'?stingray:kind==='shell'?mage:armor;
  const animate=init(rig,kind==='boss'), {material}=rig;
  return {
    root:rig.root,
    update(e,t,dt){
      const k=min(1,max(0,e.phase||0));
      const prep=e.action==='windup'?k*k:e.action==='attack'?max(0,1-7*k):0;
      const impact=e.action==='attack'?sin(PI*Math.sqrt(k)):0;
      animate(t,min(1,abs(e.speed||0)*.34),prep,impact,e);
      const flash=min(1,max(0,e.flash||0));
      material.emissive.setRGB(flash*1.61+prep*(.47+.23*sin(t*28)),flash*1.23+prep*.053,flash*.96+prep*.014);
    }
  };
}
export function whale(){
  const {root,mesh,group,material}=builder('whale');
  const blue=0x1365a6, deep=0x16417c, dusk=0x385194, pearl=0xc4f9fa, mint=0x49d6fa;
  const back=mesh(root,'humpback',0,0,0,({loft,cap,line})=>{
    const rows=[[0,.047,-8.14,0,0],[0,.094,-7.86,1.08,.58],[0,.193,-7.1,1.89,1.062],
      [0,.162,-5.847,2.173,1.396],[0,.016,-4.04,2.327,1.809],[0,-.032,-2.03,2.124,1.751],
      [0,-.1,-.03,1.776,1.49],[0,-.137,1.971,1.23,1.12],[0,-.199,3.108,.818,.724],[0,-.15,3.335,.714,.63]];
    loft('z',rows,20,(j,i)=>i<10?(i===0||i===9?mint:i===1||i===8?blue:j<5?deep:dusk):(i===10||i===19?deep:i===11||i===18?mint:pearl));
    loft('z',[[0,1.432,-.81,0],[0,1.445,-.32,.09,.082,deep],[0,1.485,.57,.14,.342,blue],
      [0,1.818,1.45,0,0,mint]],7);
    for(const s of [-1,1]){
      cap(s*2.222,.056,-4.957,.132,.137,.218,deep,7);
      cap(s*2.318,.121,-5.022,.046,.075,.123,ice,7);
      for(let i=0;i<4;i++){
        const q=3.58+i*.29;
        line(blue,.018,...rows.slice(1,8).map(([x,y,z,w,h])=>[s*w*cos(q),y+h*sin(q)-.024,z]));
      }
      for(let i=0;i<3;i++)line(i===1?ice:mint,.034,...rows.slice(0,9).map(([x,y,z,w,h])=>{
        let a=.29+.27*i+.125*cos(z);
        return [s*cos(a)*(w+.016),y+sin(a)*(h+.021),z];
      }));
      for(let i=0;i<47;i++){
        const f=(i*1.486)%6.75+1,j=Math.floor(f),a=.125+((i*3.942)%1.21);
        const [,y,z,w,h]=rows[j].map((k,l)=>k+(rows[j+1][l]-k)*(f-j));
        const r=.039+(i%4)*.019;
        cap(s*cos(a)*w,y+sin(a)*h,z,r,r,r*1.41,ice,5);
      }
    }
  });
  const fins=[],flukes=[],tail=[];
  for(const s of [-1,1]){
    const arm=group(back,1.73*s,-.641,-3.529,s);arm.scale.x*=.89;
    mesh(arm,'pectoral',0,0,0,({loft,line})=>{
      loft('x',[[0,0,0,0],[.528,-.107,.593,.228,.789,blue],[1.271,-.49,1.332,.171,.737,deep],
       [1.822,-.57,2.841,.095,.674,mint],[2.166,-.324,4.211,0,0,pearl]],9);
      line(ice,.046,[.289,.048,-.146],[.71,.016,.384],[1.232,-.308,1.225],[1.788,-.472,2.635],[2.137,-.326,4.038]);
    });
    fins.push(arm);
  }
  let pivot=back;
  for(let i=0;i<3;i++){
    const r=.76-i*.178;
    const arm=mesh(pivot,'vertebra'+i,0,i?0:-.169,i?1.7:3.207,({loft})=>{
      loft('z',[[0,0,-.405,r+.078,r],[0,0,.493,r,r*.89],[0,0,1.774,r-.167,(r-.167)*.908]],12,
        (j,k)=>k<6?(k===0||k===5?mint:blue):k===6||k===11?mint:pearl);
    });
    tail.push(arm);pivot=arm;
  }
  for(const s of [-1,1]){
    const arm=group(pivot,0,0,1.489,s);
    mesh(arm,'fluke',0,0,0,({loft,line})=>{
      loft('x',[[0,0,.279,.211,.53],[.819,.024,.34,.172,.888,deep],[1.924,.132,.749,.123,.614,blue],
        [2.754,.328,1.155,.057,.291,mint],[3.311,.448,1.754,0,0,ice]],9);
      line(ice,.047,[.079,.273,.046],[.935,.19,.328],[1.894,.265,.676],[3.05,.439,1.578]);
    });
    flukes.push(arm);
  }
  material.emissive.setRGB(.026,.087,.129);
  return {root,update(e,t,dt){
    back.rotation.x=.046*sin(t*.93);back.rotation.z=.052*sin(t*.665);
    fins.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.17*sin(t*.93+i*.36)-.067));
    tail.forEach((a,i)=>a.rotation.x=.185*sin(t*1.77-i*.624));
    flukes.forEach((a,i)=>{a.rotation.x=.176*sin(t*1.77-1.942);a.rotation.z=(i?1:-1)*.106*cos(t*1.77)});
  }};
}
