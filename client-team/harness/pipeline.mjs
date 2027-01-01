// The company list. Every open company has one next step and a date. This file plans and hands work over. It can't send, call or buy anything.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { config, DATA, ours } from "./team.mjs";
import { markets } from "./company.mjs";
import { DAY, host, isMain, readJson } from "./tools.mjs";
const LIST = process.env.PIPELINE || join(DATA, "pipeline.json");
const plus = (d, n) => new Date(Date.parse(d) + n * DAY).toISOString().slice(0, 10);
const weekday = (d) => {
  const w = new Date(d).getUTCDay();
  return w === 6 ? plus(d, 2) : w === 0 ? plus(d, 1) : d;
};
// The six touches. Calls count only when someone is chosen to make them, LinkedIn only when the person is there.
const TOUCH = [
  ["email 1", 1],
  ["call 1", 2],
  ["linkedin", 3],
  ["email 2", 5],
  ["call 2", 8],
  ["email 3", 12],
];
const REWRITES = 2;
const AFTER = {
  // what happened last: [who does the next step, what, days to wait]
  found: ["contact-checker", "Find the right person and prove the address", 0],
  ready: ["email-writer", "Write the three emails", 0],
  written: ["customer-panel", "Four buyers judge the emails", 0],
  "buyers yes": ["critic", "Say if it is worth sending", 0],
  "no address": ["a person", "Call them. No email, because the address is not proven", 0],
  replied: ["approver", "Answer within one business hour, with two Zoom times", 0],
  "zoom booked": ["zoom-preparer", "One-page brief and the right demo", 0],
  "good fit": ["proposal-writer", "One-page offer, the same day", 0],
  "offer written": ["approver", "Approve the offer and its price", 0],
  "offer approved": ["approver", "Send the offer", 0],
  "offer change": ["proposal-writer", "Change the offer as the approver asked", 0],
  won: ["builder", "Build it with made-up data", 0],
  built: ["delivery-inspector", "Test it: normal, edge cases, attempts to break it", 0],
  "inspection fix": ["builder", "Fix what the inspector found", 0],
  "inspection pass": ["approver", "Approve going live", 0],
  "not now": ["a person", "Call again, or sooner at a new sign", 90],
  "not a fit": null,
  no: null,
  refuses: null,
  lost: null,
};
const OTHER = [
  "buyers no",
  "critic no",
  "critic yes",
  "offer sent",
  "live",
  ...TOUCH.map((t) => t[0]),
  "offer call",
  "sample call",
  "example",
  "still a priority",
  "first week call",
  "report",
  "review asked",
  "next package",
];
const STOP = ["no", "refuses", "not a fit", "lost"];
export const next = (r, today, { caller = null } = {}) => {
  const done = r.done ?? [],
    what = done.map((d) => d.what),
    last = done.at(-1),
    on = (w) => done.findLast((d) => d.what === w)?.on;
  const step = (who, act, date) => ({
    who,
    do: act,
    on: weekday(date < today ? today : date),
    late: date < today,
  });
  if (!last) throw new Error(`${r.company}: nothing noted yet. Start with "found".`);
  const odd = what.find((w) => !(w in AFTER) && !OTHER.includes(w));
  if (odd) throw new Error(`${r.company}: "${odd}" is not a known step.`);
  if (what.some((w) => STOP.includes(w))) return null; // a no stays a no
  if (last.what === "buyers no" || last.what === "critic no")
    return what.filter((w) => w === "written").length >= REWRITES
      ? step("approver", `Rejected ${REWRITES} times. Give us something new to show, or drop it`, last.on)
      : step("email-writer", "Rewrite, using the reasons", last.on);
  if (last.what in AFTER) {
    const [who, act, wait] = AFTER[last.what];
    if (last.what === "zoom booked" && r.zoom) return step(who, act, plus(r.zoom, -1));
    return step(who, act, plus(last.on, wait));
  }
  const row = (list, start) => {
    for (const [name, day, who, act] of list)
      if (!what.includes(name)) return step(who, act, plus(start, day));
  };
  if (what.includes("live")) {
    const s = on("live"),
      soon = row(
        [
          ["first week call", 7, "a person", "Ask how the first real calls went"],
          ["review asked", 30, "approver", "Ask for a Google review and one introduction"],
          ["next package", 90, "approver", "Show the next package, with their own numbers"],
        ],
        s,
      ),
      rep = step("client-keeper", "Monthly report", plus(on("report") ?? s, 30));
    return !soon || rep.on <= soon.on ? rep : soon;
  }
  if (what.includes("offer sent"))
    return (
      row(
        [
          ["offer call", 2, "a person", "Call to answer questions"],
          ["sample call", 5, "approver", "Send a sample call made for them"],
          ["example", 10, "approver", "Send one result from the same trade"],
          ["still a priority", 21, "approver", "Ask if it is still a priority"],
        ],
        on("offer sent"),
      ) ?? step("a person", "Call again, or sooner at a new sign", plus(last.on, 90))
    );
  if (what.includes("critic yes")) {
    const start = on("email 1");
    if (!start) return { ...step("mail.mjs", "Send email 1 if every check passes", last.on), day: 1 };
    for (const [name, day] of TOUCH) {
      if (what.includes(name) || (name.startsWith("call") && !caller) || (name === "linkedin" && !r.linkedin))
        continue;
      return name.startsWith("email")
        ? { ...step("mail.mjs", `Send ${name} if every check passes`, plus(start, day - 1)), day }
        : name === "linkedin"
          ? step("approver", "Approve a LinkedIn invitation", plus(start, day - 1))
          : step(caller, "Call them", plus(start, day - 1));
    }
    return step("a person", "Call again, or sooner at a new sign", plus(last.on, 90));
  }
  throw new Error(`${r.company}: "${last.what}" does not fit here.`);
};
// Builds the next agent's task from the answers in a company's folder, so nothing is left out by hand.
export const hand = (dir, to) => {
  const read = (n) => JSON.parse(readFileSync(join(dir, `${n}.json`), "utf8")),
    t = read("email.task"),
    a = read("email.answer"),
    base = Object.fromEntries(["track", "market", "country", "today", "job"].map((k) => [k, t[k]])),
    key = t.id.replace(/-email.*/, "");
  if (to === "panel")
    return {
      ...base,
      id: `${key}-panel`,
      agent: "customer-panel",
      input: { workType: "email", work: a.gives.emails },
    };
  if (to === "critic") {
    const c = read("contact.answer").gives;
    return {
      ...base,
      id: `${key}-critic`,
      agent: "critic",
      input: {
        workType: "email",
        work: a.gives.emails,
        votes: read("panel.answer").gives.votes,
        facts: [
          ...a.facts.map((f) => `${f.says} (${f.source})`),
          ...(t.input?.research ?? []).map((r) => `Research handed to the writer: ${r}`),
          `${c.person} is ${c.role} at ${c.company}. The address ${c.refusesOffers === false ? "is published there, with no line refusing offers" : "was not cleared"} (${c.proofUrl})`,
          ...ours.facts,
        ],
      },
    };
  }
  throw new Error("Hand to panel or critic.");
};
const table = (list, today) =>
  list.companies
    .map((r) => ({
      company: r.company,
      market: r.market,
      country: r.country,
      last: r.done.at(-1).what,
      ...(next(r, today, list) ?? { who: null, do: "Closed", on: null }),
    }))
    .sort((x, y) => (x.on ?? "9").localeCompare(y.on ?? "9"));

