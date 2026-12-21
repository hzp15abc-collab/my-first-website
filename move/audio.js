(() => {
  let ctx,
    mix,
    clip,
    epoch = 0,
    previewTimer,
    beatStart = 0,
    beatOffset = 0,
    cache = {},
    duck = false;
  const pref = { volume: 0.44, click: true, voice: 0.95 };
  try {
    Object.assign(pref, JSON.parse(localStorage.getItem("moveV2.mix") || "{}"));
  } catch {}
  function update() {
    mix?.volume(duck ? pref.volume * 0.26 : pref.volume);
    mix?.click(pref.click);
  }
  window.audioSettings = pref;
  window.mixUpdate = () => {
    update();
    try {
      localStorage.setItem("moveV2.mix", JSON.stringify(pref));
    } catch {}
  };
  function stopVoice() {
    epoch++;
    if (clip) {
      clip.onended = null;
      try {
        clip.stop();
      } catch {}
      clip = null;
    }
    duck = false;
    update();
  }
  function stop() {
    clearTimeout(previewTimer);
    stopVoice();
    mix?.stop();
    mix = null;
    let el = document.getElementById("listen");
    if (el) el.textContent = "▶ 试听教练和音乐";
  }
  function unlock() {
    ctx ??= new (window.AudioContext || webkitAudioContext)();
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function music(offset) {
    mix?.stop();
    beatStart = ctx.currentTime + 0.04;
    beatOffset = offset;
    mix = groove(ctx, beatStart, 112, offset);
    update();
  }
  window.pulseClock = () =>
    mix && ctx.state === "running"
      ? Math.max(0, ctx.currentTime - beatStart + beatOffset)
      : null;
  function pip() {
    let o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.value = 840;
    g.gain.value = 0.08;
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.13);
  }
  async function speak(lang, k) {
    let audio = (lang === "zh" ? window.zhPack : window.yuePack)?.[k];
    if (!audio) return;
    stopVoice();
    let id = epoch;
    let buf = await (cache[lang + k] ??= ctx.decodeAudioData(
      Uint8Array.from(atob(audio), (c) => c.charCodeAt(0)).buffer,
    ));
    if (id !== epoch || document.hidden) return;
    clip = ctx.createBufferSource();
    clip.buffer = buf;
    let g = ctx.createGain();
    g.gain.value = pref.voice;
    clip.connect(g);
    g.connect(ctx.destination);
    duck = true;
    update();
    clip.onended = () => {
      duck = false;
      clip = null;
      update();
    };
    clip.start();
  }
  window.sound = (mode, event, key, offset = 0) => {
    if (event === "stop" || mode === "off" || document.hidden) {
      stop();
      return;
    }
    try {
      unlock();
      if (event === "test" || event === "unlock" || event === "finish") stop();
      if (
        event === "test" ||
        event === "unlock" ||
        event === "step" ||
        event === "rest"
      )
        music(offset);
      if (event === "test") {
        document.getElementById("listen").textContent = "■ 停止试听";
        previewTimer = setTimeout(stop, 8200);
      }
      if (mode === "tone") {
        pip();
        return;
      }
      speak(mode, key || event).catch(() => pip());
    } catch (e) {
      document.getElementById("listen").textContent = "无法播放 · 点击重试";
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
})();
