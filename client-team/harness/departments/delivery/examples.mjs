import { answer as a, exampleTask as t } from "../../samples.mjs";
export const examples = {
  builder: [
    [
      "The scope is unclear",
      t(
        { company: "Maple Air", scope: "Answer calls and handle bookings" },
        { market: "hvac", country: "CA" },
      ),
      a(
        {
          built: "Phone agent that answers and offers open times. The owner confirms each booking",
          data: "made-up",
          handoffToPerson: true,
          aiMakesCalls: false,
          privacyContract: "not needed",
          tests: [
            "Normal booking: passed",
            "Time already taken: passed",
            "Wrong number: passed",
            "Silence: passed",
            "Calendar down: failed at first, fixed, passed",
          ],
        },
        {
          tools: ["voice-agent"],
          unsure: ['"Handle bookings" could mean changing and cancelling too. Built the smaller reading'],
        },
      ),
    ],
  ],
  "client-keeper": [
    [
      "A bad month",
      t(
        { company: "Maple Air", month: "April", records: { answered: 30, booked: 3 } },
        { market: "hvac", country: "CA" },
      ),
      a(
        {
          month:
            "April was weak: 30 calls answered and only 3 visits booked. We will listen to the calls that did not book and fix the questions.",
          numbers: { answered: 30, booked: 3 },
          nextOffer: "None this month. Fix the booking questions first",
        },
        { tools: ["client-results"], unsure: ["The records don't say why callers did not book"] },
      ),
    ],
  ],
};
