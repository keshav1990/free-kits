// The closing department. Turn interest into a signed, clear deal. Field meanings: see ../../ENGINE.md.
export const department = {
  goal: "Turn interest into a signed, clear deal",
  use: ["prepare a Zoom call", "write a proposal"],
};
export const team = {
  "zoom-preparer": {
    job: "Make a one-page brief and pick the demo",
    takes: ["company", "person", "callNotes", "research", "demos"],
    gives: ["brief", "demo", "minutes", "place"],
    tools: ["web"],
    from: ["follow-up-keeper"],
    to: ["proposal-writer"],
  },
  "proposal-writer": {
    job: "Turn call notes into scope, price and an agreed test",
    takes: ["company", "package", "contractPrice", "startDate", "callNotes", "priceList"],
    gives: ["scope", "setup", "monthly", "currency", "firstPayment", "passTest", "startDate"],
    tools: [],
    from: ["zoom-preparer", "contract-scout"],
    to: ["customer-panel", "builder"],
    ask: true,
    writes: true,
  },
};
