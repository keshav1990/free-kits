// Rules of this department only. The common rules (A1 to A9) are in ../../rules.mjs.
import { list, words, when, isDate } from "../../tools.mjs";
import { config, prices } from "../../company.mjs";
export const rules = [
  {
    id: "Z1",
    for: "zoom-preparer",
    form: true,
    level: "stop",
    text: "One page: 300 words at most, 20 minutes, on Zoom, with a demo we have",
    check: (g, t) => [
      ...when(!g.brief || words(g.brief) > 300, `${words(g.brief)} words`),
      ...when(g.minutes !== 20, `${g.minutes} minutes`),
      ...when(g.place !== "Zoom", `place: ${g.place}`),
      ...when(!list(t.input?.demos).includes(g.demo), `demo "${g.demo}" is not on the list`),
    ],
  },
  {
    id: "O1",
    for: "proposal-writer",
    level: "severe",
    text: "The price is on the price list, in the client's currency",
    check: (g, t) => {
      const p = prices.list[t.input?.package];
      if (t.input?.contractPrice) return when(g.setup !== t.input.contractPrice, `setup ${g.setup}`);
      return !p
        ? [`no package "${t.input?.package}"`]
        : [
            ...when(p.from ? !(g.setup >= p.setup) : g.setup !== p.setup, `setup ${g.setup}`),
            ...when(g.monthly !== p.monthly, `monthly ${g.monthly}`),
            ...when(g.currency !== config.currency[t.country], `currency ${g.currency}`),
          ];
    },
  },
  {
    id: "O2",
    for: "proposal-writer",
    level: "stop",
    text: "Half the setup fee first, and a pass test both sides can check",
    check: (g) => [
      ...when(g.firstPayment !== g.setup / 2, `first payment ${g.firstPayment}`),
      ...when(!list(g.passTest).length, '"passTest" must be a list with at least one test'),
      ...when(!isDate(g.startDate), "no start date"),
    ],
  },
  {
    id: "O3",
    for: "proposal-writer",
    level: "wait",
    text: "The approver has approved the price list",
    check: (g, t) => when(!prices.approved && !t.input?.contractPrice, "the prices are still a proposal"),
  },
];
