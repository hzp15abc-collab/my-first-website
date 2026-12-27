var ut=`
varying vec3 vFront;
float peb(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z);
}
float haze(vec2 p){
 vec2 n=floor(p);vec2 x=fract(p);x=x*x*(3.-2.*x);
 return mix(mix(peb(n),peb(n+vec2(1,0)),x.x),
            mix(peb(n+vec2(0,1)),peb(n+vec2(1)),x.x),x.y);
}
float ribbon(float a,float b){return 1.-smoothstep(0.,b,abs(a));}
float grid(float x,float w){
 float d=abs(fract(x+.5)-.5),a=max(.0002,fwidth(x)*.7);
 return (1.-smoothstep(w,w+a,d))*min(1.,w*2.7/a);
}
`,I=`
 vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
 vec3 V=normalize(cameraPosition-vFront);
 float glancing=pow(1.-clamp(dot(n,V),0.,1.),3.);
 vec2 tex=vec2(vFront.x+vFront.z*.89,vFront.y+vFront.z*.22);
 float grime=haze(tex*vec2(.8,.56))-.5;
 float micro=peb(floor(tex*119.))-.5;
 outgoingLight*=1.+.044*grime+.069*micro;
`,pt=`
 vec3 R=reflect(-V,n);
 float flatSky=smoothstep(-.085,.39,R.y);
 float lens=R.x*.87+R.z*.52+grime*.008;
 float bay=floor(lens*12.);
 float tower=peb(vec2(bay,1.));
 float y=R.y+(haze(tex*.78)-.5)*.011;
 float wall=1.-smoothstep(.018,.028,y-(tower*tower*.47+.086));
 float window=(1.-grid(lens*97.,.044))*(1.-grid(y*83.,.075));
 vec3 sky=mix(vec3(.036,.052,.068),vec3(.55,.78,1.02),flatSky);
 vec3 skyline=mix(vec3(.19,.25,.29),vec3(.024,.061,.094),window*.87);
 skyline+=vec3(.48,.3,.19)*step(.931,peb(vec2(floor(lens*97.),floor(y*83.))))*window;
 vec3 tint=mix(sky,skyline,wall*.83)*mix(.22,1.,uDay);
 tint*=.31+.69*smoothstep(-.28,.112,y);
 outgoingLight*=.76;
 outgoingLight+=tint*(.21+.45*glancing)*smoothstep(.04,.66,vFront.y);
 outgoingLight+=vec3(.025,.047,.069)*glancing;
`,mt=`
 float lines=1.-max(grid(tex.x/1.5,.0035),grid(vFront.y/1.05,.004));
 outgoingLight*=.73+.27*lines;
 outgoingLight*=.945+.055*peb(floor(vec2(tex.x/1.5,vFront.y/1.05)));
 outgoingLight*=.74+.26*smoothstep(.02,.92,vFront.y);
 outgoingLight+=vec3(.026,.037,.044)*glancing;
`,ht=`
 outgoingLight*=.53+.61*haze(tex*22.)+.58*micro;
 outgoingLight*=.65+.35*smoothstep(-.75,.56,n.y);
 outgoingLight+=vec3(.019,.028,.008)*glancing;
`;function k(f){let v=()=>(f=Math.imul(1664525,f)+1013904223>>>0)/4294967296;return v.fork=()=>k(f),v.skip=V=>{for(let x=0;x<V;x++)v()},v}function xt(f,v,V={}){let x=new f.Group;x.name="广州·"+v+"·公共外观";let N=Math.max(0,Math.min(2,Math.round(V.quality??1))),w=!!V.daylight,_=new Map,A=new Map,D=new Map,Y=new Set,L=t=>(Y.add(t),t),E=new Map;function H(t){return t?.isColor?t:(E.has(t)||E.set(t,new f.Color(t)),E.get(t))}let F=(t,e)=>H(t).clone().multiplyScalar(e),z=k(Number(v)*27915+34523),S=(t,e)=>{if(!_.has(t)){let r=L(e());r.name=v+"·"+t,_.set(t,r)}return _.get(t)},B=(t,e)=>(A.has(t)||A.set(t,L(e())),A.get(t));function C(t,e,r,n={}){return t.customProgramCacheKey=()=>v+"-plaza-"+e,t.onBeforeCompile=a=>{Object.assign(a.uniforms,{uDay:{value:w?1:0}},n),a.vertexShader=`varying vec3 vFront;
`+a.vertexShader.replace("#include <project_vertex>",`
     #include <project_vertex>
     vec4 pFront=vec4(transformed,1.);
     #ifdef USE_INSTANCING
       pFront=instanceMatrix*pFront;
     #endif
     vFront=(modelMatrix*pFront).xyz;
    `),a.fragmentShader=`uniform float uDay;
`+ut+`
`+a.fragmentShader.replace("#include <opaque_fragment>",r+`
#include <opaque_fragment>`)},t}function T(t){return t?.isMaterial?t:t==="light"||t==="neon"||t==="soft"?S(t,()=>new f.MeshBasicMaterial({color:F(16777215,t==="neon"?2.3:t==="light"?1.32:.84)})):S(t,()=>{let e=new f.MeshLambertMaterial;return t==="glass"?C(e,t,I+pt):t==="panel"?C(e,t,I+mt):t==="leaf"?C(e,t,I+ht):t==="stone"||t==="brass"?C(e,t,I+`
       float shine=pow(max(0.,dot(reflect(-V,n),normalize(vec3(-.3,.53,.83)))),14.);
       outgoingLight+=vec3(.041,.05,.054)*glancing+vec3(.11,.085,.069)*shine;
       outgoingLight*=.72+.28*smoothstep(.01,.27,vFront.y);
     `):e})}let tt=new f.Matrix4,d=new f.Object3D,j=tt;function et(t,e,r,n,a,o=0,c=0){let i=j;d.position.set(t,e,r),d.rotation.set(o,n,c,"YXZ"),d.scale.set(1,1,1),d.updateMatrix(),j=new f.Matrix4().multiplyMatrices(i,d.matrix),a(),j=i}function b(t,e,r,n,a="stone",o=[0,0,0]){let c=T(a),i=t.id+"/"+c.id,l=D.get(i);l||(l={shape:t,mat:c,mtx:[],rgb:[]},D.set(i,l)),d.position.set(...e),d.scale.set(...r),d.rotation.set(...o,"YXZ"),d.updateMatrix(),l.mtx.push(new f.Matrix4().multiplyMatrices(j,d.matrix)),l.rgb.push(H(n))}let K=B("b",()=>new f.BoxGeometry),ot=B("q",()=>new f.PlaneGeometry);function X(t,e,r,n,a,o,c,i="stone",l){b(K,[t,e,r],[n,a,o],c,i,l)}function G(t,e,r,n,a,o,c="stone",i){b(ot,[t,e,r],[n,a,1],o,c,i)}function J(t,e,r,n,a="stone",o=r){let c=new f.Vector3(...e).sub(new f.Vector3(...t)),i=new f.Euler().setFromQuaternion(new f.Quaternion().setFromUnitVectors(new f.Vector3(0,1,0),c.clone().normalize()),"YXZ");b(K,t.map((l,p)=>(l+e[p])*.5),[r,c.length(),o],n,a,[i.x,i.y,i.z])}function nt(t,e,r,n,a,o,c="stone",i=14,l){b(B("c"+i,()=>new f.CylinderGeometry(1,1,1,i)),[t,e,r],[n,a,n],o,c,l)}function Z(t,e,r,n,a,o,c,i="leaf",l=1){b(B("sphere"+l,()=>new f.IcosahedronGeometry(1,l)),[t,e,r],[n,a,o],c,i)}function at(){let t=0,e=0,r=0;for(let{shape:n,mat:a,mtx:o,rgb:c}of D.values()){let i=L(new f.InstancedMesh(n,a,o.length));i.name=a.name;for(let l=0;l<o.length;l++)i.setMatrixAt(l,o[l]),i.setColorAt(l,c[l]);i.computeBoundingSphere(),i.computeBoundingBox(),x.add(i),e++,r+=o.length,t+=(n.index?.count||n.attributes.position.count)/3*o.length}return D.clear(),{tris:t,items:e,instances:r}}function W(t,e,r,n){return S("sign/"+t,()=>{if(typeof document>"u")return new f.MeshBasicMaterial({color:13161951});let a=document.createElement("canvas");a.width=e,a.height=r;let o=a.getContext("2d");n(o,(l,p,m,h,s,g=600,u=e,y=0,M="center")=>{o.save(),o.fillStyle=s,o.textBaseline="middle",o.textAlign=M,o.font=g+" "+h+'px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif',y&&(o.shadowColor=s,o.shadowBlur=y),o.fillText(l,p,m,u),o.restore()},e,r);let i=L(new f.CanvasTexture(a));return i.colorSpace=f.SRGBColorSpace,i.anisotropy=2,new f.MeshBasicMaterial({map:i,alphaTest:.09,transparent:!1,side:f.FrontSide})})}function it(t,e,r,n,a,o,c=16774629,i=650,l=.035){let m=Math.min(1024,2**Math.round(Math.log2(a/o*128))),h=W(t+i,m,128,(s,g)=>g(t,m*.5,128*.5,128*.92,"white",i,m*.99));l&&G(e+l,r-l,n-.017,a,o,2896698,h),G(e,r,n,a,o,c,h)}function rt(t,e,r,n,a,o,c,i,l,p,m="stone",h=26){let s=g=>[t+n*Math.cos(g),e+a*Math.sin(g),r];for(let g=0;g<h;g++)J(s(i+(l-i)*g/h),s(i+(l-i)*(g+1)/h),c,p,m,o)}function lt(t=!1){let e=new f.HemisphereLight(w?16776180:t?15791871:11324927,w?13352880:8950443,w?2.35:t?1.59:1.25),r=new f.DirectionalLight(w?16772825:12507391,w?1.46:t?1.09:.81);r.position.set(-8,17,13),x.add(e,r)}function st(t,e=()=>{}){let r=at();x.userData={site:v,quality:N,daylight:w,counts:r};let n=0,a=!1;return{root:x,...t,update(o){a||(n+=Math.max(0,Math.min(.15,o)),e(n,o))},dispose(){if(!a){a=!0,x.removeFromParent();for(let o of Y)o.dispose();Y.clear(),x.clear()}}}}function ct({width:t=120,depth:e=108,z:r=29,y:n=0,x:a=0,c:o=12036508,tile:c=[1.28,.72],indoor:i=!1,road:l=!1,lamps:p=[],shadow:m=[],seed:h="walk"}={}){let s=$=>"("+Number($).toFixed(3)+")",g="";for(let[$,P,R,q,O,Q=.42]of p){let U=H(O);g+=`{
      vec3 glow=vec3(${s(U.r)},${s(U.g)},${s(U.b)});
      float rd=max(.01,pos.y-${s(P)});
      float k=clamp((cameraPosition.y-${s(n)})/max(.2,cameraPosition.z-pos.y),.008,10.);
      float rx=pos.x+(pos.x-cameraPosition.x)*(rd/max(.3,cameraPosition.z-pos.y));
      float ry=k*rd;
      float halo=1.-smoothstep(.0,${s(R*1.4)},abs(rx-${s($)}+wave*.21));
      float elev=1.-smoothstep(.0,${s(Math.max(q,2)*1.5)},abs(ry-${s(q)}));
      float shine=halo*elev*smoothstep(.01,.3,pos.y-${s(P)});
      float fall=length((pos-vec2(${s($)},${s(P)}))/vec2(${s(R+1.5)},${s(q+3.7)}));
      outgoingLight+=glow*${s(Q)}*(shine*wet+.37*pow(max(0.,1.-fall*.66),2.));
    }`}let u="";for(let[$,P,R,q,O=1.3,Q=.53]of m)u+=`
     outgoingLight*=1.-${s(Q)}*(1.-smoothstep(-.25,${s(O)},length(max(abs(pos-vec2(${s($)},${s(P)}))-vec2(${s(R)},${s(q)}),vec2(0.)))));`;let y="paving"+h,M=S(y,()=>C(new f.MeshLambertMaterial,y,`
    vec2 pos=vFront.xz;
    vec2 tile=pos/vec2(${s(c[0])},${s(c[1])});
    tile.x+=${i?"0.":".5"}*mod(floor(tile.y),2.);
    float cell=peb(floor(tile));
    float grain=peb(floor(pos*179.))-.5;
    float fleck=haze(pos*24.);
    float seal=max(grid(tile.x,.0029),grid(tile.y,.0048));
    float wave=haze(pos*vec2(1.35,3.9))*.53+.36*haze(pos*vec2(.74,12.))+.11*fleck;
    float wet=smoothstep(.17,.77,wave)*.73+.19;
    ${l?"seal=0.;cell=.5;":""}
    outgoingLight*=.824+.132*cell+.087*grain+.11*fleck+.07*haze(pos*1.26);
    outgoingLight+=(wet-.48)*vec3(.023,.031,.047);
    ${i?"outgoingLight*=1.-.215*step(.88,peb(floor(pos*165.)));":""}
    ${g}
    ${u}
    outgoingLight*=1.-.45*seal;
    outgoingLight*=1.-.098*max(grid(tile.x+.009,.003),grid(tile.y+.011,.004));
   `));G(a,n,r,t,e,o,M,[-Math.PI/2,0,0])}function ft(t,e,r,n=1.15,a=7505461,o=z){Z(t,e,r,n,n*.82,n,a,"leaf",2);for(let c=0;c<[10,20,28][N];c++){let i=c*2.399963,l=.71+.18*o(),p=(o()-.48)*1.5,m=Math.sqrt(1-p*p)*l;Z(t+n*m*Math.cos(i),e+n*.8*p,r+n*m*Math.sin(i),.28*n,.24*n,.28*n,F(a,.56+o()*.68),"leaf",0)}}function gt(t,e,r,n,a,o,c,{edge:i=6911873,glass:l=4941427,d:p=.09,spread:m=.45,windows:h=!1}={}){let s=n/o,g=a/c;for(let u=0;u<c;u++)for(let y=0;y<o;y++){let M=h&&z()>.815&&!w;G(t+(y+.5)*s,e+(u+.5)*g,r,s+.01,g+.01,M?F(16564869,.36+.44*z()):F(l,1-m*.5+m*z()),M?"soft":"glass")}for(let u=0;u<=o;u++)X(t+u*s,e+a*.5,r+.046,p,a+.08,.146,i);for(let u=0;u<=c;u++)X(t+n*.5,e+u*g,r+.032,n,p*.87,.124,i)}return{T:f,root:x,day:w,q:N,colour:H,tone:F,retain:L,rand:z,geo:B,sign:S,lights:lt,box:X,plane:G,place:et,bar:J,ball:Z,arc:rt,round:nt,add:b,canvas:W,word:it,paving:ct,trimTree:ft,gridWall:gt,finish:st}}export{k as a,xt as b};
