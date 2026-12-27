import{C as tt,D as X,F as ct,J as lt,K as P,L as I,M as C,N as Z,P as U,R as ft,c as Y,db as ot,ea as ut,ga as vt,ia as pt,ma as ht,na as dt,oa as gt,u as it,ua as mt,v as D,w as B}from"./KJLUEJBP.js";var Q=new B;function F(o,t,n,s,r,e){let i=2*Math.PI*r/4,l=Math.max(e-2*r,0),c=Math.PI/4;Q.copy(t),Q[s]=0,Q.normalize();let a=.5*i/(i+l),f=1-Q.angleTo(o)/c;return Math.sign(Q[n])===1?f*a:l/(i+l)+a+a*(1-f)}var W=class o extends Z{constructor(t=1,n=1,s=1,r=2,e=.1){let i=r*2+1;if(e=Math.min(t/2,n/2,s/2,e),super(1,1,1,i,i,i),this.type="RoundedBoxGeometry",this.parameters={width:t,height:n,depth:s,segments:r,radius:e},i===1)return;let l=this.toNonIndexed();this.index=null,this.attributes.position=l.attributes.position,this.attributes.normal=l.attributes.normal,this.attributes.uv=l.attributes.uv;let c=new B,a=new B,f=new B(t,n,s).divideScalar(2).subScalar(e),u=this.attributes.position.array,m=this.attributes.normal.array,v=this.attributes.uv.array,h=u.length/6,p=new B,M=.5/i;for(let w=0,g=0;w<u.length;w+=3,g+=2)switch(c.fromArray(u,w),a.copy(c),a.x-=Math.sign(a.x)*M,a.y-=Math.sign(a.y)*M,a.z-=Math.sign(a.z)*M,a.normalize(),u[w+0]=f.x*Math.sign(c.x)+a.x*e,u[w+1]=f.y*Math.sign(c.y)+a.y*e,u[w+2]=f.z*Math.sign(c.z)+a.z*e,m[w+0]=a.x,m[w+1]=a.y,m[w+2]=a.z,Math.floor(w/h)){case 0:p.set(1,0,0),v[g+0]=F(p,a,"z","y",e,s),v[g+1]=1-F(p,a,"y","z",e,n);break;case 1:p.set(-1,0,0),v[g+0]=1-F(p,a,"z","y",e,s),v[g+1]=1-F(p,a,"y","z",e,n);break;case 2:p.set(0,1,0),v[g+0]=1-F(p,a,"x","z",e,t),v[g+1]=F(p,a,"z","x",e,s);break;case 3:p.set(0,-1,0),v[g+0]=1-F(p,a,"x","z",e,t),v[g+1]=1-F(p,a,"z","x",e,s);break;case 4:p.set(0,0,1),v[g+0]=1-F(p,a,"x","y",e,t),v[g+1]=1-F(p,a,"y","x",e,n);break;case 5:p.set(0,0,-1),v[g+0]=F(p,a,"x","y",e,t),v[g+1]=1-F(p,a,"y","x",e,n);break}}static fromJSON(t){return new o(t.width,t.height,t.depth,t.segments,t.radius)}};var A=Math.PI,q=A*2,V=o=>new B(...o),d=(o,t=.48,n=.02,s=0,r=0)=>({ink:o,rough:t,metal:n,tag:s,emission:r});function yt(o){let t=o;return()=>(t=Math.imul(t,1664525)+1013904223>>>0)/4294967296}var xt=Object.freeze(new B(0,1,0)),H=[0,0,0],wt=[1,1,1],_=class{constructor(t=1){this.q=t,this.uv=[],this.p=[],this.n=[],this.c=[],this.s=[],this.t=[],this.origin=new tt}reset(){this.origin.identity()}local(t,n=0,s=wt){return this.origin.compose(V(t),new D().setFromAxisAngle(xt,n),V(s)),this}add(t,n,s=H,r=H,e=wt){let i=new tt,l=r?.isQuaternion?r:new D().setFromEuler(new X(...r));i.compose(V(s),l,V(e)),i.premultiply(this.origin),t.applyMatrix4(i);let c=this.p.length/3,{position:a,normal:f,uv:u}=t.attributes,m=t.index?.array,{ink:v,rough:h,metal:p,tag:M,emission:w}=typeof n=="string"?d(n):n,g=new ct(v);for(let x=0;x<a.count;x++)this.p.push(a.getX(x),a.getY(x),a.getZ(x)),this.n.push(f.getX(x),f.getY(x),f.getZ(x)),this.uv.push(u?.getX(x)||0,u?.getY(x)||0),this.c.push(Math.round(g.r*255),Math.round(g.g*255),Math.round(g.b*255)),this.s.push(p,h,M,w);if(m)for(let x=0;x<m.length;x++)this.t.push(m[x]+c);else for(let x=0;x<a.count;x++)this.t.push(x+c);return t.dispose(),this}turn(t,n,s,r=[27,49,77],e=H){let i=typeof r=="number"?r:r[this.q];return this.add(new pt(n.map(([l,c])=>new it(Math.max(35e-6,l),c)),i),s,t,e)}oval(t,n,s,r=H,e=12,i=7){return this.add(new ht(1,e,i),s,t,r,n)}box(t,n,s,r=H,e=0){return this.add(e?new W(...n,this.q===2?2:1,e):new Z(...n),s,t,r)}rod(t,n,s,r,e=s,i=10,l=!1){let c=V(t),a=V(n),f=a.clone().sub(c),u=new D().setFromUnitVectors(xt,f.clone().normalize());return this.add(new ut(e,s,f.length(),i,1,l),r,c.lerp(a,.5).toArray(),u)}ring(t,n,s,r,e=[24,44,68],i=0,l=A/2,c=6){return this.add(new dt(n,s,c,Array.isArray(e)?e[this.q]:e),r,t,[l,0,i])}curve(t,n,s,r=18,e=6,i=!1){let l=new vt(t.map(V),i,"centripetal");return this.add(new gt(l,r,n,e,i),s)}geometry(){let t=new I;return t.setAttribute("position",new P(this.p,3)),t.setAttribute("normal",new P(this.n,3)),t.setAttribute("uv",new P(this.uv,2)),t.setAttribute("ink",new lt(this.c,3,!0)),t.setAttribute("rs",new P(this.s,4)),t.setIndex(this.t),t.computeBoundingSphere(),t.computeBoundingBox(),t}mesh(t,n){let s=new C(this.geometry(),n);return s.name=t,s}};function Mt({grain:o,centre:t,time:n,night:s,pulse:r,enemy:e=!1}){let i={grain:{value:o},origin:{value:new B(...t)},clock:n,night:s,pulse:r};return new U({name:e?"壳纹 · 潮声":"宵夜 · 玻化釉、拉丝钢、红陶",side:Y,uniforms:i,toneMapped:!1,defines:e?{ECHO:1}:{MEAL:1},vertexShader:`
     attribute vec3 ink;
     attribute vec4 rs;
     varying vec3 wP,wN,lP,albedo;
     varying vec4 orm;varying vec2 maps;
     void main(){
       lP=position;vec4 q=modelMatrix*vec4(position,1.);
       wP=q.xyz;
       wN=normalize(mat3(modelMatrix)*normal);
       albedo=ink;orm=rs;maps=uv;
       gl_Position=projectionMatrix*viewMatrix*q;
     }`,fragmentShader:`
     uniform float clock,night,pulse;
     uniform sampler2D grain;
     uniform vec3 origin;
     varying vec3 wP,wN,lP,albedo;
     varying vec4 orm;varying vec2 maps;
     float sat(float x){return clamp(x,0.,1.);}
     float sq(float x){return x*x;}
     float strip(vec3 d,vec3 r,float len,float wide){
       float dotp=dot(d,r);
       vec3 q=r*max(.001,dotp)-d;
       float width=sq(max(.0,abs(q.x)-len))+dot(q.yz,q.yz);
       float lam=wide*wide/max(.00001,wide*wide+width);
       return lam*lam*sat(dotp*1.5);
     }
     float gloss(vec3 r,vec3 delta,float r2){
       float q=sat(dot(r,normalize(delta)));
       float m=r2/(r2+1.-q);return m*m;
     }
     vec3 lit(vec3 p,vec3 n,vec3 v,vec3 al,float m,float a,vec3 h,vec3 kel,float rad){
       vec3 l=h-p;float d=length(l);l/=max(.001,d);
       float dotL=max(.0,dot(n,l));
       vec3 halfDir=normalize(l+v);
       float NoV=max(.035,dot(n,v)),NoH=max(.001,dot(n,halfDir));
       float VoH=max(.001,dot(v,halfDir));
       float roughness=clamp(a+.41*rad/max(1.,d),.105,.93);
       float r2=sq(sq(roughness));
       float inv=r2/(.0001+sq(1.+NoH*NoH*(r2-1.)));
       vec3 f0=mix(vec3(.04),al,m);
       vec3 fresnel=f0+(1.-f0)*pow(1.-min(VoH,1.),5.);
       float smith=(NoV*(1.-a)+a)*(dotL*(1.-a)+a);
       vec3 f=inv*fresnel*.25/max(.02,smith);
       return (al*(1.-m)+min(f,vec3(6.59)))*kel*dotL/(.346+d*d);
     }
     float footprint(vec2 p,vec2 q,float radius,float d){
        return 1.-smoothstep(radius*.69,radius+d,length(p-q));
     }
     void main(){
        float m=orm.x,a=orm.y;
        vec3 P=wP-origin;
        vec3 ng=normalize(wN),v=normalize(cameraPosition-wP);
        if(dot(ng,v)<0.)ng=-ng;
        float meridian=abs(ng.y);
        vec2 uv=meridian>.58?lP.xz:(abs(ng.x)>abs(ng.z)?lP.yz:lP.xy);
        float f=orm.z;
        vec3 tint=albedo;
        vec3 g=texture2D(grain,uv*23.8).rgb,coarse=texture2D(grain,uv*2.49).rgb;
        vec3 n=ng;
        float dt=1.;
        float ao=1.;
        float mc=0.;
        vec3 rel=vec3(0.);
        float y=P.y;
        if(f>.5&&f<1.5){
          float radius=length(P.xz);
          vec2 uv0=vec2(radius*3.37,.016*(P.z+P.x));
          vec2 brush=texture2D(grain,uv0).gb;
          tint*=.87+.22*brush.r+.196*(coarse.b-.5);
          a+=.125*(brush.g-.46)+.08*(coarse.x-.44);
          n=normalize(n+vec3(g.r-.46,0.,g.b-.5)*.019);
          ao-=.143*(1.-smoothstep(.0,.021,abs(radius-.588)));
          #ifdef MEAL
          if(y>.72&&y<.786){
             vec2 foot=P.xz;
             ao*=1.-.91*footprint(foot,vec2(-.156,-.111),.145,.038);
             ao*=1.-.86*footprint(foot,vec2(.032,.174),.109,.037);
             ao*=1.-.87*footprint(foot,vec2(.214,-.136),.126,.037);
             ao*=1.-.81*footprint(foot,vec2(-.413,.055),.062,.041);
             ao*=1.-.88*footprint(foot,vec2(.349,.149),.052,.035);
             ao*=1.-.86*footprint(foot,vec2(.104,-.451),.055,.032);
             ao*=1.-.84*footprint(foot,vec2(-.348,.292),.042,.042);
             ao*=1.-.81*footprint(foot,vec2(.458,-.058),.043,.022);
             // 玻璃与瓷底承重的细暗边、手机外壳的投影。
             ao*=1.-.95*footprint(foot,vec2(-.071,-.388),.028,.025);
             ao*=1.-.94*footprint(foot,vec2(.349,.149),.027,.02);
             ao*=1.-.95*footprint(foot,vec2(-.348,.292),.03,.013);
             ao*=1.-.923*footprint(foot,vec2(-.413,.055),.043,.021);
             vec2 ap=mat2(.955,-.296,.296,.955)*(foot-vec2(.041,.392));
             vec2 sd=abs(ap)-vec2(.076,.037);
             ao*=1.-.82*(1.-smoothstep(-.002,.009,length(max(sd,vec2(0.)))));
             ao*=1.-.86*footprint(foot,vec2(-.255,.409),.015,.009);
             ao*=1.-.86*footprint(foot,vec2(-.118,.515),.015,.009);
             float water=abs(length(foot-vec2(.213,.325))-.034);
             float wet=1.-smoothstep(.002,.0036,water);
             wet+=smoothstep(.63,.73,coarse.g)*smoothstep(.48,.603,g.z);
             a=mix(a,.087,clamp(wet,0.,1.));tint*=1.-.24*min(1.,wet);
             vec2 off=foot-vec2(.044,.498);
             float ripple=abs(length(off)-.14*(1.-pulse));
             mc=(1.-smoothstep(.0026,.0054,ripple))*pulse;
          }
          #endif
        }else if(f>1.5&&f<2.5){
          // 碎釉与砂锅上的窑痕。
          n=normalize(n+(g-.5)*.164);
          a=clamp(a+.17*(g.r-.41),.139,.86);
          tint*=.798+.41*g.b+.21*(coarse.r-.5);
        }else if(f>2.5&&f<3.5){
          // 酱汁、青葱、螺纹与菜叶的微观散射。
          a*=.835+.41*g.x;
          tint*=.79+.26*g.z+.23*(coarse.g-.5);
          n=normalize(ng+.153*(g-.5));
          rel+=tint*.157*sat(dot(-ng,normalize(vec3(-.56,.71,.4))));
        }else if(f>3.5&&f<4.5){
          float bead=smoothstep(.79,.97,g.g);
          n=normalize(n+bead*.24*(g-.5));a+=bead*.19;
        }else if(f>4.5){
          float groove=maps.x*235.3+sin(maps.y*6.283)*.37;
          float band=sin(maps.x*68.9+maps.y*3.14)*.27;
          float rind=sin(maps.y*6.2831853+.14);
          float swirl=sin(rind*29.+band*1.542);
          float ring=pow(.5+.5*cos(groove*6.283),7.)*(1.-smoothstep(.12,.64,fwidth(groove)));
          float worn=texture2D(grain,vec2(maps.x*4.,rind*.29)).x;
          float d=smoothstep(.32,.83,worn+.294*swirl+.11*band)*.45;
          tint*=.43+d+.21*swirl+.282*worn+.19*ring;
          tint+=vec3(.037,.019,.007)*smoothstep(.38,.93,swirl)*worn;
          float edge=smoothstep(.991,1.,maps.x);
          tint=mix(tint,vec3(.46,.249,.098),edge);
          a=.204+.153*worn+.047*ring;
          n=normalize(ng+(g-.5)*.017+vec3(.026*ring,.027*swirl,.012*worn));
        }
        a=clamp(a,.071,.93);
        float harsh=1.-smoothstep(.14,.91,a);
        vec3 r=reflect(-v,n);
        float NoV=sat(dot(n,v));
        vec3 f0=mix(vec3(.043),tint,m);
        vec3 F=mix(f0,vec3(.96),pow(1.-NoV,5.));
        vec3 ambient=mix(vec3(.076,.055,.043),vec3(.189,.219,.251),.53+.46*n.y);
        vec3 fill=ambient*(1.-m*.69)*tint;
        vec3 cream=vec3(1.,.612,.288);
        vec3 ice=vec3(.46,.758,1.);
        vec3 lamps=vec3(0.);
        vec3 high=vec3(-3.922,2.766,2.391);
        vec3 sign=vec3(-3.026,2.377,.356);
        vec3 openSky=vec3(-1.16,3.45,5.894);
        vec3 red=vec3(-5.78,1.718,.39);
        vec3 main=vec3(.138,3.33,.877);
        lamps+=lit(wP,n,v,tint,m,a,high,cream*3.56,.27);
        lamps+=lit(wP,n,v,tint,m,a,sign,ice*1.97,.59);
        lamps+=lit(wP,n,v,tint,m,a,openSky,ice*2.21,.22);
        lamps+=lit(wP,n,v,tint,m,a,main,vec3(1.,.8,.57)*4.64,.341);
        lamps+=lit(wP,n,v,tint,m,a,red,vec3(.82,.148,.06)*.79,.29);
        float wid=.056+.573*a;
        vec3 reflected=mix(vec3(.074,.051,.027),vec3(.037,.102,.154),sat(r.y*1.28+.43));
        reflected+=vec3(.247,.26,.291)*sq(sat(r.y));
        reflected+=strip(sign-wP,r,2.05,wid)*ice*2.85;
        reflected+=strip(vec3(.301,3.01,.05)-wP,r,5.2,wid*.51)*vec3(1.,.038,.015)*.9;
        reflected+=strip(vec3(-3.94,2.69,2.33)-wP,r,.89,wid)*cream*2.76;
        reflected+=strip(vec3(-2.061,1.334,1.09)-wP,r,.51,wid+.092)*ice*1.21;
        reflected+=gloss(r,main-wP,.014+.19*a*a)*cream;
        reflected+=gloss(r,vec3(7.4,3.3,3.31)-wP,.0022+.11*a*a)*ice*1.28;
        // 街对面雨幕和烹调暖色在拉丝台面形成变化的反光。
        vec3 sheen=reflected*F*(.077+.819*harsh);
        vec3 color=(fill+lamps+sheen+rel)*ao;
        #ifdef MEAL
           color*=.784+.216*smoothstep(.14,.946,y);
           color*=.953-.664*night;
        #endif
        #ifdef ECHO
           color+=.63*tint*(.122+.526*(1.-NoV))*(1.+pulse*.71);
           color+=mix(vec3(.164,.36,.391),vec3(.387,.065,.039),night)*pow(1.-NoV,3.)*(.343+pulse);
        #endif
        color+=vec3(1.,.639,.368)*mc*.63+tint*orm.w;
        color=color*(1.+color*.21)/(1.+color*1.04);
        gl_FragColor=vec4(clamp(color,0.,1.),1.);
        #include <colorspace_fragment>
     }`})}function Tt(o,t=.0023){let n=[],s=[],r=[];for(let[c,a,f,u,m,v=0]of o){let h=n.length/3;for(let[p,M]of[[-1,-1],[1,-1],[1,1],[-1,1]])n.push(c+p*f*Math.cos(v)-M*u*Math.sin(v),t,a+p*f*Math.sin(v)+M*u*Math.cos(v)),s.push(p,M,m);r.push(h,h+2,h+1,h,h+3,h+2)}let e=new I;e.setAttribute("position",new P(n,3)),e.setAttribute("weight",new P(s,3)),e.setIndex(r);let i=new U({depthWrite:!1,transparent:!0,toneMapped:!1,vertexShader:"attribute vec3 weight;varying vec3 v;void main(){v=weight;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 v;void main(){float a=1.-smoothstep(.014,1.,dot(v.xy,v.xy));gl_FragColor=vec4(.014,.024,.034,a*a*v.z);}"}),l=new C(e,i);return l.renderOrder=2,l}function Bt(o=66,t=12,n=3.88){let s=[],r=[],e=[];for(let l=0;l<=o;l++){let c=l/o,a=(c-1)*q*n,f=Math.exp((c-1)*2.611),u=.208*f,m=.243*f,v=.574-.854*f-.085*c,h=Math.cos(a),p=Math.sin(a),M=1+.108*Math.pow(c,92);for(let w=0;w<t;w++){let g=q*w/t,x=1+.022*Math.sin(6*g+.34*a)+.009*Math.cos(8*a),b=m*M*x,y=h*(u+Math.cos(g)*b*.951)+p*Math.sin(g)*b*.216,S=p*(u+Math.cos(g)*b*.951)-h*Math.sin(g)*b*.216;if(s.push(y,S,v+Math.sin(g)*b*1.097),e.push(c,w/t),l>0){let N=(l-1)*t+w,j=(l-1)*t+(w+1)%t;r.push(N,N+t,j,j,N+t,j+t)}}}let i=new I;return i.setAttribute("position",new P(s,3)),i.setAttribute("uv",new P(e,2)),i.setIndex(r),i.computeVertexNormals(),i}function et(o,t,n,s,r=0,e=!1){let i=o.q,l=e?[114,173,236][i]:[24,29,44][i],c=e?[13,22,34][i]:[5,6,8][i],a=d(["#503429","#654530","#302a24","#694632","#433824"][r%5],.274,.105,5.1),f=[n,n,n],u=s?.isQuaternion?s:new D().setFromEuler(new X(...s)),m=V(t);o.add(Bt(l,c,e?4.24:3.25),a,t,u,f);let v=w=>V(w).multiplyScalar(n).applyQuaternion(u).add(m).toArray(),h=new D().setFromAxisAngle(new B(0,1,0),-.051),p=u.clone().multiply(h),M=v([.208,-.112,-.362]);if(e&&o.oval(v([0,0,-.061]),[.159*n,.159*n,.428*n],d("#3d2618",.244,.056,3.75),p,13,9),o.oval(M,[.216*n,.097*n,.262*n],d("#130c0a",.369,.021,3.75),p,e?28:6,e?13:4),e){let w=[],g=(b,y,S)=>[.208+.249*b*Math.cos(y),S-.0592*b*Math.sin(y),-.364+.296*b*Math.sin(y)];for(let b=0;b<56;b++)w.push(v(g(1,q*b/56,.004)));o.curve(w,.0156*n,d("#c0925b",.274,.212,3),76,7,!0);for(let b=0;b<5;b++){let y=[];for(let S=0;S<38;S++)y.push(v(g(.976-b*.048,q*S/38,-.005-b*.011)));o.curve(y,n*.012,d(["#a78952","#95623f","#604528","#4e3927","#271408"][b],.315,.082),48,5,!0)}let x=[];for(let b=0;b<=158;b++){let y=b/158,S=(y-1)*q*4.24,N=Math.exp((y-1)*2.611),j=1+.108*Math.pow(y,92);x.push(v([(.208+.236*j)*N*Math.cos(S),(.208+.236*j)*N*Math.sin(S),.574-.854*N-.085*y]))}o.curve(x,.0041*n,d("#c5a264",.238,.072,3),204,4)}}function nt(o,t,n,s,r,e=.006){for(let i=0;i<s;i++){let l=t()*q,c=Math.sqrt(t())*r,a=n[0]+c*Math.cos(l),f=n[2]+c*Math.sin(l),u=n[1]+(1-c/r)*e,m=t(),v=d(m>.9?"#faf0c0":m>.75?"#c73112":m>.4?"#74942b":"#294213",.285,.021,3),h=.0019+.0023*t(),p=.005+.018*t();o.rod([a,u,f],[a+Math.cos(i*5.1)*p,u+.002+t()*.004,f+Math.sin(i*5.1)*p],h,v,h*.883,5)}}var J=d("#b3b5b4",.284,.812,1),st=d("#b0aaaa",.332,.734,1),E=d("#787573",.268,.819),zt=d("#25262a",.419,.18),$t=d("#161513",.47,.19),kt=d("#672315",.371,.063,2),at=d("#e6e6d9",.206,.05),K=d("#114d87",.217,.097),O=d("#bc923d",.273,.628),R=d("#b33e28",.214,.126),At=d("#47312d",.56,.03,2),Pt=d("#261f18",.24,.099,2),Ft=d("#b72712",.211,0,3),Vt=d("#1b412a",.091,.226,4),Nt=d("#9a5816",.114,.15,4),T=.745,$=[.032,T,.174],L=[-.156,T,-.111],qt=[.214,T,-.136],z=(o,t,n,s)=>[t,n,s][o.q],k=(o,t,n,s,r)=>[o+n*Math.cos(s),r,t+n*Math.sin(s)],G=[0,0,0];function jt(o){let t=z(o,44,78,118);o.turn(G,[[0,.714],[.572,.714],[.6,.716],[.609,.718],[.614,.721],[.617,.726],[.617,.738],[.615,.744],[.612,.747],[.608,.748],[.604,.746],[.601,.745],[.592,.7448],[0,T]],J,t),o.turn(G,[[.552,.714],[.556,.671],[.565,.671],[.569,.717]],E,t),o.ring([0,.723,0],.6162,.00165,E,t),o.ring([0,.745,0],.588,7e-4,st,t);let n=[];for(let s of[-1,1])for(let r of[-1,1]){let e=.328*s+.015*r,i=.337*r,l=r<0?.00948:0,c=[e,.024+l,i],a=[e,.681,-i*.953];o.rod(c,a,.0148,J,.0148,12),o.rod([e,.0117+l,i+.001*r],[e,.068+l,i-.044*r],.0213,zt,.0172,11),o.oval([e,.0116+l,i+.006*r],[.021,.0116,.022],zt,G,10,5),o.rod([e,.68,-i*.953],[e,.715,-i*.96],.0164,st,.0151,10),o.box([e,.703,-i*.94],[.053,.017,.105],E,G,.004),o.rod([e-.026,.356,0],[e+.023,.356,0],.0185,E,.0196,10),o.rod([e-.03,.356,0],[e+.03,.356,0],.0098,J,.0098,6),n.push([e,i,.116,.088,.76])}for(let s of[-1,1])o.rod([-.33,.171,.194*s],[.33,.171,.194*s],.0098,E),o.rod([-.33,.661,-.299*s],[.33,.661,-.299*s],.0136,st),o.rod([-.326,.495,-.129*s],[0,.702,-.285*s],.0068,E),o.rod([.326,.495,-.129*s],[0,.702,-.285*s],.0068,E);return[[.037,.114,.942,.794,.36],[-.057,0,.757,.713,.29],...n]}function St(o,[t,n,s],r=1){let e=l=>l.map(([c,a])=>[r*c,r*a]),i=z(o,18,31,47);o.turn([t,n,s],e([[.06,.002],[.064,0],[.066,.001],[.066,.008],[.098,.02],[.124,.033],[.126,.036],[.125,.038],[.121,.039],[.107,.037],[.102,.032],[.083,.019],[.056,.012],[0,.012]]),at,i),o.ring([t,n+.0386*r,s],.119*r,.00133*r,K,i,0,A/2,4),o.q>0&&o.ring([t,n+.0358*r,s],.107*r,88e-5*r,K,i,0,A/2,4)}function Gt(o,t){let[n,s,r]=L,e=z(o,24,40,62);o.turn(L,[[0,.001],[.136,.001],[.142,.007],[.142,.017],[.135,.022],[0,.022]],kt,e),o.turn(L,[[.071,.021],[.088,.022],[.103,.029],[.121,.052],[.131,.076],[.134,.102],[.132,.112],[.143,.116],[.144,.12],[.142,.124],[.129,.128],[.124,.119],[.119,.063],[.092,.042],[0,.042]],At,e),o.turn(L,[[.124,.106],[.134,.106],[.144,.117],[.144,.121],[.14,.126],[.132,.129],[.128,.127],[.124,.119]],Pt,e);for(let c of[-1,1]){let a=[];for(let f=0;f<=10;f++){let u=f/10*A;a.push([n+c*(.123+.054*Math.sin(u)),s+.094+.008*Math.sin(u),r+.046*Math.cos(u)])}o.curve(a,.013,At,12,7),o.curve(a.map(f=>[f[0],f[1]+.008,f[2]]),.006,Pt,10,6)}let i=d("#663222",.163,.132,3);o.oval([n,s+.106,r],[.126,.017,.126],i,G,e,6);let l=["#ac623c","#b66838","#803c25","#924228","#d88c4b","#623126"];for(let c=0;c<z(o,22,29,43);c++){let a=Math.sqrt(t())*.111,f=t()*q,u=k(n,r,a,f,s+.118+.031*(1-a/.111)+.011*t()),m=d(l[Math.floor(t()*l.length)],.28,.018,3),v=.013+.011*t();o.oval(u,[v,.016+t()*.012,v*1.17],m,[t()*1.01,t()*A,.141+t()*.51],z(o,5,7,9),z(o,4,5,6)),c%4===1&&o.oval([u[0],u[1]+.018,u[2]],[.013,.006,.019],d("#e7c486",.241,.034,3),[.1,f,.316],7,4)}for(let c=0;c<7;c++){let a=.08+q*c/7,f=k(n,r,.024,a,s+.177),u=k(n,r,.091,a+.12,s+.149);o.curve([f,k(n,r,.051,a-.06,s+.173),u],.00289,d("#76962b",.39,0,3),4,4),o.oval(u,[.011,.003,.022],d(c%3?"#427525":"#8fae34",.246,.04,3),[.158,-a,.42],6,4)}nt(o,t,[n,s+.148,r],z(o,11,24,41),.098,.032)}function Dt(o,t){let[n,s,r]=$,e=z(o,15,23,35);St(o,$,1.084),o.oval([n,s+.028,r],[.109,.01,.109],d("#663612",.204,.074,3),G,e,5);let i=z(o,22,31,38);for(let l=0;l<i;l++){let c=l/i,a=.089*Math.sqrt(c),f=l*2.398,u=k(n,r,a,f,s+.049+.041*(1-Math.sqrt(c)));et(o,u,.042+t()*.012,[.2+t()*1.31,f*.71,t()*1.3-.56],l),l%2===0&&o.oval([u[0],s+.037+.016*(1-c),u[2]],[.024,.021,.021],d(l%4?"#462912":"#301d14",.278,.06,3),G,6,4)}nt(o,t,[n,s+.064,r],z(o,14,25,39),.084,.031);for(let l=0;l<4;l++){let c=l*1.71,a=k(n,r,.069,c,s+.067);o.ring(a,.0085,.0029,Ft,9,0,1.31,4)}}function It(o,t){let[n,s,r]=qt;St(o,qt,1.149);let e=d("#d49469",.213,.015,3),i=d("#f1dac6",.24,.005,3),l=d("#37521e",.327,0,3),c=z(o,13,19,28);for(let f=0;f<c;f++){let u=q*f/c,m=k(n,r,.084,u,s+.038+.003*t());o.oval(m,[.049,.005,.019],f%3?i:e,[.19,-u,.161],7,4)}for(let f=0;f<14;f++){let u=f*.45;o.oval(k(n,r,.034,u,s+.041+t()*.006),[.032,.008,.015],l,[.13,-u,.24],6,4)}let a=[d("#e89931",.33,.01,3),d("#eff1c4",.342,.012,3),l];for(let f=0;f<z(o,13,23,42);f++){let u=t()*q,m=.021+.041*t(),v=t()*.015,h=s+.053+t()*.013;o.curve([k(n,r,m,u,h),[n+v,h+.026,r-v],k(n,r,m*.816,u+A+.13,h+.001)],.00147,a[f%3],5,4)}}function Et(o,t,n,s){let r=[t,T,n],e=z(o,15,24,34),i=T;o.turn(r,[[0,.001],[.03,.001],[.035,.002],[.036,.008],[.036,.019],[.035,.022],[.035,.172],[.034,.182],[.03,.193],[.024,.207],[.0176,.224],[.0139,.26],[.0138,.286],[.0156,.287],[.0156,.292],[.014,.296],[.0159,.3],[.0159,.306],[.014,.307],[.0113,.307],[.011,.28],[.01,.241]],Vt,e);let l=d("#eee3bd",.485,.02,2);o.turn(r,[[.0356,.053],[.0356,.148]],l,e);for(let c of[.055,.059,.141,.147])o.ring([t,i+c,n],.03577,82e-5,c>.06?R:O,e,0,A/2,4);o.turn(r,[[.016,.232],[.0143,.256],[.0139,.27]],R,e),o.ring([t,i+.269,n],.01398,.00106,O,e);for(let c=0;c<2;c++){let a=c*A+.237,f=k(t,n,.0357,a+A*.5,i+.1);o.oval(f,[.0163,.027,.0023],R,[0,-a,0],11,6),o.oval(k(t,n,.03751,a+A*.5,i+.104),[.0108,.016,.0011],O,[0,-a,0],9,5)}if(o.q>0)for(let c=0;c<z(o,0,19,36);c++){let a=s()*q,f=k(t,n,.0358,a,i+.015+.158*s()),u=74e-5+.00131*s();o.oval(f,[u*.81,u*1.19,u],d("#b6d6cc",.037,.51,4),G,5,3)}}function rt(o,t,n,s=!0){let r=[t,T,n],e=z(o,15,22,33);o.turn(r,[[.013,.001],[.021,.001],[.023,.005],[.024,.017],[.033,.059],[.034,.064],[.033,.067],[.031,.067],[.029,.062],[.022,.02],[0,.016]],at,e),o.ring([t,T+.061,n],.033,.00125,K,e,0,A/2,4),s&&o.turn(r,[[0,.042],[.0256,.043],[.028,.046],[.028,.05],[0,.0495]],Nt,e)}function Lt(o,t){for(let[r,e]of[[.458,-.058],[.104,-.451]])Et(o,r,e,t);rt(o,-.348,.292,!0),rt(o,.349,.149,!0),rt(o,-.071,-.388,!1);let n=[-.413,T,.055],s=z(o,16,23,32);o.turn(n,[[.022,.001],[.039,.001],[.04,.007],[.059,.028],[.067,.056],[.067,.063],[.064,.064],[.062,.06],[.057,.034],[.029,.013],[0,.012]],at,s),o.ring([n[0],T+.058,n[2]],.067,.00119,K,s,0,A/2,4);for(let[r,e,i]of[[.322,.312,-.793],[-.293,-.388,-.533],[-.451,-.157,1.37]]){o.local([r,T+.0044,e],i);for(let l of[-1,1])o.rod([-.12,0,.005*l],[.12,0,.005*l],.0023,kt,.00383,8),o.rod([.091,0,.005*l],[.095,0,.005*l],.00398,O,.004,8),o.rod([.096,0,.005*l],[.11,0,.005*l],.0041,R,.00411,8);o.reset()}for(let r=0;r<2;r++){let e=-.255+r*.137,i=.409+r*.106;o.rod([e,T+.001,i],[e,T+.004,i],.0165,r?O:R,.016,16),o.ring([e,T+.005,i],.0142,.00163,J,16,0,A/2,4)}}function Ct(o,t,n,s){let r=[],e=[],i=[],l=s===0?2:3,c=15;for(let m=0;m<l;m++)for(let v=0;v<=c;v++){for(let h=0;h<2;h++){let p=h===0?-1:1;r.push(L[0]-.037+m*.038,T+.147,L[2]+m*.023),e.push(p,v/c,m)}if(v>0){let h=r.length/3-4;i.push(h,h+1,h+2,h+2,h+1,h+3)}}let a=new I;a.setAttribute("position",new P(r,3)),a.setAttribute("gas",new P(e,3)),a.setIndex(i),a.computeBoundingSphere(),a.boundingSphere.radius+=.64;let f=new U({transparent:!0,depthWrite:!1,side:Y,forceSinglePass:!0,toneMapped:!1,uniforms:{grain:{value:o},t,heat:n},vertexShader:`
     attribute vec3 gas;
     uniform float t;varying vec3 coords;
     void main(){
       coords=gas;float v=gas.y,a=gas.z;
       vec3 p=position;
       p.x+=v*(.051+.049*sin(a*4.131+v*4.79+t*1.93))+.005*sin(v*9.+t*3.16);
       p.z+=v*.09*sin(t*.841-v*4.12+a*4.513);
       p.y+=v*(.375+.074*a);
       vec4 p0=modelViewMatrix*vec4(p,1.);
       p0.x+=gas.x*(.059+.098*v);
       gl_Position=projectionMatrix*p0;
     }`,fragmentShader:`
     uniform float t,heat;uniform sampler2D grain;
     varying vec3 coords;
     void main(){
       float v=coords.y,off=coords.z;
       vec2 st=vec2(coords.x*.058+off*.063,v*.24-t*.073);
       vec2 field=texture2D(grain,st).xy;
       float x=coords.x+(field.y-.5)*.71;
       float d=smoothstep(.0,.124,v)*(1.-smoothstep(.145,1.,v))*(1.-smoothstep(0.,.93,abs(x)))*(1.-smoothstep(.65,1.,abs(coords.x)));
       float smoke=(.6*field.x+.4*field.y);
       gl_FragColor=vec4(.857,.879,.821,heat*d*.178*smoothstep(.18,.714,smoke));
     }`}),u=new C(a,f);return u.renderOrder=4,u.name="啫啫煲 · 蒸气",u}function to(o,t){let n=o.quality,s=yt(547671),r=o.sky.material.uniforms.uVeilMap.value,e=new ft;e.position.set(ot.x,0,ot.z),e.name="一桌宵夜 · 叙事陈设";let i=new _(n),l=jt(i);Gt(i,s),Dt(i,s),It(i,s),Lt(i,s);let c={grain:r,centre:e.position.toArray(),time:t,night:{value:0},pulse:{value:0}},a=Mt(c),f=i.mesh("折台 · 砂煲 · 螺碟 · 鱼生与茶盅",a),u=Tt(l,.0111),m={value:1},v=Ct(r,t,m,n);e.add(f,u,v);let h=o.stool.clone(!0);h.position.set(-.92,.001,.322),h.rotation.set(0,.384,0),h.name="邻凳 · 共用红凳已核准几何";let p=o.dark.clone(!0);p.position.copy(h.position),p.position.y=.0041,p.rotateZ(.384),e.add(h,p);let M=new mt(16764562,4.43,4.7,2);M.position.set(-.27,2.587,.023),e.add(M);let w=new _(n);et(w,[0,0,0],.067,[.318,.121,.185],3,!0);let g=w.mesh("壳 · 盘里的异响",a);return g.position.set($[0]+.011,T+.115,$[2]-.002),e.add(g),o.scene.add(e),{root:e,focus:g,update({pulse:x=0,night:b=0,inspect:y=!1,angle:S=0,active:N=!1}={}){c.night.value=b,c.pulse.value=x,M.intensity=4.43*(1-b*.74),m.value=1-.56*b,g.rotation.set((y?.981:-.31)+.62*x+Math.sin(t.value*2.17)*.056,y?S:.08,y?.727:-.375);let j=y?1.583:1;g.scale.setScalar(j),g.position.y=T+(y?.238:.101)+x*.024+(N?.012*(1+Math.sin(t.value*3.25)):0)},dispose(){e.removeFromParent(),a.dispose(),f.geometry.dispose(),g.geometry.dispose();for(let x of[u,v])x.geometry.dispose(),x.material.dispose();M.dispose?.()}}}export{W as a,A as b,q as c,d,yt as e,_ as f,Mt as g,Tt as h,et as i,to as j};
