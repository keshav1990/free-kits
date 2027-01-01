# SEO
Use this for: getting the company's own website found on Google, and quoted correctly by AI tools.

One round
1. `node harness/departments/seo/site-check.mjs https://your-site.com report.json` opens every page in the sitemap and lists faults. No AI, changes nothing. If it says 0, skip the meta-tag-checker and technical-expert.
2. seo-manager picks five tasks at most.
3. The four specialists: meta-tag-checker (titles, descriptions), content-editor (buyer questions), google-search-expert (Search Console), technical-expert (addresses, robots, AI answers). Give each only its pages, several in one brief.
4. seo-lead makes one ranked list. Number the findings first (t1, m1, c1, g1).
5. seo-fact-checker compares new text with the page.
6. A person or Claude makes the fixes in the website. Going live needs the approver's yes.

Who decides
- The approver: anything that goes live, new claims, prices, spending, paid AI tests, asking people for reviews.
- Google: when and if a page appears. Never promise it.

Good to know
- "privateFolders" in the settings stay off Google with "noindex". They must stay readable in robots.txt, or Google never sees that.
- Judge a change after 28 days. One change per page at a time.
- Search Console export: Performance (queries, pages) and Pages (why not listed).
- This department has no exam cases yet, so all seven only practise. A person must read what they write.
