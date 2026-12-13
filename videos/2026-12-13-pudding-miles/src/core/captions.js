// Captions: 1-3 words at a time (the *marked word in yellow, the channel look) (short words ride along with the next: "a single", "the whole"), white heavy sans with
// a black outline and a soft drop shadow, centre of the screen. No colour highlight. Words keep their punctuation.
// A script line may set "caps": "He bet | his life | savings" to choose the chunks; otherwise they're made automatically.
import { ctx, clamp, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1340, size: 88, maxW: 960 };
let caps = [];
const SHORT = /^(a|an|the|to|of|in|on|at|by|and|but|or|so|is|it|he|she|we|i|his|her|my|no|up|for|was)$/i;

function autoChunks(ws) {
  const out = [];
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], n = ws[i + 1], bare = w.replace(/[^A-Za-z']/g, '');
    if (n && SHORT.test(bare) && !/[,.!?;:]$/.test(w) && (w + n).length <= 11) { out.push([i, i + 1]); i++; } else out.push([i, i]);
  }
  return out;
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const ws = lineWords(i); if (!ws.length) return;
    const textWords = ln.text.split(/\s+/).filter(Boolean);
    const spoken = ws.length === textWords.length ? textWords : ws.map((w) => w.w);
    if (ln.caps) {
      const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
      let from = 0;
      ln.caps.split('|').map((c) => c.trim()).filter(Boolean).forEach((c, j) => {
        const first = nm(c.split(/\s+/)[0]);
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && nm(w.w) === first);
        if (idx < 0) idx = Math.min(ws.length - 1, from + 1);
        from = idx; caps.push({ line: i, s: ws[idx].s - 0.03, text: c.replace(/\*/g, ''), raw: c });
      });
    } else autoChunks(spoken).forEach(([a, b]) => caps.push({ line: i, s: ws[a].s - 0.03, text: spoken.slice(a, b + 1).join(' ') }));
  });
  caps.forEach((c, k) => { const next = caps[k + 1], lineEnd = T.lines[c.line].end; c.e = next ? (next.s - lineEnd > 0.6 && next.line !== c.line ? lineEnd + 0.25 : next.s) : T.dur; });
  return caps;
}
export const captionList = () => caps.map((c) => ({ ...c, words: (c.raw || c.text).split(/\s+/).map((w) => ({ txt: w.replace(/\*/g, ''), hi: w.startsWith('*') })) }));

/** draw one caption text at x, y (also used by the style sheet) */
// channel look: the word marked *like this in the script's caps is drawn yellow (one per caption)
export const YELLOW = '#FFD43B';
export function captionText(text, x = 540, y = CAP.y, sc = 1, raw = null) {
  const size = CAP.size;
  if (raw && raw.includes('*')) return captionRich(raw, x, y, sc);
  ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px';
  const fit = Math.min(1, CAP.maxW / ctx.measureText(text).width);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(text, 3, 9);
  ctx.lineWidth = 15; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = '#FFFFFF'; ctx.fillText(text, 0, 0);
  ctx.restore();
}
export function drawCaption(t) {
  if (t < TITLE.end) return;                         // the title card owns the opening
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s; captionText(c.text, 540, CAP.y, lt < 0.1 ? lerp(0.86, 1, eob(seg(lt, 0, 0.1))) : 1, c.raw);
}

function captionRich(raw, x, y, sc) {
  const ws = raw.split(/\s+/).filter(Boolean).map((w) => ({ txt: w.replace(/\*/g, ''), hi: w.startsWith('*') }));
  ctx.save(); ctx.font = `900 ${CAP.size}px Inter`; ctx.letterSpacing = '0px';
  const sp = ctx.measureText(' ').width; ws.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const tot = ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1), fit = Math.min(1, CAP.maxW / tot);
  ctx.translate(x, y); ctx.scale(sc * fit, sc * fit); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const pass = (fn) => { let cx = -tot / 2; ws.forEach((w) => { fn(w, cx); cx += w.w + sp; }); };
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; pass((w, cx) => ctx.fillText(w.txt, cx + 3, 9));
  ctx.lineWidth = 15; ctx.strokeStyle = '#0B0B10'; pass((w, cx) => ctx.strokeText(w.txt, cx, 0));
  pass((w, cx) => { ctx.fillStyle = w.hi ? YELLOW : '#FFFFFF'; ctx.fillText(w.txt, cx, 0); });
  ctx.restore();
}

// ── title card (playbook "Title-card cover"): the hook question big in the top half for the first ~0.6 s ──
// script.json "title_card": "WHAT IF YOUR | *SHADOW QUIT?"  ("|" = new line, "*" = the ONE yellow word). Frame 0 = the cover.
// Same look as the captions (white Inter Black, black edge, soft shadow) on a soft dark band so it reads over any set.
export const TITLE = { text: null, hold: 0.6, fade: 0.15, end: 0, y: 520, size: 132 };
export function setTitle(text) { TITLE.text = text || null; TITLE.end = text ? TITLE.hold + TITLE.fade : 0; }
export function drawTitleCard(t) {
  if (!TITLE.text || t >= TITLE.end) return;
  const a = 1 - seg(t, TITLE.hold, TITLE.end), size = TITLE.size, sp = size * 0.26, lh = size * 1.12;
  const rows = TITLE.text.split('|').map((r) => r.trim().split(/\s+/).map((w) => ({ txt: w.replace('*', ''), hi: w.startsWith('*') })));
  ctx.save(); ctx.globalAlpha = a;
  const y0 = TITLE.y - (rows.length - 1) * lh / 2;
  const band = ctx.createLinearGradient(0, y0 - lh, 0, y0 + (rows.length - 1) * lh + lh);
  band.addColorStop(0, 'rgba(11,11,16,0)'); band.addColorStop(0.25, 'rgba(11,11,16,0.32)'); band.addColorStop(0.75, 'rgba(11,11,16,0.32)'); band.addColorStop(1, 'rgba(11,11,16,0)');
  ctx.fillStyle = band; ctx.fillRect(0, y0 - lh, 1080, (rows.length - 1) * lh + 2 * lh);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  rows.forEach((ws, i) => {
    ws.forEach((w) => (w.w = ctx.measureText(w.txt).width));
    const tot = ws.reduce((s, w) => s + w.w, 0) + sp * (ws.length - 1), fit = Math.min(1, 980 / tot);
    ctx.save(); ctx.translate(540, y0 + i * lh); ctx.scale(fit, fit);
    let x = -tot / 2;
    for (const w of ws) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(w.txt, x + 4, 12);
      ctx.lineWidth = 22; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(w.txt, x, 0);
      ctx.fillStyle = w.hi ? YELLOW : '#FFFFFF'; ctx.fillText(w.txt, x, 0); x += w.w + sp;
    }
    ctx.restore();
  });
  ctx.restore();
}
