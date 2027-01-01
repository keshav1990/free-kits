// node test.mjs            Proves the harness: correct work passes, every planted mistake is caught by the right rule, and nobody gets around the gate.
// node test.mjs <department>   Only that department: its samples, planted mistakes, examples, skills and handovers.
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checks } from "./checks.mjs";
const dir = mkdtempSync(join(tmpdir(), "harness-"));
process.env.HARNESS_DATA = dir;
process.env.TEAM_SAMPLE = "1"; // tests always run on the sample company
["ans", "ans2"].forEach((d) => mkdirSync(join(dir, d)));
const { team, departments, broken: hurt, panelFor, fill, config } = await import("./team.mjs");
const { rules, judge } = await import("./rules.mjs");
const { cmd, level } = await import("./harness.mjs");
const { examples: raw } = await import("./departments.mjs");
const examples = fill(raw);
const ONLY = process.argv[2];
if (ONLY && !departments[ONLY]) {
  console.log(
    hurt[ONLY]
      ? `${ONLY} is broken: ${hurt[ONLY]}`
      : `No department "${ONLY}". Departments: ${Object.keys(departments).join(", ")}`,
  );
  process.exit(1);
}
const good = {},
  bad = [];
for (const d of Object.keys(departments)) {
  const c = await import(`./departments/${d}/cases.mjs`);
  Object.assign(good, c.good);
  bad.push(...c.bad);
  mkdirSync(join(dir, "departments", d, "skills"), { recursive: true });
  mkdirSync(join(dir, "departments", d, "exams"));
}
for (const [agent, pair] of Object.entries(good)) {
  pair[0].agent = agent;
  pair[0].id = `good-${agent}`;
  pair[1].unsure = [];
}
const agents = ONLY ? departments[ONLY].agents : Object.keys(team),
  SK = (a, ...p) => join(dir, "departments", team[a].dept, "skills", a, ...p),
  EX = (a) => `departments/${team[a].dept}/exams/${a}.json`;
const { ok, count } = checks();
const throws = (f, re) => {
  try {
    f();
    return false;
  } catch (e) {
    return re.test(e.message);
  }
};
const put = (name, v) => {
  const f = join(dir, name);
  writeFileSync(f, typeof v === "string" ? v : JSON.stringify(v));
  return f;
};

// 1. Good and bad work
for (const a of agents) {
  const r = good[a] ? judge(...good[a]) : ["no sample"];
  ok(`good ${a}`, !r.length, JSON.stringify(r));
}
bad.forEach((b, i) => {
  if (!agents.includes(b.agent)) return;
  const [t, x] = structuredClone(good[b.agent]);
  b.edit(x.gives, t, x);
  const got = judge(t, x).map((r) => r.id);
  ok(
    `bad ${i} ${b.id} ${b.agent}`,
    got.join() === [b.id, ...b.also].join(),
    `caught by ${got.join() || "nothing"}`,
  );
});
for (const r of rules)
  if (!ONLY || r.dept === ONLY)
    ok(
      `${r.id} has a planted mistake`,
      bad.some((b) => b.id === r.id),
    );
for (const x of [null, 5, "hi", [], {}, { gives: null }, { gives: [] }])
  ok(`garbage ${JSON.stringify(x)}`, judge({ agent: "critic" }, x).length > 0);
for (const a of agents) ok(`empty answer ${a}`, judge(good[a][0], { gives: {} }).length > 0);

for (const a of agents) {
  ok(`one example ${a}`, examples[a]?.length === 1);
  examples[a].forEach(([, t, x], i) => {
    const r = judge({ agent: a, ...t }, x).filter((p) => p.level !== "wait");
    ok(`example ${a} ${i + 1}`, !r.length, JSON.stringify(r));
    ok(
      `example ${a} ${i + 1} shows only what it takes`,
      Object.keys(t.input).every((k) => team[a].takes.includes(k)),
    );
  });
}
const here = new URL(".", import.meta.url);
for (const a of agents) {
  const s = readFileSync(new URL(`departments/${team[a].dept}/skills/${a}/NOTES.md`, here), "utf8");
  ok(`skill ${a} is short`, s.trim().length > 40 && s.split(/\s+/).length <= 100);
  const ex = EX(a);
  let cases = [];
  try {
    cases = JSON.parse(readFileSync(new URL(ex, here), "utf8"));
  } catch {
    /* no exam yet */
  }
  ok(
    `no exam answer leaks into ${a}'s examples`,
    !cases.some((c) => examples[a].some(([, t]) => JSON.stringify(t.input) === JSON.stringify(c.task.input))),
  );
}

