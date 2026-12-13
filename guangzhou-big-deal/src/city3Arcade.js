// Buildings, the market workshops and the trees are sized relative to a 2.5-unit square.
const cream='#fff0c0',gold='#ffb334',red='#dc3834',dark='#1a455b',teal='#156761',wood='#943328'
const palette=[
 // wall, sign, sunscreen, roof, window, vertical sign, roof style
 ['#ffbe6c','#ab2920','#d44329','#ae3826',0,'街坊','tile'],
 ['#ffda99','#135f50','#e34c2d','#26837c',1,'老字号','tile'],
 ['#cfe0bb','#22667b','#408baa','#495e70',6,'开市','flat'],
 ['#d16853','#702644','#cb3b36','#8a3727',2,'东山','tile'],
 ['#b3dfed','#164773','#367bea','#7080ad',0,'花城','glass'],
 ['#f3c892','#6f2550','#913b5e','#3a7564',4,'猎德','tile'],
 ['#84bdaf','#175449','#1fa471','#486e75',3,'布市','flat'],
 ['#ff9959','#a51b2d','#cf2e26','#943627',5,'消夜','night'],
 ['#b8dbf0','#13516b','#229ce3','#257596',6,'海港','pier'],
 ['#fee0a2','#a22828','#167b67','#186658',1,'西关','tile'],
 ['#d5d4f9','#523693','#6266e7','#445ba0',1,'会展','glass'],
 ['#8be0d0','#085665','#058e7f','#408391',3,'鲜货','pier']
]
const twins=[-1,1]

function lantern(g,x,y,z,s,colour=red){
  g.blob(x,y,z,.113*s,.148*s,.113*s,colour)
  g.box(x,y+.126*s,z,.116*s,.05*s,.116*s,gold)
  g.box(x,y-.149*s,z,.083*s,.081*s,.083*s,gold)
}

function ridge(g,y,body,w=2.08,d=1.60,up=.35,decorative=false){
  const loop=(a,b,h)=>[g.at(-a,h,b),g.at(a,h,b),g.at(a,h,-b),g.at(-a,h,-b)]
  g.loft(loop(w*.5,d*.5,y),loop(w*.365,.06,y+up),body,true,.64)
  g.box(0,y+up,0,w*.85,.08,.14,body,.75,cream)
  // Rounded over-and-under tile rows catch side light in the close view.
  const glaze=['#ae3826','#8a3727','#943627'].includes(body)?'#cd4a33':'#2b9284'
  for(const s of twins)for(let i=-3;i<=3;i++){
    g.rod([i*w*.114,y+.008,s*d*.495],[i*w*.088,y+up,s*.059],.019,glaze)
  }
  if(decorative){
    for(const s of twins){
      g.rod([s*w*.36,y+up,0],[s*w*.51,y+up+.106,0],.047,cream)
      g.rod([s*w*.36,y+up,0],[s*w*.50,y,d*.50],.034,gold)
    }
  }
}

function seal(g,x,y,z,w,h,text,painter,col,fg=cream){
  g.box(x,y,z,w,h,.103,wood)
  g.panel(painter.signs,x,y,z+.056,w-.047,h-.034,painter.banner(text,col,fg))
}

