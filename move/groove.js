// Original 16-bar instrumental. One quarter-note beat per count.
// Pass an unlocked AudioContext, its target start time and elapsed seconds.
(() => {
  const buffers=new Map();
  window.groove = function (
    ctx,
    startAt,
    bpm = 112,
    offsetSeconds = 0,
    output = ctx.destination,
  ) {
    const beat = 60 / Math.max(45, Math.min(220, Number(bpm) || 112));
    const step = beat / 4;
    const origin = startAt - offsetSeconds;
    let live = true;
    function gain(to, value) {
      const g = ctx.createGain();
      g.gain.value = value;
      g.connect(to);
      return g;
    }
    const master = gain(output, 0);
    master.gain.setTargetAtTime(0.92, ctx.currentTime, 0.014);
    const music = gain(master, 0);
    const clock = gain(master, 0);
    // Use the original synthesis only if local audio decoding fails.
    let track, fallback=false;
    const song=window.songChoice;
    const encoded={chrome:window.chromeTrack,tide:window.tideTrack,drive:window.drive}[song];
    if(!buffers.has(song)) buffers.set(song,ctx.decodeAudioData(Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer));
    buffers.get(song).then(buffer=>{
      if(!live)return;
      track=ctx.createBufferSource();
      track.buffer=buffer;
      track.loop=true;
      const span=192*beat;
      track.loopStart=Math.max(0,(buffer.duration-span)/2);
      track.loopEnd=track.loopStart+span;
      const at=Math.max(startAt,ctx.currentTime+.01);
      track.connect(music);
      track.start(at,track.loopStart+((at-origin)%span));
    }).catch(()=>fallback=true);
    const noise = ctx.createBuffer(
      1,
      Math.ceil(ctx.sampleRate * 0.26),
      ctx.sampleRate,
    );
    const samples = noise.getChannelData(0);
    let seed = 202612;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }
    function fire(source, bus, at, peak, length, attack, filter) {
      const env = gain(bus, 0);
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(peak, at + attack);
      env.gain.exponentialRampToValueAtTime(0.0001, at + length);
      if (filter) {
        source.connect(filter);
        filter.connect(env);
      } else source.connect(env);
      source.onended = () => {
        source.disconnect();
        if (filter) filter.disconnect();
        env.disconnect();
      };
      source.start(at);
      source.stop(at + length + 0.003);
    }
    const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
    function tone(
      at,
      frequency,
      level,
      length,
      type = "sine",
      end,
      bus = music,
    ) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, at);
      if (end) osc.frequency.exponentialRampToValueAtTime(end, at + 0.065);
      fire(osc, bus, at, level, length, end ? 0.002 : 0.008);
    }
    function hiss(at, level, length, freq, type = "highpass") {
      const n = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter();
      n.buffer = noise;
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = 0.7;
      fire(n, music, at, level, length, 0.002, filter);
    }
    // F#m9 – Dmaj9 – Aadd9 – E6, close-position upper voices
    const chords = [
      [42, 57, 61, 64, 68],
      [38, 54, 57, 61, 64],
      [33, 52, 57, 59, 61],
      [40, 56, 59, 61, 64],
    ];
    const melody = [
      { 2: 73, 5: 76, 7: 73, 11: 69, 14: 68 },
      { 2: 69, 6: 73, 10: 76, 13: 73 },
      { 3: 71, 6: 73, 9: 76, 11: 81, 14: 76 },
      { 2: 76, 5: 71, 8: 68, 11: 71 },
    ];
    function compose(index, at) {
      const s = index % 16,
        bar = Math.floor(index / 16) % 16;
      const c = chords[bar % 4],
        fill = bar % 4 === 3,
        breakBar = bar === 11;
      if (s % 4 === 0) {
        tone(at, s === 0 ? 1568 : 1046.5, 0.115, 0.078, "sine", null, clock);
        if (!fallback) return;
        if (!breakBar || s < 8) {
          tone(at, 152, 0.52, 0.38, "sine", 50);
          tone(at, 290, 0.115, 0.055, "triangle", 96);
        }
      }
      if (!fallback) return;
      if (s === 4 || s === 12) {
        hiss(at, 0.23, 0.095, 1700, "bandpass");
        hiss(at + 0.012, 0.18, 0.2, 2250, "bandpass");
        tone(at, 206, 0.096, 0.105, "sine", 155);
      }
      if (fill && s >= 14) hiss(at, 0.11, 0.095, 2750, "bandpass");
      if (s % 4 === 2) hiss(at, 0.115, s === 14 && !fill ? 0.22 : 0.115, 6700);
      if (s % 4 === 3 && bar % 4 > 0) hiss(at + 0.012, 0.046, 0.053, 7900);
      if (!breakBar && [0, 3, 6, 8, 10, 14].includes(s)) {
        const pitch = c[0] + (s === 6 ? 12 : s === 14 ? 7 : 0);
        tone(
          at + 0.009,
          hz(pitch),
          0.205,
          beat * (s % 4 ? 0.61 : 0.93),
          "triangle",
        );
        tone(at + 0.01, hz(pitch + 12), 0.082, beat * 0.46);
      }
      if ([2, 7, 10].includes(s) || (s === 13 && fill)) {
        c.slice(1).forEach((note, i) => {
          tone(
            at + 0.005 * i,
            hz(note),
            0.065,
            beat * (s === 7 ? 0.89 : 1.25),
            "triangle",
          );
          tone(at + 0.009 * i, hz(note) * 2.004, 0.022, beat * 0.67);
        });
      }
      const lead = melody[bar % 4][s];
      if (lead && bar >= 4 && (bar < 8 || bar >= 12 || s < 7)) {
        const f = hz(lead - (bar >= 12 && s > 7 ? 12 : 0));
        tone(at, f, 0.126, beat * 1.1);
        tone(at, f * 2, 0.031, beat * 0.42, "triangle");
        tone(at + 0.75 * beat, f, 0.033, beat * 0.72);
      }
    }
    let next = Math.max(0, Math.ceil(offsetSeconds / step - 0.00001));
    function schedule() {
      if (!live) return;
      const now = ctx.currentTime;
      next = Math.max(next, Math.ceil((now - origin - 0.012) / step));
      while (origin + next * step < now + 0.22) {
        compose(next, Math.max(now, origin + next * step));
        next++;
      }
    }
    music.gain.value = 0.55;
    schedule();
    const timer = setInterval(schedule, 40);
    function fade(node, value, tau = 0.008) {
      node.gain.cancelScheduledValues(ctx.currentTime);
      node.gain.setTargetAtTime(value, ctx.currentTime, tau);
    }
    return {
      volume(value, tau = 0.028) {
        if (live)
          fade(music, Math.min(Math.max(0, Number(value) || 0), 1), tau);
      },
      click(enabled, level = 1) {
        if (live) fade(clock, enabled ? level : 0, 0.024);
      },
      stop() {
        if (!live) return;
        live = false;
        clearInterval(timer);
        fade(master, 0);
        setTimeout(() => {
          track?.stop();
          master.disconnect();
          clock.disconnect();
          music.disconnect();
        }, 70);
      },
    };
  };
})();
