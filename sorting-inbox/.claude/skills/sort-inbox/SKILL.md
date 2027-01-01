---
name: sort-inbox
description: Use when the user wants customer emails or tickets sorted to teams, replies drafted, or an inbox sorter set up, tested or shown.
---

# Sort an inbox

**Work folder.** Use the folder that holds `sort.mjs`: the current one, or `sorting-inbox` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files.

**Example.** Asked for an example or a test run? Use the made-up answers in the kit's `EXAMPLE.md`, and say they are made up.

**Test with the samples first.** The rules only count if the AI's answers are honest, so never open `data.js` before answering: it holds the right answers.

1. `node sort.mjs ask`, then read `ask.txt`.
2. Answer every email from its own text and write `answers.json`: `[{"id": 1, "type": "late", "problems": 1, "sure": true, "upset": false, "trick": false, "summary": "..."}]`.
3. `node sort.mjs sort` shows the team for each email and the score. Report the score as it is, with the ones that went wrong.
4. For replies, answer `drafts.txt`, add each reply to `answers.json` as `draft`, and run `node sort.mjs check`. Rewrite what it holds. Emails for a person get no draft.

**For the user's own company**

1. Ask for the company, its teams, what belongs to each, and what an order number looks like. Put them in `settings.js`.
2. Ask for 20 or more old emails and the team each should have gone to. Save them as `emails.json` with `id`, `from`, `subject`, `body` and `want`, and the order records as `orders.json`, in the shape of `ORDERS` in `data.js`. Leave out names and numbers that aren't needed.
3. Run the same steps. When an email goes wrong, check the right answer first, then what `means` says for that team, then the rules. Change one thing and run it again.
4. Go live only when the user is happy with the score on their own emails. A person approves every reply. Never send, delete or move real email without a clear yes.

**To show it live**, publish the page with your artifact tools, if you have them, so the sort button can use AI. Tell the user it then uses their own Claude plan.
