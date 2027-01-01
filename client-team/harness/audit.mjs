// The step auditor. Reads the log lines of one job and names the first step that went wrong. It looks at what was done, not at what an agent says about itself.
import { team } from "./team.mjs";
import { rules } from "./rules.mjs";
export const FIX = {
  brief: "the brief: hand over the missing detail",
  notes: "the agent's notes: it misread the task",
  card: "the job card or the order of work",
  tool: "the tool, or a check on its result",
  example: "a better example: it had the facts and decided badly",
  correct: "the correction step: it was right before",
  golden: "the test case or rule: the answer was right",
};
// What must be finished first is on the job card (after). form: true on a rule means the agent did not follow the form it was given.
const isForm = (id) => id === "A0" || !!rules.find((r) => r.id === id)?.form;
const OPTIONAL = [
  "feedback",
  "calledOn",
  "video",
  "demoLine",
  "city",
  "notes",
  "coldEmailsSent",
  "coldEmailsBooked",
  "stateRulesChecked",
  "exclude",
];

export const firstWrong = (lines) => {
  const good = (e) => e.kind === "check" && e.result !== "BACK",
    bad = (e) => e.kind === "check" && e.result === "BACK",
    mine = (e) => (x) => x.agent === e.agent && x.task === e.task,
    seen = {};
  for (const [i, e] of lines.entries()) {
    const past = lines.slice(0, i),
      later = lines.slice(i + 1),
      is = mine(e),
      at = (what, fix) => ({ step: e.step, agent: e.agent, what, fix: FIX[fix] });
    const refused = later.find((x) => x.kind === "decision" && is(x) && ["change", "no"].includes(x.verdict)),
      healed = later.some((x) => is(x) && good(x));
    if (e.kind === "brief") {
      const need = team[e.agent]?.after;
      if (need && !past.some((x) => need.includes(x.agent) && good(x)))
        return at(`started before the ${need.length > 1 ? "work it judges" : need[0]} was finished`, "card");
      const gone = (e.missing ?? []).filter(
        (k) => !OPTIONAL.includes(k) && !team[e.agent]?.optional?.includes(k),
      );
      if (gone.length && (refused || (later.some((x) => is(x) && bad(x)) && !healed)))
        return at(`was not given: ${gone.join(", ")}`, "brief");
    }
    if (e.kind === "tool") {
      if (!team[e.agent]?.tools.includes(e.tool)) return at(`used ${e.tool}, which is not its tool`, "card");
      if (e.error && !later.some((x) => x.kind === "tool" && is(x) && x.tool === e.tool && !x.error))
        return at(`${e.tool} failed: ${e.error}`, "tool");
      seen[e.call] = (seen[e.call] ?? 0) + 1;
      if (e.call && seen[e.call] === 3) return at(`made the same ${e.tool} call 3 times`, "notes");
    }
    if (bad(e) && !healed) {
      if (later.some((x) => x.kind === "decision" && is(x) && x.verdict === "approve"))
        return at("was marked wrong, but the approver approved it", "golden");
      const ids = (e.failed ?? []).map((f) => f.id).join(", ");
      if (past.some((x) => is(x) && good(x))) return at(`broke ${ids} after a correct answer`, "correct");
      return at(`broke ${ids}`, (e.failed ?? []).some((f) => isForm(f.id)) ? "notes" : "example");
    }
    if (good(e) && refused && !later.some((x) => is(x) && x.kind === "check" && x.n < refused.n))
      return at(`passed the rules, but the approver said ${refused.verdict}`, "example");
    if (e.to && e.agent && [].concat(e.to).some((t) => t !== "approver" && !team[e.agent]?.to.includes(t)))
      return at(`handed its work to ${[].concat(e.to).join(" and ")}`, "card");
    if (e.kind === "sent" && !past.some((x) => x.agent === "critic" && good(x)))
      return at("an email left before the critic's yes", "card");
  }
  return null;
};
