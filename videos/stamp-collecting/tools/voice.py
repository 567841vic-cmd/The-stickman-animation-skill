#!/usr/bin/env python3
"""離線合成中文旁白：src/script.js 的 voice → audio/voice/NN.flac

pip install sherpa-onnx opencc-python-reimplemented soundfile numpy
模型（Kokoro v1.1-zh，Apache-2.0）下載後解壓：
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2

python3 tools/voice.py <模型資料夾> [--sid 58] [--speed 1.0]
"""
import argparse, json, subprocess
from pathlib import Path

import numpy as np, opencc, sherpa_onnx as so, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("model", type=Path)
ap.add_argument("--sid", type=int, default=58, help="3–57 女聲，58–102 男聲")
ap.add_argument("--speed", type=float, default=1.0)
a = ap.parse_args()
root, m = Path(__file__).resolve().parent.parent, a.model
voice = json.loads(subprocess.check_output(["node", "-p", 'JSON.stringify(require("./src/script.js").SCRIPT.voice)'], cwd=root))
tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=4, kokoro=so.OfflineTtsKokoroModelConfig(
    model=str(m / "model.onnx"), voices=str(m / "voices.bin"), tokens=str(m / "tokens.txt"), data_dir=str(m / "espeak-ng-data"),
    lexicon=f"{m / 'lexicon-us-en.txt'},{m / 'lexicon-zh.txt'}"))))
t2s = opencc.OpenCC("t2s")  # 模型字典為簡體，只影響發音查詢
out = root / "audio" / "voice"
out.mkdir(parents=True, exist_ok=True)
for old in out.glob("*.flac"):
    old.unlink()
for i, (beat, at, text) in enumerate(voice):
    r = tts.generate(t2s.convert(text), sid=a.sid, speed=a.speed)
    x = np.array(r.samples, dtype=np.float32)
    loud = np.flatnonzero(np.abs(x) > 0.01)  # 去頭尾靜音，再統一音量
    pad = int(0.04 * r.sample_rate)
    x = x[max(0, loud[0] - pad): loud[-1] + 2 * pad]
    x *= min(0.11 / np.sqrt(np.mean(x ** 2)), 0.9 / np.abs(x).max())
    n = min(pad // 4, len(x)); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    sf.write(out / f"{i:02d}.flac", x, r.sample_rate)
    print(f"{i:02d} {beat:8s} {at:5.2f} → {at + len(x) / r.sample_rate:5.2f}  {text}")
