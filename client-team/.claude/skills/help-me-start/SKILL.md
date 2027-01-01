---
name: help-me-start
description: "Use when someone opens this folder for the first time, asks what it can do, wants a demo, or needs to set up or change their company details."
---

# Help me start

**Work folder.** Use the folder that holds `harness/run.mjs`: the current one, or `client-team` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files. Read its `CLAUDE.md` once, and follow it. After copying, tell the user to open that folder in Claude Code next time, so its own permissions apply.

**Example.** Asked for an example or a test run? Use the made-up answers in the kit's `EXAMPLE.md`, and say they are made up.

1. Run `node harness/start.mjs`. It tests everything and sends nothing. If a line says FAILED, stop and show it.
2. Only want to look? Run `node harness/demo.mjs`, explain it in three sentences, and stop.
3. Run `node harness/ask.mjs list`. No open questions: go to step 7.
4. Ask for their website or any text about the company first. That also answers the website question. Read it if you can, and offer answers taken from it, each marked "from your website, is this right?".
5. Then ask everything still open in ONE message: numbered, in plain words, with the example, and say which may be skipped. They may answer in any order and form. Ask again only about needed answers that are missing or unclear, all together. You may suggest the time zone and country from their address. Never fill in anything else yourself.
6. Show the answers back in a short list and ask "Is this right?". After their yes, write them as they said them to `data/new-answers.json`, as {"question name": "answer"} with "skip" for skipped ones. Run `node harness/ask.mjs save data/new-answers.json`, then delete that file. It checks every answer, fills in `data/company.json` and saves `data/answers.md`. If it says STOPPED, fix what it names.
7. Pick the first job from their "problem" and "goal" answers. Do it now for one company and show the result.

Say early that all agents start in practice, so their work is a draft until they pass an exam. Sending stays off until they ask for it.

**Changing an answer later:** save a file with only that answer, the same way. Other settings are explained in `harness/settings.md`.
