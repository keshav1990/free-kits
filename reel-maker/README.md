# Reel maker

Turns a short script into a finished vertical video (1080 x 1920) on your own computer. No filming, no credits, no account. The drawings, music and sound effects are made by the code.

**[See an example](EXAMPLE.md)**: what it asks, sample answers, and what you get.

1. Install [Node 20 or newer](https://nodejs.org) and Google Chrome.
2. In this folder, run `npm install` once.
3. Put your name, line, website and button text in `brand.json`.
4. Open the folder in Claude Code and say **make me a reel about ...**

Without Claude, copy a file in `videos`, change it, then:

```
node make.mjs check          checks every script
node make.mjs look my-video  one picture with all the scenes
node make.mjs film my-video  the finished video, in out
node plan.mjs 2027-01-04     a posting calendar, in out/plan.csv
```

Two kinds of video:

- **points**: 3 to 7 short scenes with captions. All 23 scenes, with examples, are in `engine/scenes.json`.
- **story**: two shops side by side, one good choice, and what happens over time.

**Voice.** Videos have music and captions. To add a voice to a points video, record each beat and save it as `voice/my-video/1.mp3`, `2.mp3` and so on. The pictures follow your recording.

It never posts anything. Claims such as "80% faster" are refused until you add where the number comes from.

Made by [Agentic Growth](https://agenticgrowth.ca) by Neo Web Solution. MIT licence. The fonts, Libre Franklin and Newsreader, are under the SIL Open Font Licence in `engine`.
