// node harness/plain.mjs   Writes harness/plain-language: every agent, rule and test in plain words, made from the real files, so the pages can't disagree with the machine.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { team, departments, config, fill } from "./team.mjs";
import { common, rules } from "./rules.mjs";
import { readJson } from "./tools.mjs";
import { rules as linkedin } from "./linkedin/rules.mjs";
const HERE = dirname(fileURLToPath(import.meta.url)),
  OUT = join(HERE, "plain-language");
const WORDS = {
  proofUrl: "link that proves the address",
  refusesOffers: "whether the site refuses offers",
  calledOn: "date we really called",
  saidNo: "who said no",
  takes: "",
  passTest: "test that shows it works",
  callNotes: "notes from the call",
  stateRulesChecked: "whether calling rules were checked",
  coldEmailsSent: "cold emails already sent",
  coldEmailsBooked: "cold emails already planned",
  packageNow: "package they have now",
  packages: "what each package includes",
  priceList: "price list",
  workType: "kind of work",
  want: "how many to find",
  exclude: "who to leave out",
  postings: "job ads found",
  found: "jobs found",
  handoffToPerson: "how a caller reaches a person",
  aiMakesCalls: "whether AI makes calls",
  privacyContract: "privacy contract",
  nextOffer: "next offer",
  notTested: "what was not tested",
  aiAnswers: "AI answers",
  sendToGoogle: "pages to send to Google",
  searchConsole: "Google Search Console data",
  lastWeek: "last week's work",
  waitingOn: "what we wait for",
};
const plain = (k) => WORDS[k] || k.replace(/([A-Z])/g, " $1").toLowerCase(),
  many = (l) => l.map(plain).join(", ") || "nothing",
  name = (a) => (a === "approver" ? `the approver (${config.approver})` : a.replace(/-/g, " ")),
  cap = (s) => s[0].toUpperCase() + s.slice(1);
const DO = {
  stop: "The work goes back to be fixed.",
  severe: "The work goes back, and the agent must pass its exam again.",
  wait: "The work waits until a person looked.",
};
const LINE =
  "Made by `node harness/plain.mjs` from the real files. Don't edit this page: change the source and run it again.";
const notes = (a) =>
  fill(readFileSync(join(HERE, "departments", team[a].dept, "skills", a, "NOTES.md"), "utf8").trim());
const cases = (a) => readJson(join(HERE, "departments", team[a].dept, "exams", `${a}.json`), []);

const agents = [
  "# The agents",
  LINE,
  `${Object.keys(team).length} agents in ${Object.keys(departments).length} departments. Each has one job and sees only what is listed here.`,
  ...Object.entries(departments).flatMap(([d, x]) => [
    `## ${cap(d)}: ${x.goal}`,
    ...x.agents.map((a) => {
      const c = team[a];
      return [
        `### ${cap(name(a))}`,
        `${c.job}.`,
        `- Is told: ${many(c.takes)}`,
        `- Hands back: ${many(c.gives)}`,
        `- May use: ${c.tools.map((t) => t.replace(/-/g, " ")).join(", ") || "no tools"}`,
        `- Gets work from ${c.from.map(name).join(", ")} and hands it to ${c.to.map(name).join(", ")}`,
        ...(c.ask ? ["- Always needs the approver's yes"] : []),
        "",
        "What it is told to keep in mind:",
        "",
        notes(a),
      ]
        .join("\n")
        .replace(".\n- Is", ".\n\n- Is");
    }),
  ]),
];
const row = (r) => `| ${r.id} | ${r.text.replace(/\|/g, "/")} | ${DO[r.level]} |`,
  head = "| Name | Rule | If it is broken |\n|---|---|---|";
const ruleText = [
  "# The rules",
  LINE,
  "Code checks these, not AI. An agent can't talk its way past them.",
  `## For everyone\n\n${head}\n${common.map(row).join("\n")}`,
  ...Object.entries(departments).map(
    ([d]) =>
      `## ${cap(d)}\n\n| Name | For | Rule | If it is broken |\n|---|---|---|---|\n${rules
        .filter((r) => r.dept === d)
        .map((r) =>
          row(r).replace(/^\| (\w+) \|/, (_, i) => `| ${i} | ${[].concat(r.for).map(name).join(", ")} |`),
        )
        .join("\n")}`,
  ),
  `## LinkedIn list and notes\n\n${head}\n${linkedin.map(row).join("\n")}`,
];
const exams = [
  "# The exams",
  LINE,
  "An agent passes with 9 of 10 cases right and no broken rule. Important cases are tried three times. Until then its work is only a draft. The approver agrees to the cases first.",
  ...Object.keys(team).map((a) => {
    const c = cases(a);
    return `## ${cap(name(a))}\n\n${c.length ? `${c.length} cases:\n\n${c.map((x) => `- ${x.hidden ? "A hidden case" : x.why}${x.important ? " (important)" : ""}`).join("\n")}` : "No exam yet, so it can only write drafts."}`;
  }),
];
const first = [
  "# The harness in plain language",
  LINE,
  "Think of a small office. Each worker has one task and one page of notes. A strict clerk checks every piece of work against a list of rules. A few pretend buyers and a critic read what goes out. A person says yes.",
  "| Page | What it tells you |\n|---|---|\n| [agents.md](agents.md) | Who does what, and what each one is told |\n| [rules.md](rules.md) | What is never allowed, and what happens then |\n| [exams.md](exams.md) | How an agent proves it can do real work |",
  "## How one email is made\n\n1. The contact checker finds the right person and a page that proves the address.\n2. The email writer writes three short emails.\n3. Code checks the rules. Bad work goes back.\n4. Four pretend buyers say yes or no. Three must say yes.\n5. The critic looks for false or empty claims.\n6. The last check says SEND or HOLD. It can't send anything by itself.",
  "## What the result words mean\n\n| Word | Meaning |\n|---|---|\n| BACK | A rule is broken. Fix it |\n| WAIT | A person must look something up |\n| PRACTICE ONLY | The rules pass, but the agent has not passed its exam. It is a draft |\n| ASK APPROVER | Good work that needs a person's yes |\n| PASS | It may go to the next agent |\n| HOLD | The email may not leave, and the reasons are listed |",
  "## What the parts of the harness folder are\n\n| Part | What it is |\n|---|---|\n| departments | The six departments: guide, job cards, rules, notes and exams |\n| linkedin | Checks for LinkedIn invitations |\n| sample | A made-up company for tests. Leave it alone |\n| start.mjs | Tests everything and gets it ready |\n| harness.mjs | The clerk: gives out tasks and checks answers |\n| ask.mjs, questions.mjs | The start questions, and where the answers go |\n| settings.mjs | Says what is missing in your company details |\n| run.mjs | Moves a company from one step to the next |\n| pipeline.mjs | The list of companies and their next step |\n| mail.mjs | The last check before an email |\n| demo.mjs | Shows the checks in a second |\n| test.mjs | Proves that every planted mistake is caught |\n| other .mjs files | Parts used by the ones above |",
  "## What it can't do\n\nIt sees that a fact has a link, not that the page really says it. Passing the rules does not mean an email will win a client. Locks stop accidents, not someone who sets out to change the files.",
];
mkdirSync(OUT, { recursive: true });
for (const [f, p] of Object.entries({ README: first, agents, rules: ruleText, exams }))
  writeFileSync(join(OUT, `${f}.md`), p.join("\n\n") + "\n");
console.log(
  `4 plain pages written: ${Object.keys(team).length} agents, ${rules.length + linkedin.length} rules, ${Object.keys(team).reduce((n, a) => n + cases(a).length, 0)} exam cases`,
);
