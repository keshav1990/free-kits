// node harness/linkedin/check.mjs <list.json> <send date>   Checks a list and its notes. Sends nothing.
import { existsSync, readFileSync } from "node:fs";
import { config } from "../company.mjs";
import { run } from "./rules.mjs";
const [, , file, sendDate] = process.argv;
if (!existsSync(file ?? "") || !/^\d{4}-\d{2}-\d{2}$/.test(sendDate ?? "")) {
  console.log("node harness/linkedin/check.mjs <list.json> <send date, like 2027-02-02>");
  process.exit(2);
}
const res = run(JSON.parse(readFileSync(file, "utf8")), {
    sendDate,
    settings: { ...config.linkedin, minStaff: config.bigStaff },
  }),
  bad = (lv) => res.filter((r) => r.level === lv && r.problems.length);
for (const r of [...bad("stop"), ...bad("wait")])
  console.log(`${r.level.toUpperCase()} ${r.id} ${r.text}\n  - ${r.problems.join("\n  - ")}`);
console.log(
  `${res.length - bad("stop").length - bad("wait").length} of ${res.length} rules pass. ${bad("stop").length ? "Fix every STOP." : bad("wait").length ? "Look up every WAIT." : "Clean. A person still approves each invitation by name."}`,
);
process.exitCode = bad("stop").length ? 1 : 0;
