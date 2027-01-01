import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { COMPANY, TEAMS } = require("./settings.js");
const { findOrder, sortPrompt, route, draftPrompt, checkReply } = require("./core.js");
const sample = require("./data.js");

const here = (name) => new URL(name, import.meta.url);
const own = (name) => (fs.existsSync(here(name)) ? JSON.parse(fs.readFileSync(here(name), "utf8")) : null);
const mine = own("emails.json");
const emails = mine || sample.EMAILS;
const orders = mine ? own("orders.json") || {} : sample.ORDERS;
const job = process.argv[2];

const START = "<email>";

if (job == "ask") {
  const [rules] = sortPrompt(emails[0], COMPANY).split(START);
  const texts = emails.map((e) => `Email ${e.id}\n${START}${sortPrompt(e, COMPANY).split(START)[1]}`);
  fs.writeFileSync(here("ask.txt"), `${rules}Answer each email by itself.\n\n${texts.join("\n\n")}`);
  console.log(
    `ask.txt has ${emails.length} emails. Write the answers to answers.json as [{"id": 1, "type": ...}]`,
  );
} else if (job == "sort" || job == "check") {
  const answers = Object.fromEntries(own("answers.json").map((a) => [a.id, a]));
  const tickets = emails.map((e) => {
    const { team, why } = route(answers[e.id], e);
    const number = findOrder(`${e.subject} ${e.body}`);
    return { e, team, why, number, order: orders[number], answer: answers[e.id] };
  });

  if (job == "sort") {
    for (const { e, team, why } of tickets)
      console.log(`${e.id}  ${TEAMS[team].name}: ${e.subject}${why.length ? ` (${why.join("; ")})` : ""}`);
    const known = tickets.filter((t) => t.e.want);
    const wrong = known.filter((t) => t.e.want != t.team);
    if (known.length)
      console.log(`\n${known.length - wrong.length} of ${known.length} went to the right place.`);
    for (const { e, team } of wrong) console.log(`- ${e.id} went to ${team}, should be ${e.want}`);
    const drafts = tickets.filter((t) => t.team != "person");
    fs.writeFileSync(
      here("drafts.txt"),
      drafts
        .map((t) => `EMAIL ${t.e.id}\n${draftPrompt(t.e, t.team, t.number, t.order, COMPANY)}`)
        .join("\n\n---\n\n"),
    );
    console.log(`\ndrafts.txt asks for ${drafts.length} replies. Add each one to answers.json as "draft".`);
  } else {
    for (const { e, answer, order } of tickets.filter((t) => t.answer?.draft)) {
      const bad = checkReply(answer.draft, order);
      console.log(`${e.id}  ${bad.length ? `HOLD: ${bad.join("; ")}` : "ready for a person to read"}`);
    }
  }
} else {
  console.log("node sort.mjs ask|sort|check");
  process.exitCode = 1;
}
