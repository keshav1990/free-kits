# Outreach
Use this for: emails, LinkedIn invitations, calls and the next step of every company.

1. `node harness/pipeline.mjs add <id> "<company>" <market> <country> <website> "<sign, with its link>"` puts a company on the list. `next` shows what is due, `count` the weekly numbers, and `did <id> "<what happened>"` notes what a person did, such as replied or "zoom booked".
2. `node harness/run.mjs <id> <id> …` does the email job: contact, emails, buyers, critic. It keeps one folder per company in data/companies. Rejected twice: show the approver.
3. `node harness/mail.mjs ready <folder> <1|5|12>` is the last check. It says SEND or HOLD. It cannot send. If an agent was not sure about something, look it up and write what you found in looked.txt in that folder. Look in Sent first, then send that exact text once, from the address it shows.
4. After the mailbox accepted it: `node harness/mail.mjs went <folder> <day> <message id>`.
5. Someone says no: `did <id> no`. That also puts them in data/said-no.json. A file named data/NO-EMAILS stops everything.
6. LinkedIn, calls: one task file, then `node harness/run.mjs <task file>`.

Who decides
- Sending is off until the approver sets "sending.enabled" in data/company.json.
- LinkedIn invitations always need the approver's yes. See linkedin/README.md.
- A person makes every call. No AI cold calls, no cold texts.

Good to know
- Buyers want something to try, such as a demo.
- The rules follow common Canadian and US email rules. They are not legal advice. Other countries can be stricter.
