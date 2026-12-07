// Captions: 1-3 words, Inter Black, white with a thick ink outline, ONE yellow word, centre lower third.
// Each script line has "caps": "WHAT IF *YOU | SWALLOW *GUM?"  ("|" = next caption, "*" = the yellow word).
// Without "caps", the line is chunked automatically (2-3 words, the longest word goes yellow).
// A chunk appears 0.05 s before its first word and stays until the next chunk (or shortly after the line ends).
import { ctx, C, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';
import { captionBar, CAPLOOK } from './kit.js';

export const CAP = { y: 1400, size: 150, maxW: 900 };
let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) { const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i); out.push(ws.slice(i, i + n)); i += n; }
  return out.map((c) => { const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0); return c.map((w, j) => (j === k ? '*' + w : w)).join(' '); });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      // find the chunk's first word in the spoken line (from where the last chunk started); else place it by word count
      const first = nm(c.split(/\s+/)[0]);
      // exact word first (so "three" never grabs "threes"), then a prefix match
      let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && nm(w.w) === first);
      if (idx < 0 && j) idx = ws.findIndex((w, k) => k > from && first.length > 2 && nm(w.w).startsWith(first));
      if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
      acc += counts[j]; from = idx;
      caps.push({ line: i, s: ws[idx].s - 0.05, words: c.split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })) });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, sc = lt < 0.18 ? lerp(0.7, 1, eob(seg(lt, 0, 0.18))) : 1;
  captionBar(c.words, 540, CAPLOOK.y, sc);
}

// channel look (same as every other style): Inter Black, white, ink outline, soft shadow, ONE yellow word, no box
export function channelCaption(ws, x, y, sc, size = 88, maxW = 960) {
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px';
  const sp = ctx.measureText(' ').width + size * 0.22, wd = ws.map((w) => ctx.measureText(w.txt).width);
  const tot = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1), fit = Math.min(1, maxW / tot);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const pass = (fn) => { let cx = -tot / 2; ws.forEach((w, i) => { fn(w, cx); cx += wd[i] + sp; }); };
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; pass((w, cx) => ctx.fillText(w.txt, cx + size * 0.034, size * 0.1));
  ctx.lineWidth = size * 0.17; ctx.strokeStyle = '#0B0B10'; pass((w, cx) => ctx.strokeText(w.txt, cx, 0));
  pass((w, cx) => { ctx.fillStyle = w.hi ? '#FFD43B' : '#FFFFFF'; ctx.fillText(w.txt, cx, 0); });
  ctx.restore();
}

// ── title card (playbook "Title-card cover", added to stick-story 2026-12-07): the hook question big in the top half
// for the first ~0.6 s. script.json "title_card": "LOST IN THE | *WOODS?"  ("|" = new line, "*" = the ONE yellow word)
export const TITLE = { text: null, hold: 0.6, fade: 0.15, end: 0, y: 470, size: 160 };
export function setTitle(text) { TITLE.text = text || null; TITLE.end = text ? TITLE.hold + TITLE.fade : 0; }
export function drawTitleCard(t) {
  if (!TITLE.text || t >= TITLE.end) return;
  const a = 1 - seg(t, TITLE.hold, TITLE.end), rows = TITLE.text.split('|').map((r) => r.trim().split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })));
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, TITLE.y - 380, 0, TITLE.y + 380); g.addColorStop(0, 'rgba(10,8,6,0)'); g.addColorStop(0.5, 'rgba(10,8,6,0.32)'); g.addColorStop(1, 'rgba(10,8,6,0)');
  ctx.fillStyle = g; ctx.fillRect(0, TITLE.y - 380, 1080, 760);
  const lh = TITLE.size * 1.12, y0 = TITLE.y - (rows.length - 1) * lh / 2;
  rows.forEach((r, i) => channelCaption(r, 540, y0 + i * lh, 1 + 0.04 * (1 - a), TITLE.size, 980));
  ctx.restore();
}
