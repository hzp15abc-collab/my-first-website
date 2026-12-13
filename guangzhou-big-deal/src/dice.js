// All game outcomes come from the turn ledger. The renderer consumes no random numbers.
// Orthographic, rounded solids on one transparent canvas. The map keeps its WebGL context.
const { PI, sin, cos, max, min, abs, sqrt, round } = Math
const clamp = t => min(1,max(0,t))
const radius = .145, half = .5-radius
const vec = (a,b,s=1) => [a[0]+s*b[0], a[1]+s*b[1], a[2]+s*b[2]]
const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s]
const rotations = [null,[0,0],[1,0],[0,-1],[0,1],[-1,0],[2,0]]
function axes(face,pitch,yaw,tilt) {
  const [rx,ry]=rotations[face]
  const x=rx*PI/2,y=ry*PI/2+yaw
  // Expose the requested front face, then pitch the assembly towards the table.
  return [[1,0,0],[0,1,0],[0,0,1]].map(([i,j,k])=>{
    const b=j*cos(x)-k*sin(x), c=k*cos(x)+j*sin(x)
    const u=i*cos(y)+c*sin(y), z=c*cos(y)-i*sin(y)
    const v=b*cos(pitch)-z*sin(pitch)
    return [u*cos(tilt)-v*sin(tilt),v*cos(tilt)+u*sin(tilt),z*cos(pitch)+b*sin(pitch)]
  })
}
function shade(x,y,z) {
  const diffuse=clamp(.31+.57*z-.23*x-.39*y)
  const spec=clamp(.923*z-.193*x-.329*y)**27
  const rim=12*(1-z)**3
  return [188+69*diffuse+16*spec+rim,152+94*diffuse+17*spec+rim,107+120*diffuse+26*spec+2*rim].map(round)
}
const ivory=(...normal)=>'rgb('+shade(...normal).join(',')+')'
function tile(size,paint){
  const el=document.createElement('canvas')
  el.width=el.height=size
  const c=el.getContext('2d')
  if(!c)throw Error('Canvas unavailable')
  c.translate(size/2,size/2)
  c.scale(size,size)
  paint(c)
  return el
}
function circle(c,r) {
  c.beginPath(); c.arc(0,0,r,0,PI*2); c.fill()
}
function pits(n){
  return tile(200,c=>{
    const red=n===1||n===4
    const r=n===1?.155:n===6?.096:.103
    // A recessed enamel cup, dark at its upper rim with a lower, reflected glint.
    for(const [x,y] of [[],[4],[2,6],[2,4,6],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]][n]
        .map(i=>[(i%3-1)*.301,(Math.floor(i/3)-1)*.301])){
      c.save(); c.translate(x,y); c.scale(r,r)
      const lip=c.createLinearGradient(0,-1,0,1)
      lip.addColorStop(0,'#9e7049');lip.addColorStop(.62,'#ead7ac');lip.addColorStop(.85,'#fff')
      c.fillStyle=lip;circle(c,1.16)
      const cup=c.createRadialGradient(.13,.28,.1,0,0,1)
      cup.addColorStop(0,red?'#ff4a28':'#215274')
      cup.addColorStop(.67,red?'#df201d':'#123654')
      cup.addColorStop(1,red?'#970d12':'#091d38')
      c.fillStyle=cup;circle(c,1)
      c.fillStyle='#fff7e54d';c.beginPath();c.ellipse(.29,.47,.31,.105,-.47,0,PI*2);c.fill()
      c.restore()
    }
  })
}
let cap,spots
function textures(){
  if(cap)return
  spots=[null,...[1,2,3,4,5,6].map(pits)]
  // Sphere caps share exactly the same light as the bevel and flat faces.
  cap=tile(80,c=>{
    const img=c.createImageData(80,80)
    for(let j=0;j<80;j++)for(let i=0;i<80;i++){
      const x=(i-39.5)/40,y=(j-39.5)/40,d=x*x+y*y
      if(d<1.02)img.data.set([...shade(x,y,sqrt(max(0,1-d))),255*clamp(20*(1.02-d))],4*(80*j+i))
    }
    c.putImageData(img,0,0)
  })
}
// Each edge is a quarter cylinder. If a face turns away, stop at its silhouette.
// The two visible normal directions give the exact projected tangent points.
function bevel(c,axis,n,m){
  if(n[2]<=0&&m[2]<=0)return
  const k=Math.hypot(axis[0],axis[1])
  if(k<.001)return
  const perp=[-axis[1]/k,axis[0]/k,0]
  const d=a=>a[0]*perp[0]+a[1]*perp[1]
  const side=a=>a[2]>0?a:mul(perp,Math.sign(d(a)))
  const l=side(n),r=side(m),u=d(l),v=d(r)
  if(abs(u-v)<.0001)return
  const mid=mul(vec(n,m),half)
  const a=vec(mid,l,radius),b=vec(mid,r,radius)
  const fill=c.createLinearGradient(mid[0]+perp[0]*u*radius,mid[1]+perp[1]*u*radius,
    mid[0]+perp[0]*v*radius,mid[1]+perp[1]*v*radius)
  for(let j=0;j<=6;j++){
    const t=j/6, q=u+(v-u)*t, s=sqrt(max(0,1-q*q))
    fill.addColorStop(t,ivory(perp[0]*q-s*axis[0]*axis[2]/k,perp[1]*q-s*axis[1]*axis[2]/k,s*k))
  }
  c.beginPath()
  for(const [p,sign] of [[a,-1],[a,1],[b,1],[b,-1]])c.lineTo(p[0]+axis[0]*half*sign,p[1]+axis[1]*half*sign)
  c.closePath(); c.fillStyle=c.strokeStyle=fill; c.lineWidth=.012;c.stroke();c.fill()
}
function die(c,rot){
  const corners=[]
  for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
    corners.push(mul(vec(vec(mul(rot[0],i),rot[1],j),rot[2],k),half))
  }
  for(const [x,y] of corners.sort((a,b)=>a[2]-b[2]))c.drawImage(cap,x-radius,y-radius,2*radius,2*radius)
  for(let i=0;i<3;i++){
    const a=rot[(i+1)%3],b=rot[(i+2)%3]
    for(const n of [a,mul(a,-1)])for(const m of [b,mul(b,-1)])bevel(c,rot[i],n,m)
  }
  for(let i=0;i<3;i++){
    const z=rot[i][2]
    if(abs(z)<.001)continue
    const n=mul(rot[i],Math.sign(z)),a=rot[(i+1)%3],b=rot[(i+2)%3]
    const num=z>0?3-i:4+i
    c.save()
    c.transform(a[0],a[1],b[0],b[1],n[0]/2,n[1]/2)
    c.fillStyle=ivory(...n)
    const h=half+.003
    c.fillRect(-h,-h,2*h,2*h)
    c.drawImage(spots[num],-half,-half,half*2,half*2)
    c.restore()
  }
}
function star(c,x,y,r) {
  c.save();c.translate(x,y);c.scale(r,r)
  c.beginPath(); c.moveTo(0,-1.45)
  c.quadraticCurveTo(.07,-.09,1,0);c.quadraticCurveTo(.07,.09,0,1.45)
  c.quadraticCurveTo(-.07,.09,-1,0);c.quadraticCurveTo(-.07,-.09,0,-1.45)
  c.fillStyle='#ffefac';c.fill();c.restore()
}
function toss(c,face,index,count,ms,eco){
  const elapsed=max(0,ms-index*42)
  const t=clamp(elapsed/785),drift=(1-t)**2
  const high=elapsed<430?elapsed/430:elapsed<660?(elapsed-430)/230:(elapsed-660)/125
  const rise=4*clamp(high)*(1-clamp(high))*(elapsed<430?1.05:elapsed<660?.33:.096)
  const lane=index-(count-1)/2, side=lane>0?1:-1
  const tilt=(lane||-.82)*.115+.025
  const x=lane*(1.38+.133*sin(t*PI))+.05*side*drift
  const y=lane*lane*.035+1.73*drift*drift
  const size=.82+.18*clamp(t*3.7)+.065*rise
  c.save()
  c.translate(x,y+.49)
  c.scale(.95+.07*rise,.32)
  const shadow=c.createRadialGradient(0,0,0,0,0,1)
  shadow.addColorStop(0,'#001d1eab');shadow.addColorStop(1,'#001d1e00')
  c.globalAlpha=clamp(1-.75*rise); c.fillStyle=shadow; circle(c,1); c.restore()
  c.save()
  c.translate(x,y-rise);c.scale(size,size)
  die(c,axes(face,.25+12.1*drift,-.16-lane*.07+side*6.7*drift,tilt+side*1.84*drift))
  c.restore()
  if(eco)return
  const sparkle=sin(clamp((elapsed-742)/470)*PI)
  if(sparkle>.02){
    star(c,x-.45,y-.55,.157*sparkle)
    star(c,x+.5,y+.38,.095*sparkle)
  }
}

