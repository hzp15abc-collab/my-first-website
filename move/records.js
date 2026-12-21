(() => {
  "use strict";
  const key = "moveV1.logs",
    maxSize = 2000000;
  function clean(r) {
    if (
      !r ||
      typeof r.id !== "string" ||
      typeof r.name !== "string" ||
      [r.id, r.name].some(
        (x) =>
          !x.trim() ||
          x.length > 128 ||
          /[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/.test(x),
      ) ||
      !Number.isSafeInteger(r.ts) ||
      r.ts < 946684800000 ||
      r.ts > Date.now() + 86400000 ||
      !Number.isFinite(r.seconds) ||
      r.seconds < 0 ||
      r.seconds > 86400 ||
      !Number.isFinite(r.cardio) ||
      r.cardio < 0 ||
      r.cardio > r.seconds ||
      typeof r.done !== "boolean"
    )
      throw Error("invalid");
    return {
      id: r.id,
      ts: r.ts,
      name: r.name,
      seconds: r.seconds,
      cardio: r.cardio,
      done: r.done,
      ...(Number.isFinite(r.moderate)&&Number.isFinite(r.vigorous)&&r.moderate>=0&&r.vigorous>=0&&r.moderate+r.vigorous<=r.cardio?
          {moderate:r.moderate,vigorous:r.vigorous}:{}),
    };
  }
  function parse(raw) {
    const data = JSON.parse(raw);
    if (
      !data ||
      data.format !== key ||
      !Array.isArray(data.records) ||
      data.records.length > 10000
    )
      throw Error("invalid");
    return data.records.map(clean);
  }
  function read() {
    const raw = localStorage.getItem(key);
    return raw === null ? [] : parse(raw);
  }
  const encode = (records) => JSON.stringify({ format: key, records });
  function save(rows) {
    const raw = encode(rows);
    if (rows.length > 10000 || new Blob([raw]).size > maxSize)
      throw Error("full");
    localStorage.setItem(key, raw);
  }
  window.logMove = (r) => {
    try {
      const entry = clean(r),
        rows = read();
      if (!rows.some((row) => row.id === entry.id)) save([entry, ...rows]);
      return true;
    } catch {
      return false;
    }
  };
  const pad = (x) => String(x).padStart(2, "0");
  const day = (d) =>
    d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const duration = (s) =>
    Math.floor(s / 60) + "分" + pad(Math.floor(s % 60)) + "秒";
  const total = (rows, k) => rows.reduce((n, r) => n + r[k], 0);
  function add(parent, tag, txt = "", cls = "") {
    const el = document.createElement(tag);
    el.textContent = txt;
    el.className = cls;
    parent.append(el);
    return el;
  }
  const stamp = (s) => pad(Math.floor(s / 60)) + ":" + pad(Math.floor(s % 60));
  const rated=r=>r.moderate===undefined?0:r.moderate+2*r.vigorous;
  window.creditedSeconds=(light=false)=>{
    try{return read().filter(r=>day(new Date(r.ts))===day(new Date()))
      .reduce((n,r)=>n+(light?r.cardio:rated(r)),0)}catch{return 0}
  };
  let moveGoal;
  window.setMoveGoal=(home,minutes,light=false,unset=false)=>{
    if(Number.isFinite(minutes)&&minutes>0&&minutes<=720)
      moveGoal={home,minutes,light,unset};
  };
  function target(host,seconds,caption){
    const panel=add(host,"div","","mlgoal");
    const goal=moveGoal||routine.reference(true);
    add(panel,"strong",caption+(goal.light?"有氧动作时长":"中等强度折算")+" · "+duration(seconds));
    if(goal.unset){add(panel,"div","请先在首页选择户外运动强度。","mltiny");return}
    const rail=add(panel,"div","","mlrail");
    const ref=goal.minutes*60;
    add(rail,"div","","mlinside").style.width=Math.min(100,seconds/ref*100)+"%";
    add(panel,"div",(goal.home?"跑步":"骑行")+"参考 "+goal.minutes+" 分钟 · "+
      (seconds>=ref?"已达到参考量":"还差 "+duration(ref-seconds))+
      (goal.light?" · 仅对照时间":" · 仅统计已自评的有氧时间"),"mltiny");
  }
  function assessment(root,entry){
    const box=add(root,"div","","mlcard effort");
    const progress=add(root,"div");
    const refresh=()=>{
      progress.replaceChildren();
      target(progress,window.creditedSeconds(moveGoal?.light),"今日");
    };
    refresh();
    if(!entry.ok||!entry.cardio){box.remove();return}
    add(box,"strong","刚才有氧部分的体感");
    add(box,"p","按实际感受选择。不同强度交替时，可分别填时间。未自评的记录只保留动作时长。","mltiny");
    const options=add(box,"div","","rateButtons");
    const detail=add(box,"div","","mixed");
    detail.hidden=true;
    const note=add(box,"p","","mltiny");
    function store(moderate,vigorous){
      if(moderate<0||vigorous<0||!Number.isFinite(moderate+vigorous)||moderate+vigorous>entry.cardio){
        note.textContent="两项合计不能超过本次有氧时间。";return;
      }
      try{
        const rows=read(),r=rows.find(x=>x.id===entry.id);
        Object.assign(r,{moderate,vigorous});save(rows);
        note.textContent="已保存 · 本次折算 "+duration(rated(r))+"，可重新选择。";
        refresh();
      }catch{note.textContent="保存失败，请检查浏览器存储。"}
    }
    ["轻松 · 能唱歌","中等 · 能说话","较高 · 说几个字","混合强度"].forEach((txt,i)=>{
      const b=add(options,"button",txt);
      b.onclick=()=>{
        for(const x of options.children)x.setAttribute("aria-pressed",String(x===b));
        detail.hidden=i!==3;
        if(i!==3)store(i===1?entry.cardio:0,i===2?entry.cardio:0);
      };
    });
    detail.innerHTML='<label>中等（分钟）<input type="number" min="0" step="any" value="0"></label><label>较高（分钟）<input type="number" min="0" step="any" value="0"></label><button>保存</button>';
    detail.querySelector("button").onclick=()=>store(...Array.from(detail.querySelectorAll("input"),e=>Math.round(e.valueAsNumber*60)));
  }
  window.showReport = (host, { id,name, ts, seconds, cardio, ok, done }) => {
    host.replaceChildren();
    const root = add(host, "div", "", "mvlogs mlreport");
    const hero = add(root, "div", "", "mlcard mlhero");
    const d = new Date(ts);
    const line = add(hero, "div", "", "mlflex");
    add(
      line,
      "span",
      day(d).replaceAll("-", ".") +
        "  /  " +
        pad(d.getHours()) +
        ":" +
        pad(d.getMinutes()),
      "mlkicker",
    );
    add(line, "span", name, "mlchip");
    add(hero, "h1", done ? "训练完成！" : "本次训练结束");
    add(hero, "div", "实际活动时间 · 不含休息", "mltiny");
    add(hero, "div", stamp(seconds), "mlclock");
    const rail = add(hero, "div", "", "mlrail");
    if (!seconds) rail.hidden = true;
    if (seconds)
      add(rail, "div", "", "mlinside").style.width =
        (cardio / seconds) * 100 + "%";
    const labels = add(hero, "div", "", "mlflex");
    add(labels, "span", "有氧动作 " + stamp(cardio), "mlaero");
    add(labels, "span", "其他活动 " + stamp(seconds - cardio), "mlother");
    assessment(root,{id,ok,cardio});
    add(
      root,
      "div",
      ok
        ? "✓ 已保存到这台设备"
        : seconds
          ? "未能保存，请检查浏览器存储"
          : "未满一秒，未保存记录",
      "mlsave",
    );
    const actions = add(root, "div", "", "mlfooter");
    add(actions, "button", "返回首页", "primary").id = "back";
    add(actions, "button", "查看记录").id = "see";
  };
  window.showLog = function render(host, notice = "") {
    let rows = [],
      error = false;
    try {
      rows = read().sort((a, b) => b.ts - a.ts);
    } catch {
      error = true;
    }
    const root = document.createElement("div");
    host.replaceChildren(root);
    root.className = "mvlogs";
    const now = new Date();
    const days = Array.from(
      { length: 7 },
      (_, i) =>
        new Date(now.getFullYear(), now.getMonth(), now.getDate() + i - 6),
    );
    const dates = days.map(day);
    const week = rows.filter((r) => dates.includes(day(new Date(r.ts))));
    const buckets = dates.map((d) =>
      total(
        week.filter((r) => day(new Date(r.ts)) === d),
        "seconds",
      ),
    );
    add(root, "h2", "训练记录", "mltitle");
    const card = add(root, "div", "", "mlcard");
    add(card, "strong", "最近 7 天");
    if (!error) {
      const stats = add(card, "div", "", "mlflex");
      for (const [value, label] of [
        [duration(total(week, "seconds")), "运动时间"],
        [buckets.filter(Boolean).length + " 天", "运动天数"],
        [week.filter((r) => r.done).length + " 次", "完成训练"],
      ]) {
        const group = add(stats, "div");
        add(group, "div", value, "mlnum");
        add(group, "div", label, "mltiny");
      }
      const bars = add(card, "div", "", "mlbars");
      const peak = Math.max(1, ...buckets);
      buckets.forEach((s, i) => {
        const col = add(
          bars,
          "button",
          "",
          "mlcol" + (i === 6 ? " mltoday" : ""),
        );
        col.type = "button";
        col.setAttribute("aria-pressed", "false");
        col.onclick = () => {
          for (const item of bars.children)
            item.setAttribute("aria-pressed", String(item === col));
          const dayRows = week.filter((r) => day(new Date(r.ts)) === dates[i]);
          detail.textContent =
            dates[i].slice(5).replace("-", "月") +
            "日 · " +
            dayRows.length +
            " 次 · 活动 " +
            duration(s) +
            " · 有氧 " +
            duration(total(dayRows, "cardio"));
        };
        col.setAttribute("aria-label", dates[i] + " " + duration(s));
        add(col, "div", s > 0 && s < 60 ? "<1" : String(Math.floor(s / 60)));
        const track = add(col, "div", "", "mltrack");
        add(track, "div", "", "mlfill").style.height =
          (s ? Math.max(4, (s / peak) * 100) : 0) + "%";
        add(
          col,
          "div",
          i === 6
            ? "今天"
            : ["日", "一", "二", "三", "四", "五", "六"][days[i].getDay()],
        );
      });
      const detail = add(
        card,
        "div",
        "每天运动分钟数 · 其中有氧累计 " + duration(total(week, "cardio")),
        "mltiny",
      );
      detail.setAttribute("aria-live", "polite");
      add(card,"div","近 7 天自评折算 · "+duration(week.reduce((v,r)=>v+rated(r),0))+" / 150 分钟","mltiny");
      add(card,"div","一般成年人每周参考，另建议至少 2 天肌力训练，覆盖主要肌群。","mltiny");
      target(root,window.creditedSeconds(moveGoal?.light),"今日");
    } else add(card, "div", "读取失败，请检查浏览器存储权限或本地数据。");
    const actions = add(root, "div", "", "mlactions");
    function button(label, fn, disabled = false, parent = actions) {
      const btn = add(parent, "button", label);
      btn.type = "button";
      btn.onclick = fn;
      btn.disabled = disabled;
      return btn;
    }
    const file = add(root, "input");
    file.type = "file";
    file.accept = ".json,application/json";
    file.hidden = true;
    file.style.display = "none";
    const status = add(root, "div", notice, "mlstatus");
    status.setAttribute("role", "status");
    button(
      "导出记录",
      () => {
        try {
          const link = add(root, "a");
          const url = URL.createObjectURL(
            new Blob([encode(read())], { type: "application/json" }),
          );
          link.href = url;
          link.download = "MOVE-" + day(new Date()) + ".json";
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 60000);
          status.textContent = "请在下载列表查看备份文件。";
        } catch {
          status.textContent = "导出失败，请检查浏览器权限。";
        }
      },
      !rows.length,
    );
    button("导入记录", () => file.click(), error);
    file.onchange = async () => {
      const f = file.files[0];
      file.value = "";
      if (!f) return;
      let incoming;
      try {
        if (f.size > maxSize) throw Error("oversize");
        incoming = parse(await f.text());
      } catch {
        status.textContent = "请使用 MOVE 导出的有效 JSON 文件，最大 2 MB。";
        return;
      }
      if (!host.contains(root)) return;
      try {
        const old = read(),
          seen = new Set(old.map((r) => r.id));
        const fresh = incoming.filter((r) => !seen.has(r.id) && seen.add(r.id));
        if (!fresh.length) {
          status.textContent = "没有新记录，已跳过重复项。";
          return;
        }
        if (!confirm("合并 " + fresh.length + " 条新记录？原有记录会保留。"))
          return;
        save(old.concat(fresh));
        render(host, "已合并 " + fresh.length + " 条记录。");
      } catch {
        status.textContent = "保存失败，请检查剩余存储空间。";
      }
    };
    button(
      "清空记录",
      () => {
        if (
          !confirm("永久清空此浏览器中的全部 MOVE 运动记录？此操作无法撤销。")
        )
          return;
        try {
          localStorage.removeItem(key);
          render(host, "已清空本地记录。");
        } catch {
          status.textContent = "清空失败，请检查浏览器权限。";
        }
      },
      !error && !rows.length,
    );
    const privacy = add(
      root,
      "div",
      "记录只存于当前浏览器。换设备前请先导出，再在另一台设备导入。清理网站数据或退出无痕浏览可能丢失记录。",
      "mltiny",
    );
    if (error) return;
    add(root, "h3", "全部训练 · " + rows.length);
    if (!rows.length) {
      add(root, "div", "还没有记录，结束第一场训练后就能看到。", "mltiny");
      root.append(actions, status, privacy);
      return;
    }
    const list = add(root, "div");
    let offset = 0;
    const more = button("查看更多", page, false, root);
    function page() {
      for (const r of rows.slice(offset, offset + 8)) {
        const d = new Date(r.ts),
          entry = add(list, "div", "", "mlrow");
        const line = add(entry, "div", "", "mlflex");
        add(line, "strong", r.name);
        add(line, "strong", duration(r.seconds));
        const meta = add(entry, "div", "", "mlflex mltiny");
        add(
          meta,
          "span",
          day(d) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()),
        );
        add(
          meta,
          "span",
          (r.done ? "已完成" : "部分完成") + " · 有氧 " + duration(r.cardio),
        );
        if(r.cardio)add(entry,"div",r.moderate===undefined?"尚未自评强度，未计入折算":"中等 "+duration(r.moderate)+" · 较高 "+duration(r.vigorous)+" · 折算 "+duration(rated(r)),"mltiny");
      }
      offset += 8;
      more.style.display = offset >= rows.length ? "none" : "";
    }
    page();
    root.append(actions, status, privacy);
  };
})();
