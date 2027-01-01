# The engine: running, testing and changing agents

No AI in the checks, nothing to install but Node, and no way to send anything.

Shared part: departments.mjs (joins the folders), rules.mjs (common rules A1 to A9), tools.mjs (helpers), samples.mjs and checks.mjs (used by the tests), company.mjs (reads your facts from data/company.json), harness.mjs, activity.mjs (log), audit.mjs, mail.mjs, pipeline.mjs, run.mjs, test.mjs.
Each department: GUIDE.md, team.mjs (job cards), rules.mjs, examples.mjs, cases.mjs (samples and planted mistakes), skills/, exams/.
A department sees only its own files. If one is broken or changed, it stops, and the others keep working.

"The approver" is the person named in data/company.json. Only that person's own words count as a yes.

## One job
- `node harness/run.mjs <company id or task file> [more]`: the normal way. It uses the commands below, puts up to 3 tasks in one brief, and never does a finished step again.
- `node harness/harness.mjs brief <agent> <task.json> [more tasks]`: everything the agent gets, under 6,000 tokens. Run the agent with this and nothing else. Two or three tasks for one agent go together: one answer file, task id first, and check finds each part.
- `check <task.json> <answer.json>`: BACK, WAIT, PRACTICE ONLY, ASK APPROVER or PASS. After BACK: `fix`, two corrections, then the approver.
- `step <task.json> '{"did":"…"}'`: logs a run, a tool call, a handover, or the approver's decision (`"verdict":"approve"`, "change" or "no").
- `story <job>`, `audit <job>` (first wrong step), `faults` (missing log lines), `lessons` (mistakes worth fixing), `status`.

A task file: `{"id":"t1","agent":"email-writer","track":"small","market":"plumbing","country":"US","today":"2027-02-02","input":{…}}`. `input` holds only fields from "takes" on the job card. `track` is small or big. `job` is optional and joins several tasks into one story. `market` is one of the keys of "buyers" in the settings.

## Changing something
- Settings: edit data/company.json, `node harness/settings.mjs`, then `node harness/harness.mjs lock "what changed"`.
- In one department: `node harness/test.mjs <department>`, then `node harness/harness.mjs lock "why" <department>`.
- In the shared part: `node harness/test.mjs`, then `node harness/harness.mjs lock "why"`.
- Removing a rule or an exam case needs the approver.
- New mistake seen: add a rule and a planted mistake to that department's cases.mjs.
- Skills and examples may hold {{words}} from the settings. The list is WORDS in company.mjs.

Job card fields: takes = the only details it sees, gives = the only fields it may hand back, tools, from, to, after = who must finish first, ask = needs the approver's yes, auto = may go without one, writes = its text goes to a person (A4), quotes = it repeats other people's words (no A5).

## Training: from practice to real work
Every agent starts at "exam not passed" and can only practise. Exams use the sample company, so they test the agent, not your facts.
1. `sit <agent> <new folder>` writes the briefs. Important cases run 3 times.
2. Answer every brief with a fresh agent that sees only that brief. Each brief names its answer file. Never let it see exams/, where the expected answers are.
3. The approver reads the cases in departments/<name>/exams and says yes. Then: `approve <agent> "the approver said yes on <date>"`.
4. `exam <agent> <folder>` marks them: 20 or more cases, 90% right, no broken rule, no old case lost. Add usage.json `{"seconds":…,"tokens":…}`, the average per case, to compare versions.
5. `record <agent> ok|corrected <task id>` after the approver judged a real job. 20 good ones make it "trusted".
- `weekly <new folder>` and `weekend <folder>`: a short test, 5 cases for each agent that passed.
- An exam costs real usage: 20 to 25 cases, and important ones run three times, so about 28 to 40 briefs an agent. An email needs four agents that passed. Do one agent first and look at the cost.
- Changing a skill or its example means the full exam again.

Log: data/log.jsonl is only added to. Emails, phones, addresses, keys and the contact's name are hidden first, but names inside free text can slip through. Keep real client data out.

Limits: code sees that a fact has a link, not that the page says it. The locks stop accidents, not someone who sets out to edit the files. Passing an exam does not prove an email will win a client.