function arcade(f,tile,paint,shade,decor){
  const {id,name,bx,bz,angle,area,type,price,sector}=tile
  const g=f.child(bx,0,bz,angle)
  const [body,colour,accent,ridgeColor,style,tag,form]=palette[area]
  const bank=type==='bank', market=type==='market',glass=form==='glass'||bank||market
  const tower=glass?paint.glass(id):paint.period(style)
  const width=1.91+.043*(id%3),base=1.07,upper=glass?.98+(id%3)*.2:form==='night'?.55:.68+.096*((id+2)%4)
  const cornice=base+upper,front=glass?'#d8f7ff':body
  shade(bx+.12,bz-.13,1.03,.871,.46,angle,true)
  shade(bx,bz,.99,.731,.41,angle,true)
  g.box(0,.051,0,width+.12,.102,1.78,'#b17749',1,cream)
  g.box(0,.466,-.135,width-.05,.778,1.197,dark,.55)
  g.panel(paint.walls,0,.452,.472,width-.124,.706,paint.door(glass?3:sector===0?2:area===6?1:0))
  for(const s of twins){
    g.box(s*(width/2-.063),.457,.671,.139,.752,.166,front,.65)
    g.box(s*(width/2-.063),.124,.671,.183,.161,.196,ridgeColor)
    g.box(s*(width/2-.063),.719,.671,.181,.132,.182,cream)
    if(!glass && (id%2===0||form==='night'))lantern(g,s*.726,.537,.799,.74)
  }
  const cloth=glass?3:9
  for(let i=0;i<cloth;i++){
    const w=width/cloth
    g.box(w*(i-(cloth-1)/2),.744,.721,w,.107,.427,i%2?cream:accent)
  }
  g.box(0,.934,0,width,.293,1.46,front)
  seal(g,0,.976,.744,width+.04,.40,name,paint,colour)
  g.box(0,base+upper*.5,0,width-.018,upper,1.443,front,.68)
  for(let angle=0;angle<4;angle++){
    const face=g.child(0,0,0,angle*Math.PI/2)
    const w=angle%2?1.446:width-.016,depth=angle%2?width*.5-.005:.741
    face.panel(paint.walls,0,base+upper*.5,depth,w-.069,upper-.034,tower)
    if(angle){
      face.panel(paint.walls,0,.451,depth,w-.171,.645,paint.door(glass?3:(id+angle)%3))
      face.panel(paint.signs,0,.91,depth+.016,w-.129,.302,paint.banner(name,colour))
    }
  }
  if(glass){
    for(const s of twins)g.box(.782*s,base+upper/2,.751,.048,upper,.055,'#c4fcff')
    g.box(0,base+upper*.55,.757,width,.061,.063,bank?gold:cream)
  }else if(form==='tile'){
    g.box(0,base+.161,.758,width*.75,.053,.245,cream)
    for(let i=-2;i<=2;i++)g.box(i*width*.175,base+.248,.842,.029,.189,.027,ridgeColor)
    g.box(0,base+.359,.842,width*.729,.042,.058,ridgeColor)
    if(id%3!==2)for(const s of twins){
      g.box(s*.545,base+.217,.761,.206,.114,.126,wood)
      g.blob(s*.545,base+.309,.767,.124,.102,.095,'#4ca953')
      g.blob(s*.545+.045,base+.366,.815,.071,.068,.063,'#f56867')
    }
  }
  if(id%2===1||form==='night'||id===6){
    const s=id%3===1?-1:1
    const label=price?(sector===0?'好味':tag):'开市'
    const x=s*(width*.5-.092),y=base+upper*.50+.082
    g.box(x,y,.818,.347,.83,.125,colour)
    g.panel(paint.signs,x,y,.885,.32,.811,paint.blade(label,glass?'#8cdef4':'#ffdb63',glass?dark:wood))
  }

  // Only the roof's vertex slices move. The windows of extra floors are instanced by cityPieces.
  const segments=price?[g.b,paint.walls,paint.signs].map(b=>[b,b.size]):[]
  g.box(0,cornice+.051,0,width+.128,.116,1.588,cream,.68,ridgeColor)
  if(glass){
    g.box(.04,cornice+.207,-.047,width*.731,.236,1.103,ridgeColor,1,'#def8f4')
    g.box(-.21,cornice+.364,.032,width*.34,.109,.744,body)
    for(let j=0;j<2;j++)g.box(.36+j*.173,cornice+.467+j*.08,-.25,.056,.362+j*.16,.056,cream)
    if(bank||market){
      g.drum(.04,cornice+.471,.059,.288,.122,.278,gold,12)
      g.drum(.04,cornice+.54,.059,.207,.025,.194,'#ffe772',12)
    }
  }else if(form==='flat'){
    for(const s of twins)g.box(.863*s,cornice+.16,0,.074,.147,1.47,body)
    g.drum(.451,cornice+.321,-.143,.196,.436,.196,'#93bdbe',10)
    g.drum(.451,cornice+.552,-.143,.218,.052,.218,'#f4fff6',10)
    g.box(-.243,cornice+.193,-.103,.629,.21,.68,'#a0b4ba',1,'#ceded5')
  }else if(form==='night'||form==='pier'){
    const line=form==='night'?'夜市开档':area===8?'南沙直达':'鲜货到港'
    for(const s of twins)g.box(s*.542,cornice+.35,0,.05,.55,.048,wood)
    for(const yaw of [0,Math.PI])seal(g.child(0,0,0,yaw),0,cornice+.394,.053,1.53,.388,line,paint,form==='night'?red:teal,'#fff098')
    for(let j=-2;j<=2;j++)lantern(g,.368*j,cornice+.203,.65,.59,j%2===0?red:gold)
  }else{
    ridge(g,cornice+.113,ridgeColor,width+.122,1.616,id===6?.452:.323,area===1||area===9)
    if(id===6||id===3){
      seal(g,0,cornice+.186,.767,.974,.303,id===6?'一盅两件':'南狮',paint,teal)
    }
  }
  if(price)paint.roofs.push({width,cornice,id,parts:segments.filter(([b,lo])=>b.size>lo).map(([batch,lo])=>({
    batch,lo,hi:batch.size,baseline:batch.p.slice(lo*3,batch.size*3)
  }))})
  const [x,,z]=g.at(-.33+.22*(id%4),0,1.061)
  decor.person(x,z,1.11)
}

