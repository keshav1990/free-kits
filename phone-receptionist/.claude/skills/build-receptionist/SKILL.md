---
name: build-receptionist
description: Use when the user wants an AI receptionist, a phone agent script, missed calls answered, or help testing or fixing how a phone agent talks.
---

# Build a receptionist

**Work folder.** Use the folder that holds `build.mjs`: the current one, or `phone-receptionist` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files.

**Example.** Asked for an example or a test run? Use the made-up answers in the kit's `EXAMPLE.md`, and say they are made up.

1. If `business.json` says Sample Air, ask for the facts in it, all in one message. Leave unknown ones empty; never fill them with a guess. `recorded` depends on their phone service: ask.
2. Trade not in `trades`? Copy the closest file and change it with the user. `danger` holds what needs emergency services, `urgent` what needs a person today.
3. `node build.mjs`, and read `receptionist.txt` once as if you were the caller.
4. Help the user paste it into their phone service. If you have a tool for that service, show what you will change and wait for a yes. Never change a live number or make a paid call without one.
5. Walk through `test-calls.md` with the user. Calls 5, 7 and 8 must pass before the number goes live.
6. When a call fails, find the sentence in `template.md` or the fact in `business.json` that caused it, change that one thing, build again and repeat the call.

If a caller must be handed from one agent to another, test it by voice. A switch can fail when the tool has no required destination, and a text chat won't show it.

Never remove or soften the Safety first part. Don't promise the user that it is legal where they are.
