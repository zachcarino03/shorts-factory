// Paper Atlas: the COMPONENT ZOO. History told with paper cut-outs on aged parchment: every shape is cut paper
// (light edge + soft drop shadow), maps are stylized, routes are crimson, dates ride on gold ribbons.
import { ctx, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line } from './lib.js';

export const P = {
  parch: '#E9DCBC', parchDark: '#D6C39B', ink: '#3E2C1E', sepia: '#8A6A48', crimson: '#A8322D', gold: '#C8952F',
  sea: '#9DB4B0', seaDark: '#86A09B', land: '#DCC9A0', forest: '#7E8B5A', skin: '#E3B98F', edge: '#F7EFDC',
  royal: '#3D5A80', green: '#4F6D4A', wine: '#7A2E3A', stone: '#B9A98C', stoneDark: '#9C8C70', sky: '#E7D7AE',
};
const SERIF = 'Caladea';

// ═════════════════════════ CUT PAPER ═════════════════════════
/** draw a path as a piece of cut paper: soft shadow, light paper edge, then the fill. path() builds the path. */
export function cut(path, fill, { shadow = 1, edge = 6 } = {}) {
  ctx.save();
  if (shadow) { ctx.shadowColor = 'rgba(70,45,20,0.35)'; ctx.shadowBlur = 14 * shadow; ctx.shadowOffsetX = 6 * shadow; ctx.shadowOffsetY = 9 * shadow; path(); ctx.fillStyle = fill; ctx.fill(); }
  ctx.restore();
  if (edge) { path(); ctx.strokeStyle = P.edge; ctx.lineWidth = edge; ctx.lineJoin = 'round'; ctx.stroke(); }
  path(); ctx.fillStyle = fill; ctx.fill();
}
export const P_rr = (x, y, w, h, r) => () => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
export const P_circ = (x, y, r) => () => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
export const P_poly = (pts) => () => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); };

/** aged parchment page: base, blotches, fibres, darker edges */
export function parchment(seed = 0) {
  ctx.fillStyle = P.parch; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 14; i++) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); ctx.save(); ctx.translate(rnd(i + seed) * W, rnd(i + 30 + seed) * H); ctx.scale(160 + rnd(i + 5) * 260, 120 + rnd(i + 9) * 200); g.addColorStop(0, 'rgba(160,120,70,0.13)'); g.addColorStop(1, 'rgba(160,120,70,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore(); }
  ctx.strokeStyle = 'rgba(120,90,50,0.08)'; ctx.lineWidth = 2; for (let i = 0; i < 160; i++) { const x = rnd(i * 2 + seed) * W, y = rnd(i * 3 + seed) * H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + rnd(i) * 60, y + (rnd(i + 1) - 0.5) * 10); ctx.stroke(); }
  const g = ctx.createRadialGradient(540, 960, 500, 540, 960, 1250); g.addColorStop(0, 'rgba(90,60,30,0)'); g.addColorStop(1, 'rgba(90,60,30,0.38)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, H + 600);
}

