// node harness/start.mjs   Run it once after you get the folder, and any time you doubt it. Tests everything, locks the rules the first time, writes the plain pages. Sends nothing.
import { copyFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
if (Number(process.versions.node.split(".")[0]) < 18) {
  console.log(
    `STOPPED: Node ${process.versions.node} is too old. Install Node 18 or newer from https://nodejs.org`,
  );
  process.exit(2);
}
const here = dirname(fileURLToPath(import.meta.url)),
  env = { ...process.env };
for (const k of ["HARNESS_DATA", "TEAM_DATA", "TEAM_SAMPLE", "PIPELINE"]) delete env[k];
const first = !existsSync(join(here, "..", "data", "lock.json"));
const company = join(here, "..", "data", "company.json");
if (!existsSync(company)) copyFileSync(join(here, "sample", "company.json"), company);
let ok = true;
for (const [name, f, ...a] of [
  ["Rules and agents", "test.mjs"],
  ["LinkedIn checks", "linkedin/test.mjs"],
  ["Start questions", "ask.test.mjs"],
  ["Company run", "run.test.mjs"],
  ["Demo", "demo.mjs"],
  ["Your settings", "settings.mjs"],
  ...(first ? [["Lock", "harness.mjs", "lock", "first start"]] : []),
  ["Plain pages", "plain.mjs"],
]) {
  const r = spawnSync(process.execPath, [join(here, f), ...a], { env, encoding: "utf8" }),
    good = r.status === 0,
    text = `${r.stdout}${r.stderr}`.trim();
  ok &&= good;
  console.log(
    `${good ? "OK    " : "FAILED"} ${name}: ${good && f !== "settings.mjs" ? text.split("\n").at(-1) : `\n${text}`}`,
  );
}
console.log(
  ok
    ? existsSync(join(here, "..", "data", "answers.json"))
      ? "\nReady. Your answers are saved, so just ask for what you need."
      : '\nReady. Now the start questions, once: open this folder in Claude Code and say "help me start", or run: node harness/ask.mjs'
    : "\nSomething failed. Don't use it for real work yet.",
);
process.exitCode = ok ? 0 : 1;