// 2. Jobs fit together: every handover exists on both sides, and no two agents share a job
for (const [a, c] of Object.entries(team)) {
  c.to.filter((x) => team[x]).forEach((x) => ok(`${a} hands to ${x}`, team[x].from.includes(a)));
  c.from.filter((x) => team[x]).forEach((x) => ok(`${a} gets from ${x}`, team[x].to.includes(a)));
}
ok("one agent per job", new Set(Object.values(team).map((c) => c.job)).size === Object.keys(team).length);
ok(
  "no agent can send",
  !Object.values(team).some((c) => c.tools.some((t) => /send|post|invite|dial/i.test(t))),
);

ok("no department is broken", ONLY || !Object.keys(hurt).length, JSON.stringify(hurt));
for (const d of ONLY ? [ONLY] : Object.keys(departments)) {
  const g = readFileSync(new URL(`departments/${d}/GUIDE.md`, here), "utf8");
  ok(
    `the guide of ${d} is short`,
    g.length > 200 && g.split(/\s+/).length <= 300,
    `${g.split(/\s+/).length} words`,
  );
}
if (ONLY) {
  rmSync(dir, { recursive: true });
  console.log(
    `${ONLY}: ${count.done} checks, ${rules.filter((r) => r.dept === ONLY).length} own rules, ${agents.length} agents, ${bad.filter((b) => agents.includes(b.agent)).length} planted mistakes, ${count.failed} failed`,
  );
  process.exit();
}

// 3. The gate
const A = "critic",
  [t, x] = structuredClone(good[A]);
const T = put("t.json", t),
  X = put("x.json", x);
ok(
  "nothing runs before the lock",
  throws(() => cmd.check(T, X), /locked/),
);
cmd.lock("test");
ok("no skill, practice only", cmd.check(T, X).startsWith("PRACTICE ONLY"));
mkdirSync(SK(A));
const skill = (s) => writeFileSync(SK(A, "NOTES.md"), s);
skill("v1");
const cases = Array.from({ length: 20 }, (_, i) => ({
  id: `c${i}`,
  task: { ...t, id: `c${i}` },
  expect: { verdict: "send" },
}));
put(EX(A), cases.slice(0, 19));
ok(
  "19 cases is not an exam",
  throws(() => cmd.exam(A, join(dir, "ans")), /needs 20/),
);
put(EX(A), cases);
put(EX(A), [{ ...cases[0], expect: { verdict: { includes: "" } } }, ...cases.slice(1)]);
ok(
  "an exam case can't accept anything",
  throws(() => cmd.exam(A, join(dir, "ans")), /no expected answer/),
);
put(EX(A), cases);
ok("no answers fails", cmd.exam(A, join(dir, "ans")).startsWith("FAIL 0"));
const right = x,
  no = { ...structuredClone(x), gives: { verdict: "reject", reasons: ["weak"] } },
  broken = { ...structuredClone(x), gives: { verdict: "send", reasons: [] } };
