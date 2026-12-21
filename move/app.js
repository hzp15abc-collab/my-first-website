"use strict";
const $ = (id) => document.getElementById(id),
  click = (id, f) => ($(id).onclick = f),
  M = MOVES,
  library = Object.keys(M).slice(0, 10),
  strength = ["wall", "calf", "squat"],
  color = (k) =>
    strength.includes(k)
      ? "#f69c5c"
      : ["warm", "cool"].includes(k)
        ? "#a0ce49"
        : k === "rest"
          ? "#c6cbd6"
          : "#395af4",
  sets = [
    ["轻步唤醒", "小步幅，少出汗", "march heel step calf"],
    ["心肺节奏", "摆臂踏步，逐渐加速", "knee step march punch jack"],
    ["全身循环", "有氧穿插肌力", "punch squat march wall knee calf"],
    ["工间唤醒", "短时间，松松肩腿", "heel march calf step"],
    ["无跳有氧", "双脚交替，轻轻落地", "jack heel knee step"],
    ["放松恢复", "保持轻松，慢慢呼吸", "heel step march"],
    ["跑走交替", "适合已有慢跑习惯", "jog march jog knee"],
    ["自由组合", "点动作，随心替换", "march step punch knee"],
  ],
  modes = ["off", "tone", "yue", "zh"],
  labels = ["静音", "纯伴奏", "粤语教练", "普通话教练"],
  draft = "moveV1.draft";
let home = false,
  choice = 0,
  min = 10,
  mode = "yue",
  plan = [],
  offset = 0,
  s = null,
  running = false,
  last = 0,
  anchor = 0,
  lock = null,
  tab = "home",
  previousTick,
  saved;
const read = () => {
  try {
    let r = JSON.parse(localStorage.getItem(draft));
    if (
      r &&
      Array.isArray(r.plan) &&
      r.plan.length <= 100 &&
      r.plan.every(
        (x) =>
          [...Object.keys(M), "ready", "rest"].includes(x.k) &&
          Number.isInteger(x.t) &&
          x.t > 0 &&
          x.t <= 300,
      ) &&
      Number.isInteger(r.i) &&
      r.plan[r.i] &&
      [r.elapsed, r.active, r.card, r.skips].every(
        (n) => Number.isFinite(n) && n >= 0,
      ) &&
      r.elapsed < r.plan[r.i].t &&
      modes.includes(r.mode)
    )
      return r;
  } catch {}
  return null;
};
const clock = (v) =>
  [Math.floor(v / 60), v % 60].map((x) => String(x).padStart(2, "0")).join(":");
