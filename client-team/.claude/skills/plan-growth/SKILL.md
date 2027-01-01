---
name: plan-growth
description: "Use when the user asks for a campaign, a go-to-market plan, a brand check, ideas from other creators, or how things are going this week."
---

# Plan growth

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files. Read its `CLAUDE.md` once, and follow it. After copying, tell the user to open that folder in Claude Code next time, so its own permissions apply.

Read `harness/go-to-market.md` and do the one job that fits: brand check, list, campaign, creators or weekly review.

For a weekly review, use `node harness/pipeline.mjs count` and `next`, compare with the goal in `data/answers.md`, and ask the user for what is missing. Leave unknown numbers empty. End with the three jobs for next week.
