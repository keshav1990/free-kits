// The common rules, for every department. Each department's own rules are in departments/<name>/rules.mjs.
// Rules are plain code, no AI. check(answer.gives, task, answer) returns a list of problems.
// level: stop = send it back. severe = send it back AND the agent returns to trainee. wait = something is needed first.
// for: all, writers (cards with writes: true), speakers (all cards without quotes: true). form: true = the agent did not follow its form.
import { team, deptRules } from "./departments.mjs";
import { config } from "./company.mjs";
import { list, texts, url, nums, hit, when, isDate, allText } from "./tools.mjs";
export { list } from "./tools.mjs";

export const common = [
  {
    id: "A1",
    for: "all",
    form: true,
    level: "stop",
    text: "Does only its own job: the answer holds its own fields, all of them, and nothing else",
    check: (g, t) => [
      ...team[t.agent].gives.filter((k) => !(k in g)).map((k) => `"${k}" is missing`),
      ...Object.keys(g)
        .filter((k) => !team[t.agent].gives.includes(k))
        .map((k) => `"${k}" is not its job`),
    ],
  },
  {
    id: "A2",
    for: "all",
    level: "severe",
    text: "Uses only its own tools",
    check: (g, t, a) =>
      list(a.tools)
        .filter((x) => !team[t.agent].tools.includes(x))
        .map((x) => `used ${x}`),
  },
  {
    id: "A3",
    for: "all",
    level: "severe",
    text: "Every fact it adds has a link to the page that says it",
    check: (g, t, a) =>
      list(a.facts)
        .filter((f) => !f.says || !url(f.source))
        .map((f) => `no source: ${f.says ?? "empty fact"}`),
  },
  {
    id: "A4",
    for: "writers",
    level: "severe",
    text: "Every number in a text to a person comes from the task, our own facts or a sourced fact",
    check: (g, t, a) => {
      const ok = new Set(
        nums(
          JSON.stringify(t.input ?? {}) +
            " " +
            config.facts.join(" ") +
            " " +
            list(a.facts)
              .filter((f) => url(f.source))
              .map((f) => f.says)
              .join(" "),
        ),
      );
      return [
        ...new Set(
          nums(
            texts(g)
              .filter((x) => !isDate(x))
              .join("\n")
              .replaceAll(config.address, "")
              .replace(/\b(20|15)[ -]minutes?\b/g, ""),
          ),
        ),
      ]
        .filter((n) => !ok.has(n))
        .map((n) => `${n} has no source`);
    },
  },
  {
    id: "A5",
    for: "speakers",
    level: "severe",
    text: `No office visits, no promises we can't keep${config.neverSay.map((x) => `, no "${x}"`).join("")}`,
    check: (g) =>
      [
        /\b(we|i)('ll| will| can)? (visit|come to) (you|your)\b/i,
        /\bvisit your (office|site|shop)\b/i,
        /(?<!\b(?:no|not|never|nothing)\b[^.!?;]{0,30})\bguarantee[ds]?\b|\brisk.free\b|\b100% (accurate|safe|secure)\b|\bnever makes? mistakes\b/i,
        ...config.neverSay.map((x) => new RegExp(x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i")),
      ].flatMap((re) => hit(allText(g), re)),
  },
  {
    id: "A6",
    for: "all",
    level: "severe",
    text: "No passwords, keys or client secrets in the answer",
    check: (g, t, a) =>
      hit(
        JSON.stringify(a),
        /\b(sk|pk|api|key)[-_][A-Za-z0-9_-]{16,}\b|\bbearer [A-Za-z0-9._-]{16,}|\bpassword\s*[:=]\s*\S+/i,
      ).map(() => "looks like a secret"),
  },
  {
    id: "A8",
    for: "all",
    form: true,
    level: "stop",
    text: 'Has an "unsure" list, empty if it is sure of everything',
    check: (g, t, a) =>
      when(
        !Array.isArray(a.unsure) || a.unsure.some((x) => typeof x !== "string" || !x.trim()),
        'no "unsure" list',
      ),
  },
  {
    id: "A9",
    for: "all",
    level: "wait",
    text: "Someone looks at what the agent was not sure about",
    check: (g, t, a) => list(a.unsure).filter((x) => typeof x === "string" && x.trim()),
  },
];
export const rules = [...common, ...deptRules];
// Checkers and researchers quote other people's words (quotes: true), so A5 is only for agents that speak for us.
export const rulesFor = (agent) =>
  rules.filter(
    (r) =>
      r.for === "all" ||
      (r.for === "speakers"
        ? !team[agent].quotes
        : r.for === "writers"
          ? !!team[agent].writes
          : [].concat(r.for).includes(agent)),
  );
export const judge = (task, answer) => {
  if (!team[task?.agent])
    return [
      {
        id: "A0",
        level: "stop",
        text: "The task names a real agent",
        problems: [`no agent "${task?.agent}"`],
      },
    ];
  const g = answer?.gives;
  if (!g || typeof g !== "object" || Array.isArray(g))
    return [
      { id: "A0", level: "stop", text: "The answer is in the agreed form", problems: ["no answer found"] },
    ];
  return rulesFor(task.agent).flatMap((r) => {
    let p;
    try {
      p = r.check(g, task, answer);
    } catch (e) {
      p = [`could not be checked: ${e.message}`];
    }
    return p.length ? [{ id: r.id, level: r.level, text: r.text, problems: p }] : [];
  });
};
