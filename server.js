// 互動電子書架 · 零依賴伺服器
// 靜態托管整個 book/ 目錄 + /api/health + /api/ai/stream(SSE，可切換 LLM provider) + /api/save
// 不需要 npm install：只用 Node 內建模組與全域 fetch。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf-8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}
loadEnvFile(path.join(__dirname, '.env'));

const PORT = Number(process.env.PORT || 8090);
const PROVIDER = (process.env.LLM_PROVIDER || 'gemini').toLowerCase();
const MODEL = process.env.LLM_MODEL || (PROVIDER === 'openai' ? 'gpt-4o-mini' : 'gemini-3.5-flash-lite');
const MAX_OUTPUT_TOKENS = Number(process.env.LLM_MAX_OUTPUT_TOKENS || 8192);
const GEMINI_BASE = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
const OPENAI_BASE = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');

function getApiKey() {
  const raw =
    PROVIDER === 'openai'
      ? process.env.OPENAI_API_KEY || ''
      : process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
  const key = raw.trim();
  if (!key || key === 'your_api_key_here') return '';
  return key;
}

// ===== 單實例保護（PID 鎖 + 端口占用雙重檢測）=====
const LOCK_FILE = path.join(__dirname, 'server.pid');

function isProcessAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireLock() {
  try {
    if (fs.existsSync(LOCK_FILE)) {
      const existing = Number(fs.readFileSync(LOCK_FILE, 'utf-8').trim());
      if (existing && existing !== process.pid && isProcessAlive(existing)) {
        console.error(`\n[單實例] 已有實例在運行 (PID ${existing})，本次啟動中止。\n`);
        return false;
      }
      fs.unlinkSync(LOCK_FILE);
    }
    fs.writeFileSync(LOCK_FILE, String(process.pid), 'utf-8');
    return true;
  } catch (err) {
    console.error('[單實例] 鎖檔案處理失敗：', err.message);
    return true;
  }
}

