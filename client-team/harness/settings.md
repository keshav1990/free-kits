# Settings: data/company.json

Most of these come from the start questions (`node harness/ask.mjs`). For the rest, ask the user and write only what they say. Never guess a fact, a price or an address. For the rest, use the line "If the user did not say" and tell them what you chose. Never write a password or key here.

| Field | What it is |
|---|---|
| sample | Set to false once the company is real. Until then no email passes |
| company, address, contact, website | Shown to buyers. The postal address and contact are in every email. Give one line each |
| sender | First name that signs the emails |
| approver | The person whose yes counts |
| service | One sentence that completes "What we do: …" |
| bookingLink | Calendar link, or "" |
| facts | True, provable sentences about the company, each with where it comes from. The critic rejects claims that are not here |
| tools | What contract jobs should ask for |
| signs | What shows that a company needs this service |
| neverSay | Exact phrases that must never appear |
| currency | Allowed countries and their currency, such as `{"US":"USD"}`. A country that is missing is not contacted |
| bigStaff, jobs | From how many staff a company is big, and the lowest pay for a contract job |
| sending | enabled, from, perDay, timezone, fromHour, toHour. Leave enabled false until the user asks for it in words |
| mailbox.signed | true only after SPF, DKIM and DMARC were tested for the sending address |
| demoLine | A phone demo, or "" . confirmed is true only after a test call |
| prices | approved stays false until the approver says yes. Each package: setup, monthly, includes, leavesOut. "from": true means the setup price is a minimum |
| buyers | Four pretend buyers for each market. The names of the markets come from here. Keep "small business" and "big" |
| linkedin | Notes a day, longest list, cities near the user (empty = anywhere), words that show the right kind of job ad |
| privateFolders | Folders of the website that must stay off Google |

If the user did not say: country and time zone from their address, `sending.from` = their contact address, four buyers you propose for their market, "small business" and "big" buyers and the limits as they are. Empty the sample's signs, neverSay, tools, privateFolders and price list when they do not fit. Without a price list the proposal-writer waits.

Countries are two-letter codes: US, CA, GB. The email rules follow US and Canadian practice. For any other country, tell the user to check its law first, because some need consent before a cold email.

After a change: `node harness/settings.mjs`, then `node harness/harness.mjs lock "what changed"`, then `node harness/plain.mjs`.

harness/sample/company.json belongs to the tests and exams. Leave it alone.
