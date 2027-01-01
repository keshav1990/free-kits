# The harness in plain language

Made by `node harness/plain.mjs` from the real files. Don't edit this page: change the source and run it again.

Think of a small office. Each worker has one task and one page of notes. A strict clerk checks every piece of work against a list of rules. A few pretend buyers and a critic read what goes out. A person says yes.

| Page | What it tells you |
|---|---|
| [agents.md](agents.md) | Who does what, and what each one is told |
| [rules.md](rules.md) | What is never allowed, and what happens then |
| [exams.md](exams.md) | How an agent proves it can do real work |

## How one email is made

1. The contact checker finds the right person and a page that proves the address.
2. The email writer writes three short emails.
3. Code checks the rules. Bad work goes back.
4. Four pretend buyers say yes or no. Three must say yes.
5. The critic looks for false or empty claims.
6. The last check says SEND or HOLD. It can't send anything by itself.

## What the result words mean

| Word | Meaning |
|---|---|
| BACK | A rule is broken. Fix it |
| WAIT | A person must look something up |
| PRACTICE ONLY | The rules pass, but the agent has not passed its exam. It is a draft |
| ASK APPROVER | Good work that needs a person's yes |
| PASS | It may go to the next agent |
| HOLD | The email may not leave, and the reasons are listed |

## What the parts of the harness folder are

| Part | What it is |
|---|---|
| departments | The six departments: guide, job cards, rules, notes and exams |
| linkedin | Checks for LinkedIn invitations |
| sample | A made-up company for tests. Leave it alone |
| start.mjs | Tests everything and gets it ready |
| harness.mjs | The clerk: gives out tasks and checks answers |
| ask.mjs, questions.mjs | The start questions, and where the answers go |
| settings.mjs | Says what is missing in your company details |
| run.mjs | Moves a company from one step to the next |
| pipeline.mjs | The list of companies and their next step |
| mail.mjs | The last check before an email |
| demo.mjs | Shows the checks in a second |
| test.mjs | Proves that every planted mistake is caught |
| other .mjs files | Parts used by the ones above |

## What it can't do

It sees that a fact has a link, not that the page really says it. Passing the rules does not mean an email will win a client. Locks stop accidents, not someone who sets out to change the files.
