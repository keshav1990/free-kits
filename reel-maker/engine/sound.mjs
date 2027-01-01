// Music and effects are made here from plain waves, so there is nothing to license.
export const RATE = 48000;
const TAU = 2 * Math.PI;
const make = (seconds, fn) =>
  Float32Array.from({ length: Math.round(seconds * RATE) }, (_, i) => fn(i / RATE));

let seed = 3;
const noise = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

function lowpass(x, cutoff) {
  const k = 1 - Math.exp((-TAU * cutoff) / RATE);
  let a = 0;
  let b = 0;
  return x.map((v) => {
    a += k * (v - a);
    return (b += k * (a - b));
  });
}

const note = (freq, seconds, { attack = 0.004, decay = 5, parts = [1, 0.35, 0.12] } = {}) =>
  make(
    seconds,
    (t) =>
      Math.min(1, t / attack) *
      parts.reduce(
        (sum, k, i) => sum + k * Math.sin(TAU * freq * (i + 1) * t) * Math.exp(-t * decay * (1 + i * 0.8)),
        0,
      ),
  );

const kick = make(0.3, (t) => Math.sin(TAU * (48 * t + 6 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 13));
const hiss = make(0.05, noise);
const hissLow = lowpass(hiss, 6000);
const hat = hiss.map((v, i) => (v - hissLow[i]) * Math.exp((-i / RATE) * 90));
const clap = lowpass(
  make(0.16, (t) => noise() * Math.exp(-t * 32)),
  5000,
);

const MINOR = [
  [57, 60, 64],
  [53, 57, 60],
  [50, 53, 57],
  [52, 56, 59],
];
const MAJOR = [
  [60, 64, 67],
  [55, 59, 62],
  [57, 60, 64],
  [53, 57, 60],
];

const loudness = (x) => Math.sqrt(x.reduce((sum, v) => sum + v * v, 0) / x.length);
const words = (s) => s.split(",").length;

export function soundtrack(video, voice) {
  const size = Math.ceil(video.total * RATE);
  const [music, effects, speech] = [0, 1, 2].map(() => new Float32Array(size));
  const put = (track, sound, at, gain) => {
    const from = Math.max(0, Math.round(at * RATE));
    for (let i = 0; i < sound.length && from + i < size; i++) track[from + i] += sound[i] * gain;
  };

  const fx = {
    pop: (t, g = 0.35) =>
      put(
        effects,
        make(0.12, (s) => Math.sin(TAU * (420 * s + 3600 * s * s)) * Math.exp(-s * 38)),
        t,
        g,
      ),
    ding: (t, g = 0.35) => {
      put(effects, note(1318, 0.5, { decay: 9 }), t, g);
      put(effects, note(1760, 0.6, { decay: 9 }), t + 0.09, g);
    },
    low: (t, g = 0.35) => {
      put(effects, note(330, 0.4, { decay: 7 }), t, g);
      put(effects, note(247, 0.6, { decay: 6 }), t + 0.15, g);
    },
    thud: (t, g = 0.4) =>
      put(effects, note(88, 0.4, { attack: 0.002, decay: 11, parts: [1, 0.5, 0.3] }), t, g),
    tick: (t, g = 0.3) => put(effects, note(1900, 0.05, { attack: 0.001, decay: 90, parts: [1, 0.4] }), t, g),
    ring: (t, g = 0.14) =>
      put(
        effects,
        make(
          0.6,
          (s) =>
            (Math.sin(TAU * 988 * s) + Math.sin(TAU * 1245 * s)) *
            (Math.sin(TAU * 20 * s) > 0) *
            Math.min(1, s / 0.01, (0.6 - s) / 0.03),
        ),
        t,
        g,
      ),
    whoosh: (t, g = 0.5) => {
      const air = lowpass(make(0.5, noise), 1600);
      put(
        effects,
        air.map((v, i) => v * Math.sin((Math.PI * i) / air.length) ** 2),
        t - 0.05,
        g,
      );
    },
  };
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

  const n = video.n;
  const key = [0, 2, -3, 4, -1, -5, 3][n % 7];
  const pitch = (midi) => 440 * 2 ** ((midi + key - 69) / 12);
  const beat = 30 / [100, 106, 96, 110, 102][n % 5];
  function bed(from, to, chords, full) {
    const first = Math.ceil(from / beat);
    for (let i = first; i < Math.floor(to / beat); i++) {
      const t = i * beat;
      const chord = chords[Math.floor(i / 16) % 4];
      const step = i % 16;
      if (step == 0 || i == first) {
        const rest = (16 - step) * beat;
        put(music, note(pitch(chord[0] - 12), rest + 0.4, { attack: 0.08, decay: 0.7 }), t, 0.45);
        for (const k of chord) put(music, note(pitch(k), rest + 0.5, { attack: 0.35, decay: 0.5 }), t, 0.09);
      }
      if (i % 2 == 0 || [3, 5].includes(i % 8))
        put(music, note(pitch(chord[[0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + 12), 1.1), t, 0.26);
      if (full ? [0, 3, 6].includes(i % 8) : i % 8 == 0) put(music, kick, t, 0.7);
      if (full && i % 8 == 4) put(music, clap, t, 0.5);
      put(music, hat, t, i % 2 ? 0.12 : 0.2);
    }
  }

  const turn = video.format == "story" ? video.cuts[Math.floor(video.cuts.length / 2)] : video.beats[1].t0;
  bed(0, turn, MINOR, false);
  bed(turn, video.total - 1.2, MAJOR, true);
  const fade = Math.round(1.6 * RATE);
  for (let i = 0; i < fade; i++) music[size - 1 - i] *= i / fade;

  (video.format == "story" ? storyEffects : pointEffects)(video, fx, times);

  let duck = 0;
  if (voice)
    voice.forEach((clip, i) => {
      const level = 0.16 / loudness(clip.filter((v) => Math.abs(v) > 0.02));
      put(
        speech,
        clip.map((v) => Math.tanh(v * level)),
        video.beats[i].t0,
        1,
      );
    });
  const musicGain = (voice ? 0.036 : 0.09) / loudness(music);
  return music.map((m, i) => {
    duck += (Math.min(1, Math.abs(speech[i]) * 8) - duck) * 0.0004;
    return Math.tanh(
      speech[i] + m * musicGain * (1 - 0.6 * duck) + effects[i] * (voice ? 0.17 - 0.09 * duck : 0.25),
    );
  });
}

function storyEffects({ stages, cuts, total }, fx, times) {
  stages.forEach((s, i) => {
    const t = cuts[i];
    const before = stages[Math.max(0, i - 1)];
    if (i) fx.whoosh(t);
    if (s.L.ring) [0.05, 1.15].forEach((d) => fx.ring(t + d));
    for (const side of [s.L, s.R, s]) if (side.say) fx.pop(t + (s.meet ? 1 : 0.4));
    if ((s.R.floors || 1) > (before.R.floors || 1)) {
      times(4, (k) => fx.thud(t + 0.2 + k * 0.17, 0.5));
      fx.ding(t + 1);
    }
    times(Math.max(0, (s.L.notes || 0) - (before.L.notes || 0)), (k) => fx.tick(t + 0.15 + k * 0.09));
    if (s.meet) fx.ding(t + 1.05);
  });
  fx.ding(total - 1.8);
}

function pointEffects({ beats }, fx, times) {
  beats.forEach(({ k, a, t0, t1 }, i) => {
    const half = (part) => t0 + (t1 - t0) * part;
    if (i) fx.whoosh(t0 - 0.35);
    if (k == "ring") times(3, (n) => fx.ring(0.05 + n * 0.62, n ? 0.06 : 0.14));
    else if (i == 0) [fx.pop(0.05), fx.thud(0.3)];
    if (k == "phone") {
      times(Math.max(1, Math.floor((half(0.45) - t0) / 0.62)), (n) => fx.ring(t0 + n * 0.62, 0.07));
      (a[1] == "ok" ? fx.ding : fx.low)(half(0.45));
    }
    if (k == "approve") [fx.tick(half(0.62)), fx.ding(half(0.62) + 0.08)];
    if (k == "strike") [fx.whoosh(half(0.3)), fx.ding(half(0.45))];
    if (k == "mask") fx.whoosh(half(0.35));
    if (k == "search") [times(11, (n) => fx.tick(t0 + 0.2 + n * 0.09, 0.12)), fx.ding(t0 + 1.4)];
    if (k == "team") times(6, (n) => fx.pop(t0 + 0.35 + n * 0.16, 0.25));
    if (k == "copy") times(words(a[2]), (n) => fx.tick(t0 + 0.5 + n * (a[3] == "auto" ? 0.7 : 1.35)));
    const items = { sort: a[0], flow: a[0], list: a[1], log: a[1] }[k];
    const count = k == "chat" ? a.length : items ? words(items) : 0;
    times(count, (n) => fx.pop(t0 + 0.25 + n * Math.max(0.3, (t1 - t0 - 0.9) / count), 0.3));
    if (k == "cta") [fx.pop(t0 + 0.05), fx.ding(t0 + 0.85)];
  });
}