function releaseLock() {
  try {
    if (!fs.existsSync(LOCK_FILE)) return;
    if (Number(fs.readFileSync(LOCK_FILE, 'utf-8').trim()) === process.pid) fs.unlinkSync(LOCK_FILE);
  } catch {
    /* 忽略 */
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.md': 'text/markdown; charset=utf-8',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

// ===== LLM provider 適配層：統一輸出 { text } 串流 =====
async function* streamGemini({ prompt, systemInstruction, model, signal }) {
  const url = `${GEMINI_BASE}/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
  const body = {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS },
  };
  if (systemInstruction) body.systemInstruction = { parts: [{ text: systemInstruction }] };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getApiKey() },
    body: JSON.stringify(body),
    signal,
  });
  if (!resp.ok || !resp.body) {
    const detail = await resp.text().catch(() => '');
    throw new Error(`Gemini HTTP ${resp.status}：${detail.slice(0, 400)}`);
  }
  for await (const evt of iterateSse(resp.body)) {
    const parts = evt?.candidates?.[0]?.content?.parts || [];
    for (const p of parts) if (typeof p.text === 'string' && p.text) yield p.text;
  }
}

async function* streamOpenAI({ prompt, systemInstruction, model, signal }) {
  const messages = [];
  if (systemInstruction) messages.push({ role: 'system', content: systemInstruction });
  messages.push({ role: 'user', content: prompt });
  const resp = await fetch(`${OPENAI_BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getApiKey()}` },
    body: JSON.stringify({ model, stream: true, max_tokens: MAX_OUTPUT_TOKENS, messages }),
    signal,
  });
  if (!resp.ok || !resp.body) {
    const detail = await resp.text().catch(() => '');
    throw new Error(`OpenAI 兼容端點 HTTP ${resp.status}：${detail.slice(0, 400)}`);
  }
  for await (const evt of iterateSse(resp.body)) {
    const delta = evt?.choices?.[0]?.delta?.content;
    if (typeof delta === 'string' && delta) yield delta;
  }
}

async function* streamMock({ prompt }) {
  const reply = [
    '【mock 模式】未配置 LLM Key，以下為離線示範回覆。',
    '',
    '你發送的內容摘要：',
    prompt.slice(0, 200).replace(/\s+/g, ' '),
    '',
    '要取得真實書稿，請在 `book/.env` 設定 `LLM_PROVIDER` 與對應金鑰後重啟服務。',
  ].join('\n');
  for (const ch of reply.match(/.{1,12}/gs) || []) {
    yield ch;
    await new Promise((r) => setTimeout(r, 25));
  }
}

async function* iterateSse(readable) {
  const reader = readable.getReader();
  const decoder = new TextDecoder('utf-8');
  const SEP = /\r?\n\r?\n/;
  let buffer = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let m;
    while ((m = SEP.exec(buffer)) !== null) {
      const chunk = buffer.slice(0, m.index);
      buffer = buffer.slice(m.index + m[0].length);
      const dataLines = chunk
        .split(/\r?\n/)
        .filter((l) => l.startsWith('data:'))
        .map((l) => l.slice(5).trim());
      if (!dataLines.length) continue;
      const payload = dataLines.join('\n');
      if (payload === '[DONE]') return;
      try {
        yield JSON.parse(payload);
      } catch {
        /* 忽略非 JSON 幀 */
      }
    }
  }
}

function pickProvider(name) {
  if (name === 'openai') return streamOpenAI;
  if (name === 'mock') return streamMock;
  return streamGemini;
}

async function handleAiStream(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }

  const { prompt, systemInstruction, model } = body;
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少 prompt 內容。' });
  }
  if (PROVIDER !== 'mock' && !getApiKey()) {
    return sendJson(res, 400, {
      error: 'MISSING_API_KEY',
      message: `尚未配置金鑰：請在 book/.env 填寫 ${PROVIDER === 'openai' ? 'OPENAI_API_KEY' : 'GEMINI_API_KEY'}，或設 LLM_PROVIDER=mock 先離線試用。`,
    });
  }

  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
  });
  const write = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

  const abort = new AbortController();
  req.on('close', () => abort.abort());

  try {
    const stream = pickProvider(PROVIDER);
    for await (const text of stream({
      prompt,
      systemInstruction,
      model: model || MODEL,
      signal: abort.signal,
    })) {
      write('delta', { text });
    }
    write('done', { provider: PROVIDER, model: model || MODEL });
  } catch (err) {
    if (err?.name !== 'AbortError') {
      console.error('[AI Error]', err);
      write('error', { message: err?.message || '呼叫 LLM 時發生未知錯誤' });
    }
  }
  res.end();
}

function slugify(input, fallback) {
  const cleaned = String(input || '')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
  return cleaned || fallback;
}

// 書籍 id 直接當目錄名，不經 slugify（slugify 會吃掉開頭底線）
function resolveBookDir(book) {
  if (typeof book !== 'string' || !/^[a-z0-9][a-z0-9-]*$/i.test(book)) return null;
  const dir = path.join(__dirname, book);
  if (!dir.startsWith(__dirname) || !fs.existsSync(dir)) return null;
  return dir;
}

function readJsonFile(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return fallback;
  }
}

function safeId(id) {
  return String(id || '').replace(/[^a-z0-9_-]/gi, '');
}

async function handleSave(req, res) {
  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }
  const { book, kind = 'note', title, content, meta = {} } = body;
  if (typeof content !== 'string' || !content.trim()) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少要保存的內容。' });
  }
  const bookDir = resolveBookDir(book);
  if (!bookDir) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: `未知的書籍 id：${book}` });
  }
  const dir = path.join(bookDir, 'saved', kind === 'manuscript' ? 'manuscripts' : 'notes');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `${stamp}_${slugify(title, kind)}.md`;
  const header = [
    `# ${title || '未命名'}`,
    '',
    `- 類型：${kind}`,
    `- 建立時間：${new Date().toLocaleString('zh-CN')}`,
    ...Object.entries(meta).map(([k, v]) => `- ${k}：${v}`),
    '',
    '---',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(dir, filename), header + content + '\n', 'utf-8');
  return sendJson(res, 200, { ok: true, filename, path: path.relative(__dirname, path.join(dir, filename)) });
}

// ===== 自訂場景（<book>/saved/scenarios.json）與生成對話（<book>/saved/dialogues/<id>.json）=====
function bookDirFromUrl(url) {
  return resolveBookDir(url.searchParams.get('book'));
}

async function handleScenarios(req, res, url) {
  const bookDir = bookDirFromUrl(url);
  if (!bookDir) return sendJson(res, 400, { error: 'BAD_REQUEST', message: '未知的書籍 id。' });
  const file = path.join(bookDir, 'saved', 'scenarios.json');

  if (req.method === 'GET') return sendJson(res, 200, { items: readJsonFile(file, []) });

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
  }
  if (!Array.isArray(body.items)) return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少 items 陣列。' });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(body.items, null, 2), 'utf-8');
  return sendJson(res, 200, { ok: true, count: body.items.length });
}