function opening(f,tile,painter,shade,decor){
  const {bx,bz,angle,name,area,type,id}=tile,g=f.child(bx,0,bz,angle)
  const colour=palette[area][1], roof=palette[area][3]
  shade(bx,bz,1.013,.91,.42,angle,true)
  if(type==='start'){
    const [x,,z]=g.at(0,0,-.42)
    decor.tree(x,z,2.42,false)
    for(const s of twins){
      g.box(.882*s,.812,.408,.125,1.624,.129,'#a62522')
      g.box(.882*s,.146,.408,.226,.286,.212,cream)
      g.box(.882*s,1.303,.408,.19,.111,.207,gold)
      lantern(g,.693*s,1.075,.451,1.21)
      const [u,,v]=g.at(.689*s,0,.813)
      decor.flowers(u,v,.304,'#fa4f73')
    }
    g.box(0,1.497,.406,2.03,.221,.331,wood)
    for(const s of twins)g.box(.868*s,1.573,.412,.3,.096,.361,gold)
    const gate=g.child(0,0,.399)
    ridge(gate,1.61,teal,2.267,.821,.327,true)
    seal(g,0,1.38,.851,1.38,.42,'番禺市桥',painter,red,'#ffe595')
    for(const s of twins)g.drum(.435*s,.244,.205,.227,.45,.211,red,8)
    return
  }
  const metro=type==='metro',stall=type==='workshop'
  if(metro){
    g.box(0,.11,0,1.981,.218,1.362,'#b57659',1,cream)
    g.box(0,.65,0,1.68,.917,1.186,dark)
    g.panel(painter.walls,0,.643,.604,1.584,.86,painter.door(3))
    g.box(0,1.171,0,2.07,.284,1.47,'#ca313b',1,'#f9d9aa')
    seal(g,0,1.165,.799,1.761,.397,name,painter,'#c73334')
    for(let i=-4;i<=4;i++)g.box(.218*i,1.351,0,.191,.083,1.31,'#9bd5dc')
    for(const s of twins)g.box(.851*s,.592,.544,.146,1.07,.14,red)
    return
  }
  if([8,28,44,64].includes(id)){
    decor.tree(bx,bz,1.47,true)
    g.box(0,.32,.708,.085,.641,.086,wood)
    seal(g,0,.521,.764,1.478,.417,name,painter,colour)
    g.child(0,0,0,Math.PI).panel(painter.signs,0,.521,-.709,1.442,.37,painter.banner(name,colour))
    return
  }
  const col=stall?'#473595':colour
  g.box(0,.098,0,2.03,.195,1.465,wood,1,cream)
  g.box(0,.399,.093,1.693,.54,1.088,col,.62,gold)
  g.box(0,.688,.131,1.76,.073,1.03,cream)
  for(const s of twins){
    g.box(s*.794,.835,0,.084,1.428,.084,wood)
    lantern(g,.772*s,1.141,.44,.856)
  }
  if(stall){
    for(let i=-2;i<=2;i++){
      const p=g.child(i*.261,0,.382,PI_10*i)
      p.box(0,.912,0,.253,.376,.047,['#ec5140','#4daac3','#6f5fd5','#21a86e','#ffaf45'][i+2])
      p.box(0,.926,.031,.12,.188,.021,cream)
    }
  }else for(let i=-3;i<=3;i++)g.blob(i*.191,.811,.45,.1,.097,.092,i%2===0?gold:'#f46269')
  g.box(0,1.405,0,1.94,.115,1.331,cream)
  ridge(g,1.458,stall?'#7967c4':roof,2.107,1.451,.31,area===1)
  seal(g,0,1.369,.675,1.49,.384,name,painter,col)
  const [x,,z]=g.at(-.598,0,.939);decor.person(x,z,1.101)
}
const PI_10=Math.PI/10
export function frontage(f,t,paint,shade,decor){
  if(t.price||t.type==='bank'||t.type==='market')arcade(f,t,paint,shade,decor)
  else opening(f,t,paint,shade,decor)
}
