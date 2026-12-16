window.BOOK = window.BOOK || {};

/* 互動實驗室：默克爾證明與竄改偵測 / 區塊空間拍賣 / 最終性與分叉選擇。
   全部純前端、確定性、無外部依賴；滑桿變動只重畫 canvas，不重建 DOM。 */

(function () {
  "use strict";

  const UI_FONT = "\"Segoe UI\",\"PingFang TC\",\"Microsoft JhengHei\",\"Noto Sans CJK TC\",system-ui,sans-serif";
  const MONO_FONT = "\"Cascadia Mono\",Consolas,\"SF Mono\",Menlo,monospace";

  function stageWidth(body, min, max) {
    const raw = body && body.clientWidth ? body.clientWidth - 2 : max;
    return Math.max(min, Math.min(max, Math.round(raw)));
  }

  // 讓 canvas 在窄容器（320px）下等比縮放，不變形
  function softCanvas(kit, w, h) {
    const c = kit.canvas(w, h);
    c.el.style.width = "100%";
    c.el.style.height = "auto";
    c.el.style.maxWidth = w + "px";
    return c;
  }

  function cssOf(kit, name, fallback) {
    if (kit && typeof kit.cssVar === "function") {
      const v = kit.cssVar(name);
      if (v) return v;
    }
    return fallback;
  }

  function hexToRgb(hex) {
    const h = String(hex || "").trim().replace("#", "");
    if (h.length === 3) return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
    if (h.length >= 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    return [56, 189, 248];
  }

  function mixColor(c1, c2, t) {
    const a = hexToRgb(c1);
    const b = hexToRgb(c2);
    const k = t < 0 ? 0 : t > 1 ? 1 : t;
    return "rgb(" +
      Math.round(a[0] + (b[0] - a[0]) * k) + "," +
      Math.round(a[1] + (b[1] - a[1]) * k) + "," +
      Math.round(a[2] + (b[2] - a[2]) * k) + ")";
  }

  function fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s).width > maxW) s = s.slice(0, s.length - 1);
    return s;
  }

  function rrect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  /* =========================================================
     Lab 1：默克爾證明、簽章與竄改偵測
     ========================================================= */

  // 教學用雜湊：具備雪崩效應，但位元數與抗碰撞性都遠低於真實的 SHA-256
  function hash32(str, seed) {
    let h = (seed ^ 0x811c9dc5) >>> 0;
    for (let i = 0; i < str.length; i += 1) {
      const c = str.charCodeAt(i);
      h = (h ^ (c & 0xff)) >>> 0;
      h = Math.imul(h, 0x01000193) >>> 0;
      h = (h ^ ((c >> 8) & 0xff)) >>> 0;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    h = (h ^ (h >>> 15)) >>> 0;
    h = Math.imul(h, 0x2c1b3c6d) >>> 0;
    h = (h ^ (h >>> 12)) >>> 0;
    h = Math.imul(h, 0x297a2d39) >>> 0;
    h = (h ^ (h >>> 15)) >>> 0;
    return h >>> 0;
  }

  function hex8(n) {
    let s = (n >>> 0).toString(16);
    while (s.length < 8) s = "0" + s;
    return s;
  }

  function digest(str) {
    return hex8(hash32(str, 0x01234567)) + hex8(hash32(str, 0x9e3779b9));
  }

  function bitsOf(hex) {
    const out = [];
    for (let i = 0; i < hex.length; i += 1) {
      const v = parseInt(hex.charAt(i), 16);
      for (let b = 3; b >= 0; b -= 1) out.push((v >> b) & 1);
    }
    return out;
  }

  function hamming(a, b) {
    let d = 0;
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) d += 1;
    return d;
  }

  const TXS = [
    { o: "alice 轉給 bob 12.5 ETH", t: "alice 轉給 bob 125.0 ETH" },
    { o: "carol 轉給 dave 0.75 ETH", t: "carol 轉給 dave 7.50 ETH" },
    { o: "erin 呼叫 swap(1000 USDC → ETH)", t: "erin 呼叫 swap(10000 USDC → ETH)" },
    { o: "frank 質押 32 ETH", t: "frank 質押 320 ETH" },
    { o: "grace 領取獎勵 0.03 ETH", t: "grace 領取獎勵 0.30 ETH" },
    { o: "heidi 償還借款 800 USDC", t: "heidi 償還借款 80 USDC" },
    { o: "ivan 更新價格 1 ETH = 3200 USDC", t: "ivan 更新價格 1 ETH = 32 USDC" },
    { o: "judy 鑄造 NFT #42", t: "judy 鑄造 NFT #4242" },
  ];

  function leafOf(str) {
    return digest("leaf|" + str);
  }

  function buildTree(strs) {
    const levels = [];
    let cur = strs.map(leafOf);
    levels.push(cur);
    while (cur.length > 1) {
      const next = [];
      for (let i = 0; i < cur.length; i += 2) next.push(digest(cur[i] + cur[i + 1]));
      levels.push(next);
      cur = next;
    }
    return levels;
  }

  function proofFor(levels, index) {
    const path = [];
    let i = index;
    for (let lv = 0; lv < levels.length - 1; lv += 1) {
      const sib = i % 2 === 0 ? i + 1 : i - 1;
      path.push({ level: lv, index: sib, side: i % 2 === 0 ? "right" : "left", hash: levels[lv][sib] });
      i = Math.floor(i / 2);
    }
    return path;
  }

  function verifyProof(leaf, path, root) {
    let acc = leaf;
    for (let k = 0; k < path.length; k += 1) {
      const p = path[k];
      acc = p.side === "right" ? digest(acc + p.hash) : digest(p.hash + acc);
    }
    return acc === root;
  }

  const ORIG_LEVELS = buildTree(TXS.map(function (t) { return t.o; }));
  const ORIG_ROOT = ORIG_LEVELS[ORIG_LEVELS.length - 1][0];
  const ORIG_PROOFS = TXS.map(function (t, i) { return proofFor(ORIG_LEVELS, i); });
  const SIGN_KEY = "教學用簽章私鑰";
  const ATTACKER_KEY = "攻擊者自己產生的金鑰";
  const HEADER = "區塊 #42|root|";

  function signOf(root, key) {
    return digest(HEADER + root + "|key|" + key).slice(0, 16);
  }

  const ORIG_SIG = signOf(ORIG_ROOT, SIGN_KEY);

  function labMerkle(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 366;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = cssOf(kit, "--accent", "#38bdf8");
    const soft = cssOf(kit, "--bg-soft", "#0f1420");
    const muted = cssOf(kit, "--muted", "#94a3b8");
    const textCol = cssOf(kit, "--text", "#e2e8f0");
    const border = cssOf(kit, "--border", "#1e293b");
    const critical = cssOf(kit, "--critical", "#f87171");
    const paradigm = cssOf(kit, "--paradigm", "#a78bfa");

    const st = { idx: 2, tampered: false, attackerTried: false };

    const sRoot = kit.stat("目前根雜湊", "—");
    const sProof = kit.stat("證明驗證", "—");
    const sSig = kit.stat("簽章驗證", "—");
    const sFlip = kit.stat("翻轉位元", "—");
    const sLen = kit.stat("證明長度", "—");

    kit.slider({
      label: "選取要驗證的交易（1–8）",
      min: 1,
      max: 8,
      step: 1,
      value: 3,
      hint: "驗證者只會拿到這一筆交易的內容，加上三個兄弟雜湊，就能重算到根雜湊。",
      onInput(v) {
        st.idx = Math.min(7, Math.max(0, Math.round(v) - 1));
        draw();
      },
    });
    const btnTamper = kit.button("套用竄改", function () {
      st.tampered = !st.tampered;
      st.attackerTried = false;
      btnTamper.textContent = st.tampered ? "還原原始內容" : "套用竄改";
      draw();
    });
    kit.button("攻擊者嘗試重新簽章", function () {
      st.attackerTried = true;
      draw();
    });

    kit.note(
      "該觀察什麼：把選取的交易改掉一個數字，根雜湊會有大約一半的位元翻轉，這就是雪崩效應，也是為什麼雜湊可以當成不可偽造的指紋。驗證端只需要三個兄弟雜湊就能發現不對勁，驗證成本從 8 筆交易降到 3 個雜湊，這是默克爾證明的全部意義。簽章那一行說明另一件事：攻擊者可以自己重算根雜湊，卻沒有私鑰重新簽章，所以驗證端會直接拒絕。提醒：這裡的雜湊是教學用的簡化版本，位元數與抗碰撞性都遠低於真實的 SHA-256。"
    );

    function draw() {
      const idx = st.idx;
      const strs = TXS.map(function (t, k) { return st.tampered && k === idx ? t.t : t.o; });
      const levels = buildTree(strs);
      const nLevels = levels.length;
      const root = levels[nLevels - 1][0];
      const leaf = leafOf(strs[idx]);
      const proof = ORIG_PROOFS[idx];
      const proofOk = verifyProof(leaf, proof, ORIG_ROOT);
      const sigOk = signOf(root, SIGN_KEY) === ORIG_SIG;
      const flip = hamming(bitsOf(ORIG_ROOT), bitsOf(root));

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = textCol;
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillText("默克爾樹：8 筆交易 → 3 層 → 1 個根雜湊", 12, 16);

      ctx.fillStyle = muted;
      ctx.font = "11px " + UI_FONT;
      ctx.fillText(fitText(ctx, "選取 #" + (idx + 1) + "：" + strs[idx], W - 24), 12, 34);

      const treeTop = 50;
      const levelGap = 44;
      const boxH = 22;
      const inner = W - 24;

      function pos(lv, i, n) {
        const slot = inner / n;
        const bw = Math.max(18, Math.min(74, slot - 6));
        return { x: 12 + slot * (i + 0.5) - bw / 2, y: treeTop + (nLevels - 1 - lv) * levelGap, w: bw };
      }

      const onPath = {};
      const siblings = {};
      let walk = idx;
      for (let lv = 0; lv < nLevels; lv += 1) {
        onPath[lv + ":" + walk] = true;
        if (lv < nLevels - 1) {
          const sib = walk % 2 === 0 ? walk + 1 : walk - 1;
          siblings[lv + ":" + sib] = true;
          walk = Math.floor(walk / 2);
        }
      }

      // 連線
      ctx.lineWidth = 1;
      for (let lv = 0; lv < nLevels - 1; lv += 1) {
        const row = levels[lv];
        const up = levels[lv + 1];
        for (let i = 0; i < row.length; i += 1) {
          const a = pos(lv, i, row.length);
          const b = pos(lv + 1, Math.floor(i / 2), up.length);
          const hot = onPath[lv + ":" + i] && onPath[lv + 1 + ":" + Math.floor(i / 2)];
          ctx.strokeStyle = hot ? accent : border;
          ctx.beginPath();
          ctx.moveTo(a.x + a.w / 2, a.y);
          ctx.lineTo(b.x + b.w / 2, b.y + boxH);
          ctx.stroke();
        }
      }

      // 節點
      for (let lv = 0; lv < nLevels; lv += 1) {
        const row = levels[lv];
        for (let i = 0; i < row.length; i += 1) {
          const p = pos(lv, i, row.length);
          const key = lv + ":" + i;
          const isLeaf = lv === 0;
          const bad = st.tampered && isLeaf && i === idx;
          const hot = onPath[key];
          const sib = siblings[key];

          if (bad) ctx.fillStyle = mixColor(soft, critical, 0.35);
          else if (hot) ctx.fillStyle = mixColor(soft, accent, 0.25);
          else if (sib) ctx.fillStyle = mixColor(soft, paradigm, 0.16);
          else ctx.fillStyle = "rgba(148,163,184,0.10)";
          rrect(ctx, p.x, p.y, p.w, boxH, 5);
          ctx.fill();

          ctx.lineWidth = hot || bad ? 1.6 : 1;
          ctx.strokeStyle = bad ? critical : hot ? accent : sib ? paradigm : border;
          ctx.stroke();

          const hex = row[i];
          const short = p.w < 40 ? hex.slice(0, 4) : hex.slice(0, 6);
          ctx.font = "600 10px " + MONO_FONT;
          ctx.textAlign = "center";
          ctx.fillStyle = hot || bad ? textCol : muted;
          ctx.fillText(short, p.x + p.w / 2, p.y + boxH / 2);

          if (isLeaf) {
            ctx.font = "10px " + UI_FONT;
            ctx.fillStyle = bad ? critical : muted;
            ctx.fillText("#" + (i + 1), p.x + p.w / 2, p.y + boxH + 10);
          }
        }
      }

      const y0 = treeTop + (nLevels - 1) * levelGap + boxH + 26;
      ctx.textAlign = "left";
      ctx.font = "600 11px " + MONO_FONT;
      ctx.fillStyle = muted;
      ctx.fillText("原始根 " + ORIG_ROOT, 12, y0);
      ctx.fillStyle = root === ORIG_ROOT ? textCol : critical;
      ctx.fillText("目前根 " + root + (root === ORIG_ROOT ? "  一致" : "  不一致"), 12, y0 + 18);

      const cell = Math.max(6, Math.min(16, Math.floor((W - 24) / 32)));
      const gx = 12;
      const gy = y0 + 40;
      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = muted;
      ctx.fillText("根雜湊位元差異：" + flip + " / 64 個位元翻轉", gx, gy - 12);

      const bitsA = bitsOf(ORIG_ROOT);
      const bitsB = bitsOf(root);
      for (let b = 0; b < 64; b += 1) {
        const cx = gx + (b % 32) * cell;
        const cy = gy + Math.floor(b / 32) * (cell + 2);
        ctx.fillStyle = bitsA[b] !== bitsB[b] ? critical : "rgba(148,163,184,0.18)";
        ctx.fillRect(cx, cy, cell - 1, cell - 1);
      }

      const sy = gy + 2 * (cell + 2) + 14;
      ctx.font = "600 11px " + UI_FONT;
      ctx.fillStyle = sigOk ? textCol : critical;
      ctx.fillText(
        fitText(ctx, "簽章驗證：" + (sigOk ? "通過（根雜湊未被改動）" : "失敗（根雜湊已改動，舊簽章對不上）"), W - 24),
        12,
        sy
      );
      if (st.attackerTried) {
        ctx.font = "11px " + MONO_FONT;
        ctx.fillStyle = muted;
        ctx.fillText(
          fitText(ctx, "攻擊者重簽 " + signOf(root, ATTACKER_KEY) + "，驗證端仍拒絕", W - 24),
          12,
          sy + 18
        );
      }

      sRoot.set(root.slice(0, 12));
      sProof.set(proofOk ? "通過" : "失敗");
      sSig.set(sigOk ? "通過" : "失敗");
      sFlip.set(flip + " / 64");
      sLen.set(proof.length + " 個雜湊");
    }

    draw();
  }

  /* =========================================================
     Lab 2：區塊空間拍賣（第一價格 vs EIP-1559）
     ========================================================= */

  function bidOf(k, scale) {
    const u = ((k * 37 + 11) % 97) / 97;
    return (0.4 + 22 * u) * scale;
  }

  function gasOf(k) {
    return 21000 + ((k * 53 + 7) % 180) * 1000;
  }

  function nextBase(base, util) {
    const target = 0.5;
    let delta = 0.125 * ((util - target) / (1 - target));
    if (delta > 0.125) delta = 0.125;
    if (delta < -0.125) delta = -0.125;
    const next = base * (1 + delta);
    return next < 0.01 ? 0.01 : next;
  }

  function runBlock(offset, count, limitGas, scale, baseFee) {
    const items = [];
    for (let i = 0; i < count; i += 1) {
      const k = i + offset;
      const bid = bidOf(k, scale);
      if (bid < baseFee) continue;
      items.push({ i: i, k: k, bid: bid, gas: gasOf(k) });
    }
    items.sort(function (a, b) { return b.bid - a.bid || a.k - b.k; });
    let used = 0;
    const included = [];
    const flags = [];
    for (let n = 0; n < items.length; n += 1) {
      if (used + items[n].gas > limitGas) break;
      used += items[n].gas;
      included.push(items[n]);
      flags.push(true);
    }
    return {
      items: items,
      included: included,
      flags: flags,
      used: used,
      cutoff: included.length ? included[included.length - 1].bid : baseFee,
    };
  }

  function labGas(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 368;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = cssOf(kit, "--accent", "#38bdf8");
    const soft = cssOf(kit, "--bg-soft", "#0f1420");
    const muted = cssOf(kit, "--muted", "#94a3b8");
    const textCol = cssOf(kit, "--text", "#e2e8f0");
    const border = cssOf(kit, "--border", "#1e293b");
    const critical = cssOf(kit, "--critical", "#f87171");
    const paradigm = cssOf(kit, "--paradigm", "#a78bfa");

    const st = { limit: 30, count: 60, pressure: 50, mine: 3, eip: true };

    const sCut = kit.stat("入選門檻", "—");
    const sCount = kit.stat("打包筆數", "—");
    const sUtil = kit.stat("區塊使用率", "—");
    const sMine = kit.stat("你的交易", "—");
    const sFee = kit.stat("你的手續費", "—");
    const sBase = kit.stat("12 塊後基礎費用", "—");

    kit.slider({
      label: "區塊 Gas 上限",
      min: 15,
      max: 36,
      step: 1,
      value: st.limit,
      unit: " 百萬",
      hint: "區塊能容納的計算量上限。容量固定，需求一多就只能靠價格排序。",
      onInput(v) {
        st.limit = v;
        draw();
      },
    });
    kit.slider({
      label: "待處理交易數",
      min: 10,
      max: 120,
      step: 5,
      value: st.count,
      unit: " 筆",
      hint: "mempool 裡競爭同一個區塊空間的交易數量。",
      onInput(v) {
        st.count = v;
        draw();
      },
    });
    kit.slider({
      label: "需求壓力",
      min: 0,
      max: 100,
      step: 1,
      value: st.pressure,
      hint: "決定整體出價水準：0 = 使用者幾乎不出價；100 = 大家願意為了被優先打包付出高價。",
      onInput(v) {
        st.pressure = v;
        draw();
      },
    });
    kit.slider({
      label: "你的優先費出價",
      min: 0,
      max: 40,
      step: 0.5,
      value: st.mine,
      unit: " gwei",
      hint: "你自己的交易願意付多少優先費。出價低於門檻就會留在 mempool 等下一塊。",
      onInput(v) {
        st.mine = v;
        draw();
      },
    });
    const btnMode = kit.button("切換為第一價格拍賣", function () {
      st.eip = !st.eip;
      btnMode.textContent = st.eip ? "切換為第一價格拍賣" : "切換為 EIP-1559 基礎費用";
      draw();
    });

    kit.note(
      "該觀察什麼：把待處理交易數拉高，或把 Gas 上限調低，入選門檻會立刻上升，被擠掉的交易也跟著變多——區塊空間是固定容量，價格只是把排隊變成競價。切到 EIP-1559 之後，基礎費用會依上一塊的使用率上下調整：超過目標使用率就上漲、低於就下跌，因此 12 塊之後的基礎費用可以差到數倍。當你的優先費低於門檻，交易就會被丟回 mempool；而且在基礎費用機制下，使用率長期偏高時，你付的錢有一大部分會被燒掉而不是給驗證者。"
    );

    function draw() {
      const limitGas = st.limit * 1000000;
      const scale = 0.35 + 1.3 * (st.pressure / 100);
      const startBase = st.eip ? 10 : 0;

      const path = [];
      let base = startBase;
      for (let n = 0; n < 12; n += 1) {
        const r = runBlock(n * 7, st.count, limitGas, scale, base);
        const util = limitGas > 0 ? r.used / limitGas : 0;
        path.push({ base: base, util: util, count: r.count });
        base = st.eip ? nextBase(base, util) : 0;
      }

      const first = runBlock(0, st.count, limitGas, scale, startBase);
      const threshold = first.included.length ? first.cutoff : startBase;
      const util0 = limitGas > 0 ? first.used / limitGas : 0;
      const myGas = 21000;
      const mineIn = st.mine >= threshold;
      const myPrice = st.eip ? startBase + st.mine : st.mine;
      const myFee = (myPrice * myGas) / 1e9;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      const padL = 44;
      const padR = 12;
      const plotW = W - padL - padR;

      // ---------- Panel A：單一區塊的競價 ----------
      const A_TOP = 34;
      const A_H = 116;
      const A_BOTTOM = A_TOP + A_H;

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = textCol;
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillText(
        "單一區塊的競價（出價最高的 " + Math.min(30, first.items.length) + " 筆）",
        12,
        16
      );

      let maxBid = st.mine;
      for (let i = 0; i < first.items.length; i += 1) if (first.items[i].bid > maxBid) maxBid = first.items[i].bid;
      maxBid = maxBid * 1.08 || 1;
      const yOfA = function (v) { return A_BOTTOM - (v / maxBid) * A_H; };

      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(padL + 0.5, A_TOP + 0.5, plotW - 1, A_H - 1);
      ctx.font = "10px " + MONO_FONT;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      for (let g = 0; g <= 3; g += 1) {
        const v = (maxBid * g) / 3;
        const y = yOfA(v);
        ctx.fillText(v.toFixed(0), padL - 6, y);
      }
      ctx.save();
      ctx.translate(14, A_TOP + A_H / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.textAlign = "center";
      ctx.fillText("gwei", 0, 0);
      ctx.restore();

      const shown = Math.min(30, first.items.length);
      const slot = plotW / 30;
      for (let i = 0; i < shown; i += 1) {
        const it = first.items[i];
        const x = padL + i * slot + 1;
        const y = yOfA(it.bid);
        const inBlock = i < first.included.length;
        ctx.fillStyle = inBlock ? accent : "rgba(148,163,184,0.28)";
        ctx.fillRect(x, y, Math.max(1, slot - 2), A_BOTTOM - y);
      }

      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = paradigm;
      ctx.beginPath();
      ctx.moveTo(padL, yOfA(threshold) + 0.5);
      ctx.lineTo(padL + plotW, yOfA(threshold) + 0.5);
      ctx.stroke();
      ctx.strokeStyle = critical;
      ctx.beginPath();
      ctx.moveTo(padL, yOfA(st.mine) + 0.5);
      ctx.lineTo(padL + plotW, yOfA(st.mine) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = "10px " + UI_FONT;
      ctx.textAlign = "right";
      ctx.fillStyle = paradigm;
      ctx.fillText("門檻 " + threshold.toFixed(2), padL + plotW - 4, yOfA(threshold) - 7);
      ctx.fillStyle = critical;
      ctx.fillText("你的出價 " + st.mine.toFixed(2), padL + plotW - 4, yOfA(st.mine) + 8);

      ctx.textAlign = "left";
      ctx.fillStyle = muted;
      ctx.font = "11px " + UI_FONT;
      ctx.fillText(
        "入選 " + first.included.length + " 筆（亮色）　落選 " + (first.items.length - first.included.length) + " 筆（灰色）",
        padL,
        A_BOTTOM + 12
      );

      // ---------- Panel B：接下來 12 塊 ----------
      const B_TITLE = A_BOTTOM + 40;
      const B_TOP = B_TITLE + 16;
      const B_LINE_H = 60;
      const B_BARS_TOP = B_TOP + B_LINE_H + 12;
      const B_BARS_H = 58;
      const B_BOTTOM = B_BARS_TOP + B_BARS_H;

      ctx.textAlign = "left";
      ctx.fillStyle = textCol;
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillText(
        st.eip ? "接下來 12 塊：基礎費用（上）與使用率（下）" : "接下來 12 塊：沒有基礎費用機制，使用率直接決定誰被丟掉",
        12,
        B_TITLE
      );

      let maxBase = 1;
      for (let n = 0; n < path.length; n += 1) if (path[n].base > maxBase) maxBase = path[n].base;
      maxBase = maxBase * 1.1;
      const yOfB = function (v) { return B_TOP + B_LINE_H - (v / maxBase) * B_LINE_H; };
      const xOfB = function (n) { return padL + ((n + 0.5) / 12) * plotW; };

      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(padL + 0.5, B_TOP + 0.5, plotW - 1, B_LINE_H - 1);
      ctx.strokeRect(padL + 0.5, B_BARS_TOP + 0.5, plotW - 1, B_BARS_H - 1);

      ctx.font = "10px " + MONO_FONT;
      ctx.fillStyle = muted;
      ctx.textAlign = "right";
      ctx.fillText(maxBase.toFixed(0), padL - 6, B_TOP + 6);
      ctx.fillText("0", padL - 6, B_TOP + B_LINE_H - 4);
      ctx.fillText("100%", padL - 6, B_BARS_TOP + 6);
      ctx.fillText("0", padL - 6, B_BOTTOM - 4);

      for (let n = 0; n < 12; n += 1) {
        const x = xOfB(n);
        const bw = Math.max(4, (plotW / 12) * 0.6);
        const u = path[n].util;
        const bh = u * B_BARS_H;
        ctx.fillStyle = u > 0.5 ? accent : "rgba(148,163,184,0.35)";
        ctx.fillRect(x - bw / 2, B_BOTTOM - bh, bw, bh);
      }

      if (st.eip) {
        ctx.strokeStyle = paradigm;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let n = 0; n < 12; n += 1) {
          const x = xOfB(n);
          const y = yOfB(path[n].base);
          if (n === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        for (let n = 0; n < 12; n += 1) {
          ctx.fillStyle = paradigm;
          ctx.beginPath();
          ctx.arc(xOfB(n), yOfB(path[n].base), 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = "10px " + MONO_FONT;
        ctx.fillStyle = paradigm;
        ctx.textAlign = "right";
        ctx.fillText(path[11].base.toFixed(2) + " gwei", padL + plotW - 4, yOfB(path[11].base) - 8);
      } else {
        ctx.font = "11px " + UI_FONT;
        ctx.fillStyle = muted;
        ctx.textAlign = "center";
        ctx.fillText("第一價格拍賣：每筆交易付自己出的價，沒有會被燒掉的基礎費用", padL + plotW / 2, B_TOP + B_LINE_H / 2);
      }

      ctx.font = "10px " + MONO_FONT;
      ctx.fillStyle = muted;
      ctx.textAlign = "center";
      for (let n = 0; n < 12; n += 3) ctx.fillText("第 " + (n + 1) + " 塊", xOfB(n), B_BOTTOM + 10);

      sCut.set(threshold.toFixed(2) + " gwei");
      sCount.set(first.included.length + " / " + first.items.length);
      sUtil.set(Math.round(util0 * 100) + "%");
      sMine.set(mineIn ? "入選" : "落選");
      sFee.set(myFee.toFixed(6) + " ETH");
      sBase.set(st.eip ? path[11].base.toFixed(2) + " gwei" : "不適用");
    }

    draw();
  }

  /* =========================================================
     Lab 3：最終性與分叉選擇
     ========================================================= */

  // Nakamoto 的追趕機率：攻擊者落後 z 塊時，最終仍能追平的機率
  function attackerProb(q, z) {
    if (q <= 0) return 0;
    if (q >= 0.5) return 1;
    const p = 1 - q;
    const lambda = z * (q / p);
    let sum = 1;
    let term = Math.exp(-lambda);
    for (let i = 1; i <= z; i += 1) {
      term = (term * lambda) / i;
      sum -= term * (1 - Math.pow(q / p, z - i));
    }
    if (sum < 0) return 0;
    if (sum > 1) return 1;
    return sum;
  }

  function zFor(q, target) {
    for (let z = 1; z <= 400; z += 1) if (attackerProb(q, z) <= target) return z;
    return -1;
  }

  function labFinality(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 366;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;

    const accent = cssOf(kit, "--accent", "#38bdf8");
    const soft = cssOf(kit, "--bg-soft", "#0f1420");
    const muted = cssOf(kit, "--muted", "#94a3b8");
    const textCol = cssOf(kit, "--text", "#e2e8f0");
    const border = cssOf(kit, "--border", "#1e293b");
    const critical = cssOf(kit, "--critical", "#f87171");
    const paradigm = cssOf(kit, "--paradigm", "#a78bfa");

    const st = { q: 30, z: 6, bt: 12, bft: false };

    const sProb = kit.stat("重組成功機率", "—");
    const sNeed = kit.stat("達 0.1% 所需確認數", "—");
    const sTime = kit.stat("最終性時間", "—");
    const sBound = kit.stat("安全邊界", "—");

    kit.slider({
      label: "攻擊者算力或質押占比",
      min: 0,
      max: 49,
      step: 1,
      value: st.q,
      unit: "%",
      hint: "攻擊者能控制的出塊權重。越接近一半，重組成本越低，機率最終性也越不可靠。",
      onInput(v) {
        st.q = v;
        draw();
      },
    });
    kit.slider({
      label: "確認數 z",
      min: 1,
      max: 20,
      step: 1,
      value: st.z,
      unit: " 塊",
      hint: "交易被包進區塊後，後面又疊了幾塊。機率最終性靠這個數字換取安全。",
      onInput(v) {
        st.z = v;
        draw();
      },
    });
    kit.slider({
      label: "每個確認的間隔",
      min: 1,
      max: 60,
      step: 1,
      value: st.bt,
      unit: " 秒",
      hint: "比特幣約 600 秒、以太坊約 12 秒。間隔越短，同樣的確認數換到的時間越少。",
      onInput(v) {
        st.bt = v;
        draw();
      },
    });
    const btnMode = kit.button("切換為確定性最終性（BFT）", function () {
      st.bft = !st.bft;
      btnMode.textContent = st.bft ? "切換為機率最終性（PoW）" : "切換為確定性最終性（BFT）";
      draw();
    });

    kit.note(
      "該觀察什麼：在機率最終性下，把確認數從 1 拉到 6，重組機率會掉好幾個數量級，但永遠不會是零；把攻擊者占比推到 40% 以上，同樣的確認數就幾乎沒有保障，這就是為什麼 51% 攻擊是分界線。切到確定性最終性之後，規則完全反過來：只要攻擊者低於三分之一，兩個 epoch 之後就不可推翻；一旦超過三分之一，鏈會直接停止出塊而不是被改寫。兩種設計沒有誰比較安全，只是把風險從「可能被改寫」換成「可能不能動」。"
    );

    function draw() {
      const q = st.q / 100;
      const z = Math.round(st.z);
      const prob = attackerProb(q, z);
      const need = zFor(q, 0.001);
      const attLen = Math.max(0, Math.floor((z * q) / (1 - q)));
      const finalTime = st.bft ? 2 * st.bt : z * st.bt;
      const bftSafe = q < 1 / 3;

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = soft;
      ctx.fillRect(0, 0, W, H);

      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = textCol;
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillText(
        st.bft ? "確定性最終性：2/3 多數決，兩個 epoch 後定案" : "機率最終性：誠實鏈與攻擊者私有鏈的賽跑",
        12,
        16
      );

      // ---------- Panel A：兩條鏈 ----------
      const inner = W - 24;
      const boxW = Math.max(6, Math.min(24, Math.floor(inner / (z + 1)) - 3));
      const boxH = 20;

      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = muted;
      ctx.fillText("誠實鏈：交易區塊 + " + z + " 個確認", 12, 40);
      for (let i = 0; i <= z; i += 1) {
        const x = 12 + i * (boxW + 3);
        ctx.fillStyle = i === 0 ? mixColor(soft, paradigm, 0.55) : mixColor(soft, accent, 0.35);
        rrect(ctx, x, 50, boxW, boxH, 3);
        ctx.fill();
        ctx.strokeStyle = i === 0 ? paradigm : border;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle = muted;
      ctx.fillText("攻擊者私有鏈：平均只有 " + attLen + " 塊", 12, 88);
      for (let i = 0; i < attLen; i += 1) {
        const x = 12 + i * (boxW + 3);
        ctx.fillStyle = mixColor(soft, critical, 0.4);
        rrect(ctx, x, 98, boxW, boxH, 3);
        ctx.fill();
        ctx.strokeStyle = critical;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (attLen === 0) {
        ctx.font = "10px " + UI_FONT;
        ctx.fillStyle = critical;
        ctx.fillText("（攻擊者還沒挖出任何一塊）", 12, 108);
      }

      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = muted;
      ctx.fillText(
        st.bft
          ? "確定性最終性不靠賽跑：只要 2/3 誠實，定案後不可能被改寫"
          : "攻擊者必須追平 " + z + " 塊的差距，機率隨確認數增加而下降",
        12,
        134
      );

      // ---------- Panel B：機率曲線或門檻圖 ----------
      const padL = 46;
      const padR = 12;
      const plotW = W - padL - padR;
      const P_TOP = 164;
      const P_H = 148;
      const P_BOTTOM = P_TOP + P_H;

      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.strokeRect(padL + 0.5, P_TOP + 0.5, plotW - 1, P_H - 1);

      if (!st.bft) {
        const LOG_MIN = -9;
        const yOfP = function (p) {
          const lp = Math.log10(Math.max(p, Math.pow(10, LOG_MIN)));
          return P_BOTTOM - ((lp - LOG_MIN) / (0 - LOG_MIN)) * P_H;
        };
        const xOfZ = function (zz) { return padL + ((zz - 1) / 19) * plotW; };

        ctx.font = "10px " + MONO_FONT;
        ctx.fillStyle = muted;
        ctx.textAlign = "right";
        for (let e = 0; e <= 3; e += 1) {
          const v = Math.pow(10, -e * 3);
          ctx.fillText("1e-" + e * 3, padL - 6, yOfP(v));
        }
        ctx.textAlign = "center";
        for (let zz = 1; zz <= 20; zz += 5) ctx.fillText(String(zz), xOfZ(zz), P_BOTTOM + 10);

        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = paradigm;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, yOfP(0.01) + 0.5);
        ctx.lineTo(padL + plotW, yOfP(0.01) + 0.5);
        ctx.stroke();
        ctx.strokeStyle = muted;
        ctx.beginPath();
        ctx.moveTo(padL, yOfP(0.001) + 0.5);
        ctx.lineTo(padL + plotW, yOfP(0.001) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "10px " + UI_FONT;
        ctx.textAlign = "left";
        ctx.fillStyle = paradigm;
        ctx.fillText("1%", padL + 4, yOfP(0.01) - 7);
        ctx.fillStyle = muted;
        ctx.fillText("0.1%", padL + 4, yOfP(0.001) - 7);

        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let zz = 1; zz <= 20; zz += 1) {
          const x = xOfZ(zz);
          const y = yOfP(attackerProb(q, zz));
          if (zz === 1) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        const cx = xOfZ(z);
        const cy = yOfP(prob);
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = soft;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.font = "600 11px " + MONO_FONT;
        ctx.fillStyle = accent;
        ctx.textAlign = cx > padL + plotW - 70 ? "right" : "left";
        ctx.fillText(
          "z=" + z + "：" + (prob * 100).toFixed(prob < 0.001 ? 5 : 3) + "%",
          cx + (cx > padL + plotW - 70 ? -8 : 8),
          cy - 10
        );

        ctx.textAlign = "left";
        ctx.font = "11px " + UI_FONT;
        ctx.fillStyle = muted;
        ctx.fillText("縱軸：重組成功機率（對數）　橫軸：確認數 z", padL, P_TOP - 10);
      } else {
        const xOfQ = function (qq) { return padL + (qq / 0.5) * plotW; };
        const th = xOfQ(1 / 3);

        ctx.fillStyle = mixColor(soft, accent, 0.16);
        ctx.fillRect(padL + 1, P_TOP + 1, th - padL - 1, P_H - 2);
        ctx.fillStyle = mixColor(soft, critical, 0.16);
        ctx.fillRect(th, P_TOP + 1, padL + plotW - th - 1, P_H - 2);

        ctx.strokeStyle = paradigm;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(th, P_TOP);
        ctx.lineTo(th, P_BOTTOM);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = "600 11px " + UI_FONT;
        ctx.textAlign = "center";
        ctx.fillStyle = accent;
        ctx.fillText("可達成最終性", (padL + th) / 2, P_TOP + P_H / 2 - 8);
        ctx.fillStyle = critical;
        ctx.fillText("停止出塊", (th + padL + plotW) / 2, P_TOP + P_H / 2 - 8);
        ctx.font = "10px " + MONO_FONT;
        ctx.fillStyle = muted;
        ctx.fillText("攻擊者 < 1/3", (padL + th) / 2, P_TOP + P_H / 2 + 8);
        ctx.fillText("攻擊者 ≥ 1/3", (th + padL + plotW) / 2, P_TOP + P_H / 2 + 8);

        const cx = xOfQ(q);
        ctx.strokeStyle = textCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, P_TOP + 6);
        ctx.lineTo(cx, P_BOTTOM - 6);
        ctx.stroke();
        ctx.fillStyle = textCol;
        ctx.beginPath();
        ctx.arc(cx, P_TOP + P_H / 2, 4.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = "10px " + MONO_FONT;
        ctx.fillStyle = muted;
        ctx.textAlign = "center";
        for (let k = 0; k <= 5; k += 1) ctx.fillText(k * 10 + "%", xOfQ(k / 10), P_BOTTOM + 10);

        ctx.textAlign = "left";
        ctx.font = "11px " + UI_FONT;
        ctx.fillStyle = muted;
        ctx.fillText("橫軸：攻擊者占比　定案時間 = 2 個 epoch = " + 2 * st.bt + " 秒", padL, P_TOP - 10);
      }

      if (st.bft) {
        sProb.set(bftSafe ? "0（已定案）" : "無法定案");
        sNeed.set("不適用");
        sTime.set(finalTime + " 秒");
        sBound.set(bftSafe ? "確定性（需 2/3 誠實）" : "活性喪失（停止出塊）");
      } else {
        sProb.set((prob * 100).toFixed(prob < 0.001 ? 5 : 3) + "%");
        sNeed.set(need < 0 ? "超過 400 塊" : need + " 塊");
        sTime.set(finalTime + " 秒");
        sBound.set("機率性（永不為零）");
      }
    }

    draw();
  }

  window.BOOK.LABS = [
    {
      id: "lab-merkle",
      title: "默克爾證明、簽章與竄改偵測",
      desc:
        "把八筆交易建成一棵默克爾樹，選一筆交易看驗證者只靠三個兄弟雜湊就能重算到根雜湊。套用竄改後觀察位元翻轉、證明驗證與簽章驗證如何同時失效。",
      tag: "密碼學承諾",
      nodeId: "n1-1",
      mount: labMerkle,
    },
    {
      id: "lab-gas",
      title: "區塊空間拍賣：從第一價格到 EIP-1559",
      desc:
        "調整區塊 Gas 上限、待處理交易數與需求壓力，看入選門檻如何隨容量與需求移動；再切換計價機制，觀察基礎費用在十二個區塊中的走勢與你自己那筆交易的下場。",
      tag: "Gas 與區塊空間",
      nodeId: "n4-2",
      mount: labGas,
    },
    {
      id: "lab-finality",
      title: "最終性與分叉選擇",
      desc:
        "用 Nakamoto 的追趕機率公式畫出重組風險隨確認數下降的曲線，再切換到確定性最終性，比較「可能被改寫」與「可能停止出塊」這兩種完全不同的風險。",
      tag: "共識與最終性",
      nodeId: "n3-6",
      mount: labFinality,
    },
  ];
})();
