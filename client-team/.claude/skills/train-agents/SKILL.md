---
name: train-agents
description: "Use when the user wants agents to do real work instead of practice, asks why an email is on HOLD because of exams, or wants to change an agent, rule or note."
---

# Train the agents

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files. Read its `CLAUDE.md` once, and follow it. After copying, tell the user to open that folder in Claude Code next time, so its own permissions apply.

Read `harness/ENGINE.md`.

1. Say the cost first: about 28 to 40 briefs for one agent, on the user's plan. An email needs four: contact-checker, email-writer, customer-panel, critic. Begin with one.
2. Show the user the cases in `harness/plain-language/exams.md`. Only after their yes: `node harness/harness.mjs approve <agent> "the approver said yes on <date>"`.
3. `node harness/harness.mjs sit <agent> data/exams/<agent>`. Give the path of each brief to a fresh `one-job` subagent (`client-team:one-job` when this kit is installed as a plugin). It writes its own answer.
4. `node harness/harness.mjs exam <agent> data/exams/<agent>`. Report the real score, also when it fails.

Changing a note or example: change it, `node harness/start.mjs`, lock with a reason, then the full exam again.
