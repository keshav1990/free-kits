---
name: make-reel
description: Use when the user wants a reel, short, TikTok, social video, video script, captions, a voice for a video, or a posting calendar.
---

# Make a reel

**Work folder.** Use the folder that holds `make.mjs`: the current one, or `reel-maker` below it. If there is none, copy the whole kit there first, hidden files too: it is `kit` inside this skill's folder or, without one, three folders above this skill's folder. Work in the copy, never in the installed files.

**Example.** Asked for an example or a test run? Use the made-up answers in the kit's `EXAMPLE.md`, and say they are made up.

1. **Setup.** If `node_modules` is missing, run `npm install`. If `brand.json` says Sample Desk, ask for the name, line, website and button text, once.
2. **Idea.** Start from one problem the buyer has this week, in the buyer's words. Offer three ideas in one line each and recommend one. If the user already gave the topic, skip this.
3. **Format.** `story` when one choice changes what happens over time. `points` for everything else.
4. **Script.** Write `videos/<short-name>.json` in the shape of the samples below.
5. **Check.** `node make.mjs check <name>`. Fix every line it prints. For a claim, ask the user where the number comes from and write that in `proof`. Never invent proof.
6. **Look.** `node make.mjs look <name>`, then open `out/<name>.jpg` and read every scene: is the text whole, does the first scene make sense without sound, does the picture match the words?
7. **Film.** `node make.mjs film <name>`. It takes about a minute and a half per minute of video.
8. **Hand over** the video, the caption and one line on why this idea. If asked for dates, run `node plan.mjs <first day>`.

## Points

Copy `videos/one-inbox.json`. Each beat has `k` (scene), `a` (what the scene shows, in the order given in `engine/scenes.json`) and `say` (the caption, and the words to record).

- Beat 1 is an opener, under 14 words, and names the problem. The last beat is `cta` and asks one question.
- Four beats is normal. Change the scene every beat. `copy`, `sort` and `approve` need a `say` of 10 words or more, so the movement can finish.
- In `a`, a comma separates items and `/` breaks a headline, so items can't contain commas.
- `button` changes the button text for this one video.
- `n` is any whole number. It sets the colours, the person and the music, so give each video a different one.

## Story

Copy `videos/later-or-now.json`. The left side loses, the right side wins, and they end as friends.

- Stage: `d` seconds, `t` title such as "MONTH 3", `sky` dusk or night. The last stage has `meet: 1`.
- Each side: `pose` (stand type phone shrug cheer laugh lounge check gone), `say`, `mood: -1` for sad, and props with an amount: `notes` 0-12, `pile` 0-5, `web` 0-2, `floors` 1-3, `vans` 0-2, `queue` 0-3, `plants` 0-2, `robot` 0-2, `rocket` 0-2, `dim` 0-1, `off` 0-1, `ring` 0-1.
- Give props that grow from stage to stage. Under 8 spoken words a stage.
- `sign` is the trade on both shops. `phone: true` puts a ringing phone on the desk.

## Voice

Without recordings the video has music and captions, which is enough. If the user wants a voice, give them the `say` lines numbered. They record one file per beat into `voice/<name>/1.mp3` and up. If a voice tool is connected, say what it costs and get a yes first. A cloned or AI voice needs the platform's AI label when it is posted.

## AI video tools

This folder draws cartoons. If the user wants realistic footage and has a video tool connected, reuse the checked script, show the cost, and wait for a yes before spending credits.

Never post or upload unless the user says yes to that video, caption, account and time.
