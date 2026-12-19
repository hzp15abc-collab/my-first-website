window.cues=[
  {
    "start": 0,
    "end": 8,
    "title": "双星初现",
    "detail": "暗场中红色引线升起，双球短闪后稍歇。"
  },
  {
    "start": 8,
    "end": 25,
    "title": "弧上星列",
    "detail": "水面扇形托起多枚红蓝球花，左右拉开。"
  },
  {
    "start": 25,
    "end": 40,
    "title": "绯红五盏",
    "detail": "低空红弧、双球、五球连排，光照烟层。"
  },
  {
    "start": 40,
    "end": 54,
    "title": "星点渐隐",
    "detail": "暗红散点分批闪烁，发射细线可见。"
  },
  {
    "start": 54,
    "end": 70,
    "title": "金扇托月",
    "detail": "低空倒影与横列红球交替，中间金红大花。"
  },
  {
    "start": 70,
    "end": 81,
    "title": "五瓣回环",
    "detail": "五处亮点轮番开球，红白交替。"
  },
  {
    "start": 81,
    "end": 100,
    "title": "赤霞漫湖",
    "detail": "多层红球错落，白芯强闪与低空扇阵呼应。"
  },
  {
    "start": 100,
    "end": 116,
    "title": "水岸灯阵",
    "detail": "红色横排花阵铺开，水面映出黄白和蓝紫。"
  },
  {
    "start": 116,
    "end": 129,
    "title": "彩球交叠",
    "detail": "红蓝散花重合，扇面缩成两组。"
  },
  {
    "start": 129,
    "end": 148,
    "title": "紫藤垂落",
    "detail": "桃紫彗星下弯，竖直光柱倒映水面。",
    "trail": 1.45
  },
  {
    "start": 148,
    "end": 163,
    "title": "深蓝星河",
    "detail": "低亮蓝紫星屑聚散，中间较密。"
  },
  {
    "start": 163,
    "end": 173,
    "title": "粉蕊银边",
    "detail": "中心三枚粉白小球，外围淡紫碎星。"
  },
  {
    "start": 173,
    "end": 187,
    "title": "双层花冠",
    "detail": "水边红花与高处放射菊交错，红转紫。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  },
  {
    "start": 187,
    "end": 204,
    "title": "红菊连天",
    "detail": "大轮放射花从三组排至五组，外圈相接。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  },
  {
    "start": 204,
    "end": 218,
    "title": "金枝舒展",
    "detail": "疏枝状星芒，水面多列彩扇。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  },
  {
    "start": 218,
    "end": 234,
    "title": "蓝紫浮灯",
    "detail": "蓝球在红紫底光上方开合，末尾转回金枝。"
  },
  {
    "start": 234,
    "end": 249,
    "title": "碧波流萤",
    "detail": "绿金碎光贴近水面，粉白双花间歇出现。"
  },
  {
    "start": 249,
    "end": 261,
    "title": "三箭齐发",
    "detail": "三束上升线，红球与低处金扇衔接。"
  },
  {
    "start": 261,
    "end": 277,
    "title": "一柱擎花",
    "detail": "中央高空单花连续升起，两翼低扇铺开。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  },
  {
    "start": 277,
    "end": 288,
    "title": "金线落雨",
    "detail": "高空金色垂线和红芯，下方反光明亮。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  },
  {
    "start": 288,
    "end": 300,
    "title": "余火归湖",
    "detail": "绿色扇面衬红金主花，亮点渐退。",
    "gain": 0.78,
    "size": 0.88,
    "trail": 0.92
  }
];
// Independent WebGL2 renderer. No video textures: sparse stars and 64x34 fog irradiance.
window.createShow=function(canvas){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true});
 if(!gl)throw Error('需要 WebGL 2');
 const frames=new Array(7200);
 const loaded=new Map();
 let requested=0;
 function load(i){
  if(i<0||i>=60)return;
  if(loaded.has(i))return loaded.get(i);
  const result=fetch(i+'.bin').then(async r=>{
   if(!r.ok)throw Error('data '+r.status);
   const raw=await r.arrayBuffer();
   const input=new Uint8Array(raw);
   const b=input[0]===31&&input[1]===139&&input[2]===8 ?
    new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()):input;
   const view=new DataView(b.buffer);
   let p=0;
   for(let j=0;j<120;j++){
    const n=view.getUint32(p,true);p+=4;
    const air=b.subarray(p,p+8704);p+=8704;
    const stars=b.subarray(p,p+n*8);p+=8*n;
    frames[120*i+j]={n,air,stars};
   }
   if(p!==b.length)throw Error('Invalid frame block');
   for(const k of loaded.keys())if(Math.abs(k-requested)>3){
    frames.fill(undefined,k*120,k*120+120);loaded.delete(k);
   }
  }).catch(err=>{loaded.delete(i);throw err});
  loaded.set(i,result);return result;
 }
 function prepare(frame){
   const i=requested=Math.floor(frame/120);
   const needed=[load(i)];
   if(frame%120<3&&i>0)needed.push(load(i-1));
   if(i<59)load(i+1).catch(()=>{});
   return Promise.all(needed);
 }
 load(0).catch(()=>{});
 function program(v,f){
  let a=gl.createProgram();
  for(let [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
   let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(a,s);
  }
  gl.linkProgram(a);if(!gl.getProgramParameter(a,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(a));return a;
 }
 let sky=program(`
 out vec2 uv;
 void main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(2.*a-1.,0,1);uv=vec2(a.x,1.-a.y);}`,`
 in vec2 uv;out vec4 outColor;
 uniform sampler2D fog;uniform float t;
 float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),a=fract(p);a=a*a*(3.-2.*a);return mix(mix(hash(i),hash(i+vec2(1,0)),a.x),mix(hash(i+vec2(0,1)),hash(i+1.),a.x),a.y);}
 float plume(vec2 p){
  mat2 spin=mat2(1.62,1.28,-1.28,1.62);
  float v=0.,a=.48;
  for(int i=0;i<6;i++){
   v+=a*noise(p);p=spin*p+vec2(8.5,3.2);a*=.54;
  }
  return v;
 }
 void main(){
  float lake=smoothstep(.912,.924,uv.y);
  float rip=noise(uv*vec2(86,625)+vec2(.6,1.75)*t);
  vec2 q=uv*vec2(1.,674./680.);
  q.x+=lake*(rip-.5)*.046;
  vec2 p=uv*vec2(11.,6.2)-t*vec2(.145,-.217);
  vec2 wind=vec2(noise(p*.69+vec2(.05*t,2.)),noise(p*.76-vec2(8.,.068*t)))-.5;
  float body=plume(p+wind*1.35);
  float wisp=plume(p*2.7+wind*2.4+body*2.+vec2(.05*t,0));
  float curl=smoothstep(.29,.74,body*.58+wisp*.29+.13*plume(p*6.+wind*3.+t*.056));
  vec2 sampleAt=q+wind*vec2(.054,.091)+(wisp-.5)*.032;
  vec4 nearField=textureLod(fog,q,1.18);
  vec4 mid=textureLod(fog,sampleAt,2.12);
  vec4 farField=textureLod(fog,q,3.18);
  float residue=mix(textureLod(fog,sampleAt,1.35).a,mid.a,.53);
  float billow=(.14+curl*1.18)*(.65+wisp*.68);
  float mask=clamp(residue*2.2+mid.a*.64,0.,1.);
  vec3 light=.26*nearField.rgb+.53*mid.rgb+.52*farField.rgb;
  vec3 bounced=mix(light,vec3(dot(light,vec3(.35,.4,.25))),.105);
  vec3 lit=bounced*(.30+mask*.74)*billow;
  vec3 ash=vec3(.083,.087,.107)*mask*billow;
  vec3 sky=mix(vec3(.006,.012,.032),vec3(.029,.048,.085),uv.y*uv.y)*(.74+.48*body);
  vec3 air=lit+ash+.14*nearField.rgb;
  vec3 glow=air/(1.+air*1.55);
  float depth=uv.y-.918;
  vec2 refl=vec2(q.x,.89-max(depth,0.)*(2.+5.*rip));
  vec3 water=textureLod(fog,refl,1.75).rgb*(.16+.76*rip)+textureLod(fog,q,.6).rgb*.58;
  water*=.12+.84*rip*rip;
  vec3 col=mix(sky+glow,.48*sky+water,lake);
  col+=.004*(hash(gl_FragCoord.xy)-.5);
  outColor=vec4(col,1);
 }`);
 let sparks=program(`
 layout(location=0) in vec2 pos;layout(location=1) in vec4 cv;
 uniform vec3 tuning;uniform float age;uniform float t;
 out vec3 rgb;out vec2 local;flat out float len;flat out float radius;
 void main(){
  float line=step(32768.,pos.y);
  vec2 p=vec2(pos.x,mod(pos.y,32768.))*.25;
  float w=step(619.,p.y);
  float seed=fract(sin(dot(p,vec2(12.98,78.23)))*4375.54);
  vec2 v=vec2(floor(cv.w/16.),mod(cv.w,16.))-8.;
  v=mix(v,vec2(3.+6.*seed,0.),w);
  p.x+=w*3.*sin(2.*t+p.y*1.6);
  p.y+=age*age*.16;
  float mag=max(cv.r,max(cv.g,cv.b))/255.;
  radius=tuning.y*(.48+.68*sqrt(mag)+seed*.25)*(1.-w*.46)*(1.-line*.17);
  len=length(v)*mix(.55+.35*seed,1.,line);
  vec2 dir=normalize(v+vec2(.0001,0.));
  vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
  local=a*vec2(len*.5+radius*8.,radius*8.)-vec2(len*.5,0.);
  p+=.5*line*v;
  p+=mat2(dir,vec2(-dir.y,dir.x))*local;
  gl_Position=vec4((p/vec2(1280.,674.)*2.-1.)*vec2(1,-1),0,1);
  vec3 c=cv.rgb/255.;c*=pow(c/max(mag,.001),vec3(.52));
  rgb=tuning.x*c*(1.06-.15*seed)*(1.-line*.34)*exp(-age*1.22/tuning.z)*(1.-.55*w);
 }`,`
 in vec3 rgb;in vec2 local;flat in float len;flat in float radius;out vec4 outColor;
 void main(){
  vec2 a=local/radius,b=a;b.x+=clamp(-local.x,0.,len)/radius;
  float d=dot(b,b);
  float core=exp(-dot(a,a)*1.32);
  float trail=exp(-d*1.65)*(.62+.38*clamp(local.x/(len+.01),-1.,0.));
  float glow=.22*exp(-d*.22)+.046*exp(-d*.034);
  outColor=vec4(rgb*(core+trail+glow)+vec3(core*dot(rgb,rgb)*.095),1);
 }`);
 let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 for(let k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 let vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.vertexAttribPointer(0,2,gl.UNSIGNED_SHORT,false,8,0);gl.vertexAttribPointer(1,4,gl.UNSIGNED_BYTE,false,8,4);
 for(let i of [0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribDivisor(i,1)}
 let controls=gl.getUniformLocation(sparks,'tuning');
 let st=gl.getUniformLocation(sky,'t'),pt=gl.getUniformLocation(sparks,'t'),age=gl.getUniformLocation(sparks,'age');
 gl.blendFunc(gl.ONE,gl.ONE);
 return function draw(seconds){
  let i=Math.min(frames.length-1,Math.max(0,Math.floor(seconds*24+.00001))),t=i/24;
  const block=Math.floor(i/120);
  requested=block;
  if(!frames[i]||!frames[Math.max(0,i-3)])return prepare(i);
  if(block<59&&!loaded.has(block+1))load(block+1).catch(()=>{});
  gl.viewport(0,0,canvas.width,canvas.height);gl.disable(gl.BLEND);gl.useProgram(sky);gl.bindVertexArray(null);
  gl.uniform1f(st,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,34,0,gl.RGBA,gl.UNSIGNED_BYTE,frames[i].air);gl.generateMipmap(gl.TEXTURE_2D);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.BLEND);gl.useProgram(sparks);gl.bindVertexArray(vao);gl.uniform1f(pt,t);
  const cue=window.cues.find(c=>c.start<=t&&c.end>t)||{};
  const previous=window.cues[window.cues.indexOf(cue)-1]||cue;
  const mixKey=k=>(previous[k]??1)+((cue[k]??1)-(previous[k]??1))*Math.min(1,(t-(cue.start??0))*2);
  gl.uniform3f(controls,mixKey('gain'),mixKey('size'),Math.max(.01,mixKey('trail')));
  for(let j=0;j<=Math.min(3,i);j++){
   let f=frames[i-j];if(!f.n)continue;
   gl.bufferData(gl.ARRAY_BUFFER,f.stars,gl.STREAM_DRAW);gl.uniform1f(age,j);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,f.n);
  }
 };
};
