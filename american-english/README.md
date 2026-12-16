# 美式日常英語溝通大全

**狀態：** 內容建置中（引擎已就緒，資料檔由代理撰寫中）

## 目的

把美式日常英語從「背單字＋逐字翻譯」換成「聽得懂語用、講得出文化」。全書用同一套四級骨架（驅動器 → 場景章 → 概念節 → AI 書稿），再加上三個英語專屬能力：

1. **情境對話播放器**：10 個場景 × 3 個變式（共 30 段），可整段朗讀、逐句朗讀、調語速與音色，並可讓 AI 現場組裝新變式。
2. **劃詞朗讀**：選取任何英文即可用瀏覽器語音朗讀（Web Speech API，離線可用）。
3. **劃詞文化解釋**：不給逐字翻譯當答案主體，強制先講語用功能 → 文化背景與預設 → 聯想發散 → 中文母語者的陷阱 → 什麼時候不要用 → 一句話記憶法，翻譯只放最後一段並標出「字面 vs 實際語用」。解釋會存進詞彙本，下次點同一個詞直接看快取。

## 如何執行

```
cd D:\qoder_project\book
npm start            # 或 node server.js，預設 http://localhost:8090
```

開 `http://localhost:8090/american-english/index.html`。不開服務也能雙擊 `index.html` 離線閱讀、朗讀、檢索、筆記；只有「AI 文化解釋／AI 生成變式／落盤保存」需要服務與金鑰（見根目錄 `.env.example`）。

## 目錄結構

```
american-english/
  index.html
  README.md
  data/
    drivers.js                 META + 10 個場景章 + 7 個驅動器
    nodes-part1.js             d1–d5 的 25 個概念節
    nodes-part2.js             d6–d10 的 25 個概念節
    timeline-and-cascades.js   4 個階段 + 5 條骨牌鏈
    simulator.js               語域／直接度探針模擬器
    labs.js                    3 個互動實驗室
    dialogues.js               d1–d5 的 15 段情境對話
    dialogues-part2.js         d6–d10 的 15 段情境對話
```

## 驗收

```
node tools/verify.mjs american-english     # 0 ERROR
```

## 下一步

- 內容代理完成後跑驗證，並在瀏覽器實測朗讀、劃詞文化解釋與 AI 生成變式。
- 語音品質取決於系統是否安裝英文語音包；無語音時播放器會顯示「未偵測到英文語音」，其餘功能不受影響。
