// A walkable centre between the west arcade, north fair and east fishing harbour.
// The painted ground is shared by the main island and the three outlying wharves.
import {Batch, surface} from './cityGeometry.js'
import {tiles,areas} from './data.js'
import {road} from './cityMap.js'
const {PI}=Math
const ivory='#fff3cf'

function paving(c,random){
  const S=c.canvas.width/72
  c.setTransform(S,0,0,S,S*36,S*36)
  const box=(x,z,w,h,color,r=0)=>{
    c.fillStyle=color;c.beginPath()
    if(r)c.roundRect(x-w/2,z-h/2,w,h,r);else c.rect(x-w/2,z-h/2,w,h)
    c.fill()
  }
  const line=(pts,col,width,dashes=[])=>{
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y)
    c.setLineDash(dashes);c.strokeStyle=col;c.lineWidth=width;c.stroke();c.setLineDash([])
  }
  const loop=(x,top,bot,r,w,color,dashes=[])=>{
    c.beginPath();c.roundRect(-x,top,2*x,bot-top,r)
    c.setLineDash(dashes);c.lineWidth=w;c.strokeStyle=color;c.stroke();c.setLineDash([])
  }
  box(0,0,72,72,'#ecc499')
  for(let j=-57;j<55;j++)for(let k=-26;k<26;k++)
    box((k+j%2*.5)*1.17,.63*j,1.15,.61,random()>.58?'#ffdfb3':'#ffdbaf')
  for(const t of tiles){
    const {x,z,bx,bz}=t,clr=areas[t.area].color
    box(x,z,2.5,2.5,'#a16d53')
    box(x,z,2.46,2.46,'#ffe2a4')
    box(x,z,2.415,2.415,clr)
    box(bx,bz,2.44,2.44,clr+'39',.2)
    box(bx,bz,2.37,2.37,'#ffe3b4',.14)
  }
  for(const [x,top,btm,r] of [[14.85,-19.9,19.9,2.45],[road.x,road.north,road.south,road.radius]]){
    for(const [w,col] of [[2.14,'#b78e75'],[2.02,'#fff7d4'],[1.63,'#83a3ae'],[1.56,'#435d78'],
      [1.34,'#f9f9da'],[1.24,'#4c647d']])loop(x,top,btm,r,w,col)
    loop(x,top,btm,r,.054,'#ffcd66',[.47,.27])
    for(const signed of [-1,1]){
      for(const z of [top,btm]){
        const px=signed*(x*.53)
        for(let i=-2;i<=2;i++)box(px+i*.16,z,.086,1.21,ivory)
        for(const a of [-1,1])box(px+a*.524,z+.31*a,.063,.533,ivory)
      }
      for(const z of [-3.78,3.78])for(let i=-2;i<=2;i++)box(x*signed,z+i*.16,1.21,.084,ivory)
    }
  }
  for(const s of [1,-1]){
    const stripStyle=[[2.05,'#be9670'],[1.93,ivory],[1.58,'#566a7f'],[1.33,ivory],[1.23,'#506680']]
    for(const [w,col] of stripStyle)line([[7.34*s,10.7],[7.34*s,17.86]],col,w)
    line([[7.34*s,10.7],[7.34*s,17.86]],'#ffdb80',.06,[.36,.24])
    for(const z of [10.52,18.11]){
      for(const [w,col] of stripStyle)line([[2.8*s,z],[13.83*s,z]],col,w)
      line([[2.8*s,z],[13.83*s,z]],'#ffdb80',.06,[.35,.24])
    }
    for(const z of [-12.06,-17.76]){
      for(const [w,col] of stripStyle)line([[14.12*s,z],[0,z]],col,w)
      line([[14.12*s,z],[0,z]],'#ffdb80',.06,[.35,.22])
    }
    for(const x of [9.7,13.09,15.96]){
      for(const z of [-4.53,4.53])box(x*s,z,.76,3.31,'#8bca66',.34)
    }
    for(const z of [-2.62,2.62]){
      for(const x of [0,9.71,-9.71,13.17,-13.17]){
        const w=x===0?13.72:1.61
        box(x,z,w,.76,'#fff0c8')
        for(let i=-w/2;i<w/2;i+=.42)box(x+i,z,.028,.76,'#dcb990')
        box(x,z,w,.064,'#ffcca1')
      }
    }
    for(const x of [4.29,10.53]){
      box(x*s,14.31,4.52,5.52,'#f4b27e',.62)
      box(x*s,14.31,4.34,5.34,'#84bf62',.52)
      box(x*s,14.31,3.7,4.73,'#fff0c8',.41)
    }
    for(const j of [-1,1]){
      box(10.94*s,j*7.62,3.68,3.42,'#bf885f',.19)
      box(10.94*s,j*7.62,3.53,3.27,'#ffd9ac',.12)
      box(4.44*s,j>0?4.43:-9.91,4.29,1.7,'#f8f5b1',.5)
      box(4.44*s,j>0?4.43:-9.91,4.14,1.55,'#8ec765',.46)
    }
    for(let i=-8;i<9;i++){
      const x=i*1.91
      if(i!==0&&(s>0||x< -9||x>11.6)){
        box(x,s*27.36,1.7,.88,'#bf8557',.3)
        box(x,s*27.36,1.61,.78,'#98c452',.24)
      }
    }
  }
  for(const z of [3.89,16.28,-14.84])for(const [r,col] of [[1,'#d4925f'],[.92,ivory],[.86,'#dd9b71'],[.81,'#ffe9c3']]){
    c.beginPath(); c.ellipse(0,z,r*(z>10?2.4:2.05),r*(z>10?2.55:1.81),0,0,PI*2)
    c.fillStyle=col;c.fill()
  }
  for(const [x,z,yaw,border] of [[-22.5,13.75,PI/2,'#a53e3d'],[22.5,16.25,PI/2,'#127876'],[1.25,-27.5,0,'#5564ac']]){
    c.save();c.translate(x,z);c.rotate(yaw)
    box(0,0,9.49,1.854,border,.491)
    box(0,0,9.38,1.742,ivory,.453)
    box(0,0,9.24,1.59,'#f9d49f',.425)
    for(let i=-10;i<11;i++)box(i*.411,0,.018,1.506,'#cc9566')
    for(let k=-1;k<=1;k++)box(k*3.57,0,1.487,1.36,'#9ac75a',.425)
    c.restore()
  }
}

