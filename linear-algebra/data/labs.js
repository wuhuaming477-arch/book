window.BOOK = window.BOOK || {};

/* 三個互動實驗室：純前端、確定性、無外部依賴；顏色一律用 kit.cssVar 取主題變數 */

function laFmt(v, digits) {
  const n = Number(v);
  if (!Number.isFinite(n)) return '—';
  return n.toFixed(digits == null ? 2 : digits);
}

function laLcg(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* 單邊 Jacobi SVD：回傳 { B, V, sigma }，其中 A ≈ B · Vᵀ，B 的行向量互相正交 */
function laJacobiSvd(A) {
  const m = A.length;
  const n = A[0].length;
  const B = A.map((row) => row.slice());
  const V = [];
  for (let j = 0; j < n; j++) {
    const col = new Array(n).fill(0);
    col[j] = 1;
    V.push(col);
  }
  for (let sweep = 0; sweep < 60; sweep++) {
    let rotated = false;
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        let alpha = 0;
        let pp = 0;
        let qq = 0;
        for (let i = 0; i < m; i++) {
          alpha += B[i][p] * B[i][q];
          pp += B[i][p] * B[i][p];
          qq += B[i][q] * B[i][q];
        }
        if (Math.abs(alpha) <= 1e-12 * Math.sqrt(pp * qq) || Math.abs(alpha) < 1e-14) continue;
        const beta = pp - qq;
        const theta = 0.5 * Math.atan2(-2 * alpha, beta);
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        for (let i = 0; i < m; i++) {
          const x = B[i][p];
          const y = B[i][q];
          B[i][p] = c * x - s * y;
          B[i][q] = s * x + c * y;
        }
        for (let i = 0; i < n; i++) {
          const x = V[p][i];
          const y = V[q][i];
          V[p][i] = c * x - s * y;
          V[q][i] = s * x + c * y;
        }
        rotated = true;
      }
    }
    if (!rotated) break;
  }
  const sigma = [];
  for (let j = 0; j < n; j++) {
    let acc = 0;
    for (let i = 0; i < m; i++) acc += B[i][j] * B[i][j];
    sigma.push(Math.sqrt(acc));
  }
  return { B, V, sigma, m, n };
}

