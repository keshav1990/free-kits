// node harness/run.test.mjs   A made-up company goes from the list to HOLD, with one bad answer and one rejection on the way.
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { checks } from "./checks.mjs";
import { readJson } from "./tools.mjs";
const here = dirname(fileURLToPath(import.meta.url)),
  sample = (f) => readJson(join(here, "sample", "maple-air", `${f}.answer.json`)),
  data = mkdtempSync(join(tmpdir(), "run-")),
  env = { ...process.env, TEAM_SAMPLE: "1", TEAM_DATA: data };
for (const k of ["HARNESS_DATA", "PIPELINE"]) delete env[k];
const node = (f, ...a) => {
  const r = spawnSync(process.execPath, [join(here, f), ...a], { env, encoding: "utf8" });
  return r.stdout + r.stderr;
};
const { ok, count } = checks();
const at = (id, f) => join(data, "companies", id, f),
  list = (...a) => node("pipeline.mjs", ...a),
  run = (...ids) => node("run.mjs", ...ids),
  answer = (id, name, v) => writeFileSync(at(id, `${name}.answer.json`), JSON.stringify(v)),
  has = (name, text, re) => ok(name, re.test(text), text);
const add = (id, company, ...more) =>
  list(
    "add",
    id,
    company,
    "hvac",
    "CA",
    "https://mapleair.example.com",
    "Their office closes at 4:30",
    ...more,
  );
const today = new Date().toISOString().slice(0, 10);
const contact = sample("contact");
contact.gives.checked = today;
contact.facts = [{ says: "They clean ducts", source: "https://mapleair.example.com/contact" }];

cpSync(join(here, "sample", "company.json"), join(data, "company.json"));
node("harness.mjs", "lock", "test");
writeFileSync(join(data, "said-no.json"), JSON.stringify([{ company: "Old Mill" }]));
has("a company that said no is refused", add("old", "Old Mill"), /said no/);
has(
  "an unknown market is refused",
  list("add", "x", "X", "cafe", "CA", "https://x.example", "sign"),
  /not one of your markets/,
);
has("a sign is needed", list("add", "x", "X", "hvac", "CA", "https://x.example"), /the sign/);
has("a company is added", add("maple", "Maple Air"), /added/);

has("the contact goes to a helper with web pages", run("maple"), /contact\.brief\.md to a new web-job/);
answer("maple", "contact", contact);
has("then the emails", run("maple"), /email\.brief\.md to a new one-job/);
const research = readJson(at("maple", "email.task.json")).input.research.join();
has("the writer gets the sign and the facts", research, /4:30.*clean ducts/);
answer("maple", "email", sample("email-with-mistakes"));
has("a bad answer goes back", run("maple"), /email\.brief\.md/);
has("with what was wrong", readFileSync(at("maple", "email.brief.md"), "utf8"), /# Correction 1 of 2/);
has(
  "asking again keeps the correction and is not a new try",
  run("maple") && readFileSync(at("maple", "email.brief.md"), "utf8"),
  /# Correction 1 of 2/,
);
answer("maple", "email", sample("email"));
has("then the buyers", run("maple"), /panel\.brief\.md/);
const no = sample("panel");
no.gives.votes.slice(0, 2).forEach((v) => Object.assign(v, { yes: false, why: "Too vague" }));
answer("maple", "panel", no);
has("two no votes mean a rewrite, without the critic", run("maple"), /email\.brief\.md/);
has("with their reasons", readFileSync(at("maple", "email.brief.md"), "utf8"), /Too vague/);
ok("the first round is kept", existsSync(at("maple", "round1-email.answer.json")));
answer("maple", "email", sample("email"));
run("maple");
answer("maple", "panel", sample("panel"));
has("then the critic", run("maple"), /critic\.brief\.md/);
answer("maple", "critic", sample("critic"));
has("it ends with HOLD and the reasons", run("maple"), /HOLD[\s\S]*switched off/);
has("the numbers", list("count"), /on the list: 1\nemailed: 0/);

add("two", "Two Air");
add("three", "Three Air");
ok("two companies share one brief", run("two", "three").match(/Give /g)?.length === 1);
list("did", "maple", "no");
has("a no is remembered", readFileSync(join(data, "said-no.json"), "utf8"), /Maple Air/);
has("and closes the company", run("maple"), /Closed/);
rmSync(data, { recursive: true });
console.log(`company run: ${count.done} checks, ${count.failed} failed`);
