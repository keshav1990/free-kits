// The last check before an outreach email leaves. It can't send. An email goes only if every check passes. Sending is off until data/company.json turns it on.
// A folder holds one company: contact, email, panel and critic, each as <name>.task.json and <name>.answer.json, and optionally looked.txt
// (what Claude checked about everything the agents were not sure of).
import { existsSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { config, DATA, prices, ours } from "./team.mjs";
import { judge, list } from "./rules.mjs";
import { did, saidNo } from "./pipeline.mjs";
import { gap, hash, isMain, readAnswer } from "./tools.mjs";
import { level } from "./harness.mjs";
import { activity } from "./activity.mjs";
const { log, note } = activity(DATA);
const S = config.sending,
  FROM = S.from,
  A_DAY = S.perDay,
  PER_COMPANY = 3,
  DAYS = [1, 5, 12];
const mark = (s) => hash(String(s).trim().toLowerCase());
const local = (d) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: S.timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  );
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), weekday: p.weekday };
};
const sent = () => log().filter((e) => e.kind === "sent");
const same = (a, b) =>
  String(a ?? "")
    .trim()
    .toLowerCase() ===
  String(b ?? "")
    .trim()
    .toLowerCase();

export const ready = (dir, day, now = new Date()) => {
  const parts = Object.fromEntries(
      ["contact", "email", "panel", "critic"].map((n) => [
        n,
        { t: readAnswer(join(dir, `${n}.task.json`)), a: readAnswer(join(dir, `${n}.answer.json`)) },
      ]),
    ),
    out = [];
  const agents = {
    contact: "contact-checker",
    email: "email-writer",
    panel: "customer-panel",
    critic: "critic",
  };
  for (const [n, { t, a }] of Object.entries(parts)) {
    if (!t || !a?.gives) {
      out.push(`${n}: missing`);
      continue;
    }
    if (t.agent !== agents[n]) out.push(`${n}: made by the wrong agent`);
    judge(t, a)
      .filter((f) => f.level !== "wait")
      .forEach((f) => out.push(`${n}: ${f.id} ${f.problems.join("; ")}`));
  }
  if (out.length) return { problems: out };
  const c = parts.contact.a.gives,
    w = parts.email,
    mail = list(w.a.gives.emails).find((e) => e.day === day),
    t = local(now),
    to = String(c.email ?? ""),
    domain = to.split("@")[1];
  if (!mail) return { problems: [`no email for day ${day}`] };
  const hold = (bad, why) => bad && out.push(why),
    mine = sent().filter((e) => same(e.company, c.company)),
    seen = (n) => {
      const p = parts[n].t.input ?? {},
        text = JSON.stringify(p.work ?? "");
      return (
        text.includes(JSON.stringify(mail.body).slice(1, -1)) &&
        text.includes(JSON.stringify(mail.subject).slice(1, -1))
      );
    };
  hold(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}$/i.test(to), "no single, plain address");
  hold(c.refusesOffers !== false, "the site refuses offers, or this was not checked");
  hold(
    !same(c.company, w.t.input?.company) || c.proofUrl !== w.t.input?.proofUrl,
    "the email was written for another company or another proof",
  );
  hold(!Object.hasOwn(config.currency, w.t.country), `only ${Object.keys(config.currency).join(", ")}`);
  hold(!seen("panel"), "the pretend buyers read a different text");
  hold(!seen("critic"), "the critic read a different text");
  hold(
    JSON.stringify(parts.critic.t.input?.votes) !== JSON.stringify(parts.panel.a.gives.votes),
    "the critic saw other votes",
  );
  hold(parts.critic.a.gives.verdict !== "send", "the critic said no");
  for (const a of Object.values(agents))
    hold(!["trainee", "trusted"].includes(level(a)), `the ${a} has not passed its test cases: ${level(a)}`);
  hold(
    Object.values(parts).some((p) => list(p.a.unsure).length) && !existsSync(join(dir, "looked.txt")),
    "an agent was not sure, and nobody looked",
  );
  hold(
    !prices.approved &&
      /(\$|\b(CAD|USD)\b)\s?\d|\d\s?(dollars|CAD|USD)\b/i.test(`${mail.subject} ${mail.body}`),
    "it names a price, and the prices are not approved",
  );
  hold(
    ours.demoLine.number &&
      !ours.demoLine.confirmed &&
      `${mail.subject} ${mail.body}`.replace(/\D/g, "").includes(ours.demoLine.number.replace(/\D/g, "")),
    "nobody has test-called the demo line yet",
  );
  hold(config.sample === true, "data/company.json is still the sample company");
  hold(S.enabled !== true, "sending is switched off in data/company.json");
  hold(!ours.mailbox.signed, "the mailbox signature (SPF, DKIM, DMARC) is not confirmed");
  hold(saidNo({ company: c.company, email: to, domain }), "they said no");
  hold(
    ["Sat", "Sun"].includes(t.weekday) || t.hour < S.fromHour || t.hour >= S.toHour,
    `only on weekdays from ${S.fromHour} to ${S.toHour}, ${S.timezone}`,
  );
  hold(sent().filter((e) => e.day === t.day).length >= A_DAY, `${A_DAY} emails already went out today`);
  hold(mine.length >= PER_COMPANY, `${PER_COMPANY} emails already went to them`);
  hold(
    mine.some((e) => e.mail === day),
    `day ${day} already went out`,
  );
  hold(
    sent().some((e) => e.address === mark(to) && !same(e.company, c.company)),
    "this address was used for another company",
  );
  const first = mine.find((e) => e.mail === 1);
  hold(day !== 1 && !first, "day 1 has not gone out");
  hold(day !== 1 && first && gap(first.day, t.day) < day - 1, `too early for day ${day}`);
  hold(existsSync(join(DATA, "NO-EMAILS")), "The approver stopped all emails");
  return {
    problems: out,
    mail: { from: FROM, to, subject: mail.subject, body: `${mail.body}\n${ours.contact}` },
    company: c.company,
    job: w.t.job ?? w.t.id,
    today: t.day,
  };
};
// Only after the mailbox really accepted it. The address is kept as a mark, not in plain text.
export const went = (dir, day, id, now = new Date()) => {
  if (!id) throw new Error("Give the message id the mailbox returned.");
  const r = ready(dir, day, now);
  if (r.problems.length) throw new Error(`This email was not allowed: ${r.problems.join("; ")}`);
  note({
    kind: "sent",
    agent: "email-writer",
    job: r.job,
    did: `Email for day ${day} went out`,
    company: r.company,
    address: mark(r.mail.to),
    mail: day,
    day: r.today,
    message: mark(id),
  });
  return "Noted.";
};

if (isMain(import.meta.url)) {
  const [what, dir, day, id] = process.argv.slice(2);
  if (!["ready", "went"].includes(what) || !dir || !DAYS.includes(Number(day))) {
    console.log(
      "node harness/mail.mjs ready <folder> <1|5|12>   |   node harness/mail.mjs went <folder> <1|5|12> <message id>",
    );
    process.exit(2);
  }
  try {
    if (what === "went") {
      console.log(went(dir, Number(day), id));
      did(basename(resolve(dir)), `email ${DAYS.indexOf(Number(day)) + 1}`);
    } else {
      const r = ready(dir, Number(day));
      if (r.problems.length) {
        console.log(`HOLD\n- ${r.problems.join("\n- ")}`);
        process.exitCode = 1;
      } else console.log(`SEND exactly this, once\n${JSON.stringify(r.mail, null, 1)}`);
    }
  } catch (e) {
    console.log(`STOPPED: ${e.message}`);
    process.exitCode = 2;
  }
}
