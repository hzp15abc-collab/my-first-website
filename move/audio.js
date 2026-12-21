(() => {
  let ctx,
    output,
    mix,
    voiceBus,
    clip,
    previewTimer,
    epoch = 0,
    beatStart = 0,
    beatOffset = 0,
    savedTime = null,
    preview = false,
    section = "",
    duck = false;
  const sounds = new Set(),
    cache = new Map();
  const pref = { volume: 0.44, click: false, voice: 0.95 };
  const clamp = (v) => Math.max(0, Math.min(1, Number(v) || 0));
  try {
    const v = JSON.parse(localStorage.getItem("moveV2.mix") || "{}");
    if (typeof v.click === "boolean") pref.click = v.click;
    for (const k of ["voice", "volume"])
      if (Number.isFinite(v[k])) pref[k] = clamp(v[k]);
  } catch {}
  function update() {
    const speaking = duck && pref.voice > 0;
    const scale =
      { ready: 0.5, warm: 0.82, rest: 0.56, cool: 0.5 }[section] || 1;
    mix?.volume(
      clamp(pref.volume) * scale * (speaking ? 0.36 : 1),
      speaking ? 0.013 : 0.13,
    );
    mix?.click(pref.click, speaking ? 0.34 : scale);
    if (voiceBus)
      voiceBus.gain.setTargetAtTime(clamp(pref.voice), ctx.currentTime, 0.012);
  }
  window.audioSettings = pref;
  window.mixUpdate = () => {
    update();
    try {
      localStorage.setItem("moveV2.mix", JSON.stringify(pref));
    } catch {}
  };
  function release(node, env) {
    if (!node) return;
    const t = ctx.currentTime;
    env.gain.cancelScheduledValues(t);
    env.gain.setTargetAtTime(0, t, 0.003);
    try {
      node.stop(t + 0.02);
    } catch {}
  }
  function clearSpeech() {
    epoch++;
    if (clip) release(clip.node, clip.env);
    clip = null;
    duck = false;
    update();
  }
  function stop() {
    clearTimeout(previewTimer);
    if (mix && !preview)
      savedTime = Math.max(0, ctx.currentTime - beatStart + beatOffset);
    preview = false;
    mix?.stop();
    mix = null;
    clearSpeech();
    for (const note of sounds) release(note.node, note.env);
    sounds.clear();
    const el = document.getElementById("listen");
    if (el) el.textContent = document.getElementById("tracks").hidden?"▶ 试听动作名":"▶ 试听音乐与口令";
  }
  function unlock() {
    if (!ctx || ctx.state === "closed") {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // Transparent up to -4.4 dB, then a soft knee and headroom for true peaks.
      output = ctx.createWaveShaper();
      output.curve = Float32Array.from({ length: 4097 }, (_, i) => {
        const x = i / 2048 - 1;
        return Math.abs(x) <= 0.6
          ? x
          : Math.sign(x) * (0.6 + 0.32 * Math.tanh((Math.abs(x) - 0.6) / 0.32));
      });
      output.connect(ctx.destination);
      voiceBus = ctx.createGain();
      voiceBus.gain.value = clamp(pref.voice);
      voiceBus.connect(output);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function music(offset) {
    beatStart = ctx.currentTime + 0.04;
    beatOffset = Math.max(0, Number(offset) || 0);
    mix = groove(ctx, beatStart, 112, beatOffset, output);
    update();
  }
  window.pulseClock = () =>
    mix && ctx.state === "running"
      ? Math.max(0, ctx.currentTime - beatStart + beatOffset)
      : null;
  function pip(event) {
    const notes = { finish: [554, 659, 880], rest: [659, 440], tick: [988] }[
      event
    ] || [659, 880];
    notes.forEach((freq, i) => {
      const node = ctx.createOscillator(),
        env = ctx.createGain();
      const note = { node, env },
        at = ctx.currentTime + i * 0.115;
      sounds.add(note);
      node.frequency.value = freq;
      env.gain.value = 0;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(0.09, at + 0.009);
      env.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
      node.connect(env);
      env.connect(output);
      node.onended = () => {
        sounds.delete(note);
        node.disconnect();
        env.disconnect();
      };
      node.start(at);
      node.stop(at + 0.2);
    });
  }
  async function speak(lang, key, event) {
    const quiet=lang.endsWith("Pod");
    // Don't cut off a coaching tip just to play a generic encouragement.
    if (event === "cue" && clip && key !== "next") return;
    clearSpeech();
    const id = epoch,
      start = Date.now(),
      token = lang + window.profileModel + "/" + key;
    const pack=lang[0]+window.profileModel;
    const audio = (quiet?window.shortVoices:window.coachVoices)[pack]?.[key] ??
      window.hipVoices[pack]?.[(quiet?"":"guide_")+key];
    const current = () =>
      id === epoch &&
      !document.hidden &&
      Date.now() - start < (event === "tick" ? 360 : 950);
    try {
      if (!audio) throw Error("Missing clip");
      if (!cache.has(token))
        cache.set(
          token,
          ctx.decodeAudioData(
            Uint8Array.from(atob(audio), (c) => c.charCodeAt(0)).buffer,
          ),
        );
      const buf = await cache.get(token);
      if (!current()) return;
      const node = ctx.createBufferSource(),
        env = ctx.createGain();
      node.buffer = buf;
      const at = ctx.currentTime + 0.025,
        end = at + buf.duration;
      // Tame the louder synthesized count-ins and remove hard-cut edges.
      const level =
        key === "1"
          ? 0.56
          : lang === "zh" && ["2", "3"].includes(key)
            ? 0.72
            : 0.93;
      env.gain.value = 0;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(level, at + 0.006);
      env.gain.setValueAtTime(level, end - 0.014);
      env.gain.linearRampToValueAtTime(0, end);
      node.connect(env);
      env.connect(voiceBus);
      node.onended = () => {
        node.disconnect();
        env.disconnect();
        if (id !== epoch) return;
        clip = null;
        duck = false;
        update();
      };
      node.start(at);
      clip = { node, env };
      duck = true;
      update();
    } catch {
      cache.delete(token);
      if (current() && !quiet) pip(event);
    }
  }
  window.sound = (mode, event, key, offset = 0) => {
    if (event === "stop" || mode === "off" || document.hidden) return stop();
    try {
      const quiet=mode.endsWith("Pod");
      if(quiet && !["test","unlock","step","rest","finish"].includes(event))return;
      // Ask supporting browsers to share audio with the external player.
      if(event==="unlock" || event==="test"){
        try{if(navigator.audioSession)navigator.audioSession.type=quiet?"ambient":"auto"}catch{}
      }
      unlock();
      if(quiet){
        if(event!=="step" && event!=="rest")stop();
        if(key==="ready"||key==="resume")return;
        const name=key || (event==="test"?"march":event);
        if(window.shortVoices[mode[0]+window.profileModel]?.[name] || window.hipVoices[mode[0]+window.profileModel]?.[name])
          speak(mode,name,event);
        return;
      }
      if (["test", "unlock", "finish"].includes(event)) {
        stop();
        if (event === "finish") savedTime = null;
      }
      if (["test", "unlock", "step", "rest"].includes(event)) {
        if (key !== "resume") section = key || event;
        if (event === "test") {
          preview = true;
          const el = document.getElementById("listen");
          if (el) el.textContent = "■ 停止试听";
          previewTimer = setTimeout(stop, 18000);
        }
        if (!mix) music(key === "resume" ? (savedTime ?? offset) : offset);
        else update();
      }
      if (mode === "tone") {
        clearSpeech();
        if (event !== "cue" && event !== "test") pip(event);
      } else speak(mode, key || event, event);
    } catch {
      stop();
      const el = document.getElementById("listen");
      if (el) el.textContent = "无法播放 · 点击重试";
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  window.addEventListener("pagehide", stop);
})();
