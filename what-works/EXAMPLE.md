# Example

The accounts and posts are made up, and come with the kit in `posts.csv`. The numbers are real output. The card was written for this page.

## What it asks

Say **find what works for bakery owners**. It asks for what it can't know:

| Question | Sample answer |
|---|---|
| Who do you sell to? | Owners of small bakeries |
| Which accounts sell to them too? (or let it suggest some) | Sample Bakery Coach, Sample Shop Owner |
| If it can't open a platform: can you export the posts? | `posts.csv`, with account, kind, date, title, views and link |

## Posts in

```
account,kind,date,title,views,link
Sample Bakery Coach,short,2026-12-20,"Three signs your inbox runs you",778,https://example.com/bakery-1
Sample Bakery Coach,short,2026-12-17,"Why nobody calls you back",694,https://example.com/bakery-2
```

## Winners out

`node score.mjs`

```
30 posts judged, 2 won (3x or more)

Won
5.5x  4680 views, usual 843.5  Sample Bakery Coach: The call at closing time  https://example.com/bakery-11
4.8x  218400 views, usual 45500  Sample Shop Owner: The five minute reply  https://example.com/shop-7

Did worst
0.2x  8400 views, usual 45500  Sample Shop Owner: Late deliveries, explained  https://example.com/shop-15
0.2x  180 views, usual 1112  Sample Bakery Coach: Late deliveries, explained  https://example.com/bakery-15
```

The small account's post had 4,680 views and still beat the one with 218,400, because its usual is 843.

## The card you get

- **Source:** Sample Bakery Coach, https://example.com/bakery-11
- **Score and views:** 5.5x, 4,680 views
- **What they did:** told one short story about a call that came in while the shop was closing
- **Why it may work (a guess):** every owner knows that moment
- **Our version:** "It's 5:58. You're mopping. The phone rings, and it's a wedding cake."
- **Use it in:** a short video, then the first line of an email
