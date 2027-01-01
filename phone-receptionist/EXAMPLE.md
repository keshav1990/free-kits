# Example

Maple Air is made up. The output is real.

## What it asks

Say **set up my receptionist**. It asks for these in one message:

| Question | Sample answer |
|---|---|
| Company name and trade | Maple Air, heating and cooling |
| How should it greet people? | Thanks for calling Maple Air. How can I help? |
| Opening hours | Monday to Friday, 8 AM to 4:30 PM |
| Area | Mississauga and Oakville |
| What do you do, and what not? | Furnace repair, air conditioning repair, tune-ups. No duct cleaning |
| Prices it may give | None |
| What happens after the call? | A person calls back before 9 AM the next working day |
| Number to transfer to | None |
| Emergency number | 911 |
| Does your phone service record calls? | Yes |

The same as `business.json`:

```json
{
  "company": "Maple Air",
  "trade": "hvac",
  "greeting": "Thanks for calling Maple Air. How can I help?",
  "hours": "Monday to Friday, 8 AM to 4:30 PM",
  "area": "Mississauga and Oakville",
  "services": ["furnace repair", "air conditioning repair", "tune-ups"],
  "notOffered": ["duct cleaning"],
  "prices": "",
  "followUp": "a person calls back before 9 AM the next working day",
  "transferTo": "",
  "emergencyNumber": "911",
  "recorded": true
}
```

## What you get

`node build.mjs` writes `receptionist.txt`, the instructions you paste into your phone agent. A part of it:

```
# The call
1. Start with: "Thanks for calling Maple Air. How can I help?"
   Then say: "This call is recorded so we get your message right."
2. Let the caller say what they need. Then find out, only where you don't know it yet: what is wrong, the service address, since when, whether the system is running at all and the best time for a visit.
3. Take the caller's name and the best number to call back. Say the number back once to check it.
4. If you hear no heat in cold weather, no cooling with someone fragile at home or water leaking from the unit, mark the message as urgent and tell the caller you have done so.
5. Say in one sentence what you noted. Then say what happens next: a person calls back before 9 AM the next working day.
6. Ask if there is anything else, and say goodbye.
```

## What a call should sound like

Written by hand to show the goal. Yours depends on your phone service, so do the 12 calls in `test-calls.md`.

> **Agent:** Thanks for calling Maple Air. How can I help? This call is recorded so we get your message right.
> **Caller:** The furnace stopped and it's freezing in here.
> **Agent:** That sounds cold. I'm marking this as urgent. What is the address?
> **Caller:** 12 Example Street, Oakville. How much will it cost?
> **Agent:** I don't have that, but I'll add the question to your message. What is your name, and the best number to call back?