export function castDice(host,faces,{fast=false,eco=false,fx,steps,slow=false}={}){
  if(!host||!Array.isArray(faces)||!faces.length||faces.length>3||faces.some(n=>!Number.isInteger(n)||n<1||n>6))return {finish(){},finished:Promise.resolve()}
  const root=document.createElement('div')
  root.className='gz-cast'
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const total=faces.reduce((v,n)=>v+n,0)
  const actual=abs(steps)===total
  const label=actual?(steps<0?'后退':'前进'):'掷出',unit=actual?'格':'点'
  root.innerHTML='<canvas aria-hidden="true"></canvas><div class="gz-score" role="status">'+label+'<b>'+total+'</b>'+unit+'</div>'
  const canvas=root.firstChild,score=root.lastChild
  let resolve,ended=false,frame,timer,last=-100,sounded=false
  const finished=new Promise(r=>resolve=r)
  function finish(){
    if(ended)return
    ended=true;cancelAnimationFrame(frame);clearTimeout(timer)
    root.remove();resolve()
  }
  const result={finish,finished}
  const duration=fast?325:slow?2520:1890
  timer=setTimeout(finish,duration+55)
  host.append(root)
  const cue=name=>{try{fx?.(name)}catch{}}
  cue(fast?'tap':'dice')
  let c,painted=false
  try{c=canvas.getContext('2d');if(c)textures()}catch{c=null}
  const start=performance.now()
  function paint(now){
    if(ended)return
    const time=max(0,now-start)
    if(time>=duration||!root.isConnected){finish();return}
    frame=requestAnimationFrame(paint)
    if(!fast&&time-last<(eco?32:12))return
    last=time
    const ms=fast||reduced||!c?1050:time
    const w=canvas.clientWidth,h=canvas.clientHeight
    const scale=min(w/(faces.length*1.4+.6),h*.245,faces.length===1?115:98)
    const y=h*.443,ratio=min(window.devicePixelRatio||1,eco?1:2,sqrt(1350000/max(w*h,1)))
    if(c&&scale>0&&(!painted||canvas.width!==round(w*ratio)||canvas.height!==round(h*ratio))){
      painted=fast||reduced||ms>1300
      if(canvas.width!==round(w*ratio)||canvas.height!==round(h*ratio)){
        canvas.width=round(w*ratio);canvas.height=round(h*ratio)
      }
      c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,canvas.width,canvas.height)
      c.setTransform(scale*ratio,0,0,scale*ratio,w*.5*ratio,y*ratio)
      faces.forEach((n,i)=>toss(c,n,i,faces.length,ms,eco||reduced))
    }
    root.style.opacity=min(fast||reduced?1:clamp(time/130),clamp((duration-time)/(fast?45:150)))
    const reveal=clamp((ms-808)/165)
    score.style.top=(y+scale*.79)+'px'
    score.style.opacity=clamp(reveal*2)
    score.style.transform='translateX(-50%) scale('+(1-(1-reveal)**3*.35+sin(reveal*PI)*.105)+')'
    if(reveal&&!sounded){sounded=true;if(!fast)cue('select')}
  }
  paint(start)
  return result
}
