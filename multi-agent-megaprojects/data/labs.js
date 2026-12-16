window.BOOK = window.BOOK || {};

/* 《多智能體工程》互動實驗室：關鍵路徑 / 上下文預算 / 錯誤級聯
   純前端、確定性、無外部依賴；顏色一律用 kit.cssVar 取，滑桿變動只重畫不重建 DOM。 */

window.BOOK.LABS = [
  /* =========================================================
     實驗室一：依賴圖與關鍵路徑（對應 n2-2）
     ========================================================= */
  {
    id: 'lab-critical-path',
    title: '依賴圖與關鍵路徑',
    desc: '九個子任務組成的依賴圖，每個任務有工期與前置條件。拖動並行度上限與其中兩個任務的工期，即時重算關鍵路徑、總工期與被阻塞的任務。',
    tag: '排程實驗',
    nodeId: 'n2-2',
    mount(body, kit) {
      const C = {
        accent: kit.cssVar('--accent'),
        crit: kit.cssVar('--critical'),
        muted: kit.cssVar('--muted'),
        line: kit.cssVar('--border-strong') || kit.cssVar('--border'),
        text: kit.cssVar('--text'),
        soft: kit.cssVar('--bg-soft'),
      };

      const TASKS = [
        { id: 'T1', name: '需求盤點', dur: 3, deps: [] },
        { id: 'T2', name: '介面契約', dur: 2, deps: ['T1'] },
        { id: 'T3', name: '舊碼分析', dur: 4, deps: ['T1'] },
        { id: 'T4', name: '資料模型', dur: 3, deps: ['T2'] },
        { id: 'T5', name: '轉接層', dur: 5, deps: ['T3', 'T4'] },
        { id: 'T6', name: '核心遷移', dur: 6, deps: ['T4'] },
        { id: 'T7', name: '測試撰寫', dur: 4, deps: ['T3'] },
        { id: 'T8', name: '整合驗證', dur: 3, deps: ['T5', 'T6', 'T7'] },
        { id: 'T9', name: '上線切換', dur: 2, deps: ['T8'] },
      ];
      const byId = {};
      const succ = {};
      for (const t of TASKS) {
        byId[t.id] = t;
        succ[t.id] = [];
      }
      for (const t of TASKS) for (const d of t.deps) succ[d].push(t.id);

      const ORDER = (function () {
        const deg = {};
        for (const t of TASKS) deg[t.id] = t.deps.length;
        const q = TASKS.filter((t) => t.deps.length === 0).map((t) => t.id);
        const out = [];
        while (q.length) {
          const id = q.shift();
          out.push(id);
          for (const s of succ[id]) {
            if (--deg[s] === 0) q.push(s);
          }
        }
        return out;
      })();

      const LAYOUT = (function () {
        const level = {};
        for (const id of ORDER) {
          let l = 0;
          for (const d of byId[id].deps) l = Math.max(l, level[d] + 1);
          level[id] = l;
        }
        const cols = {};
        for (const id of ORDER) (cols[level[id]] = cols[level[id]] || []).push(id);
        const pos = {};
        Object.keys(cols).forEach((k) => {
          cols[k].forEach((id, i) => {
            pos[id] = { col: Number(k), row: i };
          });
        });
        const maxCol = Math.max.apply(null, Object.keys(cols).map(Number));
        const maxRow = Math.max.apply(null, Object.keys(cols).map((c) => cols[c].length));
        return { pos: pos, maxCol: maxCol, maxRow: maxRow };
      })();

      const state = { par: 3, d6: 6, d7: 4 };

      function durations() {
        const out = {};
        for (const t of TASKS) {
          out[t.id] = t.id === 'T6' ? state.d6 : t.id === 'T7' ? state.d7 : t.dur;
        }
        return out;
      }

      function analyze(durs) {
        const es = {};
        const ef = {};
        const ls = {};
        const slack = {};
        for (const id of ORDER) {
          let s = 0;
          for (const d of byId[id].deps) s = Math.max(s, ef[d]);
          es[id] = s;
          ef[id] = s + durs[id];
        }
        const makespan = Math.max.apply(null, ORDER.map((id) => ef[id]));
        for (let i = ORDER.length - 1; i >= 0; i--) {
          const id = ORDER[i];
          let f = makespan;
          for (const s of succ[id]) f = Math.min(f, ls[s]);
          ls[id] = f - durs[id];
        }
        const critical = new Set();
        for (const id of ORDER) {
          slack[id] = ls[id] - es[id];
          if (slack[id] === 0) critical.add(id);
        }
        return { es: es, ef: ef, ls: ls, slack: slack, makespan: makespan, critical: critical };
      }

      // 以並行度上限 K 做列表排程（關鍵任務優先），回傳實際起始與完成時間
      function simulate(durs, K, base) {
        const start = {};
        const finish = {};
        const remaining = new Set(ORDER);
        let running = [];
        let t = 0;
        let guard = 0;
        while (remaining.size && guard++ < 500) {
          running = running.filter((r) => r.end > t);
          const ready = [];
          for (const id of remaining) {
            const ok = byId[id].deps.every((d) => finish[d] != null && finish[d] <= t);
            if (ok) ready.push(id);
          }
          ready.sort((a, b) => {
            const ca = base.critical.has(a) ? 0 : 1;
            const cb = base.critical.has(b) ? 0 : 1;
            if (ca !== cb) return ca - cb;
            if (base.es[a] !== base.es[b]) return base.es[a] - base.es[b];
            return a < b ? -1 : a > b ? 1 : 0;
          });
          while (running.length < K && ready.length) {
            const id = ready.shift();
            start[id] = t;
            running.push({ id: id, end: t + durs[id] });
            remaining.delete(id);
          }
          if (!running.length) {
            t += 1;
            continue;
          }
          t = Math.min.apply(null, running.map((r) => r.end));
          for (const r of running) if (r.end === t) finish[r.id] = t;
        }
        return { start: start, finish: finish, makespan: t };
      }

      const W = 780;
      const PAD = 12;
      const ROWH = 72;
      const BOXH = 52;
      const YTOP = 22;
      const H = YTOP + LAYOUT.maxRow * ROWH + 34;
      const colW = (W - PAD * 2) / (LAYOUT.maxCol + 1);
      const boxW = Math.min(112, colW - 18);
      const xOf = (id) => PAD + LAYOUT.pos[id].col * colW;
      const yOf = (id) => YTOP + LAYOUT.pos[id].row * ROWH;

      const svg = kit.svg(
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="子任務依賴圖與關鍵路徑"></svg>',
        W,
        H
      );

      const statTotal = kit.stat('總工期', '');
      const statCrit = kit.stat('關鍵路徑任務數', '');
      const statEff = kit.stat('並行效率', '');
      const statBlock = kit.stat('被阻塞任務', '');

      function draw() {
        const durs = durations();
        const base = analyze(durs);
        const sim = simulate(durs, state.par, base);
        const serial = ORDER.reduce((s, id) => s + durs[id], 0);
        const blocked = ORDER.filter((id) => sim.start[id] > base.es[id]);
        const eff = Math.round((serial / (sim.makespan * state.par)) * 100);

        let edges = '';
        for (const t of TASKS) {
          for (const d of t.deps) {
            const x1 = xOf(d) + boxW;
            const y1 = yOf(d) + BOXH / 2;
            const x2 = xOf(t.id);
            const y2 = yOf(t.id) + BOXH / 2;
            const mx = (x1 + x2) / 2;
            const isCrit = base.critical.has(d) && base.critical.has(t.id) && base.ef[d] === base.es[t.id];
            edges +=
              '<path d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' C ' + mx.toFixed(1) + ' ' + y1.toFixed(1) + ', ' +
              mx.toFixed(1) + ' ' + y2.toFixed(1) + ', ' + x2.toFixed(1) + ' ' + y2.toFixed(1) +
              '" fill="none" stroke="' + (isCrit ? C.accent : C.line) + '" stroke-width="' + (isCrit ? 2.2 : 1.2) + '"></path>';
          }
        }

        let nodes = '';
        for (const t of TASKS) {
          const isCrit = base.critical.has(t.id);
          const isBlocked = sim.start[t.id] > base.es[t.id];
          const stroke = isCrit ? C.accent : isBlocked ? C.crit : C.line;
          const third = isBlocked
            ? '被阻塞 +' + (sim.start[t.id] - base.es[t.id]) + ' 天'
            : isCrit
              ? '關鍵路徑'
              : '浮動 ' + base.slack[t.id] + ' 天';
          nodes +=
            '<g>' +
            '<rect x="' + xOf(t.id).toFixed(1) + '" y="' + yOf(t.id).toFixed(1) + '" width="' + boxW.toFixed(1) + '" height="' + BOXH +
            '" rx="9" fill="' + C.soft + '" stroke="' + stroke + '" stroke-width="' + (isCrit ? 2 : 1.3) + '"' +
            (isBlocked ? ' stroke-dasharray="4 3"' : '') + '></rect>' +
            '<text x="' + (xOf(t.id) + 8).toFixed(1) + '" y="' + (yOf(t.id) + 18).toFixed(1) + '" font-size="12" fill="' + C.text + '">' +
            t.id + ' ' + t.name + '</text>' +
            '<text x="' + (xOf(t.id) + 8).toFixed(1) + '" y="' + (yOf(t.id) + 34).toFixed(1) + '" font-size="10.5" fill="' + C.muted + '">' +
            '工期 ' + durs[t.id] + ' 天 · 起始 ' + sim.start[t.id] + '</text>' +
            '<text x="' + (xOf(t.id) + 8).toFixed(1) + '" y="' + (yOf(t.id) + 47).toFixed(1) + '" font-size="10.5" fill="' +
            (isBlocked ? C.crit : isCrit ? C.accent : C.muted) + '">' + third + '</text>' +
            '</g>';
        }

        const legend =
          '<text x="' + PAD + '" y="' + (H - 12) + '" font-size="10.5" fill="' + C.muted + '">' +
          '橘色粗邊＝關鍵路徑（零浮動）· 紅色虛線＝受並行度上限而被延後 · 串行對照 ' + serial + ' 天</text>';

        svg.innerHTML = edges + nodes + legend;

        statTotal.set(sim.makespan + ' 天');
        statCrit.set(base.critical.size + ' 個');
        statEff.set(eff + '%');
        statBlock.set(blocked.length + ' 個');
      }

      kit.slider({
        label: '並行度上限',
        min: 1,
        max: 6,
        step: 1,
        value: state.par,
        unit: ' 路',
        hint: '同時最多可有幾個任務在執行；審查與合併的吞吐通常才是真正的上限。',
        onInput: function (v) {
          state.par = v;
          draw();
        },
      });
      kit.slider({
        label: '核心遷移（T6）工期',
        min: 2,
        max: 12,
        step: 1,
        value: state.d6,
        unit: ' 天',
        hint: '把它縮短到 2 天，關鍵路徑就會換到轉接層那條分支；拉長則只是讓總工期等量增加。',
        onInput: function (v) {
          state.d6 = v;
          draw();
        },
      });
      kit.slider({
        label: '測試撰寫（T7）工期',
        min: 1,
        max: 10,
        step: 1,
        value: state.d7,
        unit: ' 天',
        hint: '非關鍵任務一旦被延遲超過浮動時間，就會變成新的瓶頸。',
        onInput: function (v) {
          state.d7 = v;
          draw();
        },
      });

      draw();
      kit.note(
        '該觀察什麼：把並行度上限從 1 拉到 3，總工期會明顯下降；但繼續拉到 6 幾乎不再改善，因為關鍵路徑無法被並行度縮短，而且並行效率會一路下滑。再把「核心遷移」縮短到 2 天，會看到橘色的關鍵路徑換到另一條分支——這正是排程必須每週重算、而不是排一次就照著跑的原因。'
      );
    },
  },

  /* =========================================================
     實驗室二：上下文預算分配（對應 n4-6）
     ========================================================= */
  {
    id: 'lab-context-budget',
    title: '上下文預算分配',
    desc: '四個 Agent 角色與十二塊資訊（每塊有大小與重要性）。拖動總 Token 預算與壓縮率，即時看到每個角色分到多少、哪些資訊塊被丟棄，以及預計返工率。',
    tag: '頻寬實驗',
    nodeId: 'n4-6',
    mount(body, kit) {
      const C = {
        accent: kit.cssVar('--accent'),
        crit: kit.cssVar('--critical'),
        muted: kit.cssVar('--muted'),
        line: kit.cssVar('--border-strong') || kit.cssVar('--border'),
        text: kit.cssVar('--text'),
        soft: kit.cssVar('--bg-soft'),
        ok: kit.cssVar('--paradigm'),
      };

      const ROLES = [
        { id: 'plan', name: '規劃', share: 0.22 },
        { id: 'exec', name: '執行', share: 0.42 },
        { id: 'review', name: '審查', share: 0.24 },
        { id: 'sum', name: '彙整', share: 0.12 },
      ];

      const BLOCKS = [
        { id: 'B1', name: '需求規格', size: 9000, imp: 5, need: { plan: 3, exec: 2, review: 2, sum: 2 } },
        { id: 'B2', name: '架構決策紀錄', size: 6000, imp: 4, need: { plan: 3, exec: 2, review: 1, sum: 1 } },
        { id: 'B3', name: '介面契約', size: 5000, imp: 5, need: { plan: 2, exec: 3, review: 3, sum: 2 } },
        { id: 'B4', name: '任務樹', size: 4000, imp: 4, need: { plan: 3, exec: 2, review: 1, sum: 3 } },
        { id: 'B5', name: '相關檔案片段', size: 14000, imp: 5, need: { plan: 1, exec: 3, review: 2, sum: 1 } },
        { id: 'B6', name: '上游交接摘要', size: 7000, imp: 3, need: { plan: 1, exec: 2, review: 2, sum: 3 } },
        { id: 'B7', name: '已完成產物', size: 11000, imp: 4, need: { plan: 0, exec: 1, review: 3, sum: 3 } },
        { id: 'B8', name: '測試與基準結果', size: 8000, imp: 5, need: { plan: 1, exec: 1, review: 3, sum: 2 } },
        { id: 'B9', name: '未解決問題清單', size: 3000, imp: 5, need: { plan: 2, exec: 2, review: 3, sum: 3 } },
        { id: 'B10', name: '失敗案例庫', size: 5000, imp: 3, need: { plan: 1, exec: 2, review: 2, sum: 1 } },
        { id: 'B11', name: '專案規範與風格', size: 6000, imp: 2, need: { plan: 1, exec: 3, review: 2, sum: 1 } },
        { id: 'B12', name: '完整對話紀錄', size: 16000, imp: 1, need: { plan: 1, exec: 1, review: 1, sum: 1 } },
      ];

      const state = { budget: 60000, comp: 30 };

      function fmt(n) {
        return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      }

      function allocate(budgetTotal, compRate) {
        const keep = 1 - compRate;
        const rows = ROLES.map(function (role) {
          const budget = Math.round(budgetTotal * role.share);
          const cands = [];
          for (const b of BLOCKS) {
            const w = b.need[role.id] || 0;
            if (!w) continue;
            const eff = Math.max(1, Math.round(b.size * keep));
            cands.push({ b: b, eff: eff, value: b.imp * w, density: (b.imp * w) / eff });
          }
          cands.sort(function (x, y) {
            if (y.density !== x.density) return y.density - x.density;
            return x.b.id < y.b.id ? -1 : x.b.id > y.b.id ? 1 : 0;
          });
          const kept = [];
          const dropped = [];
          let used = 0;
          for (const c of cands) {
            if (used + c.eff <= budget) {
              used += c.eff;
              kept.push(c);
            } else {
              dropped.push(c);
            }
          }
          const needTotal = cands.reduce(function (s, c) {
            return s + c.eff;
          }, 0);
          const valueTotal = cands.reduce(function (s, c) {
            return s + c.value;
          }, 0);
          const valueDropped = dropped.reduce(function (s, c) {
            return s + c.value;
          }, 0);
          return {
            role: role,
            budget: budget,
            used: used,
            kept: kept,
            dropped: dropped,
            cands: cands,
            needTotal: needTotal,
            valueTotal: valueTotal,
            valueDropped: valueDropped,
          };
        });

        const keptTokens = rows.reduce(function (s, r) {
          return s + r.used;
        }, 0);
        const needTokens = rows.reduce(function (s, r) {
          return s + r.needTotal;
        }, 0);
        const instTotal = rows.reduce(function (s, r) {
          return s + r.cands.length;
        }, 0);
        const instDropped = rows.reduce(function (s, r) {
          return s + r.dropped.length;
        }, 0);
        const valueTotal = rows.reduce(function (s, r) {
          return s + r.valueTotal;
        }, 0);
        const valueDropped = rows.reduce(function (s, r) {
          return s + r.valueDropped;
        }, 0);
        const missed = valueTotal ? valueDropped / valueTotal : 0;
        const retention = needTokens ? keptTokens / needTokens : 0;
        const rework = Math.max(0.02, Math.min(0.9, 0.03 + 0.55 * missed + 0.22 * compRate));
        return {
          rows: rows,
          retention: retention,
          missed: missed,
          rework: rework,
          instTotal: instTotal,
          instDropped: instDropped,
        };
      }

      const W = 780;
      const ROW = 64;
      const H = 20 + ROLES.length * ROW + 28;
      const BARX = 120;
      const BARW = 380;
      const GRIDX = 528;

      const svg = kit.svg(
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="各角色的上下文預算與被丟棄的資訊塊"></svg>',
        W,
        H
      );

      const statBudget = kit.stat('總 Token 預算', '');
      const statKeep = kit.stat('資訊保留率', '');
      const statRework = kit.stat('預計返工率', '');
      const statDrop = kit.stat('被丟棄資訊塊', '');

      function draw() {
        const res = allocate(state.budget, state.comp / 100);
        let out = '';

        res.rows.forEach(function (row, i) {
          const y = 18 + i * ROW;
          const usedRatio = row.budget ? Math.min(1, row.used / row.budget) : 0;
          const keptIds = {};
          for (const k of row.kept) keptIds[k.b.id] = true;

          out +=
            '<text x="10" y="' + (y + 18) + '" font-size="13" fill="' + C.text + '">' + row.role.name + '</text>' +
            '<text x="10" y="' + (y + 36) + '" font-size="10.5" fill="' + C.muted + '">' + fmt(row.budget) + ' tok</text>';

          out +=
            '<rect x="' + BARX + '" y="' + (y + 8) + '" width="' + BARW + '" height="16" rx="4" fill="' + C.soft +
            '" stroke="' + C.line + '" stroke-width="1"></rect>' +
            '<rect x="' + BARX + '" y="' + (y + 8) + '" width="' + (BARW * usedRatio).toFixed(1) + '" height="16" rx="4" fill="' + C.accent +
            '" fill-opacity="0.85"></rect>' +
            '<text x="' + (BARX + 6) + '" y="' + (y + 20) + '" font-size="10.5" fill="' + C.text + '">用量 ' +
            Math.round(usedRatio * 100) + '%（' + fmt(row.used) + ' tok）</text>';

          out +=
            '<text x="' + BARX + '" y="' + (y + 40) + '" font-size="10.5" fill="' + C.muted + '">保留 ' +
            row.kept.length + ' / ' + row.cands.length + ' 塊 · 丟棄 ' + row.dropped.length + ' 塊</text>';

          BLOCKS.forEach(function (b, k) {
            const need = b.need[row.role.id] || 0;
            const bx = GRIDX + k * 20;
            if (!need) {
              out +=
                '<rect x="' + bx + '" y="' + (y + 8) + '" width="15" height="15" rx="3" fill="none" stroke="' + C.line +
                '" stroke-width="1" stroke-dasharray="2 3"></rect>';
              return;
            }
            const keptIt = keptIds[b.id];
            out +=
              '<rect x="' + bx + '" y="' + (y + 8) + '" width="15" height="15" rx="3" fill="' + (keptIt ? C.ok : 'none') +
              '" fill-opacity="' + (keptIt ? '0.75' : '0') + '" stroke="' + (keptIt ? C.ok : C.crit) + '" stroke-width="1.3"' +
              (keptIt ? '' : ' stroke-dasharray="3 2"') + '></rect>';
          });

          const droppedIds = row.dropped.map(function (c) {
            return c.b.id;
          });
          const shown = droppedIds.length > 8 ? droppedIds.slice(0, 8).join(' ') + ' 等 ' + droppedIds.length + ' 塊' : droppedIds.join(' ');
          out +=
            '<text x="' + GRIDX + '" y="' + (y + 40) + '" font-size="10" fill="' + (droppedIds.length ? C.crit : C.muted) + '">' +
            (droppedIds.length ? '丟棄：' + shown : '沒有丟棄任何資訊塊') + '</text>';
        });

        out +=
          '<text x="10" y="' + (H - 12) + '" font-size="10.5" fill="' + C.muted + '">' +
          '右側方格＝該角色需要的資訊塊（實心＝保留、紅虛線＝被丟棄、灰虛線＝此角色不需要）；方格順序為 B1 到 B12</text>';

        svg.innerHTML = out;

        statBudget.set(fmt(state.budget) + ' tok');
        statKeep.set(Math.round(res.retention * 100) + '%');
        statRework.set(Math.round(res.rework * 100) + '%');
        statDrop.set(
          Math.round((res.instDropped / Math.max(1, res.instTotal)) * 100) + '%（' + res.instDropped + ' / ' + res.instTotal + '）'
        );
      }

      kit.slider({
        label: '總 Token 預算',
        min: 20000,
        max: 400000,
        step: 10000,
        value: state.budget,
        unit: ' tok',
        hint: '整個專案可用的上下文總量；規劃 22%、執行 42%、審查 24%、彙整 12%。',
        onInput: function (v) {
          state.budget = v;
          draw();
        },
      });
      kit.slider({
        label: '壓縮率',
        min: 0,
        max: 70,
        step: 5,
        value: state.comp,
        unit: '%',
        hint: '摘要與壓縮能省下的比例；壓縮本身也會帶來失真，返工率會跟著上升。',
        onInput: function (v) {
          state.comp = v;
          draw();
        },
      });

      draw();
      kit.note(
        '該觀察什麼：預算從 2 萬拉到 6 萬，返工率掉得很快；再往上拉，改善幅度越來越小，最後卡在壓縮造成的失真底線——因為剩下的多半是低價值的完整對話紀錄。把壓縮率調高可以塞進更多塊，但壓縮本身會把前提與不確定性標記一起抹掉，返工率反而上升。真正的甜蜜點通常落在「剛好夠用」，而不是「盡量給滿」。'
      );
    },
  },

  /* =========================================================
     實驗室三：錯誤傳播與審查（對應 n6-3）
     ========================================================= */
  {
    id: 'lab-error-cascade',
    title: '錯誤傳播與審查',
    desc: '一條六環的交接鏈，每環有基礎錯誤率與成本。開關審查 Agent 與檢查點、拖動審查強度與熔斷閾值，即時看到錯誤在鏈上的衰減或放大、最終產物正確率與返工成本。',
    tag: '容錯實驗',
    nodeId: 'n6-3',
    mount(body, kit) {
      const C = {
        accent: kit.cssVar('--accent'),
        crit: kit.cssVar('--critical'),
        high: kit.cssVar('--high'),
        ok: kit.cssVar('--paradigm'),
        muted: kit.cssVar('--muted'),
        line: kit.cssVar('--border-strong') || kit.cssVar('--border'),
        text: kit.cssVar('--text'),
        soft: kit.cssVar('--bg-soft'),
      };

      const RINGS = [
        { name: '需求解析', p: 0.14, fix: 0.05, cost: 10 },
        { name: '任務切分', p: 0.12, fix: 0.05, cost: 12 },
        { name: '介面實作', p: 0.1, fix: 0.04, cost: 15 },
        { name: '資料遷移', p: 0.11, fix: 0.04, cost: 14 },
        { name: '整合測試', p: 0.09, fix: 0.03, cost: 12 },
        { name: '產出彙整', p: 0.08, fix: 0.03, cost: 10 },
      ];

      const state = { reviewOn: true, cpOn: true, s: 0.5, theta: 0.3 };

      function runSegment(from, to, e0, pMul, s, reviewOn, theta, trace) {
        let e = e0;
        let cost = 0;
        let rework = 0;
        let tripAt = -1;
        for (let i = from; i <= to; i++) {
          const r = RINGS[i - 1];
          const p = Math.min(0.6, r.p * pMul);
          const e1 = e * (1 - r.fix) + (1 - e) * p;
          let e2 = e1;
          if (reviewOn) {
            const caught = e1 * s;
            e2 = e1 * (1 - s) + caught * p * 0.6;
            rework += caught;
            cost += r.cost * (1 + 0.35 * s);
          } else {
            cost += r.cost;
          }
          e = e2;
          trace[i] = e;
          if (tripAt < 0 && e > theta) tripAt = i;
        }
        return { e: e, cost: cost, rework: rework, tripAt: tripAt };
      }

      function simulate(o) {
        const cps = o.cpOn ? [0, 2, 4, 6] : [0, 6];
        const trace = [0, 0, 0, 0, 0, 0, 0];
        let cpErr = 0;
        let cost = 0;
        let rework = 0;
        let trips = 0;
        for (let k = 1; k < cps.length; k++) {
          const from = cps[k - 1] + 1;
          const to = cps[k];
          const seg = runSegment(from, to, cpErr, 1, o.s, o.reviewOn, o.theta, trace);
          let e = seg.e;
          let c = seg.cost;
          let r = seg.rework;
          if (seg.tripAt >= 0 && trips < 2) {
            trips += 1;
            const again = runSegment(from, to, cpErr, 0.6, o.s, o.reviewOn, 9, trace);
            e = again.e;
            c += again.cost;
            r += again.rework + 1;
          }
          cost += c;
          rework += r;
          cpErr = e;
        }
        return { trace: trace, cost: cost, rework: rework, trips: trips, correct: 1 - trace[6] };
      }

      const W = 780;
      const PAD = 12;
      const SLOT = 108;
      const BOXW = 92;
      const BOXH = 78;
      const YTOP = 26;
      const H = YTOP + BOXH + 46;

      const svg = kit.svg(
        '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="六環交接鏈的錯誤率與最終產物正確率"></svg>',
        W,
        H
      );

      const statCorrect = kit.stat('最終正確率', '');
      const statRework = kit.stat('返工次數（期望）', '');
      const statCost = kit.stat('總成本', '');
      const statTrip = kit.stat('熔斷回滾', '');

      function levelColor(e) {
        if (e < 0.08) return C.ok;
        if (e < 0.2) return C.high;
        return C.crit;
      }

      function draw() {
        const res = simulate({
          reviewOn: state.reviewOn,
          cpOn: state.cpOn,
          s: state.s,
          theta: state.theta,
        });

        let out = '';
        const xOf = (i) => PAD + i * SLOT;

        for (let i = 1; i <= 6; i++) {
          const r = RINGS[i - 1];
          const e = res.trace[i];
          const x = xOf(i - 1);
          const col = levelColor(e);
          out +=
            '<g>' +
            '<rect x="' + x + '" y="' + YTOP + '" width="' + BOXW + '" height="' + BOXH + '" rx="9" fill="' + C.soft +
            '" stroke="' + col + '" stroke-width="1.6"></rect>' +
            '<text x="' + (x + 8) + '" y="' + (YTOP + 18) + '" font-size="11.5" fill="' + C.text + '">' + i + ' ' + r.name + '</text>' +
            '<text x="' + (x + 8) + '" y="' + (YTOP + 36) + '" font-size="13" fill="' + col + '">錯誤 ' +
            (e * 100).toFixed(1) + '%</text>' +
            '<rect x="' + (x + 8) + '" y="' + (YTOP + 44) + '" width="' + (BOXW - 16) + '" height="6" rx="3" fill="' + C.line + '"></rect>' +
            '<rect x="' + (x + 8) + '" y="' + (YTOP + 44) + '" width="' + Math.max(1, (BOXW - 16) * Math.min(1, e / 0.6)).toFixed(1) +
            '" height="6" rx="3" fill="' + col + '"></rect>' +
            '<text x="' + (x + 8) + '" y="' + (YTOP + 66) + '" font-size="10" fill="' + C.muted + '">基礎 ' +
            Math.round(r.p * 100) + '% · 成本 ' + r.cost + '</text>' +
            '</g>';

          const ax1 = x + BOXW + 2;
          const ax2 = x + SLOT - 4;
          const ay = YTOP + BOXH / 2;
          out +=
            '<line x1="' + ax1 + '" y1="' + ay + '" x2="' + ax2 + '" y2="' + ay + '" stroke="' + C.line + '" stroke-width="1.4"></line>' +
            '<polygon points="' + ax2 + ',' + ay + ' ' + (ax2 - 6) + ',' + (ay - 3.5) + ' ' + (ax2 - 6) + ',' + (ay + 3.5) +
            '" fill="' + C.line + '"></polygon>';
        }

        const ox = xOf(6);
        const oc = res.correct;
        const ocol = oc > 0.9 ? C.ok : oc > 0.75 ? C.high : C.crit;
        out +=
          '<g>' +
          '<rect x="' + ox + '" y="' + YTOP + '" width="' + BOXW + '" height="' + BOXH + '" rx="9" fill="' + C.soft +
          '" stroke="' + ocol + '" stroke-width="2"></rect>' +
          '<text x="' + (ox + 8) + '" y="' + (YTOP + 18) + '" font-size="11.5" fill="' + C.text + '">最終產物</text>' +
          '<text x="' + (ox + 8) + '" y="' + (YTOP + 38) + '" font-size="15" fill="' + ocol + '">' + (oc * 100).toFixed(1) + '%</text>' +
          '<text x="' + (ox + 8) + '" y="' + (YTOP + 54) + '" font-size="10" fill="' + C.muted + '">正確率</text>' +
          '<text x="' + (ox + 8) + '" y="' + (YTOP + 68) + '" font-size="10" fill="' + C.muted + '">熔斷 ' + res.trips + ' 次</text>' +
          '</g>';

        const cps = state.cpOn ? '檢查點：第 2、4、6 環' : '檢查點：關閉（整條鏈視為一段）';
        const rv = state.reviewOn ? '審查強度 ' + Math.round(state.s * 100) + '%' : '審查：關閉';
        out +=
          '<text x="' + PAD + '" y="' + (H - 14) + '" font-size="10.5" fill="' + C.muted + '">' +
          '數字為該環之後的累積錯誤率 · ' + rv + ' · 熔斷閾值 ' + Math.round(state.theta * 100) + '% · ' + cps + '</text>';

        svg.innerHTML = out;

        statCorrect.set((res.correct * 100).toFixed(1) + '%');
        statRework.set(res.rework.toFixed(1) + ' 次');
        statCost.set(res.cost.toFixed(0) + ' 單位');
        statTrip.set(res.trips + ' 次');
      }

      const btnReview = kit.button('審查 Agent：開', function () {
        state.reviewOn = !state.reviewOn;
        btnReview.textContent = '審查 Agent：' + (state.reviewOn ? '開' : '關');
        draw();
      });
      const btnCp = kit.button('檢查點：開', function () {
        state.cpOn = !state.cpOn;
        btnCp.textContent = '檢查點：' + (state.cpOn ? '開' : '關');
        draw();
      });

      kit.slider({
        label: '審查強度',
        min: 0,
        max: 90,
        step: 5,
        value: Math.round(state.s * 100),
        unit: '%',
        hint: '審查 Agent 能抓出錯誤的機率；強度愈高成本也愈高（每環成本 ×(1+0.35×強度)）。',
        onInput: function (v) {
          state.s = v / 100;
          draw();
        },
      });
      kit.slider({
        label: '熔斷閾值',
        min: 10,
        max: 60,
        step: 5,
        value: Math.round(state.theta * 100),
        unit: '%',
        hint: '某一環的累積錯誤率超過此值就熔斷，回滾到最近的檢查點重跑一次（最多兩次）。',
        onInput: function (v) {
          state.theta = v / 100;
          draw();
        },
      });

      draw();
      kit.note(
        '該觀察什麼：關掉審查時，錯誤率會沿著交接鏈一路累積放大，最終正確率掉到難以接受；打開審查後每一環的錯誤都被壓住，但成本明顯上升。熔斷閾值調得太低，系統會反覆回滾，返工與成本暴增；調得太高則來不及止損——這就是「閾值不是越高越好」的具體形狀。把閾值調低到會觸發熔斷，再關掉檢查點，你會發現同樣只熔斷一次，成本卻明顯變高，因為回滾必須重跑整條鏈。'
      );
    },
  },
];
