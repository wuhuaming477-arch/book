window.BOOK = window.BOOK || {};

/* 《多智能體工程》假設探針模擬器：四個假設 → 四種終局 */

(function () {
  'use strict';

  function clamp01(v, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0, Math.min(1, n / 100));
  }

  // 線性爬升：x 從 a 到 b 對應 0 → 1
  function hi(x, a, b) {
    return Math.max(0, Math.min(1, (x - a) / (b - a)));
  }

  // 鐘形：以 c 為中心、w 為寬度的偏好
  function bell(x, c, w) {
    return Math.exp(-Math.pow((x - c) / w, 2));
  }

  window.BOOK.SIM = {
    intro:
      '拖動四個假設，看一個多 Agent 專案會收斂到哪一種終局。這不是預測，而是讓你看清：哪一個變數移動時，結論會跟著翻轉。',
    note:
      '分數由權重函式計算後歸一化；重點不是哪個終局「正確」，而是問：你的專案目前落在哪一格？要移動到哪一格，代價由誰承擔？',
    sliders: [
      {
        id: 's1',
        name: '自治程度',
        shortName: '自治',
        hint: 'Agent 可自行決定的事項範圍：0 = 每一步都要人批准，100 = 自行分解、執行、仲裁與重規劃。',
        default: 50,
      },
      {
        id: 's2',
        name: '驗證強度',
        shortName: '驗證',
        hint: '驗收與審查的獨立性與密度：0 = 幾乎不驗，100 = 可執行驗收、獨立審查與基準全部到位。',
        default: 50,
      },
      {
        id: 's3',
        name: '上下文共享度',
        shortName: '共享',
        hint: 'Agent 之間能互相看見多少狀態：0 = 嚴格點對點交接，100 = 全域黑板全部可讀寫。',
        default: 50,
      },
      {
        id: 's4',
        name: '預算約束',
        shortName: '預算',
        hint: '可用的 token 與時間預算：0 = 極度吃緊必須取捨，100 = 幾乎不需考慮成本。',
        default: 50,
      },
    ],
    attractors: [
      {
        id: 'a1',
        name: '人主導的流水線',
        color: '#38bdf8',
        form: 'Agent 只做被明確指派的步驟，人類負責切分、判斷與放行；流程是一條固定的管線。',
        legitimacy:
          '成立條件：任務耦合度高、驗收標準模糊、或錯誤代價高到必須人審；此時把判斷留在人手上是理性的選擇。',
        agency: '個體處境：執行者保有完整判斷權，但速度受人類審查吞吐限制；決策集中在少數人，資訊透明但進度慢。',
      },
      {
        id: 'a2',
        name: '自治 Agent 集群',
        color: '#a78bfa',
        form: '多個 Agent 自行分解、競標、交接與合併，人類只在例外時介入；系統以協議而非指示運作。',
        legitimacy:
          '成立條件：任務可並行、產物可獨立驗證、錯誤可被自動檢出且代價可控；預算與算力也必須撐得住。',
        agency: '個體處境：人類從「做」退到「管」，但也失去對細節的掌握；少數人設計規則，多數人成為規則的執行端。',
      },
      {
        id: 'a3',
        name: '受治理的混合組織',
        color: '#34d399',
        form: '自治執行加上結構化驗證與明確簽字：Agent 自主運作，但契約、驗收、權限與簽字都由人定義並可稽核。',
        legitimacy:
          '成立條件：驗證強度與自治程度同步提升，且責任歸屬明文規定；需要前期投入契約、基準與追蹤建設。',
        agency: '個體處境：審查與簽字成為高負荷職位；權力集中在流程設計者與簽字者，但這份權力伴隨明確的責任。',
      },
      {
        id: 'a4',
        name: '失控的自動化',
        color: '#f43f5e',
        form: '自治高而驗證低、共享廣而預算緊：系統以速度換取覆蓋，錯誤在鏈上放大，責任無人認領。',
        legitimacy:
          '成立條件：幾乎只在「先跑起來再說」的壓力下出現；短期產出可觀，代價在事故後才一次結算。',
        agency: '個體處境：沒有人知道全貌，也沒有人能簽字；出事時責任被稀釋到流程，最後由使用者或基層承擔。',
      },
    ],
    presets: [
      { name: '大型單體重構', values: { s1: 35, s2: 75, s3: 45, s4: 60 } },
      { name: '跨團隊遷移專案', values: { s1: 55, s2: 65, s3: 70, s4: 45 } },
      { name: '7×24 運維值守', values: { s1: 80, s2: 55, s3: 65, s4: 55 } },
      { name: '創業團隊全自動化', values: { s1: 90, s2: 25, s3: 80, s4: 30 } },
    ],
    weights: function (values) {
      const v = values || {};
      const A = clamp01(v.s1, 50); // 自治
      const V = clamp01(v.s2, 50); // 驗證
      const C = clamp01(v.s3, 50); // 共享
      const B = clamp01(v.s4, 50); // 預算

      // a1 人主導流水線：自治低、共享低、預算寬鬆
      const lowAuto = 1 - hi(A, 0.25, 0.65);
      const lowShare = 1 - hi(C, 0.25, 0.75);
      const looseBudget = bell(B, 0.7, 0.4);
      const a1 = 55 * lowAuto * (0.5 + 0.5 * lowShare) + 14 * lowShare * lowAuto + 6 * looseBudget;

      // a2 自治集群：自治高、共享高、預算足、驗證中高
      const highAuto = hi(A, 0.45, 0.85);
      const highShare = hi(C, 0.4, 0.85);
      const enoughBudget = hi(B, 0.3, 0.75);
      const enoughVerify = hi(V, 0.3, 0.7);
      const a2 =
        55 * highAuto * highShare * (0.35 + 0.65 * enoughBudget) * (0.4 + 0.6 * enoughVerify) +
        12 * highAuto * enoughVerify +
        6;

      // a3 受治理混合：自治中高、驗證高、共享中、預算中
      const midAuto = bell(A, 0.6, 0.25);
      const strongVerify = hi(V, 0.45, 0.85);
      const midShare = bell(C, 0.5, 0.35);
      const midBudget = bell(B, 0.55, 0.4);
      const a3 =
        52 * midAuto * strongVerify * (0.5 + 0.5 * midShare) * (0.5 + 0.5 * midBudget) +
        20 * strongVerify * (0.35 + 0.65 * midAuto) +
        5;

      // a4 失控：自治高、驗證低、共享高、預算緊
      const runAuto = hi(A, 0.5, 0.9);
      const weakVerify = 1 - hi(V, 0.2, 0.65);
      const wideShare = hi(C, 0.35, 0.85);
      const tightBudget = 1 - hi(B, 0.15, 0.7);
      const a4 =
        55 * runAuto * weakVerify * (0.4 + 0.6 * wideShare) * (0.45 + 0.55 * tightBudget) +
        10 * runAuto * weakVerify +
        3;

      return { a1: a1, a2: a2, a3: a3, a4: a4 };
    },
  };
})();
