const { smooth, pose, placed, PERIOD, BOOK, PILE } = RIG, { CUES, lines, reveal: RV } = SCRIPT;
const cv = document.getElementById("c"), g = cv.getContext("2d");
const A = "#3EC6FF", B = "#FF8A3D", W = "#F4F4F0", BG = "#111317", FONT = '"Noto Sans TC"';
const clamp = (x) => Math.min(1, Math.max(0, x));
const at = (t, s, d = 0.35) => smooth((t - s) / d);                  // s 秒起，d 秒內 0→1
const within = (t, n) => t >= CUES[n].start && t < CUES[n].end;

function text(s, x, y, size, o = {}) {
  g.save(); g.globalAlpha *= o.a ?? 1; g.font = `${o.w || 900} ${size}px ${FONT}`;
  g.textAlign = o.align || "center"; g.textBaseline = "middle"; g.fillStyle = o.c || W;
  g.translate(x, y); g.scale(o.s || 1, o.s || 1); g.fillText(s, 0, 0); g.restore();
}
function line(pts, w, c) {
  g.lineCap = g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = c;
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke();
}
function box(x, y, w, h, r, fill, stroke, lw = 4) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}
function dot(x, y, r, c) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); }

// 郵票：中心 (x,y)，nx/ny 為上下／左右邊的齒孔數
const HUES = ["#2F7F86", "#B5493B", "#4C5FA8", "#A9792B"];
function stamp(x, y, w, h, o = {}) {
  const nx = o.nx || 9, ny = o.ny || Math.round((nx * h) / w), art = o.art || 0;
  g.save(); g.translate(x, y); g.rotate(o.rot || 0); g.translate(-w / 2, -h / 2);
  const px = w / nx, py = h / ny, r = Math.min(px, py) * 0.3;
  g.beginPath(); g.moveTo(0, 0);
  for (let i = 0; i < nx; i++) g.arc((i + 0.5) * px, 0, r, Math.PI, 0, true);
  g.lineTo(w, 0);
  for (let i = 0; i < ny; i++) g.arc(w, (i + 0.5) * py, r, -Math.PI / 2, Math.PI / 2, true);
  g.lineTo(w, h);
  for (let i = nx - 1; i >= 0; i--) g.arc((i + 0.5) * px, h, r, 0, Math.PI, true);
  g.lineTo(0, h);
  for (let i = ny - 1; i >= 0; i--) g.arc(0, (i + 0.5) * py, r, Math.PI / 2, -Math.PI / 2, true);
  g.closePath(); g.fillStyle = "#FBF7EA"; g.fill(); g.clip();
  const m = w * 0.13, iw = w - 2 * m, ih = h - 2 * m;
  g.fillStyle = HUES[art]; g.fillRect(m, m, iw, ih);
  g.translate(m, m); g.scale(iw / 100, ih / 120);
  g.fillStyle = g.strokeStyle = "#FBF7EA"; g.lineWidth = 5; g.lineCap = "round";
  const P = (p) => { g.beginPath(); g.fill(new Path2D(p)); };
  if (art === 0) { P("M18 72 Q30 40 60 46 Q66 28 80 36 L94 42 L80 48 Q78 84 44 84 L14 98 Z"); g.beginPath(); g.moveTo(48, 84); g.lineTo(48, 100); g.moveTo(60, 80); g.lineTo(60, 100); g.stroke(); }
  if (art === 1) { P("M50 14 Q70 40 66 80 L34 80 Q30 40 50 14 Z"); P("M34 62 L18 90 L34 82 Z"); P("M66 62 L82 90 L66 82 Z"); P("M42 84 L50 108 L58 84 Z"); }
  if (art === 2) { P("M0 104 L36 38 L58 78 L70 58 L100 104 Z"); g.beginPath(); g.arc(76, 28, 10, 0, 7); g.fill(); }
  if (art === 3) { P("M14 28 H86 V40 H14 Z"); P("M20 18 H80 V26 H20 Z"); for (let i = 0; i < 5; i++) g.fillRect(17 + i * 15, 42, 7, 52); g.fillRect(10, 96, 80, 8); }
  g.restore();
  if (o.spots) {
    g.save(); g.translate(x, y); g.rotate(o.rot || 0);
    [[-0.24, -0.27, 0.15], [0.2, 0.1, 0.19], [-0.15, 0.27, 0.12], [0.27, -0.25, 0.09], [0.02, -0.04, 0.1]].forEach(([sx, sy, sr], i) => {
      const k = smooth(o.spots * 1.8 - i * 0.18); if (!k) return;
      const R = sr * w * k, gr = g.createRadialGradient(sx * w, sy * h, 0, sx * w, sy * h, R);
      gr.addColorStop(0, "rgba(150,95,15,.85)"); gr.addColorStop(0.65, "rgba(196,138,30,.7)"); gr.addColorStop(1, "rgba(214,164,50,0)");
      dot(sx * w, sy * h, R, gr);
    });
    g.restore();
  }
}
function tongs(hx, hy, tx, ty, open = 0) {
  const a = Math.atan2(ty - hy, tx - hx), n = [-Math.sin(a), Math.cos(a)], mx = (hx + tx) / 2, my = (hy + ty) / 2;
  const bx = hx - Math.cos(a) * 28, by = hy - Math.sin(a) * 28;
  for (const s of [-1, 1]) line([[bx, by], [mx + n[0] * 11 * s, my + n[1] * 11 * s], [tx + n[0] * open * s, ty + n[1] * open * s]], 6, "#C9D3DC");
}
function loupe(x, y, r) {
  line([[x - r * 0.7, y + r * 0.7], [x - r * 1.7, y + r * 1.7]], r * 0.3, "#C9D3DC");
  dot(x, y, r, "rgba(190,225,255,.22)"); g.lineWidth = r * 0.17; g.strokeStyle = "#C9D3DC"; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}

