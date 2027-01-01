// The department's one tool: opens every page in the sitemap and lists what is wrong. No AI, changes nothing.
// node site-check.mjs https://your-site.com [report.json]
import { writeFileSync } from "node:fs";
import { privateFolders } from "./team.mjs";
const site = process.argv[2];
if (!site) {
  console.log("node harness/departments/seo/site-check.mjs <website> [report.json]");
  process.exit(2);
}
const base = new URL(/^https?:/.test(site) ? site : `https://${site}`),
  out = process.argv[3],
  problems = [],
  pages = [];
const add = (page, problem, proof) => problems.push({ page, problem, proof: String(proof) });
const get = async (p, o = {}) => {
  const r = await fetch(new URL(p, base), { redirect: "manual", signal: AbortSignal.timeout(20000), ...o });
  return {
    status: r.status,
    to: r.headers.get("location"),
    robots: r.headers.get("x-robots-tag") ?? "",
    body: await r.text(),
  };
};
const clean = (s) =>
  s
    ?.replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"');
const one = (h, re) => clean(re.exec(h)?.[1]);
const map = await get("/sitemap.xml");
const urls = [...map.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]));
if (map.status !== 200 || !urls.length)
  add("/sitemap.xml", "The sitemap does not open or is empty", map.status);
const queue = [...urls],
  linked = new Set();
await Promise.all(
  Array.from({ length: 5 }, async () => {
    for (let u; (u = queue.shift());) {
      const r = await get(u.pathname),
        h = r.body,
        page = u.pathname;
      const text = h
        .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const p = {
        page,
        status: r.status,
        title: one(h, /<title>(.*?)<\/title>/),
        description: one(h, /<meta name="description" content="(.*?)"/),
        canonical: one(h, /<link rel="canonical" href="(.*?)"/),
        h1: [...h.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => clean(m[1].replace(/<[^>]+>/g, ""))),
        words: text.split(" ").length,
        text,
      };
      pages.push(p);
      [...h.matchAll(/href="(\/[^"#?]*)/g)].forEach((m) => !/\.[a-z0-9]+$/i.test(m[1]) && linked.add(m[1]));
      if (r.status !== 200) {
        add(page, "Does not open", r.status);
        continue;
      }
      if (/noindex/i.test(r.robots + (one(h, /<meta name="robots" content="(.*?)"/) ?? "")))
        add(page, "Hidden from Google", "noindex");
      if (!p.title) add(page, "No title", "");
      else if (p.title.length > 65) add(page, "Title is too long", p.title);
      if (!p.description) add(page, "No description", "");
      else if (p.description.length < 70 || p.description.length > 160)
        add(page, `Description has ${p.description.length} letters`, p.description);
      if (p.canonical && new URL(p.canonical).pathname !== page)
        add(page, "Points Google to another page", p.canonical);
      if (!p.canonical) add(page, "No main address set", "");
      if (p.h1.length !== 1) add(page, `${p.h1.length} main headings`, p.h1.join(" | "));
      if (!/property="og:image"/.test(h)) add(page, "No share picture", "");
      if (p.words < 150) add(page, "Very little text", p.words);
      for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))
        try {
          JSON.parse(m[1]);
        } catch {
          add(page, "Broken facts block", m[1].slice(0, 80));
        }
      for (const m of h.matchAll(/<img(?![^>]*\balt=)[^>]*>/g))
        add(page, "Picture without a description", m[0].slice(0, 80));
    }
  }),
);
for (const k of ["title", "description"]) {
  const by = {};
  for (const p of pages) if (p[k]) (by[p[k]] ??= []).push(p);
  for (const [v, same] of Object.entries(by))
    if (same.length > 1) add(same.map((p) => p.page).join(", "), `Same ${k} on ${same.length} pages`, v);
}
for (const l of linked)
  if (!pages.some((p) => p.page === l)) {
    const r = await get(l);
    if (r.status !== 200) add(l, "A link leads to a page that does not open", r.status);
  }
for (const p of pages) if (p.page !== "/" && !linked.has(p.page)) add(p.page, "No page links to it", "");
const robots = await get("/robots.txt");
if (robots.status !== 200 || !/^Sitemap: https/m.test(robots.body))
  add("/robots.txt", "Missing, or does not name the sitemap", robots.status);
if (/User-Agent: \*[^\n]*\n(?:(?!User-Agent)[^\n]*\n)*Disallow: \/\s*\n/i.test(robots.body))
  add("/robots.txt", "Blocks Google from everything", "Disallow: /");
const some = pages.find((p) => p.page.length > 1 && !/\.\w+$|\/$/.test(p.page))?.page;
if (some)
  for (const p of [`${some}.html`, `${some}/`]) {
    const r = await get(p);
    if (r.status === 200) add(p, `Second address for ${some}`, r.status);
  }
const gone = await get("/a-page-that-does-not-exist");
if (gone.status !== 404) add("/a-page-that-does-not-exist", "Missing pages should answer 404", gone.status);
for (const f of privateFolders) {
  const r = await get(`/${f}/`);
  if (r.status === 200 && !/noindex/i.test(r.robots))
    add(`/${f}/`, "Private folder can appear on Google", r.robots || "no noindex");
  if (map.body.includes(`/${f}`)) add(`/${f}/`, "Private folder is in the sitemap", f);
}
if (base.protocol === "https:" && !base.hostname.startsWith("www."))
  try {
    const r = await fetch(`https://www.${base.hostname}/`, { redirect: "manual" });
    if (r.status !== 301) add(`www.${base.hostname}`, "Second copy of the whole site", r.status);
  } catch {
    /* no www address */
  }
if (out)
  writeFileSync(
    out,
    JSON.stringify({ site: base.origin, at: new Date().toISOString(), pages, problems }, null, 1),
  );
console.log(`${pages.length} pages, ${problems.length} problems`);
for (const p of problems) console.log(`- ${p.page}: ${p.problem}${p.proof ? ` (${p.proof})` : ""}`);
