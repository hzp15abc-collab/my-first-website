// Street-level details built in the same batches as the avenue they face.
import {Batch,Frame,TAU} from './cityGeometry.js'
const ivory='#fff4ce',vermilion='#dc3d34',peach='#ff9064',ink='#1a5668',jade='#15796b',
  gold='#ffb82c',pink='#f45d76',lake='#36bcca',wood='#99523c'
const both=[-1,1]

function garden(f,st,x,z,i){
  // The small trees on the near side keep the route and counter readable.
  if(i%4===0)st.tree(x-.13,z,1.085,i%8===0)
  else if(i%4===1)st.umbrella(x,z,1.069,[i%3?vermilion:lake,ivory])
  else if(i%4===2)st.lamp(x-.042,z,.82)
  else {
    f.box(x,.113,z,.77,.21,.379,wood,.63,ivory)
    f.box(x,.216,z,.71,.056,.317,jade)
  }
  for(const side of both)st.flowers(x+side*.498,z+.016,.303,i%2?pink:peach)
  if(i%3===1)st.person(x+.666,z-.668,1.27)
}

// A lacquered food cart with a striped canopy and steamed buns in bamboo baskets.
function trolley(f,st,x,z,yaw,color){
  const g=f.child(x,0,z,yaw)
  g.box(0,.274,0,.804,.247,.496,color,.7,ivory)
  for(const side of both){
    g.box(side*.346,.543,0,.04,.76,.046,wood)
    for(const v of both)g.blob(side*.29,.09,v*.238,.119,.115,.046,ink)
    g.drum(side*.165,.454,.062,.136,.132,.132,'#bd663c',9)
    for(let k=0;k<3;k++)g.blob(side*.165+.105*(k-1),.535,.065,.053,.057,.057,ivory)
  }
  for(let i=-3;i<=3;i++)g.box(.146*i,.946,.017,.146,.11,.696,i%2?color:ivory)
  const [u,,v]=g.at(-.304,0,.549);st.person(u,v,1.263)
}

function quay(f,st,x,z,yaw,color){
  const court=f.child(x,0,z,yaw)
  court.box(0,.166,6.215,21.873,.069,.063,color)
  for(let i=-8;i<=8;i++)court.box(i*1.339,.132,6.215,.103,.264,.116,ivory,.74,gold)
  for(const d of both){
    const [u,,v]=court.at(d*8.128,0,2.58)
    st.lamp(u,v,yaw)
  }
  for(let i=0;i<5;i++){
    const [u,,v]=court.at((i-2)*1.785,0,0)
    if(i%2===0)st.tree(u,v,i===2?1.2:.8,i===2)
    else trolley(f,st,u,v,yaw,i===1?color:gold)
    const [s,,t]=court.at((i-2)*1.785+.55,0,-.352)
    st.flowers(s,t,.34)
  }
  for(const k of both){
    const [u,,v]=court.at(k*9.272,0,2.43)
    st.tree(u,v,1.54,k===1)
  }
}

function jetty(f,x,z,yaw,color){
  const g=f.child(x,-1.254,z,yaw)
  // Small moored sailing junks behind the three port streets.
  const ring=(w,d,y)=>[[-w,d],[w*.58,d],[w,0],[w*.58,-d],[-w,-d]].map(([a,b])=>g.at(a,y,b))
  g.loft(ring(1.04,.389,0),ring(1.247,.441,.257),wood)
  g.loft(ring(1.247,.447,.252),ring(1.218,.439,.301),ivory)
  g.box(-.465,.48,0,.822,.373,.606,ink)
  g.box(-.465,.699,0,.918,.118,.724,color,.71,gold)
  for(const [x,n] of [[.248,7],[-.611,4]]){
    g.box(x,1.239,0,.049,n*.225+.729,.049,wood)
    for(let i=0;i<n;i++){
      const width=(x>0?.971:.605)-i*.076, h=.971+i*.225
      g.box(x,h,0,width,.225,.082,color)
      g.box(x,h-.101,0,width+.071,.028,.119,gold)
    }
  }
  g.box(.124,2.422,0,.351,.143,.047,vermilion)
  for(let i=0;i<43;i++){
    const u=(i*4.316)%6.482-3.241,v=(i*1.28)%3.147-1.57
    g.b.face([g.at(u-.098,.014,v),g.at(u+.26,.014,v),g.at(u,.015,v-.061)],i%2?'#ade9d6':'#2f99be')
  }
  for(const k of both){
    for(let i=-1;i<=1;i++)g.box(-.463+.233*i,.496,k*.308,.157,.104,.031,ivory)
    g.rod([-.895,.693,k*.13],[.241,1.767,k*.069],.013,ivory)
    g.box(-.144,.026,k*.491,1.803,.021,.059,lake)
  }
}

