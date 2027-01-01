// The delivery department. Build what was sold and keep the client. Field meanings: see ../../ENGINE.md.
export const department = {
  goal: "Build what was sold and keep the client",
  use: ["build a phone agent or automation", "write a client's monthly report"],
};
export const team = {
  builder: {
    job: "Build the client's phone agent and automations",
    takes: ["company", "scope", "passTest"],
    gives: ["built", "data", "handoffToPerson", "aiMakesCalls", "privacyContract", "tests"],
    tools: ["n8n", "voice-agent"],
    from: ["proposal-writer"],
    to: ["delivery-inspector"],
    after: ["proposal-writer"],
  },
  "client-keeper": {
    job: "Write the monthly report and spot the next step",
    takes: ["company", "month", "records", "packageNow", "packages"],
    gives: ["month", "numbers", "nextOffer"],
    tools: ["client-results"],
    from: ["delivery-inspector"],
    to: ["customer-panel"],
    ask: true,
    writes: true,
  },
};
