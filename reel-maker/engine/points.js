const io = (x) => {
  x = cl(x);
  return x * x * (3 - 2 * x);
};
function wrap(s, w) {
  const o = [];
  let l = "";
  for (const k of s.split(" ")) {
    const n = l ? l + " " + k : k;
    if (l && g.measureText(n).width > w) {
      o.push(l);
      l = k;
    } else l = n;
  }
  o.push(l);
  return o;
}
function clock(x, y, R, min, a = 1, s = 1) {
  at(x, y, s, 0, a, () => {
    g.beginPath();
    g.arc(9, 11, R, 0, 7);
    g.fillStyle = C.navy;
    g.fill();
    g.beginPath();
    g.arc(0, 0, R, 0, 7);
    g.fillStyle = C.orange;
    g.fill();
    g.lineWidth = 7;
    g.strokeStyle = C.navy;
    g.stroke();
    g.beginPath();
    g.arc(0, 0, R * 0.8, 0, 7);
    g.fillStyle = C.white;
    g.fill();
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      line(
        [
          [Math.sin(t) * R * 0.68, -Math.cos(t) * R * 0.68],
          [Math.sin(t) * R * 0.73, -Math.cos(t) * R * 0.73],
        ],
        C.navy,
        6,
      );
    }
    const m = (min / 60) * 2 * Math.PI,
      h = (min / 720) * 2 * Math.PI;
    line(
      [
        [0, 0],
        [Math.sin(h) * R * 0.4, -Math.cos(h) * R * 0.4],
      ],
      C.navy,
      14,
    );
    line(
      [
        [0, 0],
        [Math.sin(m) * R * 0.6, -Math.cos(m) * R * 0.6],
      ],
      C.blue,
      9,
    );
    g.beginPath();
    g.arc(0, 0, 13, 0, 7);
    g.fillStyle = C.navy;
    g.fill();
  });
}
const hm = (m) => {
  m = Math.round(m);
  const h = Math.floor(m / 60);
  return `${((h + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")}`;
};
const CX = 540;
const CY = 800;
const cos = Math.cos;
const sp = (v, t0, k = 7, w = 12) => (v <= t0 ? 0 : 1 - Math.exp(-k * (v - t0)) * cos(w * (v - t0)));
function big(s, x, y, z, col, sh, a = "center") {
  tx(s, x + z * 0.035, y + z * 0.04, z, { a, w: 800, c: sh });
  tx(s, x, y, z, { a, w: 800, c: col });
}
function pill(s, x, y, k, { z = 44, f = C.white, c = C.navy, r = 0 } = {}) {
  at(x, y, pop(k), r, k * 3, () => {
    g.font = `700 ${z}px LF`;
    const w = g.measureText(s).width + z * 1.3,
      h = z * 1.75;
    rr(-w / 2 + 6, -h / 2 + 8, w, h, h / 2, C.navy);
    rr(-w / 2, -h / 2, w, h, h / 2, f, C.navy, 6);
    tx(s, 0, z * 0.35, z, { a: "center", w: 700, c });
  });
}
function dots(col, t) {
  g.fillStyle = col;
  const s = 90,
    o = (t * 9) % s;
  for (let x = -s + o; x < W + s; x += s)
    for (let y = -s + o; y < H + s; y += s) {
      g.beginPath();
      g.arc(x, y, 4, 0, 7);
      g.fill();
    }
}
function sun(col, t, n = 16) {
  g.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * PI) / n + t * 0.05;
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, 1700, a, a + PI / n);
    g.fill();
  }
}
function rise(...a) {
  g.save();
  g.beginPath();
  g.rect(-1300, -2000, 2600, 2000 + 470);
  g.clip();
  at(...a);
  g.restore();
}
function robot(x, y, s, { t = 0, look = 1 }) {
  at(x, y, s, 0, 1, () => {
    const bob = Math.sin(t * 2 + 1.5) * 4;
    const body = new Path2D("M-190 0C-190 -170 -120 -215 0 -215C120 -215 190 -170 190 0Z");
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = C.navy;
    g.save();
    g.translate(10, 10);
    g.fillStyle = C.navy;
    g.fill(body);
    g.restore();
    g.fillStyle = C.blue;
    g.fill(body);
    g.lineWidth = 9;
    g.stroke(body);
    {
      at(0, -75, 1, 0, 1, () => {
        g.strokeStyle = C.white;
        g.fillStyle = C.lime;
        g.lineWidth = 13;
        g.beginPath();
        g.arc(-28, 0, 27, 0, 7);
        g.stroke();
        for (const [a, b] of [
          [24, -30],
          [32, 0],
          [24, 30],
        ]) {
          line(
            [
              [-3, b * 0.45],
              [a, b],
            ],
            C.lime,
            7,
          );
          g.beginPath();
          g.arc(a + 6, b, 9, 0, 7);
          g.fill();
        }
      });
    }
    g.translate(0, bob);
    g.strokeStyle = C.navy;
    g.beginPath();
    g.arc(9, -331, 130, 0, 7);
    g.fillStyle = C.navy;
    g.fill();
    g.beginPath();
    g.arc(0, -340, 130, 0, 7);
    g.fillStyle = C.pink;
    g.fill();
    g.lineWidth = 9;
    g.stroke();
    {
      g.lineWidth = 20;
      g.beginPath();
      g.arc(0, -340, 142, Math.PI * 1.08, Math.PI * 1.92);
      g.stroke();
      for (const d of [-1, 1]) rr(d * 142 - 24, -375, 48, 82, 22, C.lime, C.navy, 8);
      g.lineWidth = 9;
      g.beginPath();
      g.moveTo(-140, -295);
      g.quadraticCurveTo(-125, -240, -62, -252);
      g.stroke();
      g.beginPath();
      g.arc(-56, -253, 11, 0, 7);
      g.fillStyle = C.navy;
      g.fill();
    }
    const X = look * 14,
      bl = (t * 0.31 + 0.6) % 1 < 0.035 ? 0.12 : 1,
      ey = -350;
    g.fillStyle = C.navy;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(X + d * 44, ey, 10, 15 * bl, 0, 0, 7);
      g.fill();
    }
    const my = -298;
    g.lineWidth = 8;

    g.beginPath();
    g.arc(X, my - 20, 30, Math.PI * 0.2, Math.PI * 0.8);
    g.stroke();
  });
}

