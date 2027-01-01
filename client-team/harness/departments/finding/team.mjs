// The finding department. Know a market, find companies and jobs, prove who to write to. Field meanings: see ../../ENGINE.md.
export const department = {
  goal: "Know a market, find companies and jobs, prove who to write to",
  use: [
    "learn a market, its words, prices and rivals",
    "find companies that show a sign",
    "find open contract jobs",
    "check a contact and prove the address",
  ],
};
export const team = {
  "market-researcher": {
    job: "Learn one market: problems, words, prices, rivals",
    takes: ["question", "pages"],
    gives: ["market", "problems", "words", "prices", "rivals"],
    tools: ["web"],
    from: ["approver"],
    to: ["lead-finder", "email-writer", "call-coach"],
    quotes: true,
  },
  "lead-finder": {
    job: "Find companies that show a sign they need us",
    takes: ["want", "exclude", "postings"],
    gives: ["companies"],
    tools: ["lead-database", "job-search", "web"],
    from: ["market-researcher"],
    to: ["contact-checker"],
  },
  "contract-scout": {
    job: "Find open contract jobs that pass the rule",
    takes: ["found"],
    gives: ["jobs"],
    tools: ["job-board", "job-search"],
    from: ["approver"],
    to: ["proposal-writer"],
    ask: true,
  },
  "contact-checker": {
    job: "Confirm the right person and save proof of the address",
    takes: ["company", "website", "pages"],
    gives: ["company", "website", "person", "role", "email", "proofUrl", "refusesOffers", "checked"],
    tools: ["web", "linkedin-read"],
    from: ["lead-finder"],
    to: ["email-writer", "linkedin-writer", "call-coach"],
  },
};
