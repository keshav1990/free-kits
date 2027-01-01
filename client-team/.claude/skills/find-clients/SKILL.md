---
name: find-clients
description: "Use when the user wants leads, prospects, contract jobs, a list of companies to contact, market research, or proof of who to write to."
---

# Find clients

Read `harness/departments/finding/GUIDE.md`. For a campaign list, also Job 2 in `harness/go-to-market.md`.

1. One line first: which companies, where, how big, and what sign shows they need this.
2. Begin with 5 companies, not 50. Every company needs a sign with a link you opened.
3. Add each one: `node harness/pipeline.mjs add <id> "<company>" <market> <country> <website> "<sign, with its link>"`. It refuses companies that said no, and unknown markets or countries.
4. `node harness/run.mjs <id> <id> …` prints a brief for contact-checker, which opens the company's own pages and proves the address. Run it again to check the answers.

Hand over a table: company, sign with link, person, proof link, next step. Say how many you looked at and left out.
