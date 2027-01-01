import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ffmpegPath from "ffmpeg-static";
import { chromium } from "playwright-core";
import { timing } from "./timing.mjs";
import { RATE, soundtrack } from "./sound.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30;
const TYPES = { ".js": "text/javascript", ".woff2": "font/woff2" };

const page = (video, brand) => `<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><style>
@font-face{font-family:LF;src:url(LibreFranklin.woff2);font-weight:100 900}
@font-face{font-family:NR;src:url(Newsreader.woff2);font-weight:200 800}</style><canvas id="c"></canvas>
<script>const VIDEO=${JSON.stringify(video).replace(/</g, "\\u003c")},BRAND=${JSON.stringify(brand).replace(/</g, "\\u003c")}</script>
<script src="stickers.js"></script><script src="draw.js"></script><script src="${video.format}.js"></script>`;

const pcm = (file) => {
  const raw = execFileSync(
    ffmpegPath,
    [
      "-loglevel",
      "error",
      "-i",
      file,
      "-af",
      "highpass=f=70",
      "-f",
      "f32le",
      "-ac",
      "1",
      "-ar",
      `${RATE}`,
      "-",
    ],
    { maxBuffer: 1 << 28 },
  );
  return new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
};

// One recording per beat: voice/<id>/1.mp3, 2.mp3 and so on. No folder means a silent reel with captions.
function voiceOf(video, root) {
  const dir = path.join(root, "voice", video.id);
  if (!fs.existsSync(dir)) return null;
  return video.beats.map((_, i) => {
    const name = fs.readdirSync(dir).find((f) => path.parse(f).name == `${i + 1}`);
    if (!name) throw new Error(`voice/${video.id} has no recording for beat ${i + 1}`);
    return pcm(path.join(dir, name));
  });
}

export async function openStudio() {
  let html = "";
  const server = http
    .createServer((req, res) => {
      const name = path.basename(req.url);
      res.setHeader("content-type", TYPES[path.extname(name)] || "text/html; charset=utf-8");
      res.end(name ? fs.readFileSync(path.join(HERE, name)) : html);
    })
    .listen(0, "127.0.0.1");
  const browser = await chromium.launch({ channel: "chrome" });

  async function open(video, brand, root) {
    const voice = video.format == "points" ? voiceOf(video, root) : null;
    const timed = timing(
      video,
      voice?.map((v) => v.length / RATE),
    );
    html = page(timed, brand);
    const tab = await browser.newPage();
    tab.on("pageerror", (e) => {
      throw e;
    });
    await tab.goto(`http://127.0.0.1:${server.address().port}/`);
    await tab.evaluate(() =>
      Promise.all(["900 60px LF", "800 60px LF", "600 60px NR"].map((f) => document.fonts.load(f))),
    );
    return { tab, timed, voice };
  }

  async function look(video, brand, root, file) {
    const { tab, timed } = await open(video, brand, root);
    const data = await tab.evaluate((times) => {
      const sheet = document.createElement("canvas");
      sheet.width = times.length * 360;
      sheet.height = 640;
      times.forEach((t, i) => {
        draw(t);
        sheet.getContext("2d").drawImage(c, i * 360, 0, 356, 632);
      });
      return sheet.toDataURL("image/jpeg", 0.88);
    }, timed.looks);
    fs.writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
    await tab.close();
  }

  async function film(video, brand, root, file) {
    const { tab, timed, voice } = await open(video, brand, root);
    const wav = `${file}.f32`;
    fs.writeFileSync(wav, soundtrack(timed, voice));
    const ffmpeg = spawn(
      ffmpegPath,
      `-y -loglevel error -f image2pipe -framerate ${FPS} -c:v mjpeg -i - -f f32le -ar ${RATE} -ac 1 -i`
        .split(" ")
        .concat(
          wav,
          "-vf",
          "scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p",
          "-c:v libx264 -crf 20 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709".split(
            " ",
          ),
          "-af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -ac 2 -c:a aac -b:a 160k -movflags +faststart -shortest".split(
            " ",
          ),
          file,
        ),
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    const done = new Promise((resolve, reject) =>
      ffmpeg.on("close", (code) =>
        code ? reject(new Error(`ffmpeg stopped with code ${code}`)) : resolve(),
      ),
    );
    for (let i = 0; i < Math.round(timed.total * FPS); i++) {
      const frame = await tab.evaluate((t) => (draw(t), c.toDataURL("image/jpeg", 0.9)), i / FPS);
      if (!ffmpeg.stdin.write(Buffer.from(frame.split(",")[1], "base64")))
        await new Promise((r) => ffmpeg.stdin.once("drain", r));
    }
    ffmpeg.stdin.end();
    await done;
    fs.unlinkSync(wav);
    await tab.close();
    return timed.total;
  }

  const close = async () => {
    await browser.close();
    server.close();
  };
  return { look, film, close };
}
