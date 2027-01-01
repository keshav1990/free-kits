import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const [start, time = "18:00", every = "1"] = process.argv.slice(2);
if (!/^\d{4}-\d\d-\d\d$/.test(start)) {
  console.log("node plan.mjs <first day, like 2027-01-04> [time] [days between posts]");
  process.exit(1);
}

const cell = (text) => `"${text.replace(/"/g, '""')}"`;
const made = fs.readdirSync(path.join(ROOT, "out")).filter((f) => f.endsWith(".mp4"));
const rows = made.map((file, i) => {
  const day = new Date(`${start}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + i * +every);
  const { caption } = JSON.parse(fs.readFileSync(path.join(ROOT, "videos", `${path.parse(file).name}.json`)));
  return [day.toISOString().slice(0, 10), time, file, caption].map(cell).join(",");
});
fs.writeFileSync(path.join(ROOT, "out", "plan.csv"), ["Day,Time,Video,Caption", ...rows].join("\n") + "\n");
console.log(`out/plan.csv, ${rows.length} posts. Nothing was posted.`);
