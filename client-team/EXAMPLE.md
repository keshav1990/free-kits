# Example

A full run with a made-up company, Bright Line, writing to another made-up company, Maple Air. The output is real. The helpers' answers were written for this page, so yours will read differently.

To try it yourself, use a copy of this folder, so these answers don't mix with yours:

```
node harness/start.mjs
node harness/ask.mjs save harness/sample/start-answers.json
```

## What it asks

Once, at the start. In Claude Code, say **help me start**.

| | Question | Sample answer |
|---|---|---|
| 1 | What is your company called? | Bright Line |
| 2 | In one sentence, what do you do for a customer? | we set up an AI phone assistant that answers when nobody can, takes notes and texts the owner |
| 3 | What postal address may buyers see? | 12 Example Street, Toronto, Ontario |
| 4 | Which email address do you write to customers from? | hello@brightline.example |
| 5 | What is your website? | brightline.example |
| 6 | Whose first name signs the emails? | Alex |
| 7 | Who decides on prices, offers and sending? | Alex |
| 8 | In which countries do you look for customers? | CA, US |
| 9 | Which kinds of business are your best customers? One to five. | hvac, plumbing, clinic |
| 10 | What do you notice about a company that needs you? | hiring a receptionist; reviews about unanswered calls; an office that closes before the calls stop |
| 11 | Which true things may we say about your company, and where can someone see each one? One per line. | We set up AI phone assistants that answer when nobody can (brightline.example) |
| 12 | What are your packages? One per line: name / setup price / monthly price / what is included / what is not. | (skipped) |
| 13 | Are these prices final? yes or no | (skipped) |
| 14 | Which words or promises must never appear? | guaranteed; cheapest |
| 15 | Who must we never contact? Company names, emails or web domains. | current clients |
| 16 | Do you have a link where people book a call? | (skipped) |
| 17 | Which time zone are you in? | America/Toronto |
| 18 | What costs you the most time or money in getting customers now? A number helps. | Calls come in after hours and nobody follows up the next day |
| 19 | What would make you say in 30 days that this worked? | 4 booked Zoom calls |
| 20 | Which tools do you already use for customers, email and calendar? | Gmail, GoHighLevel |

What you get:

```
Saved in data/answers.md. The team now works for Bright Line.
LATER Your email or website is a placeholder (.example or .test)
LATER The prices are not approved, so every offer waits
LATER The mailbox signature (SPF, DKIM, DMARC) is not confirmed, so mail.mjs says HOLD
LATER Sending is off, so mail.mjs says HOLD
```

## One company, start to finish

You say: **Write to Maple Air.**

```
node harness/pipeline.mjs add maple-air "Maple Air" hvac CA https://mapleair.example.com "Office closes at 4:30, repairs offered (https://mapleair.example.com/contact)"
node harness/run.mjs maple-air
```

Each run names the next helper, until a person is needed.

**1. The contact checker** finds the person and the proof: Sam Reed, owner, office@mapleair.example.com, seen on mapleair.example.com/contact.

**2. The email writer** writes three emails. For this page, the first try had mistakes put in on purpose:

> Subject: Re: our call
>
> We called you last week. Our AI phone assistant brings 40% more jobs, guaranteed.

The rules sent it back:

```
# Correction 1 of 2
Your last answer broke these rules:
- A4: Every number in a text to a person comes from the task, our own facts or a sourced fact
  Found: 40 has no source
- A5: No office visits, no promises we can't keep, no "guaranteed", no "cheapest"
  Found: "guaranteed"; "guaranteed"
- E4: Honest subject: no fake "Re:" or "Fwd:"
  Found: day 1: "Re: our call"
- E6: Only says we called if the task shows a real call
  Found: "We called"
```

The second try passed:

> Subject: After 4:30 at Maple Air
>
> Hi Sam,
>
> Your site says the office closes at 4:30. We set up an AI phone assistant that answers when nobody can and texts you a note, like this: "No heat, two kids at home, wants a visit tonight."
>
> Who gets those calls now?
>
> Alex
>
> This is a business offer from Bright Line, 12 Example Street, Toronto, Ontario. Reply 'no' and I won't email again.

**3. The customer panel** plays four buyers:

| Buyer | Vote | Why |
|---|---|---|
| HVAC owner | Yes | "No heat, two kids at home" is the call I lose, and it took me ten seconds to read |
| HVAC office manager | Yes | The voicemail tip on day 5 is something I can change today |
| HVAC technician on call | Yes | A note with the problem in it beats a missed number |
| HVAC owner who gets sales emails daily | No | I already have an answering service, and it doesn't say why this is better |

**4. The critic** says send. Then it stops and waits for you:

```
maple-air: The emails are in data/companies/maple-air/email.answer.json. Show them to Alex.
HOLD
- the contact-checker has not passed its test cases: exam not passed
- the email-writer has not passed its test cases: exam not passed
- the customer-panel has not passed its test cases: exam not passed
- the critic has not passed its test cases: exam not passed
- sending is switched off in data/company.json
- the mailbox signature (SPF, DKIM, DMARC) is not confirmed
```

HOLD is normal on day one. Say **train the email writer** to run the tests, and switch sending on yourself when you are ready.