function figure(who, t) {
  const ox = who === "a" ? 0 : 540, c = who === "a" ? A : B, looking = who === "b" && within(t, "look");
  const k = looking ? at(t, CUES.look.start, 0.5) : 0, base = pose(who, looking ? CUES.look.start : t); // 細看時停在同一張郵票
  const target = { x: base.tip[0] + (335 - base.tip[0]) * k, y: base.tip[1] + (890 - base.tip[1]) * k, holding: base.holding || k > 0.3, n: base.n, p: base.p };
  const q = pose(who, t, target), far = "#8F918F";
  g.save(); g.translate(ox, 0);
  line([[20, 1400], [520, 1400]], 5, "#3A3F47");
  // 遠側手腳
  line([q.hip, [112, 1250], [92, 1392], [122, 1392]], 22, far);
  if (!looking) line([q.sh, [q.sh[0] + 42, q.sh[1] + 128], [248, 1112]], 20, far);
  // 桌子、待整理的郵票與集郵冊
  box(215, 1128, 300, 20, 6, "#5A4636"); line([[240, 1150], [240, 1398]], 12, "#46372B"); line([[492, 1150], [492, 1398]], 12, "#46372B");
  for (let i = 0; i < 5; i++) box(PILE[0] - 32 + (i % 2) * 5, 1122 - i * 5, 60, 4, 1, i % 2 ? "#D8D2C0" : "#FBF7EA");
  box(BOOK[0] - 55, 1114, 112, 14, 4, c); box(BOOK[0] - 50, 1108, 102, 6, 2, "#FBF7EA");
  // 身體
  line([q.hip, [146, 1250], [132, 1392], [166, 1392]], 24, W);
  line([q.hip, q.sh, [q.sh[0] + 5, q.sh[1] - 26]], 25, W);
  dot(q.head[0], q.head[1], 46, W);
  dot(q.head[0] + 17, q.head[1] + 2, 5.5, BG); dot(q.head[0] + 36, q.head[1] + 2, 5.5, BG);
  if (who === "b") { g.lineWidth = 4; g.strokeStyle = B; for (const dx of [15, 38]) { g.beginPath(); g.arc(q.head[0] + dx, q.head[1] + 2, 11, 0, 7); g.stroke(); } line([[q.head[0] + 3, q.head[1]], [q.head[0] - 40, q.head[1] - 6]], 4, B); }
  // 郵票與近側手臂
  if (q.holding) stamp(q.tip[0] + 30, q.tip[1] - (q.tip[1] > 1060 ? 26 : 30), 66, 78, { art: q.n % 3, nx: 8, spots: 0, rot: 0.08 });
  if (who === "b") tongs(q.hand[0], q.hand[1], q.tip[0] + 8, q.tip[1] - 6, q.holding ? 2 : 9);
  line([q.sh, q.elbow, q.hand], 22, W); dot(q.hand[0], q.hand[1], 15, W);
  if (looking) { const f = [q.tip[0] + 32, q.tip[1] - 30]; g.globalAlpha *= k; line([q.sh, [q.sh[0] + 78, q.sh[1] + 78], [f[0] - 70, f[1] + 72]], 20, far); loupe(f[0], f[1], 46); }
  // 新手的手汗
  if (who === "a" && q.holding) for (let i = 0; i < 3; i++) {
    const p = (t * 1.3 + i / 3) % 1; g.save(); g.globalAlpha *= 1 - p; g.translate(q.hand[0] - 26 + i * 22, q.hand[1] + 22 + p * 46);
    g.fillStyle = "#7FD6FF"; g.fill(new Path2D("M0 -12 Q10 2 0 8 Q-10 2 0 -12 Z")); g.restore();
  }
  g.restore();
}

