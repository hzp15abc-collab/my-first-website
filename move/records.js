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
    function add(parent, tag, txt = "", cls = "") {
      const el = document.createElement(tag);
      el.textContent = txt;
      el.className = cls;
      parent.append(el);
      return el;
    }
    add(
      root,
      "style",
      `
    .mvlogs{max-width:760px;width:100%;margin:auto;color:#142039;font-variant-numeric:tabular-nums;line-height:1.5;text-align:left}
    .mvlogs .mlcard{background:#fffef9;border:1px solid #e8e8df;padding:clamp(12px,4vw,26px);border-radius:24px}
    .mvlogs .mlflex{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
    .mvlogs .mlnum{font-size:clamp(24px,6vw,40px);letter-spacing:-.04em;font-weight:800;line-height:1.28}
    .mvlogs .mltiny{font-size:13px;color:#596579;font-weight:500}
    .mvlogs .mlbars{margin:20px 0 12px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;font-size:12px;text-align:center}
    .mvlogs .mlcol{display:flex;flex-direction:column;align-items:center;gap:5px}
    .mvlogs .mltrack{display:flex;align-items:end;border-radius:12px;height:100px;background:#eef0f8;width:min(23px,82%)}
    .mvlogs .mlfill{width:100%;border-radius:12px;background:#294df5}
    .mvlogs .mltoday{color:#294df5;font-weight:800}
    .mvlogs .mlrow{padding:14px 0;border-bottom:1px solid #14203919;overflow-wrap:anywhere}
    .mvlogs .mlactions{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 10px}
    .mvlogs .mlactions button{padding:8px 13px;font-size:14px}
    .mvlogs .mlactions button:disabled{opacity:.45}
    .mvlogs .mlstatus{color:#294df5;font-size:14px;margin:6px 0}
    `,
    );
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
        const col = add(bars, "div", "", "mlcol" + (i === 6 ? " mltoday" : ""));
        col.setAttribute("role", "img");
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
      add(
        card,
        "div",
        "每天运动分钟数 · 其中有氧累计 " + duration(total(week, "cardio")),
        "mltiny",
      );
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
    add(
      root,
      "div",
      "记录只存于当前浏览器。换设备前请先导出，再在另一台设备导入。清理网站数据或退出无痕浏览可能丢失记录。",
      "mltiny",
    );
    if (error) return;
    add(root, "h3", "训练记录 · " + rows.length);
    if (!rows.length) {
      add(root, "div", "还没有记录，结束第一场训练后就能看到。", "mltiny");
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
          (r.done ? "已完成" : "提前结束") + " · 有氧 " + duration(r.cardio),
        );
      }
      offset += 8;
      more.style.display = offset >= rows.length ? "none" : "";
    }
    page();
  };
})();
