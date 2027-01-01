const PAL = [C.pink, C.yellow, C.sky, C.lime, C.orange, C.lilac];
const G = 1500;
const SX = [270, 810];
const SW = 470;
const FH = 505;
const UH = 215;
const WALL = ["#ffd9a0", "#bfe6ff"];
const SKIN = ["#ffb26b", "#ffb0dc"];
const SHIRT = [C.red, C.blue];
const DK = "#24406e";
const PH = VIDEO.phone;
let T0 = 0;
const ST = VIDEO.stages.map((s) => {
  const o = { ...s, a: T0 };
  T0 += s.d;
  return o;
});
const FIN = T0;
const N = (s, k) => s[k] || (k == "floors" ? 1 : 0);
const val = (j, k, t) => {
  const i = ST.findLastIndex((s) => t >= s.a),
    I = Math.max(0, i),
    s = ST[I],
    p = ST[Math.max(0, I - 1)],
    S = "LR"[j];
  return mix(N(p[S], k), N(s[S], k), I ? cl((t - s.a - 0.12) / (k == "floors" ? 0.75 : 0.55)) : 1);
};
const cur = (t) =>
  ST[
    Math.max(
      0,
      ST.findLastIndex((s) => t >= s.a),
    )
  ];
function out(s, x, y, z, c, o = {}) {
  g.font = `900 ${z}px LF`;
  g.textAlign = o.a || "center";
  g.lineJoin = "round";
  g.lineWidth = z * 0.24;
  g.strokeStyle = C.navy;
  g.strokeText(s, x, y + z * 0.05);
  g.strokeText(s, x, y);
  g.fillStyle = c;
  g.fillText(s, x, y);
}
const fit = (s, z, w) => {
  g.font = `900 ${z}px LF`;
  const m = g.measureText(s).width;
  return m > w ? (z * w) / m : z;
};
function arm(x1, y1, x2, y2, bx, by, col, sk) {
  for (const [c, z] of [
    [C.navy, 38],
    [col, 25],
  ]) {
    g.beginPath();
    g.moveTo(x1, y1);
    g.quadraticCurveTo(bx, by, x2, y2);
    g.lineCap = "round";
    g.lineWidth = z;
    g.strokeStyle = c;
    g.stroke();
  }
  circ(x2, y2, 17, sk, C.navy, 6);
}
function fig(j, x, y, s, pose, t, { legs = 1, dir = j ? -1 : 1, mood } = {}) {
  const sk = SKIN[j],
    sh = SHIRT[j],
    m = mood ?? ({ shrug: -1 }[pose] || 1),
    b =
      Math.abs(sin(t * ({ cheer: 6, laugh: 9, type: 0 }[pose] ?? 2.2))) *
      ({ cheer: 14, laugh: 7 }[pose] ?? 3);
  at(x, y, s, 0, 1, () => {
    g.lineCap = g.lineJoin = "round";
    if (legs) {
      const w = pose == "walk" ? sin(t * 11) * 24 : 0;
      for (const d of [-1, 1])
        for (const [c, z] of [
          [C.navy, 40],
          ["#3d4a63", 26],
        ]) {
          g.beginPath();
          g.moveTo(d * 22, -100);
          g.lineTo(d * 24 + d * w, -14);
          g.lineWidth = z;
          g.strokeStyle = c;
          g.stroke();
        }
      for (const d of [-1, 1]) rr(d * 24 + d * w - 22 + dir * 6, -22, 46, 22, 10, C.navy);
    }
    g.translate(0, -b);
    if (pose == "lounge") {
      g.translate(0, -80);
      g.rotate(-0.42 * dir);
      g.translate(0, 80);
    }
    if (j) {
      const h = new Path2D(
        "M-60 -262C-74 -342 74 -342 60 -262C62 -224 74 -206 64 -178C44 -166 -44 -166 -64 -178C-74 -206 -62 -224 -60 -262Z",
      );
      g.fillStyle = DK;
      g.fill(h);
      g.lineWidth = 7;
      g.strokeStyle = C.navy;
      g.stroke(h);
    }
    const A = {
      stand: [
        [-72, -104],
        [72, -104],
      ],
      type: [
        [-42 + sin(t * 17) * 7, -128],
        [42 - sin(t * 19) * 7, -128],
      ],
      check: [
        [-70, -112],
        [88, -226],
      ],
      phone: [
        [-70, -106],
        [58, -252],
      ],
      shrug: [
        [-96, -168],
        [96, -168],
      ],
      cheer: [
        [-88, -318],
        [88, -318],
      ],
      laugh: [
        [-20, -132],
        [dir * 122, -214],
      ],
      walk: [
        [-60 + sin(t * 11) * 20, -108],
        [60 + sin(t * 11) * 20, -108],
      ],
      shake: [
        [-dir * 70, -106],
        [dir * 112, -150],
      ],
      lounge: [
        [-46, -296],
        [46, -296],
      ],
    }[pose] || [
      [-72, -104],
      [72, -104],
    ];
    const back = pose == "lounge",
      arms = () => {
        for (const [i, d] of [
          [0, -1],
          [1, 1],
        ]) {
          const D = pose == "shake" ? (i ? dir : -dir) : d,
            [X, Y] = pose == "laugh" && dir < 0 ? A[i].map((v, k) => (k ? v : -v)) : A[i];
          const up = Y < -200;
          arm(D * 44, -186, X, Y, up ? D * 108 : D * 84, up ? -196 : -140, sh, sk);
        }
      };
    if (back) arms();
    rr(-54 + 6, -208 + 8, 108, 126, 38, C.navy);
    rr(-54, -208, 108, 126, 38, sh, C.navy, 8);
    circ(5, -256, 56, C.navy);
    circ(0, -262, 56, sk, C.navy, 8);
    const h = j
      ? new Path2D(
          "M-56 -268C-54 -326 -10 -330 6 -318C40 -328 60 -304 56 -268C34 -274 18 -286 6 -304C-10 -286 -32 -274 -56 -268Z",
        )
      : new Path2D(
          "M-58 -266C-66 -334 -18 -338 0 -328C32 -342 68 -322 58 -266C50 -282 44 -290 36 -296C12 -288 -18 -290 -40 -298C-50 -290 -54 -280 -58 -266Z",
        );
    g.fillStyle = DK;
    g.fill(h);
    g.lineWidth = 6;
    g.strokeStyle = C.navy;
    g.stroke(h);
    const bl = (t * 0.31 + j * 0.4) % 1 < 0.035 ? 0.12 : 1,
      X = dir * 6;
    g.fillStyle = g.strokeStyle = C.navy;
    if (pose == "laugh" || pose == "cheer") {
      g.lineWidth = 6;
      for (const d of [-1, 1]) {
        g.beginPath();
        g.arc(X + d * 19, -256, 8, PI * 1.1, PI * 1.9);
        g.stroke();
      }
      g.beginPath();
      g.arc(X, -242, 17, 0, PI);
      g.closePath();
      g.fillStyle = C.white;
      g.fill();
      g.stroke();
    } else {
      for (const d of [-1, 1]) {
        g.beginPath();
        g.ellipse(X + d * 19, -262, 5, 8 * bl, 0, 0, 7);
        g.fill();
        if (m < 0) {
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(X + d * 28, -276);
          g.lineTo(X + d * 14, -282);
          g.stroke();
        }
      }
      g.lineWidth = 5.5;
      g.beginPath();
      m < 0 ? g.arc(X, -226, 12, PI * 1.15, PI * 1.85) : g.arc(X, -246, 14, PI * 0.15, PI * 0.85);
      g.stroke();
    }
    if (!back) arms();
    if (pose == "phone") at(62, -272, 1, 0.15, 1, () => rr(-13, -32, 26, 62, 8, C.lime, C.navy, 6));
    if (pose == "check") st("check", 94, -250, 70, sin(t * 4) * 0.1);
  });
}
function say(s, x, y, k, side) {
  if (k <= 0) return;
  const z = fit(s, 44, 370);
  g.font = `800 ${z}px LF`;
  const w = g.measureText(s).width + 52,
    cx = cl(x, w / 2 + 22, W - w / 2 - 22);
  at(cx, y, pop(k), 0, 1, () => {
    const o = x - cx,
      p = new Path2D(`M${o - 20} 34L${o + side * 6} 78L${o + 20} 34Z`);
    rr(-w / 2 + 7, -42 + 9, w, 84, 30, C.navy);
    rr(-w / 2, -42, w, 84, 30, C.white, C.navy, 7);
    g.fillStyle = C.white;
    g.fill(p);
    g.lineWidth = 7;
    g.strokeStyle = C.navy;
    g.stroke(p);
    g.fillRect(o - 21, 28, 42, 11);
    tx(s, 0, z * 0.35, z, { a: "center", w: 800 });
  });
}
function cust(x, y, s, i, t) {
  at(x, y, s, 0, 1, () => {
    for (const d of [-1, 1])
      line(
        [
          [d * 18, -80],
          [d * 18, -10],
        ],
        C.navy,
        26,
      );
    rr(-44, -172, 88, 108, 34, PAL[(i * 2 + 1) % 6], C.navy, 8);
    face(0, -214 + sin(t * 3 + i) * 3, 48, PAL[(i * 2 + 4) % 6], 1);
  });
}
function van(x, y, s, t, k) {
  at(x - 900 * (1 - ease(k)) * -1, y, s, 0, 1, () => {
    rr(-120 + 7, -122 + 9, 240, 110, 20, C.navy);
    rr(-120, -122, 170, 110, 18, C.white, C.navy, 8);
    const p = new Path2D("M50 -100H88C98 -100 118 -66 120 -52V-12H50Z");
    g.fillStyle = C.lime;
    g.fill(p);
    g.lineWidth = 8;
    g.lineJoin = "round";
    g.strokeStyle = C.navy;
    g.stroke(p);
    rr(62, -88, 34, 34, 6, C.sky, C.navy, 5);
    st("bolt", -36, -66, 74);
    for (const d of [-66, 72]) {
      circ(d, -8, 25, C.navy);
      circ(d, -8, 10, C.white);
    }
  });
}
function windowBox(x, y, w, h, on) {
  rr(x, y, w, h, 8, on, C.navy, 7);
  line(
    [
      [x + w / 2, y],
      [x + w / 2, y + h],
    ],
    C.navy,
    6,
  );
}
function shop(j, t) {
  const cx = SX[j],
    x = cx - SW / 2,
    y = G - FH,
    s = cur(t),
    me = s["LR"[j]],
    fl = val(j, "floors", t),
    dim = val(j, "dim", t),
    off = val(j, "off", t),
    u = t - s.a;
  // upper floors rise from behind the shop
  for (let f = Math.ceil(fl) - 1; f >= 1; f--) {
    const k = cl(fl - f),
      top = y - UH * (f - 1) - UH * ease(k);
    g.save();
    g.beginPath();
    g.rect(x - 60, -200, SW + 120, y - UH * (f - 1) + 200);
    g.clip();
    rr(x + 12, top, SW - 24, UH + 20, 10, [0, "#ffe6a3", "#ffd0ea"][f], C.navy, 9);
    for (let i = 0; i < 3; i++) windowBox(x + 48 + i * 133, top + 52, 104, 116, "#fff3b8");
    for (let i = 0; i < 3; i++)
      face(x + 100 + i * 133, top + 130 + sin(t * 2.6 + i + f) * 4, 30, PAL[(i + f * 2) % 6], 1);
    g.restore();
    if (k < 1 && k > 0) {
      for (let i = 0; i < 5; i++)
        circ(x + 40 + i * 98, top + 20 + sin(i * 7 + t * 9) * 10, 20 * (1 - k) + 8, C.white, C.navy, 5);
    }
  }
  const tp = y - UH * (fl - 1);
  if (fl > 1.4)
    at(cx, tp - 6, cl((fl - 1.4) * 2), 0, 1, () => {
      line(
        [
          [0, 0],
          [0, -92],
        ],
        C.navy,
        10,
      );
      const w = sin(t * 5) * 7,
        p = new Path2D(`M4 -92C34 -${104 + w} 58 -${78 - w} 96 -92V-42C58 -${30 - w} 34 -${56 + w} 4 -42Z`);
      g.fillStyle = C.lime;
      g.fill(p);
      g.lineWidth = 7;
      g.strokeStyle = C.navy;
      g.stroke(p);
    });
  // the shop, seen from the street
  rr(x + 10, y + 12, SW, FH, 14, C.navy);
  rr(x, y, SW, FH, 14, j ? "#5b8def" : "#d98a4e", C.navy, 9);
  rr(x + 24, y + 86, SW - 48, FH - 86, 6, WALL[j], C.navy, 7);
  g.save();
  g.beginPath();
  g.rect(x + 28, y + 90, SW - 56, FH - 92);
  g.clip();
  windowBox(
    cx - 190 + (j ? 240 : 0),
    y + 150,
    120,
    92,
    s.sky == "night" ? "#203a6b" : s.sky == "dusk" ? "#ffb876" : "#e8f7ff",
  );
  const nt = val(j, "notes", t);
  for (let i = 0; i < Math.ceil(nt); i++) {
    const k = cl(nt - i),
      a = ((i * 37) % 11) - 5;
    at(
      cx - 34 + (i % 5) * 47,
      y + 158 + Math.floor(i / 5) * 50 + ((i * 13) % 9),
      pop(k),
      a * 0.035,
      1,
      () => {
        rr(-19, -19, 38, 38, 4, [C.yellow, C.pink, C.orange][i % 3], C.navy, 4);
        line(
          [
            [-9, -3],
            [9, -3],
          ],
          C.navy,
          3,
        );
        line(
          [
            [-9, 6],
            [5, 6],
          ],
          C.navy,
          3,
        );
      },
    );
  }
  const wb = val(j, "web", t);
  if (wb > 0) {
    g.globalAlpha = cl(wb);
    for (let q = 0; q < Math.ceil(wb); q++) {
      const X = q ? x + SW - 28 : x + 28,
        d = q ? -1 : 1;
      for (let i = 0; i < 4; i++)
        line(
          [
            [X, y + 130],
            [X + d * (20 + i * 30), y + 130 + (110 - i * 30)],
          ],
          "#8b8980",
          3,
        );
      for (let r = 1; r < 4; r++)
        line(
          [
            [X + d * 2, y + 130 + r * 32],
            [X + d * r * 32, y + 132],
          ],
          "#8b8980",
          3,
        );
    }
    g.globalAlpha = 1;
  }
  g.restore();
  if (val(j, "robot", t) > 0) {
    const B = me.robot > 1;
    at(
      B ? cx + 10 : cx + (j ? -150 : 150),
      B ? G - 245 + sin(t * 4) * 6 : y + 225,
      B ? 1 : pop(val(j, "robot", t)),
      0,
      1,
      () => st("robot", 0, 0, B ? 250 : 104, sin(t * 3) * 0.06),
    );
  }
  const rk = val(j, "rocket", t);
  if (rk > 0)
    at(cx - 160, G - 120, 1, 0, 1, () =>
      st(
        "rocket",
        0,
        rk > 1 ? mix(0, 52, cl(rk - 1)) : -Math.abs(sin(t * 3)) * 10,
        130,
        rk > 1 ? mix(0, 1.45, ease(rk - 1)) : sin(t * 4) * 0.05,
      ),
    );
  // person behind the desk
  const px = cx + (j ? 22 : 18);
  const po = me.pose;
  if (po != "gone") {
    at(0, 0, 1, 0, 1, () => {
      g.save();
      g.beginPath();
      g.rect(x + 20, y - 60, SW - 40, FH + 58);
      g.clip();
      fig(j, px, G - 6, 0.98, po, t, { legs: 0, mood: me.mood });
      g.restore();
    });
  }
  rr(cx - 150 + 6, G - 112 + 8, 330, 112, 10, C.navy);
  rr(cx - 150, G - 112, 330, 108, 10, j ? "#ffd98a" : "#c98e5a", C.navy, 8);
  rr(cx - 166, G - 128, 362, 26, 10, C.white, C.navy, 7);
  if (po == "lounge")
    for (const d of [0, 34])
      at(cx + 120 + d, G - 146 - d * 0.2, 1, 0.9, 1, () => {
        rr(-14, -34, 28, 56, 11, C.navy);
      });
  if (me.ring || ["type", "check"].includes(po) || PH) {
    if (PH && po != "phone") {
      const rg = me.ring || (j == 0 && u < 1.2),
        q = rg ? sin(t * 48) * 0.09 : 0;
      at(cx - 112, G - 166, 1, q, 1, () => {
        rr(-25, -44, 50, 86, 12, C.navy);
        rr(-18, -36, 36, 62, 6, rg ? C.lime : C.grey);
      });
      if (rg)
        for (let i = 0; i < 2; i++) {
          const v = (t * 1.7 + i / 2) % 1;
          g.globalAlpha = 1 - v;
          for (const d of [0, PI]) {
            g.beginPath();
            g.arc(cx - 112, G - 166, 46 + v * 34, d - 0.5, d + 0.5);
            g.lineWidth = 8;
            g.strokeStyle = C.blue;
            g.stroke();
          }
          g.globalAlpha = 1;
        }
    } else if (!PH && po != "gone")
      at(cx + 128, G - 128, 1, 0, 1, () => {
        rr(-46, -74, 92, 66, 8, C.navy);
        rr(-38, -66, 76, 50, 4, j && po == "check" ? C.lime : C.sky);
        rr(-10, -10, 20, 12, 2, C.navy);
      });
  }
  const pl = val(j, "pile", t);
  for (let i = 0; i < Math.ceil(pl * 4); i++) {
    const k = cl(pl * 4 - i);
    at(
      cx - 112 + (((i * 29) % 11) - 5) * 1.6,
      G - 138 - i * 13 - 60 * (1 - k),
      1,
      (((i * 17) % 7) - 3) * 0.02,
      k,
      () => rr(-44, -7, 88, 14, 3, i % 3 ? C.white : C.mist, C.navy, 4),
    );
  }
  if (dim > 0) {
    g.globalAlpha = 0.42 * dim;
    rr(x + 24, y + 86, SW - 48, FH - 88, 6, C.navy);
    g.globalAlpha = 1;
  }
  if (off > 0) {
    g.globalAlpha = 0.78 * off;
    rr(x + 24, y + 86, SW - 48, FH - 88, 6, C.navy);
    g.globalAlpha = 1;
    at(cx, y + 290, pop(off), -0.05, 1, () => {
      rr(-118 + 6, -40 + 8, 236, 80, 16, C.navy);
      rr(-118, -40, 236, 80, 16, C.lime, C.navy, 7);
      tx("Gone home", 0, 14, 40, { a: "center", w: 800 });
    });
  }
  // awning and sign
  for (let i = 0; i < 7; i++) {
    const w = (SW + 30) / 7,
      X = x - 15 + i * w;
    g.beginPath();
    g.moveTo(X, y + 62);
    g.lineTo(X + w, y + 62);
    g.lineTo(X + w, y + 96);
    g.arc(X + w / 2, y + 96, w / 2, 0, PI);
    g.closePath();
    g.fillStyle = i % 2 ? C.white : j ? C.blue : C.red;
    g.fill();
    g.lineWidth = 6;
    g.strokeStyle = C.navy;
    g.stroke();
  }
  rr(x - 15, y - 10, SW + 30, 76, 12, j ? C.navy : C.navy);
  tx(VIDEO.sign, cx, y + 44, fz2(VIDEO.sign, 50, SW - 60), { a: "center", w: 800, c: j ? C.lime : C.white });
  const pt = val(j, "plants", t);
  for (let i = 0; i < Math.ceil(pt); i++)
    at(x + (i ? SW - 6 : 6), G + 8, pop(cl(pt - i)), 0, 1, () => {
      for (const a of [-0.5, 0, 0.5])
        at(0, -48, 1, a + sin(t * 1.6 + a) * 0.05, 1, () => {
          g.beginPath();
          g.ellipse(0, -42, 17, 44, 0, 0, 7);
          g.fillStyle = "#37a36b";
          g.fill();
          g.lineWidth = 6;
          g.strokeStyle = C.navy;
          g.stroke();
        });
      rr(-30, -52, 60, 54, 8, C.orange, C.navy, 7);
    });
}
const fz2 = (s, z, w) => {
  g.font = `800 ${z}px LF`;
  const m = g.measureText(s).width;
  return m > w ? (z * w) / m : z;
};
const SKY = { day: ["#8fd6ff", "#e9f7ff"], dusk: ["#ff9d6b", "#ffe0a8"], night: ["#13274d", "#35548f"] };
function sky(t) {
  const s = cur(t),
    i = ST.indexOf(s),
    a = SKY[ST[Math.max(0, i - 1)].sky || "day"],
    b = SKY[s.sky || "day"],
    k = cl((t - s.a) / 0.6);
  for (const [c, al] of [
    [a, 1],
    [b, k],
  ]) {
    const q = g.createLinearGradient(0, 0, 0, G);
    q.addColorStop(0, c[0]);
    q.addColorStop(1, c[1]);
    g.globalAlpha = al;
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
  }
  g.globalAlpha = 1;
  const n = s.sky == "night" ? k : 0;
  if (n) {
    g.globalAlpha = n;
    for (let i = 0; i < 34; i++) circ((i * 173) % 1080, ((i * 97) % 760) + 20, 3 + (i % 3), C.white);
    circ(900, 560, 58, "#fff3b8", C.navy, 7);
    g.globalAlpha = 1;
  } else
    for (let i = 0; i < 3; i++) {
      const X = ((i * 430 + t * 16) % 1400) - 160,
        Y = 470 + i * 130;
      for (const [c, o] of [
        [C.navy, 7],
        [C.white, 0],
      ]) {
        g.fillStyle = c;
        for (const [dx, dy, r] of [
          [-52, 8, 34],
          [0, -10, 48],
          [52, 8, 36],
        ]) {
          g.beginPath();
          g.arc(X + dx, Y + dy, r + o, 0, 7);
          g.fill();
        }
        g.fillRect(X - 54 - o, Y + 6, 110 + 2 * o, 36 + o);
      }
    }
  for (let i = 0; i < 7; i++) {
    const h = 120 + ((i * 71) % 130);
    rr(i * 165 - 30, G - FH - h + 130, 150, h + 300, 6, s.sky == "night" ? "#22406f" : "#b5d9ec");
  }
}
function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const s = cur(Math.min(t, FIN - 0.01)),
    i = ST.indexOf(s),
    u = t - s.a;
  if (t >= FIN) {
    card2(t - FIN);
    return;
  }
  sky(t);
  shop(0, t);
  shop(1, t);
  g.fillStyle = "#d9d5c8";
  g.fillRect(0, G, W, 90);
  g.fillStyle = C.navy;
  g.fillRect(0, G - 4, W, 8);
  g.fillStyle = "#5d6577";
  g.fillRect(0, G + 90, W, H);
  g.fillStyle = C.navy;
  g.fillRect(0, G + 86, W, 8);
  for (let k = 0; k < 6; k++) rr(k * 210 + 20, G + 300, 120, 16, 8, "#c9c7bf");
  // the line between the two
  line(
    [
      [540, G - FH - 40],
      [540, G + 4],
    ],
    C.navy,
    8,
    1,
    [2, 26],
  );
  for (let j = 0; j < 2; j++) {
    const q = val(j, "queue", t);
    for (let k = 0; k < Math.ceil(q); k++) {
      const e = ease(cl(q - k));
      cust(SX[j] - 110 + k * 122 + 700 * (1 - e), G + 118, 0.8, k, t);
    }
    const v = val(j, "vans", t);
    for (let k = 0; k < Math.ceil(v) && !(k && s.meet); k++)
      van(
        SX[j] + (s.meet ? 0 : 40) - (k ? 290 : 0) + (s.meet ? 60 * ease(cl(u)) + 60 : 0),
        G + 262,
        1.05,
        t,
        cl(v - k),
      );
  }
  for (let j = 0; j < 2; j++) {
    const m = s["LR"[j]];
    if (m.say) say(m.say, SX[j] + (j ? 20 : 0), G - FH - 68, on(u, 0.35, 0.3), j ? -1 : 1);
  }
  if (s.meet) {
    const k = ease(cl(u / 1.0)),
      wk = u < 1;
    g.fillStyle = "rgba(11,31,58,.18)";
    for (const X of [mix(270, 425, k), mix(810, 655, k)]) {
      g.beginPath();
      g.ellipse(X, G + 206, 86, 16, 0, 0, 7);
      g.fill();
    }
    fig(0, mix(270, 425, k), G + 206, 1.32, wk ? "walk" : "shake", t, { dir: 1, mood: 1 });
    fig(1, mix(810, 655, k), G + 206, 1.32, wk ? "walk" : "shake", t, { dir: -1, mood: 1 });
    if (s.say) say(s.say, 425, G - 300, on(u, 0.95, 0.3), 0);
  }
  // words: stage on top, the two sides under it; the last stage carries the point
  if (s.meet || s.final) {
    VIDEO.end.forEach((l, n) =>
      at(540, 285 + n * 112, pop(on(u, 0.45 + n * 0.55, 0.3)), 0, 1, () =>
        out(l, 0, 0, fit(l, n ? 80 : 92, 960), n ? C.yellow : C.white),
      ),
    );
  } else {
    const z = i ? pop(cl((u + 0.1) / 0.25)) : 1;
    at(540, 280, z, 0, 1, () => out(s.t, 0, 0, fit(s.t, 108, 940), C.white));
    const w = [C.white, C.yellow],
      f = Math.min(...VIDEO.labels.map((l) => fit(l, 86, 460)));
    VIDEO.labels.forEach((l, j) => out(l, SX[j], 400, f, w[j]));
  }
  g.globalAlpha = 0.75;
  tx(BRAND.name, 540, 168, 36, { a: "center", w: 800, c: s.sky == "night" ? C.white : C.navy });
  g.globalAlpha = 1;
}
function card2(u) {
  g.fillStyle = C.navy;
  g.fillRect(0, 0, W, H);
  at(540, 840, pop(cl(u / 0.3 + 0.3)), 0, 1, () =>
    tx(BRAND.name, 0, 0, fz2(BRAND.name, 118, 940), { a: "center", w: 800, c: C.white }),
  );
  tx(BRAND.line, 540, 915, 46, { a: "center", w: 600, c: C.pale });
  at(540, 1075, pop(on(u, 0.35, 0.3)), 0, 1, () => {
    const s = VIDEO.cta;
    g.font = "800 54px LF";
    const w = g.measureText(s).width + 90;
    rr(-w / 2, -62, w, 112, 56, C.lime);
    tx(s, 0, 16, 54, { a: "center", w: 800 });
  });
}
