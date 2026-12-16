# web3-dev — Web3：從認識到應用開發互動電子書

> 從雜湊與簽名到上線的合約：把「去信任」的保證與它的代價一起講清楚。

## 狀態

- 階段：進行中（引擎完成，內容資料撰寫中）
- 最後更新：2026-12-16

## 目的

- 用四級抽象拆解 Web3：底層驅動器 → 章 → 概念節 → AI 書稿，每節固定六欄。
- 雙鏡頭：A 客觀機制（密碼學保證、共識最終性、激勵與博弈）／B 詮釋與代價（去信任 vs 治理、監管主權、信任如何被重新分配）。
- 互動：Merkle 證明、Gas 成本、最終性三個實驗室，加假設探針模擬器與骨牌鏈。

## 如何執行

```bash
cd D:/qoder_project/book
npm start        # http://localhost:8090/web3-dev/
```

或直接雙擊 `index.html`（離線瀏覽；AI 與存檔需啟動伺服器）。

## 目錄結構

```text
web3-dev/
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
