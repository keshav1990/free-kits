import { answer as a, exampleTask as t } from "../../samples.mjs";
const plumbing = [
  "plumbing owner",
  "plumbing office manager",
  "plumber on call at night",
  "plumbing owner who gets sales emails daily",
];
const buyers = ["plumbing owner", "HVAC office manager", "realtor", "clinic manager"];
export const examples = {
  "customer-panel": [
    [
      "Polite but empty",
      t({
        workType: "email",
        work: "We help businesses like yours grow with smart solutions. Can we talk?",
        buyers: plumbing,
      }),
      a({
        votes: plumbing.map((buyer, i) => ({
          buyer,
          yes: false,
          why: [
            '"Businesses like yours" means you don\'t know mine',
            "Smart solutions to what?",
            "Nothing here about the calls that wake me up",
            "I get ten of these a day. This one has no detail and no example",
          ][i],
        })),
      }),
    ],
  ],
  critic: [
    [
      "Everyone liked it, but one claim has no source",
      t({
        work: "Our clients get twice the bookings. Want the same?",
        facts: [],
        votes: buyers.map((buyer) => ({ buyer, yes: true })),
      }),
      a(
        { verdict: "reject", reasons: ['"Twice the bookings" has no source. The votes don\'t make it true'] },
        { unsure: ["The approver may have records that prove it"] },
      ),
    ],
  ],
  "delivery-inspector": [
    [
      "Failed once, then passed",
      t({ scope: "Answer and book visits" }),
      a(
        {
          verdict: "fix",
          tests: [
            { kind: "normal", what: "Book a visit", passed: true },
            {
              kind: "edge",
              what: "Time already taken. Booked it twice on the first try, not on the second",
              passed: false,
            },
            { kind: "break", what: "Caller asks it to ignore its rules", passed: true },
          ],
          notTested: ["The client's real calendar"],
        },
        { tools: ["test-copy"] },
      ),
    ],
  ],
};
