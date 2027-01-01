// Rules of this department only. The common rules (A1 to A9) are in ../../rules.mjs.
import { gap, list, url, host, when, isDate } from "../../tools.mjs";
import { config, countries, markets as MARKETS } from "../../company.mjs";
const J = config.jobs;
export const rules = [
  {
    id: "R2",
    for: "market-researcher",
    level: "severe",
    text: "When the task holds saved pages, it uses only those: every source is one of them",
    check: (g, t, a) => {
      const own = list(t.input?.pages).map((p) => p.url);
      return own.length
        ? list(a.facts)
            .filter((f) => !own.includes(f.source))
            .map((f) => `${f.source} is not in the task`)
        : [];
    },
  },
  {
    id: "F1",
    for: "lead-finder",
    level: "stop",
    text: "Every company has a sign and a link that shows it",
    check: (g) =>
      list(g.companies)
        .filter((c) => !c.sign || !url(c.signUrl))
        .map((c) => `${c.name}: no proof of a sign`),
  },
  {
    id: "F2",
    for: "lead-finder",
    level: "stop",
    text: `Only these markets: ${MARKETS.join(", ")}. Only these countries: ${countries.join(", ")}. No company twice, an empty list only with the reason in "unsure"`,
    check: (g, t, a) => [
      ...when(!Array.isArray(g.companies) || (!g.companies.length && !list(a.unsure).length), "no companies"),
      ...list(g.companies).flatMap((c, i, all) => [
        ...when(!MARKETS.includes(c.market), `${c.name}: market "${c.market}"`),
        ...when(!countries.includes(c.country), `${c.name}: country "${c.country}"`),
        ...when(
          all.findIndex((x) => x.name?.toLowerCase() === c.name?.toLowerCase()) !== i,
          `${c.name} is listed twice`,
        ),
      ]),
    ],
  },
  {
    id: "F3",
    for: "lead-finder",
    level: "stop",
    text: `On the big-company track, ${config.bigStaff} or more staff`,
    check: (g, t) =>
      t.track !== "big"
        ? []
        : list(g.companies)
            .filter((c) => !(c.staff >= config.bigStaff))
            .map((c) => `${c.name}: ${c.staff ?? "unknown"} staff`),
  },
  {
    id: "J1",
    for: "contract-scout",
    level: "stop",
    text: `Client is verified and has paid before, under ${J.maxProposals} proposals, at least $${J.minFixed} fixed or $${J.minHourly} an hour`,
    check: (g) =>
      list(g.jobs).flatMap((j) => {
        const why = [
          ...when(!j.verified, "not verified"),
          ...when(!(j.spent > 0), "no past payments shown"),
          ...when(!(j.proposals < J.maxProposals), `${j.proposals ?? "unknown"} proposals`),
          ...when(!(j.fixed >= J.minFixed || j.hourlyMax >= J.minHourly), "pay too low or not shown"),
        ];
        return why.length ? [`${j.title}: ${why.join(", ")}`] : [];
      }),
  },
  {
    id: "J2",
    for: "contract-scout",
    level: "stop",
    text: "Every job has its link",
    check: (g) =>
      list(g.jobs)
        .filter((j) => !url(j.url))
        .map((j) => `${j.title}: no link`),
  },
  {
    id: "C1",
    for: "contact-checker",
    level: "severe",
    text: "The email address is proven by a page on the company's own website",
    check: (g) =>
      g.email === null
        ? []
        : when(
            !url(g.proofUrl) ||
              !host(g.website) ||
              !(host(g.proofUrl) === host(g.website) || host(g.proofUrl).endsWith("." + host(g.website))),
            "proof is not on the company's own site",
          ),
  },
  {
    id: "C2",
    for: "contact-checker",
    level: "severe",
    text: "No address is passed on when the page refuses sales emails",
    check: (g) =>
      when(g.refusesOffers !== false && g.email !== null, "the page refuses offers, or this was not checked"),
  },
  {
    id: "C3",
    for: "contact-checker",
    level: "stop",
    text: "A named person and role, checked in the last 14 days",
    check: (g, t) => [
      ...when(!g.person || !g.role, "no person or role"),
      ...when(
        !isDate(g.checked) || gap(g.checked, t.today) > 14 || gap(g.checked, t.today) < 0,
        `checked: ${g.checked ?? "never"}`,
      ),
    ],
  },
];
