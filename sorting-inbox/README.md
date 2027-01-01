# Sorting inbox

AI reads each customer email. Plain rules choose the team, and a person approves every reply. It ships with a made-up delivery company, 50 made-up emails and the right answer for each, so you can measure it.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

**See it.** Open `index.html` in a browser. It shows saved examples, because a file on your computer has no AI behind it.

**Use it.** Install [Node 18 or newer](https://nodejs.org), open this folder in Claude Code and say **test the sorting inbox** or **sort my emails**.

| File | What it is |
|---|---|
| `settings.js` | Your company, teams and order numbers. Change this first |
| `core.js` | The rules: when an email goes to a person, and when a reply is held |
| `emails.json`, `orders.json` | Your own emails and orders, if you add them. Private |

An email goes straight to a person when the AI isn't sure, when it holds two problems, when the customer is upset, when it mentions legal action, or when it tries to give the AI orders. A reply is held when it mentions money, a refund, a promise or a day that isn't in the order record.

It never sends email. If you use real emails, Claude reads them, so check that your privacy rules allow that, and remove personal details you don't need.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution. MIT licence.
