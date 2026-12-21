"use strict";
for(const side of ["L","R"]){
  const leg=side==="L"?"左":"右";
  M["side"+side]={name:leg+"腿侧抬",tip:"双手扶稳，"+leg+"腿缓慢向侧抬，脚尖朝前。",caution:"骨盆保持水平，别侧倾。小幅度即可。"};
  M["back"+side]={name:leg+"腿后伸",tip:"双手扶稳，"+leg+"腿向后伸一点，慢慢收回。",caution:"胸口朝前，不塌腰，不甩腿。"};
}
const hipTracks=[
  {title:"两侧髋凹",focus:"髋外展与稳定",keys:["sideL","sideR","squat"],note:"两侧髋凹很常见，轮廓与骨骼结构有关。这里重点练臀侧力量和单腿稳定，不能保证消除凹陷。"},
  {title:"后侧与下方",focus:"髋伸展与臀部发力",keys:["squat","backL","backR"],note:"练习向后坐和髋部伸展，提升臀部力量。外形变化因人而异，无法指定某个位置增肌填平。"},
  {title:"新出现或单侧明显"}
];
const hipKey="move7.glutes";
let hipArea=0, hipRounds=1, hipIndex=0;
function hipPlan(){
  const seq=[{k:"ready",t:5},{k:"warm",t:300}];
  for(let n=0;n<hipRounds;n++){
    for(const [i,k] of hipTracks[hipArea].keys.entries()){
      if(n||i)seq.push({k:"rest",t:i?20:60});
      seq.push({k,t:30});
    }
  }
  seq.push({k:"cool",t:300});
  return seq;
}
function hipHistory(){
  try{
    const rows=JSON.parse(localStorage.getItem(hipKey)||"[]");
    if(Array.isArray(rows))return rows.filter(x=>x&&[0,1].includes(x.area)&&Number.isFinite(x.ts)&&Number.isInteger(x.active)&&x.active>=0);
  }catch{}
  return null;
}
function hipList(){
  const rows=hipHistory(), box=$("hipLog");
  box.replaceChildren();
  if(!rows?.length){box.textContent=rows?"还没有专项记录":"暂时无法读取专项记录";return}
  const count=rows.filter(x=>x.done&&x.ts>Date.now()-7*86400000).length;
  box.textContent="近 7 天走完整套流程 "+count+" 次";
  for(const r of rows.slice(0,8)){
    const row=document.createElement("p");
    row.textContent=new Date(r.ts).toLocaleDateString("zh-CN")+" · "+hipTracks[r.area].title+" · "+clock(r.active)+(r.done?" · 完成":" · 部分");
    box.append(row);
  }
}
function hipPreview(){
  if(!$("hipStage"))return;
  const key=hipTracks[hipArea].keys[hipIndex];
  $("hipName").textContent=M[key].name;
  $("hipTip").textContent=M[key].tip+" "+M[key].caution;
  pose($("hipStage"),key);
  if(key==="backL")pose.view(82);
  if(key==="backR")pose.view(-82);
  document.querySelectorAll("[data-hip-step]").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===hipIndex)));
  $("hipSound").textContent=labels[modes.indexOf(mode)]+" ▾";
}
function openHips(){
  sound(mode,"stop");page("hips");
  const area=hipTracks[hipArea],pending=read(hipDraft);
  $("hips").innerHTML=`<h1>臀肌专项</h1>
    <p>单独计时与记录，不抵扣跑步或骑行目标。</p>
    <div class="hipTabs" role="group" aria-label="选择训练部位">${hipTracks.map((x,i)=>`<button data-area="${i}" aria-pressed="${hipArea===i}">${x.title}</button>`).join("")}</div>
    ${hipArea===2?`<article class="hipWarning"><h2>先了解变化原因</h2>
      <p>单侧差异不一定代表疾病。如果是近期出现、逐渐加深，或伴疼痛、无力、走路变化，建议先到骨科、运动医学科或康复医学科评估，暂缓针对凹陷的训练。</p>
      <p>突然剧烈髋痛请尽快就医。受伤后不能走路或负重，请及时急诊。</p>
      <p>就诊前可以记下出现时间、左右差异和有无外伤。这里不自动开训练课。</p>
      <a target="_blank" rel="noopener" href="https://www.nhs.uk/symptoms/hip-pain/">NHS 髋部疼痛就医指引 ↗</a></article>`:`
    <div class="hipLayout">
      <div><div id="hipStage"></div>
        <div class="hipLine"><strong id="hipName"></strong><button id="hipExplain">慢放与讲解 ↗</button></div>
        <p id="hipTip"></p>
      </div>
      <div class="hipCourse">
        <h2>${area.focus}</h2><p>${area.note}</p>
        <div class="hipLine"><b>训练轮数</b><div class="hipRound">${[1,2,3].map(n=>`<button data-round="${n}" aria-pressed="${hipRounds===n}">${n} 轮</button>`).join("")}</div></div>
        <p>轻踏热身 5 分钟 → 每项示范 5 次 → 慢走放松 5 分钟</p>
        ${area.keys.map((k,i)=>`<button data-hip-step="${i}"><span>0${i+1}　${M[k].name}</span><small>30 秒　▷</small></button>`).join("")}
        <p>动作间休息 20 秒，轮间 60 秒。先试 1 轮，控制稳定、没有疼痛再加量。可随时暂停多休息。</p>
        <div class="hipLine"><button id="hipSound"></button><b>含准备共 ${clock(hipPlan().reduce((v,x)=>v+x.t,0))}</b></div>
        ${pending?`<p>上次专项尚未结束 · ${hipTracks[pending.area].title}</p><button id="hipResume" class="primary">继续上次专项</button><button id="hipDiscard">放弃上次专项</button>`:'<button id="hipStart" class="primary">开始专项　▶</button>'}
        <p>使用固定扶手或稳固无轮椅背，左右都练。按自己的节奏，疼痛或头晕就停下。</p>
      </div>
    </div>`}
    <details open><summary>专项记录 · 仅保存在此浏览器</summary><div id="hipLog"></div></details>
    <p><a target="_blank" rel="noopener" href="https://health.clevelandclinic.org/hip-dips">了解髋凹</a>　<a target="_blank" rel="noopener" href="https://www.nhs.uk/live-well/exercise/strength-exercises/">NHS 力量练习</a></p>`;
  hipList();
  document.querySelectorAll("[data-area]").forEach((b,i)=>b.onclick=()=>{hipArea=i;hipIndex=0;openHips()});
  if(hipArea===2)return;
  document.querySelectorAll("[data-round]").forEach((b,i)=>b.onclick=()=>{hipRounds=i+1;openHips()});
  document.querySelectorAll("[data-hip-step]").forEach((b,i)=>b.onclick=()=>{hipIndex=i;hipPreview()});
  click("hipSound",audioMenu);
  click("hipExplain",()=>preview(area.keys[hipIndex]));
  if(pending){
    click("hipResume",()=>{s=pending;mode=s.mode;hipArea=s.area;hipRounds=s.rounds;hipIndex=0;mount()});
    click("hipDiscard",()=>{if(confirm("放弃未完成的臀肌专项？")){clear(hipDraft);openHips()}});
  }else click("hipStart",()=>{
    s={id:String(Date.now()),hip:true,ts:Date.now(),area:hipArea,rounds:hipRounds,mode,
      plan:hipPlan(),i:0,elapsed:0,active:0,card:0,skips:0};
    mount();play();
  });
  hipPreview();
}
function finishHip(done,seconds){
  const rows=hipHistory();
  let status="未产生运动时间，不记入专项。";
  if(seconds){
    status="专项记录保存失败，请检查浏览器存储。";
    if(rows)try{
      rows.unshift({ts:s.ts,area:s.area,rounds:s.rounds,active:seconds,done});
      localStorage.setItem(hipKey,JSON.stringify(rows));status="已保存到专项记录。";
    }catch{}
  }
  clear(hipDraft);s=null;page("end");
  $("end").innerHTML=`<article id="hipResult"><h1>${done?"专项流程完成":"专项已结束"}</h1><p>${hipTracks[hipArea].title} · 活动时间 ${clock(seconds)}</p><p>含热身和放松，不含休息。计时无法判断实际完成次数。</p><p>${status} 不计入日常有氧。</p><button class="primary" id="hipBack">返回臀肌专项</button><button id="hipHome">返回首页</button></article>`;
  click("hipBack",openHips);click("hipHome",front);
}
click("hipOpen",openHips);
