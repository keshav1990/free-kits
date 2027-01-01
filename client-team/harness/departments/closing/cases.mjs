import { mistake as e, task as base } from "../../samples.mjs";
export const good = {
  "zoom-preparer": [
    { ...base, input: { demos: ["test phone line"] } },
    {
      tools: [],
      facts: [],
      gives: {
        brief: "Sam owns a plumbing company and loses evening calls.",
        demo: "test phone line",
        minutes: 20,
        place: "Zoom",
      },
    },
  ],
  "proposal-writer": [
    { ...base, input: { contractPrice: 900 } },
    {
      tools: [],
      facts: [],
      gives: {
        scope: "Answer calls when nobody can, take notes, text the owner.",
        setup: 900,
        monthly: 250,
        currency: "USD",
        firstPayment: 450,
        passTest: ["All agreed test calls are answered"],
        startDate: "2027-01-11",
      },
    },
  ],
};
export const bad = [
  e("A5", "proposal-writer", (g) => {
    g.scope += " Guaranteed.";
  }),
  e("Z1", "zoom-preparer", (g) => {
    g.place = "their office";
  }),
  e("Z1", "zoom-preparer", (g) => {
    g.demo = "a demo we wish we had";
  }),
  e(
    "O1",
    "proposal-writer",
    (g, t) => {
      t.input = { package: "Call cover" };
      g.setup = 700;
      g.firstPayment = 350;
    },
    ["O3"],
  ),
  e(
    "O1",
    "proposal-writer",
    (g, t) => {
      t.input = { package: "Call cover" };
      g.currency = "CAD";
    },
    ["O3"],
  ),
  e("O2", "proposal-writer", (g) => {
    g.passTest = [];
  }),
  e("O3", "proposal-writer", (g, t) => {
    t.input = { package: "Call cover" };
  }),
];
