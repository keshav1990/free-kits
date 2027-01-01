// node linkedin/test.mjs   The clean sample must pass, and each planted mistake must be caught by its own rule and no other.
import { readFileSync } from "node:fs";
import { checks } from "../checks.mjs";
import { rules, run } from "./rules.mjs";
const good = JSON.parse(readFileSync(new URL("../sample/linkedin-list.json", import.meta.url), "utf8")),
  ctx = {
    sendDate: "2027-02-02",
    settings: {
      perDay: 2,
      listSize: 3,
      minStaff: 200,
      nearYou: ["Springfield", "Shelbyville"],
      workInAds: ["dispatch", "order"],
    },
  };
const hits = (d) =>
  run(d, ctx)
    .filter((r) => r.problems.length)
    .map((r) => r.id)
    .join();
const L = (k, v) => (d) => {
    d.leads[0][k] = v;
  },
  N = (text) => (d) => {
    d.notes[0].text = text;
  };
const bad = [
  ["L1", L("company", good.leads[1].company)],
  ["L1", L("profile", good.leads[1].profile)],
  ["L2", L("staff", 90)],
  ["L2", L("staff", undefined)],
  ["L3", L("title", "Clerk")],
  ["L3", L("title", "Owner operator")],
  ["L4", L("city", "Faraway")],
  [
    "L5",
    (d) => {
      d.leads[0].ads[0].title = "Chef";
    },
  ],
  [
    "L6",
    (d) => {
      d.leads[0].ads[0].seen = "2027-01-10";
    },
  ],
  ["L7", L("checked", "2027-01-01")],
  ["L8", L("connections", 6)],
  ["L8", L("current", false)],
  ["L9", L("company", "Best Staffing")],
  ["L10", L("why", "")],
  ["N1", N(`Hi Dana, ${"long ".repeat(45)}ok?`)],
  ["N2", N("Hi Dana, I saw your job posting. Busy week?")],
  ["N3", N("Hi Dana, we automate dispatch. Interested?")],
  ["N3", N("Hi Dana, look at https://x.example. Interested?")],
  ["N4", N("Hi Dana, curious how large order desks cope at month end. Any trick?")],
  ["N5", N("Hi Omar, busy week?")],
  ["N5", N("Hi Dana, busy? Or not?")],
  [
    "N6",
    (d) => {
      d.notes[0].facts = [];
    },
  ],
  [
    "N7",
    (d) => {
      d.leads[0].invite = "pending";
    },
  ],
  [
    "N8",
    (d) => {
      d.leads.push({ ...d.leads[0], id: "c", company: "Third", profile: "p3", person: "Lee Grant" });
      d.notes.push({ lead: "c", text: "Hi Lee, quiet January so far?", facts: ["x"] });
    },
  ],
  ["N9", N("Hi Dana, I can visit your office. Tuesday?")],
];
const { ok, count } = checks();
ok("clean sample", hits(good) === "", hits(good));
bad.forEach(([id, edit], i) => {
  const d = structuredClone(good);
  edit(d);
  ok(`${i} ${id}`, hits(d) === id, `caught by ${hits(d) || "nothing"}`);
});
for (const r of rules)
  ok(
    `${r.id} has a planted mistake`,
    bad.some(([id]) => id === r.id),
  );
console.log(`linkedin: ${rules.length} rules, ${bad.length} planted mistakes, ${count.failed} failed`);
