'use strict';
// المضيف: يملك الكاميرا والصوت والحلقة والحارس والرسم. كود اللعبة يعمل في Web Worker قابل للإنهاء (terminate) ولا يعمل أي سطر منه في هذا الخيط. لا ثقة بشيء قادم منه.
(() => {
  const VERSION = '0.7.1', MAJOR = 0, BUDGET_MS = 8, HB_TIMEOUT = 2000, BOOT_TIMEOUT = 4000, ALIVE_TIMEOUT = 2500, MAX_GAME_BYTES = 200000;
  const KNOWN = ['camera.view', 'camera.color', 'camera.motion', 'camera.lanes', 'audio', 'haptic', 'hud', 'players.local'];
  const FILES = new Set(["games/balloon-bop.js", "games/bubble-mirror.js", "games/mole-air.js", "games/goalie.js", "games/hopscotch.js", "games/freeze.js", "games/color-hunt.js"]);
  const PLANNED = ['qr', 'players.network', 'hand', 'pose'];
  const MAX_MSG_PER_S = 400, MAX_BYTES = 2048, MAX_TRACKS = 4, MEM_LIMIT = 192e6;
  const memDetail = v => 'طلبت نحو ' + Math.round(n(v, 0, 1e12, 0) / 1e6) + ' ميغابايت.';
  const RATE = { 'mic.start': 5, 'audio.tone': 30, 'audio.melody': 10, haptic: 10, hud: 30, 'pads.say': 20, 'pads.vib': 20, 'pads.ctl': 10, 'pads.choices': 30, 'pads.touch': 30 };
  const $ = id => document.getElementById(id);
  // بريد التواصل (0.7.0): المكان الوحيد له. فارغ ⇒ لا يظهر سطر البريد في «تواصل معنا» (الإعدادات ← حول)، ويبقى رابط GitHub Issues وحده.
  
  const vq = u => u + (u.includes('?') ? '&' : '?') + 'v=' + VERSION.replace(/\./g, ''); // ملفات يجلبها المحرك بنفسه تحمل رقم نسخته (كما في index.html) فلا يخدمها مخزن HTTP من نسخة أخرى؛ عامل الخدمة يتجاهل الاستعلام
  const qs = new URLSearchParams(), DEBUG = false, ENDMAX = 300; // نص نهاية اللعبة: 300 حرفًا (4000 في ?debug=1 كي تحمل الاختبارات نتائجها)
  
  const stage = $('stage'), menu = $('menu'), cam = $('cam'), cvs = $('cv'), MODE = 'auto'; // auto | iframe | host
  let fellBack = false; // تعذّر الإطلاق عبر iframe على هذا المتصفح: بقية الجلسة بالمضيف مباشرةً
  let S = null, seq = 0, facing = 'user', stream = null, actx = null, synth = null, runtimeSrc = null, calibDone = null;
  const E = window.__engine = { version: VERSION, events: [], debug: DEBUG };
  Draw.attach(cvs);
  const PERF = false, diag = () => {};
  const ev = (n, d) => { if (n !== 'hb') diag('ev:' + n, typeof d === 'object' ? JSON.stringify(d) : d); if (DEBUG) { E.events.push({ n, d, at: performance.now() | 0 }); if (E.on) E.on(n, d); } };

  const msgs = {
    'no-heartbeat': '游戏暂时卡住。已安全结束，可重试。',
    boot: '游戏启动超时，请重试。',
    launch: '此浏览器未能启动游戏。',
    budget: '设备性能暂时不足，游戏已安全退出。',
    'long-frame': '游戏画面暂时超时。',
    memory: 'اللعبة طلبت ذاكرة أكثر من الحد (192 ميغابايت) فأُغلقت قبل أن تُسقط الصفحة.',
    flood: 'اللعبة أغرقت المحرك برسائل كثيرة.',
    violations: 'اللعبة أرسلت رسائل غير صالحة أو تطلب قدرات لم تُعلنها.',
    navigated: 'اللعبة حاولت تغيير صفحتها.', stray: 'اللعبة حاولت مراسلة المضيف خارج القناة.', error: '游戏暂时遇到错误。'
  };

  function parseHeader(text) {
    const h = { title: '', desc: '', engine: '', caps: [], assets: '', series: '', accent: '', pads: '', howto: '', 'howto-act': '', players: '', minutes: '', age: '', play: '', style: '', pack: '' };
    for (const line of text.split('\n', 40)) {
      const m = /^\/\/\s*@([\w-]+)\s*(.*)$/.exec(line.trim()); if (!m) continue;
      if (m[1] === 'capabilities') h.caps = m[2].split(/\s+/).filter(Boolean); else if (m[1] in h) h[m[1]] = m[2].trim();
    }
    return h;
  }
  function checkHeader(h) {
    if (h.engine && +h.engine.split('.')[0] !== MAJOR) return 'اللعبة مكتوبة للمحرك ' + h.engine + ' والمحرك الحالي ' + VERSION;
    const pl = h.caps.filter(c => PLANNED.includes(c) || c.startsWith('qr') || c.startsWith('hand') || c.startsWith('pose'));
    if (pl.length) return 'القدرات التالية غير متاحة بعد: ' + pl.join(' ');
    const un = h.caps.filter(c => !KNOWN.includes(c)); if (un.length) return 'قدرات غير معروفة: ' + un.join(' ') + ' — المعروف: ' + KNOWN.join(' ');
    return '';
  }

  // بيانات الفلاتر (0.6، ENGINE.md §1.1): @players @minutes @age @play @style. الغائب أو غير الصالح ⇒ null (لا يُستبعد في الفلتر)، و@play يُشتقّ من القدرات
  const PLAYS = ['camera', 'pads', 'device'];
  const STYLES = ['coop', 'versus', 'teams', 'calm'];
  function meta(h) {
    const pm = /^(\d{1,2})(?:\s*-\s*(\d{1,2}))?$/.exec(h.players || ''), pd = /(\d)\s*-\s*(\d)/.exec(h.pads || ''), mn = +h.minutes, ag = +h.age;
    let players = pm ? [+pm[1], +(pm[2] || pm[1])] : null; if (players && !(players[0] >= 1 && players[1] >= players[0] && players[1] <= 16)) players = null;
    if (!players && h.caps.includes('players.pads')) players = pd ? [+pd[1], +pd[2]] : [1, 8];
    const play = PLAYS.includes(h.play) ? h.play : h.caps.includes('players.pads') ? 'pads' : h.caps.some(c => c.startsWith('camera.')) ? 'camera' : 'device';
    return { players, minutes: mn >= 1 && mn <= 60 ? Math.round(mn) : null, age: Number.isInteger(ag) && ag >= 3 && ag <= 18 ? ag : null, play, style: String(h.style || '').split(/[\s|,]+/).filter(x => STYLES.includes(x)) };
  }
  // بصمة اللعبة (// @accent #rrggbb): غير صالحة أو قليلة التباين مع الخلفية الداكنة ⇒ لون المحرك الافتراضي (DESIGN.md §2). تُحسب منها درجتان للغلاف.
  const BRAND = '#4da3ff', hex2 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (c, t, k) => '#' + hex2(c).map((v, i) => Math.round(v + (t[i] - v) * k).toString(16).padStart(2, '0')).join('');
  const arn = String; // أرقام 0-9 كبقية الواجهة
  function accentOf(h) {
    const a = h && /^#[0-9a-f]{6}$/i.test(h.accent || '') ? h.accent.toLowerCase() : BRAND, l = hex2(a).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }), L = 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
    const c = L < 0.12 ? BRAND : a; return { c, hi: mix(c, [255, 255, 255], 0.25), lo: mix(c, [0, 0, 0], 0.45) };
  }
  const CAPI = [['players.pads', '🎮', 'بالجوالات'], ['camera.', '📷', 'كاميرا'], ['audio.mic', '🎤', 'ميكروفون'], ['motion.device', '📱', 'حركة الجوال'], ['players.local', '👥', 'لاعبون'], ['camera.lanes', '👥', 'لاعبون']];
  // أيقونة الغلاف المولَّد (لعبة بلا غلاف): فعل اللعبة من @howto-act، لا وجوه ولا شخصيات
  const ACTICON = { wave: '👋', 'wave-lane': '🏁', freeze: '🧊', 'show-color': '🎨', tilt: '📲', 'hand-zone': '🎯', block: '🧤', dodge: '☄️', pop: '🫧', 'push-up': '🎈', simon: '👑', joystick: '🕹️', 'tap-beat': '🥁', react: '⚡', tap: '👆', voice: '🎤' };
  const capIcons = caps => { const out = []; for (const [k, i, n] of CAPI) if (caps.some(c => c.startsWith(k)) && !out.some(o => o[0] === i)) out.push([i, n]); return out; };

  // ---------- العرض ----------
  function show(which) { for (const v of ['menu', 'stage']) { const el = $(v); if (el) el.hidden = which !== v; } }
  const SER = () => false; // سلسلة ألعاب جارية؟ (المنطق كله في series.js)
  const PADS = () => false; // لعبة جوالات من ردهة التلفاز جارية؟ (tv.js)
  function overlay(text, opts = {}) {
    $('ovT').textContent = text; $('ov').className = opts.err ? 'err' : opts.end ? 'end' : ''; $('ov').hidden = false;
    $('ovI').textContent = opts.err ? '⚠️' : opts.end ? '🏁' : '⏳'; $('ovK').textContent = opts.title || (opts.err ? '暂时无法继续' : '');
    $('ovA').hidden = !opts.again; $('ovA').textContent = opts.action || '再玩一次'; $('ovA').onclick = opts.again || null; $('ovB').onclick = () => { stopGame('exit'); show('menu'); };
  }
  function hud(o) {
    for (const [k, id] of [['score', 'hScore'], ['title', 'hTitle'], ['time', 'hTime']]) {
      const el = $(id); if (!o) { el.hidden = true; el.textContent = ''; } else if (o[k] !== undefined) { el.textContent = o[k]; el.hidden = o[k] === ''; }
    }
  }

  // ---------- إعدادات الأسرة (0.5.2، ENGINE.md §3.5) ----------
  // يقرؤها المضيف وحده ويطبّقها بنفسه (الصوت، الاهتزاز، حساسية الكاميرا، الوميض، حجم النص). اللعبة لا تكسب قدرة: تصلها نسخة مجمّدة للقراءة فقط في api.prefs.
  const PREFS_KEY = 'fruit-motion:open-body:engine-prefs', RSCALE = [0.6, 1, 1.5], SENS = [1.5, 1, 0.65], TEXTK = 1.2; // SENS: مضاعف عتبة الحركة (منخفضة ⇒ عتبة أعلى)
  const sysCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  const pick3 = v => (v === 0 || v === 1 || v === 2) ? v : 1;
  function loadPrefs() {
    let o = null; try { o = JSON.parse(localStorage.getItem(PREFS_KEY) || 'null'); } catch (e) { /* */ } if (!o || typeof o !== 'object') o = {};
    return { sound: o.sound !== false, vol: typeof o.vol === 'number' && isFinite(o.vol) ? Math.min(1, Math.max(0, o.vol)) : 0.45, haptic: false, round: 0, diff: 0, sens: pick3(o.sens), calm: true, big: false };
  }
  let PR = loadPrefs();
  const calmOn = () => PR.calm === null ? sysCalm() : PR.calm;
  const soundOn = () => PR.sound && PR.vol > 0;
  function applyPrefs() { const r = document.documentElement; r.classList.toggle('calm', calmOn()); r.classList.toggle('big', PR.big); if (typeof Analyzer !== 'undefined') Analyzer.setSensitivity(SENS[PR.sens]); }
  function setPref(k, v) { PR[k] = v; PR = Object.assign(loadPrefs(), PR); try { localStorage.setItem(PREFS_KEY, JSON.stringify(PR)); } catch (e) { /* */ } applyPrefs(); ev('prefs', JSON.stringify(PR)); }
  const gamePrefs = () => ({ roundScale: RSCALE[PR.round], difficulty: PR.diff, reducedMotion: calmOn(), textScale: PR.big ? TEXTK : 1 }); // ما يصل اللعبة (أرقام فقط)
  applyPrefs();

  // ---------- الصوت (WebAudio) ----------
  function audioCtx() { if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (C) actx = new C(); } if (actx && actx.state === 'suspended') actx.resume().catch(() => {}); return actx; }
  function tone(f, ms, vol, type, slide, at) {
    if (!soundOn() || !S) return; vol *= PR.vol; // الصوت مطفأ أو صفر ⇒ لا مذبذب ولا سياق صوت أصلًا
    const a = audioCtx(); if (!a) return; if (S.voices >= 8) return; S.voices++;
    const o = a.createOscillator(), g = a.createGain(), t = (at || a.currentTime), d = ms / 1000;
    o.type = ['sine', 'square', 'triangle', 'sawtooth'].includes(type) ? type : 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.linearRampToValueAtTime(Math.min(8000, Math.max(40, f + slide)), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
    const s = S; o.onended = () => { if (s) s.voices = Math.max(0, s.voices - 1); };
  }

  // ---------- الكاميرا ----------
  // المرآة للكاميرا الأمامية الحقيقية فقط؛ المصدر الاصطناعي في التجارب ليس كاميرا فلا يُعكس
  let synthOn = false; const mirrored = () => facing === 'user' && !synthOn;
  // عرض صورة الكاميرا: تفضيل عام للمستخدم (افتراضيه تشغيل)، وطلب اللعبة showCamera(true) يُتجاهل حين يُطفأ. الصورة مخفية دائمًا ما لم تُعرض بالفعل.
  const PREF_KEY = 'fruit-motion:open-body:engine-camview';
  const camPref = () => { try { return localStorage.getItem(PREF_KEY) !== '0'; } catch (e) { return true; } };
  const setCamPref = on => { try { localStorage.setItem(PREF_KEY, on ? '1' : '0'); } catch (e) { /* */ } };
  // «شرح قصير قبل كل لعبة» (0.5.1، ENGINE.md §3.3): تفضيل للمستخدم، افتراضيه تشغيل. اللعبة لا تراه؛ المحرك وحده يقرّر هل يمرّر @howto إلى الـWorker.
  const HOW_KEY = 'fruit-motion:open-body:engine-howto';
  const howPref = () => { try { return localStorage.getItem(HOW_KEY) !== '0'; } catch (e) { return true; } };
  const setHowPref = on => { try { localStorage.setItem(HOW_KEY, on ? '1' : '0'); } catch (e) { /* */ } };
  let camShown = false;
  function showCam(on) { camShown = !!on && camPref(); cam.classList.toggle('off', !camShown); indicator(); }
  function indicator() {
    const i = $('camind'); if (!i) return;
    i.hidden = !stream; i.textContent = stream ? (camShown ? '相机开启 · 画面仅在本机显示' : '相机开启 · 画面不上传') : '';
  }
  async function openCamera(id) {
    if (stream) return;
    synthOn = false;
    {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error(window.isSecureContext ? '浏览器不支持相机' : '相机需要 HTTPS 或 localhost');
      diag('gum-request', facing);
      const acquired = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
      if (seq !== id || !S || S.id !== id || document.hidden) { acquired.getTracks().forEach(t => t.stop()); throw new Error('相机请求已取消'); }
      stream = acquired;
      diag('gum-ok', stream.getVideoTracks().map(t => t.label + ' ' + JSON.stringify(t.getSettings())).join('|'));
    }
    cam.srcObject = stream; cam.style.transform = mirrored() ? 'scaleX(-1)' : '';
    indicator(); // الصورة تبقى مخفية (off) أثناء الفتح؛ لا تُعرض إلا بطلب اللعبة بعد الإقلاع
    // لا ننتظر play() وحدها: سفاري قد يعلّقها؛ يكفي أن تصل أول صورة
    const ready = new Promise((res, rej) => {
      let t = 0; const ok = () => { clearInterval(t); res(); };
      t = setInterval(() => { if (cam.readyState >= 2 && cam.videoWidth > 0) ok(); }, 100);
      cam.addEventListener('playing', ok, { once: true });
      setTimeout(() => { clearInterval(t); cam.videoWidth > 0 ? res() : rej(new Error('相机暂未返回画面，请关闭占用相机的应用后重试')); }, 6000);
    });
    cam.play().catch(e => diag('cam-play-warn', e.name + ': ' + e.message));
    try { await ready; diag('cam-play-ok', cam.videoWidth + 'x' + cam.videoHeight); } catch (e) { diag('cam-play-fail', e.message); throw e; }
  }
  function closeCamera() {
    if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; cam.srcObject = null; camShown = false; cam.classList.add('off'); cam.style.transform = ''; indicator();
    Analyzer.reset();
  }

  // ---------- حلقة المضيف: تحليل الكاميرا (30Hz) + نبضة الإطار إلى Worker ----------
  const wantAnalysis = () => S && !S.paused && (S.tracks.size || S.low || S.calib);
  const analyze = ts => {
    if (!wantAnalysis() || ts - S.lastA < 1000 / S.hz - 3) return; S.lastA = ts;
    const t0 = performance.now(), mirror = mirrored();
    if (!Analyzer.capture(cam, stage.clientWidth, stage.clientHeight, mirror)) return;
    const hold = S.inflight && t0 - S.tickAt > 500; // العامل مشغول: لا نكدّس رسائل (الطابور يبقى محدودًا)
    for (const [id, tr] of S.tracks) { const d = ANALYZE[tr.kind](tr.spec); tr.last = d; if (!hold) S.port.postMessage({ t: 'track', id, d }); }
    if (S.low && ts - S.lowAt >= 1000 / S.low) { S.lowAt = ts; if (!hold) S.port.postMessage({ t: 'lowres', d: Analyzer.lowres(cam, stage.clientWidth, stage.clientHeight, mirror) }); }
    S.analysisMs = performance.now() - t0; S.pm.an += S.analysisMs; S.pm.ac++;
  };
  // ---------- عدّاد الحِمل + خفض التحليل تلقائيًا ----------
  // المعالج على الخيط الرئيسي = تحليل الكاميرا + تنفيذ الرسم، ونسبته من الزمن هي «المشغول». السخونة لا تُقرأ في المتصفح،
  // لكن الجهاز الساخن يُبطئ المعالج فيصير التحليل نفسه أبطأ: إن تجاوز زمن التحليل الواحد ضعفَي أفضل زمن رأيناه، أو تجاوز المشغول 30%، نخفض المعدّل درجة.
  const HZ = [10, 15, 20, 30], PM_WIN = 2000;
  const pmNew = t => ({ t, raf: 0, gap: 0, last: 0, an: 0, ac: 0, dr: 0, wk: 0, fr: 0 });
  function perfTick(ts) {
    const p = S.pm; if (p.last && ts - p.last > 50) p.gap++; p.last = ts; p.raf++;
    const el = ts - p.t; if (el < PM_WIN) return;
    const busy = (p.an + p.dr) / el, per = p.ac ? p.an / p.ac : 0, A = S.perf;
    if (per && (!A.best || per < A.best)) A.best = per;
    const hot = p.ac >= 5 && (busy > 0.30 || per > 2 * Math.max(A.best, 0.5)), i = HZ.indexOf(S.hz);
    if (hot && i > 0) { S.hz = HZ[i - 1]; A.calm = 0; A.downs++; ev('hz', S.hz); }
    else if (!hot && busy < 0.12 && ++A.calm >= 5 && i < HZ.length - 1) { S.hz = HZ[i + 1]; A.calm = 0; ev('hz', S.hz); }
    const r = { fps: +(p.raf * 1000 / el).toFixed(1), busy: +(busy * 100).toFixed(1), an: +per.toFixed(2), dr: p.fr ? +(p.dr / p.fr).toFixed(2) : 0, wk: +(p.wk * 100 / el).toFixed(1), gap: p.gap, hz: S.hz };
    A.n++; A.busy += r.busy; A.fps += r.fps; A.wk += r.wk; A.maxBusy = Math.max(A.maxBusy, r.busy); A.hzT[S.hz] = (A.hzT[S.hz] || 0) + el;
    S.pm = pmNew(ts); E.lastPerf = r; ev('perf', r);
    if (PERF) $('perf').textContent = 'تحليل ' + r.hz + 'Hz · مشغول ' + r.busy + '% · لعبة ' + r.wk + '% · ' + r.fps + ' إطار/ث';
  }
  function perfSummary(s) {
    const A = s.perf; if (!A || !A.n) return null;
    const hz = {}; for (const k in A.hzT) hz[k] = Math.round(A.hzT[k] / 1000);
    return { sec: Math.round((performance.now() - s.tStart) / 1000), busy: +(A.busy / A.n).toFixed(1), maxBusy: A.maxBusy, wk: +(A.wk / A.n).toFixed(1), fps: +(A.fps / A.n).toFixed(1), best: +A.best.toFixed(2), downs: A.downs, hzSec: hz };
  }
  const ANALYZE = { color: s => Analyzer.color(s), motion: s => Analyzer.motion(s), lanes: s => Analyzer.lanes(s), players: s => Analyzer.players(s) };
  function loop(ts) {
    if (!S) return; S.raf = requestAnimationFrame(loop); if (S.paused) return;
    perfTick(ts); analyze(ts);
    if (S.ready && !S.inflight) {
      const w = stage.clientWidth, h = stage.clientHeight, m = { t: 'tick', ts };
      if (w !== S.sw || h !== S.sh) { S.sw = w; S.sh = h; Draw.resize(w, h, window.devicePixelRatio); m.w = w; m.h = h; }
      if (S.pq.length) { m.p = S.pq; S.pq = []; }
 // مدخلات الأذرع والإصبع وأحداث الشاشات: أرقام فقط، مقطوعة الحدود في tv.js (ENGINE.md §3.4، §3.4.1)
      S.inflight = true; S.tickAt = performance.now(); S.port.postMessage(m);
    }
  }
  const ensureLoop = () => { if (S && !S.raf) S.raf = requestAnimationFrame(loop); };
  // إطار مرسوم من العامل: يتحقق منه المضيف كاملًا ثم ينفّذه على canvas
  function onFrame(m) {
    if (!S.inflight) return violate('frame-unsolicited');
    S.inflight = false; const now = performance.now(); S.lastHb = now;
    const d0 = performance.now(), r = Draw.run(m.b); S.pm.dr += performance.now() - d0; S.pm.fr++; if (!r.ok) violate('cmd'); S.frames++; S.cmdN = r.n; if (m.ov) ev('cmd-overflow');
    const ms = n(m.ms, 0, 1e7, 0), w = S.win; w.n++; w.sum += ms; if (ms > w.max) w.max = ms; if (ms > BUDGET_MS) w.over++; S.pm.wk += ms;
    if (now - w.t >= 500) {
      S.slow = w.n >= 10 && w.over / w.n > 0.5 ? S.slow + 1 : 0; ev('hb', { n: w.n, avg: w.sum / w.n, max: w.max, over: w.over, cmds: r.n }); S.win = { n: 0, sum: 0, max: 0, over: 0, t: now };
      if (S.slow >= 4) return stopGame('budget', true);
    }
    if (n(m.mem, 0, 1e12, 0) > MEM_LIMIT) return stopGame('memory', true, memDetail(m.mem));
  }

  // ---------- معايرة لون بنقرة ----------
  function pickColor() {
    return new Promise(res => {
      const c = $('calib'); c.hidden = false; S.calib = true; const was = camShown; cam.classList.remove('off'); // المعايرة تحتاج رؤية الصورة لحظة اللمس فقط
      const done = v => { cam.classList.toggle('off', !was); c.hidden = true; c.onpointerdown = null; calibDone = null; if (S) S.calib = false; res(v); };
      calibDone = () => done(null);
      c.onpointerdown = e => { const r = stage.getBoundingClientRect(); if (Analyzer.capture(cam, stage.clientWidth, stage.clientHeight, mirrored())) done(Analyzer.sample((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height)); else done(null); };
    });
  }

  // ---------- استقبال رسائل اللعبة (لا ثقة بشيء) ----------
  const n = (v, a, b, d) => (typeof v === 'number' && isFinite(v)) ? Math.min(b, Math.max(a, v)) : d;
  const hasCap = c => S.caps.has(c);
  // نتيجة الفريقين (اختيارية): teamScores = [أ، ب] أرقام منتهية فقط
  const TEAMN = ['الفريق أ', 'الفريق ب'];
  function teamLine(t) { if (!Array.isArray(t) || t.length !== 2) return ''; const a = n(t[0], -1e9, 1e9, NaN), b = n(t[1], -1e9, 1e9, NaN); if (a !== a || b !== b) return ''; return TEAMN[0] + ' ' + arn(a) + ' — ' + TEAMN[1] + ' ' + arn(b) + '\n' + (a === b ? 'تعادل الفريقان' : 'فاز ' + TEAMN[a > b ? 0 : 1]); }
  function violate(why) { ev('violation', why); S.viol++; if (S.viol >= 10) return stopGame('violations', true); }
  function handle(m) {
    if (!S) return;
    const t0 = performance.now(); if (t0 - S.w0 >= 1000) { S.w0 = t0; S.cnt = 0; S.typeCnt = {}; }
    if (++S.cnt > MAX_MSG_PER_S) return stopGame('flood', true);
    if (!m || typeof m !== 'object' || typeof m.t !== 'string') return violate('shape');
    if (m.t === 'frame') { if (!S.ready || !Array.isArray(m.b)) return violate('frame-shape'); return onFrame(m); } // الإطار يُتحقق منه بنيويًا في Draw.run لا بـJSON
    let s; try { s = JSON.stringify(m); } catch (e) { return violate('json'); }
    if (s.length > MAX_BYTES) return violate('size');
    const lim = RATE[m.t]; if (lim) { S.typeCnt[m.t] = (S.typeCnt[m.t] || 0) + 1; if (S.typeCnt[m.t] > lim) return; }
    const cap = c => { if (!hasCap(c)) { violate('cap:' + c); return false; } return true; };
    switch (m.t) {
      case 'ready': S.ready = true; $('pause').disabled = false; S.lastHb = performance.now(); ev('ready'); ensureLoop(); break;
      case 'track.start': {
        const CAPK = { color: 'camera.color', motion: 'camera.motion', lanes: 'camera.lanes', players: 'camera.playercolors' }, NORM = { color: 'normColor', motion: 'normMotion', lanes: 'normLanes', players: 'normPlayers' };
        if (!/^k\d{1,6}$/.test(m.id || '') || !Object.prototype.hasOwnProperty.call(CAPK, m.kind)) return violate('track');
        if (!cap(CAPK[m.kind])) return;
        if (!S.tracks.has(m.id) && S.tracks.size >= MAX_TRACKS) return violate('too-many-tracks');
        const r = Analyzer[NORM[m.kind]](m.opts);
        if (r.error) { S.port.postMessage({ t: 'err2', msg: r.error }); return; }
        S.tracks.set(m.id, { kind: m.kind, spec: r.spec, last: null }); ensureLoop(); break;
      }
      case 'track.stop': S.tracks.delete(String(m.id)); break;
      case 'lowres.start': if (!cap('camera.lowres')) return; S.low = n(m.hz, 1, 10, 5); S.lowAt = 0; ensureLoop(); break;
      case 'lowres.stop': S.low = 0; break;
      case 'calib': if (!cap('camera.calibrate')) return; if (S.calib || typeof m.id !== 'string') return violate('calib');
        { const s0 = S, id = m.id; pickColor().then(v => { if (S === s0) s0.port.postMessage({ t: 'ans', id, v }); }); } break;
      case 'view.camera': if (!cap('camera.view')) return; showCam(!!m.on); break;
      case 'audio.tone': if (!cap('audio')) return; tone(n(m.f, 40, 8000, 440), n(m.ms, 10, 2000, 150), n(m.vol, 0, 0.5, 0.3), m.type, n(m.slide, -4000, 4000, 0)); break;
      case 'audio.melody': { if (!cap('audio')) return; if (!Array.isArray(m.notes)) return violate('melody'); if (!soundOn()) break; const a = audioCtx(); let at = a ? a.currentTime : 0;
        for (const x of m.notes.slice(0, 16)) { const ms = n(x && x.ms, 10, 1000, 150); tone(n(x && x.f, 40, 8000, 440), ms, 0.25, 'triangle', 0, at); at += ms / 1000; } break; }
      case 'hud': if (!cap('hud')) return; hud({ score: m.score == null ? undefined : String(m.score).slice(0, 24), time: m.time == null ? undefined : String(m.time).slice(0, 12), title: m.title == null ? undefined : String(m.title).slice(0, 40) }); break;
      case 'haptic': if (!cap('haptic')) return; if (PR.haptic && navigator.vibrate) navigator.vibrate(n(m.ms, 1, 200, 30)); break;
      case 'end': ev('end', { score: n(m.score, -1e9, 1e9, 0), text: String(m.text || '').slice(0, ENDMAX), scores: m.scores, ranks: m.ranks, teamScores: m.teamScores });
        { const sc = n(m.score, -1e9, 1e9, 0), tx = String(m.text || '').slice(0, 300), src = S.src, ttl = S.head && S.head.title || '', pads = S.pads && PADS(); stopGame('end', false);
          
           // ردهة التلفاز تعرض النتيجة بألوان اللاعبين وأشكالهم وتبلغ كل جوال
          const ts = teamLine(m.teamScores); overlay((tx ? tx + '\n' : '') + (ts || '得分：' + arn(sc)), { again: () => startGame(src), end: true, title: ttl }); } break;
      case 'err':
        // فشل تحميل كود اللعبة نفسه بسبب الشبكة/الأمان (لا خطأ في كود اللعبة) داخل iframe ⇒ جرّب Worker مباشرًا من المضيف مرة واحدة
        if (m.load && !S.ready && S.mode === 'iframe' && MODE === 'auto' && (m.name === 'NetworkError' || m.name === 'SecurityError')) return fallback('load:' + m.name);
        if (n(m.mem, 0, 1e12, 0) > MEM_LIMIT) return stopGame('memory', true, memDetail(m.mem));
        ev('game-error', String(m.msg).slice(0, 300)); stopGame('error', true, String(m.msg).slice(0, 300)); break;
      default: violate('unknown:' + m.t.slice(0, 20));
    }
  }

  // ---------- دورة الحياة ----------
  async function loadRuntime() { if (!runtimeSrc) { const r = await fetch(vq('runtime.js')); if (!r.ok) throw new Error('تعذّر تحميل runtime.js'); runtimeSrc = await r.text(); } return runtimeSrc; }
  async function getText(src) {
    if (!FILES.has(src)) throw new Error('仅允许本游戏包中的已安装游戏');
    const r = await fetch(vq(src)); if (!r.ok) throw new Error('تعذّر تحميل ' + src); const t = await r.text(); return t;
  }
  // أصول الصور (// @assets اسم=مسار.png): من مجلدات اللعبة نفسها فقط، ≤8 ملفات و≤512KB لكل منها، تُفكّ في المضيف وتصل اللعبة مقبضًا {id,w,h}
  async function loadAssets(head, src) {
    Draw.setImages([]); return {};
  }
  // الحاضن (launcher.js) مثبَّت بالتجزئة: نفس القيمة في CSP المضيف (index.html). tools/launcher-hash.mjs --write يحدّثها.
  const LAUNCHER_HASH = 'sha256-kWk1SupbNVOkZQkpxg0qyy1daQSU6A19cie5HQ2d1zY=';
  const launcherDoc = js => '<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'' + LAUNCHER_HASH + '\' blob:; worker-src blob:; connect-src \'none\'; form-action \'none\'; base-uri \'none\'"><script>' + js + '<\/script>';
  let launcherSrc = null;
  async function loadLauncher() { if (launcherSrc === null) launcherSrc = await (await fetch(vq('launcher.js'))).text(); return launcherSrc; }
  function launch(s, mode) {
    const ch = new MessageChannel(); if (s.port) try { s.port.onmessage = null; s.port.close(); } catch (e) { /* */ }
    s.port = ch.port1; s.mode = mode; s.alive = false; s.t0 = s.tLaunch = performance.now(); s.ready = false; s.inflight = false; s.loads = 0;
    s.port.onmessage = e => { if (S === s) handle(e.data); };
    const hello = { hello: 1, caps: Array.from(s.caps), budget: BUDGET_MS, w: s.sw, h: s.sh, assets: s.assetInfo };
    const wsrc = s.wsrc, gsrc = s.gsrc;
    if (s.onWin) window.removeEventListener('message', s.onWin);
    if (mode === 'iframe') {
      const f = document.createElement('iframe'); f.id = 'launcher'; f.setAttribute('sandbox', 'allow-scripts'); f.setAttribute('title', 'launcher'); f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
      f.srcdoc = DEBUG && qs.get('breaklauncher') === '1' ? '<!doctype html><p>launcher disabled for fallback test' : launcherDoc(launcherSrc); s.iframe = f; // breaklauncher: اختبار التراجع فقط
      f.addEventListener('load', () => {
        if (!S || S.iframe !== f) return; if (++S.loads > 1) return stopGame('navigated', true);
        f.contentWindow.postMessage({ hello, wsrc, gsrc }, '*', [ch.port2]);
      });
      s.onWin = e => { if (!S || !S.iframe || e.source !== S.iframe.contentWindow || !e.data || typeof e.data.launch !== 'string') return; onLaunch(e.data); };
      window.addEventListener('message', s.onWin); stage.insertBefore(f, $('hud'));
      s.kill = () => { try { f.contentWindow.postMessage({ kill: 1 }, '*'); } catch (e) { /* */ } f.srcdoc = ''; f.remove(); };
    } else {
      let wu, gu, w;
      try { wu = URL.createObjectURL(new Blob([wsrc], { type: 'text/javascript' })); gu = URL.createObjectURL(new Blob([gsrc], { type: 'text/javascript' })); w = new Worker(wu); } catch (e) { return stopGame('launch', true, String(e && e.message)); }
      s.worker = w; hello.game = gu;
      w.onmessage = e => { if (S !== s) return; if (e.data && e.data.alive) { s.alive = true; ev('alive', 'host'); } else if (++s.strays > 20) stopGame('stray', true); };
      w.onerror = e => { if (e.preventDefault) e.preventDefault(); if (S === s) onLaunch({ launch: 'error', msg: String(e.message || '').slice(0, 200) }); };
      w.postMessage(hello, [ch.port2]);
      s.kill = () => { try { w.terminate(); } catch (e) { /* */ } URL.revokeObjectURL(wu); URL.revokeObjectURL(gu); s.worker = null; };
    }
    ev('launch', mode);
  }
  // حالة الحاضن: alive = بدأ الـWorker فعلًا. فشل قبل alive في وضع iframe ⇒ التراجع إلى Worker مباشر من المضيف.
  function onLaunch(d) {
    if (!S) return;
    if (d.launch === 'alive') { S.alive = true; ev('alive', S.mode); return; }
    if (!S.alive && S.mode === 'iframe' && MODE === 'auto') return fallback(d.msg || d.launch);
    stopGame(S.alive ? 'error' : 'launch', true, d.msg);
  }
  function fallback(why) {
    ev('fallback', String(why).slice(0, 100)); fellBack = true; const s = S; s.kill(); if (s.iframe) { s.iframe = null; }
    launch(s, 'host');
  }
  // الفرق كما تراها اللعبة (api.teams): من ردهة التلفاز للجوالات، أو من الدوري للاعبين المحليين؛ وإلا لا فرق
  function teamSpec(head) { return { mode: 'free', of: null }; }
  async function startGame(src) {
    if (!FILES.has(src) || document.hidden) return;
    stopGame('replace'); hud(null); $('ov').hidden = true; show('stage'); $('pause').disabled = true;
    try { audioCtx(); } catch (_) {}
    const id = ++seq; overlay('加载中…', {}); $('ovA').hidden = true;
    let text;
    try {
      text = await getText(src); if (seq !== id || document.hidden) return; if (text.length > MAX_GAME_BYTES) throw new Error('ملف اللعبة أكبر من ' + MAX_GAME_BYTES + ' بايت');
      // import() هو الطريق الوحيد الباقي لطلب شبكة (وضع host) أو لتنفيذ كود من نص (import(blob:)) ولا يمكن حذفه لأنه صيغة لغوية؛
      // والكلمة المحجوزة لا تُبنى من نص (eval ممنوع بـCSP)، فرفض الكلمة نفسها في الملف يغلق الطريقين في كل الأوضاع.
      if (/\bimport\b/.test(text)) throw new Error('ملف اللعبة يحتوي الكلمة import، وهي ممنوعة في الألعاب (لا استيراد ولا تحميل كود)');
      const head = parseHeader(text), bad = checkHeader(head); if (bad) throw new Error(bad);
      stage.style.setProperty('--ac', accentOf(head).c);
      S = { id, src, head, caps: new Set(head.caps), tracks: new Map(), voices: 0, w0: 0, cnt: 0, typeCnt: {}, viol: 0, slow: 0, ready: false, strays: 0, paused: false, lastA: 0, raf: 0, loads: 0, t0: performance.now(), lastHb: performance.now(),
        inflight: false, tickAt: 0, pq: [], sw: 0, sh: 0, frames: 0, cmdN: 0, win: { n: 0, sum: 0, max: 0, over: 0, t: performance.now() }, wdLast: performance.now(),
        hz: 30, pm: pmNew(performance.now()), tStart: performance.now(), perf: { n: 0, busy: 0, fps: 0, wk: 0, maxBusy: 0, best: 0, downs: 0, calm: 0, hzT: {} }, pads: false };
      if (head.caps.some(c => c.startsWith('camera.'))) { overlay('开启相机…', {}); $('ovA').hidden = true; await openCamera(id); if (!S || S.id !== id) return closeCameraIfIdle(); }
      if (S.caps.has('audio') && soundOn()) audioCtx();
      const rt = await loadRuntime(); await loadLauncher(); if (!S || S.id !== id) return;
      S.assetInfo = await loadAssets(head, src); if (!S || S.id !== id) return;
      const pk = null; if (!S || S.id !== id) return;
      applyPrefs(); const spec = { pack: pk, prefs: gamePrefs(), accent: head.accent ? accentOf(head).c : '', howto: howPref() && head.howto ? { text: head.howto.slice(0, 60), act: String(head['howto-act'] || '').slice(0, 20) } : null, memmax: MEM_LIMIT, players: null, teams: teamSpec(head), pads: null, endmax: ENDMAX, nogate: DEBUG && qs.get('nogate') === '1', version: VERSION, maxe: Draw.MAXE, cmds: Draw.spec(), defaults: Draw.DEFAULTS, mt: Draw.measureTables() };
      S.wsrc = 'self.__SPEC=' + JSON.stringify(spec) + ';\n' + rt; S.gsrc = ';(function(){\n' + text + '\n})();';
      showCam(false); $('ov').hidden = true;
      S.sw = stage.clientWidth; S.sh = stage.clientHeight; Draw.resize(S.sw, S.sh, window.devicePixelRatio);
      S.wd = setInterval(() => {
        if (!S) return; const t = performance.now(), late = t - S.wdLast - 250; S.wdLast = t;
        if (S.paused) { S.tickAt = t; return; }
        if (late > 400) { S.t0 += late; S.tickAt += late; S.tLaunch += late; } // المضيف نفسه تأخر (لا اللعبة): لا نحاسبها على ذلك
        if (!S.ready) {
          if (S.mode === 'iframe' && !S.alive && MODE === 'auto' && t - S.tLaunch > ALIVE_TIMEOUT) fallback('alive-timeout');
          else if (t - S.t0 > BOOT_TIMEOUT) stopGame('boot', true);
        } else if (S.inflight && t - S.tickAt > HB_TIMEOUT) stopGame('no-heartbeat', true);
      }, 250);
      runMark(head.title || (typeof src === 'string' ? src : 'ملف من الجهاز'));
      launch(S, MODE === 'host' || (MODE === 'auto' && fellBack) ? 'host' : 'iframe'); ev('start', head.title);
    } catch (e) { if (!S || S.id !== id) { if (seq === id) { stopGame('load'); overlay('加载失败，请重试。', {err: true, again: () => startGame(src), action:'重新进入'}); } return; } stopGame('load'); overlay('无法开启相机或加载游戏。请检查 Safari 的相机权限后重试。', {err:true, again:() => startGame(src), action:'重新进入'}); }
  }
  const closeCameraIfIdle = () => { if (!S) closeCamera(); };
  function stopGame(reason, showErr, detail) {
    ev('stop', reason);
    seq++; $('pause').disabled = true;
    if (!S) { closeCamera(); if (actx) { actx.close().catch(() => {}); actx = null; } return; }
    const s = S; S = null; runMark(null);
    const sum = perfSummary(s); if (sum) { E.lastSummary = sum; ev('perf-sum', sum); }
    if (PERF) $('perf').textContent = '';
    clearInterval(s.wd); if (s.raf) cancelAnimationFrame(s.raf); window.removeEventListener('message', s.onWin);
    if (s.kill) s.kill(); // terminate() فوري: يعمل حتى لو كان الـWorker في حلقة لا تنتهي
    try { s.port.onmessage = null; s.port.close(); } catch (e) { /* */ }
    if (calibDone) calibDone(); $('calib').hidden = true;
    closeCamera(); hud(null); Draw.setImages([]);
    if (actx) { actx.close().catch(() => {}); actx = null; }
    const why = (msgs[reason] || '游戏已结束') + (detail ? '\n' + detail : '');
    if (showErr) { overlay(why, { err: true, again: () => startGame(s.src) }); }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !stage.hidden) { stopGame('exit'); show('menu'); }
  });
  async function resumeGame(s) {
    if (S !== s || document.hidden || s.reopening) return;
    s.reopening = true;
    overlay('正在重新开启相机…', { title: '继续游戏' });
    try {
      await openCamera(s.id);
      if (S !== s || document.hidden) return;
      showCam(s.wasCam);
      s.paused = false;
      s.lastHb = s.tickAt = s.wdLast = performance.now();
      s.win.t = s.wdLast; s.pm = pmNew(s.wdLast);
      if (actx) actx.resume().catch(() => {});
      $('ov').hidden = true; $('pause').disabled = false;
    } catch(e) {
      if (S === s) overlay('相机未能开启。', {err:true, again:()=>resumeGame(s), action:'继续并重试'});
    } finally { s.reopening = false; }
  }
  $('pause').onclick = () => {
    if (!S || !S.ready || S.paused) return;
    const s = S; s.paused = true; s.wasCam = camShown;
    closeCamera(); if (actx) actx.suspend().catch(() => {});
    overlay('游戏暂停，相机已关闭。', {title:'休息一下', again:()=>resumeGame(s), action:'继续游戏'});
    $('pause').disabled = true;
  };
  // المؤشر: يُجمَّع في المضيف ويُرسل مع النبضة التالية (≤48 حدثًا). القيم 0..1 نسبة إلى المرئي.
  const ptr = (k, e) => { if (!S || !S.ready || S.pq.length >= 48) return; const r = cvs.getBoundingClientRect(); if (k !== 1 || e.buttons) S.pq.push(k, +((e.clientX - r.left) / r.width).toFixed(4), +((e.clientY - r.top) / r.height).toFixed(4)); };
  cvs.addEventListener('pointerdown', e => { e.preventDefault(); ptr(0, e); }); cvs.addEventListener('pointermove', e => ptr(1, e)); cvs.addEventListener('pointerup', e => ptr(2, e)); cvs.addEventListener('pointercancel', e => ptr(2, e));
  addEventListener('pagehide', () => stopGame('exit'));
  $('exit').onclick = () => { stopGame('exit'); show('menu'); };

  // ---------- شبكة أمان أخيرة: لعبة أسقطت الصفحة كلها (نفاد ذاكرة لم يلتقطه العدّاد) ----------
  // علامة في sessionStorage أثناء اللعب تُمسح عند كل إغلاق نظامي (وعند pagehide). إن وُجدت عند التحميل فقد سقطت الصفحة أثناء اللعبة.
  const RUN_KEY = 'fruit-motion:open-body:engine-running';
  const runMark = t => { try { if (t) sessionStorage.setItem(RUN_KEY, JSON.stringify({ t: String(t).slice(0, 80), at: Date.now() })); else sessionStorage.removeItem(RUN_KEY); } catch (e) { /* */ } };
  const crashed = (() => { try { const v = JSON.parse(sessionStorage.getItem(RUN_KEY) || 'null'); sessionStorage.removeItem(RUN_KEY); return v; } catch (e) { return null; } })();


  E.startGame = startGame; E.stopGame = stopGame; E.show = show;
  E.state = () => S; E.cameraOpen = () => !!stream;
  E.cameraShown = () => camShown; E.prefs = () => Object.assign({}, gamePrefs());
  if (crashed) $('recovery').hidden = false;
  window.addEventListener('pagehide', () => { if (stream) closeCamera(); });
})();
