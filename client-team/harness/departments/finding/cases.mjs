import { mistake as e, task as base, source as src } from "../../samples.mjs";
export const good = {
  "market-researcher": [
    { ...base },
    {
      tools: ["web"],
      facts: ["a.example", "b.example", "c.example", "a.example", "b.example"].map((h, i) =>
        src(h, `Fact ${i}`),
      ),
      gives: {
        market: "plumbing",
        problems: ["missed calls"],
        words: ["dispatch"],
        prices: ["$29 to $495"],
        rivals: ["answering services"],
      },
    },
  ],
  "lead-finder": [
    { ...base },
    {
      tools: ["job-search"],
      facts: [],
      gives: {
        companies: [
          {
            name: "Test Plumbing",
            market: "plumbing",
            country: "US",
            staff: 30,
            sign: "dispatcher opening",
            signUrl: "https://jobs.example.com/1",
          },
        ],
      },
    },
  ],
  "contract-scout": [
    { ...base },
    {
      tools: ["job-board"],
      facts: [],
      gives: {
        jobs: [
          {
            title: "n8n fix",
            url: "https://jobs.example.com/2",
            verified: true,
            spent: 900,
            proposals: 6,
            fixed: 800,
          },
        ],
      },
    },
  ],
  "contact-checker": [
    { ...base },
    {
      tools: ["web"],
      facts: [],
      gives: {
        company: "Test Plumbing",
        website: "https://www.testplumbing.example",
        person: "Sam Test",
        role: "Owner",
        email: "sam@testplumbing.example",
        proofUrl: "https://testplumbing.example/contact",
        refusesOffers: false,
        checked: "2027-01-04",
      },
    },
  ],
};
export const bad = [
  e("A3", "market-researcher", (g, t, a) => {
    a.facts.push({ says: "Plumbers miss most calls", source: "" });
  }),
  e("A3", "lead-finder", (g, t, a) => {
    a.facts = [{ says: "x", source: "http://plain.example" }];
  }),
  e("R2", "market-researcher", (g, t) => {
    t.input = { ...t.input, pages: [{ url: "https://a.example/1", text: "x" }] };
  }),
  e("F1", "lead-finder", (g) => {
    g.companies[0].signUrl = null;
  }),
  e("F2", "lead-finder", (g) => {
    g.companies.push({ ...g.companies[0], name: "TEST PLUMBING" });
  }),
  e("F2", "lead-finder", (g) => {
    g.companies[0].country = "NG";
  }),
  e("F2", "lead-finder", (g) => {
    g.companies = [];
  }),
  e("F3", "lead-finder", (g, t) => {
    t.track = "big";
  }),
  e("J1", "contract-scout", (g) => {
    g.jobs[0].proposals = 123;
  }),
  e("J1", "contract-scout", (g) => {
    g.jobs[0].fixed = 150;
  }),
  e("J1", "contract-scout", (g) => {
    delete g.jobs[0].spent;
  }),
  e("J2", "contract-scout", (g) => {
    g.jobs[0].url = "";
  }),
  e("C1", "contact-checker", (g) => {
    g.proofUrl = "https://leaddatabase.example/testplumbing.example";
  }),
  e("C1", "contact-checker", (g) => {
    g.proofUrl = "https://nottestplumbing.example/contact";
  }),
  e("C2", "contact-checker", (g) => {
    g.refusesOffers = true;
  }),
  e("C2", "contact-checker", (g) => {
    g.refusesOffers = null;
  }),
  e("C3", "contact-checker", (g) => {
    g.checked = "2026-12-01";
  }),
  e("C3", "contact-checker", (g) => {
    g.person = "";
  }),
];
