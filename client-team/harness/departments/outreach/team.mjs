// The outreach department. Reach one company and keep the next step moving. Field meanings: see ../../ENGINE.md.
export const department = {
  goal: "Reach one company and keep the next step moving",
  use: [
    "write the three emails",
    "write a LinkedIn invitation",
    "prepare a phone call or note its result",
    "give every open company a next step",
  ],
};
export const team = {
  "email-writer": {
    job: "Write the three emails for one company",
    takes: ["company", "person", "city", "proofUrl", "calledOn", "video", "demoLine", "research", "feedback"],
    gives: ["emails"],
    tools: [],
    from: ["contact-checker", "market-researcher"],
    to: ["customer-panel"],
    auto: true,
    writes: true,
    after: ["contact-checker"],
  },
  "linkedin-writer": {
    job: "Write one invitation and the message after they accept",
    takes: ["company", "person", "calledOn", "research"],
    gives: ["invitation", "message"],
    tools: [],
    from: ["contact-checker"],
    to: ["customer-panel"],
    ask: true,
    writes: true,
    after: ["contact-checker"],
  },
  "call-coach": {
    job: "Prepare a call, and pick the result after it",
    takes: ["company", "person", "stateRulesChecked", "callNotes", "research"],
    gives: ["reason", "questions", "objections", "caller", "result"],
    tools: [],
    from: ["contact-checker", "market-researcher"],
    to: ["follow-up-keeper"],
  },
  "follow-up-keeper": {
    job: "Give every company a next step and a date",
    takes: ["open", "saidNo", "coldEmailsSent", "coldEmailsBooked", "notes"],
    gives: ["steps"],
    tools: ["pipeline-list"],
    from: ["call-coach"],
    to: ["zoom-preparer"],
    ask: true,
  },
};
