---
name: find-clients
description: "Use when the user wants leads, prospects, contract jobs, a list of companies to contact, market research, or proof of who to write to."
---

# Find clients

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files. Read its `CLAUDE.md` once, and follow it. After copying, tell the user to open that folder in Claude Code next time, so its own permissions apply.

Read `harness/departments/finding/GUIDE.md`. For a campaign list, also Job 2 in `harness/go-to-market.md`.

1. One line first: which companies, where, how big, and what sign shows they need this.
2. Begin with 5 companies, not 50. Every company needs a sign with a link you opened.
3. Add each one: `node harness/pipeline.mjs add <id> "<company>" <market> <country> <website> "<sign, with its link>"`. It refuses companies that said no, and unknown markets or countries.
4. `node harness/run.mjs <id> <id> …` prints a brief for contact-checker, which opens the company's own pages and proves the address. Run it again to check the answers.

Hand over a table: company, sign with link, person, proof link, next step. Say how many you looked at and left out.
