// What is true about the company, for every department. It all comes from data/company.json: change that file, never this one.
// Tests and exams always use sample/company.json, because their cases are written for that made-up company.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, dirname, join } from "node:path";
const HERE = dirname(fileURLToPath(import.meta.url)),
  [, prog = "", word = ""] = process.argv;
const training =
  process.env.TEAM_SAMPLE === "1" ||
  (basename(prog) === "harness.mjs" && ["sit", "exam", "weekly", "weekend"].includes(word));
export const DATA = process.env.HARNESS_DATA || process.env.TEAM_DATA || join(HERE, "..", "data"); // your own records, kept apart from the machine
const own = join(process.env.TEAM_DATA || join(HERE, "..", "data"), "company.json"),
  file = training ? join(HERE, "sample", "company.json") : own;
export const settingsFiles = [own, join(HERE, "sample", "company.json")];
export const config = (() => {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    console.log(`STOPPED: ${file} can't be read: ${e.message}`);
    process.exit(2);
  }
})();

export const countries = Object.keys(config.currency);
export const footer = `This is a business offer from ${config.company}, ${config.address}. Reply 'no' and I won't email again.`;
// The critic always gets this list, so a good email is never refused for a fact we forgot to hand over.
export const ours = {
  facts: [
    `We are ${config.company}, at ${config.address}`,
    ...config.facts,
    ...(config.bookingLink ? [`The booking link ${config.bookingLink} opens our calendar`] : []),
  ],
  demoLine: config.demoLine,
  mailbox: config.mailbox,
  contact: config.contact,
};
export const prices = config.prices;
// Four buyers from the company's own trade. 3 of 4 must say yes (rule V2).
export const panels = config.buyers;
export const panelFor = (t) =>
  t.track === "big"
    ? panels.big
    : Object.hasOwn(panels, t.market) && t.market !== "big"
      ? panels[t.market]
      : panels["small business"];
export const markets = [...Object.keys(panels).filter((m) => m !== "big"), "big company"];

// Skills and examples hold {{words}} like these, filled in when a brief is written. The exam mark is taken before filling in, so a new address needs no new exam.
const WORDS = {
  company: config.company,
  address: config.address,
  sender: config.sender,
  service: config.service,
  footer,
  tools: config.tools.join(", "),
  signs: config.signs.join("; "),
  zoom: config.bookingLink
    ? `Day 5 or 12 may offer a 20-minute Zoom call: ${config.bookingLink}`
    : "Offer a call only if the task does",
};
export const fill = (v) => {
  if (typeof v === "string")
    return v.replace(/\{\{(\w+)\}\}/g, (_, k) => {
      if (!(k in WORDS)) throw new Error(`Unknown word {{${k}}}`);
      return WORDS[k];
    });
  if (Array.isArray(v)) return v.map(fill);
  return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)])) : v;
};
