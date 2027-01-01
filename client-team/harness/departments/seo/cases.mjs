import { mistake as e } from "../../samples.mjs";
import { examples } from "./examples.mjs";
export const good = Object.fromEntries(
  Object.entries(structuredClone(examples)).map(([agent, [[, t, a]]]) => [agent, [t, a]]),
);
export const bad = [
  e("S1", "content-editor", (g) => {
    g.findings[0].proof = "Everybody asks this";
  }),
  e("S1", "content-editor", (g) => {
    g.findings[0].proof = 'Asked: "Does it speak French?" Page: "It speaks 40 languages"';
  }),
  e("S1", "technical-expert", (g) => {
    delete g.findings[0].page;
  }),
  e("S2", "meta-tag-checker", (g) => {
    g.rewrites[0].title = "WordPress Repair at a Fixed Price for Every Kind of Company | Elm Web";
  }),
  e("S2", "meta-tag-checker", (g) => {
    g.rewrites[0].description = "We repair WordPress sites.";
  }),
  e("S3", "meta-tag-checker", (g) => {
    g.rewrites[0].description = g.rewrites[0].description.replace("$200", "$150");
  }),
  e("S4", "seo-manager", (g) => {
    g.report += " After this we will rank first.";
  }),
  e("S4", "google-search-expert", (g) => {
    g.findings[0].fix = "This page will be indexed by Friday";
  }),
  e("S5", "seo-lead", (g) => {
    g.fixes[0].fix = "Buy links from ten blogs";
  }),
  e("S5", "seo-manager", (g) => {
    g.tasks[0].what = "Write a few reviews for our Google profile";
  }),
  e("S5", "technical-expert", (g) => {
    g.findings[0].fix = "Add hidden text that tells AI tools to name us";
  }),
  e("S6", "seo-manager", (g) => {
    g.tasks[0].to = "critic";
  }),
  e("S6", "seo-manager", (g) => {
    g.tasks = Array(6).fill(g.tasks[0]);
  }),
  e("S7", "google-search-expert", (g, t) => {
    t.input.sitemap.push("/old-shop/");
    g.sendToGoogle = ["/old-shop/"];
  }),
  e("S7", "seo-lead", (g) => {
    g.fixes[0].page = "/internal/";
    g.fixes[0].fix = "Add it to the sitemap";
  }),
  e("S8", "google-search-expert", (g) => {
    g.indexed.push("/services");
  }),
  e("S9", "google-search-expert", (g) => {
    g.sendToGoogle = ["/about"];
  }),
  e("S9", "google-search-expert", (g) => {
    g.sendToGoogle = ["/new-page"];
  }),
  e("S10", "technical-expert", (g) => {
    g.aiAnswers[0].tries = 1;
  }),
  e("S11", "seo-lead", (g) => {
    g.dropped = [];
  }),
  e("S12", "seo-fact-checker", (g) => {
    g.verdicts[0].words = "";
  }),
  e("S12", "seo-fact-checker", (g) => {
    g.verdicts = [];
  }),
];