function staff(k, x, y, s, { mood = 1, t = 0, look = 0 } = {}) {
  const M = k == "M";
  at(x, y, s, 0, 1, () => {
    const bob = sin(t * 2.2 + (M ? 1 : 0)) * 4,
      sk = M ? "#ffb26b" : C.sky;
    g.lineJoin = g.lineCap = "round";
    if (M) {
      const h = new Path2D(
        "M-150 -330C-170 -520 170 -520 150 -330C150 -250 185 -210 165 -140C120 -110 -120 -110 -165 -140C-185 -210 -150 -250 -150 -330Z",
      );
      g.save();
      g.translate(0, bob);
      g.fillStyle = "#24406e";
      g.fill(h);
      g.lineWidth = 9;
      g.strokeStyle = C.navy;
      g.stroke(h);
      g.restore();
    }
    const b = new Path2D("M-185 0C-185 -165 -120 -210 0 -210C120 -210 185 -165 185 0Z");
    g.save();
    g.translate(10, 8);
    g.fillStyle = C.navy;
    g.fill(b);
    g.restore();
    g.fillStyle = M ? "#57c7b6" : C.navy;
    g.fill(b);
    g.lineWidth = 9;
    g.strokeStyle = C.navy;
    g.stroke(b);
    if (!M) {
      const sh = new Path2D("M-62 -204L0 -20L62 -204Z");
      g.fillStyle = C.white;
      g.fill(sh);
      g.lineWidth = 7;
      g.stroke(sh);
      for (const d of [-1, 1]) {
        const l = new Path2D(`M${d * 62} -206L${d * 112} -150L${d * 70} -120L${d * 4} -14Z`);
        g.fillStyle = C.blue;
        g.fill(l);
        g.lineWidth = 7;
        g.stroke(l);
      }
      circ(112, -70, 17, C.lime, C.navy, 6);
    }
    g.translate(0, bob);
    circ(9, -331, 126, C.navy);
    circ(0, -340, 126, sk, C.navy, 9);
    if (M) {
      const f = new Path2D(
        "M-124 -360C-120 -480 -30 -490 10 -468C80 -490 130 -440 124 -360C80 -372 40 -400 14 -436C-20 -396 -70 -372 -124 -360Z",
      );
      g.fillStyle = "#24406e";
      g.fill(f);
      g.lineWidth = 9;
      g.stroke(f);
    } else {
      const f = new Path2D(
        "M-132 -350C-150 -500 -40 -510 0 -490C70 -520 150 -470 132 -350C120 -380 108 -396 92 -410C30 -396 -40 -400 -92 -414C-112 -396 -122 -374 -132 -350Z",
      );
      g.fillStyle = C.navy;
      g.fill(f);
    }
    const X = look * 16,
      ey = -336,
      bl = (t * 0.29 + (M ? 0.1 : 0.5)) % 1 < 0.035 ? 0.12 : 1;
    g.fillStyle = C.navy;
    g.strokeStyle = C.navy;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(X + d * 44, ey, 10, 15 * bl, 0, 0, 7);
      g.fill();
      if (mood < 0) {
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(X + d * 62, ey - 24);
        g.lineTo(X + d * 32, ey - 38);
        g.stroke();
      }
    }
    const my = -282;
    g.lineWidth = 8;

    g.beginPath();
    mood < 0 ? g.arc(X, my + 20, 24, PI * 1.2, PI * 1.8) : g.arc(X, my - 20, 28, PI * 0.2, PI * 0.8);
    g.stroke();
  });
}
const headline = (L, x, y, z, a = "center") =>
  L.forEach(([s, c], i) => {
    const Y = y + i * z * 0.98;
    g.font = `900 ${z}px LF`;
    g.textAlign = a;
    g.lineJoin = "round";
    g.lineWidth = z * 0.2;
    g.strokeStyle = C.navy;
    g.strokeText(s, x + z * 0.04, Y + z * 0.05);
    g.strokeText(s, x, Y);
    g.fillStyle = c;
    g.fillText(s, x, Y);
  });
