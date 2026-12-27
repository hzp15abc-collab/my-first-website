var Y=Math.PI,me=2*Y,Q=[0,1,0],Ne=[0,0,1],b=(o,f)=>[o[0]+f[0],o[1]+f[1],o[2]+f[2]],$=(o,f)=>[o[0]-f[0],o[1]-f[1],o[2]-f[2]],u=(o,f)=>[o[0]*f,o[1]*f,o[2]*f],T=(o,f,h)=>b(u(o,1-h),u(f,h)),G=(o,f)=>[o[1]*f[2]-o[2]*f[1],o[2]*f[0]-o[0]*f[2],o[0]*f[1]-o[1]*f[0]],_=o=>u(o,1/(Math.hypot(...o)||1)),le=o=>()=>(o=Math.imul(1664525,o)+1013904223>>>0)/4294967296,Fe=`
 void main(){
  vec4 w=modelMatrix*vec4(position,1.);
  vec4 eye=viewMatrix*w;
  pp=position;nn=normal;col=color;tex=uv;
  tag=surface;
  gl_Position=projectionMatrix*eye;
 }
`,ve=`attribute float surface; attribute vec3 color;
 varying vec3 col,pp,nn;varying vec2 tex; varying float tag;`+Fe,ee=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }
`,Pe=`
 varying vec3 col,pp,nn;varying vec2 tex; varying float tag;
 uniform sampler2D speckle,ground,leaves,letters;uniform float clock,day,mist,avenue;
 uniform vec4 bounds;
 uniform vec3 horizon;
 uniform mat4 planeUV;
 uniform float reflectOn;
 uniform sampler2D mirror;
 vec3 floorlight(vec3 p){
    vec2 k=(p.xz-bounds.xy)*bounds.zw+.5;
    return texture2D(ground,clamp(k,.001,.999)).rgb;
 }
 void main(){
  vec3 e=cameraPosition-pp;
  float dist=length(e); vec3 V=e/max(dist,.001); vec3 N=normalize(nn);
  if(dot(N,V)<0.) N=-N;
  vec2 t=pp.xz*abs(N.y)+vec2(pp.x+pp.z,pp.y)*(1.-abs(N.y))+.016*tex;
  vec4 base=texture2D(speckle,t*.291);
  vec3 terrain=floorlight(pp);
  float NdV=clamp(dot(N,V),0.,1.);
  float f=pow(1.-NdV,3.5);
  vec3 c=col;
  vec3 moon=normalize(vec3(.393,.8,.415));
  float diffuse=max(0.,dot(N,moon));
  vec3 illum=(.39+.32*N.y+.38*diffuse)*vec3(.69,.84,1.)+day*vec3(.78+.67*diffuse+.36*N.y);
  float rain=.3+.7*base.g;
  if(tag<.5){
    c*=illum*(.64+.29*base.r+.11*base.g)+terrain*1.28*exp(-abs(pp.y)*.46);
    c+=vec3(.021,.028,.038)*f*rain;
  }else if(tag<1.5){
    // 法线扰动随观察方向显露锈钢与亮边
    N=normalize(N+.026*(base.rgb-.5));vec3 R=reflect(-V,N);
    float strip=1.-smoothstep(.02,.21,abs(R.y+.12));
    c=c*(.19*illum+.038+.79*max(0.,R.y)*vec3(.7,.8,.97)+
      vec3(.94,.88,.8)*strip+terrain*2.*exp(-abs(pp.y)*.5))*(.65+.67*base.g);
    c+=vec3(.54,.66,.75)*(.115*f+pow(max(0.,dot(R,moon)),55.));
  }else if(tag<2.5){
    // 发光型材
    c*=1.-day*.72;
  }else if(tag<3.5){
    // 玻璃幕墙，视角相关天空反射
    vec3 R=reflect(-V,N);
    float line=smoothstep(.37,.39,R.y)-smoothstep(.39,.45,R.y);
    c=c*(.50+.24*R.y+.55*line)+(.35*day+.63*f)*mix(vec3(.07,.12,.15),vec3(.32,.46,.61),smoothstep(-.1,.65,R.y));
    c*=.92+.14*base.g;
  }else if(tag<4.5){
    // 破损的砖石让位于实际体积而非照片纹理
    vec4 detail=texture2D(speckle,t*.64);
    vec4 stain=texture2D(speckle,t*.083);
    float aged=.5+.5*sin(pp.x*7.6+sin(pp.z*3.46)*1.77+pp.z*1.96);
    float moss=smoothstep(.532,.647,.41*stain.b+.19*base.b+.18*detail.r+.18*aged)*(1.-smoothstep(-1.24,-.85,pp.y));
    float grit=texture2D(speckle,t*3.21).g;
    c*=.72+grit*.57;
    float n=.32+.6*base.r+.68*detail.g+.26*stain.g;
    c*=mix(vec3(1.),vec3(.21,.371,.062),moss)*n;
    float k=mod((pp.z-10.74)+.92,1.84)-.92;
    float lt=length(vec2((abs(pp.x)-.763)*1.24,k+.435));
    float second=length(vec2((pp.x+.47)*.93,k-.38));
    float pool=exp(-lt*lt*7.6)+.69*exp(-second*second*6.2);
    float weather=smoothstep(.24,.58,.58*(stain.r*.17+stain.g*.83)+.42*detail.b);
    float age=.457+.693*weather;
    vec3 irradiance=vec3(.377,.341,.296)+pool*vec3(4.11,3.61,2.92);
    c*=irradiance*(.59+.43*diffuse+.48*max(0.,N.y))*age;
    c+=vec3(.15,.115,.056)*pool*pool;
    // 表面以空间投影采样，与观察者移动无关。侧壁粗粒落在分层纹路里。
    float wall=step(-1.16,pp.y)*(1.-step(-.34,pp.x))*step(-1.17,pp.x);
    vec2 uvw=vec2(pp.x*.82-pp.z,pp.y+.016*sin(pp.z*7.+pp.x*4.));
    float sand=texture2D(speckle,uvw*1.05).r;
    float band=abs(fract(uvw.y*8.216+grit*.35)-.5);
    vec3 rock=vec3(.879,.773,.733)*(.58+.74*sand)*(.56+.52*smoothstep(.04,.21,band));
    c=mix(c,c*rock,wall);
    c*=.71+.29*smoothstep(.0,.25,abs(abs(pp.x)-1.86));
  }else if(tag<5.5||tag>8.5){
    // 石材街面、沥青与水洼。潮处采样同一场景的镜像相机
    vec4 stone=texture2D(speckle,t*.053);
    float wetness=smoothstep(.39,.68,stone.b+.33*(base.r-.5));
    float roughness=1.-.85*wetness;
    vec2 uu=tex+vec2(0.,mod(floor(tex.x),2.)*.5);
    vec2 g=min(fract(uu),1.-fract(uu));
    float edge=min(g.x,g.y);
    float aa=clamp(max(fwidth(uu.x),fwidth(uu.y))*.45,.001,.065);
    float mortar=mix(smoothstep(.003-aa,.013+aa,edge+.006*(base.r-.5)),.96,smoothstep(.016,.12,aa));
    float paver=.81+.37*texture2D(speckle,floor(uu)*.031).r;
    if(tag>8.5){mortar=1.;paver=1.;}
    c*=.48+.49*base.r+.35*stone.b;
    c*=((.42+.79*mortar)*paver)*(.075*illum+.68*terrain);
    c+=terrain*terrain*(.015+.064*rain+.064*f);
    vec4 hp=planeUV*vec4(pp,1.);
    vec2 suv=hp.xy/max(.00001,hp.w)*.5+.5;
    vec2 grain=(base.rb-.5)*vec2(.023,.136)*roughness;
    vec3 glimpse=texture2D(mirror,clamp(suv+grain,.001,.999)).rgb;
    float film=(.031+.48*f)*(.23+.65*wetness)*mortar;
    c+=mix(vec3(.05,.07,.1)+terrain*.7,glimpse,reflectOn)*film*.59;
  }else if(tag<6.5){
    vec4 a=texture2D(leaves,tex+vec2(sin(.88*clock+pp.y*2.+pp.z)*.011*tex.y,0.));if(a.a<.47)discard;
    c*=a.rgb*(.22+.32*diffuse+.89*day+terrain*.4);c+=a.rgb*vec3(.012,.024,.013);
  }else if(tag<7.5){
    vec4 a=texture2D(letters,tex);
    c*=a.rgb*(1.-.6*day);
  }else{
    // 江南西网面夜灯。白天看见玻璃背板与灰色型材，夜里才见到红色。
    float mesh=.68+.4*base.g+.18*cos(pp.y*1.47);
    vec3 lit=c*mesh*(.93+.069*sin(clock*.78+pp.y*.9));
    c=mix(lit,vec3(.23,.274,.296)*illum*(.56+.4*base.r)*(.36+.72*min(col.r,1.)),day);
    c+=vec3(.128,.014,.008)*min(.66,col.r)*day;
  }
  if(avenue>.5){
    float groundshade=(1.-smoothstep(2.,10.,abs(pp.y)));
    vec3 warm=vec3(.169,.096,.03);
    float ambient=.22+.57*groundshade;
    vec3 local=terrain*terrain;
    if(tag<1.5){
      c+=warm*groundshade*.21*(.54+base.g)+(.13+.27*f)*local*groundshade;
      c*=vec3(.81,.82,.826)+.157*day+.131*base.g;
      // 廊下与树池底部使用局部环境遮蔽，避免路灯把整片人行带洗白。
      if(tag>=.5)c+=vec3(.026,.042,.066)*day;
    }
    if(tag>=2.5&&tag<3.5){
       c=mix(c,c*vec3(.27,.42,.58),day);
       c+=.33*local*groundshade;
    }
    if((tag>4.5&&tag<5.5)||tag>8.5){
       vec3 lighting=terrain*terrain;
       c+=mix(lighting*vec3(.54,.29,.14)*(.48+base.g),col*(.64+.61*base.g),day);
       if(tag<5.5)c*=.83+.17*day;
       if(tag>8.5){
          c+=vec3(.016,.011,.01)*(.45+base.g)*(1.-day);
          c+=vec3(.037,.033,.031)*day;
          c+=vec3(.11,.05,.01)*.44*exp(-pow(abs(pp.x-34.)*.21,2.))*rain*(1.-day);
       }
    }
    if(tag>5.5&&tag<6.5)c*=vec3(.26,.32,.23)+vec3(.17,.18,.13)*day;
    c*=.836+.25*base.g+.06*base.r;
  }
  float veiling=1.-exp(-mist*dist*dist*.00011*(1.-.53*day));
  c=mix(c,horizon,min(.94,veiling));
  gl_FragColor=vec4(c,1.);
 `+ee;function Ue(o){let f=le(2295),h=256,P=new Uint8Array(h*h*4),R=Array.from({length:h*h},f);function O(S,B,M){let y=Math.floor(S),x=Math.floor(B),A=(I,ne)=>R[I%M+ne%M*256],D=S-y,U=B-x;return D=D*D*(3-2*D),U=U*U*(3-2*U),((1-D)*A(y,x)+D*A(y+1,x))*(1-U)+((1-D)*A(y,x+1)+D*A(y+1,x+1))*U}for(let S=0;S<h*h;S++){let B=S%h/h,M=(S>>8)/h,y=x=>O(B*x,M*x,x);P[4*S]=f()*255,P[4*S+1]=(.38*f()+.38*y(76)+.24*y(28))*255,P[4*S+2]=(.4*y(8)+.34*y(18)+.16*y(48)+.1*y(128))*255,P[4*S+3]=255}let F=new o.DataTexture(P,h,h);return F.wrapS=F.wrapT=o.RepeatWrapping,F.magFilter=o.LinearFilter,F.minFilter=o.LinearMipmapLinearFilter,F.generateMipmaps=!0,F.needsUpdate=!0,F}function ie(o,f,h,P){let R=document.createElement("canvas");R.width=f,R.height=h,P(R.getContext("2d"),f,h);let O=new o.CanvasTexture(R);return O.anisotropy=2,O.needsUpdate=!0,O}function je(o){let f=le(326);return ie(o,256,256,(h,P,R)=>{for(let O=0;O<24;O++){let F=2*Y*f(),S=.44+.48*f(),B=128+Math.cos(F)*S*96,M=128+Math.sin(F)*S*96;h.strokeStyle="#544b2d",h.lineWidth=2,h.beginPath(),h.moveTo(128,128),h.quadraticCurveTo(B*.5+69,M*.5+60,B,M),h.stroke();for(let y=0;y<21;y++){let x=f(),A=128+(B-128)*x+(f()-.5)*40,D=128+(M-128)*x+(f()-.5)*32,U=f()*.43+.1+.35*x;h.fillStyle="rgb("+Math.round(98*U)+","+Math.round(171*U)+","+Math.round(70*U)+")",h.beginPath(),h.ellipse(A,D,5+9*f(),3+f()*3,F-.55+f()*1.1,0,2*Y),h.fill()}}})}function Ae(o,{quality:f=1,seed:h=61,center:P=[0,0],size:R=[55,68],night:O=2899282,mist:F=1.8,mirrors:S=!0,avenue:B=!1}={}){let M=new o.Group,y=Math.max(0,Math.min(2,f|0)),x=le(h),A=new Map,D=e=>typeof e!="number"?e:(A.has(e)||A.set(e,new o.Color(e).toArray()),A.get(e)),U=(e,a=1)=>u(D(e),a),I=new Set,ne=[],Z=new Map,te=[],se=[],Oe=[],L="房屋",V={},H,J=0,ce=[],Be=[],pe=new o.Color(O),ae=ie(o,1024,512,e=>{e.fillStyle="#0a0d12",e.fillRect(0,0,1024,512)}),K=e=>(I.add(e),e),q=e=>{L=e};function ge(){return Z.has(L)||Z.set(L,{p:[],c:[],n:[],t:[],s:[],i:[]}),Z.get(L)}function X(e,a,n,t,s,c=0,l=[[0,0],[1,0],[1,1],[0,1]],r,p){let i=ge(),m=i.p.length/3,v=r||_(G($(a,e),$(t,e))),d=D(s),g=0;for(let w of[e,a,n,t])i.p.push(...w),i.t.push(...l[g]),i.s.push(c),i.c.push(...p?u(d,p[g]):d),i.n.push(...typeof v[0]=="number"?v:v[g]),g++;i.i.push(m,m+1,m+2),n!==t&&i.i.push(m,m+2,m+3)}function C(e,a,n,t,s=0,c){let l=b(e,u(b(a,n),-.5)),r=b(l,a),p=b(l,n);X(l,r,b(r,n),p,t,s,c)}function he(e,a,n,t,s,c,l,r=0,p=0){let i=[t*Math.cos(p),0,-t*Math.sin(p)],m=[0,s,0],v=[c*Math.sin(p),0,c*Math.cos(p)],d=[e,a,n];for(let g of[1,-1])C(b(d,u(v,g*.5)),u(i,g),m,l,r),C(b(d,u(i,g*.5)),u(v,-g),m,l,r),C(b(d,u(m,g*.5)),i,u(v,-g),l,r)}function xe(e,a,n,t,s,c=0,l=0,r=Q){let p=$(a,e),i=_(G(_(p),r));Math.hypot(...i)||(i=[1,0,0]);let m=_(G(i,p)),v=u(b(u(i,Math.cos(l)),u(m,Math.sin(l))),n),d=u(b(u(i,-Math.sin(l)),u(m,Math.cos(l))),t),g=T(e,a,.5);for(let w of[1,-1])C(b(g,u(d,w*.5)),u(v,w),p,s,c),C(b(g,u(v,w*.5)),u(d,-w),p,s,c),C(b(g,u(p,w*.5)),v,u(d,-w),s,c)}function E(e,a,n,t,s,c=0,l=8,r=!1,p=!1){let i=_($(a,e)),m=_(G(i,Math.abs(i[1])<.9?Q:Ne)),v=G(i,m),d,g,w;for(let N=0;N<=l;N++){let W=N/l*me,z=b(u(m,Math.cos(W)),u(v,Math.sin(W))),k=b(e,u(z,n)),j=b(a,u(z,t));N&&(X(d,k,j,g,s,c,void 0,p?void 0:[w,z,z,w]),r&&(X(d,k,e,e,s,c,void 0,u(i,-1)),X(g,j,a,a,s,c,void 0,i))),d=k,g=j,w=z}}function ye(e,a,n,t=2,s=8,c=5){let l;for(let r=0;r<=c;r++){let p=-Y*.5+Y*r/c,i=Math.cos(p),m=Math.sin(p),v=[];for(let d=0;d<=s;d++){let g=d/s*me,w=[Math.cos(g)*i,m,Math.sin(g)*i],N=b(e,w.map((W,z)=>W*a[z]*.5));v.push([N,w]),d&&r&&X(l[d-1][0],v[d-1][0],N,l[d][0],n,t,void 0,[l[d-1][1],v[d-1][1],w,l[d][1]])}l=v}}function fe(e,a,n,t=.38){te.push([e,typeof a=="number"?[a,a]:a,D(n),t])}function de(e,a,n,t,s,c=.52,l=0){ce.push({x:e,z:a,w:n,d:t,hex:s,str:c,angle:l})}function ue(e,a,n,t,s=.71,c=0){se.push({x:e,z:a,w:n,d:t,str:s,angle:c})}function be(e,a,n,t,s="#171735",c="#fbdf8d",l=1){if(J>=16)throw Error("题字图册已满");let r=J%4*256,p=Math.floor(J/4)*128;J++;let i=ae.image.getContext("2d");i.save(),i.translate(r,p),i.fillStyle=s,i.fillRect(0,0,256,128),typeof t=="function"?t(i):(i.fillStyle=c,i.font='600 60px "PingFang SC",sans-serif',i.textBaseline="middle",i.textAlign="center",i.fillText(t,128,66,230)),i.restore(),ae.needsUpdate=!0;let m=(r+2)/1024,v=1-(p+2)/512,d=v-124/512,g=m+252/1024;C(e,a,n,[l,l,l],7,[[m,d],[g,d],[g,v],[m,v]])}function we(e,a,n,t,s=7960694,c=[.46,.83],l=0,r=!1){let p=L;q("石面");let i=(e-n/2)/c[0],m=(a-t/2)/c[1],v=(e+n/2)/c[0],d=(a+t/2)/c[1];C([e,l,a],[n,0,0],[0,0,t],s,r?9:5,[[i,m],[v,m],[v,d],[i,d]]),q(p)}function Me(e,a,n,t=1,s=!1){let c=L;q("行道树");let l=[e,n-.08,a],r=[e+.08,n+2.61*t,a-.09];E(l,r,.234*t,.132*t,6049863,0,10);for(let p=0;p<5;p++){let i=p*2.4+x()*.6,m=(.56+x()*.58)*t,v=[Math.sin(i),0,Math.cos(i)],d=b(r,u(v,m));d[1]+=t*(.85+1.31*x());let g=b(T(r,d,.38),[.22*x(),-.12,.27*x()]);E(T(l,r,.76+.2*x()),g,.118*t,.083*t,5327939,0,7),E(g,d,.087*t,.035*t,5851197,0,6);let w=[3,5,8][y];for(let N=0;N<w;N++){let W=i+N*2.447+x()*.43,z=[Math.cos(W),0,Math.sin(W)],k=b(d,b(u(z,x()*1.12*t),[0,(x()-.37)*1.36*t,0]));N%3===1&&E(g,k,.054*t,.018*t,5588790,0,5);let j=(1.59+x())*t,re=u([.55,1,.78],.16+.28*x()+Math.max(0,k[1]-4)*.09);C(k,u(z,j),[0,j*.9,0],re,6),C(k,u(G(Q,z),j),u(_(b(z,[0,.6+x(),0])),j),re,6),C(k,u(z,j*.9),u(_(b(G(Q,z),[0,.44,0])),j),re,6)}}if(s){for(let p=0;p<(y?53:23);p++){let i=p*.88,m=(p+.6)/(y?54:24),v=b(T(l,r,m),[(.245-.079*m)*Math.cos(i),0,(.245-.079*m)*Math.sin(i)]);C(v,[.031,0,0],[0,.031,0],[3,1.91,.56],2),fe(v,.21,[1,.52,.14],.42)}de(e,a,2.7,2.83,"#ffc763",.31)}ue(e,a,1.29*t,.86*t,.85),q(c)}function ke(){let e=[384,640,960][y];return ie(o,e,e,a=>{a.fillStyle="#101824",a.fillRect(0,0,e,e),a.scale(e/R[0],e/R[1]),a.translate(R[0]/2-P[0],R[1]/2-P[1]);for(let n of[...ce,...se]){a.save(),a.translate(n.x,n.z),a.rotate(n.angle),a.scale(n.w,n.d),a.globalCompositeOperation=n.hex?"lighter":"source-over",a.globalAlpha=n.str;let t=a.createRadialGradient(0,0,0,0,0,1),s=n.hex||"#000000";t.addColorStop(0,s),t.addColorStop(.34,s+"91"),t.addColorStop(1,s+"00"),a.fillStyle=t,a.fillRect(-1,-1,2,2),a.restore()}})}function oe(e,a,n){let t=new o.BufferGeometry;for(let[c,l,r]of[["position",a.p,3],["normal",a.n,3],["uv",a.t,2],["color",a.c,3],["surface",a.s,1]])t.setAttribute(c,new o.Float32BufferAttribute(l,r));t.setIndex(a.i),t.computeBoundingSphere();let s=new o.Mesh(t,n);return s.name=e,s.matrixAutoUpdate=!1,M.add(s),s}function Se(){if(!te.length)return;let e={p:[],c:[],n:[],t:[],s:[],i:[]};for(let[t,s,c,l]of te){let r=e.p.length/3;for(let p of[[-1,-1],[1,-1],[1,1],[-1,1]])e.p.push(...t),e.c.push(...c),e.n.push(s[0],s[1],l),e.t.push(...p),e.s.push(0);e.i.push(r,r+1,r+2,r,r+2,r+3)}let a=new o.ShaderMaterial({transparent:!0,depthWrite:!1,blending:o.AdditiveBlending,uniforms:V,vertexShader:`attribute vec3 color; varying vec4 glow; varying vec2 pt; uniform float day;
   void main(){
    vec4 v=modelViewMatrix*vec4(position,1.);
    pt=uv;glow=vec4(color,normal.z*(1.-.8*day)*exp(-max(.0,-v.z-12.)*.014));
    v.xy+=uv*normal.xy*.5;v.z+=.058;
    gl_Position=projectionMatrix*v;
   }`,fragmentShader:`varying vec4 glow; varying vec2 pt;
    void main(){
      float d=length(pt);
      gl_FragColor=vec4(glow.rgb,glow.a*max(0.,1.-d)*(.24*exp(-1.72*d)+.62*exp(-7.3*d)+.78*exp(-74.*d)));
     `+ee}),n=oe("光晕",e,a);n.frustumCulled=!1,n.renderOrder=10}function ze(){let e=new o.Mesh(new o.SphereGeometry(178,24,12),new o.ShaderMaterial({side:o.BackSide,depthWrite:!1,uniforms:V,vertexShader:`varying vec3 d;
    void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,fragmentShader:`varying vec3 d;uniform vec3 horizon;uniform float day;uniform sampler2D speckle;
    void main(){float y=clamp(normalize(d).y*1.31,0.,1.);
    vec3 k=normalize(d);vec3 head=mix(horizon,mix(vec3(.001,.004,.023),vec3(.111,.439,1.275),day),sqrt(y));
    if(day>.001){
     vec2 at=k.xz/max(.05,k.y+.147);
     float field=.74*texture2D(speckle,at*.196).b+.26*texture2D(speckle,at*.388).b;
     head=mix(head,vec3(1.61,1.75,1.89),.83*smoothstep(.46,.65,field));
    }
    gl_FragColor=vec4(head,1.);
   `+ee}));e.name="天幕",e.renderOrder=-30,e.frustumCulled=!1,M.add(e)}function De(){let e=M.getObjectByName("石面");if(!e)return;let a=!1,n=null;if(y&&S){n=new o.WebGLRenderTarget(y===1?512:832,y===1?364:584,{depthBuffer:!0,stencilBuffer:!1,generateMipmaps:!1,minFilter:o.LinearFilter,magFilter:o.LinearFilter}),I.add(n);let t=new o.PerspectiveCamera,s=new o.Vector3,c=new o.Vector3,l=-10;e.onBeforeRender=(r,p,i)=>{if(a||i===t||p.overrideMaterial||!i.isPerspectiveCamera||i.position.y<.04||!M.parent)return;let m=V.clock.value;if(y===1&&m>l&&m-l<.038)return;l=m;let v=r.getRenderTarget(),d=r.xr.enabled,g=r.shadowMap.autoUpdate,w=["石面","古道地层","盖面","投影边带"].map(k=>M.getObjectByName(k)).filter(Boolean),N=w.map(k=>k.visible),W=r.info.autoReset,z=r.autoClear;a=!0;try{w.forEach(k=>k.visible=!1),i.getWorldPosition(t.position),t.position.y*=-1,i.getWorldDirection(s),s.y*=-1,c.set(0,1,0).transformDirection(i.matrixWorld),c.y*=-1,t.up.copy(c),t.lookAt(s.add(t.position)),t.projectionMatrix.copy(i.projectionMatrix),t.projectionMatrixInverse.copy(i.projectionMatrixInverse),t.updateMatrixWorld(),V.planeUV.value.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),r.xr.enabled=!1,r.shadowMap.autoUpdate=!1,r.info.autoReset=!1,V.mirror.value=V.speckle.value,V.reflectOn.value=0,r.setRenderTarget(n),r.autoClear=!0,r.render(M,t),V.mirror.value=n.texture,V.reflectOn.value=1}finally{r.setRenderTarget(v),r.autoClear=z,r.xr.enabled=d,r.shadowMap.autoUpdate=g,r.info.autoReset=W,w.forEach((k,j)=>k.visible=N[j]),a=!1}},e.renderOrder=-12}}function Re(e,a,n,t,s=.013){let c=L;q("盖面"),C([e,s,a],[n,0,0],[0,0,t],16777215),q(c)}let Ve=`varying vec3 pp;uniform mat4 planeUV;uniform sampler2D mirror,ground,speckle;uniform float reflectOn;uniform vec4 bounds;
 void main(){
   vec3 V=normalize(cameraPosition-pp);float f=pow(1.-clamp(V.y,0.,1.),2.35);
   vec4 hp=planeUV*vec4(pp,1.);
   vec2 u=hp.xy/max(.0001,hp.w)*.5+.5;
   vec3 m=texture2D(speckle,pp.xz*.12).rbg;
   vec3 c=texture2D(mirror,clamp(u+.0018*(m.xy-.5),.001,.999)).rgb;
   vec3 low=texture2D(ground,(pp.xz-bounds.xy)*bounds.zw+.5).rgb;
   // 轻量档不做二次绘制。把视线绕水平盖面反射后，与街廊、树下灯列及远墙所在平面相交。
   // 仅用同一组场景的方向与色调估算反光，不采集屏幕或照片，俯看时按菲涅耳衰减。
   if(reflectOn<.5){
      vec3 dir=vec3(-V.x,V.y,-V.z);
      dir.xz+=.0025*(m.xy-.5);
      float side=step(0.,dir.x);
      float distanceX=(9.63-sign(dir.x)*pp.x)/max(.0001,abs(dir.x));
      float distanceZ=(22.+sign(-dir.z)*pp.z)/max(.0001,abs(dir.z));
      vec3 wall=pp+dir*min(distanceX,distanceZ);
      float lane=mix(wall.z,wall.x,step(distanceZ,distanceX));
      vec2 tile=vec2((lane+.51)/1.34,wall.y/2.348);
      float tint=texture2D(speckle,(floor(tile)+.5)*.028).r;
      vec2 line=abs(fract(tile)-.5);
      float pane=1.-smoothstep(.33,.47,max(line.x,line.y));
      float strip=1.-smoothstep(.012,.115,abs(line.x-.385));
      float sill=1.-smoothstep(.01,.055,abs(wall.y-4.023)*.12);
      vec3 shop=mix(vec3(.3,.69,1.),vec3(1.,.582,.187),step(.501,tint));
      float lit=smoothstep(.26,.68,tint)*(pane*.62+1.45*strip)*smoothstep(0.,.6,wall.y);
      vec3 arcade=vec3(.023,.037,.059)+shop*lit*.553+vec3(.397,.264,.16)*sill;
      arcade*=1.-.72*step(distanceZ,distanceX);
      vec3 sky=vec3(.031,.041,.082)+.083*low;
      c=mix(arcade,sky,smoothstep(6.,11.,wall.y));
      if(dir.x<-.011){
        vec3 lamps=pp+dir*((-3.-pp.x)/dir.x);
        float g=length(vec2(fract(lamps.z*.348+.117)-.5,(lamps.y-4.)*.51));
        float bloom=(1.-smoothstep(.08,.319,g));
        float shade=texture2D(speckle,lamps.zy*.213).b;
        c=mix(c,vec3(.016,.053,.025),smoothstep(.28,.54,shade)*smoothstep(3.71,5.,lamps.y));
        c+=vec3(1.49,.038,.015)*bloom;
      }
   }
   float glint=clamp(dot(c,vec3(.26,.51,.23))*.81,.0,.74);
   gl_FragColor=vec4(c*(.9+.12*m.g)+vec3(.002,.013,.016),
     clamp(.054+.90*f+.48*glint+.02*m.r,.0,.985));
 `+ee;function Ce(e){let a=K(Ue(o));H=K(ke()),H.flipY=!1,H.needsUpdate=!0;for(let[l,r]of Object.entries({speckle:a,ground:H,leaves:K(je(o)),letters:K(ae),bounds:new o.Vector4(...P,1/R[0],1/R[1]),day:0,mist:F,horizon:pe,clock:0,avenue:B?1:0,planeUV:new o.Matrix4,mirror:a,reflectOn:0}))V[l]={value:r};let n=new o.ShaderMaterial({side:o.DoubleSide,uniforms:V,vertexShader:ve,fragmentShader:Pe});for(let[l,r]of Z)if(l==="盖面"){let p=new o.ShaderMaterial({uniforms:V,side:o.DoubleSide,transparent:!0,depthWrite:!1,forceSinglePass:!0,vertexShader:ve,fragmentShader:Ve}),i=oe(l,r,p);i.renderOrder=5}else oe(l,r,n);Z.clear(),ze(),Se(),De();let t=new o.HemisphereLight(12178687,9397065,1.27),s=new o.DirectionalLight(16767931,1.96);s.position.set(5.4,8.7,6.3),M.add(t,s);let c=!1;return{...e,root:M,quality:y,update(l){!c&&Number.isFinite(l)&&(V.clock.value+=Math.max(0,l))},setDay(l){V.day.value=l?1:0,pe.set(l?12246259:O)},dispose(){if(c)return;c=!0;let l=new Set;M.traverse(r=>{r.geometry&&l.add(r.geometry),r.material&&l.add(r.material)});for(let r of[...l,...I])r.dispose();M.clear(),M.removeFromParent(),I.clear()}}}return{group:q,world:M,quad:X,plane:C,slab:he,tube:E,bulb:ye,haze:fe,pool:de,shadow:ue,strut:xe,sign:be,ground:we,foliage:Me,layerGlass:Re,finishScene:Ce,q:y,r:x,color:D,tone:U}}export{Y as a,me as b,Q as c,Ne as d,b as e,u as f,T as g,_ as h,le as i,Ae as j};
