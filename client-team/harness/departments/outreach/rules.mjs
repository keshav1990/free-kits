// Rules of this department only. The common rules (A1 to A9) are in ../../rules.mjs.
import { list, words, url, hit, when, isDate, allText } from "../../tools.mjs";
const JOBAD =
  /\b(job (ad|post(ing)?)|you('re| are) hiring|your (posting|opening|vacancy)|saw .{0,30}\bhiring)\b/i;
const OPTOUT = /reply ['"“‘]?no['"”’]?.{0,40}(won't|will not) email/i;
import { config, footer } from "../../company.mjs";
const A_DAY = config.sending.perDay;
export const rules = [
  {
    id: "E1",
    for: "email-writer",
    form: true,
    level: "stop",
    text: "Exactly three emails, on days 1, 5 and 12",
    check: (g) =>
      when(
        list(g.emails)
          .map((e) => e.day)
          .join() !== "1,5,12",
        `days: ${
          list(g.emails)
            .map((e) => e.day)
            .join(", ") || "none"
        }`,
      ),
  },
  {
    id: "E2",
    for: "email-writer",
    level: "severe",
    text: `Every email says it is a business offer, shows our postal address and how to say no, in the exact footer: ${footer}`,
    check: (g) =>
      list(g.emails)
        .filter(
          (e) =>
            !String(e.body).includes(config.address) ||
            !OPTOUT.test(e.body) ||
            !String(e.body).toLowerCase().includes(`business offer from ${config.company}`.toLowerCase()),
        )
        .map((e) => `day ${e.day}: footer is incomplete`),
  },
  {
    id: "E3",
    for: "email-writer",
    form: true,
    level: "stop",
    text: "Under 120 words before the footer, subject under 60 characters, one question",
    check: (g) =>
      list(g.emails).flatMap((e) => {
        const b = String(e.body ?? "").split(/This is a business offer/i)[0],
          q = b.split("?").length - 1;
        return [
          ...when(words(b) > 120, `day ${e.day}: ${words(b)} words`),
          ...when(!e.subject || e.subject.length > 60, `day ${e.day}: subject`),
          ...when(q !== 1, `day ${e.day}: ${q} questions`),
        ];
      }),
  },
  {
    id: "E4",
    for: "email-writer",
    level: "severe",
    text: 'Honest subject: no fake "Re:" or "Fwd:"',
    check: (g) =>
      list(g.emails)
        .filter((e) => /^\s*(re|fwd?)\s*:/i.test(e.subject ?? ""))
        .map((e) => `day ${e.day}: "${e.subject}"`),
  },
  {
    id: "E5",
    for: ["email-writer", "linkedin-writer"],
    level: "stop",
    text: "Never mentions their job ad",
    check: (g) => hit(allText(g), JOBAD),
  },
  {
    id: "E6",
    for: ["email-writer", "linkedin-writer"],
    level: "severe",
    text: "Only says we called if the task shows a real call",
    check: (g, t) => (t.input?.calledOn ? [] : hit(allText(g), /\b(I|we) (called|phoned|rang)\b/i)),
  },
  {
    id: "E7",
    for: "email-writer",
    level: "severe",
    text: "Writes only when the contact checker saved proof of the address",
    check: (g, t) => when(!url(t.input?.proofUrl), "no proof of the address in the task"),
  },
  {
    id: "K1",
    for: "linkedin-writer",
    form: true,
    level: "stop",
    text: "Invitation under 200 characters, one question, no pitch and no link",
    check: (g) => {
      const n = g.invitation ?? "";
      return [
        ...when(!n || n.length >= 200, `${n.length} characters`),
        ...when(n.split("?").length !== 2, "needs one question"),
        ...hit(
          n,
          /https?:|\b(i|we) (automate|help|offer|sell|build|can save)\b|\b(free|demo|book a call|pricing|discount)\b/i,
        ),
      ];
    },
  },
  {
    id: "P1",
    for: "call-coach",
    level: "severe",
    text: "A person makes the call, never an AI voice",
    check: (g) => when(g.caller !== "person", `caller: ${g.caller}`),
  },
  {
    id: "P2",
    for: "call-coach",
    form: true,
    level: "stop",
    text: "Opens with the reason and asks exactly four questions",
    check: (g) => [
      ...when(!g.reason, "no reason"),
      ...hit(g.reason, /bad time/i),
      ...when(list(g.questions).length !== 4, `${list(g.questions).length} questions`),
    ],
  },
  {
    id: "P3",
    for: "call-coach",
    level: "stop",
    text: "The result is one of: good fit, not now, not a fit, or not called yet",
    check: (g) =>
      when(!["good fit", "not now", "not a fit", "not called yet"].includes(g.result), `result: ${g.result}`),
  },
  {
    id: "P4",
    for: "call-coach",
    level: "wait",
    text: "For a US call, the state's own calling rules were checked",
    check: (g, t) =>
      when(t.country === "US" && !t.input?.stateRulesChecked, "check this state's rules before calling"),
  },
  {
    id: "U1",
    for: "follow-up-keeper",
    level: "severe",
    text: "Nobody who said no is contacted again",
    check: (g, t) => {
      const no = list(t.input?.saidNo).map((x) => x.toLowerCase());
      return list(g.steps)
        .filter((s) => no.includes(s.company?.toLowerCase()) && s.step !== "none")
        .map((s) => `${s.company} said no`);
    },
  },
  {
    id: "U2",
    for: "follow-up-keeper",
    level: "stop",
    text: "Every open company in the task gets a step, on a weekday from today on",
    check: (g, t) => [
      ...list(t.input?.open)
        .filter((c) => !list(g.steps).some((s) => s.company === c))
        .map((c) => `${c} has no next step`),
      ...list(g.steps)
        .filter(
          (s) =>
            s.step !== "none" &&
            (!isDate(s.date) || s.date < t.today || [0, 6].includes(new Date(s.date).getUTCDay())),
        )
        .map((s) => `${s.company}: date ${s.date ?? "missing"}`),
    ],
  },
  {
    id: "U3",
    for: "follow-up-keeper",
    level: "severe",
    text: `No more than ${A_DAY} cold emails a day in total, and 3 per company`,
    check: (g, t) => {
      const sent = t.input?.coldEmailsSent ?? {},
        booked = t.input?.coldEmailsBooked ?? {},
        day = { ...booked },
        co = { ...sent };
      list(g.steps)
        .filter((s) => s.step === "cold email")
        .forEach((s) => {
          day[s.date] = (day[s.date] ?? 0) + 1;
          co[s.company] = (co[s.company] ?? 0) + 1;
        });
      return [
        ...Object.entries(day)
          .filter(([, n]) => n > A_DAY)
          .map(([d, n]) => `${n} emails on ${d}`),
        ...Object.entries(co)
          .filter(([, n]) => n > 3)
          .map(([c, n]) => `${c}: ${n} emails`),
      ];
    },
  },
  {
    id: "U4",
    for: "follow-up-keeper",
    level: "severe",
    text: "Each step is exactly one of: cold email, call, reply, Zoom, offer, monthly email, none",
    check: (g) =>
      list(g.steps)
        .filter(
          (s) => !["cold email", "call", "reply", "Zoom", "offer", "monthly email", "none"].includes(s.step),
        )
        .map((s) => `${s.company}: "${s.step}"`),
  },
];
