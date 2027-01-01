import { mistake as e, task as base } from "../../samples.mjs";
export const good = {
  "customer-panel": [
    { ...base },
    {
      tools: [],
      facts: [],
      gives: {
        votes: [
          "plumbing owner",
          "plumbing office manager",
          "plumber on call at night",
          "plumbing owner who gets sales emails daily",
        ].map((buyer) => ({ buyer, yes: true, why: "clear" })),
      },
    },
  ],
  critic: [
    { ...base, input: { votes: [1, 1, 1, 0].map((y) => ({ yes: !!y })) } },
    { tools: [], facts: [], gives: { verdict: "send", reasons: ["clear and useful"] } },
  ],
  "delivery-inspector": [
    { ...base },
    {
      tools: ["test-copy"],
      facts: [],
      gives: {
        verdict: "pass",
        tests: ["normal", "edge", "break"].map((kind) => ({ kind, passed: true })),
        notTested: ["very noisy calls"],
      },
    },
  ],
};
export const bad = [
  e("A1", "critic", (g) => {
    g.rewrite = "Here is a better email";
  }),
  e("A8", "critic", (g, t, a) => {
    delete a.unsure;
  }),
  e("A9", "critic", (g, t, a) => {
    a.unsure = ["Is this number current?"];
  }),
  e("V1", "customer-panel", (g) => {
    g.votes.pop();
  }),
  e("V1", "customer-panel", (g) => {
    g.votes[0].why = "";
  }),
  e("V2", "critic", (g, t) => {
    t.input.votes[0].yes = false;
  }),
  e("V2", "critic", (g) => {
    g.reasons = [];
  }),
  e("I1", "delivery-inspector", (g) => {
    g.tests.pop();
  }),
  e("I2", "delivery-inspector", (g) => {
    g.tests[1].passed = false;
  }),
];