const DIALOGUE_SUMMARY_KEYS = ['id', 'scenarioId', 'scenarioText', 'title', 'createdAt', 'words', 'turns', 'lineCount', 'cat'];

async function handleDialogues(req, res, url) {
  const bookDir = bookDirFromUrl(url);
  if (!bookDir) return sendJson(res, 400, { error: 'BAD_REQUEST', message: '未知的書籍 id。' });
  const dir = path.join(bookDir, 'saved', 'dialogues');
  const id = safeId(url.searchParams.get('id'));

  if (req.method === 'GET') {
    if (id) {
      const file = path.join(dir, `${id}.json`);
      if (!fs.existsSync(file)) return sendJson(res, 404, { error: 'NOT_FOUND', message: '找不到這段對話。' });
      return sendJson(res, 200, { item: readJsonFile(file, null) });
    }
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
    const items = files
      .map((f) => readJsonFile(path.join(dir, f), null))
      .filter(Boolean)
      .map((it) => Object.fromEntries(DIALOGUE_SUMMARY_KEYS.map((k) => [k, it[k]])))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return sendJson(res, 200, { items });
  }

  if (req.method === 'POST') {
    let body;
    try {
      body = await readJsonBody(req);
    } catch (err) {
      return sendJson(res, 400, { error: 'BAD_REQUEST', message: err.message });
    }
    const item = body.item;
    if (!item || typeof item !== 'object' || !safeId(item.id)) {
      return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少 item 或 item.id。' });
    }
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${safeId(item.id)}.json`), JSON.stringify(item, null, 2), 'utf-8');
    return sendJson(res, 200, { ok: true, id: safeId(item.id) });
  }

  if (req.method === 'DELETE') {
    if (!id) return sendJson(res, 400, { error: 'BAD_REQUEST', message: '缺少 id。' });
    const file = path.join(dir, `${id}.json`);
    if (fs.existsSync(file)) fs.unlinkSync(file);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 405, { error: 'Method Not Allowed' });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);

  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      provider: PROVIDER,
      model: MODEL,
      hasApiKey: PROVIDER === 'mock' ? true : Boolean(getApiKey()),
      envFile: fs.existsSync(path.join(__dirname, '.env')),
    });
  }
  if (req.method === 'POST' && pathname === '/api/ai/stream') return handleAiStream(req, res);
  if (req.method === 'POST' && pathname === '/api/save') return handleSave(req, res);
  if (pathname === '/api/scenarios') return handleScenarios(req, res, url);
  if (pathname === '/api/dialogues') return handleDialogues(req, res, url);
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method Not Allowed' });
  }

  let rel = pathname;
  if (rel.endsWith('/')) rel += 'index.html';
  const resolved = path.normalize(path.join(__dirname, rel));
  const base = path.basename(resolved);
  if (!resolved.startsWith(__dirname) || base.startsWith('.env') || base === 'server.pid') {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Forbidden');
  }
  if (!fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not Found');
  }
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(resolved).pipe(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n[端口] ${PORT} 已被占用，另一個實例可能正在運行。本次啟動中止。\n`);
    releaseLock();
    process.exit(0);
  }
  console.error('[伺服器錯誤]', err);
  releaseLock();
  process.exit(1);
});

for (const sig of ['SIGINT', 'SIGTERM', 'exit']) process.on(sig, releaseLock);

if (!acquireLock()) process.exit(0);

server.listen(PORT, () => {
  const keyState = PROVIDER === 'mock' ? 'mock 離線模式' : getApiKey() ? '已從 .env 載入金鑰' : '尚未配置金鑰（AI 功能不可用）';
  console.log(`\n[互動電子書架] http://localhost:${PORT}`);
  console.log(`[LLM] provider=${PROVIDER} model=${MODEL} · ${keyState}`);
  console.log(`[PID] ${process.pid}\n`);
});