export function createGrandMap(root,f,random){
  const tile=surface(2048), river=surface(1536,256),c=tile.ctx
  paving(c,random)
  const floor=new Batch(tile.texture), water=new Batch(river.texture)
  function deck(x,z,w,d){
    const p=[[x-w/2,0,z+d/2],[x+w/2,0,z+d/2],[x+w/2,0,z-d/2],[x-w/2,0,z-d/2]]
    floor.face(p,'#ffffff',p.map(([X,,Z])=>[.5+X/72,.5-Z/72]))
  }
  function land(x,z,w,d){
    f.box(x,-.89,z,w-.22,.72,d-.22,'#963d30',.58)
    f.box(x,-.703,z,w+.041,.165,d+.041,'#ffac39',1)
    f.box(x,-.367,z,w,.502,d,'#cc7752',.72)
    f.box(x,-.092,z,w+.065,.174,d+.065,'#ffd887')
    deck(x,z,w,d)
  }
  for(const s of [-1,1]){
    land(0,s*15.5,47.90,27)
    for(let j=-39;j<=39;j++)f.box(j*.6,-.103,s*1.957,.581,.22,.115,'#fff4cb')
    for(const [x,w] of [[7.95,2.05],[11.25,2.66],[14.85,2.07],[20,7.9]]){
      f.box(s*x,-.184,0,w-.02,.361,4,'#b78569')
      deck(s*x,0,w,4)
    }
  }
  land(-26.48,13.75,5.06,21.9)
  land(26.48,16.25,5.06,21.9)
  land(1.25,-31.53,21.9,5.06)
  const g=river.ctx
  const grad=g.createLinearGradient(0,0,0,256)
  for(const [a,color] of [[0,'#105b76'],[.09,'#138f9a'],[.42,'#23b7b7'],[.83,'#52dcce'],[1,'#189d9b']])grad.addColorStop(a,color)
  g.fillStyle=grad;g.fillRect(0,0,1536,256)
  for(let i=0;i<1100;i++){
    g.fillStyle=i%3?'#8ffde547':'#004d7347'
    const x=1536*random(),y=256*random(),w=8+random()*23
    g.beginPath();g.moveTo(x,y);g.lineTo(x+w,y-1);g.lineTo(x+w*.46,y+2);g.fill()
  }
  for(const s of [-1,1])for(const [x,w] of [[7.95,2.23],[11.25,2.79],[14.85,2.24],[20,8.04]]){
    g.fillStyle='#004e7264';g.fillRect(768+(x*s-w/2)*32.07,0,w*32.07,256)
  }
  water.face([[-23.95,-.61,2],[23.95,-.61,2],[23.95,-.61,-2],[-23.95,-.61,-2]],'#ffffff')
  floor.mount(root,'花城大道 · 石板街')
  water.mount(root,'珠江 · 江面',{unlit:true})
  return (x,z,rx,rz,alpha=.27,yaw=0,square=false)=>{
    c.save();c.translate(x,z);c.rotate(-yaw);c.globalAlpha=alpha*.34;c.fillStyle='#5b3742'
    for(const k of [1.23,1.05,.9]){
      c.beginPath()
      if(square)c.roundRect(-rx*k,-rz*k,rx*2*k,rz*2*k,.11)
      else c.ellipse(0,0,rx*k,rz*k,0,0,PI*2)
      c.fill()
    }
    c.restore()
  }
}
