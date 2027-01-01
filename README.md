# Free kits

<img src="pictures/1.jpg" width="360" alt="We built a sales team of 22 AI agents. Take it, it's free.">

Meet the 22 agents in [the client team](client-team#the-22-agents), or swipe through [the pictures](pictures).

Seven free tools for small businesses. Take what you need, change it, and use it for your own work or for clients.

New here? Start with the social starter. It needs no code.

| Kit | What it does | You need | Download |
|---|---|---|---|
| [Social starter](social-starter) | One finished post a week for 12 weeks, and an easy way back if you stop | A Claude account | [zip](downloads/social-starter.zip) |
| [Reel maker](reel-maker) | Turns a short script into a cartoon video with music and captions | Node 20 or newer, Google Chrome | [zip](downloads/reel-maker.zip) |
| [Phone receptionist](phone-receptionist) | Writes instructions for an AI phone agent, with 12 test calls | Node 18 or newer, your own phone agent service | [zip](downloads/phone-receptionist.zip) |
| [Sorting inbox](sorting-inbox) | Sorts emails to the right team; a person approves each reply | Claude Code, Node 18 or newer | [zip](downloads/sorting-inbox.zip) |
| [Email sorter](email-sorter) | Sorts your real mailbox every 5 minutes, writes reply drafts and hides personal details first. Ready-made groups for freight, car shops, support tickets and services. New, so try it with "look" before you switch it on | Claude Code, a Mac or Linux | [zip](downloads/email-sorter.zip) |
| [What works](what-works) | Finds the posts that beat an account's usual views | Node 18 or newer | [zip](downloads/what-works.zip) |
| [Client team](client-team) | 22 AI helpers that find companies, write emails and prepare calls | Claude Code, Node 18 or newer | [zip](downloads/client-team.zip) |

Want to see one first? Each kit has an example page with the questions it asks, sample answers and the result: [social starter](social-starter/EXAMPLE.md), [reel maker](reel-maker/EXAMPLE.md), [phone receptionist](phone-receptionist/EXAMPLE.md), [sorting inbox](sorting-inbox/EXAMPLE.md), [email sorter](email-sorter/EXAMPLE.md), [what works](what-works/EXAMPLE.md) and [client team](client-team/EXAMPLE.md).

## Install in Claude Code

Type these in Claude Code. The first line is needed once.

```
/plugin marketplace add keshav1990/free-kits
/plugin install client-team@agentic-growth
```

For another kit, change `client-team` to `social-starter`, `reel-maker`, `phone-receptionist`, `sorting-inbox`, `email-sorter` or `what-works`. Then start a new session and say what you need, such as "help me start" or "make me a reel".

The skill copies its kit into your folder the first time and works there.

## Install in the Claude app

1. Download one zip: [social-starter](downloads/app/social-starter.zip), [client-team](downloads/app/client-team.zip), [build-receptionist](downloads/app/build-receptionist.zip), [sort-inbox](downloads/app/sort-inbox.zip) or [find-what-works](downloads/app/find-what-works.zip). Don't unzip it.
2. In Claude, open **Plugins**, then **Add**, then **Upload plugin**, and choose the zip. In an older menu: **Customize**, **Skills**, **+**, **Upload a skill**.
3. Start a new chat and say what you need.

"Code execution and file creation" must be on in Settings, under Capabilities. The reel maker and the email sorter need your own computer, so they only work with Claude Code.

## Without installing

Download a zip from the table, or run `git clone https://github.com/keshav1990/free-kits`. Open the folder of one kit in Claude Code and say what you want. On a download page, click the button with the arrow. Each kit has its own README.

All companies, people, emails and prices in the examples are made up. Check what the AI writes before you use it.

Free under the [MIT licence](LICENSE). The fonts in the reel maker have their own open licence, included beside them.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution.
