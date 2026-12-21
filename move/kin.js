// Local metre coordinates. +Y up, +Z facing forward. One beat per indexed pulse.
(() => {
  const { sin, cos, sqrt, max, min, PI, hypot } = Math;
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const dot = (a, b) => a.reduce((v, u, i) => v + u * b[i], 0);
  const unit = (a) => a.map((v) => v / (hypot(...a) || 1));

  // Unit-height pulse, zero velocity at both boundaries.
  const pulse = (x) => (Math.abs(x) >= 1 ? 0 : cos((x * PI) / 2) ** 2);
  const smooth = (x) => x * x * (3 - 2 * x);
  // Clearance is measured below the shoe, not below the ankle.
  const floorY = (pitch) =>
    0.09 * cos(pitch) + (pitch >= 0 ? 0.17 : -0.07) * sin(pitch);
  function ik(a, b, pole, l, m) {
    const v = add(b, a, -1),
      d = hypot(...v),
      n = unit(v),
      along = (l * l - m * m + d * d) / (2 * d);
    const perp = unit(add(pole, n, -dot(n, pole)));
    return add(add(a, n, along), perp, sqrt(max(0, l * l - along * along)));
  }
  window.hipMotion=k=>/^(side|back)[LR]$/.test(k);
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
        { warm: 0.63, cool: 0.36, march: 1, jog: 1.42, punch: 0.55 }[k] || 1;
    let x = 0,
      y = 0.946,
      z = 0,
      lean = 0.035,
      yaw = 0,
      pelvis = 0,
      tilt = 0;
    const bend = 0.123 + 0.247 * cycle,
      angle = 0.42 * cycle,
      dz = 0.17 * (1 - cos(angle)) + 0.09 * sin(angle);
    if (wall) {
      y = 0.09 + 0.863 * cos(bend);
      z = 0.863 * sin(bend);
      lean = bend;
    }
    if (calf) {
      y += 0.17 * sin(angle) + 0.09 * (cos(angle) - 1);
      z = dz;
      lean = 0.03;
    }
    if (squat) {
      y -= 0.182 * cycle;
      z = -0.201 * cycle;
      lean = 0.03 + 0.55 * cycle;
    }
    if (quick) {
      // Counter-rotation begins just before the corresponding knee rises.
      tilt = 0.032 * cos(p - .21);
      x = 0.058 * cos(p + 0.11);
      y = 0.923 + 0.023 * cos(p - .16) ** 2;
      pelvis = 0.06 * power * cos(p - 0.12);
      yaw = -0.16 * power * cos(p + 0.06);
      if (jog) {
        lean = 0.11;
        x = 0.031 * phase;
        y = 0.902 + 0.045 * sin(p + 0.06) ** 2;
        pelvis = 0.078 * cos(p - 0.24);
        yaw = -0.143 * cos(p - 0.15);
      }
      if (k === "punch") {
        x = 0.053 * phase;
        yaw = 0.29 * cos(p + 0.12);
        pelvis = 0.117 * phase;
      }
    }
    if (heel) {
      y -= 0.043 * slow ** 2;
      x = 0.086 * slow;
      pelvis = 0.083 * slow;
      yaw = -0.094 * slow;
    }
    if (lift) {
      lean += 0.175 * slow ** 2;
      x = 0.094 * slow;
      y -= 0.016 * slow ** 2;
      yaw = -0.34 * slow;
      pelvis = 0.079 * slow;
      tilt = 0.031 * slow;
    }
    if (side) {
      // Arrive over the supporting foot before lifting the trailing foot.
      x = -0.242 * sin(p / 2) + 0.048 * cos(p / 2);
      y = 0.942 - 0.046 * slow ** 2;
      yaw = 0.095 * cos(p / 2);
      tilt = -0.034 * sin(p / 2);
    }
    if (jack) {
      x = 0.022 * slow;
      y = 0.944 - 0.061 * slow ** 4;
      tilt = 0.025 * slow;
    }
    const focus=hipMotion(k),leg=k.endsWith("L")?1:-1;
    const raise=smooth(min(1,cycle*1.16));
    if(focus){
      x=-leg*.086*smooth(min(1,cycle*3.2));
      y=.945;lean=.045;
    }
    const hip = [x, y, z],
      hipsAcross = [cos(pelvis), 0, -sin(pelvis)],
      across = [cos(yaw), 0, -sin(yaw)],
      spine = unit([
        sin(lean) * sin(yaw) + tilt,
        cos(lean),
        sin(lean) * cos(yaw),
      ]);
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
    // Soften the head bob and let the shoulder girdle follow the step.
    if (quick) head[1] -= .007 * cos(p-.32)**2;
    const out = { hip, chest, head };
    for (const s of [-1, 1]) {
      const u = max(0, -s * f),
        up = u * u;
      const h = add(hip, hipsAcross, s * 0.092),
        shoulder = add(chest, across, s * (window.profileModel==="f" ? .175 : .219));
      let a = [s * 0.105, 0.09, 0],
        pitch = 0;
      if (quick) {
        // Local beat b is zero at maximum lift. Swing and stance have
        // distinct durations. Feet do not translate during ground contact.
        const b = ((((beat + (s < 0 ? 1 : 0)) % 2) + 2) % 2) - 1;
        const width = jog ? 0.574 : 0.455;
        const swing = pulse(b / width);
        const rear = pulse((b + width * 0.39) / (width * 0.61));
        const reach = pulse((b - width * 0.36) / (width * 0.64));
        if (jog) {
          pitch = 0.51 * rear + 0.22 * swing;
          a[1] = floorY(pitch) + 0.132 * swing + 0.031 * rear;
          a[2] = -0.128 * rear + 0.084 * reach;
        } else {
          pitch = power * (0.18 * rear - 0.064 * reach);
          a[1] = floorY(pitch) + 0.121 * power * swing;
          a[2] = power * (0.052 * swing - 0.039 * rear + 0.031 * reach);
        }
      }
      if (side) {
        const v = max(0, s * sin(p / 2)),
          u = v * v,
          clear = 4 * u * (1 - u);
        pitch = 0.088 * clear;
        a = [
          s * (0.307 - 0.446 * u),
          floorY(pitch) + 0.041 * clear,
          0.015 * clear,
        ];
      }
      if (jack) {
        const dist = smooth(up),
          clear = 4 * dist * (1 - dist);
        pitch = 0.095 * clear;
        a = [
          s * (0.101 + 0.282 * dist),
          floorY(pitch) + 0.044 * clear,
          0.018 * clear,
        ];
      }
      if (lift) {
        const rise = smooth(up) * 0.56 + 0.44 * up;
        pitch = 0.3 * rise;
        a = [
          s * 0.109,
          0.09 + 0.48 * rise,
          0.338 * rise - 0.036 * 4 * rise * (1 - rise),
        ];
      }
      if (heel) {
        const tap = smooth(up),
          clear = 4 * tap * (1 - tap);
        pitch = -0.275 * tap;
        a = [s * 0.117, floorY(pitch) + 0.053 * clear, 0.284 * tap];
      }
      if (calf) {
        a = [s * 0.11, 0.09 + 0.17 * sin(angle) + 0.09 * (cos(angle) - 1), dz];
        pitch = angle;
      }
      if (squat) a = [s * 0.181, 0.09, 0];
      let knee = ik(
        h,
        a,
        [s * (squat ? 0.16 : side || jack ? 0.15 : 0.035), 0, 1],
        0.435,
        0.43,
      );
      if(focus && leg===s){
        const angle=(k.startsWith("side")?.50:.29)*raise;
        const reach=.855;
        const dx=k.startsWith("side")?s*sin(angle):0;
        const dz=k.startsWith("back")?-sin(angle):0;
        a=[h[0]+reach*dx,h[1]-reach*cos(angle),h[2]+reach*dz];
        knee=add(h,add(a,h,-1),.504);
        knee[2]+=.019;
      }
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
      else if (focus) wrist=[s*.20,1.085,.386];
      else if (calf) wrist = [s * 0.22, 1.1, 0.39];
      else if (k === "punch") {
        const press = max(0, -flow) ** 2;
        wrist = add(sh, [
          -s * (0.055 + 0.054 * press),
          -0.055 + 0.072 * press,
          0.229 + 0.333 * press,
        ]);
        pole = [s * 0.34, -1, -0.24];
      } else if (lift) {
        const tap = max(0, flow) ** 2,
          other = out[s > 0 ? "R" : "L"].knee;
        const aim = add(other, [s * 0.021, 0.08, 0.018]);
        wrist = add(sh, [s * 0.069, -0.439, 0.179]);
        wrist = add(wrist, add(aim, wrist, -1), tap);
        pole = [s * 0.74, -0.8, -0.26];
      } else {
        // Elbow swing leads the forearm slightly. Keep the back swing
        // within a comfortable shoulder range and the hands off the hips.
        const drive = s * cos(p - 0.085),
          lag = s * cos(p - 0.33);
        let a = -0.13 + drive * 0.48 * power,
          b = 0.91 + lag * 0.65 * power,
          spread = 0.18;
        if (jog) {
          a = -0.19 + drive * 0.74;
          b = 1.69 + lag * 0.78;
        }
        if (k === "cool" || k === "warm")
          ((b = 0.61 + lag * 0.74 * power),
            (a = -0.125 + drive * 0.65 * power));
        if (squat) {
          a = 0.07 + 1.22 * cycle;
          b = 0.35 + 1.26 * cycle;
          spread = 0.16 - 0.29 * cycle;
        }
        if (side) {
          a = -0.21 + s * sin(p / 2) * 0.24;
          b = 0.98 + s * sin(p / 2) * 0.39;
        }
        if (jack) {
          spread = 0.13 + 2.31 * slow ** 2;
          a = 0.035;
          b = 0.247;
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
        const crossBody = quick || heel ? 0.13 * max(0, flow) : 0;
        elbow = add(sh, armDir(a, spread), 0.305);
        wrist = add(
          elbow,
          armDir(b, jack ? spread + 0.16 : spread - 0.105 - crossBody),
          0.275,
        );
      }
      if (!elbow) {
        const delta = add(wrist, sh, -1),
          len = hypot(...delta);
        // Soft reach keeps a slight bend at the elbow without snapping
        // straight during the transition to the opposite knee.
        if (lift && len > 0.518) {
          const reach = 0.518 + 0.04 * Math.tanh((len - 0.518) / 0.04);
          wrist = add(sh, delta, reach / len);
        } else if (len > 0.579) wrist = add(sh, delta, 0.579 / len);
        elbow = ik(sh, wrist, pole, 0.305, 0.275);
      }
      limb.elbow = elbow;
      limb.wrist = wrist;
    }
    return out;
  };
})();