export const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: config.sending.timezone }).format(new Date());
export const readList = () => readJson(LIST, { caller: null, companies: [] });
export const find = (list, id) => {
  const r = list.companies.find((x) => x.id === id);
  if (!r) throw new Error(`No company "${id}". Add it with: node harness/pipeline.mjs add`);
  return r;
};
const save = (file, v) => writeFileSync(file, JSON.stringify(v, null, 1));
const NO = join(DATA, "said-no.json");
const same = (a, b) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase();
export const saidNo = ({ company, email, domain }) =>
  readJson(NO, []).some((n) => same(n.company, company) || same(n.email, email) || same(n.domain, domain));
const add = ([id, company, market, country, website, ...sign]) => {
  if (!/^[a-z0-9-]+$/.test(id ?? "") || !sign.length)
    throw new Error(
      'add <id> "<company>" <market> <country> <website> "<the sign that they need you, with its link>"',
    );
  const list = readList();
  if (list.companies.some((x) => x.id === id || same(x.company, company)))
    throw new Error(`${company} is already on the list.`);
  if (!markets.includes(market))
    throw new Error(`"${market}" is not one of your markets: ${markets.join(", ")}`);
  if (!Object.hasOwn(config.currency, country))
    throw new Error(`"${country}" is not one of your countries: ${Object.keys(config.currency).join(", ")}`);
  if (!host(website)) throw new Error("The website must start with https://");
  if (saidNo({ company, domain: host(website) }))
    throw new Error(`${company} said no, or is on your "never contact" list.`);
  const track = market === "big company" ? { track: "big" } : {};
  list.companies.push({
    id,
    company,
    market,
    country,
    website,
    sign: sign.join(" "),
    ...track,
    done: [{ on: today(), what: "found" }],
  });
  save(LIST, list);
  return `${company} added. Next: node harness/run.mjs ${id}`;
};
export const did = (id, what, note) => {
  const list = readList(),
    company = find(list, id);
  company.done.push({ on: today(), what, ...(note ? { note } : {}) });
  const step = next(company, today(), list);
  save(LIST, list);
  if (["no", "refuses"].includes(what) && !saidNo(company)) {
    const email = readJson(join(DATA, "companies", id, "contact.answer.json"))?.gives.email;
    save(NO, [
      ...readJson(NO, []),
      {
        company: company.company,
        ...(company.website ? { domain: host(company.website) } : {}),
        ...(email ? { email } : {}),
      },
    ]);
  }
  return { company, step };
};
// The weekly numbers: how many companies ever got this far.
const count = () => {
  const all = readList().companies,
    got = (what) => all.filter((r) => r.done.some((d) => d.what === what)).length;
  return [
    ["on the list", "found"],
    ["emailed", "email 1"],
    ["replied", "replied"],
    ["Zoom booked", "zoom booked"],
    ["offer sent", "offer sent"],
    ["won", "won"],
    ["said no", "no"],
  ]
    .map(([name, what]) => `${name}: ${got(what)}`)
    .join("\n");
};

if (isMain(import.meta.url)) {
  const [what, ...a] = process.argv.slice(2);
  try {
    if (what === "next")
      table(readList(), today()).forEach((r) =>
        console.log(
          `${r.on ?? "          "}  ${r.company}: ${r.who ?? ""} ${r.who ? "-" : ""} ${r.do}${r.late ? " (late)" : ""}`,
        ),
      );
    else if (what === "add") console.log(add(a));
    else if (what === "did") {
      const { step } = did(...a);
      console.log(step ? `Next: ${step.on}, ${step.who}, ${step.do}` : "Closed");
    } else if (what === "count") console.log(count());
    else {
      console.log(
        `node harness/pipeline.mjs add <id> <company> <market> <country> <website> <sign> | next | count | did <company id> <what happened> [note]\nWhat can happen: ${[...Object.keys(AFTER), ...OTHER].join(", ")}`,
      );
      process.exitCode = 2;
    }
  } catch (e) {
    console.log(`STOPPED: ${e.message}`);
    process.exitCode = 2;
  }
}
