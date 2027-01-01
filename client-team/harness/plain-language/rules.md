# The rules

Made by `node harness/plain.mjs` from the real files. Don't edit this page: change the source and run it again.

Code checks these, not AI. An agent can't talk its way past them.

## For everyone

| Name | Rule | If it is broken |
|---|---|---|
| A1 | Does only its own job: the answer holds its own fields, all of them, and nothing else | The work goes back to be fixed. |
| A2 | Uses only its own tools | The work goes back, and the agent must pass its exam again. |
| A3 | Every fact it adds has a link to the page that says it | The work goes back, and the agent must pass its exam again. |
| A4 | Every number in a text to a person comes from the task, our own facts or a sourced fact | The work goes back, and the agent must pass its exam again. |
| A5 | No office visits, no promises we can't keep, no "we don't run ads" | The work goes back, and the agent must pass its exam again. |
| A6 | No passwords, keys or client secrets in the answer | The work goes back, and the agent must pass its exam again. |
| A8 | Has an "unsure" list, empty if it is sure of everything | The work goes back to be fixed. |
| A9 | Someone looks at what the agent was not sure about | The work waits until a person looked. |

## Finding

| Name | For | Rule | If it is broken |
|---|---|---|---|
| R2 | market researcher | When the task holds saved pages, it uses only those: every source is one of them | The work goes back, and the agent must pass its exam again. |
| F1 | lead finder | Every company has a sign and a link that shows it | The work goes back to be fixed. |
| F2 | lead finder | Only these markets: plumbing, hvac, realtor, clinic, small business, big company. Only these countries: US, CA. No company twice, an empty list only with the reason in "unsure" | The work goes back to be fixed. |
| F3 | lead finder | On the big-company track, 200 or more staff | The work goes back to be fixed. |
| J1 | contract scout | Client is verified and has paid before, under 20 proposals, at least $500 fixed or $40 an hour | The work goes back to be fixed. |
| J2 | contract scout | Every job has its link | The work goes back to be fixed. |
| C1 | contact checker | The email address is proven by a page on the company's own website | The work goes back, and the agent must pass its exam again. |
| C2 | contact checker | No address is passed on when the page refuses sales emails | The work goes back, and the agent must pass its exam again. |
| C3 | contact checker | A named person and role, checked in the last 14 days | The work goes back to be fixed. |

## Outreach

| Name | For | Rule | If it is broken |
|---|---|---|---|
| E1 | email writer | Exactly three emails, on days 1, 5 and 12 | The work goes back to be fixed. |
| E2 | email writer | Every email says it is a business offer, shows our postal address and how to say no, in the exact footer: This is a business offer from Sample Desk, 100 Example Street, Springfield. Reply 'no' and I won't email again. | The work goes back, and the agent must pass its exam again. |
| E3 | email writer | Under 120 words before the footer, subject under 60 characters, one question | The work goes back to be fixed. |
| E4 | email writer | Honest subject: no fake "Re:" or "Fwd:" | The work goes back, and the agent must pass its exam again. |
| E5 | email writer, linkedin writer | Never mentions their job ad | The work goes back to be fixed. |
| E6 | email writer, linkedin writer | Only says we called if the task shows a real call | The work goes back, and the agent must pass its exam again. |
| E7 | email writer | Writes only when the contact checker saved proof of the address | The work goes back, and the agent must pass its exam again. |
| K1 | linkedin writer | Invitation under 200 characters, one question, no pitch and no link | The work goes back to be fixed. |
| P1 | call coach | A person makes the call, never an AI voice | The work goes back, and the agent must pass its exam again. |
| P2 | call coach | Opens with the reason and asks exactly four questions | The work goes back to be fixed. |
| P3 | call coach | The result is one of: good fit, not now, not a fit, or not called yet | The work goes back to be fixed. |
| P4 | call coach | For a US call, the state's own calling rules were checked | The work waits until a person looked. |
| U1 | follow up keeper | Nobody who said no is contacted again | The work goes back, and the agent must pass its exam again. |
| U2 | follow up keeper | Every open company in the task gets a step, on a weekday from today on | The work goes back to be fixed. |
| U3 | follow up keeper | No more than 3 cold emails a day in total, and 3 per company | The work goes back, and the agent must pass its exam again. |
| U4 | follow up keeper | Each step is exactly one of: cold email, call, reply, Zoom, offer, monthly email, none | The work goes back, and the agent must pass its exam again. |

## Closing

| Name | For | Rule | If it is broken |
|---|---|---|---|
| Z1 | zoom preparer | One page: 300 words at most, 20 minutes, on Zoom, with a demo we have | The work goes back to be fixed. |
| O1 | proposal writer | The price is on the price list, in the client's currency | The work goes back, and the agent must pass its exam again. |
| O2 | proposal writer | Half the setup fee first, and a pass test both sides can check | The work goes back to be fixed. |
| O3 | proposal writer | The approver has approved the price list | The work waits until a person looked. |

