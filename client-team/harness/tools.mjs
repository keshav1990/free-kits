// Small helpers the rules of every department may use.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
export const DAY = 86400000;
export const hash = (v) =>
  createHash("sha256")
    .update(typeof v === "string" ? v : JSON.stringify(v))
    .digest("hex")
    .slice(0, 12);
export const readJson = (file, missing) =>
  existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : missing;
// For answers written by an agent: a file that is not JSON counts as no answer.
export const readAnswer = (file) => {
  try {
    return readJson(file, null);
  } catch {
    return null;
  }
};
export const isMain = (moduleUrl) =>
  !!process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(moduleUrl));
export const gap = (a, b) => Math.round((new Date(b) - new Date(a)) / DAY);
export const list = (v) => (Array.isArray(v) ? v : []);
export const texts = (v) =>
  typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(texts) : [];
const noLinks = (t) => t.replace(/https?:\/\/\S+/g, " ");
export const words = (t) =>
  String(t ?? "")
    .split(/\s+/)
    .filter(Boolean).length;
export const url = (u) => {
  try {
    const x = new URL(u);
    return x.protocol === "https:" && x.hostname.includes(".") ? x : null;
  } catch {
    return null;
  }
};
export const host = (u) => url(u)?.hostname.replace(/^www\./, "");
export const nums = (t) =>
  (noLinks(t).match(/\d[\d,]*(\.\d+)?/g) ?? []).map((n) => String(Number(n.replace(/,/g, ""))));
export const hit = (t, re) => {
  const m = String(t ?? "").match(re);
  return m ? [`"${m[0]}"`] : [];
};
export const when = (bad, msg) => (bad ? [msg] : []);
export const isDate = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") && !isNaN(new Date(d));
export const allText = (g) => texts(g).join("\n");
