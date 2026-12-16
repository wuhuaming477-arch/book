/* 就地批註：選字 → 工具條 → 原處標記 + 右上角圖標 → 彈層（備註 + AI 解釋小助手）→ 持久化 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc, uid, fmtDate, toast } = EBOOK.utils;

  let currentId = null; // 彈層目前開啟的筆記 id
  let pending = null; // 尚未保存的新筆記（選字後）
  let paneFilter = 'node';

  // ---------- 原處標記 ----------
  function decorate(root) {
    if (!root) return;
    const byKey = {};
    for (const n of EBOOK.notes) {
      if (!n.field) continue;
      (byKey[`${n.nodeId}|${n.field}`] = byKey[`${n.nodeId}|${n.field}`] || []).push(n);
    }
    root.querySelectorAll('.field[data-node][data-field]').forEach((el) => {
      const list = byKey[`${el.dataset.node}|${el.dataset.field}`];
      if (!list || !list.length) return;
      const textEl = el.querySelector('.field-text');
      if (textEl) {
        let html = textEl.innerHTML;
        for (const n of list) {
          if (!n.quote) continue;
          const q = esc(n.quote);
          const idx = html.indexOf(q);
          if (idx >= 0 && !html.slice(Math.max(0, idx - 40), idx).includes(`data-note="${n.id}"`)) {
            html = `${html.slice(0, idx)}<mark data-act="openNote" data-note="${n.id}" title="點擊查看筆記">${q}</mark>${html.slice(idx + q.length)}`;
          }
        }
        textEl.innerHTML = html;
      }
      const badge = document.createElement('button');
      badge.className = 'field-note-badge';
      badge.dataset.act = 'openNote';
      badge.dataset.note = list[0].id;
      badge.title = `${list.length} 則筆記`;
      badge.innerHTML = `${EBOOK.icon('message-square-plus')}<span>${list.length}</span>`;
      el.appendChild(badge);
    });
  }

  // ---------- 選字工具條 ----------
  function selectionInfo() {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) return null;
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 600) return null;
    const range = sel.getRangeAt(0);
    const container = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement;
    const host = container.closest ? container.closest('[data-node]') : null;
    if (!host) return null;
    const fieldEl = container.closest ? container.closest('.field[data-field]') : null;
    const rect = range.getBoundingClientRect();
    return {
      text,
      nodeId: host.dataset.node,
      field: fieldEl ? fieldEl.dataset.field : null,
      host,
      rect,
    };
  }

  function bindSelection() {
    const main = document.getElementById('main');
    const bar = document.getElementById('sel-toolbar');
    if (!main || !bar) return;

    const hide = () => bar.classList.remove('show');

    document.addEventListener('mouseup', (e) => {
      if (e.target.closest('#sel-toolbar') || e.target.closest('#note-pop')) return;
      setTimeout(() => {
        const info = selectionInfo();
        if (!info) return hide();
        pending = info;
        const extras = EBOOK.selectionExtras ? EBOOK.selectionExtras(info) : '';
        bar.innerHTML = `
          <button class="btn small" data-act="noteFromSelection">${EBOOK.icon('message-square-plus')}<span>記筆記</span></button>
          <button class="btn small" data-act="askAiSelection">${EBOOK.icon('sparkles')}<span>問 AI</span></button>
          ${extras}`;
        bar.classList.add('show');
        const w = bar.offsetWidth || 160;
        const top = Math.max(8, info.rect.top - 44);
        const left = Math.min(window.innerWidth - w - 8, Math.max(8, info.rect.left + info.rect.width / 2 - w / 2));
        bar.style.top = `${top}px`;
        bar.style.left = `${left}px`;
        if (window.lucide) window.lucide.createIcons();
      }, 20);
    });

    document.addEventListener('mousedown', (e) => {
      if (!e.target.closest('#sel-toolbar')) hide();
    });
  }

  // ---------- 彈層 ----------
  function renderPop(note, anchor) {
    const pop = document.getElementById('note-pop');
    const title = EBOOK.titleOf(note.nodeId);
    const isNew = !note.id;
    pop.innerHTML = `
      <div class="note-pop-head">
        <div class="note-pop-title">${isNew ? '新增筆記' : '筆記'} · ${esc(title || '全書')}</div>
        <button class="icon-btn" data-act="closeNotePop" title="關閉">${EBOOK.icon('x')}</button>
      </div>
      ${note.quote ? `<div class="note-quote">${esc(note.quote)}</div>` : ''}
      <textarea id="note-text" placeholder="寫下你的想法、疑问或待辦…">${esc(note.text || '')}</textarea>
      <div class="note-pop-ai">
        <div class="chip-row">
          <button class="btn small" data-act="noteAiExplain">${EBOOK.icon('sparkles')}<span>AI 解釋這段</span></button>
          <button class="btn small" data-act="noteAiExample">${EBOOK.icon('lightbulb')}<span>舉個例子</span></button>
        </div>
        <div class="composer-form" style="margin-top:8px">
          <input class="composer-input" id="note-ai-input" placeholder="追問 AI（例如：這和前一節有什麼關係？）" />
          <button class="btn primary" data-act="noteAiAsk">送出</button>
        </div>
        <div class="note-pop-ai-out" id="note-ai-out">${note.ai ? EBOOK.utils.mdLite(note.ai) : '<span style="color:var(--muted)">AI 解釋會顯示在這裡，生成後可保存。</span>'}</div>
      </div>
      <div class="note-foot">
        <span id="note-status">${isNew ? '尚未保存' : `已保存 · ${fmtDate(note.updatedAt)}`}</span>
        <span style="display:flex;gap:6px">
          ${isNew ? '' : `<button class="btn small danger" data-act="deleteNote" data-note="${note.id}">刪除</button>`}
          <button class="btn small primary" data-act="saveNote">${isNew ? '保存筆記' : '保存變更'}</button>
        </span>
      </div>`;
    pop.hidden = false;

    const rect = anchor ? anchor.getBoundingClientRect() : { top: 120, left: 200, bottom: 140, width: 0 };
    const w = pop.offsetWidth || 380;
    const left = Math.min(window.innerWidth - w - 12, Math.max(12, rect.left));
    const top = Math.min(window.innerHeight - 80, Math.max(12, rect.bottom + 8));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.maxHeight = `${Math.max(240, window.innerHeight - top - 16)}px`;
    if (window.lucide) window.lucide.createIcons();
  }

  function openPop(note, anchor) {
    currentId = note.id || null;
    renderPop(note, anchor);
    document.getElementById('note-text')?.focus();
  }

  function noteById(id) {
    return EBOOK.notes.find((n) => n.id === id) || null;
  }

  function currentDraft() {
    const text = document.getElementById('note-text')?.value || '';
    if (currentId) {
      const n = noteById(currentId);
      return n ? Object.assign({}, n, { text }) : null;
    }
    return pending ? { nodeId: pending.nodeId, field: pending.field, quote: pending.text, text } : null;
  }

  function persistToServer(note) {
    const lines = [];
    if (note.quote) lines.push(`> ${note.quote}`, '');
    if (note.text) lines.push(note.text, '');
    if (note.ai) lines.push('**AI 解釋：**', '', note.ai, '');
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        book: EBOOK.data.meta.id,
        kind: 'note',
        title: `note_${note.nodeId || 'book'}`,
        content: lines.join('\n') || '(空)',
        meta: { 節點: note.nodeId || '全書', 欄位: note.field || '未指定' },
      }),
    }).catch(() => {
      /* 伺服器未啟動時只保存在瀏覽器 */
    });
  }

  // ---------- 右側筆記面板 ----------
  function renderPane() {
    const pane = document.getElementById('pane-notes');
    if (!pane) return;
    const s = EBOOK.state;
    const all = EBOOK.notes.slice().sort((a, b) => b.updatedAt - a.updatedAt);
    const list = paneFilter === 'node' && s.tab === 'chapters' ? all.filter((n) => n.nodeId === s.nodeId) : all;

    pane.innerHTML = `
      <div class="notes-pane-body">
        <div class="notes-filter">
          <button class="chip${paneFilter === 'node' ? ' active' : ''}" data-act="notesFilter" data-value="node">本節</button>
          <button class="chip${paneFilter === 'all' ? ' active' : ''}" data-act="notesFilter" data-value="all">全部（${all.length}）</button>
        </div>
        ${
          list.length
            ? list
                .map((n) => {
                  const title = EBOOK.titleOf(n.nodeId);
                  return `
                  <div class="note-item">
                    ${n.quote ? `<div class="note-quote">${esc(n.quote)}</div>` : ''}
                    ${n.text ? `<div class="note-text">${esc(n.text)}</div>` : ''}
                    ${n.ai ? `<div class="note-ai">${EBOOK.utils.mdLite(n.ai)}</div>` : ''}
                    <div class="note-foot">
                      <span>${esc(title || '全書')} · ${fmtDate(n.updatedAt)}</span>
                      <span style="display:flex;gap:5px">
                        <button class="btn small" data-act="openNoteById" data-note="${n.id}">開啟</button>
                        <button class="btn small danger" data-act="deleteNote" data-note="${n.id}">刪除</button>
                      </span>
                    </div>
                  </div>`;
                })
                .join('')
            : `<div class="empty">${paneFilter === 'node' ? '這一節還沒有筆記。' : '還沒有筆記。'}<br/>在正文選取一段文字，點「記筆記」或「問 AI」。</div>`
        }
      </div>`;
  }

  // ---------- AI 小助手（彈層內）----------
  async function askNoteAi(kind, question) {
    const draft = currentDraft();
    if (!draft) return;
    const out = document.getElementById('note-ai-out');
    if (!out) return;
    const node = EBOOK.data.nodeById[draft.nodeId];
    const dlg = EBOOK.resolveDialogue(draft.nodeId);
    const ctx = [
      `全書：${EBOOK.data.meta.title}`,
      node ? `節點：${node.title}` : '',
      dlg ? `對話：${dlg.title}（${dlg.variant || ''}）` : '',
      dlg && dlg.scenario ? `場景：${dlg.scenario}` : '',
      draft.quote ? `原文：「${draft.quote}」` : '',
      draft.text ? `讀者自己的備註：「${draft.text}」` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const task =
      kind === 'explain'
        ? '請用最白話的方式解釋這段原文：先一句話點破本質，再舉一個貼近日常或工程實務的例子，最後指出最常見的誤解。'
        : kind === 'example'
        ? '請舉一個具體、可操作的小例子（可以是數字、程式片段或生活場景）說明這段原文在講什麼。'
        : `讀者追問：${question}`;
    const prompt = `${ctx}\n\n${task}`;

    out.textContent = '';
    let acc = '';
    const status = document.getElementById('note-status');
    if (status) status.textContent = 'AI 生成中…';
    try {
      await EBOOK.ai.stream({
        prompt,
        system: EBOOK.ai.systemInstruction(),
        onDelta: (t) => {
          acc += t;
          out.textContent = acc;
        },
      });
      const saved = saveDraft({ ai: acc, silent: true });
      if (saved) {
        // AI 產出已落盤：把彈層綁定到這則筆記，之後按「保存變更」不會再產生第二則
        currentId = saved.id;
        pending = null;
        const saveBtn = document.querySelector('#note-pop [data-act="saveNote"]');
        if (saveBtn) saveBtn.textContent = '保存變更';
        if (status) status.textContent = `已保存 · ${fmtDate(saved.updatedAt)}`;
        EBOOK.render(false);
      }
      out.innerHTML = EBOOK.utils.mdLite(acc);
    } catch (err) {
      out.innerHTML = `<span style="color:var(--critical)">AI 生成失敗：${esc(err.message)}</span>`;
      if (status) status.textContent = 'AI 生成失敗';
    }
  }

  function saveDraft(patch) {
    const draft = currentDraft();
    if (!draft) return null;
    const now = Date.now();
    let note;
    if (draft.id) {
      note = noteById(draft.id);
      Object.assign(note, patch || {}, { text: patch && patch.text != null ? patch.text : draft.text, updatedAt: now });
    } else {
      note = Object.assign(
        {
          id: uid('note'),
          nodeId: draft.nodeId,
          field: draft.field || null,
          quote: draft.quote || '',
          text: draft.text || '',
          ai: '',
          createdAt: now,
        },
        patch || {},
        { updatedAt: now }
      );
      EBOOK.notes.push(note);
    }
    EBOOK.saveNotes();
    persistToServer(note);
    return note;
  }

  // ---------- 動作 ----------
  EBOOK.on('noteFromSelection', () => {
    document.getElementById('sel-toolbar').classList.remove('show');
    if (!pending) return;
    const anchor = document.getElementById('main');
    openPop({ nodeId: pending.nodeId, field: pending.field, quote: pending.text, text: '' }, anchor);
    window.getSelection()?.removeAllRanges();
  });

  EBOOK.on('askAiSelection', () => {
    document.getElementById('sel-toolbar').classList.remove('show');
    if (!pending) return;
    const info = pending;
    window.getSelection()?.removeAllRanges();
    EBOOK.state.dock = 'ai';
    EBOOK.settings.dockOpen = true;
    EBOOK.applySettings();
    EBOOK.renderDock();
    EBOOK.ai.ask(`請用最白話的方式解釋這段原文：「${info.text}」——先一句話點破本質，再舉一個貼近日常或工程實務的例子，最後指出最常見的誤解。`, {
      nodeId: info.nodeId,
      title: `選字解釋：${info.text.slice(0, 18)}…`,
    });
  });

  EBOOK.on('openNote', (el, e) => {
    const note = noteById(el.dataset.note);
    if (!note) return;
    if (e) e.stopPropagation();
    openPop(note, el);
  });

  EBOOK.on('openNoteById', (el) => {
    const note = noteById(el.dataset.note);
    if (!note) return;
    if (note.nodeId && EBOOK.data.nodeById[note.nodeId]) {
      EBOOK.openNode(note.nodeId);
      setTimeout(() => {
        const mark = document.querySelector(`mark[data-note="${note.id}"]`);
        openPop(note, mark || document.getElementById('main'));
      }, 60);
    } else if (note.nodeId && EBOOK.resolveDialogue(note.nodeId)) {
      EBOOK.openDialogue(note.nodeId);
      setTimeout(() => {
        const mark = document.querySelector(`mark[data-note="${note.id}"]`);
        openPop(note, mark || document.getElementById('main'));
      }, 60);
    } else {
      openPop(note, document.getElementById('main'));
    }
  });

  EBOOK.on('editNote', (el) => {
    const note = noteById(el.dataset.note);
    if (note) openPop(note, document.getElementById('main'));
  });

  EBOOK.on('closeNotePop', () => {
    document.getElementById('note-pop').hidden = true;
    currentId = null;
    pending = null;
  });

  EBOOK.on('saveNote', () => {
    const note = saveDraft();
    if (!note) return;
    currentId = note.id;
    pending = null;
    toast('筆記已保存');
    EBOOK.render(false);
    const mark = document.querySelector(`mark[data-note="${note.id}"]`) || document.querySelector(`.field-note-badge[data-note="${note.id}"]`);
    renderPop(note, mark || document.getElementById('main'));
  });

  EBOOK.on('deleteNote', (el) => {
    const id = el.dataset.note || currentId;
    const idx = EBOOK.notes.findIndex((n) => n.id === id);
    if (idx < 0) return;
    if (!confirm('刪除這則筆記？')) return;
    EBOOK.notes.splice(idx, 1);
    EBOOK.saveNotes();
    document.getElementById('note-pop').hidden = true;
    currentId = null;
    EBOOK.render(false);
  });

  EBOOK.on('noteAiExplain', () => askNoteAi('explain'));
  EBOOK.on('noteAiExample', () => askNoteAi('example'));
  EBOOK.on('noteAiAsk', () => {
    const input = document.getElementById('note-ai-input');
    const q = input ? input.value.trim() : '';
    if (!q) return toast('先輸入要追問的問題');
    input.value = '';
    askNoteAi('ask', q);
  });
  EBOOK.on('notesFilter', (el) => {
    paneFilter = el.dataset.value;
    renderPane();
  });

  EBOOK.noteUI = {
    decorate,
    renderPane,
    bindSelection,
  };

  document.addEventListener('DOMContentLoaded', bindSelection);
})();
