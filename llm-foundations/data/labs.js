window.BOOK = window.BOOK || {};

/* 互動實驗室：注意力熱力圖 / 採樣與溫度 / 縮放律與預算分配。
   全部純前端、確定性、無外部依賴；滑桿變動只重畫 canvas，不重建 DOM。 */

(function () {
  'use strict';

  const UI_FONT = '"Segoe UI","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif';
  const MONO_FONT = '"Cascadia Mono",Consolas,"SF Mono",Menlo,monospace';

  function stageWidth(body, min, max) {
    const raw = body && body.clientWidth ? body.clientWidth - 2 : max;
    return Math.max(min, Math.min(max, Math.round(raw)));
  }

  // 讓 canvas 在窄容器（320px）下等比縮放，不變形
  function softCanvas(kit, w, h) {
    const c = kit.canvas(w, h);
    c.el.style.width = '100%';
    c.el.style.height = 'auto';
    c.el.style.maxWidth = w + 'px';
    return c;
  }

  function hexToRgb(hex) {
    const h = String(hex || '').trim().replace('#', '');
    if (h.length === 3) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    if (h.length >= 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    return [56, 189, 248];
  }

  function mixColor(c1, c2, t) {
    const a = hexToRgb(c1);
    const b = hexToRgb(c2);
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return 'rgb(' +
      Math.round(a[0] + (b[0] - a[0]) * k) + ',' +
      Math.round(a[1] + (b[1] - a[1]) * k) + ',' +
      Math.round(a[2] + (b[2] - a[2]) * k) + ')';
  }

  /* =========================================================
     Lab 1：注意力熱力圖
     ========================================================= */
  const SENTENCES = [
    {
      label: '例句一',
      tokens: [
        { t: '貓', pos: 'n' }, { t: '坐', pos: 'v' }, { t: '在', pos: 'p' }, { t: '墊子', pos: 'n' },
        { t: '上', pos: 'p' }, { t: '，', pos: 'punct' }, { t: '因為', pos: 'conj' }, { t: '牠', pos: 'pron' },
        { t: '很', pos: 'adv' }, { t: '累', pos: 'adj' },
      ],
    },
    {
      label: '例句二',
      tokens: [
        { t: '銀行', pos: 'n' }, { t: '收購', pos: 'v' }, { t: '了', pos: 'part' }, { t: '一家', pos: 'num' },
        { t: '新創', pos: 'adj' }, { t: '公司', pos: 'n' }, { t: '，', pos: 'punct' }, { t: '交易', pos: 'n' },
        { t: '金額', pos: 'n' }, { t: '很', pos: 'adv' }, { t: '高', pos: 'adj' },
      ],
    },
    {
      label: '例句三',
      tokens: [
        { t: '她', pos: 'pron' }, { t: '把', pos: 'p' }, { t: '借條', pos: 'n' }, { t: '交給', pos: 'v' },
        { t: '法官', pos: 'n' }, { t: '，', pos: 'punct' }, { t: '因為', pos: 'conj' }, { t: '期限', pos: 'n' },
        { t: '已', pos: 'adv' }, { t: '到', pos: 'v' },
      ],
    },
  ];

  const HEADS = [
    { name: '語法依賴頭', hint: '功能詞回頭找它所修飾的實詞' },
    { name: '位置鄰近頭', hint: '注意力集中在前 1–2 個位置' },
    { name: '指代與修飾頭', hint: '代詞找前文名詞、形容詞找被修飾的名詞' },
  ];

  // 確定性啟發式：分數由詞性與距離決定，不含任何隨機性
  function baseScore(head, toks, i, j) {
    const a = toks[i].pos;
    const b = toks[j].pos;
    const dist = i - j;
    if (head === 0) {
      let s = 0.15;
      if (a === 'p' || a === 'conj' || a === 'part' || a === 'adv') {
        if (dist === 1) s += 2.0;
        if (b === 'n' || b === 'v') s += 0.9 / (1 + dist);
      }
      if (a === 'v' && b === 'n' && dist <= 2) s += 0.8;
      if (a === 'n' && b === 'v' && dist === 1) s += 0.6;
      if (dist === 0) s += 0.3;
      return s;
    }
    if (head === 1) {
      if (dist === 0) return 0.35;
      return 2.6 / (1 + dist * 1.4);
    }
    let s = 0.12;
    if (a === 'pron' && b === 'n') s += 2.8 / (1 + dist * 0.35);
    if (a === 'adj' && b === 'n') s += 2.2 / (1 + dist * 0.5);
    if (a === 'adv' && (b === 'v' || b === 'adj')) s += 1.8 / (1 + dist * 0.5);
    if (a === 'v' && b === 'n') s += 1.0 / (1 + dist * 0.6);
    if (dist === 0) s += 0.25;
    return s;
  }

  function attentionMatrix(head, toks, temp) {
    const n = toks.length;
    const rows = [];
    for (let i = 0; i < n; i += 1) {
      const scores = [];
      let max = -Infinity;
      for (let j = 0; j <= i; j += 1) {
        const s = baseScore(head, toks, i, j) / temp;
        scores.push(s);
        if (s > max) max = s;
      }
      let sum = 0;
      const exps = scores.map((s) => {
        const e = Math.exp(s - max);
        sum += e;
        return e;
      });
      const row = new Array(n).fill(0);
      for (let j = 0; j <= i; j += 1) row[j] = exps[j] / sum;
      rows.push(row);
    }
    return rows;
  }

  function labAttention(body, kit) {
    const MAXN = 12;
    const W = stageWidth(body, 300, 560);
    const padL = 46;
    const padR = 10;
    const padT = 34;
    const padB = 12;
    const cell = Math.max(16, Math.floor((W - padL - padR) / MAXN));
    const H = padT + cell * MAXN + padB;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = kit.cssVar('--accent');
    const soft = kit.cssVar('--bg-soft');
    const muted = kit.cssVar('--muted');
    const textCol = kit.cssVar('--text');
    const border = kit.cssVar('--border');

    const st = { sent: 0, head: 0, temp: 1 };

    const sHead = kit.stat('當前頭', HEADS[0].name);
    const sFocus = kit.stat('關注焦點', '—');
    const sEntropy = kit.stat('平均分布熵', '—');
    const sPeak = kit.stat('最高單格權重', '—');

    kit.slider({
      label: '注意力頭（1 語法／2 位置／3 指代）',
      min: 1,
      max: 3,
      step: 1,
      value: 1,
      hint: '切換不同頭，看同一句話的注意力分布如何完全不同。',
      onInput(v) {
        st.head = Math.min(2, Math.max(0, Math.round(v) - 1));
        draw();
      },
    });
    kit.slider({
      label: '溫度縮放 T',
      min: 0.3,
      max: 3,
      step: 0.1,
      value: 1,
      unit: '×',
      hint: 'T 變小分布變尖銳（幾乎只看一個位置），T 變大分布變平（注意力分散）。',
      onInput(v) {
        st.temp = v;
        draw();
      },
    });
    kit.button('切換例句', () => {
      st.sent = (st.sent + 1) % SENTENCES.length;
      draw();
    });

    kit.note(
      '該觀察什麼：切換頭時，整張熱力圖的亮點位置會整體換掉——語法頭亮在「功能詞→前一個實詞」這條斜線上，位置頭亮在對角線上方一格，指代頭則會從句尾的代詞或形容詞拉一條長線回到前面的名詞。把溫度調低，你會看到每列幾乎只剩一格是亮的；調高則整列變灰。右下方的空白三角是因果掩碼擋掉的未來位置，模型在生成時看不到它們。'
    );

    function draw() {
      const sent = SENTENCES[st.sent];
      const toks = sent.tokens;
      const n = toks.length;
      const rows = attentionMatrix(st.head, toks, st.temp);

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      // 欄標籤（鍵）
      ctx.font = '600 11px ' + UI_FONT;
      ctx.fillStyle = muted;
      ctx.textBaseline = 'middle';
      for (let j = 0; j < n; j += 1) {
        ctx.save();
        ctx.translate(padL + j * cell + cell / 2, padT - 6);
        ctx.rotate(-Math.PI / 4);
        ctx.textAlign = 'left';
        ctx.fillText(toks[j].t, 0, 0);
        ctx.restore();
      }

      // 列標籤（查詢）
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = muted;
      for (let i = 0; i < n; i += 1) {
        ctx.fillText(toks[i].t, padL - 6, padT + i * cell + cell / 2);
      }

      let peak = 0;
      let peakCell = null;
      const colSum = new Array(n).fill(0);
      let entropySum = 0;

      for (let i = 0; i < n; i += 1) {
        let rowEntropy = 0;
        for (let j = 0; j < n; j += 1) {
          const x = padL + j * cell;
          const y = padT + i * cell;
          const p = rows[i][j];
          if (j > i) {
            ctx.fillStyle = 'rgba(148,163,184,0.08)';
            ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
            continue;
          }
          colSum[j] += p;
          if (p > 0) rowEntropy -= p * Math.log2(p);
          if (p > peak) {
            peak = p;
            peakCell = { x: x, y: y };
          }
          const vis = Math.sqrt(p);
          ctx.fillStyle = mixColor(soft, accent, 0.12 + 0.88 * vis);
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
          if (cell >= 30) {
            ctx.fillStyle = vis > 0.55 ? '#0b0e14' : textCol;
            ctx.textAlign = 'center';
            ctx.font = '600 10px ' + MONO_FONT;
            ctx.fillText(Math.round(p * 100) + '', x + cell / 2, y + cell / 2);
          }
        }
        entropySum += rowEntropy;
      }

      if (peakCell) {
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(peakCell.x + 1.5, peakCell.y + 1.5, cell - 3, cell - 3);
      }

      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(padL + 0.5, padT + 0.5, n * cell - 1, n * cell - 1);

      // 標題
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = textCol;
      ctx.font = '600 12px ' + UI_FONT;
      ctx.fillText(sent.label + '：' + toks.map((x) => x.t).join(''), padL, 16);
      ctx.fillStyle = muted;
      ctx.font = '11px ' + UI_FONT;
      ctx.fillText('橫軸＝鍵（被查閱的位置）　縱軸＝查詢（當前位置）　數值＝注意力權重％', padL, padT + n * cell + 4 > H - 2 ? H - 2 : padT + n * cell + 4);

      // 讀數
      const order = colSum.map((v, j) => ({ v: v, j: j })).sort((a, b) => b.v - a.v).slice(0, 3);
      sHead.set(HEADS[st.head].name);
      sFocus.set(order.map((o) => toks[o.j].t).join('、'));
      sEntropy.set((entropySum / n).toFixed(2) + ' bit');
      sPeak.set(Math.round(peak * 100) + '％');
    }

    draw();
  }

  /* =========================================================
     Lab 2：採樣與溫度
     ========================================================= */
  const PROMPT = '今天天氣真好，我打算去';
  const CANDS = [
    { t: '爬山', logit: 4.6 },
    { t: '海邊', logit: 3.9 },
    { t: '圖書館', logit: 3.2 },
    { t: '上班', logit: 2.7 },
    { t: '睡覺', logit: 2.1 },
    { t: '看電影', logit: 1.5 },
  ];
  const SEED = 20240613;
  const STEPS = 8;

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 第 step 步的 logits：基礎值加上一個確定性的相位偏移，讓續寫不會重複同一個詞
  function stepLogits(step) {
    return CANDS.map((c, i) => c.logit + 1.1 * Math.sin((i + 1) * (step + 1.3) * 0.9));
  }

  function distribution(step, temp, k, p) {
    const logits = stepLogits(step);
    const scaled = logits.map((x) => x / Math.max(0.05, temp));
    const max = Math.max.apply(null, scaled);
    const exps = scaled.map((x) => Math.exp(x - max));
    const total = exps.reduce((a, b) => a + b, 0);
    const base = exps.map((e) => e / total);

    const order = base.map((v, i) => ({ v: v, i: i })).sort((a, b) => b.v - a.v);
    const keep = new Array(CANDS.length).fill(false);
    const limited = order.slice(0, Math.max(1, Math.min(CANDS.length, k)));
    let acc = 0;
    for (let n = 0; n < limited.length; n += 1) {
      keep[limited[n].i] = true;
      acc += limited[n].v;
      if (acc >= p) break;
    }
    let sum = 0;
    for (let i = 0; i < keep.length; i += 1) if (keep[i]) sum += base[i];
    const probs = base.map((v, i) => (keep[i] ? v / sum : 0));
    return { base: base, probs: probs, keep: keep, order: order };
  }

  function labSampling(body, kit) {
    const W = stageWidth(body, 300, 560);
    const rowH = 28;
    const H = 34 + CANDS.length * rowH + 76;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = kit.cssVar('--accent');
    const soft = kit.cssVar('--bg-soft');
    const muted = kit.cssVar('--muted');
    const textCol = kit.cssVar('--text');
    const border = kit.cssVar('--border');
    const high = kit.cssVar('--high');

    const st = { temp: 0.8, k: 6, p: 0.9 };

    const sEntropy = kit.stat('截斷後分布熵', '—');
    const sCut = kit.stat('被截斷候選', '—');
    const sKeep = kit.stat('保留候選', '—');
    const sSeed = kit.stat('隨機種子', String(SEED));

    kit.slider({
      label: '溫度 T',
      min: 0.1,
      max: 2,
      step: 0.05,
      value: st.temp,
      unit: '×',
      hint: '把 logits 除以 T 再做 softmax：T 越小越確定，T 越大越隨機。',
      onInput(v) {
        st.temp = v;
        draw();
      },
    });
    kit.slider({
      label: 'top-k',
      min: 1,
      max: 6,
      step: 1,
      value: st.k,
      hint: '只保留機率最高的 k 個候選，其餘直接砍掉。',
      onInput(v) {
        st.k = v;
        draw();
      },
    });
    kit.slider({
      label: 'top-p（核採樣）',
      min: 0.1,
      max: 1,
      step: 0.05,
      value: st.p,
      hint: '保留累積機率達到 p 的最小集合，候選數量會隨分布尖銳或平坦而自動調整。',
      onInput(v) {
        st.p = v;
        draw();
      },
    });

    kit.note(
      '該觀察什麼：把溫度調到 0.2，續寫幾乎每次都是同一個詞；調到 1.6，續寫會出現「看電影睡覺」這類不合理組合，但分布熵也會跟著變大。top-k 固定砍掉長尾、top-p 則會自適應——在分布很尖時保留的候選反而更少。滑桿不動時續寫完全相同，因為隨機種子固定；這正是可重現性在實務上的意義。'
    );

    function draw() {
      const d0 = distribution(0, st.temp, st.k, st.p);
      const rand = mulberry32(SEED);
      const picked = [];
      for (let s = 0; s < STEPS; s += 1) {
        const d = distribution(s, st.temp, st.k, st.p);
        let u = rand();
        let idx = 0;
        let acc = 0;
        for (let i = 0; i < d.probs.length; i += 1) {
          acc += d.probs[i];
          if (u <= acc) {
            idx = i;
            break;
          }
          idx = i;
        }
        picked.push(CANDS[idx].t);
      }

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = textCol;
      ctx.font = '600 12px ' + UI_FONT;
      ctx.fillText('提示詞：「' + PROMPT + '」　下一步候選分布', 12, 16);

      const labelW = 62;
      const barX = 12 + labelW;
      const barW = Math.max(60, W - barX - 58);

      let entropy = 0;
      let cut = 0;
      let kept = 0;
      for (let i = 0; i < CANDS.length; i += 1) {
        const y = 34 + i * rowH;
        const p = d0.probs[i];
        if (d0.keep[i]) {
          kept += 1;
          if (p > 0) entropy -= p * Math.log2(p);
        } else {
          cut += 1;
        }
        ctx.fillStyle = d0.keep[i] ? textCol : muted;
        ctx.font = (d0.keep[i] ? '600 ' : '') + '12px ' + UI_FONT;
        ctx.textAlign = 'right';
        ctx.fillText(CANDS[i].t, barX - 8, y + rowH / 2);

        ctx.fillStyle = 'rgba(148,163,184,0.12)';
        ctx.fillRect(barX, y + 6, barW, rowH - 12);
        ctx.fillStyle = d0.keep[i] ? accent : 'rgba(148,163,184,0.35)';
        ctx.fillRect(barX, y + 6, Math.max(1, barW * (d0.keep[i] ? p : d0.base[i] * 0.999)), rowH - 12);

        ctx.textAlign = 'left';
        ctx.font = '600 11px ' + MONO_FONT;
        ctx.fillStyle = d0.keep[i] ? accent : muted;
        ctx.fillText(
          d0.keep[i] ? (p * 100).toFixed(1) + '％' : '截斷 ' + (d0.base[i] * 100).toFixed(1) + '％',
          barX + barW + 6,
          y + rowH / 2
        );
      }

      // 續寫
      const boxY = 34 + CANDS.length * rowH + 8;
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(12.5, boxY + 0.5, W - 25, 54);
      ctx.fillStyle = muted;
      ctx.font = '11px ' + UI_FONT;
      ctx.textAlign = 'left';
      ctx.fillText('依目前分布重新採樣的 ' + STEPS + ' 個 token（種子固定）：', 20, boxY + 14);
      ctx.fillStyle = textCol;
      ctx.font = '600 13px ' + UI_FONT;
      const text = PROMPT + picked.join('');
      let line = '';
      let ly = boxY + 34;
      for (let i = 0; i < text.length; i += 1) {
        const tryLine = line + text[i];
        if (ctx.measureText(tryLine).width > W - 44 && line) {
          ctx.fillText(line, 20, ly);
          line = text[i];
          ly += 16;
        } else {
          line = tryLine;
        }
      }
      if (line) ctx.fillText(line, 20, ly);

      sEntropy.set(entropy.toFixed(2) + ' bit');
      sCut.set(cut + ' 個');
      sKeep.set(kept + ' 個');
      sSeed.set(String(SEED));
      void high;
    }

    draw();
  }

  /* =========================================================
     Lab 3：縮放律與預算分配
     ========================================================= */
  const A_COEF = 406.4;
  const ALPHA = 0.34;
  const B_COEF = 410.7;
  const BETA = 0.28;
  const E_FLOOR = 1.69;

  function chinLoss(N, D) {
    return A_COEF / Math.pow(N, ALPHA) + B_COEF / Math.pow(D, BETA) + E_FLOOR;
  }

  function fmtCount(x) {
    if (x >= 1e12) return (x / 1e12).toFixed(2) + 'T';
    if (x >= 1e9) return (x / 1e9).toFixed(2) + 'B';
    if (x >= 1e6) return (x / 1e6).toFixed(1) + 'M';
    return x.toFixed(0);
  }

  function labScaling(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 392;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = kit.cssVar('--accent');
    const soft = kit.cssVar('--bg-soft');
    const muted = kit.cssVar('--muted');
    const textCol = kit.cssVar('--text');
    const border = kit.cssVar('--border');
    const critical = kit.cssVar('--critical');
    const paradigm = kit.cssVar('--paradigm');

    const st = { logC: 23.5, p: 1, q: 1 };

    const sLoss = kit.stat('預測損失', '—');
    const sN = kit.stat('參數量', '—');
    const sD = kit.stat('Token 數', '—');
    const sRatio = kit.stat('每參數 token', '—');
    const sState = kit.stat('訓練狀態', '—');
    const sCost = kit.stat('實際算力', '—');

    kit.slider({
      label: '總算力預算（log10 FLOPs）',
      min: 19,
      max: 26,
      step: 0.1,
      value: st.logC,
      hint: '23.5 ≈ 3×10²³ FLOPs，約等於數千張高階加速卡跑數週（量級估計）。',
      onInput(v) {
        st.logC = v;
        draw();
      },
    });
    kit.slider({
      label: '參數規模倍數',
      min: 0.25,
      max: 4,
      step: 0.05,
      value: st.p,
      unit: '×',
      hint: '相對於 Chinchilla 最優參數量 N*。',
      onInput(v) {
        st.p = v;
        draw();
      },
    });
    kit.slider({
      label: '資料量倍數',
      min: 0.25,
      max: 4,
      step: 0.05,
      value: st.q,
      unit: '×',
      hint: '相對於 Chinchilla 最優 token 數 D*（約 20 × N*）。',
      onInput(v) {
        st.q = v;
        draw();
      },
    });

    kit.note(
      '該觀察什麼：兩張圖在固定另一個變因時都是單調下降的——參數越多、資料越多，損失都會降，這正是「越大越好」直覺的來源。但把兩個倍數一起推上去，實際算力會超出預算；Chinchilla 虛線標出的就是在這個預算下參數與資料的最佳配比。試著把參數倍數拉到 2、資料倍數拉到 0.5，你會得到同樣的算力卻更差的損失：這就是欠訓練。'
    );

    function draw() {
      const C = Math.pow(10, st.logC);
      const Nstar = Math.sqrt(C / 120);
      const Dstar = 20 * Nstar;
      const N = Nstar * st.p;
      const D = Dstar * st.q;
      const loss = chinLoss(N, D);
      const used = 6 * N * D;

      const padL = 52;
      const padR = 14;
      const padT = 26;
      const gap = 36;
      const padB = 22;
      const ph = Math.floor((H - padT - gap - padB) / 2);
      const pw = W - padL - padR;

      const panels = [
        { y0: padT, xLabel: '參數量 N（對數）', fixed: D, cur: N, star: Nstar, mode: 'N' },
        { y0: padT + ph + gap, xLabel: 'Token 數 D（對數）', fixed: N, cur: D, star: Dstar, mode: 'D' },
      ];

      // 先求 y 範圍
      let ymin = Infinity;
      let ymax = -Infinity;
      const curves = panels.map((pn) => {
        const pts = [];
        const lo = pn.star / 8;
        const hi = pn.star * 8;
        const stepsN = 48;
        for (let s = 0; s <= stepsN; s += 1) {
          const t = s / stepsN;
          const v = lo * Math.pow(hi / lo, t);
          const l = pn.mode === 'N' ? chinLoss(v, pn.fixed) : chinLoss(pn.fixed, v);
          pts.push({ v: v, l: l });
          if (l < ymin) ymin = l;
          if (l > ymax) ymax = l;
        }
        return { pts: pts, lo: lo, hi: hi };
      });
      const pad = (ymax - ymin) * 0.08 || 0.05;
      ymin -= pad;
      ymax += pad;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      panels.forEach((pn, pi) => {
        const curve = curves[pi];
        const x0 = padL;
        const logLo = Math.log10(curve.lo);
        const logHi = Math.log10(curve.hi);
        const xOf = (v) => x0 + ((Math.log10(v) - logLo) / (logHi - logLo)) * pw;
        const yOf = (l) => pn.y0 + ph - ((l - ymin) / (ymax - ymin)) * ph;

        // 標題
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = textCol;
        ctx.font = '600 12px ' + UI_FONT;
        ctx.fillText(
          pn.mode === 'N'
            ? 'A. 損失 vs 參數量（固定 D = ' + fmtCount(pn.fixed) + ' tokens）'
            : 'B. 損失 vs 資料量（固定 N = ' + fmtCount(pn.fixed) + ' 參數）',
          12,
          pn.y0 - 8
        );

        // 格線與 y 刻度
        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        ctx.font = '10px ' + MONO_FONT;
        ctx.fillStyle = muted;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        for (let g = 0; g <= 3; g += 1) {
          const lv = ymin + ((ymax - ymin) * g) / 3;
          const y = yOf(lv);
          ctx.beginPath();
          ctx.moveTo(x0, y + 0.5);
          ctx.lineTo(x0 + pw, y + 0.5);
          ctx.stroke();
          ctx.fillText(lv.toFixed(2), x0 - 6, y);
        }

        // x 刻度
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        [curve.lo, Math.sqrt(curve.lo * curve.hi), curve.hi].forEach((v) => {
          ctx.fillText(fmtCount(v), xOf(v), pn.y0 + ph + 4);
        });

        // 曲線
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        curve.pts.forEach((pt, i) => {
          const x = xOf(pt.v);
          const y = yOf(pt.l);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Chinchilla 最優線
        const xs = xOf(pn.star);
        ctx.setLineDash([4, 3]);
        ctx.strokeStyle = paradigm;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(xs, pn.y0);
        ctx.lineTo(xs, pn.y0 + ph);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = paradigm;
        ctx.font = '10px ' + UI_FONT;
        ctx.textAlign = xs > x0 + pw - 60 ? 'right' : 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(pn.mode === 'N' ? 'Chinchilla N*' : 'Chinchilla D*', xs + (xs > x0 + pw - 60 ? -4 : 4), pn.y0 + 2);

        // 目前位置
        const cx = xOf(pn.cur);
        const cy = yOf(loss);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = soft;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.strokeStyle = border;
        ctx.lineWidth = 1;
        ctx.strokeRect(x0 + 0.5, pn.y0 + 0.5, pw - 1, ph - 1);
      });

      const ratio = D / N;
      sLoss.set(loss.toFixed(3));
      sN.set(fmtCount(N));
      sD.set(fmtCount(D));
      sRatio.set(ratio.toFixed(1));
      if (ratio > 26) sState.set('過訓練（資料過多）');
      else if (ratio < 15) sState.set('欠訓練（參數過多）');
      else sState.set('接近最優');
      sCost.set(
        fmtCount(used) + (used > C * 1.02 ? '（超出預算 ' + (used / C).toFixed(2) + ' 倍）' : '（在預算內）')
      );
      void critical;
    }

    draw();
  }

  window.BOOK.LABS = [
    {
      id: 'lab-attention',
      title: '注意力熱力圖：誰在看誰',
      desc:
        '用三個不同的注意力頭看同一句中文。切換頭或調整溫度縮放，觀察注意力權重如何從「集中在少數位置」變成「平均分散」，並讀出當前頭最關注的關鍵詞。',
      tag: '注意力機制',
      nodeId: 'n2-1',
      mount: labAttention,
    },
    {
      id: 'lab-sampling',
      title: '採樣與溫度：從分布到文字',
      desc:
        '給定一句提示詞與六個候選 token 的原始 logits，拖動溫度、top-k 與 top-p，看機率條如何重新分配，並用固定種子重新採樣出一段八個 token 的續寫。',
      tag: '推理與解碼',
      nodeId: 'n7-2',
      mount: labSampling,
    },
    {
      id: 'lab-scaling',
      title: '縮放律與預算分配',
      desc:
        '調整總算力預算、參數倍數與資料倍數，用簡化的 Chinchilla 損失公式畫出損失曲線並標出最優分配點，讀出預測損失、參數量、token 數與是否過訓練。',
      tag: '縮放律',
      nodeId: 'n5-2',
      mount: labScaling,
    },
  ];
})();
