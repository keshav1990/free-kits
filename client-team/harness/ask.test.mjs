// node harness/ask.test.mjs   The start questions: bad answers are refused, good ones are kept, nothing is asked twice, and the settings follow.
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { checks } from "./checks.mjs";
const here = dirname(fileURLToPath(import.meta.url)),
  dir = mkdtempSync(join(tmpdir(), "ask-")),
  env = { ...process.env, TEAM_DATA: dir };
for (const k of ["TEAM_SAMPLE", "HARNESS_DATA"]) delete env[k];
const run = (f, ...a) => {
    const r = spawnSync(process.execPath, [join(here, f), ...a], { env, encoding: "utf8" });
    return r.stdout + r.stderr;
  },
  read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
let n = 0;
const save = (o) => {
  const f = join(dir, `in${n++}.json`);
  writeFileSync(f, JSON.stringify(o));
  return run("ask.mjs", "save", f);
};
const { ok, count } = checks();
const good = {
  company: "Blue Books",
  service: "we tidy the books of a cafe every week",
  address: "5 Harbour Lane, Leeds",
  email: "mia@bluebooks.example",
  website: "bluebooks.example",
  sender: "Mia",
  approver: "Mia",
  countries: "UK and us",
  customers: "Cafe and plumbing",
  signs: "hiring a bookkeeper; late accounts",
  facts: ["We work with 12 cafes (client list)", "We answer within a day (terms page)"],
  prices: "Weekly | £200 | 1,300 | weekly books | tax returns",
  pricesFinal: "yes",
  neverSay: "cheapest",
  neverContact: "Old Cafe, bo@x.example, y.example",
  booking: "skip",
  timezone: "Europe/London",
  problem: "Two evenings a week",
  goal: "4 calls",
  tools: "Gmail",
};
const pages = readFileSync(join(here, "plain-language", "rules.md"), "utf8"),
  exams = ["README", "agents", "exams"].map((f) => [
    f,
    readFileSync(join(here, "plain-language", `${f}.md`), "utf8"),
  ]);
try {
  for (const [id, a] of [
    ["email", "mia at blue"],
    ["countries", "Narnia"],
    ["countries", "KE"],
    ["service", "books"],
    ["prices", "Weekly | 200"],
    ["prices", "Weekly | lots | 3 | a | b"],
    ["pricesFinal", "maybe"],
    ["booking", "calendar"],
    ["timezone", "Leeds"],
    ["company", "skip"],
    ["shoe size", "9"],
  ]) {
    const r = save({ ...good, [id]: a });
    ok(
      `refused: ${id} ${a}`,
      /STOPPED: Nothing was saved/.test(r) && r.includes(`${id}:`) && !existsSync(join(dir, "answers.json")),
      r,
    );
  }
  ok(
    "half the answers are kept",
    /Still needed/.test(save({ company: "Blue Books" })) &&
      !run("ask.mjs", "list").includes("What is your company called") &&
      !existsSync(join(dir, "company.json")),
  );
  let r = save(good);
  ok("all answers are saved", /now works for Blue Books/.test(r) && !/FIX /.test(r), r);
  const c = read("company.json");
  ok("nothing is asked twice", /All questions are answered/.test(run("ask.mjs", "list")));
  ok(
    "the settings follow",
    c.sample === false &&
      c.currency.GB === "GBP" &&
      c.currency.US === "USD" &&
      c.prices.list.Weekly.monthly === 1300 &&
      c.prices.approved &&
      c.facts.length === 2 &&
      c.buyers.cafe.length === 4 &&
      c.contact === "mia@bluebooks.example, https://bluebooks.example" &&
      c.sending.timezone === "Europe/London",
    JSON.stringify(c),
  );
  ok(
    "nothing of the sample company is left",
    !/Sample Desk|sampledesk|Springfield|phone assistant|Call cover/.test(JSON.stringify(c)),
  );
  ok("sending stays off", c.sending.enabled === false && c.mailbox.signed === false);
  ok(
    "people never to contact are stored",
    read("said-no.json").length === 3 && read("said-no.json").some((x) => x.domain === "y.example"),
  );
  ok(
    "the answers can be read by a person",
    /5 Harbour Lane/.test(readFileSync(join(dir, "answers.md"), "utf8")),
  );
  const t = join(dir, "t.json");
  writeFileSync(
    t,
    JSON.stringify({
      id: "t",
      agent: "email-writer",
      track: "small",
      market: "cafe",
      country: "GB",
      today: "2027-02-02",
      input: { company: "Cup", person: "Ann", proofUrl: "https://cup.example/contact" },
    }),
  );
  r = run("harness.mjs", "brief", "email-writer", t);
  ok(
    "the agents get the answers",
    /Blue Books, 5 Harbour Lane/.test(r) && /tidy the books/.test(r) && /Sign as Mia/.test(r),
    r.slice(0, 300),
  );
  rmSync(join(dir, "company.json"));
  rmSync(join(dir, "lock.json"));
  r = save(
    Object.fromEntries(
      ["website", "prices", "pricesFinal", "neverSay", "neverContact", "booking", "tools"].map((k) => [
        k,
        "skip",
      ]),
    ),
  );
  ok("skipping every optional question still works", /now works for/.test(r) && !/FIX /.test(r), r);
  save(good);
  writeFileSync(join(dir, "company.json"), JSON.stringify({ ...c, bigStaff: 500 }));
  ok("a change nobody locked stops a save", /Nothing was saved/.test(save({ goal: "5 calls" })));
  run("harness.mjs", "lock", "test");
  save({ goal: "5 calls" });
  ok(
    "one answer can change, the rest stays",
    read("answers.json").goal === "5 calls" &&
      read("answers.json").company === "Blue Books" &&
      read("company.json").bigStaff === 500 &&
      read("said-no.json").length === 3,
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
  writeFileSync(join(here, "plain-language", "rules.md"), pages);
  exams.forEach(([f, s]) => writeFileSync(join(here, "plain-language", `${f}.md`), s));
}
console.log(`start questions: ${count.done} checks, ${count.failed} failed`);
