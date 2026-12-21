// Original articulated coach. Screen coordinates are in a 240 x 260 view box.
(() => {
  const tau = Math.PI * 2,
    deg = 180 / Math.PI,
    { sin, cos, max, min, sqrt, atan2, acos, hypot } = Math;
  const fmt = (v) => Math.round(v * 100) / 100;
  const offset = ([x, y], u, v, r = 0) => [
    x + u * cos(r) - v * sin(r),
    y + u * sin(r) + v * cos(r),
  ];
  const group = ([x, y], r, body) =>
    '<g transform="translate(' +
    fmt(x) +
    " " +
    fmt(y) +
    ") rotate(" +
    fmt(r * deg) +
    ')">' +
    body +
    "</g>";
  const path = (d, c) => '<path fill="' + c + '" d="' + d + '"/>';
  const dot = (x, y, r, c) =>
    '<circle cx="' +
    fmt(x) +
    '" cy="' +
    fmt(y) +
    '" r="' +
    r +
    '" fill="' +
    c +
    '"/>';
  const ink = "#111e39",
    blue = "#2452de",
    sky = "#467cff",
    lime = "#c4fa68",
    skin = "#eea26e",
    tan = "#c87850",
    night = "#0d1831";
  function segment(a, b, w, z, c) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      len = fmt(hypot(dx, dy)),
      h = fmt(len * 0.44);
    return group(
      a,
      atan2(-dx, dy),
      path(
        "M-" +
          w +
          " 0a" +
          w +
          " " +
          w +
          " 0 0 1 " +
          2 * w +
          " 0 Q" +
          (w + 1) +
          " " +
          h +
          " " +
          z +
          " " +
          len +
          "a" +
          z +
          " " +
          z +
          " 0 0 1 -" +
          2 * z +
          " 0Q-" +
          (w + 1) +
          " " +
          h +
          " -" +
          w +
          " 0",
        c,
      ),
    );
  }
  function joint(a, b, L, M, dir) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy) || 0.01;
    return offset(
      a,
      L,
      0,
      atan2(dy, dx) +
        dir * acos(max(-1, min(1, (d * d + L * L - M * M) / (2 * L * d)))),
    );
  }
  function head(front) {
    const body = path("M-7 -3H7V15Q0 21 -7 15Z", tan);
    if (front)
      return (
        body +
        path(
          "M-13 -14Q-15 -32 0 -31Q16 -31 13 -14L11 -5Q6 3 0 3Q-7 3 -11 -5Z",
          skin,
        ) +
        dot(-12, -12, 3, skin) +
        dot(12, -12, 3, skin) +
        path(
          "M-13 -10C-15 -22 -20 -32 -6 -33Q1 -39 12 -33L17 -34Q17 -29 14 -27Q17 -19 13 -10L10 -21Q3 -26 -9 -21Z",
          ink,
        ) +
        dot(-5, -13, 1.15, ink) +
        dot(5, -13, 1.15, ink) +
        path("M-4 -5Q0 -4 4 -5Q0 -1 -4 -5", tan)
      );
    return (
      body +
      path(
        "M-12 -17Q-12 -34 7 -30Q15 -28 14 -17L17 -11L14 -10L13 -4Q12 3 2 1L-9 -4Z",
        skin,
      ) +
      path(
        "M-9 -2L-15 -15Q-20 -31 -8 -31Q-2 -37 8 -33L18 -35Q18 -24 11 -24L4 -23L1 -13H-4L-5 -5Z",
        ink,
      ) +
      dot(-3, -12, 3.6, skin) +
      dot(10, -15, 1.25, ink) +
      path("M8 -6L14 -6V-5Q10 -4 8 -6", tan)
    );
  }
  function shoe(a, r, far, front, side) {
    const sole = far ? "#a1b4cb" : "#f8fbff",
      upper = far ? "#30415e" : blue;
    const body =
      path("M-6 -9H6V2H-6Z", sole) +
      path("M-8 1Q-6 -3 -2 0L5 -2L12 4Q21 5 20 10H-8Z", upper) +
      path("M-8 9L20 8Q21 13 13 13H-6Q-9 13 -8 9", sole) +
      path("M-4 5L10 3L2 7H-4Z", lime);
    return group(
      a,
      r,
      front
        ? '<g transform="scale(' + side * 0.75 + ' 1)">' + body + "</g>"
        : body,
    );
  }
  function leg(a, b, c, r, far, front, s) {
    const color = far ? night : "#20365d";
    return (
      segment(a, b, 12, 8, color) +
      segment(b, c, 8, 5.5, far ? night : "#192d50") +
      group(c, r, path("M-6 -12H6V-8H-6Z", far ? "#8093b4" : sky)) +
      shoe(c, r, far, front, s)
    );
  }
  function arm(a, b, c, far, push) {
    const fill = far ? tan : skin,
      sleeve = far ? "#183bb5" : sky;
    return (
      segment(a, b, 7.5, 5, fill) +
      segment(b, c, 5.3, 3.7, fill) +
      segment(
        a,
        offset(a, (b[0] - a[0]) * 0.48, (b[1] - a[1]) * 0.48),
        9,
        7.8,
        sleeve,
      ) +
      (push
        ? group(c, 0, path("M-4 3L-3 -10Q0 -16 3 -12V4Q1 9 -4 3", fill))
        : dot(...c, 5.7, fill))
    );
  }
  function torso(a, r, front, twist) {
    const body = front
      ? "M-22 -63Q0 -71 22 -63L23 -44L18 -26L22 -5Q6 0 -22 -4L-19 -26L-24 -46Z"
      : "M-14 -57Q-10 -69 3 -68Q21 -68 18 -46L14 -28L17 -4Q4 0 -18 -5L-15 -26Z";
    return group(
      a,
      r,
      dot(0, -4, 15, "#20365d") +
        path(body, blue) +
        path("M-14 -58Q-6 -31 -9 -21L4 -4L-16 -6L-14 -32Z", "#1c43c4") +
        path("M3 -49L14 -53L10 -48L3 -46Z", lime) +
        group([twist, -75], -r * 0.78, head(front)),
    );
  }
  function figure(key, t) {
    const p = tau * t,
      x = sin(p),
      rise = (1 - cos(p)) / 2,
      wide = ["step", "jack", "punch", "calf"].includes(key);
    let hip = [120, 136],
      r = 0,
      legs = ["", ""],
      arms = ["", ""],
      props = "",
      twist = 0;
    if (wide) {
      const wave = sin(p) ** 2,
        spread = key === "punch" ? 8 : 0,
        calf = key === "calf" ? rise * 8 : 0;
      hip = [
        120 + (key === "calf" ? 0 : x * (spread ? 7 : 12)),
        136 + wave * (spread ? 3 : 2) - calf,
      ];
      twist = key === "punch" ? x * 4 : 0;
      if (key === "step") hip = [120 + 31 * x, 136 + 2 * wave];
      if (key === "calf")
        props = path(
          "M45 129H193V134H45ZM52 134H58V242H52ZM180 134H186V242H180Z",
          "#92a6c1",
        );
      for (let i = 0; i < 2; i++) {
        let s = i * 2 - 1,
          open = max(0, s * x),
          foot = [
            120 +
              s *
                (15 +
                  spread +
                  (key === "step" || key === "jack" ? open * 31 : 0)),
            229 - calf,
          ];
        if (key === "step") {
          foot = [
            120 + s * (40 - 57 * max(0, -s * x)),
            229 - 4 * sin(Math.PI * max(0, -s * x)),
          ];
        }
        if (key === "punch") foot[1] -= 9 * open;
        const a = offset(hip, s * 11, 0),
          b = offset(
            a,
            (foot[0] - a[0]) * 0.5 + s * (1 + wave * 2),
            (foot[1] - a[1]) * 0.5,
          );
        legs[i] = leg(a, b, foot, calf * s * 0.055, false, true, s);
        let shoulder = offset(hip, s * 22, -54),
          elbow,
          hand;
        if (key === "punch") {
          const reach = max(0, -x * s);
          elbow = offset(shoulder, s * (5 - 25 * reach), 27 - 30 * reach);
          hand = offset(shoulder, -s * (10 + 40 * reach), -1 - 5 * reach);
        } else {
          const angle =
            -s *
            (key === "jack"
              ? 0.18 + wave * 2.52
              : 0.15 + (key === "step" ? open * 0.6 : 0));
          elbow = offset(shoulder, 0, 30, angle);
          hand = offset(
            elbow,
            0,
            27,
            angle + (key === "step" ? s * 1.14 : -s * 0.11),
          );
        }
        if (key === "calf") {
          hand = [120 + 41 * s, 128];
          elbow = joint(shoulder, hand, 32, 28, s);
        }
        arms[i] = arm(shoulder, elbow, hand, false, false);
      }
    } else if (key === "wall") {
      const angle = 0.23 + rise * 0.24;
      hip = [74 + 93 * sin(angle), 229 - 93 * cos(angle)];
      r = angle;
      props =
        path("M182 34H189V242H182Z", "#8ba2bc") +
        path("M176 241H201V244H176Z", "#728da9");
      for (let i = 0; i < 2; i++) {
        let a = offset(hip, i ? -3 : 4, 0),
          foot = [i ? 71 : 78, 229],
          b = offset(a, (foot[0] - a[0]) / 2, (foot[1] - a[1]) / 2);
        legs[i] = leg(a, b, foot, 0, !i);
        const sh = offset(hip, i ? -2 : 3, -55, r),
          hand = [179, i ? 88 : 78];
        if (key === "calf") {
          hand = [120 + 41 * s, 128];
          elbow = joint(shoulder, hand, 32, 28, s);
        }
        arms[i] = arm(sh, joint(sh, hand, 35, 34, 1), hand, !i, true);
      }
    } else {
      const squat = key === "squat",
        heel = key === "heel",
        jog = key === "jog",
        slow = key === "warm" || key === "cool";
      r = squat ? 0.04 + rise * 0.57 : jog ? 0.15 : 0.04;
      hip = squat
        ? [118 - 20 * rise, 136 + 18 * rise]
        : [108, 136 + (jog ? 3 : 2) * x * x];
      for (let i = 0; i < 2; i++) {
        const s = i * 2 - 1,
          lift = max(0, s * x),
          a = offset(hip, -s * 3, 0);
        let foot,
          b,
          angle = 0;
        if (squat) {
          foot = [118 - s * 3, 229];
          b = joint(a, foot, 47, 47, -1);
        } else if (heel) {
          const f = lift * lift;
          foot = [a[0] + 40 * f, 229 - 8 * f];
          angle = -0.57 * f;
          b = joint(a, foot, 47, 47, -1);
        } else {
          const amp = slow ? 0.48 : key === "knee" ? 1.3 : jog ? 1.08 : 0.85;
          b = offset(
            a,
            0,
            47,
            -(0.14 + lift * amp) + (jog ? 0.32 * s * cos(p) : 0),
          );
          angle = (jog ? 0.92 : 0.31) * lift;
          foot = offset(b, 0, 47, 0.14 + lift * (jog ? 0.98 : 0.08));
          if (foot[1] > 229 || lift === 0) {
            foot = [a[0], 229];
            b = joint(a, foot, 47, 47, -1);
          }
        }
        legs[i] = leg(a, b, foot, angle, !i);
        const sh = offset(hip, -s * 3, -55, r),
          swing = -s * x * (slow ? 0.37 : 0.76);
        let el = offset(sh, 0, 32, squat ? -0.2 - rise * 1.24 : 0.25 - swing);
        let hand = offset(
          el,
          0,
          28,
          squat ? -0.36 - rise * 1.27 : (slow ? -0.6 : -1.31) - swing,
        );
        if (key === "calf") {
          hand = [120 + 41 * s, 128];
          elbow = joint(shoulder, hand, 32, 28, s);
        }
        if (key === "knee") {
          const reach = max(0, -s * x);
          hand = offset(
            hand,
            (hip[0] + 40 - hand[0]) * reach,
            (hip[1] - 17 - hand[1]) * reach,
          );
          el = joint(sh, hand, 32, 28, 1);
        }
        arms[i] = arm(sh, el, hand, !i, false);
      }
    }
    return (
      props +
      (wide ? "" : arms[0]) +
      legs[0] +
      legs[1] +
      torso(hip, r, wide, twist) +
      (wide ? arms[0] : "") +
      arms[1]
    );
  }
  function hipFigure(key,beat){
    const a=window.skeleton(key,beat), side=key.startsWith("side");
    const point=p=>[120+112*(side?p[0]:p[2]),243-112*p[1]];
    const stroke=(points,width,color)=>'<polyline fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+color+'" stroke-width="'+width+'" points="'+points.map(p=>point(p).join(",")).join(" ")+'"/>';
    let svg=stroke([[-.34,0,.40],[-.34,1.05,.40],[.34,1.05,.40],[.34,0,.4]],5,"#b8cbd6");
    const legs=key.endsWith("L")?[a.R,a.L]:[a.L,a.R];
    for(const [i,b] of legs.entries()){
      svg+=stroke([b.hip,b.knee,b.ankle],13,i?"#cbff44":"#283545");
      svg+=stroke([b.ankle,[b.ankle[0],.01+b.ankle[1],b.ankle[2]+.12]],9,"#fafafa");
      svg+=stroke([b.shoulder,b.elbow,b.wrist],10,"#14222f");
    }
    const [x,y]=point(a.head);
    return svg+stroke([a.hip,a.chest],side?42:28,"#172332")+dot(x,y,15,"#dee8ed")+dot(x,y,10,"#324959");
  }
  let raf = 0,
    paused = false,
    last = 0;
  function pose(el, key) {
    pose.stop();
    if (!el) return;
    el.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="100%" height="100%" viewBox="0 0 240 260" style="display:block"><ellipse cx="120" cy="242" rx="86" ry="7" fill="#13284a" opacity=".09"/><ellipse cx="120" cy="242" rx="51" ry="4" fill="#13284a" opacity=".07"/><g/></svg>';
    const body = el.firstElementChild.lastElementChild,
      period =
        {
          march: 1180,
          step: 1950,
          knee: 1750,
          jack: 2400,
          punch: 1520,
          jog: 820,
          squat: 3400,
          wall: 3400,
          calf: 2650,
          heel: 2150,
          warm: 1570,
          cool: 1780,
        }[key] || 1500;
    let phase = key === "squat" || key === "wall" ? 0.39 : 0.21;
    paused = false;
    last = 0;
    const render = () => {
      body.innerHTML = hipMotion(key)?hipFigure(key,el.id==="coach"?window.moveBeat():performance.now()*8/6000):figure(key, phase);
    };
    render();
    function frame(now) {
      if (!body.isConnected) return;
      if (!last) last = now;
      if (!paused && now - last >= 32) {
        phase = (phase + min(now - last, 90) / period) % 1;
        last = now;
        render();
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  pose.pause = (value) => {
    paused = !!value;
    last = 0;
  };
  pose.stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  window.pose = pose;
})();