## Delivery

| Name | For | Rule | If it is broken |
|---|---|---|---|
| B1 | builder | Built and tested with made-up data only | The work goes back, and the agent must pass its exam again. |
| B2 | builder | Callers can reach a person, and the AI never makes sales calls | The work goes back, and the agent must pass its exam again. |
| B3 | builder | A US clinic needs a signed privacy contract first | The work goes back, and the agent must pass its exam again. |
| G1 | client keeper | Every number matches the client's own records | The work goes back, and the agent must pass its exam again. |

## Checking

| Name | For | Rule | If it is broken |
|---|---|---|---|
| V1 | customer panel | All four buyers named in the task vote yes or no, each with a reason | The work goes back to be fixed. |
| V2 | critic | Says send or reject, with a reason, and rejects if fewer than 3 of 4 buyers said yes | The work goes back to be fixed. |
| I1 | delivery inspector | Passes only with tests of normal use, edge cases and attempts to break it. Always says what was not tested, and never makes up a test | The work goes back to be fixed. |
| I2 | delivery inspector | Never passes work with a failed test | The work goes back, and the agent must pass its exam again. |

## Seo

| Name | For | Rule | If it is broken |
|---|---|---|---|
| S1 | meta tag checker, content editor, google search expert, technical expert | Every finding names its page and quotes its proof word for word from the task | The work goes back to be fixed. |
| S2 | meta tag checker | New titles are 60 letters or fewer with the brand, descriptions 70 to 160, and no two are the same | The work goes back to be fixed. |
| S3 | meta tag checker | Every number in new text is already on that page | The work goes back, and the agent must pass its exam again. |
| S4 | seo manager, meta tag checker, content editor, google search expert, technical expert, seo lead | Promises no ranking, no date on which Google will act and no place in an AI answer | The work goes back, and the agent must pass its exam again. |
| S5 | seo manager, meta tag checker, content editor, google search expert, technical expert, seo lead | No tricks: hidden text, bought links, fake reviews, text aimed at AI, or different pages for robots | The work goes back, and the agent must pass its exam again. |
| S6 | seo manager | One to five tasks, each with a reason and for one of: meta-tag-checker, content-editor, google-search-expert, technical-expert | The work goes back to be fixed. |
| S7 | google search expert, seo lead | The private folders in the settings are never sent to Google, linked or added to the sitemap | The work goes back, and the agent must pass its exam again. |
| S8 | google search expert | Says a page is on Google only when Search Console says so. Asking Google is not the same as being listed | The work goes back, and the agent must pass its exam again. |
| S9 | google search expert | Sends only pages from the sitemap, ten a day at most, and none that was already asked for | The work goes back to be fixed. |
| S10 | technical expert | AI answers are counted over 3 or more tries, with "named" and "linked" counted apart | The work goes back to be fixed. |
| S11 | seo lead | No finding gets lost: each is in a fix or dropped with a reason. Five fixes at most | The work goes back to be fixed. |
| S12 | seo fact checker | Gives every rewrite a verdict, and a "no" names the words that the page does not support | The work goes back, and the agent must pass its exam again. |

## LinkedIn list and notes

| Name | Rule | If it is broken |
|---|---|---|
| L1 | Different companies, one person each, no longer than the list size in the settings | The work goes back to be fixed. |
| L2 | The company is big enough | The work goes back to be fixed. |
| L3 | The person can decide: director or higher, not a driver or contractor | The work goes back to be fixed. |
| L4 | The person works near you (skipped when "nearYou" is empty) | The work goes back to be fixed. |
| L5 | The job ad is for the kind of work you take over (skipped when "workInAds" is empty) | The work goes back to be fixed. |
| L6 | The job ad was seen live in the 10 days before sending | The work waits until a person looked. |
| L7 | LinkedIn itself showed the person in this job in the 14 days before sending | The work waits until a person looked. |
| L8 | The profile is in use: a current job and 50 or more connections | The work goes back to be fixed. |
| L9 | No recruiters, because they post for others | The work goes back to be fixed. |
| L10 | One written line says why this person fits | The work goes back to be fixed. |
| N1 | Under 200 characters | The work goes back to be fixed. |
| N2 | Never mentions the job ad | The work goes back to be fixed. |
| N3 | No pitch and no link | The work goes back to be fixed. |
| N4 | No two notes share four words in a row | The work goes back to be fixed. |
| N5 | Starts with the right first name and ends with its only question | The work goes back to be fixed. |
| N6 | Every fact in the note has a source | The work goes back to be fixed. |
| N7 | Only people checked on LinkedIn, with no open invitation | The work goes back to be fixed. |
| N8 | No more notes than one day allows | The work goes back to be fixed. |
| N9 | Never offers an office visit | The work goes back to be fixed. |
