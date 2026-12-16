/* 五大卷的渲染：總綱 / 驅動器 / 章節（精讀・章視圖・矩陣）/ 階段與骨牌鏈 / 書稿庫 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc, highlight } = EBOOK.utils;
  const icon = EBOOK.icon;

  const views = (EBOOK.views = {});

  function confusionTag(node) {
    const c = EBOOK.CONFUSION[node.confusion] || EBOOK.CONFUSION.high;
    return `<span class="tag ${c.cls}">${c.label}</span>`;
  }

  function driverTags(node) {
    return (node.driverTags || [])
      .map((id) => EBOOK.data.driverById[id])
      .filter(Boolean)
      .map((d) => `<span class="tag driver" title="${esc(d.tagline || '')}">${esc(d.code || d.name)}</span>`)
      .join('');
  }

  function phaseTag(node) {
    const p = EBOOK.data.phaseById[node.phase];
    return p ? `<span class="tag phase">${esc(p.shortLabel || p.label)}</span>` : '';
  }

  function fieldBlock(node, field, wide) {
    const text = node[field.key];
    if (!text) return '';
    return `
      <div class="field${wide ? ' wide' : ''}" data-node="${node.id}" data-field="${field.key}">
        <div class="field-label"><span class="num">${field.num}</span>${field.label}<span style="font-weight:400;text-transform:none;letter-spacing:0">· ${field.hint}</span></div>
        <div class="field-text">${esc(text)}</div>
      </div>`;
  }

  function nodeMeta(node) {
    return `<div class="node-meta">${confusionTag(node)}${phaseTag(node)}${driverTags(node)}</div>`;
  }

  function nodeActions(node) {
    const done = EBOOK.progress.has(node.id);
    const marked = EBOOK.bookmarks.has(node.id);
    return `
      <div class="node-actions">
        <button class="icon-btn" data-act="toggleRead" data-node="${node.id}" title="${done ? '已讀（點擊取消）' : '標記為已讀'}">${icon(done ? 'check-circle-2' : 'circle')}</button>
        <button class="icon-btn" data-act="bookmark" data-node="${node.id}" title="書籤 (b)">${icon(marked ? 'bookmark-check' : 'bookmark')}</button>
        <button class="icon-btn" data-act="aiExplain" data-node="${node.id}" title="讓 AI 用白話解釋這一節">${icon('sparkles')}</button>
      </div>`;
  }

  // ---------- 卷首總綱 ----------
  views.overview = function () {
    const d = EBOOK.data;
    const m = d.meta;
    const total = d.nodeOrder.length;
    const last = EBOOK.store.get('lastNode', null);
    const resumeNode = last && d.nodeById[last] ? d.nodeById[last] : d.nodeOrder[0];

    return `
      <section class="hero">
        <div class="hero-kicker">${icon('sparkles')}<span>${esc(m.kicker || '四級樹狀抽象 · 六欄敘事 · 雙鏡頭')}</span></div>
        <h1 class="hero-title">${esc(m.title || '')}</h1>
        <div class="hero-desc">${esc(m.tagline || '')}</div>
        <div class="tree-strip">
          <span class="tree-chip">L1 底層驅動器 (${d.drivers.length})</span><span>→</span>
          <span class="tree-chip">L2 章 (${d.dims.length})</span><span>→</span>
          <span class="tree-chip">L3 概念節 (${total})</span><span>→</span>
          <span class="tree-chip">L4 AI 生成書稿（可保存）</span>
        </div>
        <div class="hero-actions">
          <button class="btn primary" data-act="openNode" data-node="${resumeNode ? resumeNode.id : ''}">${icon('play')}<span>${last ? '繼續閱讀' : '開始閱讀'}</span></button>
          <button class="btn" data-act="tab" data-tab="labs">${icon('flask-conical')}<span>互動實驗室</span></button>
          <button class="btn" data-act="tab" data-tab="simulator">${icon('sliders-horizontal')}<span>假設探針模擬器</span></button>
          <button class="btn" data-act="search">${icon('search')}<span>全文檢索</span></button>
        </div>
        <div class="stat-grid">
          <div class="stat"><div class="stat-num">${d.drivers.length}</div><div class="stat-label">底層驅動器</div></div>
          <div class="stat"><div class="stat-num">${d.dims.length}</div><div class="stat-label">章</div></div>
          <div class="stat"><div class="stat-num">${total}</div><div class="stat-label">概念節（六欄齊全）</div></div>
          <div class="stat"><div class="stat-num">${d.phases.length}</div><div class="stat-label">進階階段</div></div>
          <div class="stat"><div class="stat-num">${d.cascades.length}</div><div class="stat-label">骨牌鏈</div></div>
          <div class="stat"><div class="stat-num">${d.labs.length}</div><div class="stat-label">互動實驗室</div></div>
        </div>
      </section>

      <div class="section-head">
        <div class="section-title">雙鏡頭：這本書怎麼看問題</div>
        <div class="section-sub">每個節點、每條鏈、每次推演都同時過這兩關</div>
      </div>
      <div class="lens-grid">
        <div class="lens-card">
          <div class="lens-tag">A · 客觀機制鏡頭</div>
          <div class="lens-name">${esc(m.lensA || '')}</div>
          <div class="lens-desc">${esc(m.lensADesc || '')}</div>
        </div>
        <div class="lens-card">
          <div class="lens-tag">B · 詮釋／代價鏡頭</div>
          <div class="lens-name">${esc(m.lensB || '')}</div>
          <div class="lens-desc">${esc(m.lensBDesc || '')}</div>
        </div>
      </div>

      <div class="section-head">
        <div class="section-title">六欄敘事脊柱</div>
        <div class="section-sub">每個概念節都按同一順序展開，方便對照與複習</div>
      </div>
      <div class="field-grid">
        ${EBOOK.FIELDS.map(
          (f) => `<div class="field"><div class="field-label"><span class="num">${f.num}</span>${f.label}</div>
            <div class="field-text" style="font-size:13px;color:var(--muted)">${esc(f.hint)}</div></div>`
        ).join('')}
      </div>

      <div class="section-head">
        <div class="section-title">建議閱讀路徑</div>
        <div class="section-sub">${esc(m.audience || '')}</div>
      </div>
      <div class="card pad-lg">
        <div class="prose" style="font-size:14px">${esc(m.howToRead || '')}</div>
      </div>

      <div class="section-head">
        <div class="section-title">章節一覽</div>
        <div class="section-sub">點任一章直接進入</div>
      </div>
      <div class="lab-grid">
        ${d.dims
          .map(
            (dim) => `
          <button class="card clickable" style="text-align:left" data-act="openDim" data-dim="${dim.id}">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="toc-dim-dot" style="background:${dim.color || 'var(--accent)'}"></span>
              <span style="font:600 11px/1 var(--font-mono);color:var(--muted)">第 ${dim.index} 章 · ${EBOOK.nodesOfDim(dim.id).length} 節</span>
            </div>
            <div style="font-size:15px;font-weight:700;margin-bottom:6px">${esc(dim.title)}</div>
            <div style="font-size:12.5px;color:var(--muted);line-height:1.7">${esc(dim.intro || '')}</div>
          </button>`
          )
          .join('')}
      </div>
    `;
  };

  // ---------- 卷一：底層驅動器 ----------
  views.drivers = function () {
    const d = EBOOK.data;
    return `
      <div class="section-head">
        <div class="section-title">L1 底層驅動器</div>
        <div class="section-sub">這門學問裡「不可再分的生成力」；點任一張卡可在章節中篩出受它驅動的概念節</div>
      </div>
      ${d.drivers
        .map((drv) => {
          const dims = (drv.impactedDimensions || []).map((id) => d.dimById[id]).filter(Boolean);
          return `
          <div class="card pad-lg">
            <div style="display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap">
              <div class="brand-mark" style="background:color-mix(in srgb, ${drv.color || 'var(--accent)'} 14%, transparent);color:${drv.color || 'var(--accent)'};border-color:color-mix(in srgb, ${drv.color || 'var(--accent)'} 40%, transparent)">
                ${icon(drv.icon || 'cpu')}
              </div>
              <div style="flex:1;min-width:220px">
                <div style="font:600 11px/1 var(--font-mono);color:var(--muted)">${esc(drv.code || '')} · ${esc(drv.enName || '')}</div>
                <div style="font-size:17px;font-weight:700;margin:6px 0">${esc(drv.name)}</div>
                <div style="font-size:13.5px;color:var(--muted);line-height:1.8">${esc(drv.tagline || '')}</div>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                <button class="btn" data-act="filterDriver" data-driver="${drv.id}">${icon('filter')}<span>篩出相關章節</span></button>
                <button class="btn" data-act="aiExplainDriver" data-driver="${drv.id}">${icon('sparkles')}<span>AI 白話</span></button>
              </div>
            </div>
            <div class="field-grid">
              <div class="field">
                <div class="field-label"><span class="num">A</span>客觀機制</div>
                <div class="field-text">${esc(drv.systemDynamics || '')}</div>
              </div>
              <div class="field">
                <div class="field-label"><span class="num">B</span>詮釋與代價</div>
                <div class="field-text">${esc(drv.humanitiesTension || '')}</div>
              </div>
            </div>
            ${
              dims.length
                ? `<div class="chip-row" style="margin-top:12px">${dims
                    .map((dim) => `<button class="chip" data-act="openDim" data-dim="${dim.id}"><span class="toc-dim-dot" style="background:${dim.color}"></span>${esc(dim.shortTitle || dim.title)}</button>`)
                    .join('')}</div>`
                : ''
            }
          </div>`;
        })
        .join('')}
    `;
  };

  // ---------- 卷二：章節 ----------
  function chaptersHeader() {
    const d = EBOOK.data;
    const s = EBOOK.state;
    const dim = d.dimById[s.dimId] || d.dims[0];
    const views_ = [
      { id: 'read', label: '精讀', icon: 'book-open-text' },
      { id: 'grid', label: '章視圖', icon: 'layout-list' },
      { id: 'matrix', label: '全景矩陣', icon: 'grid-3x3' },
    ];
    const confusions = [{ id: 'all', label: '全部難度' }].concat(
      Object.entries(EBOOK.CONFUSION).map(([id, c]) => ({ id, label: c.label }))
    );
    const driver = s.driverId ? d.driverById[s.driverId] : null;

    return `
      <div class="dim-bar">
        ${d.dims
          .map(
            (x) => `<button class="dim-pill${x.id === dim.id ? ' active' : ''}" data-act="openDim" data-dim="${x.id}">
              <span class="dot" style="background:${x.color || 'var(--accent)'}"></span>${x.index}. ${esc(x.shortTitle || x.title)}
            </button>`
          )
          .join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <div>
          <div style="font:600 11px/1 var(--font-mono);color:var(--muted)">第 ${dim.index} 章 · ${EBOOK.nodesOfDim(dim.id).length} 節</div>
          <div style="font-size:19px;font-weight:700;margin-top:6px">${esc(dim.title)}</div>
        </div>
        <div class="chip-row">
          ${views_
            .map(
              (v) => `<button class="chip${s.view === v.id ? ' active' : ''}" data-act="setView" data-view="${v.id}">${icon(v.icon)}<span>${v.label}</span></button>`
            )
            .join('')}
        </div>
      </div>
      ${dim.intro ? `<p class="dim-intro prose">${esc(dim.intro)}</p>` : ''}
      <div class="chip-row" style="margin-bottom:14px">
        ${confusions
          .map(
            (c) => `<button class="chip${s.filter.confusion === c.id ? ' active' : ''}" data-act="filterConfusion" data-value="${c.id}">${c.label}</button>`
          )
          .join('')}
        ${d.phases
          .map(
            (p) => `<button class="chip${s.filter.phase === p.id ? ' active' : ''}" data-act="filterPhase" data-value="${p.id}">${esc(p.shortLabel || p.label)}</button>`
          )
          .join('')}
        ${
          driver
            ? `<button class="chip active" data-act="clearDriver">${icon('x')}<span>驅動器篩選：${esc(driver.name)}</span></button>`
            : ''
        }
      </div>
    `;
  }

  function nodeMatches(node) {
    const s = EBOOK.state;
    if (s.filter.confusion !== 'all' && node.confusion !== s.filter.confusion) return false;
    if (s.filter.phase !== 'all' && node.phase !== s.filter.phase) return false;
    if (s.driverId && !(node.driverTags || []).includes(s.driverId)) return false;
    return true;
  }

  function renderRead(dim) {
    const d = EBOOK.data;
    const s = EBOOK.state;
    const node = d.nodeById[s.nodeId] || EBOOK.nodesOfDim(dim.id)[0];
    if (!node) return `<div class="empty">這一章還沒有概念節。</div>`;
    const { prev, next } = EBOOK.neighbors(node.id);
    const related = EBOOK.relatedNodes(node, 4);
    const done = EBOOK.progress.has(node.id);

    return `
      <article class="read-header">
        <div class="read-crumb">第 ${dim.index} 章 · ${esc(dim.shortTitle || dim.title)} · ${node.id}</div>
        <h1 class="read-title">${esc(node.title)}</h1>
        ${node.summary ? `<div class="read-summary">${esc(node.summary)}</div>` : ''}
        <div class="node-meta" style="margin-top:10px">${confusionTag(node)}${phaseTag(node)}${driverTags(node)}</div>
        <div class="reading-tools">
          <button class="btn" data-act="toggleRead" data-node="${node.id}">${icon(done ? 'check-circle-2' : 'circle')}<span>${done ? '已讀' : '標記已讀'}</span></button>
          <button class="btn" data-act="bookmark" data-node="${node.id}">${icon(EBOOK.bookmarks.has(node.id) ? 'bookmark-check' : 'bookmark')}<span>書籤</span></button>
          <button class="btn" data-act="aiExplain" data-node="${node.id}">${icon('sparkles')}<span>白話解釋</span></button>
          <button class="btn" data-act="aiManuscript" data-node="${node.id}">${icon('pen-line')}<span>生成書稿</span></button>
          <button class="btn" data-act="aiAnimation" data-node="${node.id}">${icon('play-circle')}<span>生成動畫</span></button>
        </div>
      </article>
      <div class="read-body">
        ${EBOOK.FIELDS.map((f) => fieldBlock(node, f, false)).join('')}
      </div>
      <div class="read-nav">
        <button class="btn" ${prev ? `data-act="openNode" data-node="${prev.id}"` : 'disabled style="opacity:.4;cursor:default"'}>
          ${icon('arrow-left')}<span>${prev ? esc(prev.title) : '已是第一節'}</span>
        </button>
        <button class="btn" ${next ? `data-act="openNode" data-node="${next.id}"` : 'disabled style="opacity:.4;cursor:default"'}>
          <span>${next ? esc(next.title) : '已是最後一節'}</span>${icon('arrow-right')}
        </button>
      </div>
      ${
        related.length
          ? `<div class="read-related">
              <div class="section-title" style="font-size:15px;margin-bottom:10px">同源概念（共用驅動器）</div>
              <div class="chip-row">
                ${related.map((r) => `<button class="chip" data-act="openNode" data-node="${r.id}">${esc(r.title)}</button>`).join('')}
              </div>
            </div>`
          : ''
      }
    `;
  }

  function renderGrid(dim) {
    const nodes = EBOOK.nodesOfDim(dim.id).filter(nodeMatches);
    if (!nodes.length) return `<div class="empty">目前篩選條件下沒有概念節。</div>`;
    const s = EBOOK.state;
    return nodes
      .map((node) => {
        const expanded = s.nodeId === node.id;
        return `
        <div class="node-card${expanded ? '' : ' collapsed'}${expanded ? ' current' : ''}">
          <div class="node-head" data-act="toggleNode" data-node="${node.id}">
            <div class="node-index">${node.id}</div>
            <div class="node-title-wrap">
              <div class="node-title">${esc(node.title)}</div>
              ${node.summary ? `<div class="node-summary">${esc(node.summary)}</div>` : ''}
              ${nodeMeta(node)}
            </div>
            ${nodeActions(node)}
          </div>
          <div class="node-body">
            <div class="field-grid">
              ${EBOOK.FIELDS.map((f, i) => fieldBlock(node, f, i >= 3)).join('')}
            </div>
          </div>
        </div>`;
      })
      .join('');
  }

  function renderMatrix() {
    const d = EBOOK.data;
    const rows = d.dims
      .map((dim) => {
        const cells = EBOOK.nodesOfDim(dim.id)
          .map((node) => {
            const ok = nodeMatches(node);
            const done = EBOOK.progress.has(node.id);
            return `<td><button class="matrix-cell ${node.confusion}${done ? ' done' : ''}${ok ? '' : ' dim'}" data-act="openNode" data-node="${node.id}">${esc(node.title)}</button></td>`;
          })
          .join('');
        return `<tr><td class="dim-cell"><span class="toc-dim-dot" style="background:${dim.color};display:inline-block;margin-right:6px"></span>${dim.index}. ${esc(dim.shortTitle || dim.title)}</td>${cells}</tr>`;
      })
      .join('');
    return `
      <div class="card" style="overflow-x:auto">
        <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px">左側色條＝難度（<span class="tag critical">易嚴重誤解</span> <span class="tag high">高摩擦</span> <span class="tag paradigm">典範重構</span>）；綠底＝已讀。點任一格進入精讀。</div>
        <table class="matrix"><tbody>${rows}</tbody></table>
      </div>`;
  }

  views.chapters = function () {
    const d = EBOOK.data;
    const s = EBOOK.state;
    const dim = d.dimById[s.dimId] || d.dims[0];
    if (!dim) return `<div class="empty">尚未建立章節資料。</div>`;
    let body;
    if (s.view === 'grid') body = renderGrid(dim);
    else if (s.view === 'matrix') body = renderMatrix();
    else body = renderRead(dim);
    return chaptersHeader() + body;
  };

  // ---------- 卷三：階段與骨牌鏈 ----------
  function cascadeSvg(cascade) {
    const nodes = cascade.nodes || [];
    const boxW = 190;
    const boxH = 66;
    const gap = 44;
    const pad = 16;
    const width = pad * 2 + nodes.length * boxW + Math.max(0, nodes.length - 1) * gap;
    const height = boxH + pad * 2;
    const roleColor = {
      觸發: 'var(--accent)',
      傳導: 'var(--high)',
      反饋: 'var(--high)',
      相變: 'var(--critical)',
      臨界: 'var(--critical)',
      穩態: 'var(--paradigm)',
    };
    let body = '';
    nodes.forEach((n, i) => {
      const x = pad + i * (boxW + gap);
      const y = pad;
      const stroke = roleColor[n.role] || 'var(--border-strong)';
      const label = n.label.length > 13 ? n.label.slice(0, 12) + '…' : n.label;
      body += `
        <g class="c-node" data-act="openNode" data-node="${n.nodeId}">
          <rect x="${x}" y="${y}" width="${boxW}" height="${boxH}" rx="10" fill="var(--bg-soft)" stroke="${stroke}" stroke-width="1.4"></rect>
          <text x="${x + 12}" y="${y + 22}" font-size="10" font-family="var(--font-mono)" fill="${stroke}">${esc(n.role || '')} · ${esc(n.nodeId || '')}</text>
          <text x="${x + 12}" y="${y + 45}" font-size="13" fill="var(--text)">${esc(label)}</text>
        </g>`;
      if (i < nodes.length - 1) {
        const x1 = x + boxW + 6;
        const x2 = x + boxW + gap - 8;
        const cy = y + boxH / 2;
        body += `
          <line x1="${x1}" y1="${cy}" x2="${x2}" y2="${cy}" stroke="var(--border-strong)" stroke-width="1.6"></line>
          <polygon points="${x2},${cy} ${x2 - 8},${cy - 4.5} ${x2 - 8},${cy + 4.5}" fill="var(--border-strong)"></polygon>`;
      }
    });
    return `<div style="overflow-x:auto"><svg class="cascade-svg" viewBox="0 0 ${width} ${height}" style="min-width:${Math.min(width, 760)}px" role="img" aria-label="${esc(cascade.title)}">${body}</svg></div>`;
  }

  views.timeline = function () {
    const d = EBOOK.data;
    const s = EBOOK.state;
    const phase = d.phaseById[s.phaseId] || d.phases[0];
    const nodes = phase ? d.nodeOrder.filter((n) => n.phase === phase.id) : [];
    const quads = phase
      ? [
          { label: '關鍵指標', text: phase.metrics },
          { label: '易錯警報', text: phase.alarms },
          { label: '修正手段', text: phase.patches },
          { label: '典範轉移摘要', text: phase.summary },
        ].filter((q) => q.text)
      : [];

    return `
      <div class="section-head">
        <div class="section-title">認知／歷史進階軸</div>
        <div class="section-sub">切換階段，看這一時期的關鍵指標、易錯點與典範轉移</div>
      </div>
      <div class="phase-tabs">
        ${d.phases
          .map(
            (p) => `<button class="phase-tab${phase && p.id === phase.id ? ' active' : ''}" data-act="setPhase" data-phase="${p.id}">
              ${esc(p.label)}${p.years ? `<span class="years">${esc(p.years)}</span>` : ''}
            </button>`
          )
          .join('')}
      </div>
      ${
        phase
          ? `<div class="card pad-lg">
              ${phase.intro ? `<div class="prose" style="font-size:14px;margin-bottom:14px">${esc(phase.intro)}</div>` : ''}
              <div class="quad-grid">
                ${quads.map((q) => `<div class="quad"><div class="quad-label">${q.label}</div><div class="quad-text">${esc(q.text)}</div></div>`).join('')}
              </div>
              ${
                nodes.length
                  ? `<div style="margin-top:16px">
                      <div class="quad-label">本階段的概念節（${nodes.length}）</div>
                      <div class="chip-row" style="margin-top:8px">
                        ${nodes.map((n) => `<button class="chip" data-act="openNode" data-node="${n.id}">${esc(n.title)}</button>`).join('')}
                      </div>
                    </div>`
                  : ''
              }
            </div>`
          : ''
      }

      <div class="section-head">
        <div class="section-title">概念依賴骨牌鏈</div>
        <div class="section-sub">把孤立的節連成因果網；點任一環跳到對應概念節</div>
      </div>
      ${d.cascades
        .map(
          (c) => `
        <div class="cascade-card">
          <div class="cascade-title">${esc(c.title)}</div>
          ${c.desc ? `<div class="cascade-desc">${esc(c.desc)}</div>` : ''}
          ${cascadeSvg(c)}
        </div>`
        )
        .join('')}
    `;
  };

  // ---------- 卷四：模擬器（由 simulator.js 掛載）----------
  views.simulator = function () {
    const sim = EBOOK.data.sim;
    if (!sim) return `<div class="empty">這本書尚未定義模擬器。</div>`;
    return `
      <div class="section-head">
        <div class="section-title">假設探針模擬器</div>
        <div class="section-sub">${esc(sim.intro || '拖動關鍵假設，看哪一種結論佔上風')}</div>
      </div>
      <div id="sim-root"></div>
    `;
  };

  // ---------- 實驗室（由 labs.js 掛載）----------
  views.labs = function () {
    const labs = EBOOK.data.labs;
    if (!labs.length) return `<div class="empty">這本書尚未定義互動實驗室。</div>`;
    const s = EBOOK.state;
    return `
      <div class="section-head">
        <div class="section-title">互動實驗室</div>
        <div class="section-sub">親手拖一拖，比讀十頁文字更快建立直覺</div>
      </div>
      <div class="lab-grid">
        ${labs
          .map(
            (l) => `
          <button class="card clickable" style="text-align:left" data-act="openLab" data-lab="${l.id}">
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
              <span class="tag driver">${esc(l.tag || '互動')}</span>
              ${l.nodeId ? `<span style="font:600 10.5px/1 var(--font-mono);color:var(--muted)">對應 ${esc(l.nodeId)}</span>` : ''}
            </div>
            <div style="font-size:15px;font-weight:700;margin-bottom:6px">${esc(l.title)}</div>
            <div style="font-size:12.5px;color:var(--muted);line-height:1.7">${esc(l.desc || '')}</div>
          </button>`
          )
          .join('')}
      </div>
      <div id="lab-root"></div>
      ${s.labId ? '' : `<div class="lab-note">點上方任一實驗室開始。</div>`}
    `;
  };

  // ---------- 卷五：筆記與書稿庫 ----------
  views.library = function () {
    const notes = EBOOK.notes.slice().sort((a, b) => b.updatedAt - a.updatedAt);
    const manuscripts = EBOOK.store.get('manuscripts', []);
    return `
      <div class="section-head">
        <div class="section-title">筆記</div>
        <div class="section-sub">${notes.length} 則 · 選取正文文字即可就地批註</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
        <button class="btn" data-act="exportNotes">${icon('download')}<span>匯出全部筆記（Markdown）</span></button>
        <button class="btn danger" data-act="clearNotes">${icon('trash-2')}<span>清空筆記</span></button>
      </div>
      ${
        notes.length
          ? notes
              .map((n) => {
                const title = EBOOK.titleOf(n.nodeId);
                const isDlg = !EBOOK.data.nodeById[n.nodeId] && !!EBOOK.resolveDialogue(n.nodeId);
                return `
                <div class="note-item">
                  ${n.quote ? `<div class="note-quote">${esc(n.quote)}</div>` : ''}
                  <div class="note-text">${esc(n.text || '')}</div>
                  ${n.ai ? `<div class="note-ai">${EBOOK.utils.mdLite(n.ai)}</div>` : ''}
                  <div class="note-foot">
                    <span>${esc(title || '全書')} · ${EBOOK.utils.fmtDate(n.updatedAt)}</span>
                    <span style="display:flex;gap:6px">
                      ${
                        title
                          ? `<button class="btn small" data-act="${isDlg ? 'openDialogue' : 'openNode'}" data-node="${esc(n.nodeId)}">定位</button>`
                          : ''
                      }
                      <button class="btn small" data-act="editNote" data-note="${n.id}">編輯</button>
                      <button class="btn small danger" data-act="deleteNote" data-note="${n.id}">刪除</button>
                    </span>
                  </div>
                </div>`;
              })
              .join('')
          : `<div class="empty">還沒有筆記。在正文選取一段文字，點「記筆記」或「問 AI」，內容會存在這裡。</div>`
      }

      <div class="section-head">
        <div class="section-title">AI 書稿</div>
        <div class="section-sub">${manuscripts.length} 篇 · 在節點上點「生成書稿」後可保存</div>
      </div>
      ${
        manuscripts.length
          ? manuscripts
              .slice()
              .reverse()
              .map(
                (m, i) => `
              <div class="note-item">
                <div style="font-size:14px;font-weight:700">${esc(m.title)}</div>
                <div class="note-foot" style="margin-top:4px">
                  <span>${esc(m.context || '')} · ${EBOOK.utils.fmtDate(m.createdAt)}</span>
                  <span style="display:flex;gap:6px">
                    <button class="btn small" data-act="viewManuscript" data-idx="${manuscripts.length - 1 - i}">閱讀</button>
                    <button class="btn small" data-act="downloadManuscript" data-idx="${manuscripts.length - 1 - i}">下載</button>
                    <button class="btn small danger" data-act="deleteManuscript" data-idx="${manuscripts.length - 1 - i}">刪除</button>
                  </span>
                </div>
              </div>`
              )
              .join('')
          : `<div class="empty">還沒有保存的書稿。在任一節點點「生成書稿」，AI 回覆下方有「保存為書稿」。</div>`
      }
    `;
  };

  views.render = function (tab) {
    const fn = views[tab] || views.overview;
    return fn();
  };

  // ---------- 章節互動 ----------
  EBOOK.on('setView', (el) => EBOOK.setState({ view: el.dataset.view }, { scroll: true }));
  EBOOK.on('setPhase', (el) => EBOOK.setState({ phaseId: el.dataset.phase }, { scroll: false }));
  EBOOK.on('filterConfusion', (el) => {
    EBOOK.state.filter.confusion = el.dataset.value;
    EBOOK.setState({}, { scroll: false });
  });
  EBOOK.on('filterPhase', (el) => {
    EBOOK.state.filter.phase = EBOOK.state.filter.phase === el.dataset.value ? 'all' : el.dataset.value;
    EBOOK.setState({}, { scroll: false });
  });
  EBOOK.on('filterDriver', (el) => {
    EBOOK.setState({ driverId: Number(el.dataset.driver), tab: 'chapters', view: 'matrix' }, { scroll: true });
  });
  EBOOK.on('clearDriver', () => EBOOK.setState({ driverId: null }, { scroll: false }));
  EBOOK.on('toggleNode', (el) => {
    const id = el.dataset.node;
    const cur = EBOOK.state.nodeId;
    EBOOK.state.nodeId = id;
    EBOOK.state.dimId = EBOOK.data.nodeById[id].dimensionId;
    if (cur !== id) EBOOK.markRead(id);
    EBOOK.setState({}, { scroll: false });
  });
  EBOOK.on('toggleRead', (el) => {
    const id = el.dataset.node;
    EBOOK.markRead(id, !EBOOK.progress.has(id));
    EBOOK.utils.toast(EBOOK.progress.has(id) ? '已標記為已讀' : '已取消已讀標記');
    EBOOK.render(false);
  });
  EBOOK.on('openLab', (el) => EBOOK.setState({ labId: el.dataset.lab }, { scroll: true }));

  EBOOK.on('exportNotes', () => {
    const d = EBOOK.data;
    if (!EBOOK.notes.length) return EBOOK.utils.toast('沒有筆記可匯出');
    const lines = [`# ${d.meta.title} · 筆記匯出`, '', `匯出時間：${new Date().toLocaleString('zh-CN')}`, ''];
    for (const n of EBOOK.notes.slice().sort((a, b) => a.createdAt - b.createdAt)) {
      const node = d.nodeById[n.nodeId];
      lines.push(`## ${node ? node.title : '全書'}（${n.nodeId || ''}）`, '');
      if (n.quote) lines.push(`> ${n.quote}`, '');
      if (n.text) lines.push(n.text, '');
      if (n.ai) lines.push('**AI 解釋：**', '', n.ai, '');
      lines.push(`_${EBOOK.utils.fmtDate(n.updatedAt)}_`, '', '---', '');
    }
    EBOOK.utils.download(`${d.meta.id || 'ebook'}-notes.md`, lines.join('\n'));
  });

  EBOOK.on('clearNotes', () => {
    if (!EBOOK.notes.length) return;
    if (!confirm('確定要清空全部筆記？此操作無法復原。')) return;
    EBOOK.notes = [];
    EBOOK.saveNotes();
    EBOOK.render(false);
  });

  EBOOK.on('viewManuscript', (el) => {
    const m = EBOOK.store.get('manuscripts', [])[Number(el.dataset.idx)];
    if (!m) return;
    EBOOK.modal(m.title, `<div class="msg-body">${EBOOK.utils.mdLite(m.content)}</div>`);
  });

  EBOOK.on('downloadManuscript', (el) => {
    const m = EBOOK.store.get('manuscripts', [])[Number(el.dataset.idx)];
    if (!m) return;
    EBOOK.utils.download(`${m.title.replace(/[\\/:*?"<>|]+/g, '_')}.md`, `# ${m.title}\n\n${m.content}\n`);
  });

  EBOOK.on('deleteManuscript', (el) => {
    const list = EBOOK.store.get('manuscripts', []);
    list.splice(Number(el.dataset.idx), 1);
    EBOOK.store.set('manuscripts', list);
    EBOOK.render(false);
  });

  EBOOK.nodeMeta = nodeMeta;
  EBOOK.confusionTag = confusionTag;
  EBOOK.driverTags = driverTags;
  EBOOK.phaseTag = phaseTag;
  EBOOK.nodeMatches = nodeMatches;
  EBOOK.highlight = highlight;
})();
