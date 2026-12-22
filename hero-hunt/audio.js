/* Original scores and interaction sounds. No network service or external player. */
(() => {
  'use strict';
  const base = document.currentScript?.src || document.baseURI;
  const cues = {
    home: { src: globalThis.GAME_MUSIC_URLS?.home || new URL('assets/audio/assemble.mp3', base).href, length: 57.6 },
    play: { src: globalThis.GAME_MUSIC_URLS?.play || new URL('assets/audio/patrol.mp3', base).href, length: 96 }
  };
  const AudioCtor = globalThis.AudioContext || globalThis.webkitAudioContext;
  const buffers = new Map(), fxSources = new Set();
  const position = { home: 0, play: 0 };
  let ctx, bgBus, fxBus, noise, music, element, elementKey, preparing = '';
  let ready = false, hidden = document.hidden, scene = 'home';
  let musicOn = true, fxOn = true, musicLevel = .45, fxLevel = .65;
  let fallback = !AudioCtor, lastSound, lastTime = -1, pitchStep = 0;
  const track = () => scene === 'home' ? 'home' : 'play';
  const musicGain = () => musicOn ? musicLevel * (scene === 'win' || scene === 'lose' ? .36 : 1) : 0;
  const clamp = n => Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0;
  const quietly = result => result?.catch?.(() => {});

  function slide(node, value, duration) {
    const t = ctx.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setTargetAtTime(value, t, duration);
  }

  function openContext() {
    if (ctx || !AudioCtor) return;
    try {
      ctx = new AudioCtor({ latencyHint: 'interactive' });
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -4;
      limiter.ratio.value = 12;
      limiter.attack.value = .003;
      limiter.release.value = .13;
      limiter.knee.value = 4;
      limiter.connect(ctx.destination);
      bgBus = ctx.createGain();
      bgBus.gain.value = musicGain();
      bgBus.connect(limiter);
      fxBus = ctx.createGain();
      fxBus.gain.value = fxOn ? fxLevel : 0;
      fxBus.connect(limiter);
      noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .72), ctx.sampleRate);
      const x = noise.getChannelData(0);
      for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
      // A first source inside the user gesture also unlocks older mobile browsers.
      const kick = ctx.createBufferSource();
      kick.buffer = ctx.createBuffer(1, 1, ctx.sampleRate);
      kick.connect(ctx.destination);
      kick.start();
    } catch {
      fallback = true;
      quietly(ctx?.close());
      ctx = null;
    }
  }

  function retire(seconds) {
    if (!music) return;
    const old = music;
    music = null;
    position[old.key] = (ctx.currentTime - old.since) % old.length;
    slide(old.gain, 0, seconds / 5);
    old.source.stop(ctx.currentTime + seconds);
  }

  function nativeLoop(key) {
    // file: URLs cannot be fetched in a normal local tab. Native audio still works.
    if (typeof Audio !== 'function') return;
    if (!element) {
      element = new Audio();
      element.loop = true;
      element.preload = 'auto';
      element.setAttribute('playsinline', '');
    }
    if (elementKey !== key) {
      if (elementKey) position[elementKey] = element.currentTime || 0;
      elementKey = key;
      element.src = cues[key].src;
      if (position[key]) {
        try { element.currentTime = position[key]; } catch { /* not yet seekable */ }
      }
    }
    try { element.volume = musicGain(); } catch { /* Some players use only hardware volume. */ }
    if (element.paused) quietly(element.play());
  }

  async function decode(key) {
    const { src } = cues[key];
    let bytes;
    if (src.startsWith('data:') && src.includes(';base64,')) {
      const decoded = atob(src.slice(src.indexOf(',') + 1));
      const copy = new Uint8Array(decoded.length);
      for (let i = 0; i < copy.length; i++) copy[i] = decoded.charCodeAt(i);
      bytes = copy.buffer;
    } else {
      const response = await fetch(src);
      if (!response.ok) throw new Error('Unavailable cue');
      bytes = await response.arrayBuffer();
    }
    return new Promise((resolve, reject) => ctx.decodeAudioData(bytes, resolve, reject)?.catch?.(reject));
  }

  function begin(key, buffer) {
    if (!ready || hidden || !musicGain() || track() !== key || music?.key === key) return;
    retire(.57);
    const gain = ctx.createGain(), source = ctx.createBufferSource();
    // Most decoders honor the MP3 gapless header. Trim encoder priming on ones that don't.
    const length = Math.min(buffer.duration, cues[key].length);
    let start = 0;
    if (buffer.duration - length > .009) {
      const left = buffer.getChannelData(0);
      const max = Math.round((buffer.duration - length) * buffer.sampleRate);
      let i = 0;
      while (i < max && Math.abs(left[i]) < .003) i++;
      start = i / buffer.sampleRate;
    }
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start;
    source.loopEnd = start + length;
    source.connect(gain);
    gain.gain.value = 0;
    gain.connect(bgBus);
    source.onended = () => { source.disconnect(); gain.disconnect(); };
    const offset = position[key] % length;
    music = { source, gain, key, length, since: ctx.currentTime - offset };
    source.start(0, start + offset);
    slide(gain, 1, .112);
    // Avoid retaining two full-length stereo buffers after a scene change.
    buffers.delete(key === 'home' ? 'play' : 'home');
  }

  function syncMusic() {
    if (!ready || hidden) return;
    if (ctx) slide(bgBus, musicGain(), .047);
    if (!musicGain()) {
      element?.pause();
      retire(.18);
      return;
    }
    const key = track();
    if (fallback || cues[key].src.startsWith('file:')) {
      retire(.17);
      nativeLoop(key);
      return;
    }
    if (music?.key === key || preparing === key) return;
    if (buffers.has(key)) return begin(key, buffers.get(key));
    // One decode at a time. A fast transition while loading must select the latest scene.
    if (preparing) return;
    preparing = key;
    decode(key).then(buffer => {
      if (track() === key) buffers.set(key, buffer);
    }).catch(() => { fallback = true; }).finally(() => {
      preparing = '';
      syncMusic();
    });
  }

  function unlock() {
    ready = true;
    if (hidden || (!musicOn && !fxOn)) return;
    openContext();
    if (ctx && ctx.state !== 'running') quietly(ctx.resume());
    syncMusic();
  }

  function schedule(src, when, duration, level, attack, filter) {
    const gain = ctx.createGain();
    const start = ctx.currentTime + .004 + when;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + attack);
    gain.gain.exponentialRampToValueAtTime(.00001, start + duration);
    if (filter) {
      src.connect(filter);
      filter.connect(gain);
    } else src.connect(gain);
    gain.connect(fxBus);
    fxSources.add(src);
    src.onended = () => {
      src.disconnect();
      filter?.disconnect();
      gain.disconnect();
      fxSources.delete(src);
    };
    src.start(start);
    src.stop(start + duration + .01);
    return start;
  }

  function tone(hz, at, life, volume, bend = 1, wave = 'sine', attack = .006) {
    const src = ctx.createOscillator();
    src.type = wave;
    const t = schedule(src, at, life, volume, attack);
    src.frequency.setValueAtTime(hz, t);
    if (bend !== 1) src.frequency.exponentialRampToValueAtTime(hz * bend, t + life * .67);
  }

  function brush(hz, at, life, volume, target = hz) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.Q.value = 1.65;
    const sweep = target > hz && life > .15;
    const t = schedule(src, at, life, volume, sweep ? life * .21 : .005, filter);
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(target, t + life * .74);
  }

  function jewel(hz, at, volume, life = .4) {
    tone(hz, at, life, volume, 1.003);
    tone(hz * 2.017, at, life * .48, volume * .27, .994);
    tone(hz * 3.52, at, life * .24, volume * .088);
    tone(hz * .5, at, life * .75, volume * .31, 1, 'triangle');
  }

  function sequence(notes, spacing, volume, life) {
    notes.forEach((hz, i) => jewel(hz, spacing * i, volume * (1 - .05 * i), life));
  }

  function sound(name) {
    if (!ready || hidden || !fxOn || !fxLevel || !ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    if (name === lastSound && now - lastTime < (name === 'mark' ? .047 : .028)) return;
    lastTime = now;
    lastSound = name;
    switch (name) {
      case 'tap':
        tone(540, 0, .089, .14, .62, 'sine', .003);
        brush(2400, 0, .042, .082, 1080);
        break;
      case 'mark':
        tone([495, 530, 561, 513][pitchStep++ % 4], 0, .105, .155, .71, 'sine', .003);
        tone(820, 0, .064, .054, .77);
        brush(1450, 0, .063, .077);
        break;
      case 'erase':
        tone(336, 0, .111, .123, 1.49);
        brush(780, 0, .075, .128, 2100);
        break;
      case 'found':
        brush(760, 0, .28, .29, 4900);
        tone(192, 0, .26, .16, .69);
        tone(296, 0, .196, .066, 3.97, 'sine', .041);
        sequence([587.33, 880, 1174.66], .059, .18, .53);
        break;
      case 'wrong':
        tone(226, 0, .23, .205, .49, 'triangle');
        tone(162, .104, .26, .21, .63, 'triangle');
        brush(710, 0, .162, .21, 320);
        break;
      case 'hint':
        tone(493.88, 0, .68, .05, 1, 'sine', .049);
        sequence([659.26, 880, 987.77], .084, .134, .58);
        break;
      case 'undo':
        brush(2500, 0, .16, .15, 760);
        tone(614, .032, .17, .151, .51);
        break;
      case 'win':
        tone(146.83, 0, .75, .23, 1, 'triangle', .021);
        brush(1850, 0, .63, .15, 7050);
        sequence([293.66, 440, 587.33, 739.99, 880, 1174.66], .103, .215, .87);
        jewel(587.33, .515, .088, 1.17);
        tone(293.66, .51, 1.02, .072, 1, 'triangle', .027);
        tone(440, .51, 1.12, .048, 1, 'sine', .035);
        brush(3200, .454, .67, .085, 7800);
        break;
      case 'lose':
        sequence([392, 349.23, 293.66, 220], .136, .15, .58);
        tone(146.83, .405, .78, .151, 1, 'triangle');
        break;
      case 'reward':
        sequence([739.99, 880, 1174.66, 1479.98], .069, .157, .66);
        break;
      case 'open':
        brush(700, 0, .215, .25, 3200);
        tone(304, .02, .199, .128, 1.54);
        break;
      case 'start':
        brush(590, 0, .5, .32, 4190);
        tone(169, 0, .385, .181, .61);
        sequence([293.66, 440, 587.33], .087, .142, .51);
        break;
      case 'buy':
        sequence([880, 1174.66], .084, .148, .48);
        break;
    }
  }

  function muteFx() {
    fxSources.forEach(src => { try { src.stop(); } catch { /* already ended */ } });
    fxSources.clear();
  }

  function updateVisibility(flag) {
    hidden = flag;
    if (flag) {
      element?.pause();
      muteFx();
      if (ctx) quietly(ctx.suspend());
    } else if (ready) unlock();
  }

  document.addEventListener('visibilitychange', () => updateVisibility(document.hidden));
  globalThis.addEventListener('pagehide', () => updateVisibility(true));
  globalThis.addEventListener('pageshow', () => updateVisibility(document.hidden));
  globalThis.GameAudio = Object.freeze({
    unlock,
    play: sound,
    scene(next) {
      if (!['home', 'play', 'win', 'lose'].includes(next)) return;
      scene = next;
      syncMusic();
    },
    setMusic(on) {
      musicOn = Boolean(on);
      if (musicOn && ready) unlock();
      else syncMusic();
    },
    setSfx(on) {
      fxOn = Boolean(on);
      if (!fxOn) muteFx();
      if (fxOn && ready) unlock();
      if (ctx) slide(fxBus, fxOn ? fxLevel : 0, .009);
    },
    setMusicVolume(value) {
      musicLevel = clamp(value);
      syncMusic();
    },
    setSfxVolume(value) {
      fxLevel = clamp(value);
      if (ctx) slide(fxBus, fxOn ? fxLevel : 0, .009);
    }
  });
})();
