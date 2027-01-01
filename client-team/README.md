# Client team

Helps a small business find clients, write to them, win the work and deliver it. Claude does the work, rules check it, you decide.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

1. Install [Node 18 or newer](https://nodejs.org) and Claude Code.
2. Open this folder in Claude Code and say **help me start**. It asks about your company once and keeps the answers in `data/answers.md`.

Then say what you need: "Find me 5 plumbers who miss calls", "Write to Maple Air", "I have a call tomorrow", "They said yes", "How are we doing?", "Check my website", "Train the email writer".

To see it work without Claude: `node harness/demo.mjs`.

| Folder | What is in it |
|---|---|
| `CLAUDE.md`, `.claude` | How Claude works here, and its skills. On a Mac, press Command, Shift and the full stop key to see `.claude` |
| `data` | Your company and records. Private |
| `harness` | Agents, rules and tests. Start with `harness/plain-language` |

## The 22 agents

| Department | Agent | What it does | What you get |
|---|---|---|---|
| Finding | Market researcher | Learns your market's problems, words and prices. | You talk like your buyers do. |
| Finding | Lead finder | Finds companies that show they need you. | You skip cold, random lists. |
| Finding | Contract scout | Picks out paid contract jobs that fit your rules. | You stop scrolling job boards. |
| Finding | Contact checker | Finds the right person and proof of the address. | You know who you're writing to. |
| Outreach | Email writer | Writes three short emails for one company. | You never start from a blank page. |
| Outreach | LinkedIn writer | Writes the invitation and the next message. | You have a reason to connect. |
| Outreach | Call coach | Prepares questions and answers before you dial. | You know what to say to a no. |
| Outreach | Follow-up keeper | Gives every company a next step and a date. | You don't forget anyone. |
| Closing | Zoom preparer | Makes a one-page brief and picks the demo. | You walk in ready. |
| Closing | Proposal writer | Turns call notes into scope, price and a test. | Both sides know what "done" means. |
| Delivery | Builder | Plans and builds the automation or phone agent. | You deliver what you sold. |
| Delivery | Client keeper | Writes the monthly report from real records. | Clients see what they pay for. |
| Checking | Customer panel | Plays four buyers from your trade and votes. | You hear the no before you send. |
| Checking | Critic | Looks for empty or false claims. | You don't promise what you can't prove. |
| Checking | Delivery inspector | Tests what was built, and says what wasn't tested. | You hear about faults first. |
| Website and Google | SEO manager | Picks five tasks a week, at most. | You don't drown in a long list. |
| Website and Google | Meta tag checker | Rewrites weak titles and descriptions. | More reason to click your result. |
| Website and Google | Content editor | Finds buyer questions you don't answer. | Your page answers before they ask. |
| Website and Google | Google search expert | Says which pages to send to Google. | New pages don't sit unseen. |
| Website and Google | Technical expert | Finds what stops Google reading a page. | Hidden faults get a name. |
| Website and Google | SEO lead | Turns it all into one ranked fix list. | You know what to fix first. |
| Website and Google | SEO fact checker | Checks each new sentence is true. | Nothing made up goes on your site. |

## The 8 skills

| Say | Skill |
|---|---|
| "Help me start" | `help-me-start` |
| "Find me 5 plumbers who miss calls" | `find-clients` |
| "Write to this company" | `write-outreach` |
| "I have a call tomorrow" | `calls-and-offers` |
| "They said yes" | `deliver-for-client` |
| "How are we doing this week?" | `plan-growth` |
| "Check my website" | `check-website` |
| "Train the email writer" | `train-agents` |

## What it runs on

Claude Code runs the agents through two subagents: `one-job` (reads and writes files) and `web-job` (also opens web pages). Node.js runs the rules and tests, with nothing to install. A lead database, n8n, a phone agent and Search Console are optional and not included.

It can't send, post, call or pay by itself. Every agent starts in practice, so its work is a draft. The email rules follow US and Canadian practice and are not legal advice.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution. MIT licence.