const sit = (d, wrong, how = no) => {
  cases.forEach((c, i) => put(`${d}/${c.id}.json`, wrong.includes(i) ? how : right));
  return cmd.exam(A, join(dir, d));
};
ok("17 of 20 fails", sit("ans", [0, 1, 2]).startsWith("FAIL 17"));
ok("one broken rule fails", sit("ans", [0], broken).startsWith("FAIL 19"));
ok("not approved, not passed", sit("ans", [0, 1]).startsWith("WAITING 18") && level(A) === "exam not passed");
ok(
  "only the approver approves cases",
  throws(() => cmd.approve(A, "looks fine"), /Only the approver/),
);
cmd.approve(A, "The approver said yes in the test");
ok("18 of 20 passes", sit("ans", [0, 1]).startsWith("PASS 18"));
ok("then trainee", level(A) === "trainee");
ok("trainee work goes to the approver", cmd.check(T, X).startsWith("ASK APPROVER"));
ok(
  "practice id can't be counted",
  throws(() => cmd.record(A, "ok", "never-seen"), /never passed/),
);
for (let i = 0; i < 20; i++) {
  const f = put("r.json", { ...t, id: `r${i}` });
  cmd.check(f, X);
  cmd.record(A, "ok", `r${i}`);
}
ok("trusted after 20", level(A) === "trusted");
ok("trusted passes", cmd.check(T, X).startsWith("PASS"));
ok(
  "same job not counted twice",
  throws(() => cmd.record(A, "ok", "r1"), /already/),
);
skill("v2");
ok("a changed skill sits the exam again", level(A) === "exam not passed");
ok("new version may not break an old case", /old version stays/.test(sit("ans2", [5])));
ok("better version passes", sit("ans2", []).startsWith("PASS 20"));
ok("new skill starts as trainee", level(A) === "trainee");
const e = "email-writer";
put(EX(A), [{ ...cases[0], expect: { verdict: { includes: "e" } } }, ...cases.slice(1)]);
ok(
  "exam can't be made easier",
  throws(() => cmd.exam(A, join(dir, "ans2")), /changed or removed/),
);
put(EX(A), cases);
const Y = put("bad.json", { ...x, tools: ["gmail-send"] });
const out = cmd.check(T, Y);
ok("severe break sends it back to the exam", out.startsWith("BACK") && level(A) === "back to the exam");
ok("same failed answer is noticed", /already failed/.test(cmd.check(T, Y)));
ok("three rounds, then the approver", /show the approver/.test(cmd.check(T, Y)));
const b = cmd.brief(A, T);
ok("brief carries the skill, rules and old mistakes", /v2/.test(b) && /V2:/.test(b) && /A2, 3 time/.test(b));
ok(
  "brief refuses another agent's task",
  throws(() => cmd.brief(e, T), /for "critic"/),
);
ok("brief has an example and stays in budget", /## Example/.test(b) && b.length / 4 < 6000);
const H = put("h.json", { ...t, id: "h", input: { ...t.input, clientPhone: "555-0100" } });
ok("brief hides what the job does not need", !cmd.brief(A, H).includes("555-0100"));
mkdirSync(SK("proposal-writer"));
writeFileSync(SK("proposal-writer", "NOTES.md"), "v1");
ok(
  "proposal writer sees the price and what it covers",
  /"setup": 2400[^}]*leavesOut/.test(
    cmd.brief(
      "proposal-writer",
      put("pw.json", {
        id: "pw",
        agent: "proposal-writer",
        country: "US",
        today: "2027-01-05",
        input: { package: "Front desk" },
      }),
    ),
  ),
);
{
  const link = join(dir, "link");
  let can = true;
  try {
    symlinkSync(fileURLToPath(here), link);
  } catch {
    can = false; /* Windows without the right to make links */
  }
  if (can)
    ok(
      "the command works through a linked folder",
      /critic/.test(
        execFileSync(process.execPath, [join(link, "harness.mjs"), "status"], {
          env: process.env,
          encoding: "utf8",
        }),
      ),
    );
}
ok(
  "too long a task stops",
  throws(
    () =>
      cmd.brief(A, put("long.json", { ...t, id: "long", input: { ...t.input, work: "x ".repeat(20000) } })),
    /too long/,
  ),
);
const F = put("f.json", { ...t, id: "fix1" }),
  b1 = put("b1.json", { ...x, gives: { verdict: "send", reasons: [] } }),
  b2 = put("b2.json", { ...x, gives: { verdict: "send", reasons: [] }, facts: [{ says: "z" }] }),
  b3 = put("b3.json", { ...x, gives: { verdict: "go", reasons: [] } });
ok(
  "fix needs a check first",
  throws(() => cmd.fix(F, b1), /Check this/),
);
cmd.check(F, b1);
const f1 = cmd.fix(F, b1);
ok("fix names the problem", /Correction 1 of 2/.test(f1) && /V2/.test(f1) && !/different approach/.test(f1));
cmd.check(F, b2);
const f2 = cmd.fix(F, b2);
ok("stuck and new problems are named", /different approach/.test(f2) && /new problem: A3/.test(f2));
cmd.check(F, b3);
ok("third failure stops", cmd.fix(F, b3).startsWith("STOP"));
ok(
  "good work needs no fix",
  (cmd.check(put("g.json", { ...t, id: "g" }), X),
  cmd.fix(put("g.json", { ...t, id: "g" }), X).startsWith("NOTHING")),
);
ok("lessons find the severe break", /critic A3 \(severe\)/.test(cmd.lessons()));
ok("broken file is sent back", cmd.check(T, put("junk.json", "{oops")).startsWith("BACK"));
const L = join(dir, "lock.json"),
  l = JSON.parse(readFileSync(L));
writeFileSync(L, JSON.stringify({ ...l, shared: "old", ids: [...l.ids, "GONE"] }));
ok(
  "changed rules stop everything",
  throws(() => cmd.check(T, X), /changed since/),
);
ok(
  "removing a rule needs the approver",
  throws(() => cmd.lock("tidy up"), /Only the approver/),
);
writeFileSync(L, JSON.stringify(l));

// 4. Exams: answer types, important cases, speed, and briefs without answers
const M = "market-researcher";
mkdirSync(SK(M));
writeFileSync(SK(M, "NOTES.md"), "v1");
const [mt, mx] = structuredClone(good[M]),
  set = (expect, more = {}) => {
    const c = Array.from({ length: 20 }, (_, i) => ({
      id: `m${i}`,
      task: { ...mt, id: `m${i}`, input: { question: "SECRETWORD?" } },
      expect: { market: { includes: "plumb" } },
    }));
    c[0] = { ...c[0], expect, ...more };
    put(EX(M), c);
    return c;
  };
