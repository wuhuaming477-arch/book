/* 全文檢索：節點六欄、驅動器、階段、骨牌鏈、實驗室 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc } = EBOOK.utils;

  let index = null;

  function buildIndex() {
    const d = EBOOK.data;
    const items = [];
    for (const n of d.nodeOrder) {
      const dim = d.dimById[n.dimensionId];
      const fields = EBOOK.FIELDS.map((f) => n[f.key] || '').join(' ');
      items.push({
        kind: '節點',
        title: n.title,
        sub: dim ? `${dim.index}. ${dim.shortTitle || dim.title}` : '',
        text: `${n.summary || ''} ${fields}`,
        nodeId: n.id,
        weight: 3,
      });
    }
    for (const drv of d.drivers) {
      items.push({
        kind: '驅動器',
        title: drv.name,
        sub: drv.code || '',
        text: `${drv.tagline || ''} ${drv.systemDynamics || ''} ${drv.humanitiesTension || ''}`,
        driverId: drv.id,
        weight: 2,
      });
    }
    for (const p of d.phases) {
      items.push({
        kind: '階段',
        title: p.label,
        sub: p.years || '',
        text: `${p.intro || ''} ${p.metrics || ''} ${p.alarms || ''} ${p.patches || ''} ${p.summary || ''}`,
        phaseId: p.id,
        weight: 1,
      });
    }
    for (const c of d.cascades) {
      items.push({
        kind: '骨牌鏈',
        title: c.title,
        sub: '',
        text: `${c.desc || ''} ${(c.nodes || []).map((x) => x.label).join(' ')}`,
        cascadeId: c.id,
        weight: 1,
      });
    }
    for (const l of d.labs) {
      items.push({ kind: '實驗室', title: l.title, sub: l.tag || '', text: l.desc || '', labId: l.id, weight: 1 });
    }
    return items;
  }

  function query(q) {
    if (!index) index = buildIndex();
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return index
      .map((it) => {
        const title = it.title.toLowerCase();
        const text = it.text.toLowerCase();
        let score = 0;
        if (title.includes(needle)) score += 100;
        if (text.includes(needle)) score += 10;
        let count = 0;
        let pos = text.indexOf(needle);
        while (pos !== -1 && count < 5) {
          count += 1;
          pos = text.indexOf(needle, pos + needle.length);
        }
        return { it, score: score + count + it.weight };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 40)
      .map((x) => x.it);
  }

  function snippetHtml(text, q) {
    const t = String(text || '');
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    const start = i < 0 ? 0 : Math.max(0, i - 26);
    const cut = t.slice(start, start + 96);
    const safe = esc((start > 0 ? '…' : '') + cut + (start + 96 < t.length ? '…' : ''));
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return safe.replace(re, (m) => `<b>${m}</b>`);
  }

  function renderResults(body, q) {
    const hits = query(q);
    if (!q.trim()) {
      body.innerHTML = `<div class="empty">輸入關鍵字，例如概念名、機制、結論或「為什麼」。</div>`;
      return;
    }
    if (!hits.length) {
      body.innerHTML = `<div class="empty">找不到「${esc(q)}」。試試更短的關鍵字或同義詞。</div>`;
      return;
    }
    body.innerHTML =
      `<div style="font-size:12px;color:var(--muted);margin-bottom:8px">${hits.length} 筆結果</div>` +
      hits
        .map(
          (h) => `
        <button class="search-hit" data-act="searchJump" data-kind="${h.kind}" data-id="${h.nodeId || h.driverId || h.phaseId || h.cascadeId || h.labId}">
          <div class="search-hit-kind">${h.kind}${h.sub ? ` · ${esc(h.sub)}` : ''}</div>
          <div class="search-hit-title">${esc(h.title)}</div>
          <div class="search-hit-snippet">${snippetHtml(h.text, q)}</div>
        </button>`
        )
        .join('');
  }

  function open(initial) {
    const body = EBOOK.modal('全文檢索', `
      <input class="composer-input" id="search-q" style="width:100%;margin-bottom:12px" placeholder="搜尋概念、機制、結論…" value="${esc(initial || '')}" />
      <div id="search-results"></div>`);
    const input = body.querySelector('#search-q');
    const results = body.querySelector('#search-results');
    const update = () => renderResults(results, input.value);
    input.addEventListener('input', EBOOK.utils.debounce(update, 160));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') update();
    });
    update();
    input.focus();
    input.select();
  }

  EBOOK.search = { open, query };

  EBOOK.on('search', () => open(''));

  EBOOK.on('searchJump', (el) => {
    const kind = el.dataset.kind;
    const id = el.dataset.id;
    EBOOK.closeOverlays();
    if (kind === '節點') EBOOK.openNode(id);
    else if (kind === '驅動器') EBOOK.setState({ tab: 'drivers' }, { scroll: true });
    else if (kind === '階段') EBOOK.setState({ tab: 'timeline', phaseId: id }, { scroll: true });
    else if (kind === '骨牌鏈') EBOOK.setState({ tab: 'timeline' }, { scroll: true });
    else if (kind === '實驗室') EBOOK.setState({ tab: 'labs', labId: id }, { scroll: true });
  });
})();
