# ai-applications — AI 應用互動電子書

> 從模型到產品：RAG、工具呼叫、代理流程、評估與成本，一條從原型到可上線的路徑。

## 狀態

- 階段：進行中（引擎完成，內容資料撰寫中）
- 最後更新：2026-12-16

## 目的

- 用四級抽象拆解 AI 應用工程：底層驅動器 → 章 → 概念節 → AI 書稿，每節固定六欄。
- 雙鏡頭：A 客觀機制（檢索、路由、門檻與回饋迴路）／B 詮釋與代價（可靠性與責任、使用者信任、資料與隱私）。
- 互動：RAG 檢索、路由決策、信心門檻三個實驗室，加假設探針模擬器與骨牌鏈。

## 如何執行

```bash
cd D:/qoder_project/book
npm start        # http://localhost:8090/ai-applications/
```

或直接雙擊 `index.html`（離線瀏覽；AI 與存檔需啟動伺服器）。

## 目錄結構

```text
ai-applications/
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
