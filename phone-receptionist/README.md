# Phone receptionist

Writes the instructions for an AI receptionist: what it asks, what it may say, when it stops and sends the caller to emergency services. For heating and cooling, plumbing, clinics and realtors.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

1. Install [Node 18 or newer](https://nodejs.org).
2. Fill in `business.json`. It ships with a made-up company.
3. Run `node build.mjs`. It writes `receptionist.txt`.
4. Paste that text into your phone agent service, as its instructions or system prompt.
5. Do the 12 calls in `test-calls.md` before you give the number to anyone.

Or open this folder in Claude Code and say **set up my receptionist**.

You need your own account with a phone agent service, and it charges for calls. This folder makes no calls and stores no callers.

Rules for recording calls and for AI on the phone differ by place, and clinics have privacy laws on top. Check yours first. This is not legal or medical advice, and it is not an emergency service.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution. MIT licence.