let round = 0;
const run = (ans, extra = {}) => {
  const d = `m${round++}`;
  mkdirSync(join(dir, d));
  for (let i = 0; i < 20; i++) put(`${d}/m${i}.json`, i ? mx : ans);
  Object.entries(extra).forEach(([k, v]) => put(`${d}/${k}`, v));
  return cmd.exam(M, join(dir, d));
};
for (const [name, expect, yes] of [
  ["any", { problems: { any: ["zzz", "missed"] } }, true],
  ["any, none there", { problems: { any: ["zzz"] } }, false],
  ["excludes", { market: "plumbing", prices: { excludes: ["$29"] } }, false],
  ["empty", { unsure: { empty: true } }, true],
  ["not empty", { unsure: { empty: false } }, false],
  ["missing field", { nothere: { includes: "a" } }, false],
]) {
  set(expect);
  ok(`exam answer: ${name}`, /20 of 20/.test(run({ unsure: [], ...mx })) === yes);
}
set({ market: { excludes: ["x"] } });
ok(
  "only excludes is not an expected answer",
  throws(() => run(mx), /no expected answer/),
);
set({ market: "plumbing" }, { important: true });
ok("important once is not enough", /3 times out of 3/.test(run(mx)));
ok("important three times", run(mx, { "m0.2.json": mx, "m0.3.json": mx }).startsWith("WAITING 20"));
set({ market: "roofing" }, { hidden: true });
ok("a hidden case is not named", /a hidden case wrong: not shown/.test(run(mx)));
set({ market: "plumbing" });
cmd.approve(M, "The approver, test");
ok(
  "first version sets the speed",
  run(mx, { "usage.json": { seconds: 10, tokens: 1000 } }).startsWith("PASS"),
);
writeFileSync(SK(M, "NOTES.md"), "v2");
ok(
  "a slow version is blocked",
  /twice as slow/.test(run(mx, { "usage.json": { seconds: 21, tokens: 1000 } })),
);
ok(
  "a costly version is blocked",
  run(mx, { "usage.json": { seconds: 10, tokens: 1300 } }).startsWith("FAIL"),
);
ok(
  "a worse version is blocked",
  run({ ...mx, gives: { ...mx.gives, market: "roofing" } }).startsWith("FAIL"),
);
cmd.sit(M, join(dir, "sit"));
const sat = readFileSync(join(dir, "sit", "m3.md"), "utf8");
ok(
  "a brief for the exam has the task and no answer",
  /SECRETWORD/.test(sat) && !/expect|"includes"/.test(sat),
);
ok(
  "old answers can't count",
  throws(() => cmd.sit(M, join(dir, "sit")), /not empty/),
);

// 5. The activity log
const { clean } = await import("./activity.mjs");
for (const [secret, text] of [
  ["sam@site.example", "mail sam@site.example"],
  ["555-0142", "call (416) 555-0142 now"],
  ["4375550142", "4375550142"],
  ["98765", "+91 98765 43210"],
  ["hunter22", "password: hunter22"],
  ["hunter22", "the password is hunter22"],
  ["abcdefghijklmnop", "sk-abcdefghijklmnop"],
  ["eyJhbGciOiJIUzI1", "Bearer eyJhbGciOiJIUzI1NiJ9"],
  ["12 Oak", "lives at 12 Oak Street"],
  ["4111", "card 4111 1111 1111 1111"],
  ["Dana", "Dana Pine agreed"],
])
  ok(`hidden: ${text}`, !clean(text, ["Dana Pine"]).includes(secret), clean(text, ["Dana Pine"]));
ok("a password field is hidden", !JSON.stringify(clean({ password: "abc" })).includes("abc"));
for (const s of ["2027-02-02", "$2,400 and $550", "52% of 1,200 calls", "https://a.example.com/prices/2026"])
  ok(`kept: ${s}`, clean(s) === s, clean(s));
const J = put("j.json", { ...t, id: "j1", job: "journey", input: { ...t.input, person: "Dana Pine" } }),
  JM = put("jm.json", { ...mt, id: "j2", job: "journey", input: { question: "q" } });
