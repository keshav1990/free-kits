const round = (x) => Math.round(x * 100) / 100;
const START = 0.25;
const GAP = 0.34;
const END_CARD = { story: 2.2, points: 1.6 };

// Captions: one phrase at a time, each on screen for its share of the beat.
function phrases(text) {
  const parts = text.match(/[^,.?!]+[,.?!]*/g).map((s) => s.trim());
  const out = [];
  for (const part of parts) {
    const last = out.at(-1);
    if (last && (last + part).length < 44) out[out.length - 1] = `${last} ${part}`;
    else out.push(part);
  }
  return out;
}

export const readingTime = (text) => Math.max(2.2, text.split(/\s+/).length / 2.7 + 0.6);

export function timing(video, voice) {
  if (video.format == "story") {
    const length = video.stages.reduce((sum, s) => sum + s.d, 0);
    let start = 0;
    const cuts = video.stages.map((s) => ((start += s.d), round(start - s.d)));
    const looks = video.stages.map((s, i) => cuts[i] + s.d * 0.72).concat(length + 1);
    return { ...video, cuts, looks, total: round(length + END_CARD.story) };
  }
  let t = START;
  const lines = [];
  const beats = video.beats.map((b, i) => {
    const seconds = voice ? voice[i].valueOf() : readingTime(b.say);
    const parts = phrases(b.say);
    const letters = parts.join("").length;
    let done = 0;
    const captions = parts.map((p) => {
      const at = round((done / letters) * seconds);
      done += p.length;
      return [at, p];
    });
    const beat = { ...b, t0: round(t), t1: round(t + seconds) };
    lines.push({ a: beat.t0, b: beat.t1, c: captions });
    t += seconds + GAP;
    return beat;
  });
  const looks = beats.map((b) => b.t0 + (b.t1 - b.t0) * 0.85);
  return { ...video, beats, lines, looks, total: round(t - GAP + END_CARD.points) };
}