// ═════════════════════════ MAPS ═════════════════════════
/** an invented coastline polygon around (cx, cy) */
export function landPts(cx, cy, rx, ry, seed, n = 90) { const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + 0.18 * Math.sin(3 * a + seed) + 0.1 * Math.sin(7 * a + seed * 2) + 0.05 * Math.sin(13 * a + seed * 3); pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return pts; }
/** a sea-and-land map page. o = { highlight: index of land to fill crimson-edged gold (0..2), route: 0..1, labels } */
export function map(o = {}) {
  parchment(o.seed || 3);
  ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = P.sea; ctx.fillRect(60, 160, 960, 1300); ctx.restore();
  ctx.strokeStyle = 'rgba(62,44,30,0.18)'; ctx.lineWidth = 2; for (let x = 60; x <= 1020; x += 120) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 1460); ctx.stroke(); } for (let y = 160; y <= 1460; y += 130) { ctx.beginPath(); ctx.moveTo(60, y); ctx.lineTo(1020, y); ctx.stroke(); }
  const lands = [landPts(330, 520, 260, 300, 1.3), landPts(770, 1090, 230, 260, 4.1), landPts(820, 400, 120, 110, 2.2)];
  lands.forEach((pts, i) => cut(P_poly(pts), i === o.highlight ? P.gold : P.land, { shadow: 0.8, edge: 5 }));
  if (o.highlight != null) { P_poly(lands[o.highlight])(); ctx.strokeStyle = P.crimson; ctx.lineWidth = 8; ctx.stroke(); }
  ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.strokeRect(60, 160, 960, 1300);
  compass(900, 1340, 0.55);
  const route = [[420, 640], [560, 820], [640, 960], [720, 1040]];
  if (o.route) dashedRoute(route, o.route);
  const L = o.labels || [['OLD PORT', 420, 640], ['NEW HARBOR', 720, 1040]];
  L.forEach(([t, x, y]) => { circle(x, y, 12, P.ink); label(t, x, y - 40, 34); });
  return { route };
}
/** crimson dashed route through pts; p 0..1 draws it on; returns the head point [x, y, angle] */
export function dashedRoute(pts, p = 1) {
  const seglen = []; let tot = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(l); tot += l; }
  let left = tot * clamp(p); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); let head = [...pts[0], 0];
  for (let i = 1; i < pts.length && left > 0; i++) { const k = Math.min(1, left / seglen[i - 1]); const x = lerp(pts[i - 1][0], pts[i][0], k), y = lerp(pts[i - 1][1], pts[i][1], k); ctx.lineTo(x, y); head = [x, y, Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])]; left -= seglen[i - 1]; }
  ctx.setLineDash([22, 16]); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
  return head;
}
export function compass(x, y, s) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 110, 'rgba(233,220,188,0.9)'); ctx.strokeStyle = P.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, 110, 0, TAU); ctx.stroke(); for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -100); ctx.lineTo(18, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fillStyle = i ? P.ink : P.crimson; ctx.fill(); ctx.restore(); } ctx.font = `700 40px ${SERIF}`; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText('N', 0, -120); ctx.restore(); }
/** ink map label (small caps serif) */
export function label(text, x, y, size = 36, color = P.ink) { ctx.font = `700 ${size}px ${SERIF}`; ctx.letterSpacing = '4px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(text, x, y); ctx.letterSpacing = '0px'; }

// ═════════════════════════ PEOPLE: paper cut-outs ═════════════════════════
/** a paper figure standing on (x, y). o = { h (default 640), dir, role: 'king'|'queen'|'sailor'|'scholar'|'guard'|'merchant'|'worker', walk, arm (deg raise of front arm) } */
export function figure(o) {
  const h = o.h || 640, d = o.dir || 1, s = h / 640, wk = o.walk != null ? Math.sin(o.walk) : 0;
  const R = { king: [P.wine, P.gold], queen: [P.royal, P.gold], sailor: [P.royal, P.ink], scholar: [P.green, P.ink], guard: [P.sepia, P.stoneDark], soldier: ['#7C7448', '#4E4A2E'], merchant: [P.wine, P.ink], worker: [P.sepia, P.ink] }[o.role || 'merchant'];
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s * d, s);
  const robe = o.role === 'king' || o.role === 'queen' || o.role === 'scholar';
  // legs
  if (!robe) for (const k of [-1, 1]) cut(P_poly([[k * 22 - 18, -250], [k * 22 + 18, -250], [k * 22 + 16 + k * wk * 30, 0], [k * 22 - 16 + k * wk * 30, 0]]), P.ink, { shadow: 0.6, edge: 4 });
  // back arm
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(-30, -440); ctx.rotate(rad(10 - wk * 18)); ctx.roundRect(-20, 0, 40, 220, 20); ctx.restore(); }, R[0], { shadow: 0.5, edge: 4 });
  // body
  if (robe) cut(P_poly([[-70, -470], [70, -470], [120, 0], [-120, 0]]), R[0]);
  else cut(P_rr(-75, -470, 150, 240, 40), R[0]);
  rr(-75, -260, 150, 22, 6); ctx.fillStyle = R[1]; ctx.fill();                               // belt / trim
  // head
  cut(P_circ(0, -540, 66), P.skin);
  hat(o.role || 'merchant');
  // front arm (raise with o.arm)
  cut(() => { ctx.beginPath(); ctx.save(); ctx.translate(30, -440); ctx.rotate(rad(-(o.arm || 0) - 10 + wk * 18)); ctx.roundRect(-20, 0, 40, 220, 20); ctx.restore(); }, R[0], { shadow: 0.5, edge: 4 });
  ctx.restore();
}
const rad = (dd) => dd * Math.PI / 180;
function hat(role) {
  if (role === 'king' || role === 'queen') cut(P_poly([[-60, -585], [-70, -665], [-35, -620], [0, -680], [35, -620], [70, -665], [60, -585]]), P.gold, { shadow: 0.5, edge: 4 });
  if (role === 'sailor') cut(P_poly([[-95, -590], [0, -660], [95, -590], [0, -605]]), P.ink, { shadow: 0.5, edge: 4 });
  if (role === 'guard') cut(() => { ctx.beginPath(); ctx.arc(0, -560, 76, Math.PI, TAU); ctx.lineTo(90, -555); ctx.lineTo(-90, -555); ctx.closePath(); }, P.stoneDark, { shadow: 0.5, edge: 4 });
  if (role === 'merchant') { cut(P_rr(-48, -680, 96, 90, 8), P.ink, { shadow: 0.5, edge: 4 }); cut(P_rr(-82, -598, 164, 18, 9), P.ink, { shadow: 0, edge: 4 }); }
  if (role === 'scholar') cut(P_rr(-70, -625, 140, 40, 12), P.ink, { shadow: 0.5, edge: 4 });
  if (role === 'soldier') { cut(() => { ctx.beginPath(); ctx.ellipse(0, -590, 120, 26, 0, 0, TAU); }, '#8A7650', { shadow: 0.5, edge: 4 }); cut(() => { ctx.beginPath(); ctx.arc(0, -592, 60, Math.PI, TAU); ctx.closePath(); }, '#8A7650', { shadow: 0.3, edge: 4 }); cut(P_poly([[-120, -600], [-70, -660], [-40, -600]]), '#8A7650', { shadow: 0.3, edge: 3 }); rr(-62, -606, 124, 14, 4); ctx.fillStyle = P.ink; ctx.fill(); }
  if (role === 'worker') cut(() => { ctx.beginPath(); ctx.arc(0, -575, 70, Math.PI, TAU); ctx.closePath(); }, P.sepia, { shadow: 0.5, edge: 4 });
}

