// node harness/settings.mjs   Reads data/company.json and says what is missing. Changes nothing.
import { config } from "./company.mjs";
const { broken } = await import("./departments.mjs");
const stop = [],
  later = [],
  s = config.sending ?? {};
for (const [d, why] of Object.entries(broken)) stop.push(`the ${d} department does not load: ${why}`);
const need = (ok, why) => ok || stop.push(why),
  wait = (ok, why) => ok || later.push(why);
for (const k of ["company", "address", "contact", "sender", "approver", "service"])
  need(typeof config[k] === "string" && config[k].trim(), `"${k}" is empty`);
for (const k of ["facts", "tools", "signs", "neverSay", "privateFolders"])
  need(Array.isArray(config[k]), `"${k}" must be a list`);
need(
  config.buyers?.["small business"] && config.buyers?.big,
  `"buyers" needs at least "small business" and "big"`,
);
for (const [k, v] of Object.entries(config.buyers ?? {}))
  need(Array.isArray(v) && new Set(v).size === 4, `"buyers": ${k} needs four different buyers`);
for (const [k, p] of Object.entries(config.prices?.list ?? {}))
  need(
    p.setup > 0 && p.monthly >= 0 && p.includes && p.leavesOut,
    `"prices": ${k} needs setup, monthly, includes and leavesOut`,
  );
need(Object.keys(config.currency ?? {}).length, `"currency" needs one country at least, such as "US": "USD"`);
need(
  Number.isInteger(s.perDay) && s.perDay > 0 && s.perDay <= 50,
  `"sending.perDay" must be a whole number from 1 to 50`,
);
try {
  new Intl.DateTimeFormat("en", { timeZone: s.timezone });
} catch {
  stop.push(`"sending.timezone" is not a time zone: ${s.timezone}`);
}
wait(config.website, "There is no website, so the website check can't run");
wait(
  config.sample !== true,
  `This is still the sample company. Fill in your own, then set "sample" to false`,
);
wait(
  !/\.(example|test|invalid)\b/.test(JSON.stringify([config.contact, config.website, s.from])),
  "Your email or website is a placeholder (.example or .test)",
);
{
  const far = Object.keys(config.currency ?? {}).filter((c) => !["US", "CA"].includes(c));
  wait(
    !far.length,
    `The email rules follow US and Canadian practice. Check the law for ${far.join(", ")} first: some countries need consent before a cold email`,
  );
  need(
    Object.keys(config.currency ?? {}).every((c) => /^[A-Z]{2}$/.test(c) && c !== "UK"),
    `"currency" uses two-letter country codes, such as US, CA or GB (not UK)`,
  );
}
wait(config.prices?.approved, "The prices are not approved, so every offer waits");
wait(
  config.mailbox?.signed,
  "The mailbox signature (SPF, DKIM, DMARC) is not confirmed, so mail.mjs says HOLD",
);
wait(s.enabled === true, "Sending is off, so mail.mjs says HOLD");
console.log(
  [
    ...stop.map((x) => `FIX   ${x}`),
    ...later.map((x) => `LATER ${x}`),
    stop.length
      ? "Fix the lines above first."
      : `Settings can be read: ${config.company}. After a change: node harness/harness.mjs lock "what changed"`,
  ].join("\n"),
);
process.exitCode = stop.length ? 1 : 0;
