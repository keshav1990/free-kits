# Data: your company's own records

Private. Everything else in this project can be shared. This folder can't, once your details are in it.

| File or folder | What it is | Who writes it |
|---|---|---|
| answers.md | Your answers to the start questions, to read. Asked once | Claude, or `node harness/ask.mjs` |
| answers.json | The same answers, for the machine | The same |
| company.json | Who you are, what you sell, prices, limits. Starts as a made-up company | Made from your answers |
| companies/ | One folder for each company you want as a client: contact, emails, votes | Claude |
| clients/ | One page for each client you work for | You and Claude |
| pipeline.json | Every company and its next step | The harness |
| said-no.json | People who said no. They are never written to again | `pipeline.mjs did <id> no` |
| NO-EMAILS | If a file with this name exists, no email may leave | You |
| log.jsonl, detail/ | What each agent did, with private details hidden | The harness |
| state.json, lock.json | Which agents passed, and proof that the rules did not change | The harness. Never by hand |

Keep out: passwords, keys, and your clients' own customer data.

To share the project, share a fresh copy of the original zip, not this folder.
