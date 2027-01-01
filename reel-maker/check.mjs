import fs from "node:fs";
import { readingTime, timing } from "./engine/timing.mjs";

const read = (file) => fs.readFileSync(new URL(file, import.meta.url), "utf8");
const groups = JSON.parse(read("engine/scenes.json"));
const SCENES = { ...groups.openers, ...groups.middle, ...groups.end };
const STICKERS = [...read("engine/stickers.js").matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]);
const POSES = "stand type phone shrug cheer laugh lounge check gone".split(" ");

const CLAIMS = [
  [/\d\s?%|\bpercent\b|\b\d+(\.\d+)?x\b/i, "a result in numbers"],
  [/[$€£₹]\s?\d|\b\d+ (dollars|euros|pounds)\b/i, "an amount of money"],
  [/\b(guarantee[ds]?|risk[- ]free|never fails?|always works)\b/i, "a guarantee"],
  [/\b(best|number one|#1) (in|on) (the )?\w+/i, "a claim to be the best"],
  [/\b(our|my) (clients?|customers?) (got|saved|made|went)\b/i, "a customer's result"],
];

const words = (text) => text.split(/\s+/).filter(Boolean).length;

function checkPoints({ beats }, say) {
  if (beats.length < 3 || beats.length > 7) say("use 3 to 7 beats");
  if (!groups.openers[beats[0].k]) say(`open with one of: ${Object.keys(groups.openers).join(", ")}`);
  if (beats.at(-1).k != "cta") say("the last beat must be cta");
  if (words(beats[0].say) > 14) say("the opening line is over 14 words");
  beats.forEach(({ k, a, say: line }, i) => {
    const where = `beat ${i + 1}`;
    const scene = SCENES[k];
    if (!scene) return say(`${where}: there is no scene called ${k}`);
    const min = scene.min ?? scene.args.length;
    if (a.length < min || a.length > scene.args.length) say(`${where}: ${k} needs ${scene.args.join(", ")}`);
    if (readingTime(line) > 9) say(`${where}: too long to read, split it`);
    const used = {
      big: [a[1]],
      icon: [a[0]],
      flow: k == "flow" && a[0].split(",").map((s) => s.split(":")[0].trim()),
    }[k];
    for (const s of used || [])
      if (!STICKERS.includes(s)) say(`${where}: no sticker ${s}. Use: ${STICKERS.join(", ")}`);
  });
}

function checkStory({ stages, labels, end, cta }, say) {
  if (stages.length < 3 || stages.length > 6) say("use 3 to 6 stages");
  if (labels?.length != 2 || end?.length != 2 || !cta)
    say("a story needs two labels, two end lines and a cta");
  if (!stages.at(-1).meet) say("the last stage must have meet: 1");
  stages.forEach((s, i) => {
    for (const side of ["L", "R"])
      if (!POSES.includes(s[side].pose))
        say(`stage ${i + 1} ${side}: pose must be one of ${POSES.join(", ")}`);
    if (!s.meet && !s.t) say(`stage ${i + 1} needs a title`);
    if (words([s.L.say, s.R.say, s.say].join(" ")) > 10) say(`stage ${i + 1} has over 10 spoken words`);
  });
}

// Every problem in plain words. An empty list means the script may be made.
export function problems(video) {
  const found = [];
  const say = (text) => found.push(text);
  if (video.format == "points") checkPoints(video, say);
  else if (video.format == "story") checkStory(video, say);
  else return ["format must be points or story"];
  if (found.length) return found;

  const { total } = timing(video);
  if (total > 40) say(`${Math.round(total)} seconds is too long, stay under 40`);
  if (!/\?/.test(video.caption)) say("the caption needs a question people can answer");
  const { proof, ...shown } = video;
  const text = JSON.stringify(shown);
  for (const [pattern, name] of CLAIMS)
    if (pattern.test(text) && !proof)
      say(`it has ${name}. Remove it, or add "proof" that says where it comes from`);
  return found;
}
