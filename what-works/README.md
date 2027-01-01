# What works

Finds the posts that really did well for people who sell to the same buyers as you, and turns them into your own ideas.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

Raw views mislead: 5,000 views is a flop for a big account and a hit for a small one. This compares every post with the 10 before and 10 after it on the same account. Three times the usual or more is a winner.

1. Install [Node 18 or newer](https://nodejs.org).
2. Try the made-up sample: `node score.mjs`
3. Open this folder in Claude Code and say **find what works for ...** and who you sell to.

Without Claude, replace `posts.csv` with real posts, one per line: account, kind (short or long), date (2026-12-31), title, views and link. You need at least 15 posts for each account and kind.

It works for YouTube, Instagram, TikTok and LinkedIn, because you or Claude bring the numbers. It does not collect posts by itself: most platforms do not allow that.

Learn from the format. Never copy the words, pictures or stories.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution. MIT licence.