function page(id) {
  if (id === "history") sound(mode, "stop");
  tab = id;
  pose.stop();
  for (const k of ["home", "run", "history", "end"]) $(k).hidden = id !== k;
  document.querySelector("header").hidden = id === "run";
  $("log").textContent = id === "home" ? "训练记录 ↗" : "← 返回首页";
  scrollTo(0, 0);
}
function popup(html) {
  $("panel").innerHTML = html;
  if (!$("modal").open) $("modal").showModal();
}
function closePanel() {
  $("modal").close();
}
click("close", closePanel);
$("modal").onclose = () => {
  window.demoTime = null;
  if (tab !== "end") sound(mode, "stop");
  if (tab === "home") hero();
  if (tab === "run") coach();
};
function hero() {
  pose.stop();
}
try {
  let old = localStorage.getItem("moveV2.language");
  if (modes.includes(old)) mode = old;
} catch {}
function language(next) {
  mode = next;
  try {
    localStorage.setItem("moveV2.language", mode);
  } catch {}
  $("voice").textContent = labels[modes.indexOf(mode)] + " ▾";
  if (s) {
    s.mode = mode;
    save();
    $("audio").textContent = $("voice").textContent;
  }
}
click("listen", () => {
  if ($("listen").textContent.includes("停止")) return sound(mode, "stop");
  if (mode === "off") language("yue");
  sound(mode, "test");
});
function audioMenu() {
  popup(
    "<h2>跟练声音</h2><p>选择教练即可试听，训练时口令会自动压低伴奏。</p>" +
      labels
        .map(
          (x, i) =>
            '<button data-a="' +
            i +
            '" class="' +
            (mode === modes[i] ? "on" : "") +
            '">' +
            x +
            "</button>",
        )
        .join("") +
      '<div class="mix"><label>教练音量<input type="range" id="speech" min="0" max="100"></label><label>伴奏音量<input type="range" id="music" min="0" max="100"></label><label>强化鼓点<input type="checkbox" id="metronome"></label></div><button id="sample">▶ 试听 8 秒</button><p>AI 合成语音 · 无声时请检查静音开关、媒体音量和蓝牙输出。</p>',
  );
  $("panel")
    .querySelectorAll("[data-a]")
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          language(modes[i]);
          audioMenu();
          sound(mode, "test");
        }),
    );
  for (let [id, k] of [
    ["speech", "voice"],
    ["music", "volume"],
  ]) {
    $(id).value = 100 * audioSettings[k];
    $(id).oninput = () => {
      audioSettings[k] = $(id).value / 100;
      mixUpdate();
    };
  }
  $("metronome").checked = audioSettings.click;
  $("metronome").onchange = () => {
    audioSettings.click = $("metronome").checked;
    mixUpdate();
  };
  click("sample", () => {
    if (mode === "off") {
      language("yue");
      audioMenu();
    }
    sound(mode, "test");
  });
}
click("voice", audioMenu);
function build() {
  const pool = sets[choice][2].split(" "),
    n = min / 5,
    w = min >= 20 ? 300 : min >= 10 ? 120 : 60;
  plan = [{ k: "warm", t: w }];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 5; j++) {
      let k = pool[(i * 5 + j + offset) % pool.length];
      plan.push({ k, t: strength.includes(k) ? 30 : 60 });
      if (strength.includes(k)) plan.push({ k: "rest", t: 30 });
    }
    if (i < n - 1) plan.push({ k: "rest", t: 20 });
  }
  plan.push({ k: "cool", t: w });
  render();
}
const cardio = (k) => library.includes(k) && !strength.includes(k);
function render() {
  let a = sets[choice],
    pool = plan.filter((x) => library.includes(x.k)),
    total = plan.reduce((t, x) => t + x.t, 0),
    work = pool.reduce((t, x) => t + (cardio(x.k) ? x.t : 0), 0);
  $("place")
    .querySelectorAll("button")
    .forEach((b, i) => (b.className = i === +home ? "on" : ""));
  $("title").textContent = a[0];
  $("desc").textContent = a[1];
  $("mins").textContent = clock(total);
  $("tag").textContent = (home ? "HOME" : "OFFICE") + "   /   0" + (choice + 1);
  $("voice").textContent = labels[modes.indexOf(mode)] + " ▾";
  $("match").textContent = home ? "按跑步量换算 ↗" : "按骑行量换算 ↗";
  $("sets").innerHTML = sets
    .map(
      ([n, d], i) =>
        '<button class="' +
        (i === choice ? "on" : "") +
        '"><i style="background:' +
        ["#83cdaa", "#789bea", "#ffab61", "#cb93f9"][i % 4] +
        '"></i>' +
        n +
        "<span>" +
        d +
        "</span></button>",
    )
    .join("");
  $("sets")
    .querySelectorAll("button")
    .forEach(
      (b, i) =>
        (b.onclick = () => {
          choice = i;
          offset = 0;
          if (i === 3) min = 5;
          build();
        }),
    );
  $("dur").innerHTML = [5, 10, 15, 20, 25, 30]
    .map(
      (n) =>
        '<button class="' + (n === min ? "on" : "") + '">' + n + "</button>",
    )
    .join("");
  $("dur")
    .querySelectorAll("button")
    .forEach(
      (b) =>
        (b.onclick = () => {
          min = +b.textContent;
          build();
        }),
    );
  $("stats").innerHTML =
    '<div class="strip">' +
    plan
      .map(
        (x) => '<i style="flex:' + x.t + ";background:" + color(x.k) + '"></i>',
      )
      .join("") +
    "</div>主课 " +
    min +
    " 分钟 · 含热身、休息和放松共 " +
    clock(total) +
    "<br>有氧动作 " +
    clock(work) +
    " · 肌力 " +
    clock(pool.reduce((t, x) => t + x.t, 0) - work);
  $("list").innerHTML = plan
    .map(({ k, t }, i) =>
      k === "rest"
        ? '<div class="restline">休息　' + clock(t) + "</div>"
        : k === "warm" || k === "cool"
          ? '<div class="item"><button data-view="' +
            i +
            '">' +
            M[k].name +
            "</button><span>" +
            clock(t) +
            "</span></div>"
          : '<div class="item"><button data-view="' +
            i +
            '"><i>▷</i>' +
            M[k].name +
            "</button><span>" +
            clock(t) +
            '</span><button data-change="' +
            i +
            '">换动作</button></div>',
    )
    .join("");
  $("list")
    .querySelectorAll("[data-view]")
    .forEach((b) => (b.onclick = () => preview(plan[+b.dataset.view].k)));
  $("list")
    .querySelectorAll("[data-change]")
    .forEach((b) => (b.onclick = () => replace(+b.dataset.change)));
  $("hint").textContent =
    (min < 20
      ? "短课请轻松做，或在课外补足热身与放松。"
      : "保持能说完整句子的节奏。") + "不适请立即停下。";
  hero();
}
function preview(k) {
  let a = M[k];
  popup(
    "<h2>" +
      a.name +
      '</h2><div id="demo"></div><p>' +
      a.tip +
      "</p><p>" +
      a.caution +
      "</p>",
  );
  window.demoTime = null;
  pose($("demo"), k);
  if ($("demo").querySelector("canvas")) {
    $("demo").insertAdjacentHTML(
      "afterend",
      `<div class="teaching"><input type="range" id="seekDemo" min="0" max="1000" value="0" aria-label="拖动查看动作"><div><button id="freezeDemo">暂停示范</button><button id="slowDemo" aria-pressed="false">0.5× 慢放</button></div></div>`,
    );
    let start = performance.now(),
      base = 0,
      speed = 1,
      held = false;
    const span = (60000 / 112) * (strength.includes(k) ? 8 : 4);
    const seek = $("seekDemo");
    window.demoTime = (now) => {
      const time = held
        ? base
        : (base + Math.max(0, now - start) * speed) % span;
      if (!held) seek.value = Math.round((time / span) * 1000);
      return time;
    };
    const freeze = (v) => {
      const now = performance.now();
      base = window.demoTime(now);
      start = now;
      held = v;
      $("freezeDemo").textContent = held ? "继续示范" : "暂停示范";
    };
    click("freezeDemo", () => freeze(!held));
    click("slowDemo", () => {
      freeze(held);
      speed = speed === 1 ? 0.5 : 1;
      $("slowDemo").setAttribute("aria-pressed", String(speed === 0.5));
      $("slowDemo").textContent = speed === 0.5 ? "1× 恢复" : "0.5× 慢放";
      if (held) freeze(false);
    });
    seek.oninput = () => {
      let t = +seek.value;
      freeze(true);
      base = (t / 1000) * span;
      seek.value = t;
    };
  }

  $("panel").insertAdjacentHTML(
    "beforeend",
    '<button data-deg="0">正面</button><button data-deg="82">侧面</button><button id="audition">听口令</button>',
  );
  setViews($("panel"), k);
  click("audition", () => sound(mode === "zh" ? "zh" : "yue", "cue", k));
}
function replace(i, live = false) {
  let arr = live ? s.plan : plan,
    x = arr[i],
    options = library.filter(
      (k) => k !== x.k && (!live || cardio(k) === cardio(x.k)),
    );
  popup(
    "<h2>替换" +
      M[x.k].name +
      "</h2><p>" +
      (live
        ? "暂停中 · 保留当前剩余时间"
        : "肌力动作安排 30 秒，随后休息 30 秒。") +
      "</p>" +
      options.map((k) => "<button>" + M[k].name + "</button>").join(""),
  );
  $("panel")
    .querySelectorAll("button")
    .forEach(
      (b, j) =>
        (b.onclick = () => {
          let k = options[j];
          if (!live && cardio(k) !== cardio(x.k)) {
            if (cardio(k)) {
              arr.splice(i + 1, 1);
              x.t = 60;
            } else {
              arr.splice(i + 1, 0, { k: "rest", t: 30 });
              x.t = 30;
            }
          }
          x.k = k;
          closePanel();
          if (live) {
            save();
            coach();
          } else render();
        }),
    );
}
$("place")
  .querySelectorAll("button")
  .forEach(
    (b, i) =>
      (b.onclick = () => {
        home = !!i;
        window.appliedMoveGoal = 0;
        setMoveGoal(home, home ? 20 : 50);
        choice = i;
        min = i ? 20 : 10;
        offset = 0;

        build();
      }),
  );
