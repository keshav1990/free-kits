// node harness/demo.mjs   Shows the checks on a made-up company in about a second. No AI, no account, no internet. Works in a throwaway copy, so your log stays empty.
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url)),
  dir = mkdtempSync(join(tmpdir(), "client-team-")),
  S = join(dir, "sample", "maple-air"),
  env = { ...process.env, TEAM_SAMPLE: "1", TEAM_DATA: join(dir, "data") };
delete env.HARNESS_DATA;
const run = (f, ...a) => {
  try {
    return execFileSync(process.execPath, [join(dir, f), ...a], {
      env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (e) {
    return (e.stdout || e.stderr || "").trim();
  }
};
const say = (title, text) => console.log(`\n== ${title}\n${text}`);
let ok = true;
const want = (yes) => {
  if (!yes) {
    ok = false;
    console.log("   ^ NOT what was expected");
  }
};
try {
  cpSync(here, dir, { recursive: true });
  mkdirSync(env.TEAM_DATA);
  cpSync(join(dir, "sample", "company.json"), join(env.TEAM_DATA, "company.json"));
  run("harness.mjs", "lock", "demo");
  const check = (t, a) =>
    run("harness.mjs", "check", join(S, `${t}.task.json`), join(S, `${a ?? t}.answer.json`));
  let r = check("email", "email-with-mistakes");
  say("An email with planted mistakes goes back", r);
  want(r.startsWith("BACK") && ["A4", "A5", "E4", "E6"].every((x) => r.includes(`STOP ${x} `)));
  for (const t of ["contact", "email", "panel", "critic"]) {
    r = check(t);
    say(`Good work: ${t}`, r);
    want(r.startsWith("PRACTICE ONLY"));
  }
  r = run("mail.mjs", "ready", S, "1");
  say("May the good email leave? Not yet, and here is why", r);
  want(r.startsWith("HOLD") && /switched off/.test(r));
  r = run("harness.mjs", "story", "maple-air");
  say("What happened, from the log", r);
  want(/1\. /.test(r));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
console.log(ok ? "\nDEMO OK. Nothing was sent." : "\nDEMO FAILED.");
process.exitCode = ok ? 0 : 1;
