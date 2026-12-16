# llm-foundations — AI 大模型互動電子書

> 從「下一個詞的機率」到會推理的模型：把大模型的內部機制與它的能力邊界一起講清楚。

## 狀態

- 階段：進行中（引擎完成，內容資料撰寫中）
- 最後更新：2026-12-16

## 目的

- 用四級抽象拆解大模型：底層驅動器 → 章 → 概念節 → AI 書稿，每節固定六欄。
- 雙鏡頭：A 客觀機制（注意力、規模律、優化與對齊的因果鏈）／B 詮釋與代價（理解 vs 統計鸚鵡、對齊與權力、能耗與資料來源）。
- 互動：注意力權重、採樣溫度、規模律三個實驗室，加假設探針模擬器與骨牌鏈。

## 如何執行

```bash
cd D:/qoder_project/book
npm start        # http://localhost:8090/llm-foundations/
```

或直接雙擊 `index.html`（離線瀏覽；AI 與存檔需啟動伺服器）。

## 目錄結構

```text
llm-foundations/
├── index.html
├── README.md
├── data/
│   ├── drivers.js
│   ├── nodes-part1.js
│   ├── nodes-part2.js
│   ├── timeline-and-cascades.js
│   ├── simulator.js
│   └── labs.js
└── saved/
```

## 下一步

1. 內容完成後執行 `npm run verify`，修到 0 ERROR。
2. 在瀏覽器逐一檢查三個實驗室的拖曳與讀數。