click("mix", () => {
  offset++;
  build();
});
click("match", () => {
  popup(
    "<h2>估算有氧运动量</h2>" +
      (home
        ? ""
        : '<select id="legs" aria-label="通勤范围"><option value="2">上下班来回 · 两程</option><option value="1">上班或下班 · 单程</option></select>') +
      "<p>" +
      (home ? "一次慢跑 · 约 2–3 公里" : "骑行单程 6–7 公里") +
      ' · <b id="value"></b></p><input id="range" type="range" min="5" max="45" step="5" value="' +
      (home ? 20 : 25) +
      '"><select id="level"><option value="1">中等 · 能说话，难唱歌</option><option value="2">较高 · 只能说几个字</option><option value="0">轻松 · 仍能唱歌</option></select><h3 id="target"></h3><p>按每周活动量粗略换算。只累计达到相应强度的时间，休息、热身与肌力另计。可分段完成，出汗量因人而异。</p><button id="apply" class="primary">安排第一段</button>',
  );
  let goal;
  function update() {
    goal =
      +$("range").value *
      (home ? 1 : +$("legs").value) *
      (+$("level").value || 1);
    $("value").textContent = $("range").value + " 分钟";
    $("target").textContent =
      (+$("level").value ? "中等强度参考 " : "轻松活动参考 ") +
      goal +
      " 分钟 · 可分 " +
      Math.ceil(goal / (home ? 25 : 10)) +
      " 段";
    $("apply").textContent =
      "安排首段 " + Math.min(goal, home ? 25 : 10) + " 分钟主课";
  }
  if (!home) $("legs").onchange = update;
  $("level").onchange = $("range").oninput = update;
  update();
  click("apply", () => {
    setMoveGoal(home, goal);
    window.appliedMoveGoal = goal;
    choice = +$("level").value ? (home ? 1 : 4) : 5;
    min = Math.min(goal, home ? 25 : 10);
    closePanel();
    build();
  });
});
function front() {
  page("home");
  saved = read();
  $("recover").hidden = !saved;
  $("start").disabled = !!saved;
  render();
}
click("log", () => {
  if (tab === "run") return;
  if (tab !== "home") return front();
  page("history");
  showLog($("history"));
});
function save() {
  if (!s) return;
  try {
    localStorage.setItem(draft, JSON.stringify(s));
  } catch {
    $("status").textContent = "浏览器无法暂存进度";
  }
}
function clear() {
  try {
    localStorage.removeItem(draft);
  } catch {}
}
click("discard", () => {
  if (confirm("确定放弃上次未完成的训练？")) {
    clear();
    front();
  }
});
click("resume", () => {
  s = saved;
  mode = s.mode;
  mount();
});
function start() {
  if (s || running) return;
  s = {
    id: Date.now() + "-" + Math.random().toString(36).slice(2),
    ts: Date.now(),
    name: sets[choice][0],
    home,
    goal: window.appliedMoveGoal || (home ? 20 : 50),
    mode,
    plan: [{ k: "ready", t: 5 }, ...plan.map((x) => ({ ...x }))],
    i: 0,
    elapsed: 0,
    active: 0,
    card: 0,
    skips: 0,
  };
  mount();
  play();
}
click("start", start);
function release() {
  if (lock) {
    lock.release().catch(() => {});
    lock = null;
  }
}
async function wake() {
  try {
    let a = await navigator.wakeLock.request("screen");
    if (!running || lock) a.release();
    else lock = a;
  } catch {}
}
const current = () => s.plan[s.i],
  name = (k) => M[k]?.name || (k === "rest" ? "休息" : "准备开始");
