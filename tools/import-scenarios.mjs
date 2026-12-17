// 把場景清單原文轉成 data/scenarios.js
// 用法：node tools/import-scenarios.mjs [來源檔路徑]
// 來源檔格式：開頭有一段「萬用超長對話生成提示詞」模板，之後是
//   --- 一、分類名（N 場景） ---
//   001. 場景描述
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const bookId = 'american-english';
const src = path.resolve(process.argv[2] || path.join(root, bookId, 'sources', 'scenarios-300-v2.txt'));
const outFile = path.join(root, bookId, 'data', 'scenarios.js');

const CAT_IDS = { 一: 'travel', 二: 'daily', 三: 'social', 四: 'work', 五: 'tech' };

const lines = fs.readFileSync(src, 'utf-8').split(/\r?\n/);

// 提示詞模板：從「請根據以下場景…」到最後一條輸出格式要求
const tplStart = lines.findIndex((l) => l.trim().startsWith('請根據以下場景'));
const tplEnd = lines.findIndex((l) => l.trim().startsWith('3. 第三部分：'));
if (tplStart === -1 || tplEnd === -1) throw new Error('找不到提示詞模板的起訖行');
const template = lines
  .slice(tplStart, tplEnd + 1)
  .map((l) => l.trim())
  .filter(Boolean)
  .join('\n');
if (!template.includes('[填入下方任一場景]')) throw new Error('模板裡找不到場景佔位符 [填入下方任一場景]');

const cats = [];
const scenarios = [];
for (const raw of lines) {
  const line = raw.trim();
  const catMatch = line.match(/^---\s*([一二三四五六七八九十]+)、(.+?)（(\d+)\s*場景）\s*---$/);
  if (catMatch) {
    const id = CAT_IDS[catMatch[1]];
    if (!id) throw new Error(`未知的分類編號：${catMatch[1]}`);
    cats.push({ id, name: catMatch[2].trim(), count: Number(catMatch[3]) });
    continue;
  }
  const scnMatch = line.match(/^(\d{3})\.\s*(.+)$/);
  if (!scnMatch) continue;
  const cat = cats[cats.length - 1];
  if (!cat) throw new Error(`場景 ${scnMatch[1]} 出現在任何分類之前`);
  scenarios.push({ id: `s${scnMatch[1]}`, cat: cat.id, text: scnMatch[2].trim() });
}

if (!scenarios.length) throw new Error('沒有解析到任何場景');
const ids = new Set(scenarios.map((s) => s.id));
if (ids.size !== scenarios.length) throw new Error('場景 id 有重複');
for (const c of cats) {
  const n = scenarios.filter((s) => s.cat === c.id).length;
  if (n !== c.count) throw new Error(`分類「${c.name}」宣告 ${c.count} 個，實際 ${n} 個`);
}

const js = [
  'window.BOOK = window.BOOK || {};',
  '',
  '/* 英語對話實戰場景庫 + 超長對話萬用提示詞模板',
  '   來源：american-english/sources/scenarios-300-v2.txt',
  '   重新產生：node tools/import-scenarios.mjs */',
  '',
  'window.BOOK.SCENARIO_CATS = ' + JSON.stringify(cats, null, 2) + ';',
  '',
  '/* 模板原文；生成時把 [填入下方任一場景] 換成場景描述 */',
  'window.BOOK.SCENARIO_PROMPT = ' + JSON.stringify(template) + ';',
  '',
  'window.BOOK.SCENARIOS = [',
  ...scenarios.map((s) => `  ${JSON.stringify(s)},`),
  '];',
  '',
].join('\n');

fs.writeFileSync(outFile, js, 'utf-8');
console.log(`已寫入 ${path.relative(root, outFile)}：${cats.length} 個分類、${scenarios.length} 個場景、模板 ${template.length} 字`);
