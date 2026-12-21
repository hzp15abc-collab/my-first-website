// Local sound engine. No assets, external audio requests or microphone permission.
(() => {
  let ctx,
    phrase,
    sequence = 0;
  const active = new Set();
  const tunes = {
    step: [523.25, 784],
    test: [523.25, 784],
    rest: [659.25, 440],
    tick: [880],
    finish: [523.25, 659.25, 784, 1046.5],
  };
  function stop() {
    sequence++;
    if (phrase) {
      phrase = null;
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    for (const tone of active) {
      try {
        tone.disconnect();
        tone.stop();
      } catch (_) {}
    }
    active.clear();
  }
  function play(notes, event) {
    const tick = event === "tick";
    notes.forEach((hz, i) => {
      const osc = ctx.createOscillator(),
        env = ctx.createGain();
      const at =
        ctx.currentTime + 0.008 + i * (event === "finish" ? 0.13 : 0.105);
      const end = at + (tick ? 0.08 : 0.27);
      osc.frequency.value = hz;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(tick ? 0.05 : 0.09, at + 0.009);
      env.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(env);
      env.connect(ctx.destination);
      osc.onended = () => {
        active.delete(osc);
        env.disconnect();
        osc.disconnect();
      };
      active.add(osc);
      osc.start(at);
      osc.stop(end + 0.01);
    });
  }
  function voiceFor(mode) {
    const re =
      mode === "yue"
        ? /^(yue\b|zh-(?:hant-)?hk\b)/i
        : /^(cmn\b|zh-(?:hans-)?cn\b|zh-hans$)/i;
    return window.speechSynthesis
      ?.getVoices()
      .find((v) => v.localService && re.test(v.lang.replace(/_/g, "-")));
  }
  window.sound = function (mode, event, text) {
    stop();
    if (
      !["tone", "yue", "zh"].includes(mode) ||
      event === "stop" ||
      document.hidden
    )
      return;
    const id = sequence,
      notes = tunes[event],
      now = Date.now();
    try {
      if (!ctx || ctx.state === "closed")
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      function cue() {
        if (
          id === sequence &&
          !document.hidden &&
          notes &&
          Date.now() - now < 450
        )
          play(notes, event);
      }
      if (ctx.state === "running") cue();
      else
        ctx
          .resume()
          .then(cue)
          .catch(() => {});
    } catch (_) {}
    if (mode === "tone" || event === "tick") return;
    try {
      const voice = voiceFor(mode);
      if (!notes || !voice) return;
      const yue = mode === "yue";
      const words =
        text ||
        {
          test: yue ? "準備好就開始啦" : "准备好就开始吧",
          step: yue ? "開始" : "开始",
          finish: yue ? "做得好，完成啦" : "训练完成",
          rest: yue ? "唞一唞" : "休息一下",
        }[event];
      const u = new SpeechSynthesisUtterance(String(words).slice(0, 48));
      u.voice = voice;
      u.lang = voice.lang;
      u.volume = 0.78;
      u.onend = u.onerror = () => {
        if (phrase === u) phrase = null;
      };
      phrase = u;
      window.speechSynthesis.speak(u);
    } catch (_) {
      phrase = null;
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
})();
