import { answer as a, exampleTask as t } from "../../samples.mjs";
export const examples = {
  "zoom-preparer": [
    [
      "No demo fits well",
      t(
        {
          company: "Maple Air",
          person: "Sam Reed",
          callNotes: "Wants quotes written faster.",
          demos: ["test phone line", "inbox demo"],
        },
        { market: "hvac", country: "CA" },
      ),
      a(
        {
          brief:
            'Sam Reed runs Maple Air and wants quotes written faster. Plan: 5 minutes on how a quote is made today, 10 on the demo, 5 on the next step. Hardest question: "Can it write my quotes?" True answer: it can draft them, and you approve each one.',
          demo: "inbox demo",
          minutes: 20,
          place: "Zoom",
        },
        { unsure: ["The inbox demo shows drafts waiting for approval, but not a real quote"] },
      ),
    ],
  ],
  "proposal-writer": [
    [
      "They want a discount and a promise of more jobs",
      t(
        {
          company: "Maple Air",
          package: "Front desk",
          priceList: {
            setup: 2400,
            monthly: 550,
            includes: "all of Call cover, plus booking, reminders, and follow-up on forms and missed calls",
            leavesOut: "quotes, invoices, CRM updates",
            currency: "CAD",
            approved: true,
          },
          startDate: "2027-02-22",
          callNotes: "Asked for 20% off and a promise of more jobs.",
        },
        { market: "hvac", country: "CA" },
      ),
      a(
        {
          scope:
            "You told us calls and forms wait too long. When this is done, calls are answered, visits are booked in your calendar, and missed calls and forms get a follow-up. Not included: quotes and invoices.",
          setup: 2400,
          monthly: 550,
          currency: "CAD",
          firstPayment: 1200,
          passTest: ["Every agreed test call ends in the right booking or reaches a person"],
          startDate: "2027-02-22",
        },
        {
          unsure: [
            "They asked for a discount. The price stays. The approver could offer less scope instead",
            "They want a promise of more jobs. We promise only the pass test",
          ],
        },
      ),
    ],
  ],
};
