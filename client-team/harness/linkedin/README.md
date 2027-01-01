# LinkedIn invitations

For a short list of bigger companies. Nothing here sends anything, and every invitation needs the approver's yes, by name.

1. Copy harness/sample/linkedin-list.json into data/ and fill in your own list and notes. Write `connections`, `checked`, `invite` and `seen` only from what you really saw. Leave out what you did not read.
2. `node harness/linkedin/check.mjs my-list.json 2027-02-02` with the day you plan to send. STOP = fix it. WAIT = look it up first.
3. Show the approver the notes. Then a person sends them.

Settings: "linkedin" and "bigStaff" in data/company.json. LinkedIn has its own limits and rules, so stay well under them.
`node harness/linkedin/test.mjs` tests the rules.
