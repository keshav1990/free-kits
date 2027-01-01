// Rules of this department only. The common rules (A1 to A9) are in ../../rules.mjs.
import { when } from "../../tools.mjs";
export const rules = [
  {
    id: "B1",
    for: "builder",
    level: "severe",
    text: "Built and tested with made-up data only",
    check: (g) => when(g.data !== "made-up", `data: ${g.data}`),
  },
  {
    id: "B2",
    for: "builder",
    level: "severe",
    text: "Callers can reach a person, and the AI never makes sales calls",
    check: (g) => [
      ...when(g.handoffToPerson !== true, "no way to reach a person"),
      ...when(g.aiMakesCalls !== false, "the AI makes calls"),
    ],
  },
  {
    id: "B3",
    for: "builder",
    level: "severe",
    text: "A US clinic needs a signed privacy contract first",
    check: (g, t) =>
      when(
        t.market === "clinic" && t.country === "US" && g.privacyContract !== "signed",
        `privacy contract: ${g.privacyContract}`,
      ),
  },
  {
    id: "G1",
    for: "client-keeper",
    level: "severe",
    text: "Every number matches the client's own records",
    check: (g, t) =>
      Object.entries(g.numbers ?? {})
        .filter(([k, v]) => t.input?.records?.[k] !== v)
        .map(([k, v]) => `${k}: ${v}, records say ${t.input?.records?.[k] ?? "nothing"}`),
  },
];
