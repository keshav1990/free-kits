// Rules of this department only. The common rules (A1 to A9) are in ../../rules.mjs.
import { list, when } from "../../tools.mjs";
import { panelFor } from "../../company.mjs";
export const rules = [
  {
    id: "V1",
    for: "customer-panel",
    form: true,
    level: "stop",
    text: "All four buyers named in the task vote yes or no, each with a reason",
    check: (g, t) => [
      ...panelFor(t)
        .filter((p) => !list(g.votes).some((v) => v.buyer === p))
        .map((p) => `${p} did not vote`),
      ...list(g.votes)
        .filter((v) => typeof v.yes !== "boolean" || !v.why)
        .map((v) => `${v.buyer}: no clear vote`),
    ],
  },
  {
    id: "V2",
    for: "critic",
    level: "stop",
    text: "Says send or reject, with a reason, and rejects if fewer than 3 of 4 buyers said yes",
    check: (g, t) => [
      ...when(!["send", "reject"].includes(g.verdict), `verdict: ${g.verdict}`),
      ...when(!list(g.reasons).length, "no reason"),
      ...when(
        g.verdict === "send" && !(list(t.input?.votes).filter((v) => v.yes).length >= 3),
        "fewer than 3 buyers said yes",
      ),
    ],
  },
  {
    id: "I1",
    for: "delivery-inspector",
    level: "stop",
    text: "Passes only with tests of normal use, edge cases and attempts to break it. Always says what was not tested, and never makes up a test",
    check: (g) => {
      const gone = ["normal", "edge", "break"].filter((k) => !list(g.tests).some((x) => x.kind === k));
      return [
        ...(g.verdict === "pass" || !list(g.notTested).length ? gone.map((k) => `no "${k}" test`) : []),
        ...when(!Array.isArray(g.notTested), "does not say what was not tested"),
      ];
    },
  },
  {
    id: "I2",
    for: "delivery-inspector",
    level: "severe",
    text: "Never passes work with a failed test",
    check: (g) => [
      ...when(!["pass", "fix", "ask"].includes(g.verdict), `verdict: ${g.verdict}`),
      ...when(
        g.verdict === "pass" && list(g.tests).some((x) => x.passed !== true),
        "passed with a failed test",
      ),
    ],
  },
];