function mount() {
  page("run");
  running = false;
  if (typeof s.home === "boolean") setMoveGoal(s.home, s.goal);
  $("run").innerHTML = `<div id="live" class="live">
  <div class="studio">
    <div class="runBar">
      <button id="exit" aria-label="结束训练"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>结束</button>
      <span id="status"></span>
      <button id="audio"></button>
    </div>
    <div id="progress" aria-hidden="true"><div id="fill"></div><div id="timeline"></div></div>
    <div id="coach"></div>
    <div class="lens">
      <div id="views" role="group" aria-label="示范角度"><button data-deg="0">正面</button><button data-deg="40">斜侧</button><button data-deg="88">侧面</button></div>
      <button id="wide" aria-label="切换全屏" title="切换全屏"><svg viewBox="0 0 24 24"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg></button>
    </div>
  </div>
  <div class="runDesk">
    <div class="readout">
      <h2 id="exercise" aria-live="polite"></h2>
      <div id="clock"></div>
    </div>
    <div class="cues">
      <div class="runRhythm"><strong id="prompt"></strong><div id="beats" aria-hidden="true"></div><b>112 BPM</b></div>
      <p id="tip"></p>
      <p id="care"></p>
    </div>
    <div class="runTransport">
      <div id="next"></div>
      <div class="playRow">
        <button id="prev" aria-label="上一段" title="上一段"><svg viewBox="0 0 24 24"><path d="M5 5v14"/><path fill="currentColor" d="M19 5 9 12l10 7z"/></svg></button>
        <button id="pause">继续</button>
        <button id="skip" aria-label="跳过，下一段" title="跳过，下一段"><svg viewBox="0 0 24 24"><path d="M19 5v14"/><path fill="currentColor" d="M5 5l10 7-10 7z"/></svg></button>
      </div>
      <div class="runTools">
        <button id="swap"><svg viewBox="0 0 24 24"><path d="M3 8h17l-4-4m5 12H4l4 4"/></svg>替换</button>
        <button id="explain"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.5"/></svg>动作讲解</button>
        <button id="restart"><svg viewBox="0 0 24 24"><path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/></svg>重新开始</button>
      </div>
    </div>
  </div>
</div>
`;
  $("run").scrollTop = 0;
  $("timeline").replaceChildren(
    ...s.plan.map(({ t }) => {
      const el = document.createElement("i");
      el.style.flex = String(t);
      return el;
    }),
  );
  click("prev", () => {
    if (!s || s.i <= 0) return;
    const old = s.i;
    if (running) tick();
    if (!s || s.i !== old) return;
    // Replay the previous segment without extending or duplicating the plan.
    // Actual effort already expended remains in the activity log.
    s.i--;
    s.elapsed = 0;
    if (s.plan[s.i].skipped === true) {
      s.skips = Math.max(0, s.skips - 1);
      delete s.plan[s.i].skipped;
    }
    last = performance.now();
    coach();
    save();
  });
  click("explain", () => {
    pause();
    if (!s) return;
    const example = s.plan.slice(s.i).find((x) => M[x.k]);
    if (example) preview(example.k);
  });
  $("audio").textContent = labels[modes.indexOf(mode)] + " ▾";
  click("pause", () => (running ? pause() : play()));
  click("skip", () => {
    let i = s.i;
    if (running) tick();
    if (!s || i !== s.i) return;
    if (M[current().k]) {
      current().skipped = true;
      s.skips++;
    }
    advance();
  });
  click("swap", () => {
    pause();
    if (s && library.includes(current().k)) replace(s.i, true);
  });
  click("audio", () => {
    pause();
    if (s) audioMenu();
  });
  click("exit", () => {
    pause();
    if (!s) return;
    popup(
      '<h2>提前结束？</h2><p>只记录已经完成的运动时间。</p><button class="primary" id="finish">保存并结束</button>',
    );
    click("finish", () => {
      closePanel();
      finish(false);
    });
  });
  click("restart", () => {
    pause();
    if (s && confirm("放弃本次进度，从头开始？")) {
      s.i = s.active = s.card = s.elapsed = s.skips = 0;
      s.plan.forEach((x) => delete x.skipped);
      coach();
      play();
    }
  });
  $("wide").hidden = !document.documentElement.requestFullscreen;
  click("wide", () => {
    (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    ).catch(() => {});
  });
  coach();
  save();
}
function setViews(scope = $("panel"), key = "march") {
  const has = !!window.pose.view && !!scope.querySelector("canvas");
  const buttons = [...scope.querySelectorAll("[data-deg]")];
  function select(selected) {
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b === selected)),
    );
    if (has && selected) pose.view(+selected.dataset.deg);
  }
  buttons.forEach((b) => {
    b.hidden = !has;
    b.onclick = () => select(b);
  });
  select(strength.includes(key) ? buttons[buttons.length - 1] : buttons[0]);
}
let lastCue = 0,
  beatIndex = -1;
