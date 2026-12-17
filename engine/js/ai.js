/* 右側 AI 助手：SSE 串流、上下文自動組裝、白話解釋 / 書稿 / 動畫 / 保存 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc, uid, toast, mdLite } = EBOOK.utils;

  let messages = [];
  let health = null;
  let streaming = false;

  function systemInstruction() {
    const m = EBOOK.data.meta;
    return [
      `你是《${m.title}》的聯合主筆與 AI 學習顧問，同時精通「${m.lensA || '客觀機制'}」與「${m.lensB || '詮釋與代價'}」兩種視角。`,
      '規則：',
      '1. 全程使用繁體中文（台灣用語）輸出。',
      '2. 嚴禁使用 LaTeX 數學符號，箭頭請直接用 →、←、↔，乘號用 ×。',
      '3. 回答要落地：先給一句話結論，再給機制與例子，最後點出邊界或代價。',
      '4. 使用者請求「白話解釋」時，先用一句大白話點破本質，再舉一個貼近日常或工程實務的例子，最後指出最常見的誤解。',
      '5. 使用者請求「生成書稿」時，寫成有畫面感的書稿章節（600–900 字），不要重複貼原文骨架。',
      '6. 不確定的地方要明說不確定，不要編造數據或引用。',
    ].join('\n');
  }

  async function stream({ prompt, system, onDelta, signal }) {
    const res = await fetch('/api/ai/stream', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, systemInstruction: system }),
      signal,
    });
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const j = await res.json();
        msg = j.message || msg;
      } catch {
        /* 忽略 */
      }
      throw new Error(msg);
    }
    const reader = res.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let sep;
      while ((sep = buffer.indexOf('\n\n')) !== -1) {
        const chunk = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const lines = chunk.split('\n');
        const event = (lines.find((l) => l.startsWith('event:')) || '').slice(6).trim();
        const dataLine = lines.find((l) => l.startsWith('data:'));
        if (!dataLine) continue;
        let payload = {};
        try {
          payload = JSON.parse(dataLine.slice(5).trim());
        } catch {
          continue;
        }
        if (event === 'delta' && payload.text) onDelta(payload.text);
        else if (event === 'error') throw new Error(payload.message || '串流錯誤');
      }
    }
  }

  function extractHtmlBlock(text) {
    const m =
      String(text || '').match(/```html\s*([\s\S]*?)```/i) ||
      String(text || '').match(/```\s*(<!DOCTYPE html[\s\S]*?<\/html>|<svg[\s\S]*?<\/svg>)\s*```/i);
    return m ? m[1].trim() : null;
  }

  async function checkHealth() {
    try {
      const res = await fetch('/api/health');
      health = await res.json();
    } catch {
      health = { ok: false, provider: 'none', hasApiKey: false };
    }
    const el = document.getElementById('ai-status');
    if (el) {
      el.innerHTML = health.ok
        ? `<span style="color:${health.hasApiKey ? 'var(--paradigm)' : 'var(--high)'}">●</span> ${esc(health.provider)} · ${esc(health.model || '')}${health.hasApiKey ? '' : ' · 未配置金鑰'}`
        : `<span style="color:var(--critical)">●</span> 伺服器未啟動（AI 不可用，其餘功能照常）`;
    }
  }

  function renderMessages() {
    const list = document.getElementById('ai-messages');
    if (!list) return;
    if (!messages.length) {
      list.innerHTML = `
        <div class="msg-empty">
          問我任何看不懂的地方。<br/>我會自動帶上你正在讀的節點、六欄骨架與雙鏡頭。<br/><br/>
          選取正文文字 → 點「問 AI」，可直接針對那一句追問。
        </div>`;
      return;
    }
    list.innerHTML = messages
      .map((m, i) => {
        if (m.role === 'user') {
          return `<div class="msg user"><div class="msg-role">你</div><div class="msg-body">${esc(m.text)}</div></div>`;
        }
        const anim = !m.streaming ? extractHtmlBlock(m.text) : null;
        return `
          <div class="msg assistant">
            <div class="msg-role">AI · ${esc(m.label || '')}</div>
            <div class="msg-body">${m.streaming ? esc(m.text) : mdLite(m.text)}${m.streaming ? '<span class="cursor-dot"></span>' : ''}</div>
            ${anim ? `<iframe class="anim-frame" data-anim="${i}" sandbox="allow-scripts" srcdoc="${esc(anim)}"></iframe>` : ''}
            ${
              m.streaming
                ? ''
                : `<div class="msg-actions">
                    <button class="btn small" data-act="aiSaveManuscript" data-idx="${i}">${EBOOK.icon('bookmark-plus')}<span>保存為書稿</span></button>
                    <button class="btn small" data-act="aiSaveNote" data-idx="${i}">${EBOOK.icon('message-square-plus')}<span>存為筆記</span></button>
                    <button class="btn small" data-act="aiCopy" data-idx="${i}">${EBOOK.icon('copy')}<span>複製</span></button>
                    ${anim ? `<button class="btn small" data-act="aiFullscreenAnim" data-idx="${i}">${EBOOK.icon('maximize-2')}<span>全屏</span></button>
                    <button class="btn small" data-act="aiDownloadAnim" data-idx="${i}">${EBOOK.icon('download')}<span>下載動畫</span></button>` : ''}
                  </div>`
            }
          </div>`;
      })
      .join('');
    list.scrollTop = list.scrollHeight;
    if (window.lucide) window.lucide.createIcons();
  }

  function render() {
    const pane = document.getElementById('pane-ai');
    if (!pane) return;
    if (!pane.dataset.ready) {
      pane.dataset.ready = '1';
      pane.innerHTML = `
        <div class="ctx-bar">
          <div id="ai-status" style="margin-bottom:6px">檢查 LLM 狀態中…</div>
          <details>
            <summary><span id="ai-ctx-label">已自動組裝上下文</span><span>▼</span></summary>
            <div class="ctx-preview" id="ai-ctx-preview"></div>
          </details>
        </div>
        <div class="msg-list" id="ai-messages"></div>
        <div class="composer">
          <div class="quick-row">
            <button class="quick-chip" data-act="aiQuick" data-mode="explain">白話解釋</button>
            <button class="quick-chip" data-act="aiQuick" data-mode="example">舉生活例子</button>
            <button class="quick-chip" data-act="aiQuick" data-mode="mechanism">機制怎麼運作？</button>
            <button class="quick-chip" data-act="aiQuick" data-mode="misread">最容易誤會哪裡？</button>
            <button class="quick-chip" data-act="aiQuick" data-mode="manuscript">生成書稿</button>
            <button class="quick-chip" data-act="aiQuick" data-mode="animation">生成動畫</button>
          </div>
          <form class="composer-form" id="ai-form">
            <input class="composer-input" id="ai-input" placeholder="輸入看不懂的地方或想追問的問題…" />
            <button class="btn primary" type="submit">${EBOOK.icon('send')}<span>發送</span></button>
          </form>
        </div>`;
      document.getElementById('ai-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = document.getElementById('ai-input');
        const q = input.value.trim();
        if (!q) return;
        input.value = '';
        ask(q);
      });
      checkHealth();
    }
    const label = document.getElementById('ai-ctx-label');
    if (label) label.textContent = `上下文：${EBOOK.focusLabel()}`;
    const preview = document.getElementById('ai-ctx-preview');
    if (preview) preview.textContent = EBOOK.context();
    renderMessages();
  }

  async function ask(question, opts) {
    if (streaming) return toast('AI 還在生成中');
    const options = opts || {};
    messages.push({ role: 'user', text: question });
    const msg = { role: 'assistant', text: '', streaming: true, label: options.title || EBOOK.focusLabel() };
    messages.push(msg);
    streaming = true;
    renderMessages();
    const prompt = `--- 自動組裝上下文 ---\n${EBOOK.context()}\n--- 上下文結束 ---\n\n使用者請求：${question}`;
    try {
      await stream({
        prompt,
        system: systemInstruction(),
        onDelta: (t) => {
          msg.text += t;
          renderMessages();
        },
      });
    } catch (err) {
      msg.text += `\n\n[生成失敗] ${err.message}`;
    }
    msg.streaming = false;
    streaming = false;
    renderMessages();
  }

  const QUICK = {
    explain: '請用最白話、沒有艱深術語的方式，解釋我目前正在看的這部分到底在說什麼？',
    example: '請舉一個貼近日常或工程實務的具體例子，說明這個機制在現實中會怎麼發生？',
    mechanism: '請拆解這裡的因果機制：誰在推動什麼、瓶頸在哪、什麼條件下會反轉？',
    misread: '這裡最容易被誤會或誤用的是哪一點？請給出反例或邊界條件。',
    manuscript:
      '請為當前節點寫一篇完整的書稿章節（約 600–900 字）：1) 從讀者的朴素直覺切入製造認知張力；2) 講清第一性機制與瓶頸；3) 揭示邊界、反例與最易誤解處；4) 給出可靠的結論或心智模型；5) 收束於爭議、取捨與誰承擔代價。',
    animation: `請為當前節點生成一段完整的單文件 HTML 動畫，直觀演示它的演變鏈路。
嚴格要求：
1. 只輸出一個 \`\`\`html ... \`\`\` 程式碼塊，不要多餘解釋。
2. 完全自包含（內聯 CSS 與原生 JS/SVG，禁止外部 CDN）。
3. 深色背景 (#0b0e14)，節點與連線用青藍 #38bdf8、琥珀 #f59e0b、翡翠 #34d399、猩紅 #f43f5e；標籤用繁體中文。
4. 用 SVG 節點 + 流動光點或脈衝動畫展示「觸發 → 傳導/反饋 → 臨界相變 → 新穩態」，並提供「播放/暫停」或階段切換。
5. 畫布寬度自適應、高度約 340px，小視窗內完整可見。`,
  };

  function focusNode(nodeId) {
    if (nodeId && EBOOK.data.nodeById[nodeId]) return EBOOK.data.nodeById[nodeId];
    const s = EBOOK.state;
    return s.tab === 'chapters' ? EBOOK.data.nodeById[s.nodeId] : null;
  }

  function openAi() {
    EBOOK.state.dock = 'ai';
    EBOOK.settings.dockOpen = true;
    EBOOK.applySettings();
    EBOOK.renderDock();
  }

  EBOOK.ai = { render, ask, stream, systemInstruction, openAi };

  EBOOK.on('aiQuick', (el) => {
    const mode = el.dataset.mode;
    const node = focusNode();
    ask(QUICK[mode], { title: mode === 'manuscript' ? '書稿' : mode === 'animation' ? '動畫' : node ? node.title : EBOOK.focusLabel() });
  });

  EBOOK.on('aiExplain', (el) => {
    openAi();
    const node = focusNode(el.dataset.node);
    ask(`請用最白話的方式解釋「${node ? node.title : '這一節'}」：先一句話點破本質，再舉一個貼近日常或工程實務的例子，最後指出最常見的誤解。`, {
      title: node ? node.title : '',
    });
  });

  EBOOK.on('aiExplainDriver', (el) => {
    openAi();
    const d = EBOOK.data.driverById[Number(el.dataset.driver)];
    if (!d) return;
    ask(`請用白話解釋底層驅動器「${d.name}」：它為什麼是這門學問的根源？它驅動了哪些現象？最容易被忽略的代價是什麼？`, { title: d.name });
  });

  EBOOK.on('aiManuscript', (el) => {
    openAi();
    const node = focusNode(el.dataset.node);
    ask(QUICK.manuscript, { title: node ? `書稿 · ${node.title}` : '書稿' });
  });

  EBOOK.on('aiAnimation', (el) => {
    openAi();
    const node = focusNode(el.dataset.node);
    ask(QUICK.animation, { title: node ? `動畫 · ${node.title}` : '動畫' });
  });

  EBOOK.on('aiCopy', (el) => {
    const m = messages[Number(el.dataset.idx)];
    if (!m) return;
    navigator.clipboard?.writeText(m.text).then(
      () => toast('已複製'),
      () => toast('複製失敗')
    );
  });

  EBOOK.on('aiSaveManuscript', (el) => {
    const m = messages[Number(el.dataset.idx)];
    if (!m) return;
    const list = EBOOK.store.get('manuscripts', []);
    const title = `${EBOOK.focusLabel()} · ${new Date().toLocaleDateString('zh-CN')}`;
    list.push({ id: uid('ms'), title, content: m.text, context: EBOOK.focusLabel(), createdAt: Date.now() });
    EBOOK.store.set('manuscripts', list);
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        book: EBOOK.data.meta.id,
        kind: 'manuscript',
        title,
        content: m.text,
        meta: { 上下文: EBOOK.focusLabel() },
      }),
    }).catch(() => {});
    toast('已保存到「筆記與書稿」');
  });

  EBOOK.on('aiSaveNote', (el) => {
    const m = messages[Number(el.dataset.idx)];
    if (!m) return;
    const node = focusNode();
    const now = Date.now();
    EBOOK.notes.push({
      id: uid('note'),
      nodeId: node ? node.id : null,
      field: null,
      quote: '',
      text: '',
      ai: m.text,
      createdAt: now,
      updatedAt: now,
    });
    EBOOK.saveNotes();
    toast('已存為筆記');
    EBOOK.render(false);
  });

  EBOOK.on('aiFullscreenAnim', (el) => {
    const m = messages[Number(el.dataset.idx)];
    const html = m && extractHtmlBlock(m.text);
    if (html) EBOOK.openFullscreen(`${EBOOK.focusLabel()} · 動畫`, html);
  });

  EBOOK.on('aiDownloadAnim', (el) => {
    const m = messages[Number(el.dataset.idx)];
    const html = m && extractHtmlBlock(m.text);
    if (html) EBOOK.utils.download(`anim-${Date.now()}.html`, html, 'text/html;charset=utf-8');
  });

  EBOOK.on('downloadAnim', () => {
    const fs = document.getElementById('fs-overlay');
    if (fs && fs._html) EBOOK.utils.download(`anim-${Date.now()}.html`, fs._html, 'text/html;charset=utf-8');
  });
})();
