// 完整性驗證：node tools/verify.mjs [bookId ...]
// 以 vm 載入 data/*.js，檢查六欄齊全、id 互相對應、無佔位符、模擬器與實驗室可運行。
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILES = [
  'data/drivers.js',
  'data/nodes-part1.js',
  'data/nodes-part2.js',
  'data/timeline-and-cascades.js',
  'data/simulator.js',
  'data/labs.js',
];
// 對話檔是選用的：只有「美式日常英語」這類書才會有
const OPTIONAL_FILES = ['data/dialogues.js', 'data/dialogues-part2.js', 'data/scenarios.js'];
const FIELDS = ['oldParadigm', 'disruptionMechanism', 'transitionRisk', 'newOrder', 'powerGame'];
const MIN_FIELD_LEN = 60;
const REGISTERS = ['casual', 'neutral', 'formal'];

function loadBook(bookId) {
  const dir = path.join(root, bookId);
  const sandbox = { window: {}, console };
  sandbox.window.window = sandbox.window;
  vm.createContext(sandbox);
  for (const rel of DATA_FILES) {
    const file = path.join(dir, rel);
    if (!fs.existsSync(file)) throw new Error(`缺少檔案：${rel}`);
    vm.runInContext(fs.readFileSync(file, 'utf-8'), sandbox, { filename: file });
  }
  for (const rel of OPTIONAL_FILES) {
    const file = path.join(dir, rel);
    if (!fs.existsSync(file)) continue;
    vm.runInContext(fs.readFileSync(file, 'utf-8'), sandbox, { filename: file });
  }
  return sandbox.window.BOOK;
}

