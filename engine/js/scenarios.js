/* 場景庫：300 個預置場景 + 自訂／AI 生成場景 → 自動組裝提示詞 → 分三段生成超長對話 → 保存（磁碟 + localStorage 備援） */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc, uid, fmtDate, toast, mdLite } = EBOOK.utils;
  const icon = EBOOK.icon;
  const store = EBOOK.store;

  const MODES = [
    { id: 'library', label: '場景庫', icon: 'layout-grid' },
    { id: 'saved', label: '已保存對話', icon: 'messages-square' },
    { id: 'presets', label: '預置對話', icon: 'book-open' },
  ];

  const STAGES = [
    { key: 'a', label: '第一段 · 對話前段' },
    { key: 'b', label: '第二段 · 對話後段' },
    { key: 'c', label: '第三段 · 對照表與解析' },
  ];
  const TARGET_LINES = 76; // 目標句數（約 38 輪）
  const MAX_PASSES = 5; // 第二段最多自動接續幾次

  const savedDialogues = (EBOOK.savedDialogues = new Map()); // 完整對話
  const diskIndex = new Map(); // 磁碟上有、本機還沒載入全文的摘要
  let custom = []; // 自訂 + AI 生成的場景
  let query = '';
  let gen = null; // 生成中狀態
  let genError = '';
  let armed = null; // 刪除的二次確認
  let draft = null; // AI 生成場景的候選
  let paintTimer = null;

  const bookId = () => EBOOK.data.meta.id;
  const builtins = () => EBOOK.data.scenarios || [];
  const cats = () => EBOOK.data.scenarioCats || [];
  const allScenarios = () => builtins().concat(custom);
  const scenarioById = (id) => allScenarios().find((s) => s.id === id) || null;
  const catName = (id) => {
    const c = cats().find((x) => x.id === id);
    return c ? c.name : '自訂';
  };
  const countWords = (t) => String(t || '').split(/\s+/).filter(Boolean).length;
  const tail = (t, n) => {
    const s = String(t || '');
    return s.length > n ? `…${s.slice(-n)}` : s;
  };
  const titleOf = (scn) => (scn.text.length > 26 ? `${scn.text.slice(0, 26)}…` : scn.text);
  const originTag = (scn) => (scn.custom ? (scn.source === 'ai' ? 'AI 生成' : '自訂') : catName(scn.cat));

  // ---------- 保存層 ----------
  function persistDialogues() {
    const key = store.key('longDialogues');
    const list = [...savedDialogues.values()].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    let keep = list.length;
    while (keep > 0) {
      try {
        localStorage.setItem(key, JSON.stringify(list.slice(0, keep)));
        return;
      } catch {
        keep -= 5; // 空間不夠就丟掉最舊的幾段
      }
    }
  }

  function persistScenarios() {
    store.set('scenarios', custom);
    fetch(`/api/scenarios?book=${encodeURIComponent(bookId())}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: custom }),
    }).catch(() => {
      /* 沒開伺服器：只留 localStorage */
    });
  }

  async function saveDialogue(item) {
    savedDialogues.set(item.id, item);
    diskIndex.delete(item.id);
    persistDialogues();
    try {
      await fetch(`/api/dialogues?book=${encodeURIComponent(bookId())}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item }),
      });
    } catch {
      /* 沒開伺服器：只留 localStorage */
    }
  }

  async function deleteDialogue(id) {
    savedDialogues.delete(id);
    diskIndex.delete(id);
    persistDialogues();
    try {
      await fetch(`/api/dialogues?book=${encodeURIComponent(bookId())}&id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      /* 忽略 */
    }
  }

  function savedList() {
    const out = [...savedDialogues.values()];
    for (const [id, sum] of diskIndex) if (!savedDialogues.has(id)) out.push(sum);
    return out.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function addScenario(text, cat, source) {
    const t = String(text || '').trim();
    if (!t || allScenarios().some((x) => x.text === t)) return null;
    const item = { id: uid('scn'), cat: cat || 'custom', text: t, custom: true, source: source || 'user', createdAt: Date.now() };
    custom.push(item);
    persistScenarios();
    return item;
  }

  function deleteScenario(id) {
    custom = custom.filter((x) => x.id !== id);
    persistScenarios();
  }

  async function sync() {
    custom = store.get('scenarios', []);
    for (const it of store.get('longDialogues', [])) if (it && it.id) savedDialogues.set(it.id, it);
    try {
      const [sc, dl] = await Promise.all([
        fetch(`/api/scenarios?book=${encodeURIComponent(bookId())}`).then((r) => (r.ok ? r.json() : null)),
        fetch(`/api/dialogues?book=${encodeURIComponent(bookId())}`).then((r) => (r.ok ? r.json() : null)),
      ]);
      if (sc && Array.isArray(sc.items)) {
        const byId = new Map(custom.map((x) => [x.id, x]));
        for (const it of sc.items) if (it && it.id) byId.set(it.id, it);
        custom = [...byId.values()];
        store.set('scenarios', custom);
      }
      if (dl && Array.isArray(dl.items)) {
        for (const sum of dl.items) if (sum && sum.id && !savedDialogues.has(sum.id)) diskIndex.set(sum.id, sum);
      }
      EBOOK.applyHash(); // 磁碟上的對話現在才解析得到，hash 要重讀一次
      if (EBOOK.state.tab === 'dialogue') EBOOK.render(false);
    } catch {
      /* 沒開伺服器：只用 localStorage */
    }
  }

  // ---------- 提示詞組裝 ----------
  function assembledPrompt(scn) {
    return String(EBOOK.data.scenarioPrompt || '').replace('[填入下方任一場景]', scn.text);
  }

  function genSystem() {
    return [
      '你是美式英語對話編劇與語用教學專家。',
      '規則：',
      '1. 對話台詞一律是道地美式英文；只有被要求的中文欄位（對照表解釋、解析）才用繁體中文（台灣用語）。',
      '2. 嚴格遵守使用者給定的輸出格式，不要加任何多餘的說明、標題或 Markdown 標記。',
      '3. 台詞要像真人說話：允許打斷、填充詞、自嘲與潛台詞，禁止教科書式對話。',
      '4. 不要重複同一句台詞，不要輸出空行或編號。',
    ].join('\n');
  }

  function stage1Prompt(base) {
    return [
      base,
      '',
      '【本次只輸出的範圍】（以下指令優先於上面模板的「輸出格式要求」）',
      '只寫「第一部分：對話前段」，請寫滿 40 句台詞（20 輪來回），一句都不能少，寫到第 40 句左右再停筆。',
      '這一段只負責開場與升溫，不要收尾、不要給結論，把結尾留給後面的段落。',
      '這一次不要輸出對照表、不要輸出解析、不要輸出任何中文說明、標題或分隔線。',
      '',
      '【嚴格輸出格式】每一行只能是一句台詞：',
      '說話者英文名: 英文台詞',
      '- 說話者只用 1～2 個英文單字的名字（例如 Gate Agent、Passenger），全篇固定 2～3 人，名字前後一致。',
      '- 動作或神態只能放在該行開頭的圓括號內，例如：Passenger: (sighs) You have got to be kidding me.',
      '- 台詞內容全部是英文；不要加行號、不要加項目符號、不要用 Markdown、不要加粗。',
      '- 這一段至少要用到 6 個道地俚語或慣用語，以及至少 4 句正式或官腔的說辭。',
      '- 每句台詞平均 15～25 個英文單字：多數句子要帶完整的語境與潛台詞，不要只寫三五個字的短句。',
    ].join('\n');
  }

  function stage2Prompt(scn, prev, prevLines, need, closing) {
    return [
      `以下是一段英語對話的目前內容（場景：${scn.text}）。`,
      '',
      '--- 目前內容開始 ---',
      prev.trim(),
      '--- 目前內容結束 ---',
      '',
      `【任務】從最後一句之後直接接續，寫出接下來的 ${need} 句台詞（約 ${Math.round(need / 2)} 輪來回），一句都不能少，寫滿 ${need} 句再停筆。目前已有 ${prevLines} 句。`,
      '【嚴格輸出格式】和前面完全相同：每行一句「說話者英文名: 英文台詞」，動作神態放在行首圓括號。',
      '- 不要重複前面寫過的任何台詞，不要重新開場，直接接著最後一句往下寫。',
      '- 劇情要繼續往前推：出現新的阻礙、新的角色反應或新的資訊，不要原地打轉。',
      '- 每句台詞平均 15～25 個英文單字：多數句子要帶完整的語境與潛台詞，不要只寫三五個字的短句。',
      '- 不要輸出對照表、不要輸出解析、不要任何中文說明或標題。',
      closing
        ? '- 這一段要把張力推到最高、揭穿荒謬，最後落在一句有餘韻的收尾台詞。'
        : '- 這一次還不要收尾，留一個還沒收掉的懸念。',
    ].join('\n');
  }

  function stage3Prompt(scn, dialogue) {
    return [
      `以下是一段完整的英語對話（場景：${scn.text}）。`,
      '',
      '--- 對話開始 ---',
      dialogue.trim(),
      '--- 對話結束 ---',
      '',
      '【任務】只輸出下面兩個區塊，不要重述對話、不要任何其他說明。',
      '',
      '【高頻俚語與正式表達對照表】',
      '從對話裡挑出 15～20 個最值得學的表達，一行一條，格式：',
      '序號. [生活俚語] 英文表達｜中文語境解釋｜潛台詞或使用邊界提醒',
      '（[生活俚語] 與 [正式場合] 兩種標籤都要出現，兩個標籤各自至少 5 條）',
      '',
      '【人文內核與黑色幽默解析】',
      '3～5 句話，點破這段對話在諷刺什麼現實，並引用裡面最精彩的一句雙關或反諷台詞。',
    ].join('\n');
  }

  function newScenarioPrompt(topic, n) {
    return [
      `請生成 ${n} 個新的英語對話場景描述。`,
      '',
      '要求：',
      '1. 每個場景只寫一句話（40～70 個中文字），要具體、有畫面、有張力，能自然展開成 35～45 輪的長對話。',
      `2. 主題方向：${topic || '日常生活、旅遊、社交、職場、科技與文化'}；避免與常見既有場景重複。`,
      '3. 每個場景都要留出「生活俚語 vs 正式官腔」的語氣落差空間，並帶一點冷幽默或社會觀察。',
      '4. 只輸出場景清單，一行一個，格式為「序號. 場景描述」，不要任何其他說明。',
    ].join('\n');
  }

  // ---------- 解析 ----------
  const HEADER_WORDS = /^(note|notes|scene|setting|part|dialogue|title|translation|中文|對話|場景|第一部分|第二部分|第三部分|對照表|解析)$/i;

  function parseLines(text) {
    const out = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
      let line = raw.trim().replace(/\*\*/g, '');
      if (!line) continue;
      if (/^(#{1,6}\s|---|\*\*\*|===|【|第一部分|第二部分|第三部分)/.test(line)) continue;
      let note = '';
      const lead = line.match(/^[（(]([^）)]{1,80})[）)]\s*/);
      if (lead) {
        note = lead[1].trim();
        line = line.slice(lead[0].length).trim();
      }
      const m = line.match(/^([A-Za-z][A-Za-z0-9 .'’&-]{0,24}?)\s*[:：]\s*(.+)$/);
      if (!m || HEADER_WORDS.test(m[1].trim())) {
        if (!out.length) continue;
        const prev = out[out.length - 1];
        if (/^[（(].*[）)]$/.test(line)) prev.note = [prev.note, line.replace(/^[（(]|[）)]$/g, '').trim()].filter(Boolean).join('；');
        else if (m) continue;
        else prev.en = `${prev.en} ${line}`.trim();
        continue;
      }
      let en = m[2].trim();
      const inner = en.match(/^[（(]([^）)]{1,80})[）)]\s*/);
      if (inner) {
        note = [note, inner[1].trim()].filter(Boolean).join('；');
        en = en.slice(inner[0].length).trim();
      }
      const tailNote = en.match(/\s*[（(]([^）)]{1,80})[）)]\s*$/);
      if (tailNote) {
        note = [note, tailNote[1].trim()].filter(Boolean).join('；');
        en = en.slice(0, tailNote.index).trim();
      }
      if (!en) continue;
      out.push({
        s: m[1].trim(),
        en,
        tts: en.replace(/[（(][^）)]{0,80}[）)]/g, ' ').replace(/\s+/g, ' ').trim(),
        note: note || undefined,
      });
    }
    return out;
  }

  function parseTable(text) {
    const rows = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
      const line = raw.trim().replace(/\*\*/g, '');
      let tag = '';
      let rest = '';
      const m1 = line.match(/^\d{1,2}\s*[.、)）]\s*\[?\s*(生活俚語|正式場合)\s*\]?\s*(.+)$/);
      if (m1) {
        tag = m1[1];
        rest = m1[2];
      } else {
        const m2 = line.match(/^\d{1,2}\s*[.、)）]\s*(.+?)\s*[\[【(（]?\s*(生活俚語|正式場合)\s*[\]】)）]?\s*(.*)$/);
        if (!m2) continue;
        tag = m2[2];
        rest = `${m2[1]} ${m2[3] || ''}`.trim();
      }
      let parts = rest.split(/\s*[｜|]\s*/).filter(Boolean);
      if (parts.length < 2) parts = rest.split(/\s+[—–]{1,2}\s+/).filter(Boolean);
      if (parts.length < 2) parts = rest.split(/\s+-\s+/).filter(Boolean);
      rows.push({
        tag,
        expr: (parts[0] || '').trim(),
        zh: (parts[1] || '').trim(),
        boundary: parts.slice(2).join('｜').trim(),
      });
    }
    return rows;
  }

  function parseAnalysis(text) {
    const src = String(text || '');
    const i = src.indexOf('【人文內核');
    const body = i >= 0 ? src.slice(i).replace(/^【[^】]*】/, '') : src;
    return body
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !/^【/.test(l) && !/^\d{1,2}\s*[.、)）]\s*\[?\s*(生活俚語|正式場合)/.test(l))
      .join('\n')
      .trim();
  }

  function parseScenarioList(text) {
    const out = [];
    for (const raw of String(text || '').split(/\r?\n/)) {
      const line = raw.trim().replace(/^[-*•]\s*/, '');
      const m = line.match(/^\d{1,3}\s*[.、)）]\s*(.+)$/);
      if (!m) continue;
      const t = m[1].trim().replace(/^[「『"']|[」』"']$/g, '');
      if (t.length >= 12) out.push(t);
    }
    return out;
  }

  // ---------- 生成 ----------
  function buildDialogue(scn, lines, partC) {
    const names = [];
    for (const l of lines) if (!names.includes(l.s)) names.push(l.s);
    const text = lines.map((l) => `${l.s}: ${l.en}`).join('\n');
    return {
      id: uid('gd'),
      scenarioId: scn.id,
      scenarioText: scn.text,
      cat: scn.cat || null,
      title: titleOf(scn),
      variant: '超長對話',
      scenario: scn.text,
      speakers: names.map((n) => ({ id: n, name: n })),
      lines,
      table: parseTable(partC),
      analysis: parseAnalysis(partC),
      words: countWords(text),
      turns: Math.round(lines.length / 2),
      lineCount: lines.length,
      createdAt: Date.now(),
      long: true,
    };
  }

  async function runStage(prompt, key) {
    let acc = '';
    gen.parts[key] = '';
    await EBOOK.ai.stream({
      prompt,
      system: genSystem(),
      signal: gen.ctrl.signal,
      onDelta: (t) => {
        acc += t;
        gen.parts[key] = acc;
        paintGenSoon();
      },
    });
    return acc;
  }

  async function generate(scnId) {
    const scn = scenarioById(scnId);
    if (!scn) return;
    if (gen) return toast('已經在生成中，可以先停止');
    if (!EBOOK.ai) return toast('AI 模組未載入');
    genError = '';
    gen = { scnId, stage: 0, extra: 0, lines: 0, ctrl: new AbortController(), parts: { a: '', b: '', c: '' } };
    if (EBOOK.state.dlgMode !== 'detail' || EBOOK.state.scnId !== scnId) {
      EBOOK.setState({ tab: 'dialogue', dlgMode: 'detail', scnId }, { scroll: true });
    } else {
      paintGen();
    }

    try {
      const partA = await runStage(stage1Prompt(assembledPrompt(scn)), 'a');
      let chunk = parseLines(partA);
      if (chunk.length < 8) throw new Error('第一段回覆格式不符合（有效台詞不足），請再試一次');
      let lines = chunk;
      let text = partA;
      gen.lines = lines.length;

      // 模型常常寫不夠長：不滿目標句數就自動接續，最多補 MAX_PASSES 次
      const seen = new Set(lines.map((l) => l.en));
      gen.stage = 1;
      let pass = 0;
      while (lines.length < TARGET_LINES && pass < MAX_PASSES) {
        pass += 1;
        gen.extra = pass;
        paintGen();
        const need = Math.min(40, Math.max(16, TARGET_LINES - lines.length));
        const closing = lines.length + need >= TARGET_LINES;
        const more = await runStage(stage2Prompt(scn, text, lines.length, need, closing), 'b');
        const fresh = parseLines(more).filter((l) => !seen.has(l.en));
        if (!fresh.length) {
          if (pass === 1) throw new Error('第二段回覆格式不符合（有效台詞不足），請再試一次');
          break;
        }
        for (const l of fresh) seen.add(l.en);
        lines = lines.concat(fresh);
        text = `${text}\n${more}`;
        gen.lines = lines.length;
      }

      gen.stage = 2;
      paintGen();
      const partC = await runStage(stage3Prompt(scn, text), 'c');

      const item = buildDialogue(scn, lines, partC);
      gen = null;
      await saveDialogue(item);
      toast(`已生成並保存：${item.lineCount} 句 · ${item.words} 字`);
      openSaved(item.id);
    } catch (err) {
      const aborted = err && (err.name === 'AbortError' || /abort/i.test(err.message || ''));
      genError = aborted ? '已停止生成，這次沒有保存。' : `生成失敗：${err.message}`;
      gen = null;
      toast(aborted ? '已停止生成' : '生成失敗');
      refresh();
    }
  }

  async function openSaved(id) {
    if (!savedDialogues.has(id) && diskIndex.has(id)) {
      try {
        const res = await fetch(`/api/dialogues?book=${encodeURIComponent(bookId())}&id=${encodeURIComponent(id)}`);
        const j = await res.json();
        if (j && j.item) {
          savedDialogues.set(id, j.item);
          diskIndex.delete(id);
          persistDialogues();
        }
      } catch {
        return toast('讀取對話失敗（需要開啟伺服器）');
      }
    }
    if (!savedDialogues.has(id)) return toast('找不到這段對話');
    EBOOK.setState({ tab: 'dialogue', dlgMode: 'player', dlgId: id }, { scroll: true });
  }

  // ---------- 渲染 ----------
  function modeBar() {
    const s = EBOOK.state;
    const count = savedList().length;
    return `
      <div class="scn-modes">
        ${MODES.map((m) => {
          const label = m.id === 'saved' ? `${m.label}（${count}）` : m.id === 'presets' ? `${m.label}（${EBOOK.data.dialogues.length}）` : m.label;
          return `<button class="chip${s.dlgMode === m.id ? ' active' : ''}" data-act="scnMode" data-mode="${m.id}">${icon(m.icon)}<span>${esc(label)}</span></button>`;
        }).join('')}
      </div>`;
  }

  function catChips() {
    const s = EBOOK.state;
    const all = allScenarios();
    const count = (id) => (id === 'all' ? all.length : id === 'custom' ? custom.length : all.filter((x) => x.cat === id).length);
    const item = (id, label) => `<button class="chip${(s.scnCat || 'all') === id ? ' active' : ''}" data-act="scnCat" data-cat="${id}">${esc(label)}（${count(id)}）</button>`;
    return [item('all', '全部')].concat(cats().map((c) => item(c.id, c.name)), [item('custom', '自訂與 AI 生成')]).join('');
  }

  function cardHtml(x, savedCount) {
    const n = savedCount[x.id] || 0;
    return `
      <button class="scn-card" data-act="scnOpen" data-id="${esc(x.id)}" data-text="${esc(`${x.id} ${x.text}`)}">
        <div class="scn-card-top">
          <span class="scn-id">${esc(x.id.toUpperCase())}</span>
          <span class="tag ${x.custom ? 'paradigm' : 'phase'}">${esc(originTag(x))}</span>
        </div>
        <div class="scn-card-text">${esc(x.text)}</div>
        <div class="scn-card-foot">${n ? `<span class="tag driver">${n} 段對話</span>` : '<span>尚未生成</span>'}</div>
      </button>`;
  }

  function renderLibrary() {
    const s = EBOOK.state;
    const cat = s.scnCat || 'all';
    const list = allScenarios().filter((x) => (cat === 'all' ? true : cat === 'custom' ? x.custom : x.cat === cat));
    const savedCount = {};
    for (const d of savedList()) savedCount[d.scenarioId] = (savedCount[d.scenarioId] || 0) + 1;
    return `
      ${modeBar()}
      <div class="section-head">
        <div class="section-title">場景庫</div>
        <div class="section-sub">${builtins().length} 個預置場景 + ${custom.length} 個自訂場景 · 挑一個場景 → 自動組裝提示詞 → 分三段生成超長對話</div>
      </div>
      <div class="scn-tool">
        <div class="search-input-wrap scn-search-wrap">
          ${icon('search')}
          <input class="search-input" id="scn-search" type="text" placeholder="搜尋場景關鍵字（例如：機場、小費、AI）…" value="${esc(query)}" />
        </div>
        <button class="btn primary" data-act="scnGenNew">${icon('sparkles')}<span>AI 生成新場景</span></button>
        <button class="btn" data-act="scnAdd">${icon('plus')}<span>自訂場景</span></button>
      </div>
      <div class="chip-row scn-cats">${catChips()}</div>
      <div class="scn-count" id="scn-count">${list.length} 個場景</div>
      <div class="scn-grid">${list.map((x) => cardHtml(x, savedCount)).join('')}</div>
      ${list.length ? '' : '<div class="empty">這個分類還沒有場景，點「自訂場景」或「AI 生成新場景」加一個。</div>'}
    `;
  }

  function savedItemHtml(d) {
    const armedNow = armed && armed.kind === 'dlg' && armed.id === d.id;
    return `
      <div class="note-item scn-saved">
        <div class="scn-saved-title">${esc(d.title || '未命名對話')}</div>
        ${d.scenarioText ? `<div class="note-quote">${esc(d.scenarioText)}</div>` : ''}
        <div class="note-foot">
          <span>${d.words || 0} 字 · ${d.turns || 0} 輪 · ${fmtDate(d.createdAt || Date.now())}</span>
          <span style="display:flex;gap:6px">
            <button class="btn small primary" data-act="scnOpenDlg" data-id="${esc(d.id)}">${icon('play')}<span>開啟</span></button>
            <button class="btn small danger" data-act="scnDeleteDlg" data-id="${esc(d.id)}">${icon('trash-2')}<span>${armedNow ? '再點一次確認' : '刪除'}</span></button>
          </span>
        </div>
      </div>`;
  }

  function genPanelHtml() {
    const g = gen;
    const cur = STAGES[g.stage];
    return `
      <div class="gen-panel">
        <div class="gen-head">
          <div class="gen-title">${icon('loader')}<span>生成中 · ${esc(cur.label)}${g.extra ? `（接續 ${g.extra}）` : ''}</span></div>
          <span class="gen-stage-stat">已累積 ${g.lines} / ${TARGET_LINES} 句</span>
          <button class="btn small danger" data-act="scnAbort">${icon('square')}<span>停止</span></button>
        </div>
        <div class="gen-stages">
          ${STAGES.map(
            (st, i) => `
            <div class="gen-stage${i < g.stage ? ' done' : i === g.stage ? ' active' : ''}">
              <span class="gen-stage-name">${esc(st.label)}</span>
              <span class="gen-stage-stat">${i < g.stage ? '完成' : i === g.stage ? `${countWords(g.parts[st.key])} 字` : '等待'}</span>
            </div>`
          ).join('')}
        </div>
        <pre class="gen-log">${esc(tail(g.parts[cur.key], 1400))}</pre>
      </div>`;
  }

  function renderDetail() {
    const s = EBOOK.state;
    const scn = scenarioById(s.scnId);
    if (!scn) return renderLibrary();
    const mine = savedList().filter((d) => d.scenarioId === scn.id);
    const armedNow = armed && armed.kind === 'scn' && armed.id === scn.id;
    return `
      <div class="scn-back">
        <button class="btn small" data-act="scnMode" data-mode="library">${icon('arrow-left')}<span>回場景庫</span></button>
      </div>
      <div class="section-head">
        <div class="section-title">${esc(scn.text)}</div>
      </div>
      <div class="dlg-meta">
        <span class="scn-id">${esc(scn.id.toUpperCase())}</span>
        <span class="tag ${scn.custom ? 'paradigm' : 'phase'}">${esc(originTag(scn))}</span>
      </div>
      <div class="scn-actions">
        <button class="btn primary" data-act="scnGenerate" data-id="${esc(scn.id)}">${icon('sparkles')}<span>生成超長對話</span></button>
        ${
          scn.custom
            ? `<button class="btn" data-act="scnEdit" data-id="${esc(scn.id)}">${icon('pencil')}<span>編輯</span></button>
               <button class="btn danger" data-act="scnDelete" data-id="${esc(scn.id)}">${icon('trash-2')}<span>${armedNow ? '再點一次確認' : '刪除'}</span></button>`
            : ''
        }
      </div>
      ${genError ? `<div class="scn-error">${esc(genError)}</div>` : ''}
      <details class="scn-prompt">
        <summary>自動組裝的提示詞（模板 + 這個場景）</summary>
        <pre>${esc(assembledPrompt(scn))}</pre>
      </details>
      <div id="gen-panel">${gen && gen.scnId === scn.id ? genPanelHtml() : ''}</div>
      <div class="section-head">
        <div class="section-title">這個場景的對話</div>
        <div class="section-sub">${mine.length} 段</div>
      </div>
      ${mine.length ? mine.map(savedItemHtml).join('') : '<div class="empty">還沒有生成過。點上面的「生成超長對話」，AI 會分三段寫完並自動保存。</div>'}
    `;
  }

  function renderSaved() {
    const list = savedList();
    return `
      ${modeBar()}
      <div class="section-head">
        <div class="section-title">已保存對話</div>
        <div class="section-sub">${list.length} 段 · 同時存在伺服器 saved/ 與瀏覽器，沒開伺服器也能看</div>
      </div>
      ${list.length ? list.map(savedItemHtml).join('') : '<div class="empty">還沒有保存的對話。到場景庫挑一個場景生成。</div>'}
    `;
  }

  function tableHtml(dlg) {
    const rows = dlg.table || [];
    if (!rows.length) return '';
    return `
      <div class="section-head" style="margin-top:26px">
        <div class="section-title">高頻俚語與正式表達對照表</div>
        <div class="section-sub">${rows.length} 條 · 點表達可看文化解釋</div>
      </div>
      <div class="scn-table">
        ${rows
          .map(
            (r) => `
          <div class="scn-row">
            <div class="scn-row-tag"><span class="tag ${r.tag === '正式場合' ? 'phase' : 'high'}">${esc(r.tag)}</span></div>
            <div class="scn-row-expr">
              <button class="scn-expr" data-act="vocabPhrase" data-dlg="${esc(dlg.id)}" data-phrase="${esc(r.expr)}">${esc(r.expr)}</button>
              <button class="dlg-speak" data-act="speakWord" data-word="${esc(r.expr)}" title="朗讀">${icon('volume-2')}</button>
            </div>
            <div class="scn-row-zh">${esc(r.zh || '')}</div>
            <div class="scn-row-note">${esc(r.boundary || '')}</div>
          </div>`
          )
          .join('')}
      </div>`;
  }

  function analysisHtml(dlg) {
    if (!dlg.analysis) return '';
    return `
      <div class="section-head" style="margin-top:26px">
        <div class="section-title">人文內核與黑色幽默解析</div>
      </div>
      <div class="dlg-cultural"><b>解析</b>${mdLite(dlg.analysis)}</div>`;
  }

  function renderPlayer() {
    const dlg = savedDialogues.get(EBOOK.state.dlgId);
    if (!dlg) return renderSaved();
    const scn = scenarioById(dlg.scenarioId);
    return `
      <div class="scn-back">
        <button class="btn small" data-act="scnMode" data-mode="library">${icon('arrow-left')}<span>回場景庫</span></button>
        ${scn ? `<button class="btn small" data-act="scnOpen" data-id="${esc(scn.id)}">${icon('list')}<span>回這個場景</span></button>` : ''}
        <button class="btn small" data-act="scnMode" data-mode="saved">${icon('messages-square')}<span>已保存對話</span></button>
      </div>
      ${EBOOK.dialogue.playerHtml(dlg, null)}
      ${tableHtml(dlg)}
      ${analysisHtml(dlg)}
    `;
  }

  function render() {
    switch (EBOOK.state.dlgMode) {
      case 'detail':
        return renderDetail();
      case 'saved':
        return renderSaved();
      case 'player':
        return renderPlayer();
      case 'presets':
        return `${modeBar()}${EBOOK.dialogue.presetsHtml()}`;
      default:
        return renderLibrary();
    }
  }

  // ---------- 生成面板的即時更新（不整頁重繪）----------
  function paintGen() {
    const host = document.getElementById('gen-panel');
    if (!host || !gen) return;
    host.innerHTML = genPanelHtml();
    if (window.lucide) window.lucide.createIcons();
  }

  function paintGenSoon() {
    if (paintTimer) return;
    paintTimer = setTimeout(() => {
      paintTimer = null;
      paintGen();
    }, 150);
  }

  function refresh() {
    if (EBOOK.state.tab !== 'dialogue') return;
    const input = document.getElementById('scn-search');
    const focused = input && document.activeElement === input;
    const pos = focused ? input.selectionStart : null;
    EBOOK.render(false);
    if (focused) {
      const el = document.getElementById('scn-search');
      if (el) {
        el.focus();
        if (pos != null) el.setSelectionRange(pos, pos);
      }
    }
  }

  function applyQueryFilter(main) {
    const q = query.trim().toLowerCase();
    let shown = 0;
    main.querySelectorAll('.scn-card').forEach((el) => {
      const hit = !q || (el.dataset.text || '').toLowerCase().includes(q);
      el.hidden = !hit;
      if (hit) shown++;
    });
    const cnt = main.querySelector('#scn-count');
    if (cnt) cnt.textContent = `${shown} 個場景`;
  }

  function mount(main) {
    const input = main.querySelector('#scn-search');
    if (input) {
      input.addEventListener('input', () => {
        query = input.value;
        applyQueryFilter(main);
      });
      if (query.trim()) applyQueryFilter(main);
    }
    if (gen) paintGen();
  }

  // ---------- 表單 ----------
  function wireChipGroup(root) {
    if (!root) return;
    root.addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (!b) return;
      root.querySelectorAll('.chip').forEach((c) => c.classList.toggle('active', c === b));
    });
  }

  function pickChip(root, key) {
    const el = root && root.querySelector('.chip.active');
    return el ? el.dataset[key] : null;
  }

  function openScenarioForm(scn) {
    const editing = Boolean(scn);
    const body = EBOOK.modal(
      editing ? '編輯場景' : '新增自訂場景',
      `
      <div class="card">
        <div class="field-label">場景描述（一句話，會直接填進提示詞的【場景設定】）</div>
        <textarea id="scn-form-text" class="scn-textarea" placeholder="例如：在便利商店買咖啡時，店員堅持要唸完超長的客製化選項，後面的客人已經排到門外。">${esc(scn ? scn.text : '')}</textarea>
        <div class="field-label" style="margin-top:14px">分類</div>
        <div class="chip-row" id="scn-form-cats">
          ${cats().map((c) => `<button class="chip${scn && scn.cat === c.id ? ' active' : ''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}
          <button class="chip${!scn || !cats().some((c) => c.id === scn.cat) ? ' active' : ''}" data-cat="custom">不分主題</button>
        </div>
        <div style="margin-top:16px;display:flex;gap:8px">
          <button class="btn primary" data-act="scnFormSave" data-id="${esc(scn ? scn.id : '')}">${icon('check')}<span>保存</span></button>
        </div>
      </div>`
    );
    wireChipGroup(body.querySelector('#scn-form-cats'));
  }

  function openGenScenarios() {
    const body = EBOOK.modal(
      'AI 生成新場景',
      `
      <div class="card">
        <div class="field-label">想要什麼主題？</div>
        <input class="composer-input" id="scn-topic" placeholder="例如：租屋、露營、線上面試、爸媽學用 AI（留空則隨機）" />
        <div class="field-label" style="margin-top:14px">分類</div>
        <div class="chip-row" id="scn-gen-cats">
          ${cats().map((c) => `<button class="chip" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}
          <button class="chip active" data-cat="custom">不分主題</button>
        </div>
        <div class="field-label" style="margin-top:14px">數量</div>
        <div class="chip-row" id="scn-gen-count">
          <button class="chip" data-n="3">3 個</button>
          <button class="chip active" data-n="5">5 個</button>
          <button class="chip" data-n="8">8 個</button>
        </div>
        <div style="margin-top:16px;display:flex;gap:8px">
          <button class="btn primary" data-act="scnGenRun">${icon('sparkles')}<span>生成</span></button>
        </div>
        <div class="note-pop-ai-out" id="scn-gen-out" style="margin-top:12px"></div>
      </div>`
    );
    wireChipGroup(body.querySelector('#scn-gen-cats'));
    wireChipGroup(body.querySelector('#scn-gen-count'));
  }

  // ---------- 動作 ----------
  function arm(kind, id) {
    if (armed && armed.kind === kind && armed.id === id) {
      armed = null;
      return true;
    }
    armed = { kind, id };
    return false;
  }

  EBOOK.on('scnMode', (el) => {
    armed = null;
    const mode = el.dataset.mode;
    const patch = { tab: 'dialogue', dlgMode: mode };
    if (mode === 'presets' && !EBOOK.data.dlgById[EBOOK.state.dlgId]) {
      patch.dlgId = EBOOK.data.dialogues[0] ? EBOOK.data.dialogues[0].id : null;
    }
    EBOOK.setState(patch, { scroll: true });
  });

  EBOOK.on('scnCat', (el) => {
    armed = null;
    EBOOK.setState({ scnCat: el.dataset.cat }, { scroll: false });
  });

  EBOOK.on('scnOpen', (el) => {
    armed = null;
    EBOOK.setState({ tab: 'dialogue', dlgMode: 'detail', scnId: el.dataset.id }, { scroll: true });
  });

  EBOOK.on('scnGenerate', (el) => generate(el.dataset.id));

  EBOOK.on('scnAbort', () => {
    if (gen) gen.ctrl.abort();
  });

  EBOOK.on('scnAdd', () => openScenarioForm(null));

  EBOOK.on('scnEdit', (el) => openScenarioForm(scenarioById(el.dataset.id)));

  EBOOK.on('scnDelete', (el) => {
    const id = el.dataset.id;
    if (!arm('scn', id)) return refresh();
    deleteScenario(id);
    toast('已刪除場景');
    EBOOK.setState({ dlgMode: 'library', scnId: null }, { scroll: true });
  });

  EBOOK.on('scnFormSave', (el) => {
    const body = document.getElementById('modal-body');
    const text = ((body.querySelector('#scn-form-text') || {}).value || '').trim();
    const cat = pickChip(body.querySelector('#scn-form-cats'), 'cat') || 'custom';
    if (text.length < 8) return toast('場景描述太短了');
    const id = el.dataset.id;
    if (id) {
      const s = custom.find((x) => x.id === id);
      if (s) {
        s.text = text;
        s.cat = cat;
        persistScenarios();
      }
      EBOOK.closeOverlays();
      toast('已更新場景');
      refresh();
      return;
    }
    const item = addScenario(text, cat, 'user');
    if (!item) return toast('這個場景已經存在');
    EBOOK.closeOverlays();
    toast('已新增場景');
    EBOOK.setState({ dlgMode: 'detail', scnId: item.id, scnCat: 'custom' }, { scroll: true });
  });

  EBOOK.on('scnGenNew', () => openGenScenarios());

  EBOOK.on('scnGenRun', async () => {
    const body = document.getElementById('modal-body');
    const topic = ((body.querySelector('#scn-topic') || {}).value || '').trim();
    const cat = pickChip(body.querySelector('#scn-gen-cats'), 'cat') || 'custom';
    const n = Number(pickChip(body.querySelector('#scn-gen-count'), 'n')) || 5;
    const out = body.querySelector('#scn-gen-out');
    if (!out) return;
    out.textContent = '';
    let acc = '';
    try {
      await EBOOK.ai.stream({
        prompt: newScenarioPrompt(topic, n),
        system: genSystem(),
        onDelta: (t) => {
          acc += t;
          out.textContent = acc;
        },
      });
    } catch (err) {
      out.innerHTML = `<span style="color:var(--critical)">生成失敗：${esc(err.message)}</span>`;
      return;
    }
    const items = parseScenarioList(acc).filter((t) => !allScenarios().some((x) => x.text === t));
    if (!items.length) {
      out.textContent = '沒有解析到新的場景，請再試一次。';
      return;
    }
    draft = { items, cat };
    out.innerHTML = `
      <div class="scn-cands">
        ${items.map((t, i) => `<label class="scn-cand"><input type="checkbox" data-i="${i}" checked /><span>${esc(t)}</span></label>`).join('')}
      </div>
      <div style="margin-top:10px">
        <button class="btn primary" data-act="scnGenSave">${icon('check')}<span>保存勾選的場景</span></button>
      </div>`;
    if (window.lucide) window.lucide.createIcons();
  });

  EBOOK.on('scnGenSave', () => {
    if (!draft) return;
    const boxes = [...document.querySelectorAll('#scn-gen-out .scn-cand input[type="checkbox"]')];
    const picked = boxes.filter((b) => b.checked).map((b) => draft.items[Number(b.dataset.i)]).filter(Boolean);
    if (!picked.length) return toast('先勾選要保存的場景');
    let added = 0;
    for (const t of picked) if (addScenario(t, draft.cat, 'ai')) added++;
    draft = null;
    EBOOK.closeOverlays();
    toast(`已保存 ${added} 個場景`);
    EBOOK.setState({ dlgMode: 'library', scnCat: 'custom' }, { scroll: true });
  });

  EBOOK.on('scnOpenDlg', (el) => openSaved(el.dataset.id));

  EBOOK.on('scnDeleteDlg', async (el) => {
    const id = el.dataset.id;
    if (!arm('dlg', id)) return refresh();
    await deleteDialogue(id);
    toast('已刪除對話');
    if (EBOOK.state.dlgMode === 'player' && EBOOK.state.dlgId === id) {
      EBOOK.setState({ dlgMode: 'library', dlgId: null }, { scroll: true });
    } else {
      refresh();
    }
  });

  // 預置對話的開啟要切回 presets；已保存的長對話改走 player
  const baseOpenDialogue = EBOOK.openDialogue;
  EBOOK.openDialogue = function (id) {
    if (savedDialogues.has(id) || diskIndex.has(id)) return openSaved(id);
    EBOOK.state.dlgMode = 'presets';
    return baseOpenDialogue(id);
  };

  const baseBoot = EBOOK.boot;
  EBOOK.boot = function (book) {
    baseBoot(book);
    if ((EBOOK.data.scenarios || []).length) sync();
  };

  EBOOK.scenarios = {
    owns: (state) => Boolean((EBOOK.data.scenarios || []).length) && state.tab === 'dialogue',
    render,
    mount,
    generate,
    openSaved,
    list: allScenarios,
    saved: savedList,
  };
})();
