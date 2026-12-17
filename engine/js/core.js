/* 引擎核心：命名空間、資料存取、狀態與持久化、工具函式 */
(function () {
  'use strict';

  const EBOOK = (window.EBOOK = window.EBOOK || {});
  const VERSION = 'v1';

  // ---------- 工具 ----------
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const uid = (p) => `${p || 'id'}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

  const debounce = (fn, wait) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), wait);
    };
  };

  const fmtDate = (ts) => {
    const d = new Date(ts);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  function toast(msg) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // 極簡 Markdown：AI 回覆與書稿用。輸入先轉義，再做區塊與行內替換。
  function mdLite(src) {
    const text = String(src || '').replace(/\r\n/g, '\n');
    const blocks = [];
    const withPlaceholders = text.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
      blocks.push(`<pre><code data-lang="${esc(lang)}">${esc(code.replace(/\n$/, ''))}</code></pre>`);
      return `\u0000BLOCK${blocks.length - 1}\u0000`;
    });

    const inline = (s) =>
      esc(s)
        .replace(/`([^`\n]+)`/g, '<code>$1</code>')
        .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    const out = [];
    const lines = withPlaceholders.split('\n');
    let list = null;
    const flush = () => {
      if (list) {
        out.push(`</${list}>`);
        list = null;
      }
    };
    for (const raw of lines) {
      const line = raw.trimEnd();
      if (/^\u0000BLOCK\d+\u0000$/.test(line.trim())) {
        flush();
        out.push(line.trim());
        continue;
      }
      if (!line.trim()) {
        flush();
        continue;
      }
      let m;
      if ((m = line.match(/^(#{1,4})\s+(.*)$/))) {
        flush();
        const lvl = Math.min(m[1].length + 2, 5);
        out.push(`<h${lvl}>${inline(m[2])}</h${lvl}>`);
      } else if ((m = line.match(/^\s*[-*+]\s+(.*)$/))) {
        if (list !== 'ul') {
          flush();
          out.push('<ul>');
          list = 'ul';
        }
        out.push(`<li>${inline(m[1])}</li>`);
      } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
        if (list !== 'ol') {
          flush();
          out.push('<ol>');
          list = 'ol';
        }
        out.push(`<li>${inline(m[1])}</li>`);
      } else if ((m = line.match(/^>\s?(.*)$/))) {
        flush();
        out.push(`<blockquote>${inline(m[1])}</blockquote>`);
      } else {
        flush();
        out.push(`<p>${inline(line)}</p>`);
      }
    }
    flush();
    return out.join('\n').replace(/\u0000BLOCK(\d+)\u0000/g, (_, i) => blocks[Number(i)]);
  }

  function highlight(text, query) {
    const safe = esc(text);
    if (!query) return safe;
    const q = query.trim();
    if (!q) return safe;
    const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
    return safe.replace(re, (m) => `<mark>${m}</mark>`);
  }

  function snippet(text, query, len) {
    const t = String(text || '');
    const i = query ? t.toLowerCase().indexOf(query.toLowerCase()) : -1;
    const start = i < 0 ? 0 : Math.max(0, i - 24);
    const cut = t.slice(start, start + (len || 90));
    return (start > 0 ? '…' : '') + cut + (start + (len || 90) < t.length ? '…' : '');
  }

  EBOOK.utils = { esc, uid, debounce, fmtDate, toast, download, mdLite, highlight, snippet };

  // ---------- 浮動彈層：貼著錨點擺放、可拖曳 ----------
  // anchor 可以是元素、DOMRect，或 null（置中於視窗上方）
  function placePopup(pop, anchor) {
    const pad = 12;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let target =
      anchor && typeof anchor.getBoundingClientRect === 'function'
        ? anchor.getBoundingClientRect()
        : anchor && typeof anchor.top === 'number'
          ? anchor
          : null;
    // 整塊容器（例如 #main）不是真錨點；錨點捲出畫面時也沒得貼
    if (target && (target.width > vw * 0.6 || target.bottom < 0 || target.top > vh)) target = null;
    const w = pop.offsetWidth || 400;
    let left = target ? target.right + 10 : (vw - w) / 2;
    if (target && left + w > vw - pad) left = target.left - w - 10;
    left = Math.min(vw - w - pad, Math.max(pad, left));
    // 先量自然高度，再決定要不要往上移，確保整個彈層留在畫面內
    const want = Math.min(pop.offsetHeight || 0, Math.max(240, vh - pad * 2));
    const top = Math.max(pad, Math.min(target ? target.top - 6 : 72, vh - pad - want));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.maxHeight = `${Math.max(200, vh - top - pad)}px`;
  }

  function draggablePopup(pop) {
    if (!pop || pop.dataset.dragBound) return;
    pop.dataset.dragBound = '1';
    let start = null;
    pop.addEventListener('pointerdown', (e) => {
      const head = e.target.closest('.note-pop-head');
      if (!head || e.target.closest('button, input, textarea, a')) return;
      const r = pop.getBoundingClientRect();
      start = { x: e.clientX, y: e.clientY, left: r.left, top: r.top };
      head.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    pop.addEventListener('pointermove', (e) => {
      if (!start) return;
      const left = Math.min(window.innerWidth - 80, Math.max(80 - pop.offsetWidth, start.left + e.clientX - start.x));
      const top = Math.min(window.innerHeight - 44, Math.max(0, start.top + e.clientY - start.y));
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
      pop.style.maxHeight = `${Math.max(200, window.innerHeight - top - 12)}px`;
    });
    const stop = () => {
      start = null;
    };
    pop.addEventListener('pointerup', stop);
    pop.addEventListener('pointercancel', stop);
    // 焦點在彈層內的輸入框時，全域 Esc 會被略過，因此在這裡自己處理關閉
    pop.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      const closeBtn = pop.querySelector('.note-pop-head [data-act^="close"]');
      if (closeBtn) closeBtn.click();
      else pop.hidden = true;
    });
  }

  EBOOK.popup = { place: placePopup, draggable: draggablePopup };

  // ---------- 資料存取 ----------
  const data = {};
  EBOOK.data = data;

  EBOOK.loadBook = function (book) {
    data.book = book;
    data.meta = book.META || {};
    data.dims = book.DIMENSIONS || [];
    data.drivers = book.DRIVERS || [];
    data.nodes = book.NODES || [];
    data.phases = book.PHASES || [];
    data.cascades = book.CASCADES || [];
    data.sim = book.SIM || null;
    data.labs = book.LABS || [];
    data.dialogues = book.DIALOGUES || [];
    data.scenarios = book.SCENARIOS || [];
    data.scenarioCats = book.SCENARIO_CATS || [];
    data.scenarioPrompt = book.SCENARIO_PROMPT || '';

    data.dimById = Object.fromEntries(data.dims.map((d) => [d.id, d]));
    data.nodeById = Object.fromEntries(data.nodes.map((n) => [n.id, n]));
    data.driverById = Object.fromEntries(data.drivers.map((d) => [d.id, d]));
    data.phaseById = Object.fromEntries(data.phases.map((p) => [p.id, p]));
    data.dlgById = Object.fromEntries(data.dialogues.map((d) => [d.id, d]));
    data.nodesByDim = {};
    for (const n of data.nodes) (data.nodesByDim[n.dimensionId] = data.nodesByDim[n.dimensionId] || []).push(n);
    data.dlgsByDim = {};
    for (const d of data.dialogues) (data.dlgsByDim[d.dimensionId] = data.dlgsByDim[d.dimensionId] || []).push(d);

    data.nodeOrder = data.dims.flatMap((d) => data.nodesByDim[d.id] || []);
    data.nodeIndex = Object.fromEntries(data.nodeOrder.map((n, i) => [n.id, i]));

    // 狀態預設值必須等資料載入後才有意義（core.js 載入時 data 還是空的）
    const s = EBOOK.state;
    if (!s.dimId || !data.dimById[s.dimId]) s.dimId = data.dims[0] ? data.dims[0].id : null;
    if (!s.nodeId || !data.nodeById[s.nodeId]) s.nodeId = data.nodeOrder[0] ? data.nodeOrder[0].id : null;
    if (!s.phaseId || !data.phaseById[s.phaseId]) s.phaseId = data.phases[0] ? data.phases[0].id : null;
    if (!s.dlgId || !EBOOK.resolveDialogue(s.dlgId)) s.dlgId = data.dialogues[0] ? data.dialogues[0].id : null;
    if (!data.scenarios.length) s.dlgMode = 'presets';

    // 持久化資料同樣要等知道 book id 之後才讀，否則會讀到別本書的 key
    Object.assign(EBOOK.settings, store.get('settings', {}));
    EBOOK.progress = new Set(store.get('progress', []));
    EBOOK.bookmarks = new Set(store.get('bookmarks', []));
    EBOOK.notes = store.get('notes', []);
  };

  EBOOK.nodesOfDim = (dimId) => data.nodesByDim[dimId] || [];
  EBOOK.neighbors = function (nodeId) {
    const i = data.nodeIndex[nodeId];
    if (i == null) return { prev: null, next: null };
    return { prev: data.nodeOrder[i - 1] || null, next: data.nodeOrder[i + 1] || null };
  };
  EBOOK.relatedNodes = function (node, limit) {
    const tags = new Set(node.driverTags || []);
    return data.nodeOrder
      .filter((n) => n.id !== node.id && (n.driverTags || []).some((t) => tags.has(t)))
      .map((n) => ({ node: n, score: (n.driverTags || []).filter((t) => tags.has(t)).length }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit || 4)
      .map((x) => x.node);
  };

  EBOOK.FIELDS = [
    { key: 'oldParadigm', label: '直覺起點', num: '01', hint: '朴素認知 / 舊範式' },
    { key: 'disruptionMechanism', label: '第一性機制', num: '02', hint: '深層因果與推導' },
    { key: 'transitionRisk', label: '易錯邊界', num: '03', hint: '反例、瓶頸、常見誤解' },
    { key: 'newOrder', label: '形式化結論', num: '04', hint: '定理、均衡、可靠心智模型' },
    { key: 'powerGame', label: '爭議與代價', num: '05', hint: '學派之爭、誰承擔代價' },
  ];

  EBOOK.CONFUSION = {
    critical: { label: '易嚴重誤解', cls: 'critical' },
    high: { label: '高摩擦', cls: 'high' },
    paradigm: { label: '典範重構', cls: 'paradigm' },
  };

  // ---------- 狀態與持久化 ----------
  const store = {
    key(name) {
      return `ebook:${VERSION}:${(data.meta && data.meta.id) || 'book'}:${name}`;
    },
    get(name, fallback) {
      try {
        const raw = localStorage.getItem(this.key(name));
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    set(name, value) {
      try {
        localStorage.setItem(this.key(name), JSON.stringify(value));
      } catch (err) {
        console.warn('localStorage 寫入失敗', err);
      }
    },
  };
  EBOOK.store = store;

  EBOOK.settings = Object.assign(
    { theme: 'dark', font: 'sans', fs: 16, lh: 1.85, dockOpen: true, focus: false, ttsRate: 1, ttsVoice: '' },
    store.get('settings', {})
  );

  EBOOK.state = {
    tab: 'overview',
    view: 'read',
    dimId: null,
    nodeId: null,
    phaseId: null,
    driverId: null,
    filter: { confusion: 'all', phase: 'all' },
    dock: 'ai',
    labId: null,
    dlgId: null,
    dlgMode: 'library',
    scnId: null,
    scnCat: 'all',
  };

  EBOOK.progress = new Set(store.get('progress', []));
  EBOOK.bookmarks = new Set(store.get('bookmarks', []));
  EBOOK.notes = store.get('notes', []);

  EBOOK.saveProgress = () => store.set('progress', [...EBOOK.progress]);
  EBOOK.saveBookmarks = () => store.set('bookmarks', [...EBOOK.bookmarks]);
  EBOOK.saveNotes = () => store.set('notes', EBOOK.notes);

  EBOOK.markRead = function (nodeId, flag) {
    const has = EBOOK.progress.has(nodeId);
    const want = flag === undefined ? true : flag;
    if (want && !has) {
      EBOOK.progress.add(nodeId);
      EBOOK.saveProgress();
    } else if (!want && has) {
      EBOOK.progress.delete(nodeId);
      EBOOK.saveProgress();
    }
  };

  EBOOK.toggleBookmark = function (nodeId) {
    if (EBOOK.bookmarks.has(nodeId)) EBOOK.bookmarks.delete(nodeId);
    else EBOOK.bookmarks.add(nodeId);
    EBOOK.saveBookmarks();
    return EBOOK.bookmarks.has(nodeId);
  };

  EBOOK.notesOfNode = (nodeId) => EBOOK.notes.filter((n) => n.nodeId === nodeId);

  // ---------- 路由（hash 查詢字串）----------
  function readHash() {
    const params = new URLSearchParams((location.hash || '').replace(/^#/, ''));
    const out = {};
    for (const [k, v] of params) out[k] = v;
    return out;
  }

  function writeHash(state) {
    const params = new URLSearchParams();
    const put = (k, v) => {
      if (v != null && v !== '') params.set(k, v);
    };
    put('tab', state.tab);
    put('view', state.view);
    put('dim', state.dimId);
    put('node', state.nodeId);
    put('phase', state.phaseId);
    put('driver', state.driverId);
    put('lab', state.labId);
    put('dlg', state.dlgId);
    put('mode', state.dlgMode);
    put('scn', state.scnId);
    put('cat', state.scnCat);
    const next = `#${params.toString()}`;
    if (next !== location.hash) history.replaceState(null, '', next);
  }

  EBOOK.setState = function (patch, opts) {
    Object.assign(EBOOK.state, patch);
    writeHash(EBOOK.state);
    if (!opts || opts.render !== false) EBOOK.render(opts && opts.scroll !== false);
  };

  EBOOK.applyHash = function () {
    const h = readHash();
    const s = EBOOK.state;
    if (h.tab) s.tab = h.tab;
    if (h.view) s.view = h.view;
    if (h.dim && data.dimById[h.dim]) s.dimId = h.dim;
    if (h.node && data.nodeById[h.node]) {
      s.nodeId = h.node;
      s.dimId = data.nodeById[h.node].dimensionId;
    }
    if (h.phase && data.phaseById[h.phase]) s.phaseId = h.phase;
    if (h.driver && data.driverById[h.driver]) s.driverId = Number(h.driver);
    if (h.lab) s.labId = h.lab;
    if (h.dlg && EBOOK.resolveDialogue(h.dlg)) s.dlgId = h.dlg;
    if (h.mode && data.scenarios.length) s.dlgMode = h.mode;
    if (h.scn) s.scnId = h.scn;
    if (h.cat) s.scnCat = h.cat;
  };

  EBOOK.openNode = function (nodeId, opts) {
    const node = data.nodeById[nodeId];
    if (!node) return;
    EBOOK.state.tab = 'chapters';
    EBOOK.state.view = (opts && opts.view) || EBOOK.state.view === 'matrix' ? 'read' : EBOOK.state.view;
    EBOOK.state.nodeId = nodeId;
    EBOOK.state.dimId = node.dimensionId;
    EBOOK.setState({}, { scroll: true });
    EBOOK.markRead(nodeId);
  };

  // 對話可能來自預置資料，也可能來自 AI 生成的變式（dialogue.js 會覆寫這個解析器）
  EBOOK.resolveDialogue = (id) => data.dlgById[id] || null;

  EBOOK.openDialogue = function (dlgId) {
    const dlg = EBOOK.resolveDialogue(dlgId);
    if (!dlg) return;
    EBOOK.state.tab = 'dialogue';
    EBOOK.state.dlgId = dlgId;
    EBOOK.state.dimId = dlg.dimensionId;
    EBOOK.setState({}, { scroll: true });
  };

  // 筆記可能掛在概念節或對話上，標題要兩邊都找得到
  EBOOK.titleOf = function (id) {
    const node = data.nodeById[id];
    if (node) return node.title;
    const dlg = EBOOK.resolveDialogue(id);
    if (dlg) return dlg.title;
    return '';
  };

  // ---------- AI 上下文 ----------
  EBOOK.context = function () {
    const s = EBOOK.state;
    const node = s.tab === 'chapters' ? data.nodeById[s.nodeId] : null;
    const dim = node ? data.dimById[node.dimensionId] : data.dimById[s.dimId];
    const lines = [];
    lines.push(`全書：${data.meta.title || ''}｜${data.meta.tagline || ''}`);
    if (data.meta.lensA) lines.push(`A 鏡頭（客觀機制）：${data.meta.lensA}`);
    if (data.meta.lensB) lines.push(`B 鏡頭（詮釋/代價）：${data.meta.lensB}`);
    if (node) {
      lines.push(`當前節點：${dim ? dim.title : ''} › ${node.title}（${node.id}）`);
      for (const f of EBOOK.FIELDS) if (node[f.key]) lines.push(`- ${f.label}：${node[f.key]}`);
      const drivers = (node.driverTags || []).map((id) => data.driverById[id]).filter(Boolean);
      if (drivers.length) lines.push(`關聯驅動器：${drivers.map((d) => d.name).join('、')}`);
    } else if (dim && s.tab === 'chapters') {
      lines.push(`當前章：${dim.title}（${dim.intro || ''}）`);
    }
    if (s.tab === 'timeline' && data.phaseById[s.phaseId]) {
      const p = data.phaseById[s.phaseId];
      lines.push(`當前階段：${p.label}｜${p.summary || ''}`);
    }
    if (s.tab === 'dialogue' && EBOOK.resolveDialogue(s.dlgId)) {
      const g = EBOOK.resolveDialogue(s.dlgId);
      const d = data.dimById[g.dimensionId];
      lines.push(`當前對話：${d ? d.title : ''} › ${g.title}（${g.variant || ''}）`);
      if (g.scenario) lines.push(`場景：${g.scenario}`);
      if (g.culturalNotes) lines.push(`文化重點：${g.culturalNotes}`);
      lines.push('對話全文：');
      for (const l of g.lines || []) lines.push(`${l.s}：${l.en}`);
    }
    const snap = EBOOK.simulator && EBOOK.simulator.snapshot ? EBOOK.simulator.snapshot() : null;
    if (snap && s.tab === 'simulator') {
      lines.push(`模擬器狀態：${snap.sliders.map((x) => `${x.name}=${x.value}`).join('，')}`);
      if (snap.dominant) lines.push(`主導終局：${snap.dominant.name}`);
    }
    return lines.join('\n');
  };

  EBOOK.focusLabel = function () {
    const s = EBOOK.state;
    if (s.tab === 'chapters') {
      const n = data.nodeById[s.nodeId];
      const d = n && data.dimById[n.dimensionId];
      return n ? `${d ? d.shortTitle || d.title : ''} › ${n.title}` : '章節';
    }
    const map = {
      overview: '全書總綱',
      drivers: '底層驅動器',
      timeline: '階段與骨牌鏈',
      simulator: '假設探針模擬器',
      labs: '互動實驗室',
      library: '筆記與書稿庫',
    };
    if (s.tab === 'dialogue') {
      const g = EBOOK.resolveDialogue(s.dlgId);
      return g ? `情境對話 › ${g.title}` : '情境對話';
    }
    return map[s.tab] || '全書';
  };
})();
