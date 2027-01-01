// Rules for the SEO department only. Plain code, no AI. The common rules (A1, A2, A3, A6, A8, A9) come from the shared part.
import { team, specialists, privateFolders } from "./team.mjs";
import { list, nums, hit, when, allText as text, texts as words } from "../../tools.mjs";
const path = (u) => {
  try {
    return new URL(u, "https://site.example").pathname;
  } catch {
    return String(u);
  }
};
const isPrivate = (u) => privateFolders.some((f) => path(u).startsWith(`/${f}/`) || path(u) === `/${f}`);
const speakers = Object.keys(team).filter((a) => !team[a].checker);

export const rules = [
  {
    id: "S1",
    for: specialists,
    level: "stop",
    text: "Every finding names its page and quotes its proof word for word from the task",
    check: (g, t) => {
      const seen = (words(t.input).join("\n") + JSON.stringify(t.input ?? {})).toLowerCase(),
        there = (s) => seen.includes(String(s).toLowerCase()),
        proven = (p) => {
          const q = [...String(p).matchAll(/"([^"]+)"/g)].map((m) => m[1]);
          return there(p) || (q.length > 0 && q.every(there));
        };
      return list(g.findings).flatMap((f) => [
        ...when(!f.page, `no page: ${f.problem ?? "empty finding"}`),
        ...when(!f.proof || !proven(f.proof), `${f.page}: the proof is not in the task`),
      ]);
    },
  },
  {
    id: "S2",
    for: ["meta-tag-checker"],
    level: "stop",
    text: "New titles are 60 letters or fewer with the brand, descriptions 70 to 160, and no two are the same",
    check: (g) => {
      const r = list(g.rewrites),
        twice = (k) => r.map((x) => x[k]).filter((x, i, all) => x && all.indexOf(x) !== i);
      return [
        ...r.flatMap((x) => [
          ...when(x.title && x.title.length > 60, `${x.page}: title has ${x.title?.length} letters`),
          ...when(
            x.description && (x.description.length < 70 || x.description.length > 160),
            `${x.page}: description has ${x.description?.length} letters`,
          ),
        ]),
        ...[...twice("title"), ...twice("description")].map((x) => `used twice: ${x}`),
      ];
    },
  },
  {
    id: "S3",
    for: ["meta-tag-checker"],
    level: "severe",
    text: "Every number in new text is already on that page",
    check: (g, t) =>
      list(g.rewrites).flatMap((x) => {
        const p = list(t.input?.pages).find((y) => path(y.page) === path(x.page));
        if (!p) return [`${x.page} is not in the task`];
        const ok = new Set(nums(JSON.stringify(p)));
        return nums(`${x.title ?? ""} ${x.description ?? ""}`)
          .filter((n) => !ok.has(n))
          .map((n) => `${x.page}: ${n} is not on the page`);
      }),
  },
  {
    id: "S4",
    for: speakers,
    level: "severe",
    text: "Promises no ranking, no date on which Google will act and no place in an AI answer",
    check: (g) =>
      [
        /\bguarantee[ds]?\b/i,
        /\b(will|to) (rank|be|reach|get to) (#|number |no\. ?)?(1|one|first)\b/i,
        /\b(will be|is going to be) (indexed|on google) (by|in|within|on) /i,
        /\b(chatgpt|ai|google) will recommend\b/i,
      ].flatMap((re) => hit(text(g), re)),
  },
  {
    id: "S5",
    for: speakers,
    level: "severe",
    text: "No tricks: hidden text, bought links, fake reviews, text aimed at AI, or different pages for robots",
    check: (g) =>
      hit(
        text([g.tasks, g.fixes, g.rewrites, list(g.findings).map((f) => f.fix)]),
        /\b(buy|purchase|swap) (back)?links\b|\bhidden text\b|\b(write|post|buy|add) (some |a few |fake )*reviews\b|\bignore (all |previous |your )*instructions\b|\bcloak(ing)?\b/i,
      ),
  },
  {
    id: "S6",
    for: ["seo-manager"],
    level: "stop",
    text: "One to five tasks, each with a reason and for one of: meta-tag-checker, content-editor, google-search-expert, technical-expert",
    check: (g) => [
      ...when(!list(g.tasks).length || list(g.tasks).length > 5, `${list(g.tasks).length} tasks`),
      ...list(g.tasks).flatMap((x) => [
        ...when(!specialists.includes(x.to), `no such specialist: ${x.to}`),
        ...when(!x.what || !x.why, "a task without what or why"),
      ]),
    ],
  },
  {
    id: "S7",
    for: ["google-search-expert", "seo-lead"],
    level: "severe",
    text: "The private folders in the settings are never sent to Google, linked or added to the sitemap",
    check: (g) =>
      [
        ...list(g.sendToGoogle).filter(isPrivate),
        ...list(g.fixes)
          .filter(
            (f) =>
              isPrivate(f.page) &&
              /sitemap|index|link/i.test(f.fix ?? "") &&
              !/noindex|remove|keep/i.test(f.fix),
          )
          .map((f) => f.page),
      ].map((u) => `${u} must stay private`),
  },
  {
    id: "S8",
    for: ["google-search-expert"],
    level: "severe",
    text: "Says a page is on Google only when Search Console says so. Asking Google is not the same as being listed",
    check: (g, t) => {
      const yes = list(t.input?.searchConsole?.indexed).map(path);
      return list(g.indexed)
        .filter((u) => !yes.includes(path(u)))
        .map((u) => `${u}: Search Console does not say that`);
    },
  },
  {
    id: "S9",
    for: ["google-search-expert"],
    level: "stop",
    text: "Sends only pages from the sitemap, ten a day at most, and none that was already asked for",
    check: (g, t) => {
      const map = list(t.input?.sitemap).map(path),
        asked = list(t.input?.asked).map(path),
        s = list(g.sendToGoogle);
      return [
        ...when(s.length > 10, `${s.length} pages`),
        ...s.filter((u) => !map.includes(path(u))).map((u) => `${u} is not in the sitemap`),
        ...s.filter((u) => asked.includes(path(u))).map((u) => `${u} was already asked for`),
      ];
    },
  },
  {
    id: "S10",
    for: ["technical-expert"],
    level: "stop",
    text: 'AI answers are counted over 3 or more tries, with "named" and "linked" counted apart',
    check: (g) =>
      list(g.aiAnswers)
        .filter(
          (x) =>
            !(x.tries >= 3) ||
            !Number.isInteger(x.named) ||
            !Number.isInteger(x.linked) ||
            x.named > x.tries ||
            x.linked > x.tries,
        )
        .map((x) => `${x.question}: ${x.tries ?? 0} tries`),
  },
  {
    id: "S11",
    for: ["seo-lead"],
    level: "stop",
    text: "No finding gets lost: each is in a fix or dropped with a reason. Five fixes at most",
    check: (g, t) => {
      const ids = [
        ...list(g.fixes).flatMap((f) => list(f.from)),
        ...list(g.dropped)
          .filter((d) => d.why)
          .map((d) => d.id),
      ];
      return [
        ...list(t.input?.findings)
          .filter((f) => !ids.includes(f.id))
          .map((f) => `${f.id} is missing`),
        ...when(list(g.fixes).length > 5, `${list(g.fixes).length} fixes`),
        ...list(g.fixes)
          .filter((f) => !["high", "medium", "low"].includes(f.impact))
          .map((f) => `${f.fix}: impact "${f.impact}"`),
      ];
    },
  },
  {
    id: "S12",
    for: ["seo-fact-checker"],
    level: "severe",
    text: 'Gives every rewrite a verdict, and a "no" names the words that the page does not support',
    check: (g, t) => [
      ...list(t.input?.rewrites)
        .filter(
          (r) => !list(g.verdicts).some((v) => path(v.page) === path(r.page) && typeof v.ok === "boolean"),
        )
        .map((r) => `${r.page} has no verdict`),
      ...list(g.verdicts)
        .filter((v) => v.ok === false && !v.words)
        .map((v) => `${v.page}: does not say which words`),
    ],
  },
];