// ═════════════════════════ PLACES ═════════════════════════
/** stone hall with arches, crimson banners and a throne */
export function hall() {
  parchment(7); const fl = 1380;
  cut(P_rr(-40, 200, 1160, fl - 160, 0), P.stone, { shadow: 0, edge: 0 });
  for (const x of [120, 540, 960]) cut(() => { ctx.beginPath(); ctx.moveTo(x - 150, fl); ctx.lineTo(x - 150, 620); ctx.arc(x, 620, 150, Math.PI, TAU); ctx.lineTo(x + 150, fl); ctx.closePath(); }, P.stoneDark, { shadow: 0, edge: 0 });
  for (const x of [330, 750]) cut(P_poly([[x - 70, 260], [x + 70, 260], [x + 70, 820], [x, 760], [x - 70, 820]]), P.crimson);
  cut(P_rr(-40, fl, 1160, 600, 0), P.sepia, { shadow: 0, edge: 0 }); cut(P_rr(330, fl, 420, 600, 0), P.wine, { shadow: 0, edge: 0 });
  cut(P_rr(440, 900, 200, 420, 20), P.wine); cut(P_rr(420, 1180, 240, 60, 14), P.gold); cut(P_poly([[470, 900], [540, 820], [610, 900]]), P.gold);
}
/** harbor: layered paper waves, a ship, a pier */
export function harbor(t = 0, shipX = 600) {
  parchment(11); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1300);
  cut(P_circ(820, 420, 90), '#EFC66A', { shadow: 0.4, edge: 5 });
  for (let i = 0; i < 4; i++) { const y = 1000 + i * 150; cut(() => { ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, y); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.012 + t * 1.5 + i) * 24); ctx.lineTo(W + 300, H + 300); ctx.closePath(); }, i % 2 ? P.seaDark : P.sea, { shadow: 0.7, edge: 5 }); if (i === 1) ship(shipX, 1080 + Math.sin(t * 2) * 10, 1, Math.sin(t * 1.6) * 0.04); }
  cut(P_rr(-40, 1250, 300, 40, 6), P.sepia); for (const x of [0, 120, 230]) cut(P_rr(x, 1250, 26, 300, 4), P.sepia);
}
export function ship(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  cut(P_poly([[-260, -60], [260, -60], [200, 50], [-200, 50]]), P.sepia);
  cut(P_rr(-10, -480, 20, 430, 6), P.ink, { shadow: 0.5, edge: 3 });
  cut(P_poly([[-200, -420], [180, -420], [150, -110], [-170, -110]]), P.edge);
  cut(P_poly([[10, -500], [110, -470], [10, -440]]), P.crimson, { shadow: 0.3, edge: 3 });
  ctx.restore();
}