cmd.brief(M, JM);
cmd.step(JM, '{"did":"Searched","tool":"web","input":"a","seconds":2}');
cmd.brief(A, J);
cmd.step(J, '{"did":"Read the work","model":"sonnet","seconds":4,"tokens":900}');
cmd.check(
  J,
  put("j.ans.json", { ...x, gives: { ...x.gives, reasons: ["Dana Pine likes it, mail dana@pine.example"] } }),
);
cmd.step(J, '{"did":"The approver looked","verdict":"approve"}');
const st = cmd.story("journey");
ok(
  "a job reads back step by step",
  st.split("\n").length === 6 &&
    /^1\. .*market-researcher: Got its task/.test(st) &&
    /tool web/.test(st) &&
    /model sonnet/.test(st) &&
    /900 tokens/.test(st) &&
    /approver: approve$/.test(st),
  st,
);
ok(
  "the same call three times stops",
  cmd.step(JM, '{"did":"s","tool":"web","input":"a"}') === "Noted." &&
    cmd.step(JM, '{"did":"s","tool":"web","input":"a"}').startsWith("STOP"),
);
ok("someone else's tool stops", cmd.step(J, '{"did":"s","tool":"gmail"}').startsWith("STOP"));
ok(
  "odd step refused",
  throws(() => cmd.step(J, '{"did":"s","sent":true}'), /Unknown/),
);
const { readdirSync } = await import("node:fs");
const LOG = join(dir, "log.jsonl"),
  text = readFileSync(LOG, "utf8"),
  detail = readdirSync(join(dir, "detail"))
    .map((f) => readFileSync(join(dir, "detail", f), "utf8"))
    .join("\n");
ok("no private details on disk", ![text, detail].some((s) => /Dana|dana@pine/.test(s)));
ok("a whole log has no faults", /^No step/.test(cmd.faults()), cmd.faults());
const rows = text.trim().split("\n"),
  at = rows.findIndex((r) => /"job":"journey","step":3/.test(r));
writeFileSync(LOG, rows.filter((_, i) => i !== at).join("\n") + "\n");
ok("a missing step is found", /journey: step 3 is missing/.test(cmd.faults()));
writeFileSync(LOG, text.replace("Searched", "Rested"));
ok("a changed line is found", /was changed or removed/.test(cmd.faults()));
writeFileSync(LOG, text);
{
  const [q, z] = structuredClone(good["email-writer"]);
  z.gives.emails[2].body = "A 20-minute Zoom call? " + z.gives.emails[2].body.replace("?", ".");
  ok(
    "a 20-minute call needs no source",
    !judge({ ...q, agent: "email-writer" }, z).length,
    JSON.stringify(judge({ ...q, agent: "email-writer" }, z)),
  );
}
for (const m of ["plumbing", "hvac", "realtor", "clinic", "small business", "bakery"])
  ok(`${m} has four buyers of its own`, new Set(panelFor({ track: "small", market: m })).size === 4);
ok(
  "a big company keeps its own buyers",
  panelFor({ track: "big", market: "plumbing" })[0] === "operations VP",
);
{
  const [q, z] = structuredClone(good["customer-panel"]);
  ok(
    "plumbing buyers can't judge a heating email",
    judge({ ...q, agent: "customer-panel", market: "hvac" }, z).some((f) => f.id === "V1"),
  );
}
{
  const [q, z] = structuredClone(good["delivery-inspector"]),
    task = { ...q, agent: "delivery-inspector" },
    run = (g) => judge(task, { ...z, gives: g }).some((f) => f.id === "I1");
  ok(
    "no results: it may say fix and name what was not tested",
    !run({ verdict: "fix", tests: [], notTested: ["Everything"] }),
  );
  ok("no results: it can't pass", run({ verdict: "pass", tests: [], notTested: ["Everything"] }));
  ok("no results and nothing named is stopped", run({ verdict: "fix", tests: [], notTested: [] }));
}
{
  const [q, z] = structuredClone(good.builder),
    task = { ...q, agent: "builder" },
    a5 = (built) => judge(task, { ...z, gives: { ...z.gives, built } }).some((f) => f.id === "A5");
  ok("saying nothing is guaranteed is honest", !a5("The caller is told no callback time is guaranteed"));
  ok("a guarantee is still stopped", a5("No setup fee. We guarantee more jobs") && a5("Results guaranteed"));
}
ok(
  "a checker may quote a bad promise",
  !judge(t, { ...x, gives: { verdict: "reject", reasons: ['"Guaranteed" is a promise we can\'t keep'] } })
    .length,
);

// 6. The last check before an email leaves
const { ready, went } = await import("./mail.mjs");
const E = "email-writer",
  ST = join(dir, "state.json"),
  noon = new Date("2027-01-05T17:00:00Z");
