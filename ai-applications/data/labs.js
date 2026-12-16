window.BOOK = window.BOOK || {};

/* 《AI 應用工程：從提示到系統》— 互動實驗室（純前端、確定性、無外部依賴） */

(function () {
  'use strict';

  /* ---------- 共用繪圖小工具 ---------- */
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    var t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
    return t + '…';
  }

  function makeRng(seed) {
    var s = seed % 4294967296;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  var FONT = '"Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif';
  var MONO = '"Cascadia Mono", Consolas, "SF Mono", Menlo, monospace';

  /* =====================================================================
   * 實驗室一：檢索與切分模擬（對應 n2-4 混合檢索與重排）
   * ===================================================================== */
  var SENTENCES = [
    '本說明適用於雲棧企業方案，文件版本為 2026 年 3 月修訂。',
    '企業方案提供每位使用者 5 TB 的儲存空間，單一檔案上限為 50 GB。',
    '系統每日凌晨進行一次增量備份，備份保留 30 天。',
    '企業客戶可於訂閱後 14 天內申請退費，超過 14 天則不予退款。',
    '退費將於申請核准後 7 個工作天內匯回原付款帳戶。',
    '年繳客戶若於中途取消，已使用月份按原價計算，差額不退。',
    '資料外洩事件發生後，本公司將於 72 小時內通知客戶並提供事件報告。',
    '單一事件的賠償上限為該客戶過去 12 個月已付費用的總額。',
    '服務水準目標為每月 99.9% 可用性，未達標時按停機時數折抵下期費用。',
    '客戶可隨時匯出全部資料，匯出格式為 CSV 與 Parquet 兩種。',
    '匯出申請提交後，系統將於 24 小時內產生下載連結，連結有效 7 天。',
    '所有資料於傳輸與儲存時皆以 AES-256 加密，金鑰由客戶自行管理。',
    '企業方案支援 SAML 單一登入與角色權限控管，可設定到資料夾層級。',
    '技術支援服務時間為週一至週五 09:00 至 18:00，緊急事件另提供 24 小時專線。',
    '一般問題的首次回覆時間為 4 個工作小時內。',
    '本方案不包含客製化開發，客製化需求需另簽專案合約。',
  ];

  var QUESTIONS = [
    {
      q: '企業方案可以退費嗎？期限多久？',
      gold: [3, 4],
      kw: ['退費', '14 天', '工作天'],
    },
    {
      q: '資料外洩時多久通知？賠償上限多少？',
      gold: [6, 7],
      kw: ['外洩', '72 小時', '賠償上限'],
    },
    {
      q: '匯出資料要多久？格式是什麼？',
      gold: [9, 10],
      kw: ['匯出', 'CSV', '24 小時'],
    },
  ];

  function bigrams(text) {
    var clean = text.replace(/[\s，。、；：？！「」（）()]/g, '');
    var out = [];
    for (var i = 0; i < clean.length - 1; i++) out.push(clean.slice(i, i + 2));
    return out;
  }

  function countHits(text, list) {
    var hit = 0;
    for (var i = 0; i < list.length; i++) if (text.indexOf(list[i]) >= 0) hit++;
    return hit;
  }

  function labRag(body, kit) {
    var N = SENTENCES.length;
    var TOP_K = 2;
    var qIndex = 0;

    var W = Math.max(320, Math.min(880, body.clientWidth || 720));
    var cols = W >= 700 ? 4 : W >= 480 ? 3 : 2;
    var rows = Math.ceil(N / cols);
    var gap = 8;
    var cellH = 46;
    var headH = 58;
    var legendH = 36;
    var H = headH + rows * (cellH + gap) + legendH;
    var cv = kit.canvas(W, H);
    var ctx = cv.ctx;

    var cellW = (W - 24 - (cols - 1) * gap) / cols;
    var cells = [];
    for (var i = 0; i < N; i++) {
      var r = Math.floor(i / cols);
      var c = i % cols;
      cells.push({ x: 12 + c * (cellW + gap), y: headH + r * (cellH + gap), w: cellW, h: cellH });
    }

    var statRecall = kit.stat('召回率', '—');
    var statPrec = kit.stat('精確率', '—');
    var statTok = kit.stat('上下文 token 估算', '—');
    var statHit = kit.stat('命中關鍵句', '—');

    function buildChunks(size, overlap) {
      var step = Math.max(1, size - overlap);
      var out = [];
      for (var s = 0; s < N; s += step) {
        var end = Math.min(N, s + size);
        out.push({ start: s, end: end, text: SENTENCES.slice(s, end).join('') });
        if (end >= N) break;
      }
      return out;
    }

    function retrieve(chunks, q, rerank) {
      var qb = bigrams(q.q);
      var scored = chunks.map(function (chunk, idx) {
        var base = countHits(chunk.text, qb);
        var bonus = rerank ? countHits(chunk.text, q.kw) * 3 : 0;
        return { idx: idx, chunk: chunk, score: base + bonus };
      });
      scored.sort(function (a, b) {
        return b.score - a.score || a.idx - b.idx;
      });
      return scored.slice(0, TOP_K);
    }

    function draw() {
      var size = sSize.get();
      var overlap = sOverlap.get();
      var rerank = sRerank.get() >= 1;
      var q = QUESTIONS[qIndex];
      var chunks = buildChunks(size, overlap);
      var picked = retrieve(chunks, q, rerank);

      var sel = {};
      picked.forEach(function (p, order) {
        for (var k = p.chunk.start; k < p.chunk.end; k++) sel[k] = order + 1;
      });
      var goldSet = {};
      q.gold.forEach(function (g) {
        goldSet[g] = true;
      });

      var goldHit = 0;
      q.gold.forEach(function (g) {
        if (sel[g] != null) goldHit++;
      });
      var selCount = Object.keys(sel).length;
      var recall = q.gold.length ? goldHit / q.gold.length : 0;
      var precision = selCount ? goldHit / selCount : 0;
      var chars = 0;
      picked.forEach(function (p) {
        chars += p.chunk.text.length;
      });
      var tokens = Math.round(chars * 1.2);

      statRecall.set(Math.round(recall * 100) + '%');
      statPrec.set(Math.round(precision * 100) + '%');
      statTok.set(String(tokens));
      statHit.set(goldHit + ' / ' + q.gold.length);

      var accent = kit.cssVar('--accent');
      var textCol = kit.cssVar('--text');
      var muted = kit.cssVar('--muted');
      var border = kit.cssVar('--border');
      var good = kit.cssVar('--paradigm');
      var bad = kit.cssVar('--critical');
      var warn = kit.cssVar('--high');

      ctx.clearRect(0, 0, W, H);

      // 標題列：目前問題與檢索設定
      ctx.font = '600 13px ' + FONT;
      ctx.fillStyle = textCol;
      ctx.textBaseline = 'middle';
      ctx.fillText(fitText(ctx, '問題 ' + (qIndex + 1) + '：' + q.q, W - 24), 12, 18);

      ctx.font = '11px ' + FONT;
      ctx.fillStyle = muted;
      var sub =
        '切分 ' + size + ' 句／重疊 ' + overlap + ' 句／' + (rerank ? '關鍵詞重排：開' : '關鍵詞重排：關') +
        '　→　共 ' + chunks.length + ' 塊，召回前 ' + picked.length + ' 塊';
      ctx.fillText(fitText(ctx, sub, W - 24), 12, 40);

      // 句子格
      for (var idx = 0; idx < N; idx++) {
        var cell = cells[idx];
        var isSel = sel[idx] != null;
        var isGold = goldSet[idx] === true;
        var fill = 'transparent';
        var stroke = border;
        var lineW = 1;
        if (isGold && isSel) {
          fill = 'rgba(52, 211, 153, 0.20)';
          stroke = good;
          lineW = 2;
        } else if (isGold && !isSel) {
          fill = 'rgba(244, 63, 94, 0.14)';
          stroke = bad;
          lineW = 2;
        } else if (isSel) {
          fill = 'rgba(56, 189, 248, 0.16)';
          stroke = accent;
          lineW = 1.5;
        }
        roundRect(ctx, cell.x, cell.y, cell.w, cell.h, 8);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = lineW;
        ctx.strokeStyle = stroke;
        ctx.stroke();

        ctx.font = '10px ' + MONO;
        ctx.fillStyle = isGold ? (isSel ? good : bad) : muted;
        ctx.textBaseline = 'top';
        ctx.fillText('S' + (idx + 1) + (isSel ? ' · 塊' + sel[idx] : ''), cell.x + 8, cell.y + 7);

        ctx.font = '11px ' + FONT;
        ctx.fillStyle = isSel || isGold ? textCol : muted;
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(fitText(ctx, SENTENCES[idx], cell.w - 16), cell.x + 8, cell.y + cell.h - 12);
      }

      // 圖例
      var ly = H - legendH + 14;
      var lx = 12;
      var legend = [
        { c: good, label: '關鍵句且已召回' },
        { c: bad, label: '關鍵句但漏掉' },
        { c: accent, label: '被召回但非關鍵句' },
        { c: warn, label: '重排加權（開啟時）' },
      ];
      ctx.font = '11px ' + FONT;
      ctx.textBaseline = 'middle';
      legend.forEach(function (item) {
        ctx.fillStyle = item.c;
        ctx.fillRect(lx, ly - 4, 10, 10);
        ctx.fillStyle = muted;
        ctx.fillText(item.label, lx + 14, ly);
        lx += 20 + ctx.measureText(item.label).width;
      });
    }

    var sSize = kit.slider({
      label: '切分大小（句數）',
      min: 1,
      max: 6,
      step: 1,
      value: 2,
      unit: ' 句',
      hint: '每個塊包含幾句。切太小會斷掉脈絡，切太大會稀釋訊號並灌滿上下文。',
      onInput: function () {
        draw();
      },
    });
    var sOverlap = kit.slider({
      label: '重疊（句數）',
      min: 0,
      max: 3,
      step: 1,
      value: 0,
      unit: ' 句',
      hint: '相鄰塊重複的句數，用來避免答案與前提被切到兩個塊裡。',
      onInput: function () {
        draw();
      },
    });
    var sRerank = kit.slider({
      label: '關鍵詞重排',
      min: 0,
      max: 1,
      step: 1,
      value: 1,
      unit: '',
      hint: '0 ＝只用向量相似度排序；1 ＝額外用關鍵詞命中做重排（每命中一個關鍵詞加權）。',
      onInput: function () {
        draw();
      },
    });

    QUESTIONS.forEach(function (item, idx) {
      kit.button('問題 ' + (idx + 1), function () {
        qIndex = idx;
        draw();
      });
    });

    kit.note(
      '該觀察什麼：切分設為 1 句時精確率最高、token 最省，但只要答案需要兩句互補的資訊就會漏；切分設為 4 句以上時召回率容易滿分，代價是精確率與 token 雙雙變差。把「關鍵詞重排」關掉，你會看到只靠相似度時，含「企業方案」字樣卻與退費無關的段落會排到真正含答案的段落前面，召回率可能直接掉到 0%——這正是重排存在的理由。'
    );

    draw();
  }

  /* =====================================================================
   * 實驗室二：模型路由與成本（對應 n6-3 模型路由與大小搭配）
   * ===================================================================== */
  var TASKS = (function () {
    var rnd = makeRng(20260316);
    var out = [];
    for (var i = 0; i < 100; i++) {
      var kind = i < 60 ? 0 : i < 90 ? 1 : 2; // 0 簡單 / 1 中等 / 2 困難
      var d = kind === 0 ? 8 + rnd() * 27 : kind === 1 ? 40 + rnd() * 30 : 74 + rnd() * 24;
      out.push({
        kind: kind,
        d: Math.round(d),
        inTok: Math.round(500 + rnd() * 1900),
        outTok: Math.round(80 + rnd() * 420),
      });
    }
    return out;
  })();

  function qualitySmall(d) {
    return Math.max(5, Math.min(98, 96 - d * 0.78));
  }
  function qualityBig(d) {
    return Math.max(40, Math.min(98, 97 - d * 0.2));
  }
  function latencySmall(tok) {
    return 0.28 + tok / 3200;
  }
  function latencyBig(tok) {
    return 0.95 + tok / 1100;
  }

  function labRouting(body, kit) {
    var W = Math.max(320, Math.min(880, body.clientWidth || 720));
    var H = 300;
    var cv = kit.canvas(W, H);
    var ctx = cv.ctx;

    var statCost = kit.stat('總成本（100 筆）', '—');
    var statQuality = kit.stat('品質分數', '—');
    var statLatency = kit.stat('平均延遲', '—');
    var statShare = kit.stat('送小模型比例', '—');

    var BINS = 10;
    var binCount = [];
    var binSum = [];
    for (var b = 0; b < BINS; b++) {
      binCount.push(0);
      binSum.push(0);
    }
    TASKS.forEach(function (t) {
      var idx = Math.min(BINS - 1, Math.floor(t.d / 10));
      binCount[idx]++;
      binSum[idx] += t.d;
    });
    var maxCount = Math.max.apply(null, binCount);

    function evaluate(threshold, priceS, priceB) {
      var cost = 0;
      var q = 0;
      var lat = 0;
      var small = 0;
      var costS = 0;
      var costB = 0;
      TASKS.forEach(function (t) {
        var effTok = t.inTok + t.outTok * 3; // 輸出 token 以三倍計價
        var useSmall = t.d < threshold;
        if (useSmall) {
          small++;
          cost += (effTok / 1000) * priceS;
          costS += (effTok / 1000) * priceS;
          q += qualitySmall(t.d);
          lat += latencySmall(t.inTok + t.outTok);
        } else {
          cost += (effTok / 1000) * priceB;
          costB += (effTok / 1000) * priceB;
          q += qualityBig(t.d);
          lat += latencyBig(t.inTok + t.outTok);
        }
      });
      var n = TASKS.length;
      return {
        cost: cost,
        quality: q / n,
        latency: lat / n,
        share: small / n,
        costS: costS,
        costB: costB,
      };
    }

    function draw() {
      var threshold = sThreshold.get();
      var priceS = sPriceS.get();
      var priceB = sPriceB.get();
      var res = evaluate(threshold, priceS, priceB);

      statCost.set('US$ ' + res.cost.toFixed(1));
      statQuality.set(res.quality.toFixed(1));
      statLatency.set(res.latency.toFixed(2) + ' 秒');
      statShare.set(Math.round(res.share * 100) + '%');

      var accent = kit.cssVar('--accent');
      var textCol = kit.cssVar('--text');
      var muted = kit.cssVar('--muted');
      var border = kit.cssVar('--border');
      var good = kit.cssVar('--paradigm');
      var warn = kit.cssVar('--high');
      var bad = kit.cssVar('--critical');

      ctx.clearRect(0, 0, W, H);

      var padL = 34;
      var padR = 14;
      var chartTop = 34;
      var chartH = 150;
      var chartW = W - padL - padR;
      var baseY = chartTop + chartH;

      ctx.font = '600 12px ' + FONT;
      ctx.fillStyle = textCol;
      ctx.textBaseline = 'middle';
      ctx.fillText(fitText(ctx, '任務難度分布（100 筆）與路由結果', W - 24), 12, 16);

      // 長條
      var bw = chartW / BINS;
      for (var i = 0; i < BINS; i++) {
        var mean = binCount[i] ? binSum[i] / binCount[i] : i * 10 + 5;
        var toSmall = mean < threshold;
        var h = (binCount[i] / maxCount) * (chartH - 10);
        var x = padL + i * bw + 4;
        var y = baseY - h;
        ctx.fillStyle = toSmall ? good : warn;
        ctx.globalAlpha = 0.85;
        roundRect(ctx, x, y, bw - 8, Math.max(2, h), 4);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.font = '10px ' + MONO;
        ctx.fillStyle = muted;
        ctx.textBaseline = 'top';
        ctx.fillText(String(i * 10), x, baseY + 6);
      }

      // 軸線
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, baseY);
      ctx.lineTo(padL + chartW, baseY);
      ctx.stroke();

      // 閾值線
      var tx = padL + (threshold / 100) * chartW;
      ctx.strokeStyle = bad;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(tx, chartTop - 6);
      ctx.lineTo(tx, baseY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '10px ' + MONO;
      ctx.fillStyle = bad;
      ctx.textBaseline = 'bottom';
      ctx.fillText('閾值 ' + threshold, Math.min(W - 60, Math.max(padL, tx - 22)), chartTop - 8);

      // 成本組成
      var barY = baseY + 34;
      var barH = 16;
      var total = res.costS + res.costB || 1;
      var wS = (res.costS / total) * chartW;
      ctx.fillStyle = good;
      roundRect(ctx, padL, barY, Math.max(2, wS), barH, 4);
      ctx.fill();
      ctx.fillStyle = warn;
      roundRect(ctx, padL + wS, barY, Math.max(2, chartW - wS), barH, 4);
      ctx.fill();

      ctx.font = '11px ' + FONT;
      ctx.fillStyle = muted;
      ctx.textBaseline = 'top';
      ctx.fillText(
        fitText(
          ctx,
          '成本組成：小模型 US$ ' + res.costS.toFixed(1) + '（' + Math.round((res.costS / total) * 100) + '%）　大模型 US$ ' +
            res.costB.toFixed(1) + '（' + Math.round((res.costB / total) * 100) + '%）',
          W - 24
        ),
        12,
        barY + barH + 8
      );

      ctx.fillStyle = accent;
      ctx.font = '11px ' + FONT;
      ctx.fillText(
        fitText(ctx, '綠＝送小模型　橘＝送大模型　紅虛線＝路由閾值', W - 24),
        12,
        barY + barH + 26
      );
    }

    var sThreshold = kit.slider({
      label: '路由閾值（難度分數）',
      min: 0,
      max: 100,
      step: 1,
      value: 45,
      unit: '',
      hint: '難度低於此值的請求送小模型，其餘送大模型。',
      onInput: function () {
        draw();
      },
    });
    var sPriceS = kit.slider({
      label: '小模型單價（US$／千 token）',
      min: 0.05,
      max: 1.5,
      step: 0.05,
      value: 0.3,
      unit: '',
      hint: '預設 0.3。輸出 token 以三倍計價，反映真實的輸出溢價。',
      onInput: function () {
        draw();
      },
    });
    var sPriceB = kit.slider({
      label: '大模型單價（US$／千 token）',
      min: 1,
      max: 20,
      step: 0.5,
      value: 6,
      unit: '',
      hint: '預設 6。單價差距越大，路由能省下的錢越多。',
      onInput: function () {
        draw();
      },
    });

    kit.note(
      '該觀察什麼：把閾值一路調高，小模型比例上升、總成本快速下降，但品質分數也會跟著掉——難題被送進小模型就是這樣發生的。試著先定一個品質底線（例如 85 分），再找出在這個底線下成本最低的閾值；接著把大模型單價調低，你會看到路由的收益跟著縮小，這提醒你路由的價值取決於價差，而不是取決於技術本身。'
    );

    draw();
  }

  /* =====================================================================
   * 實驗室三：閾值與混淆矩陣（對應 n8-2 置信度與不確定性展示）
   * ===================================================================== */
  var SAMPLES = (function () {
    var rnd = makeRng(987654321);
    var out = [];
    for (var i = 0; i < 72; i++) {
      var conf = Math.round(rnd() * 100);
      var pCorrect = 0.32 + (conf / 100) * 0.62;
      out.push({ conf: conf, correct: rnd() < pCorrect });
    }
    return out;
  })();

  function confusionAt(t) {
    var tp = 0;
    var fp = 0;
    var fn = 0;
    var tn = 0;
    for (var i = 0; i < SAMPLES.length; i++) {
      var s = SAMPLES[i];
      var flagged = s.conf < t; // 信心低於門檻 → 標記為需要人工複核
      if (flagged && !s.correct) tp++;
      else if (flagged && s.correct) fp++;
      else if (!flagged && !s.correct) fn++;
      else tn++;
    }
    var precision = tp + fp ? tp / (tp + fp) : 0;
    var recall = tp + fn ? tp / (tp + fn) : 0;
    var f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
    return { tp: tp, fp: fp, fn: fn, tn: tn, precision: precision, recall: recall, f1: f1 };
  }

  function labThreshold(body, kit) {
    var W = Math.max(320, Math.min(880, body.clientWidth || 720));
    var H = 340;
    var cv = kit.canvas(W, H);
    var ctx = cv.ctx;

    var statTP = kit.stat('TP 正確攔截', '—');
    var statFP = kit.stat('FP 誤報', '—');
    var statFN = kit.stat('FN 漏報', '—');
    var statTN = kit.stat('TN 正確放行', '—');
    var statP = kit.stat('精確率', '—');
    var statR = kit.stat('召回率', '—');
    var statCost = kit.stat('總代價', '—');

    var curve = [];
    var maxLoss = 0;
    for (var t = 0; t <= 100; t++) {
      var c = confusionAt(t);
      curve.push(c);
    }

    function draw() {
      var threshold = sThreshold.get();
      var ratio = sRatio.get();

      var losses = curve.map(function (c) {
        return c.fp * 1 + c.fn * ratio;
      });
      maxLoss = Math.max.apply(null, losses);
      var cur = confusionAt(threshold);
      var curLoss = cur.fp * 1 + cur.fn * ratio;
      var bestIdx = 0;
      for (var i = 1; i < losses.length; i++) if (losses[i] < losses[bestIdx]) bestIdx = i;

      statTP.set(String(cur.tp));
      statFP.set(String(cur.fp));
      statFN.set(String(cur.fn));
      statTN.set(String(cur.tn));
      statP.set(Math.round(cur.precision * 100) + '%');
      statR.set(Math.round(cur.recall * 100) + '%');
      statCost.set(String(curLoss) + ' 單位');

      var accent = kit.cssVar('--accent');
      var textCol = kit.cssVar('--text');
      var muted = kit.cssVar('--muted');
      var border = kit.cssVar('--border');
      var good = kit.cssVar('--paradigm');
      var warn = kit.cssVar('--high');
      var bad = kit.cssVar('--critical');

      ctx.clearRect(0, 0, W, H);

      var padL = 36;
      var padR = 14;
      var top = 32;
      var chartH = 168;
      var chartW = W - padL - padR;
      var baseY = top + chartH;

      ctx.font = '600 12px ' + FONT;
      ctx.fillStyle = textCol;
      ctx.textBaseline = 'middle';
      ctx.fillText(fitText(ctx, '精確率／召回率／F1 與總代價（72 筆樣本）', W - 24), 12, 16);

      // 格線
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      for (var g = 0; g <= 4; g++) {
        var gy = baseY - (g / 4) * chartH;
        ctx.beginPath();
        ctx.moveTo(padL, gy);
        ctx.lineTo(padL + chartW, gy);
        ctx.stroke();
        ctx.font = '10px ' + MONO;
        ctx.fillStyle = muted;
        ctx.textBaseline = 'middle';
        ctx.fillText(String(g * 25), 6, gy);
      }

      function plot(getter, color, dashed, scale) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        if (dashed) ctx.setLineDash([5, 4]);
        ctx.beginPath();
        for (var x = 0; x <= 100; x++) {
          var v = getter(curve[x], losses[x]) * scale;
          var px = padL + (x / 100) * chartW;
          var py = baseY - Math.max(0, Math.min(1, v)) * chartH;
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      plot(function (c) { return c.precision; }, accent, false, 1);
      plot(function (c) { return c.recall; }, good, false, 1);
      plot(function (c) { return c.f1; }, warn, false, 1);
      plot(function (c, loss) { return maxLoss ? loss / maxLoss : 0; }, bad, true, 1);

      // 目前門檻
      var tx = padL + (threshold / 100) * chartW;
      ctx.strokeStyle = textCol;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(tx, top - 4);
      ctx.lineTo(tx, baseY);
      ctx.stroke();

      // 最低代價點
      var bx = padL + (bestIdx / 100) * chartW;
      ctx.fillStyle = bad;
      ctx.beginPath();
      ctx.arc(bx, baseY - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '10px ' + MONO;
      ctx.textBaseline = 'bottom';
      ctx.fillText('代價最低 ' + bestIdx, Math.min(W - 78, Math.max(padL, bx - 30)), baseY - 10);

      // 圖例
      ctx.font = '11px ' + FONT;
      ctx.textBaseline = 'top';
      var ly = baseY + 8;
      var lx = padL;
      [
        { c: accent, label: '精確率' },
        { c: good, label: '召回率' },
        { c: warn, label: 'F1' },
        { c: bad, label: '總代價（虛線，已正規化）' },
      ].forEach(function (item) {
        ctx.fillStyle = item.c;
        ctx.fillRect(lx, ly + 3, 10, 3);
        ctx.fillStyle = muted;
        ctx.fillText(item.label, lx + 14, ly);
        lx += 22 + ctx.measureText(item.label).width;
      });

      // 混淆矩陣
      var mTop = baseY + 34;
      var cellW = Math.min(150, (W - padL - padR) / 2 - 8);
      var cellH = 30;
      var mLeft = padL;
      var cells = [
        { x: mLeft, y: mTop, v: cur.tp, label: 'TP 正確攔截', c: good },
        { x: mLeft + cellW + 8, y: mTop, v: cur.fp, label: 'FP 誤報', c: warn },
        { x: mLeft, y: mTop + cellH + 8, v: cur.fn, label: 'FN 漏報', c: bad },
        { x: mLeft + cellW + 8, y: mTop + cellH + 8, v: cur.tn, label: 'TN 正確放行', c: muted },
      ];
      cells.forEach(function (cell) {
        roundRect(ctx, cell.x, cell.y, cellW, cellH, 6);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.10)';
        ctx.fill();
        ctx.strokeStyle = cell.c;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.font = '600 13px ' + MONO;
        ctx.fillStyle = cell.c;
        ctx.textBaseline = 'middle';
        ctx.fillText(String(cell.v), cell.x + 10, cell.y + cellH / 2);
        ctx.font = '11px ' + FONT;
        ctx.fillStyle = muted;
        ctx.fillText(fitText(ctx, cell.label, cellW - 44), cell.x + 34, cell.y + cellH / 2);
      });

      ctx.font = '11px ' + FONT;
      ctx.fillStyle = muted;
      ctx.textBaseline = 'middle';
      ctx.fillText(
        fitText(ctx, '目前門檻 ' + threshold + '　漏報代價：誤報代價 = ' + ratio + ' : 1　總代價 ' + curLoss, W - 24),
        12,
        H - 14
      );
    }

    var sThreshold = kit.slider({
      label: '分類閾值（信心低於此值就送人工複核）',
      min: 0,
      max: 100,
      step: 1,
      value: 40,
      unit: '',
      hint: '門檻越高，越多答案被標記為需要複核：召回率上升、精確率下降。',
      onInput: function () {
        draw();
      },
    });
    var sRatio = kit.slider({
      label: '漏報代價：誤報代價',
      min: 1,
      max: 10,
      step: 1,
      value: 5,
      unit: ' : 1',
      hint: '漏報一次（錯誤答案被直接採用）相當於幾次誤報（多請人看一眼）。',
      onInput: function () {
        draw();
      },
    });

    kit.note(
      '該觀察什麼：把門檻調高，召回率上升但精確率下降，人工複查量會暴增；把漏報代價調高，你會看到代價曲線的最低點往右移——這就是「越不能出錯，就越要早點讓人介入」。真正該用的門檻不是 F1 最高的那一點，而是總代價最低的那一點，而它取決於你願意承認漏報比誤報貴幾倍。'
    );

    draw();
  }

  window.BOOK.LABS = [
    {
      id: 'lab-rag',
      title: '檢索與切分模擬',
      desc: '用一篇 16 句的服務說明文件與三個真實問題，親手調整切分大小、重疊與關鍵詞重排，觀察召回率、精確率與上下文 token 的取捨。',
      tag: 'RAG · 檢索',
      nodeId: 'n2-4',
      mount: labRag,
    },
    {
      id: 'lab-routing',
      title: '模型路由與成本',
      desc: '內建 100 筆任務的難度分布，調整路由閾值與大小模型單價，即時看到總成本、品質分數與平均延遲如何互相拉扯。',
      tag: '成本 · 路由',
      nodeId: 'n6-3',
      mount: labRouting,
    },
    {
      id: 'lab-threshold',
      title: '閾值與混淆矩陣',
      desc: '用 72 筆「信心分數對是否答對」的樣本，拖動分類門檻與漏報代價比，親眼看到精確率、召回率與業務總代價的取捨。',
      tag: '信任 · 門檻',
      nodeId: 'n8-2',
      mount: labThreshold,
    },
  ];
})();
