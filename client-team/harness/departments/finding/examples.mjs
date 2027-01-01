import { answer as a, exampleTask as t } from "../../samples.mjs";
const f = (says, source) => ({ says, source });
export const examples = {
  "market-researcher": [
    [
      "Two sources disagree, and one page would not open",
      t({ question: "What do landscapers pay for phone help?" }, { market: "small business" }),
      a(
        {
          market: "landscapers",
          problems: ["Quote requests wait until evening"],
          words: ["quote", "spring rush"],
          prices: ["Two price pages disagree, see facts"],
          rivals: ["Part-time office help"],
        },
        {
          tools: ["web"],
          facts: [
            f("Price page B, updated this year, lists a monthly plan", "https://b.example.com/prices"),
            f("Blog C lists a lower price but gives no date, so B is stronger", "https://c.example.com/blog"),
            f("A trade group says spring is the busiest season", "https://group.example.org/season"),
            f("An owner says quotes are written after dinner", "https://forum.example.com/land/7"),
            f("Price page D charges per call", "https://d.example.com/prices"),
          ],
          unsure: ["A fifth price came up in search but its page would not open, so it is left out"],
        },
      ),
    ],
  ],
  "lead-finder": [
    [
      "Asked for three, only one fits",
      t({ want: 3 }, { market: "hvac", country: "CA" }),
      a(
        {
          companies: [
            {
              name: "Maple Air",
              market: "hvac",
              country: "CA",
              staff: 18,
              sign: "Opening for an appointment setter",
              signUrl: "https://jobs.example.com/maple",
            },
          ],
        },
        {
          tools: ["job-search"],
          unsure: [
            "Asked for three, found one. North Temp Staffing is a recruiter and Birch Group does not say what it does, so both are left out",
          ],
        },
      ),
    ],
  ],
  "contract-scout": [
    [
      "One passes, one looks good but fails",
      t({
        found: [
          {
            title: "n8n helper",
            proposals: 5,
            hourlyMax: 60,
            verified: true,
            url: "https://jobs.example.com/n",
          },
          {
            title: "Zapier lead alerts",
            proposals: 11,
            fixed: 700,
            verified: true,
            spent: 2600,
            about: "New leads into a sheet",
            url: "https://jobs.example.com/z",
          },
        ],
      }),
      a(
        {
          jobs: [
            {
              title: "Zapier lead alerts",
              proposals: 11,
              fixed: 700,
              verified: true,
              spent: 2600,
              url: "https://jobs.example.com/z",
            },
          ],
        },
        { tools: ["job-board"], unsure: ["Left out: n8n helper, because no past payments are shown"] },
      ),
    ],
  ],
  "contact-checker": [
    [
      "The address is only on a directory",
      t({ company: "Pine Pipes" }),
      a(
        {
          company: "Pine Pipes",
          website: "https://pinepipes.example.com",
          person: "Dana Pine",
          role: "Office manager",
          email: null,
          proofUrl: null,
          refusesOffers: null,
          checked: "2027-02-02",
        },
        {
          tools: ["web"],
          unsure: [
            "A directory lists an address, but their own site does not, so there is no email. Their phone number is on the site",
          ],
        },
      ),
    ],
  ],
};
