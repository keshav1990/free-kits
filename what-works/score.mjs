import fs from "node:fs";
import { pathToFileURL } from "node:url";

const SIDE = 10;
const NEWEST = 3;
const FEWEST = 12;
export const WINNER = 3;

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

export function views(text) {
  const [, number, unit] = text.replace(/,/g, "").match(/^\s*([\d.]+)\s*([KMB]?)/i) || [];
  if (!number) throw new Error(`"${text}" is not a number of views`);
  return Math.round(number * { "": 1, K: 1e3, M: 1e6, B: 1e9 }[unit.toUpperCase()]);
}

export function readCsv(text) {
  const rows = text
    .trim()
    .split(/\r?\n/)
    .map((line) =>
      [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) =>
        m[1].replace(/^"|"$/g, "").replace(/""/g, '"'),
      ),
    );
  const names = rows[0].map((n) => n.trim().toLowerCase()).filter(Boolean);
  return rows.slice(1).map((row) => Object.fromEntries(names.map((n, i) => [n, row[i]])));
}

// Each post against its own neighbours: the 10 before and 10 after, same account, same kind.
// The newest posts are still collecting views, so they are left out.
export function score(posts) {
  const groups = {};
  for (const p of posts) (groups[`${p.account} ${p.kind}`] ??= []).push(p);
  const scored = [];
  const tooFew = [];
  for (const [name, list] of Object.entries(groups)) {
    const old = list
      .map((p) => ({ ...p, views: views(p.views) }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(NEWEST);
    if (old.length < FEWEST) {
      tooFew.push(name);
      continue;
    }
    old.forEach((post, i) => {
      const near = old.slice(Math.max(0, i - SIDE), i + SIDE + 1).filter((p) => p !== post);
      const usual = median(near.map((p) => p.views));
      scored.push({ ...post, usual, times: Math.round((post.views / usual) * 10) / 10 });
    });
  }
  return { scored: scored.sort((a, b) => b.times - a.times), tooFew };
}

if (import.meta.url == pathToFileURL(process.argv[1]).href) {
  const { scored, tooFew } = score(readCsv(fs.readFileSync(process.argv[2] || "posts.csv", "utf8")));
  const show = (p) =>
    console.log(`${p.times}x  ${p.views} views, usual ${p.usual}  ${p.account}: ${p.title}  ${p.link}`);
  const winners = scored.filter((p) => p.times >= WINNER);
  console.log(`${scored.length} posts judged, ${winners.length} won (${WINNER}x or more)\n\nWon`);
  winners.forEach(show);
  console.log("\nDid worst");
  scored.slice(-5).reverse().forEach(show);
  for (const name of tooFew) console.log(`\nNot judged: ${name} needs at least ${FEWEST + NEWEST} posts`);
}