function counters(t, a) {
  if (a <= 0) return; g.save(); g.globalAlpha = a;
  for (const who of ["a", "b"]) {
    const x = who === "a" ? 270 : 810, c = who === "a" ? A : B, n = who === "a" ? placed("a", t) : 0;
    const since = who === "a" ? (t / PERIOD.a + 1 - RIG.DROP) % 1 * PERIOD.a : 1, s = 1 + 0.2 * Math.max(0, 1 - since / 0.18);
    text(who === "a" ? "徒手拿" : "用郵票鉗", x, 1458, 46, { c });
    text("沾到手汗", x - 95, 1550, 36, { w: 700 }); text(String(n), x + 40, 1546, 110, { c, s }); text("張", x + 125, 1552, 36, { w: 700 });
  }
  g.restore();
}

// 特寫面板：左右各一
function panels(k) {
  g.globalAlpha = k;
  box(40, 520, 480, 880, 32, "#1B1F26", A, 5); box(560, 520, 480, 880, 32, "#1B1F26", B, 5);
}
const scenes = {
  spots(t, s) {
    panels(at(t, s)); const k = clamp((t - s - 0.5) / 2.8);
    stamp(280, 860, 320, 400, { nx: 12, spots: k }); stamp(800, 860, 320, 400, { nx: 12 });
    text("徒手拿", 280, 1160, 50, { c: A }); text("用郵票鉗", 800, 1160, 50, { c: B });
    text("留下污損", 280, 1270, 64, { a: at(t, s + 1.6) }); text("保持乾淨", 800, 1270, 64, { a: at(t, s + 1.6) });
    text("價值可能降低", 280, 1345, 38, { w: 700, c: "#C9CDD3", a: at(t, s + 2.3) });
  },
  count(t, s) {
    g.globalAlpha = at(t, s); box(60, 520, 960, 880, 32, "#1B1F26", B, 5);
    const x0 = 150, w = 780, N = 12, step = w / N, y = 860, n = Math.min(N, Math.max(0, Math.floor((t - s - 0.8) / 0.2) + 1));
    // 郵票下緣放大：與孔列相連
    g.save(); g.beginPath(); g.rect(110, 600, 860, y - 600); g.clip(); g.beginPath(); g.rect(110, 600, 860, y - 600); for (let i = 0; i < N; i++) { g.moveTo(x0 + (i + 0.5) * step + 20, y); g.arc(x0 + (i + 0.5) * step, y, 20, 0, 7); }
    g.fillStyle = "#FBF7EA"; g.fill("evenodd"); g.restore();
    box(150, 600, 780, 185, 0, HUES[0]); text("郵票邊緣放大", 540, 692, 50, { c: "#FBF7EA" });
    for (let i = 0; i < N; i++) { const on = i < n; dot(x0 + (i + 0.5) * step, y, 20, on ? B : "#1B1F26"); if (on) text(String(i + 1), x0 + (i + 0.5) * step, y + 52, 32, { c: B }); }
    line([[x0, 985], [x0 + w, 985]], 6, W); line([[x0, 962], [x0, 1008]], 6, W); line([[x0 + w, 962], [x0 + w, 1008]], 6, W);
    text("2 公分", 540, 1042, 48);
    const done = s + RV.count.result; text(`${n} 個孔`, 540, 1165, 84, { a: at(t, s + 0.6) });
    text("＝ 齒度 12 度", 540, 1300, 100, { c: B, a: at(t, done), s: 1 + 0.2 * (1 - at(t, done)) });
  },
  price(t, s) {
    panels(at(t, s)); text("1948 年德國 20 分尼常用郵票", 540, 480, 38, { w: 700, c: "#C9CDD3" });
    for (const [x, n, c] of [[280, 11, A], [800, 14, B]]) { stamp(x, 800, 320, 390, { nx: n, art: 3 }); text(`齒度 ${n} 度`, x, 1070, 60, { c, a: at(t, s + RV.price.perf) }); }
    text("目錄價", 280, 1172, 42, { w: 700, a: at(t, s + RV.price.base) }); text("目錄價", 800, 1172, 42, { w: 700, a: at(t, s + RV.price.base) });
    text("1 倍", 280, 1272, 90, { a: at(t, s + RV.price.base) }); text("6 倍", 800, 1272, 110, { c: B, a: at(t, s + RV.price.six), s: 1.4 - 0.4 * at(t, s + RV.price.six) });
    text("數量較少", 800, 1362, 36, { w: 700, c: "#C9CDD3", a: at(t, s + RV.price.six) });
  },
  album(t, s) {
    panels(at(t, s));
    text("紙片式插票冊", 280, 578, 48, { c: A }); text("塑膠片式插票冊", 800, 578, 48, { c: B });
    const R = RV.album, pull = clamp((t - s - R.pullB) / 1.1), stuck = t > s + R.pullA && t < s + R.pullA + 2 ? Math.sin((t - s) * 26) * 0.045 : 0, out = smooth(pull) * 95;
    for (const [x, wet] of [[280, 1], [800, 0]]) {
      box(x - 190, 690, 380, 470, 14, wet ? "#D9C9A3" : "#2B323C", wet ? "#B49F72" : "#7C8896", 4);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
        const X = x - 90 + c * 180, Y = 812 + r * 222, hero = r === 0 && c === 1;
        if (wet) { dot(X, Y + 10, 92, `rgba(70,120,150,${0.28 * at(t, s + 0.6, 1.2)})`); }
        stamp(X, Y - (hero && !wet ? out : 0), 116, 140, { art: (r * 2 + c) % 4, nx: 9, rot: hero && wet ? stuck : 0, spots: wet ? 0.35 * at(t, s + 1, 3) : 0 });
        if (hero) { const ty = Y - 62 - (wet ? 0 : out); tongs(X + 72, ty - 26, X + 6, ty + 6, 3); }
        g.fillStyle = wet ? "rgba(120,100,60,.55)" : "rgba(190,215,240,.28)"; g.fillRect(x - 180, Y + 30, 360, 52);
      }
    }
    text("黏住了！", 280, 1240, 68, { a: at(t, s + R.stuck) }); text("輕鬆取出", 800, 1240, 68, { a: at(t, s + R.out) });
    text("紙頁受潮會沾黏", 280, 1320, 38, { w: 700, c: "#C9CDD3", a: at(t, s + R.stuck + 0.4) }); text("受潮也不易黏住", 800, 1320, 38, { w: 700, c: "#C9CDD3", a: at(t, s + R.out + 0.4) });
  },
  verdict(t, s) {
    g.globalAlpha = at(t, s); box(60, 420, 960, 1010, 40, "#1B1F26", B, 6); text("達人的 4 個習慣", 540, 520, 84, { c: B });
    SCRIPT.verdict.forEach(([k, v], i) => {
      const y = 690 + i * 190, a = at(t, s + RV.verdict[i]); g.save(); g.globalAlpha *= a; g.translate((1 - a) * 60, 0);
      box(110, y - 74, 860, 148, 24, "#262C35"); dot(190, y, 42, B); text(String(i + 1), 190, y - 2, 54, { c: BG });
      text(k, 260, y - 32, 36, { align: "left", w: 700, c: "#C9CDD3" }); text(v, 260, y + 26, 58, { align: "left" }); g.restore();
    });
  },
  source(t, s) {
    const S = SCRIPT.source; g.globalAlpha = at(t, s); box(60, 560, 960, 720, 40, "#1B1F26", W, 4);
    stamp(540, 720, 150, 182, { art: 1, nx: 9 }); text(S.book, 540, 890, 62); text(S.book2, 540, 975, 62);
    text(S.by, 540, 1070, 42, { w: 700, c: B }); text(S.via, 540, 1155, 38, { w: 700 }); text(S.note, 540, 1220, 32, { w: 700, c: "#A9AFB8" });
  },
};

