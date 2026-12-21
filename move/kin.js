// Local metre coordinates. +Y up, +Z facing forward. One beat per indexed pulse.
(() => {
  const { sin, cos, sqrt, max, min, PI, hypot } = Math;
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const dot = (a, b) => a.reduce((v, u, i) => v + u * b[i], 0);
  const unit = (a) => a.map((v) => v / (hypot(...a) || 1));

  function ik(a, b, pole, l, m) {
    const v = add(b, a, -1),
      d = hypot(...v),
      n = unit(v),
      along = (l * l - m * m + d * d) / (2 * d);
    const perp = unit(add(pole, n, -dot(n, pole)));
    return add(add(a, n, along), perp, sqrt(max(0, l * l - along * along)));
  }
  window.skeleton = function (key, beat) {
    const p = beat * PI,
      phase = cos(p),
      slow = cos(p / 2),
      cycle = (1 - cos(p / 4)) / 2;
    const k = key,
      wall = k === "wall",
      calf = k === "calf",
      squat = k === "squat",
      jog = k === "jog",
      quick = ["march", "warm", "cool", "jog", "punch"].includes(k),
      lift = k === "knee",
      side = k === "step",
      jack = k === "jack",
      heel = k === "heel";
    const f = quick ? phase : slow,
      power =
        { warm: 0.46, cool: 0.3, march: 1, jog: 1.42, punch: 0.55 }[k] || 1;
    let x = 0,
      y = 0.938,
      z = 0,
      lean = 0.035,
      yaw = 0;
    const bend = 0.132 + 0.245 * cycle,
      angle = 0.42 * cycle,
      dz = 0.17 * (1 - cos(angle)) + 0.09 * sin(angle);
    if (wall) {
      y = 0.09 + 0.856 * cos(bend);
      z = 0.856 * sin(bend);
      lean = bend;
    }
    if (calf) {
      y += 0.17 * sin(angle) + 0.09 * (cos(angle) - 1);
      z = dz;
      lean = 0.03;
    }
    if (squat) {
      y -= 0.211 * cycle;
      z = -0.218 * cycle;
      lean = 0.03 + 0.55 * cycle;
    }
    if (quick) {
      x = 0.036 * phase;
      y = 0.922 + 0.018 * phase * phase;
      if (jog) {
        lean = 0.115;
        y = 0.903 + 0.05 * sin(p) ** 2;
      }
      yaw = phase * (k === "punch" ? 0.245 : -0.105 * power);
    }
    if (heel) {
      y -= 0.043 * slow * slow;
      x = 0.073 * slow;
    }
    if (lift) {
      lean += 0.19 * slow * slow;
      x = 0.082 * slow;
      y -= 0.023 * slow * slow;
      yaw = -0.38 * slow;
    }
    if (side) {
      x = -0.25 * sin(p / 2);
      y = 0.932 - 0.04 * slow * slow;
    }
    if (jack) {
      x = -0.103 * slow;
      y = 0.932 - 0.03 * slow * slow;
    }
    const hip = [x, y, z],
      forward = [sin(yaw), 0, cos(yaw)],
      across = [cos(yaw), 0, -sin(yaw)],
      spine = [sin(lean) * sin(yaw), cos(lean), sin(lean) * cos(yaw)];
    const chest = add(hip, spine, 0.5),
      head = add(
        chest,
        [
          sin(lean * 0.68) * sin(yaw),
          cos(lean * 0.68),
          sin(lean * 0.68) * cos(yaw),
        ],
        0.21,
      );
    const out = { hip, chest, head };
    for (const s of [-1, 1]) {
      const u = max(0, -s * f),
        up = u * u;
      const h = add(hip, [s * 0.092, 0, 0]),
        shoulder = add(chest, across, s * 0.184);
      let a = [s * 0.105, 0.09, 0],
        pitch = 0;
      if (quick) {
        a[1] += 0.146 * power * up;
        a[2] += up * (jog ? -0.16 : 0.045 * power);
        pitch = up * (jog ? 0.78 : 0.21);
        if (jog) {
          a[1] += 0.045 * sin(p) ** 6;
          a[2] += 0.085 * sin(p) * s * sin(p) ** 4;
        }
      }
      if (side) {
        let v = max(0, s * sin(p / 2));
        a = [
          s * (0.34 - 0.5 * v * v),
          0.09 + 0.054 * 4 * v * v * (1 - v * v),
          0,
        ];
      }
      if (jack)
        a = [s * (0.097 + 0.348 * up), 0.09 + 0.061 * 4 * up * (1 - up), 0];
      if (lift)
        ((a = [s * 0.109, 0.09 + 0.501 * up, 0.355 * up]), (pitch = 0.38 * up));
      if (heel) {
        pitch = -0.29 * up;
        a = [
          s * 0.117,
          0.09 * cos(pitch) - 0.07 * sin(pitch) + 0.044 * 4 * up * (1 - up),
          0.297 * up,
        ];
      }
      if (calf) {
        a = [s * 0.11, 0.09 + 0.17 * sin(angle) + 0.09 * (cos(angle) - 1), dz];
        pitch = angle;
      }
      if (squat) a = [s * 0.181, 0.09, 0];
      const knee = ik(h, a, [s * (squat ? 0.27 : 0.067), 0, 1], 0.435, 0.43);
      out[s > 0 ? "L" : "R"] = { hip: h, shoulder, knee, ankle: a, pitch };
    }
    for (const s of [-1, 1]) {
      const limb = out[s > 0 ? "L" : "R"],
        sh = limb.shoulder;
      let wrist,
        elbow,
        pole = [s * 0.57, -1, -0.66];
      const flow = s * f;
      if (wall)
        ((wrist = [s * 0.226, 1.384, 0.735]), (pole = [s * 0.61, -1, 0]));
      else if (calf) wrist = [s * 0.22, 1.1, 0.39];
      else if (k === "punch") {
        const press = max(0, -flow) ** 2;
        wrist = add(sh, [
          -s * (0.075 + 0.072 * press),
          -0.055 + 0.072 * press,
          0.191 + 0.356 * press,
        ]);
        pole = [s * 0.42, -1, -0.24];
      } else if (lift) {
        const tap = max(0, flow) ** 2,
          other = out[s > 0 ? "R" : "L"].knee;
        const aim = add(other, [s * 0.021, 0.058, 0]);
        wrist = add(sh, [s * 0.064, -0.432, 0.148]);
        wrist = add(wrist, add(aim, wrist, -1), tap);
        pole = [s * 0.74, -0.8, -0.26];
      } else {
        let a = -0.32 + flow * 0.54 * power,
          b = 0.87 + flow * 0.65 * power,
          spread = 0.095;
        if (jog) {
          a = -0.41 + flow * 0.82;
          b = 1.08 + flow * 0.92;
        }
        if (k === "cool" || k === "warm")
          ((b = 0.28 + flow * 0.29), (a = -0.12 + flow * 0.25));
        if (squat) {
          a = 0.03 + 1.35 * cycle;
          b = 0.29 + 1.33 * cycle;
          spread = 0.1 - 0.245 * cycle;
        }
        if (side) {
          a = -0.21 + s * sin(p / 2) * 0.24;
          b = 0.98 + s * sin(p / 2) * 0.39;
        }
        if (jack) {
          spread = 0.14 + 2.53 * slow * slow;
          a = 0.08;
          b = 0.25;
        }
        if (heel) {
          a = -0.24 + flow * 0.37;
          b = 0.45 + flow * 0.48;
        }
        const armDir = (r, phi) => [
          s * sin(phi) * cos(r),
          -cos(r) * cos(phi),
          sin(r),
        ];
        elbow = add(sh, armDir(a, spread), 0.305);
        wrist = add(
          elbow,
          armDir(b, jack ? spread + 0.12 : spread - 0.07),
          0.275,
        );
      }
      if (!elbow) {
        const delta = add(wrist, sh, -1),
          len = hypot(...delta);
        if (len > 0.579) wrist = add(sh, delta, 0.579 / len);
        elbow = ik(sh, wrist, pole, 0.305, 0.275);
      }
      limb.elbow = elbow;
      limb.wrist = wrist;
    }
    return out;
  };
})();
