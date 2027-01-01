---
name: client-team
description: "Use when a small business, agency or freelancer wants help getting or keeping clients: finding leads, proving contacts, cold emails, LinkedIn notes, call prep, proposals, client reports, or checking a website for Google."
---

# Client team

22 small agents with a rule checker around them. Nothing here can send, post, call or pay by itself.

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy this skill's `kit` folder to `client-team` and work in the copy. It needs Node 18 or newer. Read its `CLAUDE.md` once. Where that page says `.claude/skills/<name>`, read `jobs/<name>.md` instead.

Pick the one page in `jobs` that fits:

| The user wants | Page |
|---|---|
| To start, look around or change their company details | `help-me-start.md` |
| Leads, companies, contract jobs, proof of who to write to | `find-clients.md` |
| Cold emails, a follow-up, LinkedIn notes | `write-outreach.md` |
| Help with a call, offer or proposal | `calls-and-offers.md` |
| To plan, build, test or report for a client | `deliver-for-client.md` |
| A campaign, brand check or weekly review | `plan-growth.md` |
| Their website checked | `check-website.md` |
| Agents that do real work instead of practice | `train-agents.md` |

**No subagents here?** Do each brief yourself, one at a time, using only what the brief says. Tell the user that the same Claude wrote and judged the work, so the checks were not independent.

**Keep the answers.** The work folder may not last beyond this chat. At the end, give the user `data` as a zip and ask them to keep it private and upload it next time.
