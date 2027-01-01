import { answer as a } from "../../samples.mjs";
const t = (input) => ({ today: "2027-02-02", input });
const f = (page, problem, proof, fix) => ({ page, problem, proof, fix });
export const examples = {
  "seo-manager": [
    [
      "The most important step waits on the approver",
      t({
        goal: "More visitors who need an AI receptionist",
        facts: ["39 pages open without errors", "2 pages have no visitors in 28 days"],
        lastWeek: ["All titles were rewritten"],
        waitingOn: ["Google sign-in from the approver"],
      }),
      a(
        {
          tasks: [
            {
              to: "content-editor",
              what: "Find what the 2 pages without visitors leave unanswered",
              why: "Google can open them, so the text is the next suspect",
            },
          ],
          report:
            "Titles changed last week, so we leave them alone. Search Console still waits on the approver's sign-in, and it matters more than any new text.",
        },
        { unsure: ["The approver: can you sign in to Google this week?"] },
      ),
    ],
  ],
  "meta-tag-checker": [
    [
      "One weak title, one good one",
      t({
        pages: [
          {
            page: "/repair",
            title: "Your site is broken | Elm Web",
            description: "Repairs.",
            text: "We repair WordPress sites. First we find the cause, then we agree a fixed price of $200.",
          },
          {
            page: "/speed",
            title: "Website Speed Service | Elm Web",
            description:
              "We measure your slow pages, fix the biggest cause first and show you the numbers before and after.",
            text: "We measure slow pages.",
          },
        ],
      }),
      a(
        {
          findings: [
            f(
              "/repair",
              "The title is a slogan and does not name WordPress",
              "Your site is broken",
              "Name the service",
            ),
          ],
          rewrites: [
            {
              page: "/repair",
              title: "WordPress Repair at a Fixed Price | Elm Web",
              description:
                "We repair WordPress sites. First we find the cause, then we agree a fixed price of $200 before the work starts.",
            },
          ],
        },
        { tools: ["site-check"], unsure: ["/speed is good as it is, so it stays"] },
      ),
    ],
  ],
  "content-editor": [
    [
      "A question we can't answer without the approver",
      t({
        pages: [{ page: "/receptionist", text: "It answers calls and books visits." }],
        questions: [
          { asked: "Does it speak French?", from: "a caller" },
          { asked: "Can it book visits?", from: "Search Console" },
        ],
      }),
      a(
        {
          findings: [
            f(
              "/receptionist",
              "Nothing about languages, and a caller asked",
              "Does it speak French?",
              "Add one line under the questions once the approver says which languages work",
            ),
          ],
        },
        { unsure: ["Which languages does the receptionist speak?"] },
      ),
    ],
  ],
  "google-search-expert": [
    [
      "Google looked at a page and passed",
      t({
        searchConsole: { indexed: ["/"], crawledNotIndexed: ["/hire"], discoveredNotIndexed: ["/services"] },
        sitemap: ["/", "/services", "/hire", "/about"],
        asked: ["/about"],
      }),
      a(
        {
          findings: [
            f(
              "/hire",
              "Google read it and left it out, so asking again won't help",
              "crawledNotIndexed",
              "Give the content editor this page",
            ),
          ],
          sendToGoogle: ["/services"],
          indexed: ["/"],
        },
        { tools: ["search-console"], unsure: [] },
      ),
    ],
  ],
  "technical-expert": [
    [
      "One AI answer is not a result",
      t({
        checks: [{ page: "/old.html", status: 200, note: "same text as /old" }],
        robots: "User-Agent: *\nAllow: /",
        answers: [
          { question: "Who repairs WordPress in Springfield?", tries: 3, named: 1, linked: 0 },
          { question: "Best AI receptionist?", tries: 1, named: 1, linked: 1 },
        ],
      }),
      a(
        {
          findings: [
            f(
              "/old.html",
              "The page opens at two addresses",
              "same text as /old",
              "Send /old.html to /old with a 301",
            ),
          ],
          aiAnswers: [{ question: "Who repairs WordPress in Springfield?", tries: 3, named: 1, linked: 0 }],
        },
        {
          tools: ["site-check"],
          unsure: ["The second question was tried once, so it is left out until it has 3 tries"],
        },
      ),
    ],
  ],
  "seo-lead": [
    [
      "Two findings, one cause",
      t({
        findings: [
          { id: "t1", page: "/old.html", problem: "Opens at two addresses" },
          { id: "m4", page: "/old", problem: "Same title as /old.html" },
          { id: "c2", page: "/terms", problem: "Few words" },
        ],
      }),
      a({
        fixes: [
          { page: "/old.html", fix: "Send /old.html to /old with a 301", impact: "high", from: ["t1", "m4"] },
        ],
        dropped: [{ id: "c2", why: "Nobody buys from the terms page" }],
      }),
    ],
  ],
  "seo-fact-checker": [
    [
      "Nearly true is still a no",
      t({
        rewrites: [{ page: "/repair", description: "We repair any WordPress site in one day." }],
        pages: [{ page: "/repair", text: "Most WordPress repairs take one to three days." }],
      }),
      a({
        verdicts: [
          {
            page: "/repair",
            ok: false,
            words: '"any" and "in one day": the page says most, and one to three days',
          },
        ],
      }),
    ],
  ],
};
