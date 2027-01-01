// node harness/run.mjs <company id or task file> [more]   Does every step code can do, then names the brief a helper must answer. Run it again after each answer.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { config, DATA } from "./team.mjs";
import { answerGoes, cmd } from "./harness.mjs";
import { ready } from "./mail.mjs";
import { did, find, hand, next, readList, today } from "./pipeline.mjs";
import { isMain, readJson } from "./tools.mjs";
import { team } from "./departments.mjs";

const FILES = {
  "contact-checker": "contact",
  "email-writer": "email",
  "customer-panel": "panel",
  critic: "critic",
};
const PER_BRIEF = 3;
const folder = (id) => join(DATA, "companies", id);
const show = (file) => relative(process.cwd(), file);
const save = (file, v) => writeFileSync(file, JSON.stringify(v, null, 1));
const rejected = (r) => r.done.filter((d) => ["buyers no", "critic no"].includes(d.what)).length;

const taskFor = (r, agent) => {
  const dir = folder(r.id);
  if (agent === "customer-panel") return hand(dir, "panel");
  if (agent === "critic") return hand(dir, "critic");
  const round = rejected(r) ? `-r${rejected(r) + 1}` : "";
  const task = {
    id: `${r.id}${round}-${FILES[agent]}`,
    agent,
    track: r.track ?? "small",
    market: r.market,
    country: r.country,
    today: today(),
    job: r.id,
  };
  if (agent === "contact-checker") return { ...task, input: { company: r.company, website: r.website } };
  const { gives, facts } = readJson(join(dir, "contact.answer.json"));
  const last = r.done.at(-1);
  return {
    ...task,
    input: {
      company: gives.company,
      person: gives.person,
      proofUrl: gives.proofUrl,
      research: [r.sign, ...facts.map((f) => `${f.says} (${f.source})`)],
      ...(round ? { feedback: [last.note] } : {}),
    },
  };
};

// What an answer that passed the rules means for the company: [what happened, why].
const outcome = (agent, { gives }) => {
  if (agent === "contact-checker")
    return [gives.refusesOffers === true ? "refuses" : gives.email ? "ready" : "no address"];
  if (agent === "email-writer") return ["written"];
  if (agent === "critic")
    return gives.verdict === "send" ? ["critic yes"] : ["critic no", [].concat(gives.reasons).join("; ")];
  const no = gives.votes.filter((v) => !v.yes);
  return no.length > 1 ? ["buyers no", no.map((v) => `${v.buyer}: ${v.why}`).join("; ")] : ["buyers yes"];
};

const setAside = (r) => {
  for (const name of ["email", "panel", "critic"])
    for (const kind of ["task", "answer", "back"]) {
      const file = join(folder(r.id), `${name}.${kind}.json`);
      if (existsSync(file)) renameSync(file, join(folder(r.id), `round${rejected(r)}-${name}.${kind}.json`));
    }
};

const beside = (taskFile, end) => taskFile.replace(/task\.json$/, end);

// One task: hand it out, or check the answer. Gives a job for a helper, words for a person, or the good result.
const work = (agent, taskFile) => {
  const answerFile = beside(taskFile, "answer.json"),
    back = beside(taskFile, "back.json"),
    job = { agent, taskFile, answerFile };
  if (!existsSync(answerFile))
    return { job: existsSync(back) ? { ...job, fix: cmd.fix(taskFile, back) } : job };
  const result = cmd.check(taskFile, answerFile);
  if (result.startsWith("WAIT")) return { say: result };
  if (!result.startsWith("BACK")) return { result };
  const fix = cmd.fix(taskFile, answerFile);
  if (fix.startsWith("STOP")) return { say: fix };
  renameSync(answerFile, back);
  return { job: { ...job, fix } };
};

// Moves one company on until a helper or a person is needed.
const advance = (id) => {
  for (;;) {
    const r = find(readList(), id),
      step = next(r, today());
    if (!step) return { say: "Closed" };
    if (step.who === "mail.mjs") {
      const { problems } = ready(folder(id), step.day);
      return {
        say: `The emails are in ${show(join(folder(id), "email.answer.json"))}. Show them to ${config.approver}.\n${problems.length ? `HOLD\n- ${problems.join("\n- ")}` : `Due ${step.on}: ${step.do}`}`,
      };
    }
    const name = FILES[step.who];
    if (!name) return { say: `${step.on}, ${step.who}: ${step.do}` };
    mkdirSync(folder(id), { recursive: true });
    const taskFile = join(folder(id), `${name}.task.json`);
    if (!existsSync(taskFile)) save(taskFile, taskFor(r, step.who));
    const done = work(step.who, taskFile);
    if (!done.result) return done;
    const [what, note] = outcome(step.who, cmd.answerOf(taskFile, beside(taskFile, "answer.json")));
    const { company } = did(id, what, note);
    if (note) setAside(company);
  }
};
const start = (x) => {
  if (!x.endsWith(".task.json")) return advance(x);
  const task = readJson(x);
  if (!task) throw new Error(`There is no file ${x}`);
  return work(task.agent, x);
};

const briefs = (jobs) => {
  const groups = [];
  for (const job of jobs) {
    const g = groups.find((x) => x[0].agent === job.agent && !x[0].fix && !job.fix && x.length < PER_BRIEF);
    if (g) g.push(job);
    else groups.push([job]);
  }
  return groups.map((g) => {
    const file = beside(g[0].taskFile, "brief.md");
    const answers = answerGoes(g.map((j) => [readJson(j.taskFile).id, show(j.answerFile)])),
      brief = cmd.brief(g[0].agent, ...g.map((j) => j.taskFile));
    writeFileSync(file, [brief, g[0].fix].filter(Boolean).join("\n\n") + answers);
    return `Give ${show(file)} to a new ${team[g[0].agent].tools.includes("web") ? "web-job" : "one-job"} helper.`;
  });
};

if (isMain(import.meta.url)) {
  const ids = process.argv.slice(2);
  try {
    if (!ids.length) throw new Error("Which one? node harness/run.mjs <company id or task file> [more]");
    const jobs = [];
    for (const id of ids) {
      const { job, say, result } = start(id);
      if (job) jobs.push({ ...job, id });
      else console.log(`${id}: ${say ?? result}`);
    }
    briefs(jobs).forEach((b) => console.log(b));
    if (jobs.length) console.log(`Then: node harness/run.mjs ${jobs.map((j) => j.id).join(" ")}`);
  } catch (e) {
    console.log(`STOPPED: ${e.message}`);
    process.exitCode = 2;
  }
}
