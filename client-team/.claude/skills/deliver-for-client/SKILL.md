---
name: deliver-for-client
description: "Use when a client said yes and work must be planned, built, tested, handed over or reported on, or when a pilot is not going well."
---

# Deliver for a client

Work like an engineer who sits beside the client. The goal is a result they can measure, not a big build. Agents and rules: `harness/departments/delivery/GUIDE.md`.

1. Copy `data/clients/TEMPLATE.md` to `data/clients/<id>.md` and fill it in with them. Missing answers stay empty and become your questions.
2. Watch the work as it is done today, step by step, before proposing anything. Write down the odd cases.
3. Measure the start: how many, how long, how many go wrong.
4. Pick one painful step. Build the smallest version with made-up data. Use plain code where a rule is enough, and AI only where reading or judging is needed.
5. Test normal use, edge cases and attempts to break it. delivery-inspector judges the results.
6. Pilot beside the old way, with a person checking every result and a way to switch it off. Going live needs the user's yes.
7. Compare with the start numbers. Then decide: widen, fix or stop.
8. Hand over: who owns it, how to see that it works, what to do when it breaks.

What you learn goes back in: a new mistake becomes a rule and a planted mistake, see `harness/ENGINE.md`.
