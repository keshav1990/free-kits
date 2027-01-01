import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { problems } from "./check.mjs";
import { timing } from "./engine/timing.mjs";

const sample = (name) => JSON.parse(fs.readFileSync(new URL(`videos/${name}.json`, import.meta.url), "utf8"));
const points = () => sample("one-inbox");
const story = () => sample("later-or-now");

const caught = (video, change, message) => {
  change(video);
  assert.match(problems(video).join("\n"), message);
};

test("both samples pass", () => {
  assert.deepEqual(problems(points()), []);
  assert.deepEqual(problems(story()), []);
});

test("every scene's example has the right number of parts", () => {
  const groups = JSON.parse(fs.readFileSync(new URL("engine/scenes.json", import.meta.url), "utf8"));
  for (const [k, { example }] of Object.entries(groups.middle)) {
    const video = points();
    video.beats[1] = { k, a: example, say: "A short line." };
    assert.deepEqual(problems(video), [], k);
  }
});

test("mistakes in a points script are caught", () => {
  caught(points(), (v) => v.beats.pop(), /last beat must be cta/);
  caught(points(), (v) => v.beats.shift(), /open with one of/);
  caught(points(), (v) => (v.beats[1].k = "magic"), /no scene called magic/);
  caught(points(), (v) => v.beats[1].a.pop(), /sort needs/);
  caught(
    points(),
    (v) => (v.beats[2] = { k: "icon", a: ["unicorn", "Hi"], say: "Hi." }),
    /no sticker unicorn/,
  );
  caught(points(), (v) => (v.beats[1].say = "word ".repeat(40)), /too long to read/);
  caught(points(), (v) => (v.caption = "Look at this."), /needs a question/);
});

test("claims need proof", () => {
  for (const line of [
    "Save 80% of your time.",
    "Only $99 a month.",
    "Results guaranteed.",
    "The best in town.",
    "Our clients saved hours.",
  ])
    caught(points(), (v) => (v.beats[2].say = line), /Remove it, or add "proof"/);
  const video = points();
  video.beats[2].say = "It sorted 45 of 50 emails, 90%.";
  video.proof = "Our own test of 50 sample emails, 4 January";
  assert.deepEqual(problems(video), []);
});

test("mistakes in a story are caught", () => {
  caught(story(), (v) => delete v.stages.at(-1).meet, /last stage must have meet/);
  caught(story(), (v) => (v.stages[1].L.pose = "fly"), /pose must be one of/);
  caught(story(), (v) => (v.stages[1].t = ""), /needs a title/);
  caught(story(), (v) => v.labels.pop(), /two labels/);
});

test("recordings set the timing, and captions follow the words", () => {
  const video = timing(points(), [3, 4, 5, 2]);
  assert.deepEqual(
    video.beats.map((b) => Math.round(b.t1 - b.t0)),
    [3, 4, 5, 2],
  );
  assert.equal(video.lines[1].c.map((c) => c[1]).join(" "), video.beats[1].say);
});