function check(bookId) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const warn = (m) => warnings.push(m);

  let book;
  try {
    book = loadBook(bookId);
  } catch (e) {
    return { bookId, errors: [e.message], warnings, stats: null };
  }
  if (!book) return { bookId, errors: ['window.BOOK 未定義'], warnings, stats: null };

  const meta = book.META || {};
  for (const k of ['id', 'title', 'tagline', 'lensA', 'lensB', 'howToRead', 'audience']) {
    if (!meta[k]) err(`META.${k} 缺少`);
  }
  if (meta.id && meta.id !== bookId) err(`META.id (${meta.id}) 與目錄名 (${bookId}) 不一致`);

  const dims = book.DIMENSIONS || [];
  const drivers = book.DRIVERS || [];
  const nodes = book.NODES || [];
  const phases = book.PHASES || [];
  const cascades = book.CASCADES || [];
  const sim = book.SIM;
  const labs = book.LABS || [];
  const dialogues = book.DIALOGUES || [];
  const scenarios = book.SCENARIOS || [];
  const scenarioCats = book.SCENARIO_CATS || [];
  const scenarioPrompt = book.SCENARIO_PROMPT || '';
  const hasDialogueFile = fs.existsSync(path.join(root, bookId, 'data', 'dialogues.js'));
  if (dims.length < 8 || dims.length > 12) err(`章節數 ${dims.length} 不在 8–12 之間`);
  if (drivers.length < 4 || drivers.length > 8) err(`驅動器數 ${drivers.length} 不在 4–8 之間`);
  if (nodes.length < 40 || nodes.length > 70) err(`節點總數 ${nodes.length} 不在 40–70 之間`);
  if (phases.length < 3 || phases.length > 5) err(`階段數 ${phases.length} 不在 3–5 之間`);
  if (cascades.length < 4 || cascades.length > 6) err(`骨牌鏈數 ${cascades.length} 不在 4–6 之間`);

  const dimIds = new Set(dims.map((d) => d.id));
  const driverIds = new Set(drivers.map((d) => d.id));
  const phaseIds = new Set(phases.map((p) => p.id));
  const nodeIds = new Set(nodes.map((n) => n.id));

  if (nodeIds.size !== nodes.length) err('節點 id 有重複');

  for (const d of dims) {
    for (const k of ['id', 'index', 'title', 'shortTitle', 'color', 'icon', 'intro']) {
      if (!d[k]) err(`章節 ${d.id || '?'} 缺少欄位 ${k}`);
    }
  }

  const perDim = {};
  for (const n of nodes) {
    const where = `節點 ${n.id || '?'}（${n.title || '無標題'}）`;
    if (!n.id) err(`${where} 缺少 id`);
    if (!n.title) err(`${where} 缺少 title`);
    if (!n.summary) warn(`${where} 缺少 summary（章視圖會少一行摘要）`);
    if (!dimIds.has(n.dimensionId)) err(`${where} 的 dimensionId ${n.dimensionId} 不存在`);
    else perDim[n.dimensionId] = (perDim[n.dimensionId] || 0) + 1;
    if (!['critical', 'high', 'paradigm'].includes(n.confusion)) err(`${where} 的 confusion 值非法：${n.confusion}`);
    if (!phaseIds.has(n.phase)) err(`${where} 的 phase ${n.phase} 不存在`);
    if (!Array.isArray(n.driverTags) || !n.driverTags.length) err(`${where} 的 driverTags 為空`);
    else {
      for (const t of n.driverTags) if (!driverIds.has(t)) err(`${where} 的 driverTag ${t} 不存在於 DRIVERS`);
    }
    for (const f of FIELDS) {
      const v = n[f];
      if (typeof v !== 'string' || !v.trim()) {
        err(`${where} 缺少六欄欄位 ${f}`);
        continue;
      }
      if (v.trim().length < MIN_FIELD_LEN) warn(`${where} 的 ${f} 只有 ${v.trim().length} 字，可能過短`);
      if (/\.\.\.|…{2,}|TODO|待補|佔位/.test(v)) err(`${where} 的 ${f} 含佔位符`);
    }
    const lensA = `${n.disruptionMechanism || ''}${n.newOrder || ''}`;
    const lensB = n.powerGame || '';
    if (lensA.length < 80) warn(`${where} 的 A 鏡頭欄（機制/結論）偏薄`);
    if (lensB.length < 60) warn(`${where} 的 B 鏡頭欄（爭議與代價）偏薄`);
  }

  for (const d of dims) {
    if (d.count != null && perDim[d.id] != null && d.count !== perDim[d.id]) {
      err(`章節 ${d.id} 的 count=${d.count} 與實際節點數 ${perDim[d.id]} 不符`);
    }
  }

  for (const drv of drivers) {
    for (const k of ['id', 'code', 'name', 'tagline', 'systemDynamics', 'humanitiesTension']) {
      if (!drv[k]) err(`驅動器 ${drv.id || '?'} 缺少欄位 ${k}`);
    }
    for (const id of drv.impactedDimensions || []) if (!dimIds.has(id)) err(`驅動器 ${drv.id} 的 impactedDimensions 含不存在的 ${id}`);
  }

  for (const p of phases) {
    for (const k of ['id', 'label', 'metrics', 'alarms', 'patches', 'summary']) {
      if (!p[k]) err(`階段 ${p.id || '?'} 缺少欄位 ${k}`);
    }
  }

  for (const c of cascades) {
    if (!c.id || !c.title) err(`骨牌鏈 ${c.id || '?'} 缺少 id/title`);
    const list = c.nodes || [];
    if (list.length < 4) err(`骨牌鏈 ${c.id} 只有 ${list.length} 環，至少需要 4 環`);
    for (const step of list) {
      if (!step.nodeId || !nodeIds.has(step.nodeId)) err(`骨牌鏈 ${c.id} 指向不存在的節點 ${step.nodeId}`);
      if (!step.label) err(`骨牌鏈 ${c.id} 有步驟缺少 label`);
      if (!step.role) warn(`骨牌鏈 ${c.id} 的步驟 ${step.label} 缺少 role（觸發/傳導/相變/穩態）`);
    }
  }

  if (!sim) err('缺少 SIM');
  else {
    const sliders = sim.sliders || [];
    const attractors = sim.attractors || [];
    const presets = sim.presets || [];
    if (sliders.length < 3 || sliders.length > 5) err(`模擬器滑桿數 ${sliders.length} 不在 3–5 之間`);
    if (attractors.length < 3 || attractors.length > 5) err(`模擬器終局數 ${attractors.length} 不在 3–5 之間`);
    if (presets.length < 3) err(`模擬器預設情景 ${presets.length} 個，至少 3 個`);
    if (typeof sim.weights !== 'function') err('SIM.weights 必須是函式');
    else {
      for (const p of presets) {
        const values = {};
        for (const s of sliders) values[s.id] = p.values?.[s.id] ?? s.default ?? 50;
        let out;
        try {
          out = sim.weights(values);
        } catch (e) {
          err(`SIM.weights 在預設「${p.name}」下拋錯：${e.message}`);
          continue;
        }
        for (const a of attractors) {
          const v = Number(out?.[a.id]);
          if (!Number.isFinite(v)) err(`SIM.weights 未回傳 ${a.id} 的有限數值（預設「${p.name}」）`);
        }
      }
    }
    for (const a of attractors) {
      for (const k of ['id', 'name', 'form', 'legitimacy', 'agency']) {
        if (!a[k]) err(`終局 ${a.id || '?'} 缺少欄位 ${k}`);
      }
    }
  }

  if (labs.length < 2) err(`實驗室 ${labs.length} 個，至少 2 個`);
  for (const l of labs) {
    for (const k of ['id', 'title', 'desc', 'mount']) {
      if (!l[k]) err(`實驗室 ${l.id || '?'} 缺少欄位 ${k}`);
    }
    if (l.mount && typeof l.mount !== 'function') err(`實驗室 ${l.id} 的 mount 不是函式`);
    if (l.nodeId && !nodeIds.has(l.nodeId)) err(`實驗室 ${l.id} 的 nodeId ${l.nodeId} 不存在`);
  }

  if (hasDialogueFile && !dialogues.length) err('data/dialogues.js 存在但沒有 DIALOGUES');

  if (dialogues.length) {
    const dlgIds = new Set();
    const perDimDlg = {};
    for (const g of dialogues) {
      const where = `對話 ${g.id || '?'}（${g.title || '無標題'}）`;
      if (!g.id) err(`${where} 缺少 id`);
      else if (dlgIds.has(g.id)) err(`${where} 的 id 重複`);
      else dlgIds.add(g.id);
      for (const k of ['title', 'variant', 'scenario']) {
        if (!g[k]) err(`${where} 缺少欄位 ${k}`);
      }
      if (!dimIds.has(g.dimensionId)) err(`${where} 的 dimensionId ${g.dimensionId} 不存在`);
      else perDimDlg[g.dimensionId] = (perDimDlg[g.dimensionId] || 0) + 1;
      if (!REGISTERS.includes(g.register)) err(`${where} 的 register 值非法：${g.register}`);
      if (!g.culturalNotes) warn(`${where} 缺少 culturalNotes（播放器會少一塊文化重點）`);
      if (!Array.isArray(g.keyPhrases) || !g.keyPhrases.length) warn(`${where} 缺少 keyPhrases（沒有可點的文化解釋入口）`);
      const lines = g.lines || [];
      if (!Array.isArray(lines) || lines.length < 6) err(`${where} 只有 ${lines.length} 句，至少需要 6 句`);
      for (const [i, l] of lines.entries()) {
        if (!l || !l.s) err(`${where} 第 ${i + 1} 句缺少說話者 s`);
        if (!l || !l.en) err(`${where} 第 ${i + 1} 句缺少英文 en`);
        else if (/\.\.\.|…{2,}|TODO|待補|佔位/.test(l.en)) err(`${where} 第 ${i + 1} 句含佔位符`);
        else if (!/[A-Za-z]/.test(l.en)) err(`${where} 第 ${i + 1} 句不是英文`);
      }
      const transcript = lines.map((l) => (l && l.en ? l.en : '')).join(' ').toLowerCase();
      for (const p of g.keyPhrases || []) {
        if (!transcript.includes(String(p).toLowerCase())) warn(`${where} 的 keyPhrase「${p}」沒有出現在台詞裡（點下去會沒有原句可看）`);
      }
      if (Array.isArray(g.speakers)) {
        for (const sp of g.speakers) {
          if (!sp.id || !sp.name) err(`${where} 的 speakers 有項目缺少 id/name`);
        }
      }
    }
    for (const d of dims) {
      if (!perDimDlg[d.id]) err(`章節 ${d.id} 沒有任何情境對話`);
      else {
        const regs = new Set(dialogues.filter((g) => g.dimensionId === d.id).map((g) => g.register));
        for (const r of REGISTERS) {
          if (!regs.has(r)) warn(`章節 ${d.id} 沒有 ${r} 語域的對話`);
        }
      }
    }
    if (dialogues.length < 20) warn(`對話只有 ${dialogues.length} 段，建議至少 20 段`);
  }

  if (scenarios.length || scenarioCats.length) {
    if (!scenarios.length) err('有 SCENARIO_CATS 但沒有 SCENARIOS');
    if (!scenarioCats.length) err('有 SCENARIOS 但沒有 SCENARIO_CATS');
    if (scenarios.length < 300) err(`場景只有 ${scenarios.length} 個，預期至少 300 個`);
    if (!scenarioPrompt.includes('[填入下方任一場景]')) err('SCENARIO_PROMPT 缺少 [填入下方任一場景] 佔位符，生成時無法自動組裝');

    const catIds = new Set(scenarioCats.map((c) => c.id));
    const scnIds = new Set();
    const perCat = {};
    for (const s of scenarios) {
      const where = `場景 ${s.id || '?'}`;
      if (!s.id) err(`${where} 缺少 id`);
      else if (scnIds.has(s.id)) err(`${where} 的 id 重複`);
      else scnIds.add(s.id);
      if (typeof s.text !== 'string' || s.text.trim().length < 15) err(`${where} 的描述過短或缺少`);
      else if (/\.\.\.|…{2,}|TODO|待補|佔位/.test(s.text)) err(`${where} 的描述含佔位符`);
      if (!catIds.has(s.cat)) err(`${where} 的分類 ${s.cat} 不存在於 SCENARIO_CATS`);
      else perCat[s.cat] = (perCat[s.cat] || 0) + 1;
    }
    for (const c of scenarioCats) {
      if (c.count != null && perCat[c.id] !== c.count) {
        err(`分類 ${c.id} 的 count=${c.count} 與實際場景數 ${perCat[c.id] || 0} 不符`);
      }
    }
  }

  const stats = {    drivers: drivers.length,
    dims: dims.length,
    nodes: nodes.length,
    phases: phases.length,
    cascades: cascades.length,
    sliders: sim?.sliders?.length || 0,
    attractors: sim?.attractors?.length || 0,
    labs: labs.length,
    dialogues: dialogues.length,
    scenarios: scenarios.length,
    chars: nodes.reduce((acc, n) => acc + FIELDS.reduce((a, f) => a + (n[f]?.length || 0), 0), 0),
  };
  return { bookId, errors, warnings, stats };
}

const args = process.argv.slice(2);
const bookIds = args.length
  ? args
  : fs
      .readdirSync(root, { withFileTypes: true })
      .filter((e) => e.isDirectory() && fs.existsSync(path.join(root, e.name, 'data', 'drivers.js')))
      .map((e) => e.name);

if (!bookIds.length) {
  console.error('找不到任何書籍目錄（需要 <book>/data/drivers.js）');
  process.exit(1);
}

let failed = false;
for (const id of bookIds) {
  const r = check(id);
  console.log(`\n=== ${id} ===`);
  if (r.stats) console.log(JSON.stringify(r.stats));
  for (const w of r.warnings) console.log(`  WARN  ${w}`);
  for (const e of r.errors) console.log(`  ERROR ${e}`);
  if (r.errors.length) failed = true;
  else console.log('  OK');
}
process.exit(failed ? 1 : 0);
