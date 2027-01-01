---
name: write-outreach
description: "Use when the user wants cold emails, a follow-up, LinkedIn notes, to know who to contact today, or to send an outreach email."
---

# Write outreach

Read `harness/departments/outreach/GUIDE.md`. For LinkedIn, `harness/linkedin/README.md`.

1. `node harness/pipeline.mjs next` shows what is due.
2. `node harness/run.mjs <id> <id> …` for all that are due. It goes from contact to emails, buyers and critic, rewrites once with their reasons, and stops when a person is needed.
3. Show the user the emails, the votes and the critic's reasons, once, at the end. Sending needs their yes.
4. It ends with SEND or HOLD reasons. `node harness/mail.mjs ready <folder> <1|5|12>` prints the exact text. Nothing here sends.
5. After the mailbox accepted it: `node harness/mail.mjs went <folder> <day> <message id>`. That also notes the next step.
6. Someone said no: `node harness/pipeline.mjs did <id> no`, the same day. They are never written to again.