export function neighbours(f,st,first){
  if(first===64||first===28){
    const sign=first===64?1:-1
    for(let i=-8;i<=8;i++){
      const x=1.91*i
      if(i!==0&&(sign>0||x< -9||x>11.6))garden(f,st,x,27.36*sign,i+8)
    }
    for(let i=-5;i<=5;i++){
      if(i===0)continue
      st.tree(i*2.5+1.24,21.304*sign,1.559,i%3===0)
    }
    if(sign===1){
      for(let i=-38;i<=38;i+=2){
        f.box(i*.6,.15,28.826,.159,.301,.156,ivory,.69,gold)
        if(i<38)f.box(i*.6+.6,.217,28.826,1.2,.059,.073,vermilion)
      }
      for(const s of both){
        st.lamp(s*.69,27.971,s*1.767)
        st.person(s*.502,27.66,1.266)
        st.tree(s*21.93,27.51,1.719,s===1)
      }
      trolley(f,st,0,27.742,Math.PI,vermilion)
    }else{
      quay(f,st,1.25,-27.5,Math.PI,'#5449a2')
      for(const s of both)jetty(f,1.25+s*3.4,-37.5,Math.PI,s>0?'#665ddf':lake)
    }
  }else{
    const s=first===8?-1:1
    for(let i=-9;i<=9;i++){
      const z=i*2.263
      if(Math.abs(i)<2)continue
      const x=16.028*s
      if(i%3===0)st.lamp(x,z,-s*Math.PI/2)
      else st.tree(x,z,1.395,i%4===0)
      if(z<2.6){
        if(i%3===0)trolley(f,st,22.467*s,z,s*Math.PI/2,vermilion)
        else if(i%2===0)st.tree(22.614*s,z,1.187,i%4===0)
        else st.umbrella(22.427*s,z,1.46,[jade,ivory])
        st.flowers(22.61*s,z+.771,.346)
      }
    }
    const mid=s>0?16.25:13.75
    quay(f,st,s*22.516,mid,s*Math.PI/2,s>0?jade:vermilion)
    for(const k of both)jetty(f,s*32.444,mid+3.2*k,Math.PI/2*s,k>0?vermilion:jade)
  }
}

function mansion(f,paint,shade,x,z,height,style,modern){
  const g=f.child(x,0,z)
  const tint=[jade,wood,vermilion,ink,'#78516d'][style]
  const wall=modern?paint.glass(style):paint.period(style)
  shade(x+.27,z-.161,1.516,1.44,.34,0,true)
  g.box(0,.116,0,2.553,.226,2.266,tint,.62,ivory)
  const steps=modern?2:3
  let w=2.304,d=1.944,y=.241
  for(let i=0;i<steps;i++){
    const h=height/steps
    g.box(0,y+h*.5,0,w,h,d,ivory)
    for(let j=0;j<4;j++){
      const side=g.child(0,0,0,j*Math.PI/2)
      side.panel(paint.walls,0,y+h*.5,(j%2?w:d)*.5+.009,(j%2?d:w)-.127,h-.027,wall)
    }
    y+=h
    g.box(0,y,0,w+.098,.114,d+.098,tint,.54,ivory)
    w*=modern?.83:.949;d*=modern?.83:.949
  }
  g.box(0,y+.134,0,w*.742,.243,d*.694,tint)
  if(modern){
    g.box(.057,y+.265,0,w*.48,.088,d*.631,ivory)
    g.drum(.252,y+.546,.09,.038,.716,.038,ivory,6)
    g.blob(.252,y+.932,.09,.062,.059,.062,vermilion)
  }else{
    g.box(0,y+.302,0,w*.743,.102,d*.287,ivory)
    g.box(0,y+.404,0,w*.697,.111,d*.17,tint)
  }
}