window.moveBeat = () =>
  ((running && mode !== "off" && pulseClock() != null
    ? pulseClock()
    : s
      ? s.elapsed +
        (running ? Math.min(0.3, (performance.now() - last) / 1000) : 0)
      : 0) *
    112) /
  60;
const guidance = {
  step: ["迈开", "并步", "换边", "并步"],
  knee: ["提膝", "落脚", "换腿", "落脚"],
  jack: ["打开", "收回", "换边", "收回"],
  heel: ["点地", "收脚", "换脚", "收脚"],
  punch: ["出拳", "换手"],
  march: ["踏步", "换脚"],
  jog: ["轻落地", "换脚"],
  warm: ["轻踏", "摆臂"],
  cool: ["慢走", "呼吸"],
  wall: ["屈肘靠近", "推开墙面"],
  calf: ["踮起脚跟", "缓慢落下"],
  squat: ["向后坐", "站起来"],
};
function pulse() {
  if (!s || tab !== "run") return;
  let k = current().k,
    words = guidance[k],
    n = strength.includes(k) ? 8 : 4,
    b = Math.floor(moveBeat()) % n;
  if (!words || b === beatIndex) return;
  beatIndex = b;
  $("prompt").textContent =
    words[strength.includes(k) ? Math.floor(b / 4) : b % words.length];
  Array.from($("beats").children).forEach(
    (x, i) => (x.className = i === b ? "hit" : ""),
  );
}
setInterval(pulse, 40);
function coach() {
  let { k } = current(),
    a = M[k],
    next = s.plan[s.i + 1];
  previousTick = null;
  lastCue = 0;
  beatIndex = -1;
  $("beats").innerHTML = a
    ? Array.from(
        { length: strength.includes(k) ? 8 : 4 },
        (_, i) => "<i>" + (i + 1) + "</i>",
      ).join("")
    : "";
  $("prompt").textContent = a ? "跟着节奏" : "下一动作预览";
  $("live").className = "live" + (!a ? " rest" : "");
  $("exercise").textContent = name(k);
  if (!$("countIn"))
    $("coach").insertAdjacentHTML(
      "afterend",
      '<div id="countIn" aria-hidden="true"></div>',
    );
  $("countIn").hidden = k !== "ready";
  $("tip").textContent = a?.tip || "调整呼吸，留出活动空间";
  $("care").textContent = a?.caution || "准备好再继续";
  $("swap").disabled = !library.includes(k);
  $("prev").disabled = s.i === 0;
  $("explain").disabled = !s.plan.slice(s.i).some((x) => M[x.k]);
  $("next").textContent = next
    ? "接下来　" + name(next.k) + "  ·  " + clock(next.t)
    : "最后一段，慢慢放松";
  pose($("coach"), a ? k : next?.k === "rest" ? "warm" : next?.k || "warm");
  pose.pause(!running);
  setViews($("run"), a ? k : next?.k);
  $("views").hidden = !$("coach").querySelector("canvas");
  if (running) sound(mode, k === "rest" ? "rest" : "step", k);
  pulse();
  paint();
}
function paint() {
  let left = Math.ceil(current().t - s.elapsed),
    remaining = left + s.plan.slice(s.i + 1).reduce((v, x) => v + x.t, 0);
  $("status").textContent =
    (running ? "剩余 " : "已暂停 ") +
    clock(remaining) +
    " · " +
    (s.i + 1) +
    "/" +
    s.plan.length;
  $("clock").textContent = clock(left);
  if (current().k === "ready" && $("countIn").textContent !== String(left))
    $("countIn").innerHTML = "<b>" + left + "</b>";
  $("fill").style.width =
    100 * (1 - remaining / s.plan.reduce((v, x) => v + x.t, 0)) + "%";
  let label = running ? "Ⅱ　暂停" : "▶　继续";
  if ($("pause").textContent !== label) $("pause").textContent = label;
  if (running && left <= 3 && left > 0 && previousTick !== left)
    sound(mode, "tick", String(left));
  if (running && left > 4 && library.includes(current().k)) {
    const t = current().t,
      elapsed = Math.floor(s.elapsed);
    if (elapsed !== lastCue) {
      lastCue = elapsed;
      let cue =
        left === 7 && s.i < s.plan.length - 1
          ? "next"
          : elapsed === t / 2 && t >= 30
            ? "half"
            : elapsed > 0 && elapsed % 20 === 0
              ? ["go", "easy", "breathe"][Math.floor(elapsed / 20) % 3]
              : null;
      if (cue) sound(mode, "cue", cue);
    }
  }
  previousTick = left;
}
function play() {
  if (!s || running) return;
  sound(mode, "unlock", s.elapsed > 0 ? "resume" : current().k, s.elapsed);
  running = true;
  last = performance.now();
  wake();
  pose.pause(false);
  paint();
  save();
}
function pause() {
  if (!running) return;
  tick();
  if (!s) return;
  running = false;
  release();
  pose.pause(true);
  sound(mode, "stop");
  paint();
  save();
}
function advance() {
  if (++s.i >= s.plan.length) {
    finish(!s.skips);
    return;
  }
  s.elapsed = 0;
  last = performance.now();
  coach();
  save();
}
function tick() {
  if (!running) return;
  let now = performance.now(),
    raw = (now - last) / 1000,
    delta = Math.min(raw, current().t - s.elapsed);
  last = now;
  let k = current().k;
  s.elapsed += delta;
  if (M[k]) s.active += delta;
  if (cardio(k)) s.card += delta;
  if (s.elapsed >= current().t - 1e-8) {
    advance();
    if (s) last = now - Math.min(999, Math.max(0, (raw - delta) * 1000));
    return;
  }
  if (now - anchor >= 1000) {
    save();
    anchor = now;
  }
  paint();
}
function finish(done) {
  running = false;
  release();
  sound(mode, "finish");
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  const seconds = Math.floor(s.active + 1e-7),
    cardio = Math.floor(s.card + 1e-7);
  const ok =
    seconds &&
    logMove({ id: s.id, ts: s.ts, name: s.name, seconds, cardio, done });
  const reportName = s.name,
    reportTs = s.ts;
  clear();
  s = null;
  page("end");
  showReport($("end"), {
    done,
    seconds,
    cardio,
    ok,
    name: reportName,
    ts: reportTs,
  });
  click("back", front);
  click("see", () => {
    page("history");
    showLog($("history"));
  });
}
document.addEventListener("keydown", (e) => {
  if (tab === "run" && !$("modal").open && e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) $("pause").click();
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", pause);
setInterval(tick, 100);
build();
front();
