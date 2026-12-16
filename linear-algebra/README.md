# linear-algebra — 線性代數互動電子書

> 從幾何直覺走到譜結構：把線性代數當成一門「空間與變換」的語言，而不是公式表。

## 狀態

- 階段：進行中（引擎完成，內容資料撰寫中）
- 最後更新：2026-12-16

## 目的

- 用四級抽象（底層驅動器 → 章 → 概念節 → AI 書稿）拆解線性代數，每節固定六欄講透一個斷裂點。
- 雙鏡頭：A 客觀機制（第一性推導、不變量、結構映射）／B 詮釋與代價（數學認識論、證明 vs 直覺、應用取捨）。
- 互動：矩陣變換、最小平方法、SVD 三個實驗室，加假設探針模擬器與骨牌鏈。

## 如何執行

```bash
cd D:/qoder_project/book
npm start        # http://localhost:8090/linear-algebra/
```

或直接雙擊 `index.html`（離線瀏覽；AI 與存檔需啟動伺服器）。

## 目錄結構

```text
linear-algebra/
├── index.html
├── README.md
├── data/
│   ├── drivers.js               # META + 章 + 底層驅動器
│   ├── nodes-part1.js           # 概念節（六欄）
│   ├── nodes-part2.js
│   ├── timeline-and-cascades.js # 進階軸 + 骨牌鏈
│   ├── simulator.js             # 假設探針模擬器
│   └── labs.js                  # 三個互動實驗室
└── saved/                       # 執行期產生的書稿與筆記
```

## 下一步

1. 內容完成後執行 `npm run verify`，修到 0 ERROR。
2. 在瀏覽器逐一檢查三個實驗室的拖曳與讀數。