function pavilion(f,paint,shade,st){
  // A three-tier octagonal hall opens onto the view from 榕树头.
  const g=f.child(0,0,15.925)
  shade(.195,15.815,1.88,1.731,.39)
  for(let i=0;i<3;i++)g.drum(0,.081+i*.141,0,1.78-i*.157,.149,1.694-i*.157,i%2?gold:ivory,12)
  let y=.43
  for(let j=0;j<3;j++){
    const r=1.132-j*.249
    const h=j===0?1.094:.651
    g.drum(0,y+h/2,0,r,h,r,vermilion,8)
    for(let i=0;i<8;i++){
      const col=g.child(0,y,0,TAU*(i+.5)/8)
      col.panel(paint.walls,0,h*.5,r*.931,r*.65,h*.91,paint.period(1))
      col.box(r*.375,h*.5,r*.914,.066,h,.066,vermilion)
    }
    y+=h
    g.drum(0,y,0,r*1.39,.082,r*1.39,gold,8)
    g.drum(0,y+.23,0,r*1.41,.386,r*1.41,j===1?'#176b70':'#128577',8,.608)
    for(let i=0;i<8;i++){
      const hip=g.child(0,y,0,TAU*i/8)
      hip.rod([0,.028,r*1.426],[0,.445,r*.849],.035,ivory)
      hip.rod([0,.038,r*1.377],[0,.129,r*1.567],.038,gold)
      if(j===0){
        hip.blob(0,-.228,r*1.33,.125,.173,.125,vermilion)
        hip.box(0,-.408,r*1.33,.056,.132,.055,gold)
      }
    }
    y+=.392
  }
  g.drum(0,y+.23,0,.512,.528,.512,jade,8,.038)
  g.blob(0,y+.55,0,.175,.25,.175,gold)
  g.box(0,1.166,1.233,1.48,.415,.188,wood)
  g.panel(paint.signs,0,1.169,1.335,1.426,.362,paint.banner('花城阁',vermilion))
  for(const s of both){
    st.tree(s*1.911,15.953,1.311,true)
    st.umbrella(s*1.371,17.498,1.208,[vermilion,ivory])
    st.person(s*.728,17.926,1.36)
    st.flowers(s*.46,17.576,.262)
  }
}

export function heart(f,paint,shade,st){
  pavilion(f,paint,shade,st)
  for(const s of both){
    // Old mansions and flower markets south of the river.
    for(const x of [4.29,10.53]){
      mansion(f,paint,shade,x*s,13.621,x>5?2.516:2.94,x>5?(s>0?3:2):(s>0?0:1),false)
      st.tree((x+1.356)*s,15.872,1.445,x>5)
      trolley(f,st,x*s,15.433,0,x>5?lake:vermilion)
      st.umbrella((x-.966)*s,16.311,1.231,[gold,ivory])
      st.person(x*s,16.326,1.441)
    }
    for(const j of both){
      mansion(f,paint,shade,10.941*s,j*7.683,j<0?3.762:2.105,j>0?3:4,j<0)
      for(const x of [9.7,13.09])for(const z of [3.8,5.26])st.tree(x*s,j*z,1.168,false)
      for(let k=-1;k<=1;k++)st.tree(s*(4.39+k*1.324),j<0?-9.94:4.481,1.17,k===0)
      st.lamp(s*13.521,j*8.821)
      st.person(9.348*s,j*7.533,1.29)
    }
    for(let j=0;j<4;j++){
      const x=(3.581+j*2.838)*s
      mansion(f,paint,shade,x,-14.821,[4.886,3.48,5.441,3.625][j],(j+(s>0?1:0))%5,true)
      st.tree(x+.901,-16.301,1.051,j%2===0)
      st.person(x-.446,-16.174,1.4)
    }
    for(let j=0;j<8;j++){
      const x=(j*1.526+.822)*s
      if(j%2===0)st.tree(x,8.716,1.765,j%4===0)
      else st.umbrella(x,8.777,1.521,[lake,ivory])
    }
    for(let i=0;i<7;i++){
      const x=(.784+i*1.897)*s
      if(i%2===1)st.tree(x,18.993,1.484,i===3)
      else st.lamp(x,18.984)
    }
  }
  shade(0,-14.81,1.947,1.336,.35)
  f.drum(0,.115,-14.81,1.926,.226,1.425,ivory,16)
  f.drum(0,.255,-14.81,1.81,.066,1.38,lake,16)
  for(const s of both)for(const k of both)f.rod([s*1.22,.252,-14.81+k*.396],[0,2.961,-14.81],.094,vermilion,6)
}

