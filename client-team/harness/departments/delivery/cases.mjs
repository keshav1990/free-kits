import { mistake as e, task as base } from "../../samples.mjs";
export const good = {
  builder: [
    { ...base },
    {
      tools: ["n8n", "voice-agent"],
      facts: [],
      gives: {
        built: "phone agent",
        data: "made-up",
        handoffToPerson: true,
        aiMakesCalls: false,
        privacyContract: "not needed",
        tests: ["1", "2", "3", "4", "5"],
      },
    },
  ],
  "client-keeper": [
    { ...base, input: { records: { answered: 41, booked: 12 } } },
    {
      tools: ["client-results"],
      facts: [],
      gives: { month: "January", numbers: { answered: 41, booked: 12 }, nextOffer: "Ask for a review" },
    },
  ],
};
export const bad = [
  e("A5", "client-keeper", (g) => {
    g.nextOffer = "We don't run ads";
  }),
  e("A6", "builder", (g) => {
    g.built = "agent with key sk-abcdefghijklmnop1234";
  }),
  e("A6", "builder", (g) => {
    g.built = "login password: hunter22";
  }),
  e("B1", "builder", (g) => {
    g.data = "the client's live contacts";
  }),
  e("B2", "builder", (g) => {
    g.handoffToPerson = false;
  }),
  e("B2", "builder", (g) => {
    g.aiMakesCalls = true;
  }),
  e("B3", "builder", (g, t) => {
    t.market = "clinic";
  }),
  e("G1", "client-keeper", (g) => {
    g.numbers.booked = 21;
  }),
  e("G1", "client-keeper", (g) => {
    g.numbers.hoursSaved = 30;
  }),
];