mkdirSync(SK(E));
writeFileSync(SK(E, "NOTES.md"), "v1");
const { hash } = await import("./tools.mjs");
const passed = (a) => {
  const s = JSON.parse(readFileSync(ST)),
    text = readFileSync(SK(a, "NOTES.md"), "utf8");
  s[a] = { ...s[a], passed: hash(text + JSON.stringify(raw[a])), sentBack: false };
  writeFileSync(ST, JSON.stringify(s));
};
passed(E);
passed(A);
for (const a of ["contact-checker", "customer-panel"]) {
  mkdirSync(SK(a), { recursive: true });
  writeFileSync(SK(a, "NOTES.md"), "v1");
  passed(a);
}
const box = (edit = () => {}, name = "Test Plumbing") => {
  const [ct, ca] = structuredClone(good["contact-checker"]),
    [et, ea] = structuredClone(good[E]),
    [pt, pa] = structuredClone(good["customer-panel"]),
    [kt, ka] = structuredClone(good[A]);
  ca.gives.company = name;
  ca.gives.email = `sam@${name.replace(/ /g, "").toLowerCase()}.example`;
  et.input = { ...et.input, company: name, proofUrl: ca.gives.proofUrl };
  const p = {
    contact: [{ ...ct, id: "c", agent: "contact-checker" }, ca],
    email: [{ ...et, id: `e-${name}`, agent: E }, ea],
    panel: [{ ...pt, id: "p", agent: "customer-panel", input: { work: ea.gives.emails } }, pa],
    critic: [{ ...kt, id: "k", agent: A, input: { work: ea.gives.emails, votes: pa.gives.votes } }, ka],
  };
  edit(p);
  const d = mkdtempSync(join(dir, "box-"));
  for (const [n, [q, z]] of Object.entries(p)) {
    writeFileSync(join(d, `${n}.task.json`), JSON.stringify(q));
    writeFileSync(join(d, `${n}.answer.json`), JSON.stringify(z));
  }
  return d;
};
const why = (d, day = 1, at = noon) => ready(d, day, at).problems.join();
const B1 = box();
ok(
  "off by default: sample company, sending off, mailbox not signed",
  /still the sample company/.test(why(B1)) && /switched off/.test(why(B1)) && /signature/.test(why(B1)),
  why(B1),
);
config.sample = false;
config.sending.enabled = true;
ok("the mailbox alone still holds it", /signature/.test(why(B1)) && !/switched off/.test(why(B1)));
config.mailbox.signed = true;
ok(
  "a clean email may go",
  why(B1) === "" && ready(B1, 1, noon).mail.from === "hello@sampledesk.example",
  why(B1),
);
for (const [name, edit, re] of [
  [
    "no proof",
    (p) => {
      p.contact[1].gives.proofUrl = "https://lists.example.com/x";
    },
    /C1/,
  ],
  [
    "site refuses",
    (p) => {
      p.contact[1].gives.refusesOffers = true;
    },
    /C2/,
  ],
  [
    "no address",
    (p) => {
      p.contact[1].gives.email = null;
    },
    /no single/,
  ],
  [
    "two addresses",
    (p) => {
      p.contact[1].gives.email = "a@testplumbing.example,b@testplumbing.example";
    },
    /no single/,
  ],
  [
    "other company",
    (p) => {
      p.email[0].input.company = "Other";
    },
    /another company/,
  ],
  [
    "critic no",
    (p) => {
      p.critic[1].gives.verdict = "reject";
    },
    /critic said no/,
  ],
  [
    "text changed after the critic",
    (p) => {
      p.email[1].gives.emails[0].body = p.email[1].gives.emails[0].body.replace("Hi Sam", "Hello Sam");
      p.panel[0].input.work = p.email[1].gives.emails;
      p.critic[0].input.work = "old";
    },
    /critic read a different/,
  ],
  [
    "other votes",
    (p) => {
      p.critic[0].input.votes = [1, 1, 1, 1].map(() => ({ yes: true }));
    },
    /other votes/,
  ],
  [
    "price",
    (p) => {
      p.email[0].input.x = 900;
      p.email[1].gives.emails[0].body = "It is $900. " + p.email[1].gives.emails[0].body;
      p.panel[0].input.work = p.critic[0].input.work = p.email[1].gives.emails;
    },
    /names a price/,
  ],
  [
    "not sure",
    (p) => {
      p.email[1].unsure = ["Is Sam still there?"];
    },
    /not sure/,
  ],
  [
    "missing part",
    (p) => {
      p.panel[1] = null;
    },
    /panel: missing/,
  ],
]) {
  const got = why(box(edit));
  ok(`email held: ${name}`, re.test(got), got || "went through");
}
ok("weekend held", /weekdays/.test(why(B1, 1, new Date("2027-01-09T17:00:00Z"))));
ok("night held", /weekdays/.test(why(B1, 1, new Date("2027-01-06T03:00:00Z"))));
ok("day 5 needs day 1", /day 1 has not/.test(why(B1, 5)));
ok(
  "no message id, not noted",
  throws(() => went(B1, 1, "", noon), /message id/),
);
ok("the email shows how to reach us", ready(B1, 1, noon).mail.body.endsWith("https://sampledesk.example"));
went(B1, 1, "m1", noon);
ok("not twice", /already went out/.test(why(B1)));
ok("day 5 not too early", /too early/.test(why(B1, 5, new Date("2027-01-07T17:00:00Z"))));
ok(
  "day 5 on time",
  why(B1, 5, new Date("2027-01-11T17:00:00Z")) === "",
  why(B1, 5, new Date("2027-01-11T17:00:00Z")),
);
went(box(undefined, "Two Co"), 1, "m2", noon);
went(box(undefined, "Three Co"), 1, "m3", noon);
const B4 = box(undefined, "Four Co");
ok("the fourth of the day is held", /3 emails already/.test(why(B4)));
ok("and goes the next day", why(B4, 1, new Date("2027-01-06T17:00:00Z")) === "");
put("said-no.json", [{ domain: "fourco.example" }]);
ok("said no is held", /said no/.test(why(B4, 1, new Date("2027-01-06T17:00:00Z"))));
put("said-no.json", "[oops");
ok(
  "an unreadable said-no list stops the email",
  throws(() => why(B1), /JSON/),
);
rmSync(join(dir, "said-no.json"));
put("NO-EMAILS", "x");
ok("stop all works", /stopped all/.test(why(B1)));
ok("addresses are not in the log", !/sam@/.test(readFileSync(LOG, "utf8")));
ok("log still whole", /^No step/.test(cmd.faults()), cmd.faults());
writeFileSync(SK(E, "NOTES.md"), "v2");
ok("an untested email writer is held", /has not passed/.test(why(B1)));
// 7. The 12 journeys, the step auditor on ten planted mistakes, and the handover
const { next, hand } = await import("./pipeline.mjs"),
  { journeys, clean: tidy, planted } = await import("./cases/journeys.mjs"),
  { firstWrong } = await import("./audit.mjs"),
  { ours } = await import("./team.mjs");