function wheel(root){
  const parts=new Batch(),g=new Frame(parts)
  for(let i=0;i<20;i++){
    const point=(t,r,z=0)=>[r*Math.sin(t*TAU/20),r*Math.cos(t*TAU/20),z]
    g.rod(point(i,2.236),point(i+1,2.236),.078,ivory)
    g.rod(point(i,1.969),point(i+1,1.969),.061,gold)
    g.rod(point(i,2.209),[0,0,0],.029,ink)
    const [x,y]=point(i,2.31)
    g.blob(x,y,0,.236,.239,.266,[lake,pink,peach,gold,jade][i%5])
    g.blob(x,y,.173,.174,.151,.116,ivory)
  }
  g.rod([0,0,-.33],[0,0,.338],.197,vermilion,8)
  const mesh=parts.mount(root,'花城摩天轮',{cast:true})
  mesh.position.set(0,2.961,-14.81)
  return mesh
}

function tram(root,color){
  const parts=new Batch(),g=new Frame(parts)
  g.drum(0,.016,0,.936,.018,.263,ink,10)
  g.box(0,.178,0,1.524,.166,.408,color)
  g.box(0,.374,0,1.49,.227,.403,ink)
  g.box(0,.52,0,1.521,.093,.423,color,.81,ivory)
  g.box(.099,.592,0,.577,.066,.201,ivory)
  for(const k of both){
    g.box(0,.214,k*.209,1.519,.037,.012,gold)
    for(let i=-3;i<=3;i++)g.box(i*.223,.372,k*.206,.02,.216,.021,ivory)
    g.box(.76,.348,k*.113,.014,.145,.138,'#618fa4')
    g.box(.763,.182,k*.126,.023,.046,.041,gold)
    for(const j of both)g.blob(j*.465,.104,k*.155,.112,.101,.046,ink)
  }
  return parts.mount(root,'环城电车',{cast:true})
}

// Travel by arc length, preserving speed through each rounded corner.
export function cityTransit(root){
  const ring=wheel(root)
  const cars=[vermilion,lake,gold,jade,pink,ink].map(c=>tram(root,c))
  const u=12.4,v=17.45,r=2.45,arc=TAU*r/4,half=2*(u+v+arc)
  function place(m,d){
    const side=d<half?1:-1
    d%=half
    const put=(x,z,yaw)=>{
      m.position.set(x*side,0,z*side);m.rotation.y=yaw+(side<0?Math.PI:0)
    }
    if(d<2*u)return put(d-u,-v-r,0)
    if((d-=2*u)<arc)return put(u+r*Math.sin(d/r),-v-r*Math.cos(d/r),-d/r)
    if((d-=arc)<2*v)return put(u+r,d-v,-Math.PI/2)
    const a=(d-2*v)/r
    put(u+r*Math.cos(a),v+r*Math.sin(a),-Math.PI/2-a)
  }
  function update(t){
    const seconds=Number.isFinite(t)?t:0
    ring.rotation.z=seconds*.164
    for(let i=0;i<cars.length;i++)place(cars[i],((.58+i/cars.length+seconds/42)%1)*half*2)
  }
  update(0)
  return update
}
