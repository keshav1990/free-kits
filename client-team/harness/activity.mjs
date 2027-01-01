// The activity log. One line per step, only ever added to. Private details are hidden before anything is saved.
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DAY, hash } from "./tools.mjs";
const KEEP = 90; // days the full text of a step is kept
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const HIDE = [
  [/\b(?:sk|pk|api|key|ghp|xox[a-z])[-_][A-Za-z0-9_-]{12,}/gi, "[secret hidden]"],
  [/\b(?:bearer|basic) +[A-Za-z0-9._~+/=-]{12,}/gi, "[secret hidden]"],
  [
    /\b(pass(?:word|code|phrase)?|pwd|secret|token|api[ _-]?key|pin)("?\s*(?:[:=]|\bis\b)\s*"?)[^\s",}]+/gi,
    "$1$2[secret hidden]",
  ],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[email hidden]"],
  [/(?<![\w-])(?:\d[ -]?){13,19}(?![\w-])/g, "[long number hidden]"],
  [/(?<![\w-])\+\d[\d\s().-]{7,}\d(?!\w)/g, "[phone hidden]"],
  [/(?<![\w-])(?:1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}(?![\w-])/g, "[phone hidden]"],
  [
    /\b\d{1,6} (?:[A-Z][\w'.-]* ){1,4}(?:Street|St|Road|Rd|Avenue|Ave|Drive|Dr|Lane|Ln|Boulevard|Blvd|Court|Ct|Crescent|Cres|Way|Place|Pl)\b\.?/g,
    "[address hidden]",
  ],
];
export const clean = (v, names = []) => {
  if (typeof v === "string")
    return [
      ...HIDE,
      ...names
        .flatMap((n) => [n, ...n.split(/\s+/).filter((x) => x.length > 2)])
        .map((n) => [new RegExp(`\\b${escape(n)}\\b`, "gi"), "[name hidden]"]),
    ].reduce((s, [re, to]) => s.replace(re, to), v);
  if (Array.isArray(v)) return v.map((x) => clean(x, names));
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [
        k,
        /^(pass(word|code)?|pwd|secret|token|api[_-]?key)$/i.test(k) ? "[secret hidden]" : clean(x, names),
      ]),
    );
  return v;
};

export const activity = (root) => {
  const file = join(root, "log.jsonl"),
    lines = () => (existsSync(file) ? readFileSync(file, "utf8").split("\n").filter(Boolean) : []);
  const log = () => lines().map((l) => JSON.parse(l));
  const textAt = (e) => join(root, "detail", `${hash(e.job)}-${e.step}.txt`);
  // Every line carries its own number, its step in the job, and a mark of the line before it, so a missing or changed line shows.
  const note = (entry, detail, names) => {
    const raw = lines(),
      all = raw.map((l) => JSON.parse(l)),
      { agent, skill, answer, call, job, task, kind, address, message, ...words } = entry;
    const e = {
      n: (all.at(-1)?.n ?? 0) + 1,
      when: new Date().toISOString().slice(0, 19) + "Z",
      ...(job ? { job, step: (all.findLast((x) => x.job === job)?.step ?? 0) + 1 } : {}),
      ...Object.fromEntries(
        Object.entries({ kind, agent, task, skill, answer, call, address, message }).filter(
          ([, v]) => v !== undefined,
        ),
      ),
      ...clean(words, names),
    };
    if (job && detail !== undefined && detail !== null) {
      const text = clean(
        typeof detail === "string" ? detail : JSON.stringify(clean(detail, names), null, 1),
        names,
      );
      mkdirSync(join(root, "detail"), { recursive: true });
      writeFileSync(textAt(e), text);
      e.text = hash(text);
    }
    e.before = raw.length ? hash(raw.at(-1)) : "first";
    appendFileSync(file, JSON.stringify(e) + "\n");
    return e;
  };
  // A job, step by step, in plain words.
  const story = (job) => {
    const mine = log().filter((e) => e.job === job);
    if (!mine.length) throw new Error(`Nothing is logged for "${job}".`);
    return mine
      .map((e) =>
        [
          `${e.step}. ${e.when.slice(0, 16).replace("T", " ")} UTC, ${e.agent}: ${e.did}`,
          e.model && `model ${e.model}`,
          e.tool && `tool ${e.tool}`,
          e.result && `result ${e.result}`,
          ...(e.failed ?? []).map((f) => `${f.id} (${f.problems.join("; ")})`),
          e.seconds !== undefined && `${e.seconds} seconds`,
          e.tokens !== undefined && `${e.tokens} tokens`,
          e.to && `passed to ${[].concat(e.to).join(" or ")}`,
          e.verdict && `approver: ${e.verdict}`,
          e.error && `error: ${e.error}`,
        ]
          .filter(Boolean)
          .join(", "),
      )
      .join("\n");
  };
  const faults = () => {
    const raw = lines(),
      out = [],
      steps = {};
    let last = null;
    raw.forEach((l, i) => {
      let e;
      try {
        e = JSON.parse(l);
      } catch {
        out.push(`Line ${i + 1} can't be read`);
        return;
      }
      if (last && e.n !== last + 1) out.push(`Lines are missing between ${last} and ${e.n}`);
      last = e.n;
      if (e.before !== (i ? hash(raw[i - 1]) : "first"))
        out.push(`The line before ${e.n} was changed or removed`);
      if (e.job) {
        const want = (steps[e.job] ?? 0) + 1;
        if (e.step !== want) out.push(`${e.job}: step ${want} is missing`);
        steps[e.job] = e.step;
      }
      if (e.text) {
        const f = textAt(e);
        if (!existsSync(f)) {
          if (Date.now() - new Date(e.when) < KEEP * DAY)
            out.push(`${e.job}: the text of step ${e.step} is missing`);
        } else if (hash(readFileSync(f, "utf8")) !== e.text)
          out.push(`${e.job}: the text of step ${e.step} was changed`);
      }
    });
    return out;
  };
  return { log, note, story, faults };
};