function header(t) {
  text(SCRIPT.topic, 540, 125, 44, { w: 700, c: "#C9CDD3" });
  text(SCRIPT.a, 300, 220, 120, { c: A }); text("vs", 540, 226, 74); text(SCRIPT.b, 780, 220, 120, { c: B });
  for (const [n, c] of Object.entries(CUES)) {
    if (t < c.start || t >= c.end || !lines[n]) continue;
    const L = lines[n], d = (c.end - c.start) / L.length, i = Math.min(L.length - 1, Math.floor((t - c.start) / d));
    const k = t < 0.4 ? 1 : at(t, c.start + i * d, 0.25); text(L[i], 540, 375, 68, { a: k, s: 0.94 + 0.06 * k });
  }
}
window.DURATION = SCRIPT.DURATION;
window.renderOut = (t) => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const bg = g.createLinearGradient(0, 0, 0, 1920); bg.addColorStop(0, BG); bg.addColorStop(1, "#1C2027"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
  const name = Object.keys(CUES).find((n) => within(t, n)) || "source", card = scenes[name];
  if (!card) { line([[540, 520], [540, 1600]], 3, "#3A3F47"); figure("a", t); figure("b", t); }
  if (!card) counters(t, name === "look" ? 0 : 1);
  if (name === "look") { text("用放大鏡細看", 810, 1480, 50, { c: B }); text("放進去就好", 270, 1480, 50, { c: A }); }
  if (card) { g.save(); card(t, CUES[name].start); g.restore(); }
  header(t);
  box(0, 1908, 1080 * clamp(t / DURATION), 12, 0, B);
};
window.ready = (async () => {
  const all = JSON.stringify(SCRIPT) + Object.values(scenes).join("") + counters + renderOut + "張0123456789";  // 載入畫面用到的所有字
  await Promise.all([700, 900].map((w) => document.fonts.load(`${w} 40px ${FONT}`, all))); await document.fonts.ready;
})();
