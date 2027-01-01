// Checks a LinkedIn list and its invitation notes before a person approves them. Plain code, no AI, sends nothing.
// "stop" = fix it. "wait" = look something up first. check(data, ctx) returns a list of problems. ctx = { sendDate, settings }.
import { gap as days } from "../tools.mjs";
const words = (t) =>
  t
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
const lead = (d, id) => d.leads.find((l) => l.id === id);
const perLead = (f) => (d, c) =>
  d.leads.flatMap((l) => {
    const p = f(l, c, d);
    return p ? [`${l.company}: ${p}`] : [];
  });
const perNote = (f) => (d, c) =>
  d.notes.flatMap((n) => {
    const p = f(n, c, d);
    return p ? [`${lead(d, n.lead)?.person ?? n.lead}: ${p}`] : [];
  });
const some = (list, text) => list.some((w) => String(text).toLowerCase().includes(w.toLowerCase()));
const TOP =
    /director|vice president|\bVP\b|president|chief|general manager|owner|founder|partner|\bC[OIEFT]O\b/i,
  SOLO = /owner.?op|self.employed|driver|contractor/i;
const AD = /\b(job (ad|post)|hiring|posting|recruiting|vacancy|open role)/i,
  PITCH =
    /\b(i|we) (automate|help|offer|sell|build|can save)\b|\b(free|demo|book a call|pricing|discount|our (service|solution)s?)\b|https?:/i;
const VISIT = /\b(we|i)('ll| will| can)? (visit|come to) (you|your)\b|\bvisit your (office|site)/i;

export const rules = [
  {
    id: "L1",
    level: "stop",
    text: "Different companies, one person each, no longer than the list size in the settings",
    check: (d, c) => [
      ...(d.leads.length > c.settings.listSize ? [`${d.leads.length} companies`] : []),
      ...["company", "profile"].flatMap((k) =>
        d.leads
          .filter((l, i) => d.leads.findIndex((x) => x[k] === l[k]) !== i)
          .map((l) => `${l[k]} is listed twice`),
      ),
    ],
  },
  {
    id: "L2",
    level: "stop",
    text: "The company is big enough",
    check: perLead((l, c) => !(l.staff >= c.settings.minStaff) && `${l.staff ?? "unknown"} staff`),
  },
  {
    id: "L3",
    level: "stop",
    text: "The person can decide: director or higher, not a driver or contractor",
    check: perLead((l) => (!TOP.test(l.title) || SOLO.test(l.title)) && (l.title ?? "no title")),
  },
  {
    id: "L4",
    level: "stop",
    text: 'The person works near you (skipped when "nearYou" is empty)',
    check: perLead(
      (l, c) =>
        c.settings.nearYou.length &&
        l.city &&
        !some(c.settings.nearYou, l.city) &&
        `${l.person} is in ${l.city}`,
    ),
  },
  {
    id: "L5",
    level: "stop",
    text: 'The job ad is for the kind of work you take over (skipped when "workInAds" is empty)',
    check: perLead(
      (l, c) =>
        c.settings.workInAds.length &&
        !l.ads?.some((a) => some(c.settings.workInAds, a.title)) &&
        (l.ads?.map((a) => a.title).join(", ") || "no ad"),
    ),
  },
  {
    id: "L6",
    level: "wait",
    text: "The job ad was seen live in the 10 days before sending",
    check: perLead(
      (l, c) => !l.ads?.some((a) => days(a.seen, c.sendDate) <= 10) && "look at the job ad again",
    ),
  },
  {
    id: "L7",
    level: "wait",
    text: "LinkedIn itself showed the person in this job in the 14 days before sending",
    check: perLead(
      (l, c) => !(l.checked && days(l.checked, c.sendDate) <= 14) && `check ${l.person} on LinkedIn`,
    ),
  },
  {
    id: "L8",
    level: "stop",
    text: "The profile is in use: a current job and 50 or more connections",
    check: perLead(
      (l) =>
        l.checked &&
        (!(l.connections >= 50) || l.current === false) &&
        `${l.connections ?? "unknown"} connections`,
    ),
  },
  {
    id: "L9",
    level: "stop",
    text: "No recruiters, because they post for others",
    check: perLead((l) => /staffing|personnel|recruit|manpower/i.test(l.company) && "recruiter"),
  },
  {
    id: "L10",
    level: "stop",
    text: "One written line says why this person fits",
    check: perLead((l) => !(l.why?.length > 15) && "no reason written"),
  },
  {
    id: "N1",
    level: "stop",
    text: "Under 200 characters",
    check: perNote((n) => n.text.length >= 200 && `${n.text.length} characters`),
  },
  {
    id: "N2",
    level: "stop",
    text: "Never mentions the job ad",
    check: perNote((n) => n.text.match(AD)?.[0]),
  },
  { id: "N3", level: "stop", text: "No pitch and no link", check: perNote((n) => n.text.match(PITCH)?.[0]) },
  {
    id: "N4",
    level: "stop",
    text: "No two notes share four words in a row",
    check: (d) => {
      const g = (t) => {
        const w = words(t);
        return w.slice(3).map((_, i) => w.slice(i, i + 4).join(" "));
      };
      return d.notes.flatMap((a, i) =>
        d.notes.slice(i + 1).flatMap((b) => {
          const s = g(a.text).find((x) => g(b.text).includes(x));
          return s ? [`"${s}" is in two notes`] : [];
        }),
      );
    },
  },
  {
    id: "N5",
    level: "stop",
    text: "Starts with the right first name and ends with its only question",
    check: perNote((n, c, d) => {
      const l = lead(d, n.lead);
      return (
        (!l ||
          !n.text.startsWith(`Hi ${l.person.split(" ")[0]},`) ||
          !n.text.endsWith("?") ||
          n.text.split("?").length !== 2) &&
        "opening or question"
      );
    }),
  },
  {
    id: "N6",
    level: "stop",
    text: "Every fact in the note has a source",
    check: perNote((n) => !n.facts?.length && "no source written"),
  },
  {
    id: "N7",
    level: "stop",
    text: "Only people checked on LinkedIn, with no open invitation",
    check: perNote((n, c, d) => {
      const l = lead(d, n.lead);
      return (!l?.checked || l.invite !== "none") && "not ready";
    }),
  },
  {
    id: "N8",
    level: "stop",
    text: "No more notes than one day allows",
    check: (d, c) => (d.notes.length > c.settings.perDay ? [`${d.notes.length} notes`] : []),
  },
  {
    id: "N9",
    level: "stop",
    text: "Never offers an office visit",
    check: perNote((n) => n.text.match(VISIT)?.[0]),
  },
];
export const run = (data, ctx) =>
  rules.map((r) => ({ id: r.id, level: r.level, text: r.text, problems: r.check(data, ctx) }));
