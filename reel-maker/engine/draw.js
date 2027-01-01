const W = 1080;
const H = 1920;
c.width = W;
c.height = H;
const g = c.getContext("2d", { alpha: false });
const C = {
  navy: "#0b1f3a",
  white: "#fff",
  canvas: "#faf9f5",
  mist: "#f1efe7",
  blue: "#1746d1",
  slate: "#56554f",
  line: "#dcd9ce",
  pale: "#a9c1ff",
  tint: "#e4ebfb",
  lime: "#c8f53c",
  pink: "#ff8fd0",
  lilac: "#b9a2ff",
  sky: "#7fd8ff",
  orange: "#ffa04d",
  yellow: "#ffdf4f",
  red: "#b3261e",
  grey: "#c9c7bf",
  green: "#146c43",
};
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x) => 1 - (1 - cl(x)) ** 3;
const pop = (x) => {
  x = cl(x);
  return x == 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
};
const mix = (a, b, x) => a + (b - a) * x;
const on = (u, at, d = 0.45) => cl((u - at) / d);
function rr(x, y, w, h, r, f, s, lw = 4) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = lw;
    g.stroke();
  }
}
function tx(s, x, y, z, o = {}) {
  g.font = `${o.w || 600} ${z}px ${o.f || "LF"}`;
  g.fillStyle = o.c || C.navy;
  g.textAlign = o.a || "left";
  g.textBaseline = "alphabetic";
  g.fillText(s, x, y);
}
function at(x, y, s, r, a, fn) {
  if (s <= 0 || a <= 0) return;
  g.save();
  g.globalAlpha *= cl(a);
  g.translate(x, y);
  g.rotate(r);
  g.scale(s, s);
  fn();
  g.restore();
}
function line(pts, col, lw, p = 1, dash) {
  g.beginPath();
  g.strokeStyle = col;
  g.lineWidth = lw;
  g.lineCap = "round";
  g.lineJoin = "round";
  if (dash) g.setLineDash(dash);
  const [a, b] = pts;
  g.moveTo(...a);
  g.lineTo(mix(a[0], b[0], p), mix(a[1], b[1], p));
  g.stroke();
  g.setLineDash([]);
}
function st(n, x, y, z, r = 0, s = 1, a = 1) {
  at(x, y, (z / 52) * s, r, a, () => {
    g.translate(-25, -25);
    const k = stickers[n];
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = C.navy;
    g.save();
    g.translate(3, 3.5);
    g.fillStyle = C.navy;
    for (const [d] of k.parts) g.fill(new Path2D(d));
    g.restore();
    for (const [d, col] of k.parts) {
      const p = new Path2D(d);
      g.fillStyle = C[col];
      g.fill(p);
      g.lineWidth = 2.5;
      g.stroke(p);
    }
    if (k.lines) {
      g.lineWidth = 3;
      g.stroke(new Path2D(k.lines));
    }
    if (k.face) {
      const [X, Y] = k.face;
      g.lineWidth = 2.5;
      g.stroke(new Path2D(`M${X - 5} ${Y}v2M${X + 5} ${Y}v2M${X - 3} ${Y + 5}q3 3 6 0`));
    }
  });
}

const PI = Math.PI;
const sin = Math.sin;
const circ = (x, y, r, f, s, l = 7) => {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  if (f) {
    g.fillStyle = f;
    g.fill();
  }
  if (s) {
    g.strokeStyle = s;
    g.lineWidth = l;
    g.stroke();
  }
};
function face(x, y, r, col, mood = 1, ink = C.navy) {
  circ(x, y, r, col, ink, r * 0.1);
  g.fillStyle = ink;
  for (const d of [-1, 1]) {
    g.beginPath();
    g.ellipse(x + d * r * 0.32, y - r * 0.1, r * 0.08, r * 0.13, 0, 0, 7);
    g.fill();
  }
  g.lineWidth = r * 0.09;
  g.lineCap = "round";
  g.beginPath();
  mood > 0
    ? g.arc(x, y + r * 0.12, r * 0.28, PI * 0.15, PI * 0.85)
    : g.arc(x, y + r * 0.55, r * 0.25, PI * 1.2, PI * 1.8);
  g.strokeStyle = ink;
  g.stroke();
}
function phone(x, y, s, { r = 0, mode = "ring", name = "Maria", col = C.pink, t = 0, a = 1, arc = 1 } = {}) {
  const shake = mode == "ring" ? sin(t * 46) * 0.045 * (sin(t * 5.2) > -0.35 ? 1 : 0) : 0;
  at(x, y, s, r + shake, a, () => {
    if (mode == "ring" && arc)
      for (let i = 0; i < 3; i++) {
        const v = (t * 1.3 + i / 3) % 1;
        g.globalAlpha = a * (1 - v);
        for (const d of [0, PI]) {
          g.beginPath();
          g.arc(0, 0, 190 + v * 130, d - 0.45, d + 0.45);
          g.strokeStyle = C.blue;
          g.lineWidth = 13;
          g.lineCap = "round";
          g.stroke();
        }
        g.globalAlpha = a;
      }
    rr(-130 + 12, -250 + 14, 260, 500, 46, C.navy);
    rr(-130, -250, 260, 500, 46, C.navy, C.navy, 8);
    rr(-114, -232, 228, 464, 32, mode == "ring" ? C.tint : mode == "ok" ? C.lime : C.mist);
    rr(-38, -220, 76, 18, 9, C.navy);
    face(0, -85, 62, mode == "missed" ? C.grey : col, mode == "missed" ? -1 : 1);
    tx(name, 0, 28, 46, { a: "center", w: 700 });
    if (mode == "ring") {
      tx("Calling…", 0, 72, 30, { a: "center", w: 500, c: C.slate });
      for (const [d, f] of [
        [-55, C.red],
        [55, C.green],
      ]) {
        circ(d, 155, 40, f, C.navy, 6);
        at(d, 155, 1, d < 0 ? 2.35 : 0, 1, () => {
          g.beginPath();
          g.moveTo(-14, -14);
          g.quadraticCurveTo(-14, 14, 14, 14);
          g.lineWidth = 11;
          g.lineCap = "round";
          g.strokeStyle = C.white;
          g.stroke();
        });
      }
    } else if (mode == "missed") {
      rr(-100, 110, 200, 66, 33, C.red);
      tx("Missed", 0, 154, 36, { a: "center", w: 700, c: C.white });
    } else {
      rr(-105, 110, 210, 66, 33, C.navy);
      tx("Answered", 0, 154, 36, { a: "center", w: 700, c: C.lime });
    }
  });
}
function floor(col) {
  g.fillStyle = col;
  const y = 470;
  g.fillRect(-1100, y, 2200, 1600);
  g.fillStyle = C.navy;
  g.fillRect(-1100, y - 4, 2200, 8);
}
