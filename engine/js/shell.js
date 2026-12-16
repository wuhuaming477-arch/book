/* 骨架：頂欄、側欄目錄、主內容區、右側常駐面板、路由與快捷鍵 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc } = EBOOK.utils;

  EBOOK.TABS = [
    { id: 'overview', label: '總綱', icon: 'compass' },
    { id: 'drivers', label: '驅動器', icon: 'cpu' },
    { id: 'chapters', label: '章節', icon: 'book-open' },
    { id: 'timeline', label: '階段與骨牌', icon: 'git-branch' },
    { id: 'simulator', label: '模擬器', icon: 'sliders-horizontal' },
    { id: 'labs', label: '實驗室', icon: 'flask-conical' },
    { id: 'library', label: '筆記與書稿', icon: 'notebook-pen' },
  ];

  const icon = (name, cls) => `<i data-lucide="${name}"${cls ? ` class="${cls}"` : ''}></i>`;
  EBOOK.icon = icon;

  // ---------- 動作註冊表（事件委派）----------
  EBOOK.actions = {};
  EBOOK.on = (name, fn) => {
    EBOOK.actions[name] = fn;
  };

  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      const target = e.target.closest('[data-act]');
      if (!target) return;
      const fn = EBOOK.actions[target.dataset.act];
      if (!fn) return;
      e.preventDefault();
      fn(target, e);
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select') || e.metaKey || e.ctrlKey || e.altKey) return;
      const s = EBOOK.state;
      const key = e.key;
      if (key === '/') {
        e.preventDefault();
        EBOOK.actions.search && EBOOK.actions.search();
      } else if (key === 'Escape') {
        EBOOK.closeOverlays();
      } else if (key === '?') {
        EBOOK.actions.help();
      } else if (key === 'f') {
        EBOOK.actions.focus();
      } else if (key === 'n') {
        EBOOK.actions.dockTab && EBOOK.actions.dockTab({ dataset: { tab: 'notes' } });
      } else if (key === 'a') {
        EBOOK.actions.dockTab && EBOOK.actions.dockTab({ dataset: { tab: 'ai' } });
      } else if (key === 'b' && s.tab === 'chapters') {
        EBOOK.actions.bookmark({ dataset: { node: s.nodeId } });
      } else if ((key === 'j' || key === 'k') && s.tab === 'chapters') {
        const { prev, next } = EBOOK.neighbors(s.nodeId);
        const to = key === 'j' ? next : prev;
        if (to) EBOOK.openNode(to.id);
      }
    });

    window.addEventListener('hashchange', () => {
      EBOOK.applyHash();
      EBOOK.render(true);
    });
  }

  // ---------- 骨架 ----------
  function buildShell() {
    const meta = EBOOK.data.meta;
    const app = document.getElementById('app');
    app.innerHTML = `
      <header class="topbar">
        <button class="icon-btn menu-toggle" data-act="menu" title="目錄">${icon('panel-left')}</button>
        <div class="brand">
          <div class="brand-mark">${icon(meta.icon || 'book-open')}</div>
          <div class="brand-text">
            <div class="brand-kicker">${esc(meta.kicker || 'INTERACTIVE EBOOK')}</div>
            <div class="brand-title">${esc(meta.title || '互動電子書')}</div>
          </div>
        </div>
        <nav class="tabs" id="tabs">
          ${EBOOK.TABS.map(
            (t) => `<button class="tab" data-act="tab" data-tab="${t.id}">${icon(t.icon)}<span>${t.label}</span></button>`
          ).join('')}
        </nav>
        <div class="top-actions">
          <button class="icon-btn" data-act="search" title="全文檢索 (/)">${icon('search')}</button>
          <button class="icon-btn" data-act="dockTab" data-tab="notes" title="筆記 (n)">
            ${icon('message-square-plus')}<span class="badge hidden" id="notes-badge">0</span>
          </button>
          <button class="icon-btn" data-act="dockTab" data-tab="ai" title="AI 助手 (a)">${icon('sparkles')}</button>
          <button class="icon-btn" data-act="focus" title="專注模式 (f)">${icon('maximize-2')}</button>
          <button class="icon-btn" data-act="settings" title="閱讀設定">${icon('settings-2')}</button>
          <button class="icon-btn" data-act="help" title="快捷鍵 (?)">${icon('keyboard')}</button>
        </div>
      </header>
      <div class="body" id="body">
        <aside class="sidebar" id="sidebar"></aside>
        <main class="content" id="content"><div class="content-inner" id="main"></div></main>
        <aside class="dock" id="dock">
          <div class="dock-tabs">
            <button class="dock-tab" data-act="dockTab" data-tab="ai">${icon('sparkles')}<span>AI 助手</span></button>
            <button class="dock-tab" data-act="dockTab" data-tab="notes">${icon('notebook-pen')}<span>筆記</span></button>
          </div>
          <div class="dock-pane" id="pane-ai"></div>
          <div class="dock-pane" id="pane-notes"></div>
        </aside>
      </div>
      <div class="sel-toolbar" id="sel-toolbar"></div>
      <div class="note-pop" id="note-pop" hidden></div>
      <div class="vocab-pop" id="vocab-pop" hidden></div>
      <div class="modal" id="modal"><div class="modal-box" id="modal-box"></div></div>
      <div class="fs-overlay" id="fs-overlay"></div>
      <div class="toast" id="toast"></div>
    `;
  }

  EBOOK.applySettings = function () {
    const st = EBOOK.settings;
    const root = document.documentElement;
    root.classList.toggle('theme-light', st.theme === 'light');
    root.classList.toggle('font-serif', st.font === 'serif');
    root.style.setProperty('--fs', `${st.fs}px`);
    root.style.setProperty('--lh', String(st.lh));
    EBOOK.store.set('settings', st);
    const body = document.getElementById('body');
    if (body) {
      body.classList.toggle('dock-closed', !st.dockOpen);
      body.classList.toggle('focus-mode', !!st.focus);
    }
    const accent = EBOOK.data.meta.accent;
    if (accent) root.style.setProperty('--accent', accent);
  };

  function renderTabs() {
    const s = EBOOK.state;
    document.querySelectorAll('#tabs .tab').forEach((el) => {
      el.classList.toggle('active', el.dataset.tab === s.tab);
    });
  }

  function renderSidebar() {
    const d = EBOOK.data;
    const s = EBOOK.state;
    const total = d.nodeOrder.length;
    const done = EBOOK.progress.size;
    const noteCount = EBOOK.notes.length;

    const dimsHtml = d.dims
      .map((dim) => {
        const nodes = EBOOK.nodesOfDim(dim.id);
        const isOpen = s.tab === 'chapters' && s.dimId === dim.id;
        return `
        <div class="toc-dim${isOpen ? ' open' : ''}">
          <button class="toc-dim-head${isOpen ? ' active' : ''}" data-act="openDim" data-dim="${dim.id}">
            <span class="toc-dim-dot" style="background:${dim.color || 'var(--accent)'}"></span>
            <span class="toc-dim-name">${dim.index}. ${esc(dim.shortTitle || dim.title)}</span>
            <span class="toc-dim-count">${nodes.length}</span>
          </button>
          <div class="toc-nodes">
            ${nodes
              .map((n) => {
                const notes = EBOOK.notesOfNode(n.id).length;
                const cls = [
                  'toc-node',
                  s.nodeId === n.id && s.tab === 'chapters' ? 'active' : '',
                  EBOOK.progress.has(n.id) ? 'done' : '',
                  EBOOK.bookmarks.has(n.id) ? 'bookmarked' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                return `<button class="${cls}" data-act="openNode" data-node="${n.id}">
                  <span class="dot"></span><span class="name">${esc(n.title)}</span>
                  ${notes ? `<span class="note-flag">✎${notes}</span>` : ''}
                </button>`;
              })
              .join('')}
          </div>
        </div>`;
      })
      .join('');

    document.getElementById('sidebar').innerHTML = `
      <div class="search-box">
        <div class="search-input-wrap">
          ${icon('search')}
          <input class="search-input" id="side-search" type="text" placeholder="搜尋全書概念、機制、結論…" />
          <span class="kbd">/</span>
        </div>
      </div>
      <div class="progress-box">
        <div class="progress-row">
          <span>閱讀進度</span>
          <span>${done} / ${total} 節 · ${noteCount} 則筆記</span>
        </div>
        <div class="progress-bar"><div class="progress-fill" style="width:${total ? Math.round((done / total) * 100) : 0}%"></div></div>
      </div>
      <div class="toc">
        <div class="toc-group-label">章節目錄</div>
        ${dimsHtml}
      </div>
    `;

    const badge = document.getElementById('notes-badge');
    if (badge) {
      badge.textContent = noteCount;
      badge.classList.toggle('hidden', noteCount === 0);
    }

    const input = document.getElementById('side-search');
    if (input) {
      input.addEventListener(
        'input',
        EBOOK.utils.debounce((e) => {
          const q = e.target.value.trim();
          if (q.length >= 2 && EBOOK.search) EBOOK.search.open(q);
        }, 260)
      );
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && EBOOK.search) {
          const q = e.target.value.trim();
          if (q) EBOOK.search.open(q);
        }
      });
    }
  }
  EBOOK.renderSidebar = renderSidebar;

  function renderDock() {
    const s = EBOOK.state;
    document.querySelectorAll('.dock-tab').forEach((el) => el.classList.toggle('active', el.dataset.tab === s.dock));
    document.getElementById('pane-ai').classList.toggle('active', s.dock === 'ai');
    document.getElementById('pane-notes').classList.toggle('active', s.dock === 'notes');
    if (s.dock === 'ai' && EBOOK.ai) EBOOK.ai.render();
    if (s.dock === 'notes' && EBOOK.noteUI) EBOOK.noteUI.renderPane();
  }
  EBOOK.renderDock = renderDock;

  EBOOK.render = function (scrollTop) {
    EBOOK.applySettings();
    renderTabs();
    renderSidebar();
    const main = document.getElementById('main');
    const s = EBOOK.state;
    const wide = s.tab === 'chapters' && s.view === 'matrix' ? ' wide' : '';
    main.className = `content-inner${wide}`;
    main.innerHTML = EBOOK.views.render(s.tab);
    if (s.tab === 'simulator' && EBOOK.simulator) EBOOK.simulator.mount(main);
    if (s.tab === 'labs' && EBOOK.labs) EBOOK.labs.mount(main);
    if (s.tab === 'dialogue' && EBOOK.dialogue) EBOOK.dialogue.mount(main);
    if (EBOOK.noteUI) EBOOK.noteUI.decorate(main);
    renderDock();
    if (window.lucide) window.lucide.createIcons();
    if (scrollTop) {
      const c = document.getElementById('content');
      if (c) c.scrollTop = 0;
    }
  };

  EBOOK.closeOverlays = function () {
    document.getElementById('modal')?.classList.remove('show');
    document.getElementById('sel-toolbar')?.classList.remove('show');
    const pop = document.getElementById('note-pop');
    if (pop) pop.hidden = true;
    const vpop = document.getElementById('vocab-pop');
    if (vpop) vpop.hidden = true;
    if (EBOOK.speech) EBOOK.speech.stop();
    const fs = document.getElementById('fs-overlay');
    if (fs && fs.classList.contains('show')) {
      fs.classList.remove('show');
      fs.innerHTML = '';
    }
  };

  EBOOK.modal = function (title, bodyHtml) {
    const modal = document.getElementById('modal');
    document.getElementById('modal-box').innerHTML = `
      <div class="modal-head">
        <div class="modal-title">${esc(title)}</div>
        <button class="icon-btn" data-act="closeModal" title="關閉 (Esc)">${icon('x')}</button>
      </div>
      <div id="modal-body">${bodyHtml}</div>
    `;
    modal.classList.add('show');
    if (window.lucide) window.lucide.createIcons();
    return document.getElementById('modal-body');
  };

  EBOOK.openFullscreen = function (title, html) {
    const fs = document.getElementById('fs-overlay');
    fs.innerHTML = `
      <div class="fs-bar">
        <div style="font-size:13px;font-weight:600">${esc(title)}</div>
        <div style="display:flex;gap:6px">
          <button class="btn small" data-act="downloadAnim">${icon('download')}<span>下載 .html</span></button>
          <button class="btn small" data-act="closeOverlays">${icon('x')}<span>關閉 (Esc)</span></button>
        </div>
      </div>
      <iframe title="animation"></iframe>
    `;
    fs.classList.add('show');
    fs.querySelector('iframe').srcdoc = html;
    fs._html = html;
    fs._title = title;
    if (window.lucide) window.lucide.createIcons();
  };

  // ---------- 設定與說明 ----------
  EBOOK.on('settings', () => {
    const st = EBOOK.settings;
    const body = EBOOK.modal('閱讀設定', `
      <div class="card">
        <div class="field-label">主題</div>
        <div class="chip-row" id="set-theme">
          <button class="chip${st.theme === 'dark' ? ' active' : ''}" data-theme="dark">深色觀測站</button>
          <button class="chip${st.theme === 'light' ? ' active' : ''}" data-theme="light">淺色紙面</button>
        </div>
        <div class="field-label" style="margin-top:16px">字體</div>
        <div class="chip-row" id="set-font">
          <button class="chip${st.font === 'sans' ? ' active' : ''}" data-font="sans">黑體（螢幕閱讀）</button>
          <button class="chip${st.font === 'serif' ? ' active' : ''}" data-font="serif">宋體（書稿質感）</button>
        </div>
        <div class="field-label" style="margin-top:16px">字級 <span id="fs-val" style="color:var(--accent)">${st.fs}px</span></div>
        <input type="range" id="set-fs" min="14" max="22" step="1" value="${st.fs}" />
        <div class="field-label" style="margin-top:16px">行距 <span id="lh-val" style="color:var(--accent)">${st.lh}</span></div>
        <input type="range" id="set-lh" min="1.5" max="2.2" step="0.05" value="${st.lh}" />
      </div>
    `);
    const refresh = () => {
      EBOOK.applySettings();
      document.getElementById('fs-val').textContent = `${EBOOK.settings.fs}px`;
      document.getElementById('lh-val').textContent = EBOOK.settings.lh;
      body.querySelectorAll('#set-theme .chip').forEach((c) => c.classList.toggle('active', c.dataset.theme === EBOOK.settings.theme));
      body.querySelectorAll('#set-font .chip').forEach((c) => c.classList.toggle('active', c.dataset.font === EBOOK.settings.font));
    };
    body.querySelector('#set-theme').addEventListener('click', (e) => {
      const b = e.target.closest('[data-theme]');
      if (!b) return;
      st.theme = b.dataset.theme;
      refresh();
    });
    body.querySelector('#set-font').addEventListener('click', (e) => {
      const b = e.target.closest('[data-font]');
      if (!b) return;
      st.font = b.dataset.font;
      refresh();
    });
    body.querySelector('#set-fs').addEventListener('input', (e) => {
      st.fs = Number(e.target.value);
      refresh();
    });
    body.querySelector('#set-lh').addEventListener('input', (e) => {
      st.lh = Number(e.target.value);
      refresh();
    });
  });

  EBOOK.on('help', () => {
    EBOOK.modal('快捷鍵', `
      <div class="kbd-help">
        <div><kbd>j</kbd> 下一節</div>
        <div><kbd>k</kbd> 上一節</div>
        <div><kbd>/</kbd> 全文檢索</div>
        <div><kbd>b</kbd> 書籤目前節</div>
        <div><kbd>n</kbd> 筆記面板</div>
        <div><kbd>a</kbd> AI 助手面板</div>
        <div><kbd>f</kbd> 專注模式</div>
        <div><kbd>Esc</kbd> 關閉浮層</div>
        <div><kbd>?</kbd> 本說明</div>
      </div>
      <div class="lab-note">選取正文任意文字即可「記筆記」或「問 AI」；筆記會在原處留下標記，下次點擊仍可查看與追問。</div>
    `);
  });

  EBOOK.on('closeModal', () => EBOOK.closeOverlays());
  EBOOK.on('closeOverlays', () => EBOOK.closeOverlays());

  EBOOK.on('tab', (el) => EBOOK.setState({ tab: el.dataset.tab }, { scroll: true }));
  EBOOK.on('openDim', (el) => {
    const dimId = el.dataset.dim;
    const first = EBOOK.nodesOfDim(dimId)[0];
    EBOOK.setState({ tab: 'chapters', dimId, nodeId: first ? first.id : EBOOK.state.nodeId }, { scroll: true });
  });
  EBOOK.on('openNode', (el) => EBOOK.openNode(el.dataset.node));
  EBOOK.on('menu', () => document.getElementById('sidebar').classList.toggle('open'));
  EBOOK.on('focus', () => {
    EBOOK.settings.focus = !EBOOK.settings.focus;
    EBOOK.applySettings();
    EBOOK.utils.toast(EBOOK.settings.focus ? '專注模式：已隱藏側欄與面板' : '已退出專注模式');
  });
  EBOOK.on('dockTab', (el) => {
    const tab = el.dataset.tab;
    const open = EBOOK.settings.dockOpen && EBOOK.state.dock === tab;
    EBOOK.settings.dockOpen = !open;
    EBOOK.state.dock = tab;
    EBOOK.applySettings();
    EBOOK.renderDock();
    if (window.lucide) window.lucide.createIcons();
  });
  EBOOK.on('bookmark', (el) => {
    const on = EBOOK.toggleBookmark(el.dataset.node);
    EBOOK.utils.toast(on ? '已加入書籤' : '已移除書籤');
    EBOOK.render(false);
  });

  EBOOK.boot = function (book) {
    EBOOK.loadBook(book);
    if (EBOOK.data.dialogues.length && !EBOOK.TABS.some((t) => t.id === 'dialogue')) {
      const at = EBOOK.TABS.findIndex((t) => t.id === 'chapters');
      EBOOK.TABS.splice(at + 1, 0, { id: 'dialogue', label: '情境對話', icon: 'messages-square' });
    }
    EBOOK.applyHash();
    buildShell();
    bindGlobalEvents();
    EBOOK.render(true);
  };
})();
