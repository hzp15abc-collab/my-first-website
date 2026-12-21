// Reference time is separate from session length and observed effort.
const routine = (() => {
  const key="move6.routine";
  const defaults={
    run:{km:3, pace:6, level:null, split:false, confirmed:false},
    bike:{km:7, minutes:45, level:null, split:true, confirmed:false},
  };
  let data=structuredClone(defaults);
  const valid=(p,run)=>Number.isFinite(p?.km)&&p.km>=1&&p.km<=20&&
    [null,0,1,2].includes(p.level)&&(run?
      Number.isFinite(p.pace)&&p.pace>=3&&p.pace<=15:
      Number.isInteger(p.minutes)&&p.minutes>=5&&p.minutes<=120);
  try{
    const stored=JSON.parse(localStorage.getItem(key));
    if(valid(stored?.run,true)&&valid(stored?.bike,false))data=stored;
  }catch{}
  const get=run=>run?data.run:data.bike;
  function reference(run,p=get(run)){
    const time=run?p.km*p.pace:p.minutes;
    const minutes=Math.round(time*(p.level===2?2:1));
    return {home:run,unset:p.level===null,minutes,light:p.level===0,time,
      title:run?p.km+" 公里跑步":p.km*2+" 公里骑行"};
  }
  function dose(run,p=get(run)){
    const ref=reference(run,p);
    const done=window.creditedSeconds(ref.light);
    const left=Math.max(0,Math.ceil(ref.minutes-done/60));
    const size=Math.min(60,Math.ceil(ref.minutes/(p.split?2:1)));
    return {...ref,left,done,block:Math.min(size,left)};
  }
  function summary(run){
    const p=get(run), d=dose(run);
    $("goalTitle").textContent=run?"跑步 "+p.km+" 公里":"骑行 "+p.km*2+" 公里 · 往返";
    $("goalValue").textContent=(p.confirmed?"":"预估 ")+Number(d.time.toFixed(1))+" 分钟 · "+["轻松","中等","较高"][p.level]+"强度";
    if(d.unset){
      $("goalValue").textContent=run?"约 18 分钟 · 每公里 6 分钟":"单程 6–8 公里 · 往返 40–50 分钟";
      $("dayProgress").textContent="选择平时的运动强度，生成室内跟练计划";
      $("match").textContent="选强度 ↗";return;
    }
    $("dayProgress").textContent=(d.light?"活动时长":"中等强度折算")+" · 今日 "+Math.floor(d.done/60)+" / "+d.minutes+" 分钟"+(d.left?"":" · 今日已达到参考量");
    $("match").textContent="调整计划 ↗";
  }
  function edit(run){
    const p={...get(run)};
    popup(`<div class="routine">
      <h2>${run?"休息日 · 跑步":"上班日 · 骑行"}</h2>
      <p>${run?"先以 3 公里为起点。按平时配速调整，可增加到 5 公里或更多。":"单程约 6–8 公里，往返约 40–50 分钟。请扣除等红灯和停车时间。"}</p>
      <label>${run?"跑步距离":"单程距离"}（公里）<input id="km" type="number" min="1" max="20" step=".1" value="${p.km}"></label>
      <label>${run?"每公里用时（分钟，7.5 即 7 分 30 秒）":"往返实际骑行（分钟）"}<input id="timeInput" type="number" min="${run?3:5}" max="${run?15:120}" step="${run?.1:1}" value="${run?p.pace:p.minutes}"></label>
      <label>户外运动时的体感<select id="level">
        <option value="">请按平时体感选择</option><option value="0">轻松 · 还能唱歌</option>
        <option value="1">中等 · 能说话，唱歌吃力</option>
        <option value="2">较高 · 说几个字就要换气</option>
      </select></label>
      <label>完成方式<select id="parts"><option value="1">集中练习</option><option value="2">分两次练习</option></select></label>
      <div id="target" aria-live="polite"></div>
      <p id="basis"></p>
      <button id="apply" class="primary"></button>
      <p>按一般成年人每周活动指南估算。1 分钟高强度约计 2 分钟中等强度。距离、热量和心肺训练效果不能直接互换。</p></div>`);
    $("level").value=p.level??"";
    $("parts").value=p.split?2:1;
    function update(){
      p.km=+$("km").value;
      p[run?"pace":"minutes"]=+$("timeInput").value;
      p.level=+$("level").value;p.split=$("parts").value==="2";
      const ok=valid(p,run)&&$("km").checkValidity()&&$("timeInput").checkValidity();
      $("apply").disabled=!ok;
      if(!ok){
        $("target").textContent="请检查距离和时间。距离 1–20 公里，"+(run?"配速 3–15 分钟/公里。":"往返 5–120 分钟。");
        $("basis").textContent="";$("apply").textContent="等待有效输入";return;
      }
      if($("level").value===""){
        $("target").textContent="按平时体感选择强度后再估算。";
        $("basis").textContent="";$("apply").textContent="请选择强度";$("apply").disabled=true;return;
      }
      const d=dose(run,p);
      const blocks=[];
      for(let left=d.left;left>0;left-=d.block)blocks.push(Math.min(left,d.block));
      $("target").textContent=d.title+" · "+Number(d.time.toFixed(1))+" 分钟 → "+(d.light?"轻松活动":"室内中等强度")+" "+d.minutes+" 分钟";
      $("basis").textContent=(d.light?"轻松活动单独对照时长，不计作中等强度。":"跟练时以能说话、难唱歌为准。")+
        (blocks.length?"今日待练 "+blocks.join(" + ")+" 分钟，每次另加 5 分钟热身、5 分钟放松和段间休息。单次主课最多安排 60 分钟。":"今日已达到参考量，无需补练。");
      $("apply").textContent=d.block?"安排本次 "+d.block+" 分钟主课":"保存设置";
    }
    for(const id of ["km","timeInput","level","parts"])$(id).oninput=update;
    update();
    click("apply",()=>{
      data[run?"run":"bike"]={...p,confirmed:true};
      try{localStorage.setItem(key,JSON.stringify(data))}catch{}
      closePanel();useRoutine();
    });
  }
  return {reference,summary,dose,edit};
})();
