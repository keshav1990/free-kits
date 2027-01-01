// The checking department. Judge other departments' work. It never writes or fixes it. Field meanings: see ../../ENGINE.md.
export const department = {
  goal: "Judge other departments' work. It never writes or fixes it",
  use: [
    "let pretend buyers judge a text",
    "decide if a text is worth sending",
    "test what was built for a client",
  ],
};
export const team = {
  "customer-panel": {
    job: "Judge the work as four pretend buyers from the company's own trade",
    takes: ["workType", "work", "buyers"],
    gives: ["votes"],
    tools: [],
    from: ["email-writer", "linkedin-writer", "proposal-writer", "client-keeper"],
    to: ["critic"],
    checker: true,
    quotes: true,
    after: ["email-writer", "linkedin-writer", "proposal-writer", "client-keeper"],
  },
  critic: {
    job: "Say if it is worth sending",
    takes: ["workType", "work", "votes", "facts"],
    gives: ["verdict", "reasons"],
    tools: [],
    from: ["customer-panel"],
    to: ["approver"],
    checker: true,
    quotes: true,
    after: ["customer-panel"],
  },
  "delivery-inspector": {
    job: "Test what was built for a client",
    takes: ["scope", "passTest", "results"],
    gives: ["verdict", "tests", "notTested"],
    tools: ["test-copy"],
    from: ["builder"],
    to: ["approver", "client-keeper"],
    checker: true,
    quotes: true,
    after: ["builder"],
  },
};
