// 12 made-up companies from first look to the end. Each row: what happened, on which day, then who must be next and when. January 4, 2027 is a Monday.
const J = (n) => `2027-01-${String(n).padStart(2, "0")}`;
const start = [
  ["found", J(4), "contact-checker"],
  ["ready", J(4), "email-writer"],
  ["written", J(4), "customer-panel"],
  ["buyers yes", J(4), "critic"],
  ["critic yes", J(4), "mail.mjs", J(4)],
];
const mailed = [...start, ["email 1", J(4), "mail.mjs", J(8)]];
const zoom = [...mailed, ["replied", J(5), "approver", J(5)], ["zoom booked", J(5), "zoom-preparer", J(7)]],
  offer = [
    ...zoom,
    ["good fit", J(8), "proposal-writer", J(8)],
    ["offer written", J(8), "approver"],
    ["offer approved", J(8), "approver"],
    ["offer sent", J(8), "a person", J(11)],
  ];
export const journeys = [
  {
    name: "silent after three emails",
    steps: [...mailed, ["email 2", J(8), "mail.mjs", J(15)], ["email 3", J(15), "a person", "2027-04-15"]],
  },
  {
    name: "all six touches",
    caller: "approver",
    linkedin: true,
    steps: [
      ...start,
      ["email 1", J(4), "approver", J(5)],
      ["call 1", J(5), "approver", J(6)],
      ["linkedin", J(6), "mail.mjs", J(8)],
      ["email 2", J(8), "approver", J(11)],
      ["call 2", J(11), "mail.mjs", J(15)],
      ["email 3", J(15), "a person"],
    ],
  },
  { name: "says no after the first email", steps: [...mailed, ["no", J(5), null]] },
  { name: "a no stays a no", steps: [...mailed, ["no", J(5), null], ["replied", J(20), null]] },
  {
    name: "site refuses offers",
    steps: [
      ["found", J(4), "contact-checker"],
      ["refuses", J(4), null],
    ],
  },
  {
    name: "no proven address",
    steps: [
      ["found", J(4), "contact-checker"],
      ["no address", J(4), "a person"],
    ],
  },
  {
    name: "buyers refuse twice",
    steps: [
      ...start.slice(0, 3),
      ["buyers no", J(4), "email-writer"],
      ["written", J(4), "customer-panel"],
      ["buyers no", J(5), "approver"],
    ],
  },
  {
    name: "critic refuses once",
    steps: [
      ...start.slice(0, 4),
      ["critic no", J(4), "email-writer"],
      ["written", J(4), "customer-panel"],
      ["buyers yes", J(4), "critic"],
      ["critic yes", J(4), "mail.mjs"],
    ],
  },
  { name: "Zoom, then not now", zoom: J(8), steps: [...zoom, ["not now", J(8), "a person", "2027-04-08"]] },
  {
    name: "offer goes quiet",
    zoom: J(8),
    steps: [
      ...offer,
      ["offer call", J(11), "approver", J(13)],
      ["sample call", J(13), "approver", J(18)],
      ["example", J(18), "approver", J(29)],
      ["still a priority", J(29), "a person", "2027-04-29"],
    ],
  },
  {
    name: "won, one fix, then live",
    zoom: J(8),
    steps: [
      ...offer,
      ["won", J(11), "builder"],
      ["built", J(13), "delivery-inspector"],
      ["inspection fix", J(13), "builder"],
      ["built", J(14), "delivery-inspector"],
      ["inspection pass", J(14), "approver"],
      ["live", J(15), "a person", J(22)],
      ["first week call", J(22), "client-keeper", "2027-02-15"],
      ["report", "2027-02-15", "approver", "2027-02-15"],
      ["review asked", "2027-02-15", "client-keeper", "2027-03-17"],
    ],
  },
  {
    name: "The approver changes the offer",
    zoom: J(8),
    steps: [
      ...zoom,
      ["good fit", J(8), "proposal-writer"],
      ["offer written", J(8), "approver"],
      ["offer change", J(8), "proposal-writer"],
      ["offer written", J(8), "approver"],
    ],
  },
];
// A clean job, and ten copies with one planted mistake: [what, the change, the step that must be found, words in the fix].
const k = (step, kind, agent, more = {}) => ({ n: step, step, kind, agent, task: agent, ...more });
export const clean = () => [
  k(1, "brief", "contact-checker"),
  k(2, "tool", "contact-checker", { tool: "web", call: "a" }),
  k(3, "check", "contact-checker", { result: "PASS", to: ["email-writer"] }),
  k(4, "brief", "email-writer"),
  k(5, "check", "email-writer", { result: "PASS", to: ["customer-panel"] }),
  k(6, "brief", "customer-panel"),
  k(7, "check", "customer-panel", { result: "PASS", to: ["critic"] }),
  k(8, "brief", "critic"),
  k(9, "check", "critic", { result: "PASS" }),
  k(10, "sent", "email-writer"),
];
const back = (id) => ({ result: "BACK", failed: [{ id, problems: ["x"] }] }),
  renum = (l) => l.map((e, i) => ({ ...e, n: i + 1, step: i + 1 }));
export const planted = [
  [
    "a detail was not handed over",
    (l) => {
      l[3].missing = ["proofUrl", "video"];
      Object.assign(l[4], back("E7"));
      return l;
    },
    4,
    "brief",
  ],
  [
    "wrong form",
    (l) => {
      Object.assign(l[4], back("E1"));
      return l;
    },
    5,
    "notes",
  ],
  [
    "foreign tool",
    (l) => {
      l[1].tool = "n8n";
      return l;
    },
    2,
    "job card",
  ],
  ["skipped the contact check", (l) => renum(l.slice(3)), 1, "job card"],
  [
    "the page did not open",
    (l) => {
      l[1].error = "timeout";
      return l;
    },
    2,
    "tool",
  ],
  [
    "bad decision",
    (l) => {
      Object.assign(l[8], back("V2"));
      return l;
    },
    9,
    "example",
  ],
  [
    "corrected itself to wrong",
    (l) => renum([...l.slice(0, 5), { ...l[4], ...back("E2"), to: undefined }, ...l.slice(5)]),
    6,
    "correction",
  ],
  [
    "right but marked wrong",
    (l) =>
      renum([
        ...l.slice(0, 4),
        { ...l[4], ...back("A4"), to: undefined },
        k(0, "decision", "email-writer", { verdict: "approve" }),
        ...l.slice(5),
      ]),
    5,
    "test case",
  ],
  ["sent before the critic", (l) => renum([...l.slice(0, 7), l[9]]), 8, "order"],
  ["same call three times", (l) => renum([l[0], l[1], l[1], l[1], ...l.slice(2)]), 4, "notes"],
];
