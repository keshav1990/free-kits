---
name: check-website
description: "Use when the user asks about SEO, being found on Google or in AI answers, page titles, or faults on their website."
---

# Check the website

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files. Read its `CLAUDE.md` once, and follow it. After copying, tell the user to open that folder in Claude Code next time, so its own permissions apply.

Read `harness/departments/seo/GUIDE.md`.

1. `node harness/departments/seo/site-check.mjs <their website>` lists faults. It changes nothing and needs a sitemap.xml.
2. Explain the three that matter most to a buyer, in plain words, with the page for each.
3. Go on with the agents only if the user wants more. They have no exam yet, so their work is a draft.

Changing the website needs the user's yes. Never promise a place on Google.
