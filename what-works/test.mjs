import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { readCsv, score, views } from "./score.mjs";

const posts = (count, seen, account = "a") =>
  Array.from({ length: count }, (_, i) => ({
    account,
    kind: "short",
    date: `2026-01-${String(count - i).padStart(2, "0")}`,
    title: `${i}`,
    views: `${seen(i)}`,
  }));

test("views are read in the ways platforms write them", () => {
  assert.deepEqual(["97", "1,464", "3.8K", "2.1M"].map(views), [97, 1464, 3800, 2100000]);
  assert.throws(() => views("many"));
});

test("a small account's hit beats a big account's usual post", () => {
  const list = [...posts(20, (i) => (i == 9 ? 900 : 100), "small"), ...posts(20, () => 50000, "big")];
  const { scored } = score(list);
  assert.equal(scored[0].account, "small");
  assert.equal(scored[0].times, 9);
});

test("the newest posts and very small accounts are not judged", () => {
  assert(!score(posts(20, (i) => (i == 1 ? 99999 : 100))).scored.some((p) => p.title == "1"));
  assert.deepEqual(score(posts(8, () => 100)).tooFew, ["a short"]);
});

test("short and long posts are kept apart", () => {
  const list = [...posts(15, () => 100), ...posts(15, () => 5000).map((p) => ({ ...p, kind: "long" }))];
  assert(score(list).scored.every((p) => p.times == 1));
});

test("titles with commas and quotes survive, and the sample file has two winners", () => {
  assert.deepEqual(readCsv('title,views\n"One, ""two""",5'), [{ title: 'One, "two"', views: "5" }]);
  const { scored } = score(readCsv(fs.readFileSync(new URL("posts.csv", import.meta.url), "utf8")));
  assert.equal(scored.filter((p) => p.times >= 3).length, 2);
});
