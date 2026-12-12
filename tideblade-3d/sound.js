// Tideblade · a small generative score and Web Audio foley bank.
(() => {
  'use strict';
  const bpm = {menu: 76, stage1: 97, stage2: 108, stage3: 116, boss: 130, clear: 82};
  let ctx, music, sfx, volume, surf, timer, suspendTimer;
  let area = 'menu', asleep = false, muted = false, tick = 0, next = 0;
  const recent = Object.create(null);
  let active = 0, musicActive = 0;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  function connect() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    music = ctx.createGain(); sfx = ctx.createGain(); volume = ctx.createGain();
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -12;
    limit.knee.value = 9;
    limit.ratio.value = 6;
    limit.attack.value = .003;
    limit.release.value = .18;
    music.connect(limit); sfx.connect(limit);
    limit.connect(volume); volume.connect(ctx.destination);
    volume.gain.value = 0;
    // Damped return for the glass melody. Combat sounds stay up front.
    const echo = ctx.createDelay(), damp = ctx.createBiquadFilter(), feedback = ctx.createGain();
    echo.delayTime.value = .342;
    feedback.gain.value = .26;
    damp.frequency.value = 1800;
    music.connect(echo); echo.connect(damp); damp.connect(feedback);
    feedback.connect(echo); feedback.connect(limit);
    surf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const a = surf.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    // Start a silent sample in the first touch handler, including on mobile Safari.
    const primer = ctx.createBufferSource();
    primer.buffer = ctx.createBuffer(1, 16, ctx.sampleRate);
    primer.connect(volume); primer.start();
  }

  function sync() {
    if (!ctx) return;
    clearTimeout(suspendTimer);
    const off = muted || asleep;
    volume.gain.setTargetAtTime(off ? 0 : .82, ctx.currentTime, .013);
    if (off) {
      clearInterval(timer); timer = 0;
      suspendTimer = setTimeout(() => {
        if ((muted || asleep) && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 130);
    } else {
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      if (!timer) {
        next = ctx.currentTime + .045;
        timer = setInterval(schedule, 65);
        schedule();
      }
    }
  }

  function unlock() {
    if (muted) return;
    try {
      if (!ctx) connect();
      if (!timer || ctx?.state !== 'running') sync();
    } catch (_) { /* A blocked audio device should never interrupt play. */ }
  }

  // Short exponential envelopes avoid abrupt releases. Leave room for hits
  // even during an eight-note musical flourish or a burst of pickups.
  function voice(bus, at, kind, from, to, length, level, attack = .005) {
    if (active >= 26 || (bus === music && musicActive >= 15)) return;
    const gain = ctx.createGain();
    let source;
    if (kind === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = surf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass'; filter.Q.value = .8;
      filter.frequency.setValueAtTime(from, at);
      filter.frequency.exponentialRampToValueAtTime(to, at + length);
      source.connect(filter); filter.connect(gain);
    } else {
      source = ctx.createOscillator();
      source.type = kind; source.frequency.setValueAtTime(from, at);
      if (to !== from) source.frequency.exponentialRampToValueAtTime(to, at + length);
      source.connect(gain);
    }
    gain.gain.setValueAtTime(.0001, at);
    gain.gain.linearRampToValueAtTime(level, at + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, at + length);
    gain.connect(bus);
    active++;
    if (bus === music) musicActive++;
    source.onended = () => {
      active--;
      if (bus === music) musicActive--;
    };
    source.start(at);
    source.stop(at + length + .012);
  }

  // Each bar has its own root, two suspended pad notes and three bell pitches.
  const bars = [
    [38,53,60,69,74,76], [34,53,57,65,69,72], [41,52,57,67,69,72], [36,55,62,67,72,76],
    [38,53,60,69,72,77], [31,53,58,67,69,74], [34,53,60,65,70,74], [36,52,55,67,72,74]
  ];
  const melody = [
    [4,-1,-1,3,-1,5,-1,-1], [-1,4,-1,-1,3,-1,-1,-1],
    [3,-1,4,-1,-1,5,4,-1], [3,-1,-1,-1,-1,-1,-1,-1],
    [-1,4,-1,3,5,-1,4,-1], [3,-1,-1,-1,4,-1,-1,-1],
    [3,-1,4,-1,-1,5,-1,-1], [4,-1,3,-1,-1,-1,-1,-1]
  ];
  function schedule() {
    if (!ctx || ctx.state !== 'running' || asleep || muted) return;
    const beat = 30 / bpm[area];
    // Never replay an input backlog after iOS throttles the page.
    if (next < ctx.currentTime) next = ctx.currentTime + .015;
    while (next < ctx.currentTime + .155) {
      const t = next, i = tick % 8, bar = (tick >> 3) % 8;
      const battle = area === 'boss', calm = area === 'menu' || area === 'clear';
      const c = bars[battle ? [0,0,5,1,4,4,6,7][bar] : bar];
      const note = (n, len, gain, attack, wave = 'sine') =>
        voice(music, t, wave, hz(n), hz(n), beat * len, gain, attack);
      if (!i) {
        note(c[1], 8, .049, .25);
        note(c[2], 8.3, .040, .31);
      }
      if (!i || (!calm && (i === 4 || (battle && (i === 3 || i === 6)))))
        note(c[0] + (i === 6 ? 12 : 0), calm ? 7 : 3.8, .084, .021, 'triangle');
      const lead = melody[bar][i];
      if (lead > 0) {
        const n = c[lead] + (area === 'stage2' && bar % 2 ? 12 : battle ? -12 : 0);
        note(n, 3.6, .055, .014, battle ? 'triangle' : 'sine');
        note(n + 12, 1.35, .019, .007);
      }
      if (!calm) {
        if (!i || i === 4 || (battle && i === 7 && bar % 2))
          voice(music, t, 'sine', 146, 47, .235, .115);
        if (i === 2 || i === 6 || (area !== 'stage1' && i % 2))
          voice(music, t, 'noise', 4000, 1150, i % 2 ? .065 : .145, i % 2 ? .033 : .063);
        if ((battle || area === 'stage3') && i % 2)
          note(c[1 + (i >> 1) % 3], 1.5, .032, .013, 'triangle');
      }
      tick++; next += beat;
    }
  }

  function fx(name, variant = 1) {
    if (muted || asleep || !ctx || ctx.state === 'closed' || ctx.state === 'interrupted') return;
    if (active >= 22 && !['hurt','parry','warn','clear','death','boss'].includes(name)) return;
    const t = ctx.currentTime;
    if (t - recent[name] < (name === 'hit' ? .052 : .032)) return;
    recent[name] = t;
    const v = (wave, a, b, d, level, delay = 0, attack = .004) =>
      voice(sfx, t + delay, wave, a, b, d, level, attack);
    const glide = (...args) => v('sine', ...args);
    const air = (...args) => v('noise', ...args);
    const ring = (notes, space = .08, length = .55, gain = .1) =>
      notes.forEach((n, i) => glide(hz(n), hz(n), length, gain, i * space, .009));
    switch (name) {
      case 'ui': ring([74,81], .045, .16, .059); break;
      case 'start': ring([50,57,62,65,69], .072, .75); air(400,2700,.43,.13,0,.11); break;
      case 'jump': glide(225,590,.21,.095); air(650,2100,.14,.09); break;
      case 'double': glide(405,940,.23,.075); ring([81,86],.05,.28,.052); break;
      case 'dash': air(3100,320,.28,.29,0,.023); glide(330,54,.2,.11); break;
      case 'slash': {
        const speed = variant === 3 ? .7 : variant === 2 ? 1.21 : 1;
        air(820*speed,4400*speed,.105,.31,0,.045);
        air(3600*speed,390,.21/speed,.32,.042);
        glide(440*speed,65,.16/speed,.11,.025);
        if (variant === 3) v('triangle',190,39,.32,.17,.046);
        break;
      }
      case 'shot': v('triangle',790,88,.245,.16); glide(161,48,.19,.14); air(3300,610,.13,.23); break;
      case 'hit': air(2450,510,.115,.34); glide(230,61,.12,.16); break;
      case 'parry': ring([83,90,95],.024,.46,.074); air(4600,800,.13,.23); break;
      case 'hurt': v('triangle',282,57,.31,.2); air(900,140,.32,.34); break;
      case 'kill': air(1800,180,.4,.32); glide(128,34,.37,.17); ring([69,74],.07,.27,.06); break;
      case 'pickup': ring([81,86],.047,.23,.069); break;
      case 'heal': ring([69,74,77,81],.085,.58,.082); break;
      case 'checkpoint': ring([62,69,76,81,86],.12,.94,.087); break;
      case 'warn': v('triangle',370,395,.165,.09); v('triangle',370,395,.165,.09,.17); break;
      case 'enemy': glide(420,134,.26,.1); air(1850,530,.19,.13); break;
      case 'blast': air(2100,105,.64,.45); glide(163,30,.52,.23); v('triangle',93,43,.36,.16,.07); break;
      case 'boss': air(240,1600,.86,.34,0,.32); v('triangle',100,43,.94,.2); glide(146,68,.89,.12,.17); break;
      case 'clear': ring([50,57,62,65,69,74,81],.105,1.3,.108); break;
      case 'death': ring([69,65,60,50],.18,1.07,.11); air(1200,140,.76,.13); break;
    }
  }

  window.Snd = {
    unlock, fx,
    mute(value) {
      muted = !!value;
      if (!muted && !ctx) unlock();
      else sync();
    },
    sleep(value) { asleep = !!value; sync(); },
    scene(name) {
      if (area === name || !Object.prototype.hasOwnProperty.call(bpm, name)) return;
      area = name; tick = 0;
      if (ctx) next = ctx.currentTime + .18;
    }
  };
})();
