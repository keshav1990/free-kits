import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { problems } from "./check.mjs";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [job, ...ids] = process.argv.slice(2);
if (!["check", "look", "film"].includes(job)) {
  console.log("node make.mjs check|look|film [video names]");
  process.exit(1);
}

const load = (file) => JSON.parse(fs.readFileSync(path.join(ROOT, file), "utf8"));
const names = ids.length ? ids : fs.readdirSync(path.join(ROOT, "videos")).map((f) => path.parse(f).name);
const videos = names.map((id) => ({ id, ...load(`videos/${id}.json`) }));

const ready = videos.filter((video) => {
  const found = problems(video);
  console.log(`${video.id}: ${found.length ? "fix this first" : "script OK"}`);
  for (const text of found) console.log(`  - ${text}`);
  return !found.length;
});
if (ready.length < videos.length) process.exitCode = 1;

if (job != "check" && ready.length) {
  const { openStudio } = await import("./engine/film.mjs");
  const studio = await openStudio();
  const brand = load("brand.json");
  fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });
  for (const video of ready) {
    const file = path.join(ROOT, "out", `${video.id}.${job == "look" ? "jpg" : "mp4"}`);
    const seconds = await studio[job](video, brand, ROOT, file);
    console.log(`${path.relative(ROOT, file)}${seconds ? `, ${Math.round(seconds)} seconds` : ""}`);
  }
  await studio.close();
}