const card = (w, h, f = C.white, r = 34) => {
  rr(-w / 2 + 12, -h / 2 + 14, w, h, r, C.navy);
  rr(-w / 2, -h / 2, w, h, r, f, C.navy, 9);
};
const csv = (s) =>
  (s || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const fz = (s, z, w, wt = 800) => {
  g.font = `${wt} ${z}px LF`;
  const m = g.measureText(s).width;
  return m > w ? (z * w) / m : z;
};
const HB = ["#ffd01f", "#ff8fd0", "#7fd8ff", "#c8f53c", "#ffa04d", "#b9a2ff"];
const BB = [C.tint, "#ffe6f4", "#e2f5ff", "#eefad0", "#fff0d9", "#ede6ff", C.canvas];
const HS = ["#ffdf55", "#ffa6da", "#9be2ff", "#d6fa66", "#ffb876", "#c9b7ff"];
let BT = null;
let PL = 0;
const T = (i, n) => BT.t0 + 0.25 + i * Math.max(0.3, (BT.t1 - BT.t0 - 0.9) / n);
function brand(x, y, z, box) {
  g.font = `800 ${z}px LF`;
  const s = BRAND.name,
    w = g.measureText(s).width;
  if (box) rr(x - w / 2 - 34, y - z * 0.95, w + 68, z * 1.9, z * 0.95, C.white, C.navy, 5);
  tx(s, x, y + z * 0.35, z, { a: "center", w: 800 });
}
function head(s, y, z = 136) {
  const L = s.split("/").map((x) => x.trim().toUpperCase()),
    k = Math.min(...L.map((l) => fz(l, z, 930, 900)));
  L.forEach((l, i) => headline([[l, i == L.length - 1 ? "#ff4b3e" : C.white]], 0, y + i * k * 1.02, k));
  return y + L.length * k;
}
function wrapc(s, x, y, z, w, o = {}) {
  g.font = `${o.w || 700} ${z}px LF`;
  const L = wrap(s, w);
  L.forEach((l, i) => tx(l, x, y + i * z * 1.2, z, { a: "center", w: 700, ...o }));
  return L.length;
}
function bubble(s, side, y, k, { z = 54, w = 740, col } = {}) {
  g.font = `700 ${z}px LF`;
  const L = wrap(s, w - z * 1.3),
    bw = Math.max(...L.map((l) => g.measureText(l).width)) + z * 1.4,
    h = L.length * z * 1.22 + z * 0.9;
  if (k > 0)
    at(side < 0 ? -370 : 480, y + h / 2, pop(k), 0, 1, () => {
      const X = side < 0 ? 0 : -bw;
      if (side < 0 && col) {
        circ(-66, 6, 48, C.navy);
        face(-70, 2, 46, col, 1);
      }
      rr(X + 9, -h / 2 + 11, bw, h, 40, C.navy);
      rr(X, -h / 2, bw, h, 40, side < 0 ? C.white : C.blue, C.navy, 7);
      L.forEach((l, i) =>
        tx(l, X + z * 0.7, -h / 2 + z * 1.25 + i * z * 1.22, z, { w: 700, c: side < 0 ? C.navy : C.white }),
      );
    });
  return h;
}
const cursor = (x, y, s = 1.4, a = 1) =>
  at(x, y, s, 0, a, () => {
    const p = new Path2D("M0 0L0 62L15 48L26 74L39 68L28 43L48 42Z");
    g.fillStyle = C.white;
    g.lineJoin = "round";
    g.lineWidth = 7;
    g.strokeStyle = C.navy;
    g.stroke(p);
    g.fill(p);
  });
function box(x, y, w, h, title, col, s = 1) {
  at(x, y, s, 0, 1, () => {
    card(w, h);
    rr(-w / 2, -h / 2, w, 92, 34, col, C.navy, 9);
    tx(title, 0, -h / 2 + 64, fz(title, 50, w - 50), { a: "center", w: 800 });
  });
}
function chip(s, x, y, k, f = C.white, z = 48, w) {
  g.font = `700 ${z}px LF`;
  w = w || g.measureText(s).width + z * 1.2;
  at(x, y, k, 0, 1, () => {
    rr(-w / 2 + 6, -z * 0.85 + 8, w, z * 1.7, 18, C.navy);
    rr(-w / 2, -z * 0.85, w, z * 1.7, 18, f, C.navy, 6);
    tx(s, 0, z * 0.35, fz(s, z, w - 20, 700), { a: "center", w: 700 });
  });
}
function agent(x, y, r, t, ring) {
  at(x, y, 1, 0, 1, () => {
    circ(8, 11, r, C.navy);
    g.save();
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.clip();
    g.fillStyle = C.blue;
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.translate(0, r * 0.68);
    g.scale(r / 270, r / 270);
    robot(0, 75, 1, { t, look: sin(t) });
    g.restore();
    circ(0, 0, r, null, ring || C.navy, 12);
  });
}
const PC = [C.pink, C.sky, C.yellow, C.lilac, C.orange, "#57c7b6"];
const X = {
  // openers
  big(t, u, [h, ic]) {
    sun(HS[PL], t);
    head(h, -470);
    const e = sp(u, -0.25, 7, 10);
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3 + t * 0.5;
      st(ic, cos(a) * 400, 170 + sin(a) * 330, 105, sin(t * 2 + i) * 0.2, 1, 0.95);
    }
    circ(12, 184, 235, C.navy);
    circ(0, 170, 235, C.white, C.navy, 12);
    st(ic, 0, 170, 300, sin(t * 3) * 0.09, 0.8 + 0.2 * e);
  },
  rain(t, u, [h, l]) {
    sun(HS[PL], t);
    head(h, -470);
    const L = csv(l);
    for (let i = 0; i < 9; i++) {
      const k = i < 3 ? 1 : cl((u - (i - 3) * 0.22) / 0.35),
        row = Math.floor(i / 3),
        x = ((i % 3) - 1) * 310 + (row % 2 ? 26 : -20),
        y = mix(-900, 440 - row * 190 + (i % 3) * 22, ease(k));
      if (k > 0)
        at(x, y, 1, (((i * 37) % 7) - 3) * 0.045, 1, () => {
          rr(-146 + 9, -74 + 11, 292, 148, 20, C.navy);
          rr(-146, -74, 292, 148, 20, PC[i % 6], C.navy, 8);
          line(
            [
              [-140, -66],
              [0, 10],
            ],
            C.navy,
            6,
          );
          line(
            [
              [140, -66],
              [0, 10],
            ],
            C.navy,
            6,
          );
          const s = L[i % L.length];
          rr(-118, 2, 236, 58, 14, C.white, C.navy, 5);
          tx(s, 0, 44, fz(s, 38, 215), { a: "center", w: 800 });
        });
    }
  },
  who(t, u, [h, s, m]) {
    sun(HS[PL], t);
    floor("#d9d5c8");
    head(h, -470);
    const md = m == "sad" ? -1 : 1;
    rise(0, 470, 1.25, 0, 1, () =>
      staff(VIDEO.n % 2 ? "M" : "K", 0, 0, 1, { mood: md, t, look: sin(t * 1.4) }),
    );
    if (s) {
      const z = 56;
      g.font = `700 ${z}px LF`;
      const L = wrap(s, 720),
        w = Math.max(...L.map((l) => g.measureText(l).width)) + 80,
        hh = L.length * z * 1.2 + 54;
      at(0, -175, pop(cl(u / 0.35 + 0.6)), sin(t * 2) * 0.012, 1, () => {
        const p = new Path2D(`M-30 ${hh / 2 - 6}L10 ${hh / 2 + 58}L50 ${hh / 2 - 6}Z`);
        rr(-w / 2 + 9, -hh / 2 + 12, w, hh, 40, C.navy);
        rr(-w / 2, -hh / 2, w, hh, 40, C.white, C.navy, 8);
        g.fillStyle = C.white;
        g.fill(p);
        g.lineWidth = 8;
        g.strokeStyle = C.navy;
        g.lineJoin = "round";
        g.stroke(p);
        g.fillRect(-32, hh / 2 - 14, 88, 12);
        L.forEach((l, i) => tx(l, 0, -hh / 2 + z * 1.15 + i * z * 1.2 + 4, z, { a: "center", w: 700 }));
      });
    }
  },
  crowd(t, u, [h, l]) {
    sun(HS[PL], t);
    head(h, -470);
    const L = csv(l);
    for (let i = 0; i < 6; i++) {
      const x = (i % 2 ? 1 : -1) * 245,
        y = -120 + Math.floor(i / 2) * 255,
        k = cl(0.55 + u * 1.6 - i * 0.22),
        s = L[i % L.length];
      circ(x + 7, y + 9, 82, C.navy);
      face(x, y, 80, PC[i], 1);
      if (k > 0)
        at(x, y + 112, pop(k), 0, 1, () => {
          const z = fz(s, 48, 400);
          g.font = `800 ${z}px LF`;
          const w = g.measureText(s).width + 48;
          rr(-w / 2 + 6, -40 + 8, w, 80, 30, C.navy);
          rr(-w / 2, -40, w, 80, 30, C.white, C.navy, 6);
          tx(s, 0, 17, z, { a: "center", w: 800 });
        });
    }
  },
  count(t, u, [h, n, l]) {
    sun(HS[PL], t);
    head(h, -470);
    const v = Math.round(mix(1, +n, ease(cl((u + 0.1) / 1.8))));
    at(0, 170, 1 + 0.03 * sin(t * 8) * (u < 1.8), 0, 1, () => {
      card(760, 470);
      tx(String(v), 0, 90, fz(n, 300, 660, 900), { a: "center", w: 900, c: C.blue });
      tx(l, 0, 185, fz(l, 64, 680), { a: "center", w: 700 });
    });
  },
  ring(t, u, [h, l]) {
    sun(HS[PL], t);
    head(h, -470);
    phone(0, 190, 1.45, { mode: "ring", name: l || "Customer", col: PC[VIDEO.n % 6], t });
  },
  // body
  log(t, u, [ti, l]) {
    const L = csv(l),
      n = L.length,
      rh = 170,
      h = 170 + n * rh,
      base = [9, 11, 14, 17, 21, 26];
    at(0, -20 - 900 * (1 - sp(u, 0, 6, 9)), 1, 0, 1, () => {
      card(960, h, C.white);
      rr(-480, -h / 2, 960, 130, 34, C.navy, C.navy, 9);
      tx(ti, 0, -h / 2 + 88, fz(ti, 66, 860), { a: "center", w: 800, c: C.white });
      line(
        [
          [-250, -h / 2 + 150],
          [-250, h / 2 - 20],
        ],
        C.mist,
        8,
      );
      L.forEach((s, i) => {
        const y = -h / 2 + 150 + rh * (i + 0.5),
          k = on(t, T(i, n), 0.3),
          bad = /expired|late|missing/i.test(s);
        if (k <= 0) return;
        at(-60 * (1 - k), 0, 1, 0, k, () => {
          tx("9:" + String(base[i]).padStart(2, "0"), -440, y + 18, 52, { w: 700, c: C.slate });
          circ(-250, y, 24, bad ? C.red : C.lime, C.navy, 7);
          tx(s, -205, y + 20, fz(s, 58, 650), { w: 700, c: bad ? C.red : C.navy });
        });
      });
    });
  },
  chat(t, u, a) {
    let y = -520,
      z = 54,
      H = a.map((s, i) => bubble(s, i % 2 ? 1 : -1, 0, 0, { z }));
    let tot = H.reduce((p, h) => p + h + 38, -38);
    if (tot > 1060) {
      z *= 1060 / tot;
      H = a.map((s) => bubble(s, 1, 0, 0, { z }));
      tot = H.reduce((p, h) => p + h + 38, -38);
    }
    y = -20 - tot / 2;
    a.forEach((s, i) => {
      bubble(s, i % 2 ? 1 : -1, y, on(t, T(i, a.length), 0.3), { z, col: PC[(VIDEO.n + i) % 6] });
      y += H[i] + 38;
    });
  },
  sort(t, u, [it, tm]) {
    const I = csv(it),
      M = csv(tm),
      n = M.length,
      w = 900 / n;
    agent(0, -130, 150, t, C.lime);
    M.forEach((m, i) => {
      const x = (i - (n - 1) / 2) * (w + 30);
      at(x, 400, 1, 0, 1, () => {
        rr(-w / 2 + 10, -120 + 13, w, 250, 28, C.navy);
        rr(-w / 2, -120, w, 250, 28, PC[(i + VIDEO.n) % 6], C.navy, 9);
        rr(-w / 2 + 20, -98, w - 40, 18, 9, C.navy);
        g.font = "800 50px LF";
        const two = m.includes(" ") && g.measureText(m).width > w - 40;
        if (two)
          wrapc(
            m,
            0,
            -26,
            Math.min(44, fz(m.split(" ").sort((a, b) => b.length - a.length)[0], 44, w - 40)),
            w - 40,
            { w: 800 },
          );
        else tx(m, 0, 0, fz(m, 50, w - 36), { a: "center", w: 800 });
      });
    });
    I.forEach((s, i) => {
      const t0 = T(i, I.length),
        q = (t - t0 + 0.1) / 0.95;
      if (q < 0) return;
      const j = i % n,
        x1 = (j - (n - 1) / 2) * (w + 30);
      if (q < 1) {
        const a = io(q * 2),
          b = io(q * 2 - 1);
        const x = b > 0 ? mix(0, x1, b) : 0,
          y = b > 0 ? mix(-130, 310, b) - sin(b * PI) * 90 : mix(-760, -130, a);
        chip(s, x, y, 1, C.white, 52);
      } else {
        st("check", x1 + w / 2 - 16, 290, 92, 0.1, pop(cl((q - 1) * 3)));
        chip(s, x1, 478, 1, C.white, 40, w - 50);
      }
    });
    pill("AI reads and sorts", 0, 70, sp(u, 0.1), { z: 50 });
  },
  copy(t, u, [A, B, it, mode]) {
    const I = csv(it),
      au = mode == "auto",
      e = sp(u, 0, 6, 9);
    box(0, -360 - 600 * (1 - e), 880, 400, A, PC[VIDEO.n % 6]);
    box(0, 300 + 700 * (1 - e), 880, 400, B, PC[(VIDEO.n + 2) % 6]);
    const per = au ? 0.7 : 1.35;
    I.forEach((s, i) => {
      const x = (i - (I.length - 1) / 2) * (840 / I.length),
        t0 = BT.t0 + 0.5 + i * per,
        q = io((t - t0) / (au ? 0.6 : 1.05)),
        w = 840 / I.length - 26;
      chip(s, x, -310, e, q > 0 && au ? C.mist : C.white, 46, w);
      if (q > 0) {
        chip(s, x + (au ? 0 : sin(q * PI) * 40), mix(-310, 350, q), 1, au ? C.lime : C.yellow, 46, w);
        if (q >= 1 && au) st("check", x + w / 2 - 6, 300, 72, 0.1, pop(cl((t - t0 - 0.6) * 4)));
        if (!au && q < 1) cursor(x + 40, mix(-310, 350, q) + 10, 1.5);
      }
    });
    au
      ? pill("Done by the system", 0, -28, sp(u, 0.3), { z: 54, f: C.lime })
      : pill("Copy. Paste. Again.", 0, -28, sp(u, 0.3), { z: 54, f: C.white, r: sin(t * 7) * 0.015 });
  },
  list(t, u, [ti, l, sty]) {
    const L = csv(l),
      n = L.length,
      rh = Math.min(170, 760 / n),
      h = 150 + n * rh + 30;
    at(0, -20 - 900 * (1 - sp(u, 0, 6, 9)), 1, 0, 1, () => {
      card(940, h);
      rr(-470, -h / 2, 940, 130, 34, PC[VIDEO.n % 6], C.navy, 9);
      tx(ti, 0, -h / 2 + 88, fz(ti, 66, 860), { a: "center", w: 800 });
      L.forEach((s, i) => {
        const y = -h / 2 + 150 + rh * (i + 0.5),
          k = on(t, T(i, n), 0.3);
        at(-385, y, pop(k), 0, 1, () => {
          if (sty == "cross") {
            circ(0, 0, 42, C.red, C.navy, 7);
            line(
              [
                [-15, -15],
                [15, 15],
              ],
              C.white,
              10,
            );
            line(
              [
                [15, -15],
                [-15, 15],
              ],
              C.white,
              10,
            );
          } else if (sty == "num") {
            circ(0, 0, 46, C.yellow, C.navy, 7);
            tx(String(i + 1), 0, 20, 56, { a: "center", w: 800 });
          } else st("check", 0, 0, 98);
        });
        tx(s, -310, y + 20, fz(s, 60, 740), { w: 700, c: k > 0 ? C.navy : "#c9c7bf" });
      });
    });
  },
  vs(t, u, [a, al, b, bl, nt]) {
    [
      [a, al, nt ? C.sky : C.grey, -310, 0],
      [b, bl, C.lime, 270, 1],
    ].forEach(([ti, l, col, y, j]) => {
      const L = csv(l),
        t0 = j ? T(1, 2) : BT.t0,
        k = sp(t, t0 - 0.1, 6, 9);
      if (j && t < t0 - 0.1) return;
      at((j ? 1 : -1) * 1000 * (1 - k), y, 1, j ? 0.0 : -0.01, 1, () => {
        const h = 130 + L.length * 96 + 20;
        card(920, h);
        rr(-460, -h / 2, 920, 112, 34, col, C.navy, 9);
        tx(ti, 0, -h / 2 + 78, fz(ti, 60, 840), { a: "center", w: 800 });
        L.forEach((s, i) => {
          const yy = -h / 2 + 130 + 96 * (i + 0.5);
          if (j || nt) st("check", -385, yy, 80);
          else {
            line(
              [
                [-405, yy - 18],
                [-369, yy + 18],
              ],
              C.red,
              14,
            );
            line(
              [
                [-369, yy - 18],
                [-405, yy + 18],
              ],
              C.red,
              14,
            );
          }
          tx(s, -310, yy + 19, fz(s, 54, 730), { w: 700 });
        });
      });
    });
  },
  flow(t, u, [l]) {
    const L = csv(l).map((s) => s.split(":")),
      n = L.length,
      dy = Math.min(290, 1080 / n),
      y0 = -20 - (dy * (n - 1)) / 2;
    for (let i = 0; i < n - 1; i++)
      line(
        [
          [-300, y0 + i * dy],
          [-300, y0 + (i + 1) * dy],
        ],
        C.navy,
        16,
        io((t - T(i + 1, n) + 0.35) / 0.35),
      );
    L.forEach(([ic, s], i) => {
      const k = sp(t, T(i, n) - 0.05, 7, 10);
      if (t < T(i, n) - 0.05) return;
      at(0, y0 + i * dy, k, 0, 1, () => {
        rr(-210 + 10, -85 + 12, 690, 170, 34, C.navy);
        rr(-210, -85, 690, 170, 34, C.white, C.navy, 8);
        circ(-300 + 7, 9, 104, C.navy);
        circ(-300, 0, 104, PC[(i + VIDEO.n) % 6], C.navy, 9);
        st(ic, -300, 0, 130, sin(t * 3 + i) * 0.05);
        let z = fz(s, 56, 570);
        if (z < 46) {
          z = 50;
          g.font = `800 ${z}px LF`;
          const w = wrap(s, 570);
          w.forEach((l, i) => tx(l, -160, (i - (w.length - 1) / 2) * z * 1.14 + z * 0.35, z, { w: 800 }));
        } else tx(s, -160, 20, z, { w: 800 });
      });
    });
  },
  team(t, u, [q, l, same]) {
    const L = csv(l);
    at(0, -500 - 500 * (1 - sp(u, 0, 6, 9)), 1, 0, 1, () => {
      const z = fz(q, 58, 820);
      card(920, 150, C.white);
      tx(q, 0, 20, z, { a: "center", w: 800 });
    });
    for (let i = 0; i < 6; i++) {
      const x = (i % 2 ? 1 : -1) * 245,
        y = -270 + Math.floor(i / 2) * 275,
        k = on(t, BT.t0 + 0.35 + i * 0.16, 0.3),
        s = same ? L[0] : L[i % L.length];
      circ(x + 7, y + 9, 80, C.navy);
      face(x, y, 78, PC[i], 1);
      if (k > 0)
        at(x, y + 118, pop(k), 0, 1, () => {
          rr(-215 + 6, -46 + 8, 430, 92, 30, C.navy);
          rr(-215, -46, 430, 92, 30, same ? C.lime : PC[(i * 5 + 1) % 6], C.navy, 6);
          tx(s, 0, 18, fz(s, 50, 390), { a: "center", w: 800 });
        });
    }
  },
  phone(t, u, [nm, mode, l]) {
    const m = t > mix(BT.t0, BT.t1, 0.45);
    floor("#d9d5c8");
    phone(0, -60, 1.6, {
      mode: m ? (mode == "ok" ? "ok" : "missed") : "ring",
      name: nm,
      col: PC[VIDEO.n % 6],
      t,
    });
    if (m && l)
      pill(l, 0, 470, on(t, mix(BT.t0, BT.t1, 0.45), 0.3), {
        z: fz(l, 62, 760),
        f: mode == "ok" ? C.lime : C.red,
        c: mode == "ok" ? C.navy : C.white,
      });
  },
  approve(t, u, [ti, l, b, d]) {
    const ts = mix(BT.t0, BT.t1, 0.62),
      ok = t > ts,
      L = csv(l),
      h = 330 + L.length * 100;
    at(0, -30 + 900 * (1 - sp(u, 0, 6, 9)), 1, 0, 1, () => {
      card(940, h);
      tx(ti, -410, -h / 2 + 100, fz(ti, 66, 800), { w: 800 });
      line(
        [
          [-420, -h / 2 + 135],
          [420, -h / 2 + 135],
        ],
        C.navy,
        6,
      );
      L.forEach((s, i) => {
        rr(-410, -h / 2 + 165 + i * 100, 820, 80, 20, C.mist);
        tx(s, -380, -h / 2 + 220 + i * 100, fz(s, 50, 760), { w: 600 });
      });
      const pr = ok && t < ts + 0.18 ? 0.94 : 1;
      at(0, h / 2 - 95, pr, 0, 1, () => {
        rr(-400, -54, 800, 130, 65, C.navy);
        rr(-400, -66, 800, 130, 65, ok ? C.green : C.blue);
        const s = ok ? d : b;
        tx(s, 0, 20, fz(s, 60, 740), { a: "center", w: 700, c: C.white });
      });
      if (ok) st("check", 440, -h / 2 + 10, 170, 0.12, pop(on(t, ts)));
      const q = io((t - ts + 0.75) / 0.65);
      if (q > 0) cursor(mix(420, 60, q), mix(h / 2 + 180, h / 2 - 90, q), 1.6, 1 - on(t, ts + 0.5, 0.2));
    });
  },
  search(t, u, [q, a, s]) {
    const k = cl((u - 0.15) / 1.1);
    at(0, -420, sp(u, 0, 6, 9), 0, 1, () => {
      rr(-470 + 9, -70 + 12, 940, 140, 70, C.navy);
      rr(-470, -70, 940, 140, 70, C.white, C.navy, 9);
      circ(-395, -6, 24, null, C.navy, 10);
      line(
        [
          [-378, 12],
          [-360, 32],
        ],
        C.navy,
        10,
      );
      tx(q.slice(0, Math.ceil(q.length * k)), -330, 20, fz(q, 54, 740), { w: 600 });
    });
    const t0 = Math.max(BT.t0 + 1.4, T(1, 2));
    if (t > t0)
      at(0, 70, sp(t, t0, 6, 9), 0, 1, () => {
        const z = 64;
        g.font = `700 ${z}px LF`;
        const L = wrap(a, 800),
          h = L.length * z * 1.25 + 260;
        card(940, h, C.white);
        tx("Answer", -410, -h / 2 + 82, 44, { w: 700, c: C.slate });
        L.forEach((l, i) => tx(l, -410, -h / 2 + 165 + i * z * 1.25, z, { w: 700 }));
        rr(-410, h / 2 - 112, 820, 78, 24, C.lime, C.navy, 6);
        st("file", -360, h / 2 - 73, 60);
        const o = "From: " + s;
        tx(o, -310, h / 2 - 56, fz(o, 44, 690), { w: 700 });
      });
  },
  mask(t, u, [l]) {
    const L = csv(l).map((s) => s.split(":")),
      n = L.length;
    at(0, -20, sp(u, 0, 6, 9), 0, 1, () => {
      const h = 130 + n * 150;
      card(940, h);
      L.forEach(([a, b], i) => {
        const y = -h / 2 + 90 + i * 150,
          k = io((t - mix(BT.t0, BT.t1, 0.35) - i * 0.3) / 0.45) * (a != "Problem");
        tx(a, -410, y + 10, 46, { w: 600, c: C.slate });
        tx(b, -410, y + 72, fz(b, 60, 800), { w: 800 });
        if (k > 0) rr(-420, y + 18, 840 * k, 70, 16, C.navy);
      });
    });
    st("shield", 400, -330, 250, sin(t * 3) * 0.05, sp(t, mix(BT.t0, BT.t1, 0.45)));
  },
  clock(t, u, [a, b, l]) {
    const q = io((u - 0.2) / (BT.t1 - BT.t0 - 0.6)),
      m = mix(+a, +b, q),
      op = BT === VIDEO.beats[0];
    if (op) {
      sun(HS[PL], t);
      const w = l.split(" "),
        h = Math.ceil(w.length / 2);
      head(w.slice(0, h).join(" ") + "/" + w.slice(h).join(" "), -470);
      clock(0, 90, 290, m);
      chip(hm(m), 0, 470, 1, C.white, 96);
      return;
    }
    clock(0, -100, 330, m);
    chip(hm(m), 0, 330, 1, C.white, 96);
    if (l) pill(l, 0, 490, on(t, mix(BT.t0, BT.t1, 0.4), 0.3), { z: fz(l, 56, 760), f: C.yellow });
  },
  say(t, u, [w, s]) {
    sun("rgba(255,255,255,.55)", t);
    floor("#d9d5c8");
    const z = 60;
    g.font = `700 ${z}px LF`;
    const L = wrap(s, 760),
      bw = Math.max(...L.map((l) => g.measureText(l).width)) + 90,
      h = L.length * z * 1.22 + 60;
    const e = sp(u, 0, 5, 9);
    rise(0, 470 + 500 * (1 - e), 1.3, 0, 1, () =>
      w == "R"
        ? robot(0, 0, 1, { t, look: sin(t) })
        : staff(w[0], 0, 0, 1, { mood: w[1] == "-" ? -1 : 1, t, look: sin(t * 1.3) }),
    );
    at(0, -250 - h / 2 + 40, pop(on(t, BT.t0 + 0.25, 0.35)), 0, 1, () => {
      rr(-bw / 2 + 10, -h / 2 + 13, bw, h, 44, C.navy);
      const p = new Path2D(`M-30 ${h / 2 - 8}L10 ${h / 2 + 56}L50 ${h / 2 - 8}Z`);
      rr(-bw / 2, -h / 2, bw, h, 44, C.white, C.navy, 8);
      g.fillStyle = C.white;
      g.fill(p);
      g.lineWidth = 8;
      g.lineJoin = "round";
      g.stroke(p);
      g.fillRect(-32, h / 2 - 16, 88, 14);
      L.forEach((l, i) => tx(l, 0, -h / 2 + z * 1.2 + i * z * 1.22 + 4, z, { a: "center", w: 700 }));
    });
  },
  strike(t, u, [a, b]) {
    const q = io((t - mix(BT.t0, BT.t1, 0.3)) / 0.4),
      t1 = mix(BT.t0, BT.t1, 0.45);
    const f = (s, y, c, bg, k, r, x) => {
      const z = 78;
      g.font = `800 ${z}px LF`;
      const L = wrap(s, 800),
        h = L.length * z * 1.2 + 90;
      at(0, y, k, r, 1, () => {
        card(920, h, bg);
        L.forEach((l, i) => {
          const Y = -h / 2 + 45 + z * 0.95 + i * z * 1.2;
          tx(l, 0, Y, z, { a: "center", w: 800, c });
          if (x) {
            g.font = `800 ${z}px LF`;
            const w = g.measureText(l).width;
            if (q > 0)
              line(
                [
                  [-w / 2 - 14, Y - 26],
                  [w / 2 + 14, Y - 26],
                ],
                C.red,
                15,
                q,
              );
          }
        });
      });
    };
    f(a, -280, C.slate, C.white, sp(u, 0, 6, 9), -0.015, 1);
    if (t > t1) f(b, 200, C.navy, C.lime, sp(t, t1, 6, 9), 0.015);
  },
  icon(t, u, [ic, l]) {
    sun("rgba(255,255,255,.55)", t);
    const e = sp(u, 0, 6, 9);
    circ(12, -86, 300 * e, C.navy);
    circ(0, -100, 300 * e, PC[(VIDEO.n + 1) % 6], C.navy, 12);
    st(ic, 0, -100, 400, sin(t * 2.6) * 0.07, e);
    if (l) {
      const z = fz(l, 76, 800);
      pill(l, 0, 360, on(t, BT.t0 + 0.4, 0.35), { z, f: C.white });
    }
  },
  cta(t, u, [s]) {
    const z = 94,
      L = (s || "").split("/").map((x) => x.trim()),
      k = Math.min(z, ...L.map((l) => fz(l, z, 930)));
    L.forEach((l, i) =>
      at(0, -360 + i * k * 1.25, pop(cl(u / 0.3 + 0.35 - i * 0.25)), 0, 1, () =>
        tx(l, 0, 0, k, { a: "center", w: 800, c: i == L.length - 1 ? C.blue : C.navy }),
      ),
    );
    at(0, 40, 1, 0, on(u, 0.5, 0.4), () => {
      brand(0, 0, 86);
      tx(BRAND.site, 0, 92, 50, { a: "center", w: 600, c: C.slate });
    });
    const kk = sp(u, 0.75),
      pr = Math.max(0, sin((u - 0.75) * 3.4)) ** 10;
    at(0, 300, kk * (1 - pr * 0.05), 0, 1, () => {
      rr(-400, -76, 800, 176, 88, C.navy);
      rr(-400, -90, 800, 176, 88, C.blue);
      tx(BUTTON, 0, 30, fz(BUTTON, 92, 700), { a: "center", w: 700, c: C.white });
    });
  },
};
const HK = ["big", "rain", "who", "crowd", "count", "ring"];
const TRS = ["up", "push", "iris", "back"];
const Q = VIDEO.beats.map((b, i) => ({
  b,
  pl: (VIDEO.n + i * 2) % 6,
  t: i ? b.t0 - 0.35 : 0,
  bg:
    HK.includes(b.k) || (!i && b.k == "clock")
      ? HB[(VIDEO.n + i * 2) % 6]
      : b.k == "cta"
        ? C.canvas
        : BB[(VIDEO.n + i * 2) % BB.length],
  tr: TRS[(VIDEO.n + i) % 4],
}));
const BUTTON = VIDEO.button || BRAND.button;
const TR = 0.45;
function paint(i, t) {
  const q = Q[i];
  g.fillStyle = q.bg;
  g.fillRect(-2, -2, W + 4, H + 4);
  if (![C.blue, C.yellow].includes(q.bg)) dots("rgba(11,31,58,.07)", t);
  g.save();
  g.translate(CX, CY);
  BT = q.b;
  PL = q.pl;
  X[q.b.k](t, t - q.t, q.b.a);
  g.restore();
}
const caps = VIDEO.lines.flatMap((l) =>
  l.c.map(([a, x], i) => ({ w: l.w, a: l.a + a, b: l.a + (l.c[i + 1]?.[0] ?? l.b - l.a), x })),
);
function caption(t) {
  const k = caps.findLast((k) => t >= k.a - 0.06);
  if (!k || t > k.b + 0.3) return;
  const z = 68;
  g.font = `600 ${z}px NR`;
  let R = wrap(k.x, 880);
  for (let m = 860; m > 200; m -= 20) {
    const r = wrap(k.x, m);
    if (r.length > R.length || r.some((l) => g.measureText(l).width > m)) break;
    R = r;
  }
  const lh = z * 1.2;
  const w = Math.max(...R.map((r) => g.measureText(r).width + 80)),
    h = R.length * lh + 44,
    cy = 1505,
    e = ease(on(t, k.a - 0.06, 0.18));
  at(W / 2, cy + 14 * (1 - e), 1, 0, e, () => {
    rr(-w / 2, -h / 2, w, h, 30, C.navy);
    let n = 0;
    const p = cl((t - k.a) / (k.b - k.a - 0.1)) * k.x.length;
    R.forEach((r, j) => {
      g.font = `600 ${z}px NR`;
      let x = -g.measureText(r).width / 2;
      for (const o of r.split(" ")) {
        g.textAlign = "left";
        g.fillStyle = n <= p ? (/^[A-Z]{2,}|\d/.test(o) ? C.yellow : C.white) : "#7f93b5";
        g.fillText(o, x, -h / 2 + 22 + j * lh + z * 0.86);
        x += g.measureText(o + " ").width;
        n += o.length + 1;
      }
    });
  });
}
function draw(t) {
  let i = Q.findLastIndex((q) => t >= q.t);
  if (i < 0) i = 0;
  const q = Q[i],
    p = i ? cl((t - q.t) / TR) : 1,
    e = io(p);
  if (p < 1) {
    if (q.tr == "iris") {
      const r = ease(p) * Math.hypot(W, H) * 0.75;
      paint(i - 1, t);
      g.save();
      g.beginPath();
      g.arc(CX, CY, r, 0, 7);
      g.clip();
      paint(i, t);
      g.restore();
      g.beginPath();
      g.arc(CX, CY, r, 0, 7);
      g.lineWidth = 16;
      g.strokeStyle = C.navy;
      g.stroke();
    } else {
      const [dx, dy] = q.tr == "push" ? [W, 0] : q.tr == "back" ? [-W, 0] : [0, H];
      for (const [j, o] of [
        [i - 1, -e],
        [i, 1 - e],
      ]) {
        g.save();
        g.beginPath();
        g.translate(dx * o, dy * o);
        g.rect(0, 0, W, H);
        g.clip();
        paint(j, t);
        g.restore();
      }
    }
  } else paint(i, t);
  if (q.b.k != "cta") brand(W / 2, 134, 46, 1);
  caption(t);
}