// ═════════════════════════ GRAPHICS ═════════════════════════
/** gold date ribbon. sc = pop scale */
export function ribbon(text, x, y, sc = 1, size = 110) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`;
  const w = ctx.measureText(text).width + size * 1.2, h = size * 1.35;
  for (const s of [-1, 1]) cut(P_poly([[s * w / 2, -h / 2 + 30], [s * (w / 2 + 110), -h / 2 + 30], [s * (w / 2 + 70), 30], [s * (w / 2 + 110), h / 2 + 30], [s * w / 2, h / 2 + 30]]), '#A87A22', { shadow: 0.6, edge: 4 });
  cut(P_rr(-w / 2, -h / 2, w, h, 6), P.gold); ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  ctx.restore();
}
/** red wax seal with an initial */
export function seal(x, y, s = 1, letter = 'R') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, r = 90 + Math.sin(a * 9) * 7; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); }, P.crimson, { shadow: 0.7, edge: 0 }); ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.strokeStyle = '#7E2420'; ctx.lineWidth = 6; ctx.stroke(); ctx.font = `700 80px ${SERIF}`; ctx.fillStyle = '#7E2420'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, 0, 6); ctx.restore(); }
/** horizontal timeline with years; p 0..1 moves the marker; active = index of the highlighted year */
export function timeline(years, x, y, w, p = 0, active = -1) {
  line([[x, y], [x + w, y]], P.ink, 8);
  years.forEach((yr, i) => { const tx = x + w * i / (years.length - 1); circle(tx, y, i === active ? 22 : 14, i === active ? P.crimson : P.ink); label(String(yr), tx, y + 60, 40, i === active ? P.crimson : P.ink); });
  const mx = x + w * clamp(p); cut(P_poly([[mx, y - 26], [mx - 26, y - 70], [mx + 26, y - 70]]), P.crimson, { shadow: 0.5, edge: 4 });
}
/** a pinned paper slip with a few words (for names, places, numbers) */
export function slip(text, x, y, sc = 1, rot = -0.03, size = 54) { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `700 ${size}px ${SERIF}`; const w = ctx.measureText(text).width + 70; cut(P_rr(-w / 2, -size * 0.8, w, size * 1.6, 4), P.edge); ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); circle(0, -size * 0.8 + 6, 10, P.crimson); ctx.restore(); }

// ═════════════════════════ CAPTION LOOK ═════════════════════════
export const CAPLOOK = { font: `700 88px ${SERIF}`, y: 1640, maxW: 940, fg: P.ink, hi: P.crimson };
/** caption on a torn paper strip */
export function captionStrip(words, x, y, sc = 1, look = CAPLOOK) {
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = look.font; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const sp = 24, ws = words.map((w) => ctx.measureText(w.txt).width), tw = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1), hw = tw / 2 + 50;
  const fit = Math.min(1, (look.maxW || 960) / (tw + 100)); ctx.scale(fit, fit);
  cut(() => { ctx.beginPath(); ctx.moveTo(-hw, -70); for (let x = -hw; x <= hw; x += 24) ctx.lineTo(x, -70 + (rnd(x) - 0.5) * 12); for (let x = hw; x >= -hw; x -= 24) ctx.lineTo(x, 70 + (rnd(x + 7) - 0.5) * 12); ctx.closePath(); }, '#F3E9D2', { shadow: 0.8, edge: 0 });
  let cx = -tw / 2; words.forEach((w, i) => { ctx.fillStyle = w.hi ? look.hi : look.fg; ctx.fillText(w.txt, cx, 6); cx += ws[i] + sp; });
  ctx.restore();
}


// ═════════════════════════ ANIMALS + MACHINES (added 2026-12-03, emu-war) ═════════════════════════
/** a paper emu standing on (x, y) (feet), h = height (default 420), o = { dir, walk (phase), run (0..1 lean), peck (0..1), crown } */
export function emu(x, y, h = 420, o = {}) {
  const s = h / 420, d = o.dir || 1, wk = o.walk || 0, run = o.run || 0, pk = o.peck || 0;
  const body = '#4A3A2C', dark = '#33271D', neck = '#7D8FA0', leg = '#6E6250';
  ctx.save(); ctx.translate(x, y); ctx.scale(s * d, s);
  const bob = Math.abs(Math.sin(wk)) * (8 + 18 * run);
  // legs (backward knees): thigh hidden in plumage, shin forward, foot
  for (const k of [0, 1]) {
    const a = Math.sin(wk + k * Math.PI) * (0.35 + 0.5 * run);
    const hip = [-10 + k * 16, -230 + bob], knee = [hip[0] + Math.sin(a) * 60 - 18, -120 + bob * 0.5], foot = [knee[0] + Math.sin(a) * 70 + 12, -Math.max(0, Math.cos(wk + k * Math.PI)) * 30 * run];
    ctx.strokeStyle = k ? dark : leg; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(...hip); ctx.lineTo(...knee); ctx.lineTo(...foot); ctx.stroke();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(foot[0] - 14, foot[1]); ctx.lineTo(foot[0] + 34, foot[1]); ctx.moveTo(foot[0], foot[1]); ctx.lineTo(foot[0] + 26, foot[1] - 14); ctx.stroke();
  }
  // shaggy body: an egg with a fringe of feather points
  const lean = -0.12 - 0.25 * run;
  ctx.save(); ctx.translate(0, -270 + bob); ctx.rotate(lean);
  cut(() => { ctx.beginPath(); for (let i = 0; i <= 36; i++) { const a = i / 36 * TAU, r = (i % 2 ? 1 : 1.1); const ex = Math.cos(a) * 125 * r, ey = Math.sin(a) * 82 * r + (Math.sin(a) > 0 ? 18 : 0); ctx.lineTo(ex - (Math.cos(a) < -0.6 ? 25 : 0), ey); } ctx.closePath(); }, body, { shadow: 0.7, edge: 4 });
  ctx.strokeStyle = 'rgba(20,14,8,0.45)'; ctx.lineWidth = 4; for (let i = 0; i < 9; i++) { const fx = -90 + i * 22; ctx.beginPath(); ctx.moveTo(fx, -30 + (i % 3) * 14); ctx.quadraticCurveTo(fx - 14, 10, fx - 30, 50 + (i % 2) * 10); ctx.stroke(); }
  // neck + head
  const nb = [90, -40], ang = lerp(-1.35, 0.45, pk) - run * 0.35, nl = 190;
  const hx = nb[0] + Math.cos(ang) * nl, hy = nb[1] + Math.sin(ang) * nl;
  ctx.strokeStyle = '#5D4A38'; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...nb); ctx.quadraticCurveTo(nb[0] + 40, nb[1] - 60 * (1 - pk), hx, hy); ctx.stroke();
  ctx.strokeStyle = neck; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(nb[0] + 10, nb[1] - 20); ctx.quadraticCurveTo(nb[0] + 40, nb[1] - 60 * (1 - pk), hx, hy); ctx.stroke();
  ctx.save(); ctx.translate(hx, hy); ctx.rotate(ang + Math.PI / 2 * 0.9);
  cut(() => { ctx.beginPath(); ctx.ellipse(0, 0, 40, 32, 0, 0, TAU); }, '#5D4A38', { shadow: 0.4, edge: 3 });
  cut(P_poly([[28, -12], [78, 2], [28, 14]]), '#2E241A', { shadow: 0.2, edge: 2 });
  circle(10, -8, 9, '#F2E6C8'); circle(12, -8, 5, '#1A120B');
  if (o.crown) { ctx.rotate(-(ang + Math.PI / 2 * 0.9)); cut(P_poly([[-34, -26], [-40, -80], [-16, -54], [0, -92], [16, -54], [40, -80], [34, -26]]), P.gold, { shadow: 0.5, edge: 3 }); }
  ctx.restore();
  ctx.restore(); ctx.restore();
}
/** a 1930s Lewis gun on its bipod, muzzle pointing right; x, y = the bipod feet */
export function lewisGun(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
  ctx.strokeStyle = P.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(90, -110); ctx.lineTo(50, 0); ctx.moveTo(90, -110); ctx.lineTo(130, 0); ctx.stroke();
  cut(P_rr(-40, -150, 300, 56, 18), '#4B4F3C', { shadow: 0.7, edge: 4 });           // cooling shroud
  for (let i = 0; i < 9; i++) { rr(-20 + i * 30, -146, 8, 48, 3); ctx.fillStyle = 'rgba(20,20,12,0.35)'; ctx.fill(); }
  cut(P_rr(250, -136, 70, 28, 8), '#3A3D2E', { shadow: 0.4, edge: 3 });             // muzzle
  cut(P_rr(-200, -150, 170, 48, 10), '#3A3D2E', { shadow: 0.6, edge: 4 });         // receiver
  cut(P_poly([[-200, -130], [-330, -110], [-340, -60], [-300, -60], [-200, -102]]), '#7A5434', { shadow: 0.6, edge: 4 }); // wooden stock
  cut(P_poly([[-120, -104], [-90, -104], [-104, -40], [-130, -44]]), '#7A5434', { shadow: 0.5, edge: 3 });           // grip
  cut(() => { ctx.beginPath(); ctx.ellipse(-110, -172, 105, 26, 0, 0, TAU); }, '#55593F', { shadow: 0.6, edge: 4 });  // pan magazine
  ctx.restore();
}
/** a 1930s flat-bed army truck, facing right; x, y = ground under the middle; bounce in px; load(x0, ytop) draws cargo */
export function truck(x, y, s = 1, t = 0, bounce = 0, load = null) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(t * 22) * bounce, tilt = Math.sin(t * 17) * bounce * 0.004;
  for (const wx of [-190, 170]) { cut(P_circ(wx, -62, 62), '#2B231B', { shadow: 0.6, edge: 4 }); circle(wx, -62, 26, P.stoneDark); for (let i = 0; i < 5; i++) { const a = t * 14 + i * TAU / 5; circle(wx + Math.cos(a) * 16, -62 + Math.sin(a) * 16, 5, P.ink); } }
  ctx.save(); ctx.translate(0, b); ctx.rotate(tilt);
  cut(P_rr(-320, -170, 440, 40, 6), '#5F6440', { shadow: 0.6, edge: 4 });          // flat bed
  for (const fx of [-310, -230, -150, -70, 10, 90]) { rr(fx, -230, 10, 60, 3); ctx.fillStyle = '#5F6440'; ctx.fill(); }
  rr(-320, -236, 440, 12, 4); ctx.fillStyle = '#4A4F32'; ctx.fill();
  if (load) load(-100, -170);
  cut(P_rr(120, -330, 150, 200, 14), '#6D7249', { shadow: 0.7, edge: 4 });         // cab
  cut(P_rr(150, -305, 90, 70, 8), '#C9D6D0', { shadow: 0, edge: 3 });
  cut(P_poly([[270, -230], [370, -220], [380, -130], [270, -130]]), '#6D7249', { shadow: 0.6, edge: 4 }); // bonnet
  for (const wx of [-190, 170]) cut(() => { ctx.beginPath(); ctx.arc(wx, -112, 82, Math.PI, TAU); ctx.closePath(); }, '#4A4F32', { shadow: 0.4, edge: 3 });
  circle(372, -190, 14, '#F2D488');
  ctx.restore(); ctx.restore();
}
/** wheat: rows of gold stalks swaying (from y0 down to y1) */
export function wheat(y0, y1, t = 0, seed = 0, flat = null) {
  for (let r = 0; r < 4; r++) { const y = lerp(y0, y1, r / 3), hh = 70 + r * 30;
    ctx.strokeStyle = r % 2 ? '#C8952F' : '#D9AE4E'; ctx.lineWidth = 6 + r * 2; ctx.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = -60 + i * 46 + rnd(i + r * 30 + seed) * 30; if (flat && flat(x, y)) continue; const sw = Math.sin(t * 2 + i * 0.6 + r) * 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw * 0.5, y - hh * 0.6, x + sw, y - hh); ctx.stroke();
      ell(x + sw, y - hh - 10, 7 + r * 2, 20 + r * 4, r % 2 ? '#B9862A' : '#E3BC5C', sw * 0.01); } }
}
