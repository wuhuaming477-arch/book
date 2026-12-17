/* 情境對話：場景 × 變式播放器、整段朗讀、劃詞朗讀、劃詞文化解釋（詞彙本）、AI 生成新變式 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc, uid, fmtDate, toast, mdLite } = EBOOK.utils;
  const icon = EBOOK.icon;
  const views = EBOOK.views;

  const REG_LABEL = { casual: '隨性', neutral: '中性', formal: '正式' };
  let lastSel = null; // 最近一次選取（朗讀／文化解釋用）
  let currentVocab = null; // 彈層目前開啟的詞條 key

  // ---------- 變式（預置 + AI 生成）----------
  function generated() {
    return EBOOK.store.get('variants', []);
  }

  function allVariants(dimId) {
    const d = EBOOK.data;
    const base = d.dlgsByDim[dimId] || [];
    const extra = generated().filter((g) => g.dimensionId === dimId);
    return base.concat(extra);
  }

  function dlgById(id) {
    const saved = EBOOK.savedDialogues && EBOOK.savedDialogues.get ? EBOOK.savedDialogues.get(id) : null;
    return saved || EBOOK.data.dlgById[id] || generated().find((g) => g.id === id) || null;
  }
  EBOOK.resolveDialogue = dlgById;

  function speakerName(dlg, key) {
    const hit = (dlg.speakers || []).find((s) => s.id === key);
    return hit ? hit.name : key;
  }

  // ---------- 詞彙本 ----------
  function vocab() {
    return EBOOK.store.get('vocab', []);
  }

  function saveVocab(list) {
    EBOOK.store.set('vocab', list);
  }

  function vocabKey(word, dlgId) {
    return `${dlgId || ''}|${String(word || '').toLowerCase()}`;
  }

  function findVocab(word, dlgId) {
    const key = vocabKey(word, dlgId);
    return vocab().find((v) => vocabKey(v.word, v.dlgId) === key) || null;
  }

  // ---------- 渲染 ----------
  function linesHtml(dlg) {
    return (dlg.lines || [])
      .map(
        (l, i) => `
        <div class="dlg-line field" data-node="${esc(dlg.id)}" data-field="L${i}" data-dlg="${esc(dlg.id)}" data-line="${i}">
          <div class="dlg-who">${esc(speakerName(dlg, l.s))}</div>
          <div class="field-text dlg-en">${esc(l.en)}</div>
          ${l.note ? `<div class="dlg-note">${esc(l.note)}</div>` : ''}
          <button class="dlg-speak" data-act="speakLine" data-dlg="${esc(dlg.id)}" data-line="${i}" title="朗讀這句">${icon('volume-2')}</button>
        </div>`
      )
      .join('');
  }

  function playerHtml(dlg, dim) {
    const reg = REG_LABEL[dlg.register] || dlg.register || '';
    return `
      <div class="dlg-player">
        <div class="dlg-head">
          <div class="dlg-title">${esc(dlg.title)}</div>
          <div class="dlg-meta">
            ${dlg.variant ? `<span class="tag driver">${esc(dlg.variant)}</span>` : ''}
            ${reg ? `<span class="tag phase">語域：${esc(reg)}</span>` : ''}
            ${dlg.generated ? `<span class="tag paradigm">AI 生成</span>` : ''}
            ${dim ? `<span style="font:600 10.5px/1 var(--font-mono);color:var(--muted)">${dim.index}. ${esc(dim.shortTitle || dim.title)}</span>` : ''}
          </div>
          ${dlg.scenario ? `<div class="dlg-scenario">${esc(dlg.scenario)}</div>` : ''}
          ${
            dlg.generated
              ? `<div style="margin-top:8px"><button class="btn small danger" data-act="deleteVariant" data-id="${esc(dlg.id)}" data-dim="${esc(dlg.dimensionId)}">${icon('trash-2')}<span>刪除此變式</span></button></div>`
              : ''
          }
        </div>

        <div class="tts-bar">
          <button class="btn small primary" data-act="speakAll" data-dlg="${esc(dlg.id)}">${icon('play')}<span>播放整段</span></button>
          <button class="btn small" data-act="stopSpeech">${icon('square')}<span>停止</span></button>
          <label class="tts-ctl">語速
            <input type="range" id="tts-rate" min="0.6" max="1.4" step="0.05" value="1" />
            <span id="tts-rate-val">1.00x</span>
          </label>
          <label class="tts-ctl">音色
            <select id="tts-voice"></select>
          </label>
          <span class="tts-hint">選取任何英文 → 朗讀／文化解釋</span>
        </div>

        <div class="dlg-lines">${linesHtml(dlg)}</div>

        ${dlg.culturalNotes ? `<div class="dlg-cultural"><b>文化重點</b>${esc(dlg.culturalNotes)}</div>` : ''}

        ${
          (dlg.keyPhrases || []).length
            ? `<div class="dlg-phrases">
                <span class="dlg-phrases-label">重點表達（點一下看文化解釋）</span>
                ${dlg.keyPhrases
                  .map(
                    (p) =>
                      `<button class="chip" data-act="vocabPhrase" data-dlg="${esc(dlg.id)}" data-phrase="${esc(p)}">${esc(p)}</button>`
                  )
                  .join('')}
              </div>`
            : ''
        }
      </div>
    `;
  }

  function vocabHtml() {
    const list = vocab().slice().sort((a, b) => b.updatedAt - a.updatedAt);
    return `
      <div class="section-head" style="margin-top:30px">
        <div class="section-title">詞彙本</div>
        <div class="section-sub">${list.length} 個詞 · 文化解釋會自動存進來，下次點同一個詞直接看快取</div>
      </div>
      ${
        list.length
          ? list
              .map((v) => {
                const dlg = dlgById(v.dlgId);
                return `
                <div class="note-item">
                  <div class="vocab-word-line">
                    <b>${esc(v.word)}</b>
                    <button class="btn small" data-act="speakWord" data-word="${esc(v.word)}">${icon('volume-2')}<span>朗讀</span></button>
                  </div>
                  ${v.lineText ? `<div class="note-quote">${esc(v.lineText)}</div>` : ''}
                  ${v.ai ? `<div class="note-ai">${mdLite(v.ai)}</div>` : ''}
                  <div class="note-foot">
                    <span>${esc(dlg ? dlg.title : '對話')} · ${fmtDate(v.updatedAt)}</span>
                    <span style="display:flex;gap:6px">
                      <button class="btn small" data-act="openVocab" data-id="${esc(v.id)}">開啟</button>
                      <button class="btn small danger" data-act="vocabDelete" data-id="${esc(v.id)}">刪除</button>
                    </span>
                  </div>
                </div>`;
              })
              .join('')
          : `<div class="empty">還沒有詞。選取對話裡任何一個詞或片語，點「文化解釋」。</div>`
      }
    `;
  }

  function presetsHtml() {
    const d = EBOOK.data;
    const s = EBOOK.state;
    if (!d.dialogues.length) return `<div class="empty">這本書沒有情境對話資料。</div>`;
    const dlg = dlgById(s.dlgId) || d.dialogues[0];
    const dim = d.dimById[dlg.dimensionId];
    const variants = allVariants(dlg.dimensionId);
    const dims = d.dims.filter((x) => (d.dlgsByDim[x.id] || []).length);

    return `
      <div class="section-head">
        <div class="section-title">情境對話</div>
        <div class="section-sub">同一個場景有很多種說法。先聽、先看語用，再自己說一次。</div>
      </div>

      <div class="dlg-dims">
        ${dims
          .map(
            (x) =>
              `<button class="chip${x.id === dlg.dimensionId ? ' active' : ''}" data-act="dlgDim" data-dim="${x.id}">${x.index}. ${esc(x.shortTitle || x.title)}</button>`
          )
          .join('')}
      </div>

      <div class="dlg-variants">
        ${variants
          .map(
            (v) =>
              `<button class="chip${v.id === dlg.id ? ' active' : ''}" data-act="openDialogue" data-node="${esc(v.id)}">${esc(v.variant || v.title)}${v.generated ? ' · AI' : ''}</button>`
          )
          .join('')}
        <button class="chip ghost" data-act="genVariant" data-dim="${dlg.dimensionId}">${icon('sparkles')}<span>AI 生成新變式</span></button>
      </div>

      ${playerHtml(dlg, dim)}
      ${vocabHtml()}
    `;
  }

  views.dialogue = function () {
    if (EBOOK.scenarios && EBOOK.scenarios.owns(EBOOK.state)) return EBOOK.scenarios.render();
    return presetsHtml();
  };

  EBOOK.dialogue = {
    playerHtml,
    linesHtml,
    vocabHtml,
    presetsHtml,
    speakerName,
    dlgById,
    mount(main) {
      const rateEl = main.querySelector('#tts-rate');
      const rateVal = main.querySelector('#tts-rate-val');
      if (rateEl) {
        const r = EBOOK.speech ? EBOOK.speech.rate() : 1;
        rateEl.value = r;
        if (rateVal) rateVal.textContent = `${Number(r).toFixed(2)}x`;
        rateEl.addEventListener('input', () => {
          EBOOK.settings.ttsRate = Number(rateEl.value);
          EBOOK.applySettings();
          if (rateVal) rateVal.textContent = `${Number(rateEl.value).toFixed(2)}x`;
        });
      }

      const voiceEl = main.querySelector('#tts-voice');
      const fillVoices = () => {
        if (!voiceEl) return;
        const voices = EBOOK.speech ? EBOOK.speech.voices() : [];
        voiceEl.innerHTML = voices.length
          ? voices
              .map(
                (v) =>
                  `<option value="${esc(v.voiceURI)}"${v.voiceURI === EBOOK.settings.ttsVoice ? ' selected' : ''}>${esc(v.name)}（${esc(v.lang)}）</option>`
              )
              .join('')
          : '<option value="">（未偵測到英文語音）</option>';
      };
      if (voiceEl) {
        fillVoices();
        if (EBOOK.speech) EBOOK.speech.onVoices(fillVoices);
        voiceEl.addEventListener('change', () => {
          EBOOK.settings.ttsVoice = voiceEl.value;
          EBOOK.applySettings();
        });
      }

      if (EBOOK.scenarios) EBOOK.scenarios.mount(main);
    },
  };

  // ---------- 選字工具條的額外按鈕 ----------
  EBOOK.selectionExtras = function (info) {
    const line = info.host && info.host.closest ? info.host.closest('.dlg-line') : null;
    if (!line) return '';
    const enEl = line.querySelector('.dlg-en');
    lastSel = {
      text: info.text,
      dlgId: line.dataset.dlg,
      lineIdx: Number(line.dataset.line),
      lineText: enEl ? enEl.textContent : '',
    };
    return `
      <button class="btn small" data-act="speakSelection">${icon('volume-2')}<span>朗讀</span></button>
      <button class="btn small" data-act="vocabExplain">${icon('languages')}<span>文化解釋</span></button>`;
  };

  // ---------- 詞彙彈層 ----------
  function renderVocabPop(entry, anchor) {
    const pop = document.getElementById('vocab-pop');
    if (!pop) return;
    pop.innerHTML = `
      <div class="note-pop-head">
        <div class="note-pop-title">${esc(entry.word)}</div>
        <span style="display:flex;gap:4px">
          <button class="icon-btn" data-act="speakWord" data-word="${esc(entry.word)}" title="朗讀">${icon('volume-2')}</button>
          <button class="icon-btn" data-act="closeVocabPop" title="關閉">${icon('x')}</button>
        </span>
      </div>
      ${entry.lineText ? `<div class="note-quote">${esc(entry.lineText)}</div>` : ''}
      <div class="chip-row">
        <button class="btn small primary" data-act="vocabGenerate">${icon('sparkles')}<span>AI 文化解釋</span></button>
        <button class="btn small" data-act="vocabExample">${icon('lightbulb')}<span>再舉一個例子</span></button>
      </div>
      <div class="composer-form" style="margin-top:8px">
        <input class="composer-input" id="vocab-ask" placeholder="追問（例如：跟朋友可以這樣說嗎？）" />
        <button class="btn primary" data-act="vocabAsk">送出</button>
      </div>
      <div class="note-pop-ai-out" id="vocab-out">${
        entry.ai ? mdLite(entry.ai) : '<span style="color:var(--muted)">這裡會顯示文化解釋：先講這句話實際在做什麼，再講文化背景與聯想發散，最後才附字面翻譯。</span>'
      }</div>
      <div class="note-foot">
        <span id="vocab-status">${entry.id ? `已保存 · ${fmtDate(entry.updatedAt)}` : '尚未保存'}</span>
        <span style="display:flex;gap:6px">
          ${entry.id ? `<button class="btn small danger" data-act="vocabDelete" data-id="${esc(entry.id)}">刪除</button>` : ''}
          <button class="btn small primary" data-act="vocabSave">${entry.id ? '保存變更' : '存進詞彙本'}</button>
        </span>
      </div>`;
    pop.hidden = false;

    const rect = anchor ? anchor.getBoundingClientRect() : { top: 120, left: 200, bottom: 140 };
    const w = pop.offsetWidth || 420;
    const left = Math.min(window.innerWidth - w - 12, Math.max(12, rect.left));
    const top = Math.min(window.innerHeight - 80, Math.max(12, rect.bottom + 8));
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
    pop.style.maxHeight = `${Math.max(260, window.innerHeight - top - 16)}px`;
    if (window.lucide) window.lucide.createIcons();
  }

  function openVocab(seed, anchor) {
    const existing = findVocab(seed.word, seed.dlgId);
    const entry = existing || Object.assign({ id: null, ai: '', createdAt: Date.now() }, seed);
    currentVocab = { word: seed.word, dlgId: seed.dlgId, lineText: entry.lineText || '' };
    renderVocabPop(entry, anchor);
    return entry;
  }

  function upsertVocab(patch) {
    const cur = currentVocab || {};
    const { word, dlgId } = cur;
    if (!word) return null;
    const list = vocab();
    const key = vocabKey(word, dlgId);
    let entry = list.find((v) => vocabKey(v.word, v.dlgId) === key);
    const now = Date.now();
    if (entry) {
      Object.assign(entry, patch, { updatedAt: now });
    } else {
      entry = Object.assign(
        { id: uid('voc'), word, dlgId, lineText: cur.lineText || '', ai: '', createdAt: now },
        patch,
        { updatedAt: now }
      );
      list.push(entry);
    }
    saveVocab(list);
    persistVocab(entry);
    return entry;
  }

  function persistVocab(entry) {
    const dlg = dlgById(entry.dlgId);
    const lines = [`> ${entry.lineText || entry.word}`, '', `**詞：** ${entry.word}`, ''];
    if (entry.ai) lines.push(entry.ai, '');
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        book: EBOOK.data.meta.id,
        kind: 'note',
        title: `vocab_${entry.word}`,
        content: lines.join('\n'),
        meta: { 對話: dlg ? dlg.title : entry.dlgId || '未指定', 類型: '詞彙本' },
      }),
    }).catch(() => {
      /* 沒開伺服器時只存在瀏覽器 */
    });
  }

  function explainPrompt(entry, mode, question) {
    const dlg = dlgById(entry.dlgId);
    const head = [
      `你是美式英語語用與跨文化溝通專家。讀者在對話中選取了英文「${entry.word}」。`,
      dlg ? `出處對話：${dlg.title}（變式：${dlg.variant || '—'}；語域：${REG_LABEL[dlg.register] || dlg.register || '—'}）` : '',
      dlg && dlg.scenario ? `場景：${dlg.scenario}` : '',
      entry.lineText ? `原句：${entry.lineText}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    if (mode === 'ask') {
      return `${head}\n\n讀者追問：${question}\n\n請用繁體中文（台灣用語）回答，遵守：不要把逐字翻譯當答案主體；先講語用功能與文化背景，再給具體英文例句，最後一行才附字面翻譯並標明「字面」與「實際語用」的差別。`;
    }

    const task =
      mode === 'example'
        ? '請針對這個詞，再給三個「不同情境」的具體用法（各一句英文例句＋一句說明什麼時候用），並補上一個台灣人最容易誤用的例子。'
        : [
            '請用繁體中文（台灣用語）回答，並遵守：',
            '1. 禁止把逐字翻譯當成答案主體；翻譯只能放在最後一段，並同時標出「字面」與「實際語用」的差別。',
            '2. 每一段都要給具體的英文例句，不要空談。',
            '3. 目標是讓讀者能聯想、發散、舉一反三，而不是背單字。',
            '',
            '依下列結構回答：',
            '### 1. 這句話實際在做什麼',
            '（語用功能：請求／拒絕／緩和／示好／諷刺／結束對話…，先講功能再講字面）',
            '### 2. 文化背景與預設',
            '（母語者為什麼這樣說；背後的價值觀，例如個人空間、直接、不麻煩別人、效率、樂觀）',
            '### 3. 聯想發散',
            '（同類表達、近義說法、相反說法、常見搭配，各附一句英文例句）',
            '### 4. 中文母語者的陷阱',
            '（直譯會鬧什麼笑話、會被誤會成什麼）',
            '### 5. 什麼時候不要用',
            '（語域、對象、地區、年齡）',
            '### 6. 一句話記憶法',
            '（用畫面或情境記，不要背單字）',
            '### 字面與語用',
            '（最後一段才給翻譯，並標明差別）',
          ].join('\n');

    return `${head}\n\n${task}`;
  }

  async function generateVocab(mode, question) {
    const cur = currentVocab || {};
    const { word, dlgId } = cur;
    if (!word) return;
    const out = document.getElementById('vocab-out');
    const status = document.getElementById('vocab-status');
    if (!out) return;
    const entry = findVocab(word, dlgId) || { word, dlgId, lineText: cur.lineText || '' };
    out.textContent = '';
    if (status) status.textContent = 'AI 生成中…';
    let acc = '';
    try {
      await EBOOK.ai.stream({
        prompt: explainPrompt(entry, mode, question),
        system: EBOOK.ai.systemInstruction(),
        onDelta: (t) => {
          acc += t;
          out.textContent = acc;
        },
      });
      const saved = upsertVocab({ ai: acc, lineText: entry.lineText || '' });
      out.innerHTML = mdLite(acc);
      if (status && saved) status.textContent = `已保存 · ${fmtDate(saved.updatedAt)}`;
      const saveBtn = document.querySelector('#vocab-pop [data-act="vocabSave"]');
      if (saveBtn) saveBtn.textContent = '保存變更';
    } catch (err) {
      out.innerHTML = `<span style="color:var(--critical)">AI 生成失敗：${esc(err.message)}</span>`;
      if (status) status.textContent = 'AI 生成失敗';
    }
  }

  // ---------- AI 生成新變式 ----------
  function genPrompt(dimId) {
    const d = EBOOK.data;
    const dim = d.dimById[dimId];
    const base = (d.dlgsByDim[dimId] || [])[0];
    const existing = allVariants(dimId)
      .map((v) => `${v.variant}（${REG_LABEL[v.register] || v.register || '—'}）`)
      .join('、');
    return [
      '你是美式日常英語對話編劇。請為下列場景寫一段「新的變式對話」，關係、語氣或情境要和既有變式不同。',
      `場景章：${dim ? dim.title : ''}`,
      `既有變式：${existing || '（無）'}`,
      base && base.scenario ? `參考場景：${base.scenario}` : '',
      '',
      '格式（嚴格遵守，不要加任何其他說明）：',
      '【變式名】6 字以內',
      '【語域】casual 或 neutral 或 formal',
      '【場景】一句話描述',
      'A: 英文句子',
      'B: 英文句子',
      '（共 8–12 句，A、B 交替；句子要像真人說話，不要像課本）',
      '【文化重點】一兩句說明這段對話的文化眉角（繁體中文）',
    ]
      .filter(Boolean)
      .join('\n');
  }

  function parseVariant(text, dimId) {
    const d = EBOOK.data;
    const dim = d.dimById[dimId];
    const base = (d.dlgsByDim[dimId] || [])[0];
    const pick = (tag) => {
      const m = text.match(new RegExp(`【${tag}】\\s*(.+)`));
      return m ? m[1].trim() : '';
    };
    const lines = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
      if (/^\s*【/.test(raw)) continue;
      const m = raw.match(/^\s*([A-Za-z][A-Za-z0-9 .'’-]{0,18})\s*[:：]\s*(.+)$/);
      if (m) lines.push({ s: m[1].trim(), en: m[2].trim() });
    }
    if (lines.length < 4) return null;
    const variant = pick('變式名') || 'AI 變式';
    const register = ['casual', 'neutral', 'formal'].includes(pick('語域')) ? pick('語域') : 'neutral';
    return {
      id: uid('dlg'),
      dimensionId: dimId,
      title: `${dim ? dim.shortTitle || dim.title : '對話'}：${variant}`,
      variant,
      register,
      scenario: pick('場景') || (base ? base.scenario : ''),
      speakers: base ? base.speakers : undefined,
      lines,
      culturalNotes: pick('文化重點'),
      generated: true,
      createdAt: Date.now(),
    };
  }

  async function genVariant(dimId) {
    if (!EBOOK.ai) return;
    toast('AI 正在組裝新變式…');
    let acc = '';
    try {
      await EBOOK.ai.stream({
        prompt: genPrompt(dimId),
        system: EBOOK.ai.systemInstruction(),
        onDelta: (x) => {
          acc += x;
        },
      });
    } catch (err) {
      return toast(`AI 生成失敗：${err.message}`);
    }
    const parsed = parseVariant(acc, dimId);
    if (!parsed) return toast('AI 回覆格式不符合，請再試一次');
    const list = generated();
    list.push(parsed);
    EBOOK.store.set('variants', list);
    fetch('/api/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        book: EBOOK.data.meta.id,
        kind: 'manuscript',
        title: `dialogue_${parsed.variant}`,
        content: [
          `# ${parsed.title}`,
          '',
          `- 語域：${REG_LABEL[parsed.register]}`,
          `- 場景：${parsed.scenario}`,
          '',
          ...parsed.lines.map((l) => `**${l.s}**: ${l.en}`),
          '',
          parsed.culturalNotes ? `**文化重點：**${parsed.culturalNotes}` : '',
        ].join('\n'),
      }),
    }).catch(() => {});
    toast('已生成新變式');
    EBOOK.openDialogue(parsed.id);
  }

  // ---------- 動作 ----------
  EBOOK.on('openDialogue', (el) => EBOOK.openDialogue(el.dataset.node));

  EBOOK.on('dlgDim', (el) => {
    const list = allVariants(el.dataset.dim);
    if (list.length) EBOOK.openDialogue(list[0].id);
  });

  EBOOK.on('speakLine', (el) => {
    const dlg = dlgById(el.dataset.dlg);
    const line = dlg && dlg.lines[Number(el.dataset.line)];
    if (!line || !EBOOK.speech) return;
    const row = el.closest('.dlg-line');
    EBOOK.speech.speakLines([{ text: line.tts || line.en, el: row }], { gap: 0 });
  });

  EBOOK.on('speakAll', (el) => {
    const dlg = dlgById(el.dataset.dlg);
    if (!dlg || !EBOOK.speech) return;
    const rows = [...document.querySelectorAll(`.dlg-line[data-dlg="${dlg.id}"]`)];
    const items = dlg.lines.map((l, i) => ({ text: l.tts || l.en, el: rows[i] || null }));
    EBOOK.speech.speakLines(items, {
      onLine: (item) => {
        if (item.el && item.el.scrollIntoView) item.el.scrollIntoView({ block: 'nearest' });
      },
    });
  });

  EBOOK.on('stopSpeech', () => EBOOK.speech && EBOOK.speech.stop());

  EBOOK.on('speakSelection', () => {
    const text = lastSel ? lastSel.text : window.getSelection().toString();
    if (EBOOK.speech) EBOOK.speech.speak(text);
    document.getElementById('sel-toolbar').classList.remove('show');
  });

  EBOOK.on('speakWord', (el) => {
    if (EBOOK.speech) EBOOK.speech.speak(el.dataset.word);
  });

  EBOOK.on('vocabExplain', () => {
    if (!lastSel) return;
    document.getElementById('sel-toolbar').classList.remove('show');
    openVocab({ word: lastSel.text, dlgId: lastSel.dlgId, lineText: lastSel.lineText }, document.getElementById('main'));
    generateVocab('explain');
  });

  EBOOK.on('vocabPhrase', (el) => {
    const dlg = dlgById(el.dataset.dlg);
    const phrase = el.dataset.phrase;
    const hit = dlg ? (dlg.lines || []).find((l) => l.en.toLowerCase().includes(phrase.toLowerCase())) : null;
    openVocab({ word: phrase, dlgId: el.dataset.dlg, lineText: hit ? hit.en : '' }, el);
    generateVocab('explain');
  });

  EBOOK.on('openVocab', (el) => {
    const entry = vocab().find((v) => v.id === el.dataset.id);
    if (!entry) return;
    currentVocab = { word: entry.word, dlgId: entry.dlgId, lineText: entry.lineText || '' };
    renderVocabPop(entry, document.getElementById('main'));
  });

  EBOOK.on('closeVocabPop', () => {
    const pop = document.getElementById('vocab-pop');
    if (pop) pop.hidden = true;
    currentVocab = null;
  });

  EBOOK.on('vocabGenerate', () => generateVocab('explain'));
  EBOOK.on('vocabExample', () => generateVocab('example'));

  EBOOK.on('vocabAsk', () => {
    const input = document.getElementById('vocab-ask');
    const q = input ? input.value.trim() : '';
    if (!q) return toast('先輸入要追問的問題');
    input.value = '';
    generateVocab('ask', q);
  });

  EBOOK.on('vocabSave', () => {
    const saved = upsertVocab({});
    if (!saved) return;
    toast('已存進詞彙本');
    EBOOK.render(false);
    const pop = document.getElementById('vocab-pop');
    if (pop) pop.hidden = true;
    currentVocab = null;
  });

  EBOOK.on('vocabDelete', (el) => {
    const id = el.dataset.id;
    const list = vocab().filter((v) => v.id !== id);
    saveVocab(list);
    const pop = document.getElementById('vocab-pop');
    if (pop) pop.hidden = true;
    currentVocab = null;
    toast('已刪除');
    EBOOK.render(false);
  });

  EBOOK.on('genVariant', (el) => genVariant(el.dataset.dim));

  EBOOK.on('deleteVariant', (el) => {
    const list = generated().filter((g) => g.id !== el.dataset.id);
    EBOOK.store.set('variants', list);
    EBOOK.openDialogue((EBOOK.data.dlgsByDim[el.dataset.dim] || [])[0].id);
  });
})();
