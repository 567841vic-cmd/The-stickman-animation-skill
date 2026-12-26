// 所有畫面文字與時間（秒）。改文案或節奏只需改這個檔案。
(function (root) {
  const beats = [
    ["hook", 5], ["touch", 4], ["spots", 5], ["look", 3], ["count", 5.5],
    ["price", 6], ["album", 7], ["verdict", 7], ["source", 4.5],
  ];
  const CUES = {}; let t = 0;
  for (const [name, dur] of beats) { CUES[name] = { start: t, end: t + dur }; t += dur; }
  root.SCRIPT = {
    CUES, DURATION: t, FPS: 30,
    topic: "集郵", a: "新手", b: "達人",
    lines: {
      hook: ["集郵＝把郵票放進集郵冊？", "差別在這些小細節"],
      touch: ["徒手拿，手汗會留在票上"],
      spots: ["放久了，可能長出黃斑"],
      look: ["達人還會看「齒孔」"],
      count: ["2 公分內有幾個孔，就是幾度"],
      price: ["同一款郵票，齒度不同"],
      album: ["受潮時，郵票容易黏在紙頁上"],
      source: ["想深入了解？"],
    },
    verdict: [
      ["拿郵票", "用郵票鉗，先洗手"],
      ["看版次", "用量齒尺比對齒度"],
      ["存郵票", "選塑膠片式插票冊"],
      ["選主題", "從自己喜歡的開始"],
    ],
    source: {
      book: "《集郵達人來開課：", book2: "帶你從鑑賞郵票品味世界》",
      by: "王華南 著｜要有光，2013", via: "內容改編自「作家生活誌」書摘",
      note: "動畫為示意，圖案為原創繪製",
    },
  };
})(typeof window !== "undefined" ? window : module.exports);
