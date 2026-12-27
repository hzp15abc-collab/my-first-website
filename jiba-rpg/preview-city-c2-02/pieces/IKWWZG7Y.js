import{b as S}from"./KM32W2SJ.js";import"./NQQH3WJ7.js";function o1(D,I={}){let T=S(D,"06",I),{T:b,root:w,day:p,q:F,box:t,plane:u,round:J,bar:Q,add:V,geo:X,place:E,word:k,canvas:R,finish:j,lights:q,tone:n,rand:g,sign:A}=T,N={DM_06_PORTAL_WIDE:{eye:[-3.188,1.584,5.272],target:[-1.426,1.505,0],fov:56.83},DM_06_HEADER_DETAIL:{eye:[-3.91,1.89,3.136],target:[-3.952,1.989,-.316],fov:24.68}},G={eye:[.991,1.497,5.841],target:[-.643,1.694,.012],fov:41.7};q(!0);let M=2631212,Z=790806,e1=12240329,O=9738134,h=(e,o,a=16777215)=>A(e,()=>{let l=new b.MeshLambertMaterial({color:a});return l.customProgramCacheKey=()=>"DM06/"+e,l.onBeforeCompile=c=>{c.vertexShader=`varying vec3 vPanel;
`+c.vertexShader.replace("#include <project_vertex>",`
      #include <project_vertex>
      vec4 panel=vec4(transformed,1.);
      #ifdef USE_INSTANCING
       panel=instanceMatrix*panel;
      #endif
      vPanel=(modelMatrix*panel).xyz;
    `),c.fragmentShader=`
     varying vec3 vPanel;
     float rul(vec2 x){
       vec3 s=fract(vec3(x.xyx)*vec3(.1213,.1161,.1312));
       s+=dot(s,s.zxy+41.39);
       return fract((s.x+s.z)*s.y);
     }
     float bed(float p,float w){return 1.-smoothstep(.0,w,abs(p));}
     float halo(vec3 p,vec3 loc,vec3 fall){vec3 d=(p-loc)/fall;return 1./(1.+dot(d,d));}
     const float key=${p?"1.":".77"};
     `+c.fragmentShader.replace("#include <opaque_fragment>",`
       vec3 p=vPanel;
       vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
       vec3 v=normalize(cameraPosition-p);
       vec3 ray=reflect(-v,n);
       float random01=rul(floor(vec2((p.x+p.z*.81)*99.,p.y*287.)));
       float warm=halo(p,vec3(-4.1,2.095,-.33),vec3(1.5,.42,.62));
       float cold=halo(p,vec3(0.,1.711,-2.056),vec3(.893,.877,1.154));
       float fade=.71+.29*smoothstep(0.,.65,p.y);
       ${o}
       #include <opaque_fragment>
    `)},l}),$=h("釉面",`
   float hi=bed(p.x+2.014,.64)*bed(p.y-2.11,2.25);
   float edge=abs(n.x)>.73?.62:.92;
   outgoingLight=outgoingLight*vec3(.757,.784,.825)*key*edge*fade*(.93+random01*.038);
   outgoingLight*=.63+.37*smoothstep(.0,.92,3.56-p.y);
   outgoingLight*=.54+.46*smoothstep(.0,.46,abs(p.x+2.648));
   outgoingLight*=.53+.47*smoothstep(.0,.26,abs(p.x-1.61));
   outgoingLight+=vec3(.146,.134,.082)*hi+vec3(.083,.022,.005)*warm;
   outgoingLight+=vec3(.094,.193,.374)*cold;
   outgoingLight+=vec3(.36,.093,.007)*halo(p,vec3(-5.175,2.053,.039),vec3(.098,.51,.62));
 `),x=h("拉丝铝",`
   float brushed=.009*random01+.016*rul(vec2(floor(p.y*1067.),.05))+.019*rul(floor(vec2((p.x+p.z)*1.32,p.y*681.)));
   float seam=rul(vec2(floor(p.y*6.106),1.));
   float sheen=p.x+.149*p.y+.189*ray.x+.076*seam;
   float strip=bed(sheen+2.128,.411);
   float reflection=bed(sheen+2.087,.256);
   float dark=.46+.54*bed(p.y-1.762,2.24);
   vec3 light=vec3(.075,.091,.124)*dark;
   light+=vec3(.179,.207,.255)*bed(sheen+1.566,1.42);
   light+=vec3(.725,.722,.691)*strip+vec3(1.11,1.08,.904)*reflection;
   light+=vec3(.24,.154,.057)*bed(sheen+2.903,.53);
   light+=vec3(.046,.09,.146)*abs(ray.x);
   float edge=abs(n.x)>.74?.43:1.;
   if(p.z<.04 && abs(n.x)>.64){
      float s=p.z+.14*p.y+.168*ray.z;
      light=vec3(.048,.048,.062)+vec3(.147,.149,.324)*bed(s+1.36,1.113);
      light+=vec3(.24,.084,.031)*bed(s-.234,.458)+vec3(.035,.055,.112)*bed(s+.94,.42);
      edge=.76;
   }
   if(p.x>.734)light=mix(light,vec3(.208,.204,.194),.285);
   light=light*key*edge*(.821+.159*seam)+vec3(.124,.04,.011)*warm;
   outgoingLight=diffuseColor.rgb*(light*fade+brushed-.017)+vec3(.08,.069,.048)*max(0.,n.y);
 `),m=h("磨石",`
   vec2 f=p.xz*141.;
   float spark=rul(floor(f));float chip=rul(floor(p.xz*46.));
   float vcoarse=rul(floor(p.xz*8.));
   vec2 pos=p.xz;
   float wall=bed(p.x+3.931,.899)*bed(p.z-.48,1.625);
   float seam=min(abs(fract(pos.x/.992+.51)-.5),abs(fract(pos.y/.993+.51)-.5));
   float speck=min(1.,1./max(.4,length(fwidth(f))));
   outgoingLight*=fade*key*(.87+speck*(spark-.5)*.47+(chip-.5)*.19+(vcoarse-.5)*.035)*(.63+.37*smoothstep(.0,.0021,seam));
   outgoingLight+=vec3(.129,.084,.021)*wall+vec3(.116,.069,.044)*bed(p.z-.698,.59)*bed(p.x-.011,2.38);
   outgoingLight+=vec3(.097,.107,.133)*bed(p.x+.07+p.z*.433,.53)*bed(p.z-1.042,3.05);
   outgoingLight+=vec3(.071,.119,.218)*cold;
   outgoingLight*=.55+.45*smoothstep(.02,.61,p.z);
   outgoingLight*= .62+.38*smoothstep(0.,.46,abs(p.x+5.126));
 `),C=h("星点石",`
   vec2 p2=vec2(p.x,p.z+p.y);
   float a=rul(floor(p2*135.)),b=rul(floor(p2*194.));
   float sparkle=step(.874,a)*(.14+b*b*.83)*min(1.,.61/length(fwidth(p2*135.)));
   outgoingLight=outgoingLight*.48+vec3(.69,.793,.943)*sparkle+vec3(.047,.063,.131)*cold;
 `),d=3.382,P=.598;t(-3.19,1.68,-.461,4.19,3.51,.211,1513758),t(3.33,1.68,-.461,4.49,3.51,.211,1513758);function y(e,o,a,l,c){let i=(o-e)/l;for(let f=0;f<l;f++)for(let r=0;r<6;r++){let s=e+i*(f+.5),z=c+P*(r+.5);t(s,z,a,i-.012,P-.011,.079,n(O,.94+.071*g()),$)}t((o+e)*.5,.059,a+.041,o-e,.118,.088,2301473,"stone")}y(-5.175,-1.1,-.34,2,-.033),y(1.619,5.113,-.34,3,-.033);for(let e of[-1,1])E(e<0?-5.176:5.11,0,0,-e*Math.PI*.5,()=>{let a=e<0?-9.649:-.302;t(a+4.987,1.675,-.057,9.987,3.43,.039,M),y(a,a+9.974,0,7,-.032)});let B=-1.119,v=1.118;t(-1.852,1.642,-.203,1.413,3.33,.399,2367786),t(1.389,1.572,-.21,.501,3.156,.391,2697266),t(1.231,1.57,-.342,.187,2.86,.537,4998993,x),t(1.256,1.578,-1.409,.125,2.926,2.313,3551027);for(let e=0;e<19;e++)t(-2.545,.11+.1625*e,-.138,.43,.147,.214,6314584,x);let H=[.054,.022,.184,.157,.296,.117,.447,.151,.166,.21,.191,.276,.166,.179,.28,.659,.293,.45,.321,.631],K=[.17,.112,.045,.019,-.052,-.032,0,.021,.017,.04,.011,.007,.041,.077,.123,.072,.032,.019,.067,.065];for(let e=0;e<20;e++){let o=.105+e*.1625,a=.021+.022*(e%3),l=B+K[e]*.662,c=-2.974-H[e]+.301,i=.1558;if(t((c+l)*.5,o,a,l-c,i,.338,14934752,x),t((c+l)*.5,o+i*.5,a+.121,l-c,.006,.087,9409951,"stone"),t(c+.008,o,a+.174,.013,i,.013,10069153),e%6===4&&t(c+.75,o,a+.177,.011,i,.011,M),e===8||e===15||e===17){let W=e===8?.579:.693,Y=e===8?-2.42:l-.42;t(Y,o,a+.179,W,.129,.026,2171430)}let f=1.53+.066*Math.sin(e*.91),r=f-v;t((v+f)*.5,o,a,r,i,.408,11974067,x);let s=-2.372+.071*Math.sin(e*2.19),z=a-s+.15;t(v+.091,o,(s+.15+a)*.5,.195,i,z,12369119,x),(e===5||e===9||e===12||e===14)&&t(v-.011,o,-1.053+.36*Math.cos(e*1.9),.021,.122,.54,1644059),t(l-.058,o,-1.144,.154,i,2.438,10333389,x)}t(.002,1.607,-2.476,2.27,3.38,.172,1381928),u(.003,1.568,-2.374,2.119,2.36,p?3421264:2106177,"soft");for(let e=0;e<7;e++)t(-1.027+.116*e,1.697,-2.295,.099,2.315,.074,n(7502786,.73+g()*.69),"light");t(-.286,1.568,-2.256,.041,2.205,.084,15053663,"light");for(let e=0;e<7;e++)t(-.175+e*.092,1.785,-2.301,.081,2.013,.047,n(7693970,.24+g()*.43),"soft");t(.401,1.516,-2.298,.048,2.216,.061,14006646,"light"),t(.094,1.241,-2.245,1.841,.096,.11,3749702),t(.079,1.305,-2.24,1.87,.026,.139,9928276),t(.201,2.636,-2.253,1.68,.056,.145,13816264,"light");for(let e=0;e<3;e++){let o=.068+.127*e,a=.598-.291*e;t(.218,o,a,2.592,.125,.315,2630439,C),t(.217,o+.05,a+.156,2.588,.011,.014,4736071),t(.217,o-.029,a+.163,2.468,.009,.009,n(14991218,.675-e*.129),"light")}t(-.071,.187,-1.284,2.34,.391,2.263,4733001,C),t(.004,2.974,.086,2.312,.337,.332,1184532),t(.004,3.247,-.146,2.306,.221,.516,6840160,x),k("动漫星城",.002,3.001,.265,.749,.121,n(16776944,1.492),580,.0031),k("Comic City",.002,2.912,.268,.339,.064,n(16776421,1.131),520,0);for(let e=0;e<12;e++)t(-1.037+.182*e,2.808,-1.146,.169,.063,2.722,7362898,x);t(-3.982,2.044,-.243,1.634,.583,.103,4668473);let U=R("公园前左侧中英字",1024,336,(e,o)=>{e.fillStyle="#3c3333",e.fillRect(0,0,1024,336);let a=e.createRadialGradient(310,152,39,496,162,534);a.addColorStop(0,"#cd76244d"),a.addColorStop(1,"#8c561309"),e.fillStyle=a,e.fillRect(0,0,1024,336);let l=(c,i,f,r,s)=>{o(c,i+3,f+7,r,"#18121a",770,s),o(c,i,f,r,"#faa33a",780,s,43),o(c,i,f,r,"#ffbe4b",770,s,19),o(c,i,f,r,"#fffbe1",730,s,7)};l("C O M I C",504,93,154,928),l("动漫星城",263,243,111,448),l("C I T Y",763,239,123,436)});u(-3.982,2.044,-.187,1.621,.567,n(16772794,1.935),U),t(-3.533,1.597,-.277,.566,.354,.062,5196099);for(let e=0;e<4;e++)t(-3.527,1.697-e*.044,-.237,.303+e*.036,.006,.006,2565930);t(-3.75,1.103,-.282,.404,.225,.056,12171188),t(-3.843,1.103,-.248,.094,.093,.034,11096897),t(.01,d+.161,4.66,10.36,.284,10.01,4405561);for(let e=0;e<12;e++)for(let o=0;o<6;o++){let a=-4.721+e*.871,l=.475+o*1.688,c=(e===4||e===7||e===10||e===1)&&o%2===0;t(a,d-.01,l,.852,.095,1.656,n(10850690,.691+g()*.211),"stone"),t(a,d-.071,l,.011,.029,1.637,8089959),c&&(t(a,d-.099,l,.535,.063,1.385,6118749),t(a,d-.147,l,.421,.042,1.269,p?n(16252159,1.74):14082040,"neon"))}t(-1.57,d-.159,-.051,7.02,.122,.189,4801602);for(let e=0;e<5;e++)t(-5.019,d-.19,.223+.58*e,.129,.036,.576,14525561,"light");let _=new b.PointLight(16754269,p?.15:.76,3.9,2);_.position.set(-4.07,2.226,.454),w.add(_);let L=new b.PointLight(10595068,p?1.19:2.6,3.71,2);return L.position.set(-.805,1.825,-1.321),w.add(L),u(-.028,0,4.62,10.298,10.189,9144450,m,[-Math.PI/2,0,0]),t(-1.71,.002,4.745,.231,.004,9.412,5327946,m),t(-.019,.002,8.27,10.108,.004,.242,6313556,m),t(.013,1.659,9.42,10.335,3.471,.164,7827309,"panel"),j({views:N,alt:G,atmosphere:{sky:p?2763054:1053990,fog:2695731,near:8,far:18},obstacles:[[-.032,.014,5.213,.769],[-5.21,4.35,.087,5.9],[5.149,4.35,.087,5.9],[0,9.417,5.35,.114]],bounds:[-4.76,4.648,1.278,8.433],spawn:[-.65,6.27],points:{entry:[-.061,1.722],clue:[-3.929,1.812],exit:[2.71,6.68]}},e=>{L.intensity=(p?1.19:2.6)*(.956+.044*Math.sin(e*1.943))})}export{o1 as createDistrict};
