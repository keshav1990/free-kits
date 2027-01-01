// Loads every folder in departments/ and joins them. A department that is broken is left out and named. The others keep working.
import { readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, dirname } from "node:path";
const DIR = join(dirname(fileURLToPath(import.meta.url)), "departments"),
  ORDER = ["finding", "outreach", "closing", "delivery", "checking"];
const COMMON = /^A\d+$/; // rule names kept for the shared rules
export const departments = {},
  broken = {},
  team = {},
  deptRules = [],
  examples = {};
const names = readdirSync(DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99) || a.localeCompare(b));
for (const name of names) {
  try {
    const [t, r, e] = await Promise.all(
      ["team", "rules", "examples"].map((f) => import(`./departments/${name}/${f}.mjs`)),
    );
    if (!t.department?.goal || !Array.isArray(t.department.use))
      throw new Error("team.mjs needs a department with a goal and a use list");
    if (!existsSync(join(DIR, name, "GUIDE.md"))) throw new Error("GUIDE.md is missing");
    const mine = Object.keys(t.team),
      taken = mine.filter((a) => team[a]);
    if (taken.length) throw new Error(`another department already has: ${taken.join(", ")}`);
    r.rules.forEach((x, i) => {
      if (
        COMMON.test(x.id) ||
        deptRules.some((y) => y.id === x.id) ||
        r.rules.findIndex((y) => y.id === x.id) !== i
      )
        throw new Error(`the rule name ${x.id} is already used`);
      const far = [].concat(x.for).filter((a) => !mine.includes(a));
      if (far.length)
        throw new Error(`rule ${x.id} is for ${far.join(", ")}, which is not in this department`);
    });
    const lost = mine.filter((a) => !e.examples[a]);
    if (lost.length) throw new Error(`no example for: ${lost.join(", ")}`);
    mine.forEach((a) => {
      team[a] = { ...t.team[a], dept: name };
      examples[a] = e.examples[a];
    });
    deptRules.push(...r.rules.map((x) => ({ ...x, dept: name })));
    departments[name] = { ...t.department, agents: mine };
  } catch (err) {
    broken[name] = err.message.split("\n")[0];
  }
}
