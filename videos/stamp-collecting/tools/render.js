// node tools/render.js            → out/stamp-collecting.mp4
// node tools/render.js --stills   → build/stills/*.png（檢查用）
const fs = require("fs"), path = require("path"), { spawn, execFileSync } = require("child_process"), { chromium } = require("playwright-core");
const root = path.join(__dirname, ".."), build = path.join(root, "build"), stillsMode = process.argv.includes("--stills");
const opts = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" };
async function open(browser) {
  const page = await browser.newPage(); page.on("pageerror", (e) => { console.error(e.stack); process.exit(1); });
  await page.goto("file://" + path.join(root, "index.html") + "#render"); await page.evaluate(() => ready); return page;
}
const grab = async (page, t, type) => Buffer.from((await page.evaluate(([t, type]) => { renderOut(t); return document.getElementById("c").toDataURL(type, 0.96); }, [t, type])).split(",")[1], "base64");
(async () => {
  const browser = await chromium.launch(opts), first = await open(browser);
  const { D, FPS, CUES } = await first.evaluate(() => ({ D: DURATION, FPS: SCRIPT.FPS, CUES: SCRIPT.CUES }));
  if (stillsMode) {
    const dir = path.join(build, "stills"); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const arg = process.argv[process.argv.indexOf("--stills") + 1];
    const times = arg ? arg.split(",").map(Number) : Object.values(CUES).flatMap((c) => [c.start + 0.7, (c.start + c.end) / 2, c.end - 0.15]);
    for (const t of times) fs.writeFileSync(path.join(dir, `${t.toFixed(2).padStart(6, "0")}.png`), await grab(first, t, "image/png"));
  } else {
    fs.mkdirSync(path.join(root, "out"), { recursive: true });
    const total = Math.round(D * FPS), N = 4, parts = [];
    await Promise.all(Array.from({ length: N }, async (_, k) => {
      const page = k ? await open(browser) : first, out = path.join(build, `part${k}.mp4`); parts[k] = out;
      const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-r", FPS, "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-threads", "1", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", out].map(String), { stdio: ["pipe", "inherit", "inherit"] });
      const done = new Promise((ok, no) => ff.on("close", (c) => (c ? no(new Error("ffmpeg " + c)) : ok())));
      for (let i = Math.floor((k * total) / N); i < Math.floor(((k + 1) * total) / N); i++) if (!ff.stdin.write(await grab(page, i / FPS, "image/jpeg"))) await new Promise((r) => ff.stdin.once("drain", r));
      ff.stdin.end(); await done;
    }));
    fs.writeFileSync(path.join(build, "parts.txt"), parts.map((p) => `file '${p}'`).join("\n"));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(build, "parts.txt"), "-i", path.join(build, "mix.wav"), "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", path.join(root, "out/stamp-collecting.mp4")], { stdio: "inherit" });
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
