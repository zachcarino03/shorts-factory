// The Why Show dashboard: a tiny local server (Node 22+, no packages). Reads/writes this repo's content files,
// keeps them in sync with GitHub (git pull / commit / push), serves the videos. Only listens on 127.0.0.1.
//   node dashboard/server.mjs            → http://localhost:4747
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..');
const PORT = +(process.env.PORT || 4747);
const STYLES = ['deep-dive', 'night-file', 'tall-tale', 'block-town', 'inside-out', 'stick-story', 'paper-atlas'];
const git = (...a) => new Promise((res) => execFile('git', a, { cwd: ROOT, maxBuffer: 8 << 20, timeout: 25000, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_HTTP_LOW_SPEED_LIMIT: '1000', GIT_HTTP_LOW_SPEED_TIME: '15' } }, (e, out, err) => res({ ok: !e, out: String(out), err: String(err || (e && e.message) || '') })));
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch { return d; } };
const readText = (f) => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8'); } catch { return ''; } };
const writeJSON = (f, v) => fs.writeFileSync(path.join(ROOT, f), JSON.stringify(v, null, 2) + '\n');

// ── git sync (serialised so writes never interleave) ──
let chain = Promise.resolve(), lastPull = 0, syncNote = { at: null, ok: true, msg: 'not synced yet' };
const serial = (fn) => (chain = chain.then(fn, fn));
async function pull(force = false) {
  if (!force && Date.now() - lastPull < 60_000) return;
  lastPull = Date.now();
  const r = await git('pull', '--rebase', '--autostash', '-q', 'origin', 'main');
  syncNote = { at: new Date().toISOString(), ok: r.ok, msg: r.ok ? 'up to date with GitHub' : 'could not reach GitHub: ' + r.err.split('\n')[0] };
}
async function commit(files, msg) {
  await git('add', ...files);
  const c = await git('-c', 'user.name=zachcarino03', '-c', 'user.email=zachcarino03@users.noreply.github.com', 'commit', '-q', '-m', 'dashboard: ' + msg);
  if (!c.ok && !/nothing to commit/.test(c.out + c.err)) return { ok: false, err: c.err };
  let p = await git('push', '-q', 'origin', 'main');
  if (!p.ok) { await git('pull', '--rebase', '--autostash', '-q', 'origin', 'main'); p = await git('push', '-q', 'origin', 'main'); }
  syncNote = { at: new Date().toISOString(), ok: p.ok, msg: p.ok ? 'saved to GitHub' : 'saved here, but the push to GitHub failed: ' + p.err.split('\n')[0] };
  return { ok: true, pushed: p.ok };
}

// ── state for the UI ──
async function agentRuns() {
  const r = await git('log', '-200', '--format=%cI%x09%s', 'origin/main');
  const last = {};
  for (const line of r.out.split('\n')) { const [at, s] = line.split('\t'); const m = /^(producer|director|strategist|reporter|scheduler|approver|dashboard)\b/i.exec(s || ''); if (m && !last[m[1].toLowerCase()]) last[m[1].toLowerCase()] = { at, subject: s }; }
  return last;
}
async function activity() {
  const r = await git('log', '-120', '--format=@@%H%x09%cI%x09%an%x09%s', '--name-only', 'origin/main');
  const out = []; let cur = null;
  for (const line of r.out.split('\n')) {
    if (line.startsWith('@@')) { const [h, at, by, ...subj] = line.slice(2).split('\t'); cur = { h: h.slice(0, 7), at, by, s: subj.join('\t'), files: [] }; out.push(cur); }
    else if (line.trim() && cur) cur.files.push(line.trim());
  }
  return out;
}
async function state() {
  serial(() => pull());   // background: never block the page on GitHub
  const reports = fs.existsSync(path.join(ROOT, 'content/reports')) ? fs.readdirSync(path.join(ROOT, 'content/reports')).filter((f) => f.endsWith('.md')).sort().reverse() : [];
  return {
    channel: readJSON('channel.json', {}), videos: readJSON('content/videos.json', { videos: [] }).videos,
    queue: readJSON('content/queue.json', { items: [] }).items, stats: readJSON('content/stats.json', { snapshots: [] }),
    insights: readText('content/insights.md'), reports, research: readJSON('content/research.json', {}), competitors: readJSON('content/competitors.json', { accounts: [] }), swipe: readText('instagram/swipe.md'), playbook: readText('content/playbook.md'), agents: readJSON('dashboard/agents.json', {}), lastRuns: await agentRuns(),
    styles: STYLES, sync: syncNote, status: readJSON('content/status.json', {}), activity: await activity(), now: new Date().toISOString(),
  };
}

