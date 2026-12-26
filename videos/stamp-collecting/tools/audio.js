// 以程式合成音效（無素材、無配音）→ build/mix.wav
const fs = require("fs"), path = require("path"), { SCRIPT } = require("../src/script.js"), { RIG } = require("../src/rig.js");
const SR = 44100, C = SCRIPT.CUES, N = Math.ceil(SCRIPT.DURATION * SR), mix = new Float32Array(N);
function add(t0, dur, f) { const s = Math.round(t0 * SR); for (let i = 0; i < dur * SR && s + i < N; i++) mix[s + i] += f(i / SR); }
const tone = (t, f, v, decay, dur = 1) => add(t, dur, (x) => v * Math.sin(2 * Math.PI * f * x) * Math.exp(-x * decay) * Math.min(1, x * 400));
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const whoosh = (t) => { let y = 0; add(t, 0.35, (x) => { y += 0.12 * (rnd() - y); return 0.55 * y * Math.sin((Math.PI * x) / 0.35); }); };
// 放好一張郵票的「嗒」聲，只在看得到人物時出現
for (const [who, f] of [["a", 620], ["b", 880]]) for (let k = 0; ; k++) { const t = (k + RIG.DROP) * RIG.PERIOD[who]; if (t > C.look.end) break; if (t < C.touch.end || (who === "a" && t > C.look.start)) tone(t, f, 0.16, 45, 0.15); }
for (const n of ["spots", "look", "count", "price", "album", "source"]) whoosh(C[n].start);
for (let i = 0; i < 12; i++) tone(C.count.start + 0.8 + i * 0.2, 520 + i * 35, 0.16, 30, 0.2);
const bell = (t, v) => [[1, 1], [2.01, 0.5], [2.98, 0.25]].forEach(([m, a]) => tone(t, 784 * m, v * a, 4, 1.6));
bell(C.count.start + 3.2, 0.14); bell(C.price.start + 2.6, 0.18); bell(C.verdict.start, 0.2);
for (let i = 0; i < 4; i++) tone(C.verdict.start + 0.5 + i * 0.7, 660 + i * 110, 0.15, 12, 0.5);
const b = Buffer.alloc(44 + N * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + N * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(N * 2, 40);
for (let i = 0; i < N; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, mix[i] * 2)) * 32767), 44 + i * 2);
fs.mkdirSync(path.join(__dirname, "../build"), { recursive: true }); fs.writeFileSync(path.join(__dirname, "../build/mix.wav"), b);