/* ================= 實驗室一：矩陣變換與特徵方向 ================= */
function laMountTransform(body, kit) {
  const W = 520;
  const H = 400;
  const cv = kit.canvas(W, H);
  const ctx = cv.ctx;
  const col = {
    accent: kit.cssVar('--accent'),
    muted: kit.cssVar('--muted'),
    text: kit.cssVar('--text'),
    border: kit.cssVar('--border'),
    soft: kit.cssVar('--bg-soft'),
    crit: kit.cssVar('--critical'),
    high: kit.cssVar('--high'),
    para: kit.cssVar('--paradigm'),
  };
  const S = 36;
  const ox = W / 2;
  const oy = H / 2;
  const px = (x) => ox + x * S;
  const py = (y) => oy - y * S;
  const M = { a: 1.4, b: 0.5, c: 0.2, d: 0.8 };
  const defaults = Object.assign({}, M);

  const sDet = kit.stat('det（面積倍率）', '—');
  const sTr = kit.stat('跡 tr', '—');
  const sDisc = kit.stat('判別式 Δ', '—');
  const sLam = kit.stat('特徵值', '—');
  const sDiag = kit.stat('可對角化', '—');

  function eigen() {
    const tr = M.a + M.d;
    const det = M.a * M.d - M.b * M.c;
    const disc = (M.a - M.d) * (M.a - M.d) + 4 * M.b * M.c;
    const out = { tr, det, disc, vectors: [], lam: [] };
    if (disc >= -1e-12) {
      const root = Math.sqrt(Math.max(0, disc));
      const l1 = (tr + root) / 2;
      const l2 = (tr - root) / 2;
      out.lam = [l1, l2];
      [l1, l2].forEach((lam) => {
        const c1 = [M.b, lam - M.a];
        const c2 = [lam - M.d, M.c];
        const n1 = Math.hypot(c1[0], c1[1]);
        const n2 = Math.hypot(c2[0], c2[1]);
        const pick = n1 >= n2 ? c1 : c2;
        const norm = Math.hypot(pick[0], pick[1]);
        out.vectors.push(norm > 1e-9 ? [pick[0] / norm, pick[1] / norm] : [1, 0]);
      });
    } else {
      const re = tr / 2;
      const im = Math.sqrt(-disc) / 2;
      out.lam = [re, im];
    }
    return out;
  }

  function arrow(x1, y1, x2, y2, color) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1) return;
    const ux = dx / len;
    const uy = dy / len;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px(x1), py(y1));
    ctx.lineTo(px(x2), py(y2));
    ctx.stroke();
    const hx = px(x2);
    const hy = py(y2);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx - ux * 9 - uy * 4, hy + uy * 9 - ux * 4);
    ctx.lineTo(hx - ux * 9 + uy * 4, hy + uy * 9 + ux * 4);
    ctx.closePath();
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = col.soft;
    ctx.fillRect(0, 0, W, H);

    // 原始網格
    ctx.globalAlpha = 1;
    ctx.lineWidth = 1;
    ctx.strokeStyle = col.border;
    for (let k = -8; k <= 8; k++) {
      ctx.beginPath();
      ctx.moveTo(px(k), 0);
      ctx.lineTo(px(k), H);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, py(k));
      ctx.lineTo(W, py(k));
      ctx.stroke();
    }

    // 變換後的網格
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = col.muted;
    const R = 9;
    for (let k = -R; k <= R; k++) {
      ctx.beginPath();
      ctx.moveTo(px(M.a * k + M.b * -R), py(M.c * k + M.d * -R));
      ctx.lineTo(px(M.a * k + M.b * R), py(M.c * k + M.d * R));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px(M.a * -R + M.b * k), py(M.c * -R + M.d * k));
      ctx.lineTo(px(M.a * R + M.b * k), py(M.c * R + M.d * k));
      ctx.stroke();
    }

    // 座標軸
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = col.text;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(W, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, H);
    ctx.stroke();

    // 單位圓的像（橢圓）
    ctx.globalAlpha = 1;
    ctx.strokeStyle = col.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * Math.PI * 2;
      const x = Math.cos(t);
      const y = Math.sin(t);
      const X = px(M.a * x + M.b * y);
      const Y = py(M.c * x + M.d * y);
      if (i === 0) ctx.moveTo(X, Y);
      else ctx.lineTo(X, Y);
    }
    ctx.stroke();

    // 特徵方向
    const e = eigen();
    if (e.vectors.length) {
      e.vectors.forEach((v, idx) => {
        const lam = e.lam[idx];
        ctx.strokeStyle = col.para;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(px(-9 * v[0]), py(-9 * v[1]));
        ctx.lineTo(px(9 * v[0]), py(9 * v[1]));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = col.para;
        ctx.beginPath();
        ctx.arc(px(lam * v[0]), py(lam * v[1]), 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 標準基的像
    ctx.globalAlpha = 1;
    arrow(0, 0, M.a, M.c, col.high);
    arrow(0, 0, M.b, M.d, col.crit);

    // 讀數
    sDet.set(laFmt(e.det, 3) + (e.det < 0 ? '（翻轉）' : ''));
    sTr.set(laFmt(e.tr, 3));
    sDisc.set(laFmt(e.disc, 3));
    if (e.disc >= -1e-12) {
      sLam.set(laFmt(e.lam[0], 3) + ' / ' + laFmt(e.lam[1], 3));
      if (e.disc > 1e-9) sDiag.set('是（兩個實方向）');
      else if (Math.abs(M.b) < 1e-9 && Math.abs(M.c) < 1e-9) sDiag.set('是（純量矩陣）');
      else sDiag.set('否（重根、僅一個方向）');
    } else {
      sLam.set(laFmt(e.lam[0], 3) + ' ± ' + laFmt(e.lam[1], 3) + 'i');
      sDiag.set('否（複數特徵值）');
    }
  }

  const mk = (key, label, hint) =>
    kit.slider({
      label: label,
      min: -3,
      max: 3,
      step: 0.05,
      value: M[key],
      hint: hint,
      onInput(v) {
        M[key] = v;
        draw();
      },
    });

  const sa = mk('a', 'a', '矩陣 [[a, b], [c, d]] 的 a（第一行第一列）');
  const sb = mk('b', 'b', 'b：把 e₂ 送到 (b, d) 的橫向分量');
  const sc = mk('c', 'c', 'c：把 e₁ 送到 (a, c) 的縱向分量');
  const sd = mk('d', 'd', 'd：把 e₂ 送到 (b, d) 的縱向分量');
  const all = { a: sa, b: sb, c: sc, d: sd };

  kit.button('重設', () => {
    Object.keys(defaults).forEach((k) => all[k].set(defaults[k]));
  });
  kit.button('旋轉約 60°', () => {
    all.a.set(0.5);
    all.b.set(-0.85);
    all.c.set(0.85);
    all.d.set(0.5);
  });
  kit.button('剪切', () => {
    all.a.set(1);
    all.b.set(1);
    all.c.set(0);
    all.d.set(1);
  });
  kit.button('鏡射', () => {
    all.a.set(-1);
    all.b.set(0);
    all.c.set(0);
    all.d.set(1);
  });

  draw();
  kit.note(
    '該觀察什麼：藍線是單位圓的像（面積倍率就是 det，det 為負代表定向被翻轉）；綠色虛線是不會被轉向的特徵方向，綠點是該方向被縮放後的落點。拖到判別式 Δ 變成負數時，會發現整個平面上沒有任何方向保持不動——這就是複數特徵值的幾何來源；把 b 與 c 調成 0、a 與 d 相等，就會看到不可對角化的重根情形。'
  );
}

/* ================= 實驗室二：最小平方法投影 ================= */
function laMountLeastSquares(body, kit) {
  const W = 560;
  const H = 380;
  const cv = kit.canvas(W, H);
  const ctx = cv.ctx;
  const col = {
    accent: kit.cssVar('--accent'),
    muted: kit.cssVar('--muted'),
    text: kit.cssVar('--text'),
    border: kit.cssVar('--border'),
    soft: kit.cssVar('--bg-soft'),
    crit: kit.cssVar('--critical'),
    high: kit.cssVar('--high'),
    para: kit.cssVar('--paradigm'),
  };
  const S = 44;
  const ox = W / 2;
  const oy = H / 2;
  const pts = [
    { x: -4.2, y: -2.6 },
    { x: -2.6, y: -1.9 },
    { x: -1.1, y: -0.4 },
    { x: 0.4, y: 0.9 },
    { x: 1.9, y: 1.2 },
    { x: 3.4, y: 2.7 },
  ];
  let seedCounter = 1;

  const sSlope = kit.stat('斜率 m', '—');
  const sInter = kit.stat('截距 b', '—');
  const sSSR = kit.stat('殘差平方和', '—');
  const sCount = kit.stat('點數', String(pts.length));
  const sCorr = kit.stat('相關係數 r', '—');

  function fit() {
    const n = pts.length;
    if (n < 2) return null;
    let sx = 0;
    let sy = 0;
    let sxx = 0;
    let sxy = 0;
    let syy = 0;
    for (const p of pts) {
      sx += p.x;
      sy += p.y;
      sxx += p.x * p.x;
      sxy += p.x * p.y;
      syy += p.y * p.y;
    }
    const mx = sx / n;
    const my = sy / n;
    const sxxC = sxx - n * mx * mx;
    const sxyC = sxy - n * mx * my;
    const syyC = syy - n * my * my;
    if (Math.abs(sxxC) < 1e-9) return { vertical: true, mx, my, ssr: 0, r: 0 };
    const m = sxyC / sxxC;
    const b = my - m * mx;
    let ssr = 0;
    for (const p of pts) {
      const e = p.y - (m * p.x + b);
      ssr += e * e;
    }
    const r = sxxC > 1e-12 && syyC > 1e-12 ? sxyC / Math.sqrt(sxxC * syyC) : 0;
    return { m, b, ssr, r, mx, my };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = col.soft;
    ctx.fillRect(0, 0, W, H);

    ctx.lineWidth = 1;
    ctx.strokeStyle = col.border;
    for (let k = -7; k <= 7; k++) {
      ctx.beginPath();
      ctx.moveTo(ox + k * S, 0);
      ctx.lineTo(ox + k * S, H);
      ctx.stroke();
    }
    for (let k = -5; k <= 5; k++) {
      ctx.beginPath();
      ctx.moveTo(0, oy - k * S);
      ctx.lineTo(W, oy - k * S);
      ctx.stroke();
    }
    ctx.strokeStyle = col.text;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, oy);
    ctx.lineTo(W, oy);
    ctx.moveTo(ox, 0);
    ctx.lineTo(ox, H);
    ctx.stroke();
    ctx.globalAlpha = 1;

    const f = fit();
    if (f && !f.vertical) {
      // 殘差豎線
      ctx.strokeStyle = col.crit;
      ctx.lineWidth = 1.5;
      for (const p of pts) {
        ctx.beginPath();
        ctx.moveTo(ox + p.x * S, oy - p.y * S);
        ctx.lineTo(ox + p.x * S, oy - (f.m * p.x + f.b) * S);
        ctx.stroke();
      }
      // 擬合直線
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      const xL = -8;
      const xR = 8;
      ctx.moveTo(ox + xL * S, oy - (f.m * xL + f.b) * S);
      ctx.lineTo(ox + xR * S, oy - (f.m * xR + f.b) * S);
      ctx.stroke();
    } else if (f && f.vertical) {
      ctx.strokeStyle = col.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(ox + f.mx * S, 0);
      ctx.lineTo(ox + f.mx * S, H);
      ctx.stroke();
    }

    // 資料點
    for (const p of pts) {
      ctx.fillStyle = col.high;
      ctx.beginPath();
      ctx.arc(ox + p.x * S, oy - p.y * S, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    sCount.set(String(pts.length));
    if (!f) {
      sSlope.set('—');
      sInter.set('—');
      sSSR.set('—');
      sCorr.set('—');
    } else if (f.vertical) {
      sSlope.set('垂直線');
      sInter.set('—');
      sSSR.set('0（x 全相同）');
      sCorr.set('—');
    } else {
      sSlope.set(laFmt(f.m, 3));
      sInter.set(laFmt(f.b, 3));
      sSSR.set(laFmt(f.ssr, 3));
      sCorr.set(laFmt(f.r, 3));
    }
  }

  cv.el.addEventListener('click', (e) => {
    const rect = cv.el.getBoundingClientRect();
    const sx = (e.clientX - rect.left) * (W / (rect.width || W));
    const sy = (e.clientY - rect.top) * (H / (rect.height || H));
    let hit = -1;
    let best = 13;
    pts.forEach((p, i) => {
      const d = Math.hypot(ox + p.x * S - sx, oy - p.y * S - sy);
      if (d < best) {
        best = d;
        hit = i;
      }
    });
    if (hit >= 0) pts.splice(hit, 1);
    else pts.push({ x: (sx - ox) / S, y: (oy - sy) / S });
    draw();
  });

  kit.button('隨機生成 8 點', () => {
    const rnd = laLcg(20261216 + seedCounter * 7919);
    seedCounter += 1;
    pts.length = 0;
    for (let i = 0; i < 8; i++) {
      const x = -5 + (10 * (i + 0.5)) / 8 + (rnd() - 0.5) * 0.5;
      const y = 0.55 * x + (rnd() - 0.5) * 3.2;
      pts.push({ x, y });
    }
    draw();
  });
  kit.button('清除全部', () => {
    pts.length = 0;
    draw();
  });
  kit.button('還原預設點', () => {
    pts.length = 0;
    [
      { x: -4.2, y: -2.6 },
      { x: -2.6, y: -1.9 },
      { x: -1.1, y: -0.4 },
      { x: 0.4, y: 0.9 },
      { x: 1.9, y: 1.2 },
      { x: 3.4, y: 2.7 },
    ].forEach((p) => pts.push(p));
    draw();
  });

  draw();
  kit.note(
    '該觀察什麼：在畫布上點一下可以新增資料點，點在既有點上會移除它。紅色豎線是殘差，直線是使殘差平方和最小的擬合線。試著在最右邊新增一個離群點（例如 x=4、y=-3），看整條線被拉走多少——這就是 ℓ₂ 對離群值敏感的具體代價；再把殘差平方和與相關係數一起看，你會發現 r 接近 1 不代表殘差小。'
  );
}

/* ================= 實驗室三：SVD 低秩近似 ================= */
function laBuildPattern(n, noise) {
  const rnd = laLcg(20261216);
  const A = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) {
      let v = 40 + 120 * (i / (n - 1)) + 60 * (j / (n - 1));
      if (i >= 4 && i <= 9 && j >= 3 && j <= 8) v = 215;
      if (i >= 11 && i <= 13 && j >= 10 && j <= 13) v = 95;
      if (noise) v += (rnd() - 0.5) * 60;
      row.push(Math.max(0, Math.min(255, v)));
    }
    A.push(row);
  }
  return A;
}

function laMountSvd(body, kit) {
  const N = 16;
  const CELL = 12;
  const IMG = N * CELL;
  const col = {
    accent: kit.cssVar('--accent'),
    muted: kit.cssVar('--muted'),
    text: kit.cssVar('--text'),
    border: kit.cssVar('--border'),
    soft: kit.cssVar('--bg-soft'),
    crit: kit.cssVar('--critical'),
    high: kit.cssVar('--high'),
    para: kit.cssVar('--paradigm'),
  };

  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexWrap = 'wrap';
  wrap.style.gap = '12px';
  wrap.style.justifyContent = 'center';
  kit.stage.appendChild(wrap);

  const cvOrig = kit.canvas(IMG, IMG);
  const cvRec = kit.canvas(IMG, IMG);
  const cvSpec = kit.canvas(216, IMG);
  [cvOrig, cvRec, cvSpec].forEach((c) => wrap.appendChild(c.el));

  const sK = kit.stat('保留秩 k', '—');
  const sErr = kit.stat('相對誤差', '—');
  const sEnergy = kit.stat('保留能量', '—');
  const sStore = kit.stat('儲存成本', '—');

  let withNoise = true;
  let A = laBuildPattern(N, withNoise);
  let svd = laJacobiSvd(A);
  let order = [];
  let totalEnergy = 0;
  let normA = 0;

  function prepare() {
    svd = laJacobiSvd(A);
    order = svd.sigma.map((s, i) => i).sort((p, q) => svd.sigma[q] - svd.sigma[p]);
    totalEnergy = svd.sigma.reduce((acc, s) => acc + s * s, 0) || 1;
    normA = 0;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) normA += A[i][j] * A[i][j];
    normA = Math.sqrt(normA) || 1;
  }

  function approx(k) {
    const out = [];
    for (let i = 0; i < N; i++) {
      const row = new Array(N).fill(0);
      for (let t = 0; t < k; t++) {
        const idx = order[t];
        const b = svd.B[i][idx];
        if (b === 0) continue;
        for (let j = 0; j < N; j++) row[j] += b * svd.V[idx][j];
      }
      out.push(row);
    }
    return out;
  }

  function paintImage(c, mat) {
    const c2 = c.ctx;
    c2.clearRect(0, 0, IMG, IMG);
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const g = Math.max(0, Math.min(255, Math.round(mat[i][j])));
        c2.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
        c2.fillRect(j * CELL, i * CELL, CELL, CELL);
      }
    }
  }

  function paintSpectrum(k) {
    const c2 = cvSpec.ctx;
    const w = cvSpec.w;
    const h = cvSpec.h;
    c2.clearRect(0, 0, w, h);
    c2.fillStyle = col.soft;
    c2.fillRect(0, 0, w, h);
    const maxS = svd.sigma[order[0]] || 1;
    const barW = (w - 16) / N;
    for (let t = 0; t < N; t++) {
      const idx = order[t];
      const ratio = svd.sigma[idx] / maxS;
      const bh = Math.max(2, ratio * (h - 30));
      c2.fillStyle = t < k ? col.accent : col.muted;
      c2.globalAlpha = t < k ? 1 : 0.45;
      c2.fillRect(8 + t * barW + 1, h - 18 - bh, barW - 2, bh);
    }
    c2.globalAlpha = 1;
    c2.fillStyle = col.text;
    c2.font = '11px monospace';
    c2.fillText('σ₁ … σ₁₆（降序）', 8, 12);
    c2.fillStyle = col.accent;
    c2.fillText('k = ' + k, w - 52, h - 4);
  }

  function render(k) {
    const rec = approx(k);
    paintImage(cvOrig, A);
    paintImage(cvRec, rec);
    paintSpectrum(k);

    let err = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const d = A[i][j] - rec[i][j];
        err += d * d;
      }
    }
    const rel = Math.sqrt(err) / normA;
    let kept = 0;
    for (let t = 0; t < k; t++) kept += svd.sigma[order[t]] * svd.sigma[order[t]];

    sK.set(String(k));
    sErr.set((rel * 100).toFixed(2) + '%');
    sEnergy.set(((kept / totalEnergy) * 100).toFixed(2) + '%');
    sStore.set(k * (N + N) + ' / ' + N * N);
  }

  const slider = kit.slider({
    label: '保留的秩 k',
    min: 1,
    max: N,
    step: 1,
    value: 4,
    hint: '只保留前 k 個奇異值（σ₁ 最大），其餘方向的能量全部丟掉。',
    onInput(v) {
      render(Math.round(v));
    },
  });

  kit.button('切換雜訊', () => {
    withNoise = !withNoise;
    A = laBuildPattern(N, withNoise);
    prepare();
    render(Math.round(slider.get()));
  });

  prepare();
  render(4);
  kit.note(
    '該觀察什麼：左邊是原始 16×16 灰階圖（漸層加方塊加固定種子的雜訊），中間是只保留前 k 個奇異值的重構，右邊是奇異值譜（亮色是保留的部分）。把 k 從 1 拖到 16，觀察能量百分比與相對誤差的關係：誤差約等於被丟掉能量的平方根。再按「切換雜訊」：去掉雜訊後譜會斷崖式下降，用極小的 k 就能重建；加回雜訊後譜的尾巴變平，k 必須拉大才看得清方塊邊緣——這就是「有效秩」由雜訊決定的原因。'
  );
}

window.BOOK.LABS = [
  {
    id: 'lab-transform',
    title: '矩陣變換與特徵方向',
    desc: '四個滑杆改變矩陣 [[a,b],[c,d]]，即時看到網格與單位圓如何被映射，並讀出行列式、跡、判別式與是否可對角化。',
    tag: '幾何 · 譜',
    nodeId: 'n6-1',
    mount: laMountTransform,
  },
  {
    id: 'lab-least-squares',
    title: '最小平方法投影',
    desc: '在畫布上點擊新增或移除資料點，即時擬合直線並畫出殘差豎線，讀出斜率、截距與殘差平方和。',
    tag: '投影 · 資料',
    nodeId: 'n5-4',
    mount: laMountLeastSquares,
  },
  {
    id: 'lab-svd',
    title: 'SVD 低秩近似',
    desc: '用一個合成的 16×16 灰階圖，拖動保留的秩 k，觀察重構影像、相對誤差與保留能量的變化。',
    tag: 'SVD · 壓縮',
    nodeId: 'n7-3',
    mount: laMountSvd,
  },
];
