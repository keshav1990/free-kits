# Example

All names are made up. The questions and the hidden text are real output. The sorted result shows what to expect; Claude's wording will differ.

## What it asks

`email-sorter setup`

| Question | Sample answer |
|---|---|
| Which mailbox should it sort? | 1, Gmail or Google Workspace |
| Email address | alex@brightline.example |
| App password (it stays hidden) | the 16 letters from Google |
| What kind of business is it? | 1, Services, agency or other |
| Company name and city | Bright Line, Toronto |
| What do you do, in one sentence? | We set up an AI phone assistant that takes messages when nobody can answer |
| What should a new client do first? | Book a 20 minute Zoom call |
| What may it say about prices? | We agree the price on the call |
| Name to sign replies with | Alex |

Everything is saved on your computer, in the `email-sorter` folder in your home folder. Your login is never shown to Claude. The five answers about your company are, so that it can write the drafts.

## What Claude sees

The email that came in:

> Subject: Missed calls after five
>
> Hi,
>
> This is Dana Whitfield from Whitfield Plumbing in Oakville. We miss calls after five and lose jobs. What does your phone assistant cost?
>
> Call me at 905-555-0142 or write to dana@whitfieldplumbing.example.
>
> Dana

What is sent to Claude:

```
This is [NAME] from [NAME] Plumbing in [NAME]. We miss calls after five and lose jobs. What does your phone assistant cost?

Call me at [NUMBER] or write to [EMAIL]

[NAME]
```

An email such as "Your invoice 2231: your payment of $120.00 is past due" is not sent to Claude at all.

## What to expect

| Email | Group | What happens |
|---|---|---|
| Missed calls after five | New client | Stays in the inbox, with a reply draft |
| A developer offers to do project work | Partner | Moves to Partners, with a reply draft |
| "We can get you 500 leads a week" | Ads and news | Moves to Ads and news |
| Your invoice 2231 | None | Stays in the inbox, unread by Claude |

An expected draft:

> Hi Dana,
>
> Thanks for writing. Our phone assistant takes a message when nobody can answer, so calls after five don't get lost. We agree the price on a short Zoom call, and that is also the first step. About how many calls do you miss in a week?
>
> Alex

`email-sorter look` shows all of this on a page and changes nothing. It sorts for real only after `email-sorter on`.