for (const { name, steps, caller, ...r } of journeys) {
  const c = { company: name, ...r, done: [] };
  steps.forEach(([what, on, who, when], i) => {
    c.done.push({ on, what });
    const x = next(c, on, { caller });
    ok(
      `journey ${name}, ${i + 1}: ${what}`,
      (x?.who ?? null) === who && (!when || x.on === when),
      JSON.stringify(x),
    );
  });
}
ok(
  "an unknown step is refused",
  throws(
    () => next({ company: "x", done: [{ on: "2027-01-04", what: "emailed" }] }, "2027-01-04"),
    /not a known step/,
  ),
);
ok(
  "late work moves to today",
  next({ company: "x", done: [{ on: "2027-01-04", what: "found" }] }, "2027-01-07").late,
);
ok("a clean job has no wrong step", firstWrong(tidy()) === null, JSON.stringify(firstWrong(tidy())));
for (const [name, edit, step, fix] of planted) {
  const x = firstWrong(edit(tidy()));
  ok(`auditor: ${name}`, x?.step === step && x.fix.includes(fix), JSON.stringify(x));
}
{
  const d = box((p) => {
      p.email[0].id = "t-email";
    }),
    c = hand(d, "critic");
  ok(
    "the critic gets the votes and our own facts",
    c.input.votes.length === 4 && ours.facts.every((f) => c.input.facts.includes(f)),
  );
  ok(
    "the panel gets the same text",
    JSON.stringify(hand(d, "panel").input.work) === JSON.stringify(c.input.work),
  );
}
{
  rmSync(join(dir, "NO-EMAILS"));
  passed(E);
  config.demoLine.number = "(212) 555-0100";
  const d = box((p) => {
    p.email[0].input.demoLine = ours.demoLine.number;
    p.email[1].gives.emails[0].body = `Hear it: ${ours.demoLine.number}. ` + p.email[1].gives.emails[0].body;
    p.panel[0].input.work = p.critic[0].input.work = p.email[1].gives.emails;
  }, "Demo Co");
  ok("an untested demo line is held", /demo line/.test(why(d)), why(d));
}
// Several tasks in one brief
{
  const t1 = put("m1.json", { ...t, id: "many1" }),
    t2 = put("m2.json", { ...t, id: "many2" }),
    one = cmd.brief(A, t1, t2),
    both = put("many.json", { many1: x, many2: { ...x, gives: { verdict: "send", reasons: [] } } });
  ok(
    "one card, two tasks",
    one.split("## Rules").length === 2 && /### many1/.test(one) && /### many2/.test(one),
  );
  ok(
    "each task finds its own answer",
    !cmd.check(t1, both).startsWith("BACK") && /V2/.test(cmd.check(t2, both)) && /V2/.test(cmd.fix(t2, both)),
  );
  ok(
    "a task left out is sent back",
    cmd.check(put("m3.json", { ...t, id: "many3" }), both).startsWith("BACK"),
  );
  ok(
    "two tasks can't share an id",
    throws(() => cmd.brief(A, t1, t1), /own id/),
  );
  ok(
    "too many tasks stop",
    throws(
      () =>
        cmd.brief(
          A,
          ...Array.from({ length: 6 }, (_, i) =>
            put(`big${i}.json`, { ...t, id: `big${i}`, input: { ...t.input, work: "x ".repeat(4000) } }),
          ),
        ),
      /Take fewer/,
    ),
  );
}
// 8. Departments: a change or a mistake in one never stops another
{
  const { cpSync, appendFileSync } = await import("node:fs");
  const box2 = mkdtempSync(join(tmpdir(), "depts-")),
    from = fileURLToPath(here);
  for (const f of [
    "departments",
    "sample",
    ...["departments", "team", "rules", "tools", "samples", "company", "harness", "activity", "audit"].map(
      (x) => `${x}.mjs`,
    ),
  ])
    cpSync(join(from, f), join(box2, f), { recursive: true });
  const env = { ...process.env };
  delete env.HARNESS_DATA;
  env.TEAM_DATA = join(box2, "data");
  mkdirSync(env.TEAM_DATA);
  cpSync(join(box2, "sample", "company.json"), join(env.TEAM_DATA, "company.json"));
  const run = (...a) => {
      try {
        return execFileSync(process.execPath, [join(box2, "harness.mjs"), ...a], { env, encoding: "utf8" });
      } catch (e) {
        return e.stdout;
      }
    },
    file = (d, f) => join(box2, "departments", d, f);
  const tc = join(box2, "c.json"),
    te = join(box2, "e.json");
  writeFileSync(tc, JSON.stringify(good.critic[0]));
  writeFileSync(te, JSON.stringify(good["email-writer"][0]));
  run("lock", "test");
  ok(
    "both departments work",
    /You are the critic/.test(run("brief", "critic", tc)) &&
      /You are the email-writer/.test(run("brief", "email-writer", te)),
  );
  appendFileSync(file("outreach", "rules.mjs"), "\n// changed\n");
  ok(
    "a change stops its own department",
    /rules or job cards of outreach changed/.test(run("brief", "email-writer", te)),
  );
  ok("and no other", /You are the critic/.test(run("brief", "critic", tc)));
  ok(
    "one department can be locked alone",
    /of outreach/.test(run("lock", "test", "outreach")) &&
      /You are the email-writer/.test(run("brief", "email-writer", te)),
  );
  const plant = (t, r = "", g = "x") => {
    mkdirSync(join(box2, "departments", "zz"), { recursive: true });
    writeFileSync(
      file("zz", "team.mjs"),
      `export const department = { goal: "g", use: [] }; export const team = { ${t} };`,
    );
    writeFileSync(file("zz", "rules.mjs"), `export const rules = [${r}];`);
    writeFileSync(file("zz", "examples.mjs"), "export const examples = { mine: [] };");
    writeFileSync(file("zz", "GUIDE.md"), g);
    return run("status");
  };
  const card = 'mine: { job: "j", takes: [], gives: [], tools: [], from: [], to: [] }',
    still = (s, re) =>
      re.test(s) &&
      /critic +trainee|critic +exam/.test(s) &&
      /You are the critic/.test(run("brief", "critic", tc));
  ok("a new department is picked up", /ZZ\n +mine/.test(plant(card)));
  for (const [name, t, r, re] of [
    ["broken code", "oops oops", "", /ZZ +BROKEN/],
    ["an agent name that is taken", card.replace("mine", "critic"), "", /already has: critic/],
    [
      "a rule for someone else's agent",
      card,
      '{ id: "ZZ1", for: "critic", check: () => [] }',
      /not in this department/,
    ],
    ["a rule name that is taken", card, '{ id: "V2", for: "mine", check: () => [] }', /V2 is already used/],
    ["a common rule replaced", card, '{ id: "A2", for: "mine", check: () => [] }', /A2 is already used/],
  ]) {
    const s = plant(t, r);
    ok(`left out: ${name}`, still(s, re), s);
  }
  const g = run("guide", "outreach");
  ok(
    "a guide shows only its own department",
    /email-writer/.test(g) && /E2/.test(g) && !/ V1 | O1 |zoom-preparer \(/.test(g),
  );
  ok(
    "the map names every department",
    Object.keys(departments).every((d) => run("guide").includes(`${d}: `)),
  );
  rmSync(box2, { recursive: true });
}
rmSync(dir, { recursive: true });
console.log(
  `${count.done} checks, ${Object.keys(departments).length} departments, ${rules.length} rules, ${Object.keys(team).length} agents, ${bad.length} planted mistakes, ${count.failed} failed`,
);
