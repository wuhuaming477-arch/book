# multi-agent-megaprojects — 多 agent 超大型複雜專案互動電子書

> 當專案大到一個人記不住全貌：怎麼拆解、交給多個 agent 協作、怎麼控制上下文與錯誤擴散。

## 狀態

- 階段：進行中（引擎完成，內容資料撰寫中）
- 最後更新：2026-12-16

## 目的

- 用四級抽象拆解多 agent 協作的超大型專案：底層驅動器 → 章 → 概念節 → AI 書稿，每節固定六欄。
- 雙鏡頭：A 客觀機制（任務分解、依賴排程、上下文預算、錯誤傳播）／B 詮釋與代價（責任歸屬、協調成本、誰被取代）。
- 互動：關鍵路徑、上下文預算、錯誤級聯三個實驗室，加假設探針模擬器與骨牌鏈。

## 如何執行

```bash
cd D:/qoder_project/book
npm start        # http://localhost:8090/multi-agent-megaprojects/
```

或直接雙擊 `index.html`（離線瀏覽；AI 與存檔需啟動伺服器）。

## 目錄結構

```text
multi-agent-megaprojects/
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
