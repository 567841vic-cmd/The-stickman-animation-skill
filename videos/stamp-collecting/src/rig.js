// 火柴人骨架與動作。全部是時間 t 的純函式：同樣的 t 必得同樣的畫面。
(function (root) {
  const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  // 座標以每個人物所在半邊的左緣為 x=0
  const PILE = [285, 1112], VIEW = [330, 905], BOOK = [440, 1108];
  const KEYS = [[0, PILE], [0.12, PILE], [0.36, VIEW], [0.62, VIEW], [0.82, BOOK], [0.87, BOOK], [1, PILE]];
  const PERIOD = { a: 1.7, b: 2.2 }, GRAB = 0.1, DROP = 0.84;

  function handAt(who, t) {
    const p = (t % PERIOD[who]) / PERIOD[who];
    let i = 0; while (p > KEYS[i + 1][0]) i++;
    const [t0, A] = KEYS[i], [t1, B] = KEYS[i + 1], k = smooth((p - t0) / (t1 - t0));
    return { x: A[0] + (B[0] - A[0]) * k, y: A[1] + (B[1] - A[1]) * k, holding: p >= GRAB && p < DROP, p, n: Math.floor(t / PERIOD[who]) };
  }
  // 已放進集郵冊的張數
  const placed = (who, t) => Math.max(0, Math.floor(t / PERIOD[who] + (1 - DROP)));

  // 雙節手臂反向運動學，手肘朝下
  function elbow(s, h, l1, l2) {
    const dx = h[0] - s[0], dy = h[1] - s[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - 0.5);
    const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), b = Math.atan2(dy, dx) + a;
    return [s[0] + l1 * Math.cos(b), s[1] + l1 * Math.sin(b)];
  }
  function pose(who, t, override) {
    const hand = override || handAt(who, t), grip = who === "b" ? 46 : 0; // 郵票鉗的長度
    const h = [hand.x - grip, hand.y - grip * 0.55];
    const lean = 14 + 62 * smooth((h[0] - 230) / 190) + 1.5 * Math.sin(t * 2.4);
    const hip = [125, 1100], sh = [125 + lean, 1100 - Math.sqrt(230 * 230 - lean * lean)];
    const head = [sh[0] + lean * 0.22 + 6, sh[1] - 66];
    return { hand: h, tip: [hand.x, hand.y], holding: hand.holding, n: hand.n, p: hand.p, hip, sh, head, elbow: elbow(sh, h, 165, 160) };
  }
  root.RIG = { smooth, pose, placed, PERIOD, DROP, BOOK, PILE };
})(typeof window !== "undefined" ? window : module.exports);
