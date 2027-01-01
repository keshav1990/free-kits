// The SEO department: gets one website found on Google and quoted correctly by AI tools.
// manager -> four checkers -> lead -> fact-checker -> the approver. Agents advise; a person or Claude changes the site.
export const department = {
  goal: "Get our own website found on Google",
  use: [
    "check titles, texts and links of our site",
    "check facts on our pages",
    "check that Google can read the site",
  ],
};
export const team = {
  "seo-manager": {
    job: "Pick this week's SEO work, five tasks at most, and say who does each",
    takes: ["goal", "facts", "lastWeek", "waitingOn"],
    gives: ["tasks", "report"],
    tools: [],
    from: ["approver"],
    to: ["meta-tag-checker", "content-editor", "google-search-expert", "technical-expert"],
  },
  "meta-tag-checker": {
    job: "Check titles, descriptions and headings, and rewrite the weak ones",
    takes: ["pages"],
    gives: ["findings", "rewrites"],
    tools: ["site-check"],
    from: ["seo-manager"],
    to: ["seo-lead"],
    quotes: true,
  },
  "content-editor": {
    job: "Say which buyer questions the pages do not answer",
    takes: ["pages", "questions"],
    gives: ["findings"],
    tools: ["site-check", "web"],
    from: ["seo-manager"],
    to: ["seo-lead"],
    quotes: true,
  },
  "google-search-expert": {
    job: "Read Search Console and say which pages to send to Google",
    takes: ["searchConsole", "sitemap", "asked"],
    gives: ["findings", "sendToGoogle", "indexed"],
    tools: ["search-console", "web"],
    from: ["seo-manager"],
    to: ["seo-lead"],
    quotes: true,
  },
  "technical-expert": {
    job: "Find what stops Google or AI tools from opening and understanding pages",
    takes: ["checks", "robots", "answers"],
    gives: ["findings", "aiAnswers"],
    tools: ["site-check", "web"],
    from: ["seo-manager"],
    to: ["seo-lead"],
    quotes: true,
  },
  "seo-lead": {
    job: "Join the findings into one ranked list of fixes",
    takes: ["findings"],
    gives: ["fixes", "dropped"],
    tools: [],
    from: ["meta-tag-checker", "content-editor", "google-search-expert", "technical-expert"],
    to: ["seo-fact-checker"],
    quotes: true,
  },
  "seo-fact-checker": {
    job: "Compare every new sentence with the page before it goes live",
    takes: ["rewrites", "pages"],
    gives: ["verdicts"],
    tools: [],
    from: ["seo-lead"],
    to: ["approver"],
    checker: true,
    quotes: true,
  },
};
export const specialists = ["meta-tag-checker", "content-editor", "google-search-expert", "technical-expert"];
// Never shown to Google.
import { config } from "../../company.mjs";
export const privateFolders = config.privateFolders;
