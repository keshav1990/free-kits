// The start questions, asked once. The answers live in data/answers.json (for the machine) and data/answers.md (for people).
// node harness/ask.mjs                In a terminal it asks what is still open. Otherwise it prints those questions.
// node harness/ask.mjs save <file>    Saves answers from a JSON file: {"question name": "answer"}. "skip" leaves a question open for good. Also used to change an answer later.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { readJson as json } from "./tools.mjs";
import { questions, settingsFrom } from "./questions.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)),
  DATA = process.env.TEAM_DATA || join(HERE, "..", "data"),
  at = (f) => join(DATA, f);
const FILE = at("answers.json"),
  sample = json(join(HERE, "sample", "company.json")),
  node = (f, ...a) =>
    spawnSync(process.execPath, [join(HERE, f), ...a], {
      encoding: "utf8",
      env: { ...process.env, TEAM_DATA: DATA },
    });
const have = json(FILE, {}),
  open = questions.filter((q) => !(q.id in have));
const show = (q) =>
  `${q.id}${q.must ? "" : " (may be skipped)"}\n  ${q.ask}${q.eg ? `\n  For example: ${q.eg}` : ""}\n  Why: ${q.why}`;

const save = (fresh) => {
  const wrong = [],
    next = { ...have };
  for (const [id, raw] of Object.entries(fresh)) {
    const q = questions.find((x) => x.id === id),
      a = Array.isArray(raw) ? raw.join("\n").trim() : String(raw ?? "").trim();
    if (!q) {
      wrong.push(`${id}: there is no such question`);
      continue;
    }
    if (!a || /^skip$/i.test(a)) {
      if (q.must) wrong.push(`${id}: this one can't be skipped. ${q.ask}`);
      else next[id] = null;
      continue;
    }
    try {
      q.read(a);
      next[id] = a;
    } catch (e) {
      wrong.push(`${id}: ${e.message}`);
    }
  }
  if (wrong.length) throw new Error(`Nothing was saved. Fix these:\n- ${wrong.join("\n- ")}`);
  const left = questions.filter((q) => q.must && !next[q.id]).map((q) => q.id),
    rows = questions.map(
      (q) => `**${q.ask}**\n${next[q.id] ?? (q.id in next ? "_Skipped_" : "_Not answered yet_")}`,
    );
  if (existsSync(at("lock.json"))) {
    const r = node("harness.mjs", "intact");
    if (r.status) throw new Error(`Nothing was saved. ${r.stdout.trim()}`);
  }
  mkdirSync(DATA, { recursive: true });
  const text = (o) => JSON.stringify(o, null, 1) + "\n";
  writeFileSync(
    at("answers.md"),
    `# Your answers\n\nAsked once. To change one, tell Claude, or run \`node harness/ask.mjs save <file>\`. Changes made in this page are not read.\n\n${rows.join("\n\n")}\n`,
  );
  writeFileSync(FILE, text(next));
  if (left.length) return `Saved. Still needed before the team can work for you: ${left.join(", ")}`;
  const { settings, no } = settingsFrom(next, json(at("company.json"), sample), sample);
  writeFileSync(at("company.json"), text(settings));
  const said = json(at("said-no.json"), []),
    known = JSON.stringify(said).toLowerCase(),
    more = no
      .filter((x) => !known.includes(JSON.stringify(x).toLowerCase()))
      .map((x) =>
        x.includes("@") ? { email: x } : /^[\w-]+(\.[\w-]+)+$/.test(x) ? { domain: x } : { company: x },
      );
  if (more.length) writeFileSync(at("said-no.json"), text([...said, ...more]));
  for (const a of [["harness.mjs", "lock", "answers saved"], ["plain.mjs"]]) {
    const r = node(...a);
    if (r.status) throw new Error(`Saved, but ${a[0]} failed: ${r.stdout}${r.stderr}`);
  }
  return `Saved in data/answers.md. The team now works for ${settings.company}.\n${node("settings.mjs").stdout.trim()}`;
};

const [what, file] = process.argv.slice(2);
try {
  if (what === "save") {
    if (!file) throw new Error("Which file? node harness/ask.mjs save <file>");
    console.log(save(JSON.parse(readFileSync(file, "utf8"))));
  } else if (!open.length) console.log("All questions are answered. See data/answers.md");
  else if (!process.stdin.isTTY || what === "list")
    console.log(`${open.length} questions still open:\n\n${open.map(show).join("\n\n")}`);
  else {
    const rl = createInterface({ input: process.stdin, output: process.stdout }),
      fresh = {};
    console.log(`${open.length} short questions, asked once. Press Enter to skip one that may be skipped.\n`);
    for (const q of open)
      for (;;) {
        console.log(show(q));
        let a = (await rl.question("> ")).trim();
        if (["facts", "prices"].includes(q.id) && a)
          for (let l; (l = (await rl.question("  one more, or Enter > ")).trim());) a += `\n${l}`;
        if (!a && q.must) {
          console.log("  This one is needed.\n");
          continue;
        }
        try {
          if (a) q.read(a);
          fresh[q.id] = a || "skip";
          console.log("");
          break;
        } catch (e) {
          console.log(`  ${e.message}\n`);
        }
      }
    rl.close();
    console.log(save(fresh));
  }
} catch (e) {
  console.log(`STOPPED: ${e.message}`);
  process.exitCode = 2;
}