// ── actions ──
const clean = (s, n = 400) => String(s ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);
const slug = (s) => clean(s, 80).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Saigon' });
async function action(name, b) {
  if (name === 'sync') { await serial(() => pull(true)); return { ok: true }; }
  if (name === 'queue-add') {
    if (!STYLES.includes(b.style)) throw new Error('Pick one of the six styles.');
    const topic = clean(b.topic, 200); if (topic.length < 6) throw new Error('Write the topic as a question or a short title.');
    return serial(async () => { await pull(true); const q = readJSON('content/queue.json', { items: [] }); let id = slug(topic) || 'topic'; while (q.items.some((i) => i.id === id)) id += '-2';
      q.items.push({ id, topic, style: b.style, angle: clean(b.angle, 500), priority: Math.max(1, Math.min(9, +b.priority || 1)), status: 'queued', added: today(), by: 'owner' });
      writeJSON('content/queue.json', q); return commit(['content/queue.json'], `add topic ${id}`); });
  }
  if (name === 'queue-update') {
    return serial(async () => { await pull(true); const q = readJSON('content/queue.json', { items: [] }); const it = q.items.find((i) => i.id === b.id); if (!it) throw new Error('That topic is no longer in the queue.');
      if (b.priority != null) it.priority = Math.max(1, Math.min(9, +b.priority));
      if (b.status && ['queued', 'skipped'].includes(b.status)) it.status = b.status;
      if (b.style && STYLES.includes(b.style)) it.style = b.style;
      writeJSON('content/queue.json', q); return commit(['content/queue.json'], `update topic ${it.id}`); });
  }
  if (name === 'video-update') {
    return serial(async () => { await pull(true); const v = readJSON('content/videos.json', { videos: [] }); const it = v.videos.find((x) => x.id === b.id); if (!it) throw new Error('Video not found.');
      if (b.status && ['ready', 'scheduled', 'posted'].includes(b.status)) { it.status = b.status; if (b.status === 'posted' && !it.posted) it.posted = new Date().toISOString(); }
      for (const k of ['tiktok_url', 'instagram_url', 'youtube_url']) if (b[k] != null) { const u = clean(b[k], 300); if (u && !/^https:\/\/((www|m)\.)?(tiktok\.com|instagram\.com|youtube\.com|youtu\.be)\//.test(u)) throw new Error('Paste the full TikTok, Instagram or YouTube link.'); it[k] = u || null; }
      writeJSON('content/videos.json', v); return commit(['content/videos.json'], `update video ${it.id}`); });
  }
  if (name === 'ask-claude') {
    const PRESETS = { 'schedule-week': 'schedule next week', 'post-today': "post today's videos", 'status': 'how is the factory doing? check the routines, the latest runs and anything that failed' };
    const prompt = PRESETS[b.preset]; if (!prompt) throw new Error('Unknown action.');
    const claude = [process.env.HOME + '/.local/bin/claude', '/usr/local/bin/claude', '/opt/homebrew/bin/claude'].find((p) => fs.existsSync(p)) || 'claude';
    const cmd = `cd ${JSON.stringify(ROOT)} && ${JSON.stringify(claude)} ${JSON.stringify(prompt)}`;
    const ok = await new Promise((res) => { const p = spawn('osascript', ['-e', `tell application "Terminal" to do script ${JSON.stringify(cmd)}`, '-e', 'tell application "Terminal" to activate']); p.on('close', (c) => res(c === 0)); p.on('error', () => res(false)); });
    return { ok, command: cmd };
  }
  throw new Error('Unknown action.');
}

// ── files (videos with range requests, covers, reports) ──
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.md': 'text/plain; charset=utf-8', '.json': 'application/json' };
function sendFile(req, res, f) {
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('Not found'); }
  const size = fs.statSync(f).size, type = MIME[path.extname(f)] || 'application/octet-stream', m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) { const s = m[1] ? +m[1] : size - +m[2], e = m[1] && m[2] ? +m[2] : size - 1; res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${e}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': e - s + 1 }); return fs.createReadStream(f, { start: s, end: e }).pipe(res); }
  res.writeHead(200, { 'Content-Type': type, 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(res);
}
const inside = (base, rel) => { const f = path.resolve(base, '.' + path.sep + rel); return f.startsWith(base + path.sep) ? f : null; };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost'), p = decodeURIComponent(u.pathname);
  const json = (code, v) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(v)); };
  try {
    if (req.method === 'GET' && p === '/api/state') return json(200, await state());
    if (req.method === 'POST' && p.startsWith('/api/')) {
      if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin || '')) return json(403, { error: 'Only the dashboard page can do this.' });
      let body = ''; for await (const c of req) { body += c; if (body.length > 20000) throw new Error('Too much data.'); }
      return json(200, await action(p.slice(5), body ? JSON.parse(body) : {}));
    }
    if (p.startsWith('/out/')) { // the TikTok Studio / Meta upload pages fetch the file from here during a scheduling session
      if (/^https:\/\/([a-z0-9-]+\.)*(tiktok\.com|facebook\.com|instagram\.com)$/.test(req.headers.origin || '')) { res.setHeader('Access-Control-Allow-Origin', req.headers.origin); res.setHeader('Access-Control-Allow-Private-Network', 'true'); }
      if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Methods', 'GET'); res.setHeader('Access-Control-Allow-Headers', 'Range'); res.writeHead(204); return res.end(); }
      const f = inside(path.join(ROOT, 'out'), p.slice(5)); return f ? sendFile(req, res, f) : json(404, {}); }
    if (p.startsWith('/reports/')) { const f = inside(path.join(ROOT, 'content/reports'), p.slice(9)); return f ? sendFile(req, res, f) : json(404, {}); }
    const f = inside(HERE, p === '/' ? 'index.html' : p.slice(1)); if (f && !f.endsWith('.mjs')) return sendFile(req, res, f);
    json(404, { error: 'not found' });
  } catch (e) { json(400, { error: String(e.message || e) }); }
}).listen(PORT, '127.0.0.1', () => console.log(`The Why Show dashboard: http://localhost:${PORT}`));
