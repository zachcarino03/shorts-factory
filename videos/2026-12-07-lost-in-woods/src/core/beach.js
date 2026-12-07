// Stick Story: the BEACH SET. Three views of one beach (same palette all video) + swimmers + arrows.
//   beachMap   top-down map: sand, breaking waves, an optional rip channel with seaward-moving foam
//   seaSide    eye level, in the water: sky, sun, a distant shore you can shrink away; seaFront() covers what's underwater
//   beachView  standing on the sand looking out: breakers in perspective, optional calm dark rip gap
//   swimTop / swimmerSide / treader  the stick hero in the water (eyes still do the acting)
import { ctx, W, H, lerp, clamp, rnd, rr, circle, ell, line, TAU } from './lib.js';
import { P, person, bigHead } from './kit.js';

export const B = {
  deep: '#2C6894', mid: '#3F8DBE', shallow: '#6CC0DD', rip: '#1F4C6E', foam: '#F4FAFC',
  sand: '#EBD3A2', wetSand: '#D5B884', skyTop: '#7FBCE0', sky: '#BFE3F2', sun: '#FFE08A',
};

// ---------- arrows ----------
/** polyline arrow through pts, drawn up to prog (0..1 of its length), arrowhead at the tip */
export function pathArrow(pts, color, w, prog = 1, dash = null) {
  if (prog <= 0) return;
  const seglen = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seglen.push(l); tot += l; }
  let left = tot * clamp(prog); const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    const l = seglen[i - 1], f = Math.min(1, left / l);
    out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); left -= l;
  }
  if (out.length < 2) return;
  ctx.save(); if (dash) ctx.setLineDash(dash);
  const tip = out[out.length - 1], pre = out[out.length - 2], a = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
  const back = [tip[0] - Math.cos(a) * w * 1.2, tip[1] - Math.sin(a) * w * 1.2];
  line([...out.slice(0, -1), back], color, w); ctx.restore();
  ctx.save(); ctx.translate(tip[0], tip[1]); ctx.rotate(a); ctx.beginPath();
  ctx.moveTo(w * 1.1, 0); ctx.lineTo(-w * 1.5, -w * 1.5); ctx.lineTo(-w * 1.5, w * 1.5); ctx.closePath();
  ctx.fillStyle = color; ctx.lineJoin = 'round'; ctx.lineWidth = w * 0.4; ctx.strokeStyle = color; ctx.fill(); ctx.stroke(); ctx.restore();
}
/** a smooth sampled curve (quadratic) as points, for pathArrow */
export function curve(a, c, b, n = 24) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; }

// ---------- top-down map ----------
function foamBand(y, a, rx, gw, k, t, amp = 14, wid = 30) {
  if (a <= 0.02) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const [x0, x1] of [[-320, rx - gw / 2], [rx + gw / 2, W + 320]]) {
    if (x1 - x0 < 10) continue;
    const pts = []; for (let x = x0; x <= x1; x += 18) pts.push([x, y + Math.sin(x / 70 + k * 1.7 + t * 1.5) * amp]);
    pts.push([x1, y + Math.sin(x1 / 70 + k * 1.7 + t * 1.5) * amp]);
    line(pts, 'rgba(255,255,255,0.35)', wid * 2.2); line(pts, B.foam, wid);
  }
  ctx.restore();
}
/** top-down beach. o = { t, ripX, gap (channel width at the breakers), shoreY, rip (0..1 how visible the rip is), flow (0..1 foam streaks) } */
export function beachMap(o = {}) {
  const t = o.t || 0, rx = o.ripX ?? 540, gw = o.gap ?? 230, sy = o.shoreY ?? 1250, rip = o.rip ?? 0, flow = o.flow ?? rip;
  const g = ctx.createLinearGradient(0, -300, 0, sy); g.addColorStop(0, B.deep); g.addColorStop(0.6, B.mid); g.addColorStop(1, B.shallow);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, sy + 400);
  // gentle surface sparkle
  for (let i = 0; i < 26; i++) { const x = rnd(i) * (W + 200) - 100, y = rnd(i + 40) * (sy - 200) - 100 + Math.sin(t + i) * 8; line([[x, y], [x + 40, y]], 'rgba(255,255,255,0.18)', 6); }
  // the rip: a darker channel through the gap that fans into a head beyond the breakers
  if (rip > 0) {
    ctx.save(); ctx.globalAlpha = 0.8 * rip; ctx.beginPath();
    ctx.moveTo(rx - gw * 0.62, sy + 30);
    ctx.bezierCurveTo(rx - gw * 0.42, sy - 260, rx - gw * 0.5, 640, rx - gw * 0.55, 470);
    ctx.bezierCurveTo(rx - gw * 1.5, 380, rx - gw * 1.05, 150, rx, 140);
    ctx.bezierCurveTo(rx + gw * 1.05, 150, rx + gw * 1.5, 380, rx + gw * 0.55, 470);
    ctx.bezierCurveTo(rx + gw * 0.5, 640, rx + gw * 0.42, sy - 260, rx + gw * 0.62, sy + 30);
    ctx.closePath(); ctx.fillStyle = B.rip; ctx.fill(); ctx.restore();
  }
  // breakers rolling toward the shore; no breakers in the rip gap (that's why it looks calm)
  for (let k = 0; k < 4; k++) { const ph = (t * 0.28 + k / 4) % 1, y = lerp(520, sy - 90, ph); foamBand(y, Math.sin(ph * Math.PI) * 0.95, rx, rip > 0 || o.gapAlways ? gw * (0.8 + 0.2 * ph) : 0, k, t); }
  // seaward foam streaks inside the channel
  if (flow > 0) for (let i = 0; i < 14; i++) {
    const p = (t * 0.42 + i / 14) % 1, y = lerp(sy - 30, 200, p), spread = y < 520 ? (520 - y) / 320 : 0;
    const x = rx + (rnd(i) - 0.5) * gw * (0.55 + spread * 1.4);
    ctx.save(); ctx.globalAlpha = flow * Math.sin(p * Math.PI) * 0.85; line([[x, y + 34], [x, y]], B.foam, 9); ctx.restore();
  }
  // shore: wet sand, swash line, dry sand
  const sh = (x) => sy + Math.sin(x / 95 + t * 1.2) * 12;
  ctx.beginPath(); ctx.moveTo(-300, sh(-300)); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, sh(x)); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = B.wetSand; ctx.fill();
  const pts = []; for (let x = -300; x <= W + 300; x += 20) pts.push([x, sh(x)]); line(pts, B.foam, 14);
  ctx.beginPath(); ctx.moveTo(-300, sy + 80); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, sy + 80 + Math.sin(x / 140) * 10); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = B.sand; ctx.fill();
  if (o.props !== false) { umbrellaTop(170, sy + 260, 1); towel(330, sy + 300, '#E2574C'); umbrellaTop(910, sy + 230, 0.85, '#6DB36A'); towel(760, sy + 290, '#3F8DBE'); }
}
export function umbrellaTop(x, y, s = 1, col = P.red) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ell(14, 18, 96, 90, 'rgba(0,0,0,0.12)');
  for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 92, i * TAU / 8, (i + 1) * TAU / 8); ctx.closePath(); ctx.fillStyle = i % 2 ? P.white : col; ctx.fill(); }
  circle(0, 0, 10, P.ink); ctx.restore();
}
export function towel(x, y, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); rr(-60, -100, 120, 200, 10); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-60, -60, 120, 16); ctx.fillRect(-60, 44, 120, 16); ctx.restore(); }

/** a swimmer seen from above: head with acting eyes, arms stroking (ph = stroke phase), splash ring */
export function swimTop(x, y, s = 1, o = {}) {
  const ph = o.ph || 0, r = 46 * s, fwd = o.fwd ?? -Math.PI / 2;      // fwd = direction the swimmer faces (radians)
  ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(x, y, r * 2.1, r * 1.7, fwd, 0, TAU); ctx.strokeStyle = B.foam; ctx.lineWidth = 8 * s; ctx.stroke(); ctx.restore();
  for (const side of [-1, 1]) {
    const a = fwd + side * (Math.PI / 2) - side * (0.5 + 0.9 * (0.5 + 0.5 * Math.sin(ph + (side > 0 ? 0 : Math.PI))));
    const sx = x + Math.cos(fwd + side * Math.PI / 2) * r * 0.9, sy2 = y + Math.sin(fwd + side * Math.PI / 2) * r * 0.9;
    const hx = sx + Math.cos(a) * r * 1.7, hy = sy2 + Math.sin(a) * r * 1.7;
    line([[sx, sy2], [hx, hy]], P.ink, 13 * s); circle(hx, hy, 9 * s, P.ink);
    if (o.splash !== false) { ctx.save(); ctx.globalAlpha = 0.7; for (let k = 0; k < 3; k++) circle(hx + Math.cos(k * 2.1 + ph) * 16 * s, hy + Math.sin(k * 2.1 + ph) * 16 * s, 5 * s, B.foam); ctx.restore(); }
  }
  bigHead(x, y, r, { mood: o.mood || 'calm', look: o.look || [0, -0.6], blink: o.blink || 0 });
}

// ---------- eye level, in the water ----------
/** o = { t, hz (horizon y), shore: scale of the distant beach (0 = gone), shoreX } */
export function seaSide(o = {}) {
  const t = o.t || 0, hz = o.hz ?? 640, sc = o.shore ?? 1, sx = o.shoreX ?? 330;
  const g = ctx.createLinearGradient(0, -300, 0, hz); g.addColorStop(0, B.skyTop); g.addColorStop(1, B.sky); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, hz + 300);
  circle(860, 240, 70, B.sun); ctx.save(); ctx.globalAlpha = 0.25; circle(860, 240, 110, B.sun); ctx.restore();
  for (const [cx, cy, s] of [[200, 200, 1], [620, 330, 0.7]]) { ell(cx + Math.sin(t * 0.3) * 10, cy, 90 * s, 34 * s, P.white); ell(cx + 40 * s, cy - 20 * s, 60 * s, 34 * s, P.white); }
  if (sc > 0.02) {   // distant beach on the horizon, with tiny umbrellas
    const w = 520 * sc, h = 40 * sc;
    rr(sx - w / 2, hz - h * 0.7, w, h, h / 2); ctx.fillStyle = B.sand; ctx.fill();
    for (const [dx, col] of [[-0.25, P.red], [0.05, P.green], [0.3, P.gold]]) {
      const ux = sx + dx * w; line([[ux, hz - h * 0.4], [ux, hz - h * 1.6]], P.ink, Math.max(2, 5 * sc));
      ctx.beginPath(); ctx.arc(ux, hz - h * 1.6, 34 * sc, Math.PI, TAU); ctx.fillStyle = col; ctx.fill();
    }
  }
  const s2 = ctx.createLinearGradient(0, hz, 0, H); s2.addColorStop(0, B.mid); s2.addColorStop(1, B.deep); ctx.fillStyle = s2; ctx.fillRect(-300, hz, W + 600, H - hz + 300);
  for (let i = 0; i < 22; i++) {          // little crests drifting by (o.drift px/s, + = to the right)
    const x = ((rnd(i) * (W + 400) + t * (o.drift ?? 30)) % (W + 400) + (W + 400)) % (W + 400) - 200, y = hz + 40 + rnd(i + 9) * (H - hz - 40);
    const k = (y - hz) / (H - hz); ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.arc(x, y, 18 + k * 30, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = B.foam; ctx.lineWidth = 4 + k * 6; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  }
}
/** the water in FRONT of the swimmer (draw after them): everything under wl looks submerged */
export function seaFront(wl, t, alpha = 0.86) {
  const f = (x) => wl + Math.sin(x / 80 + t * 2.4) * 10 + Math.sin(x / 33 - t * 3) * 4;
  ctx.save(); ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(-300, f(-300)); for (let x = -300; x <= W + 300; x += 15) ctx.lineTo(x, f(x));
  ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); const g = ctx.createLinearGradient(0, wl, 0, H); g.addColorStop(0, B.mid); g.addColorStop(1, B.deep); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  const pts = []; for (let x = -300; x <= W + 300; x += 15) pts.push([x, f(x)]); line(pts, B.foam, 9);
}
/** upright, treading water (shoulders just above wl). Same options as person() */
export function treader(o) { const h = o.h || 840; person({ ...o, h, y: o.wl - 30 + h * 0.77 }); }
/** a swimmer doing front crawl, side view: body near-horizontal, arms windmill (ph), head redrawn upright so the eyes read */
export function swimmerSide(o) {
  const h = o.h || 600, d = o.dir || 1, ph = o.ph || 0, lean = o.lean ?? 76, deg = (ph * 180 / Math.PI) % 360;
  const y = o.wl + 20 + h * 0.46, hipY = o.wl + 20;
  person({ x: o.x, y, h, dir: d, lean, cap: o.cap, arms: { R: [deg, 10], L: [(deg + 180) % 360, 10] }, legs: { L: [8 + Math.sin(ph * 2) * 12, 0], R: [-8 - Math.sin(ph * 2) * 12, 0] }, mood: o.mood, look: o.look });
  const r = h * 0.105, a = lean * d * Math.PI / 180, lx = d * r * 0.08, ly = -(h * 0.31) - r * 1.12;   // head relative to hip, then rotate
  const hx = o.x + lx * Math.cos(a) - ly * Math.sin(a), hy = hipY + lx * Math.sin(a) + ly * Math.cos(a);
  if (o.cap) { ctx.beginPath(); ctx.arc(hx, hy - r * 0.12, r * 1.06, Math.PI, TAU); ctx.fillStyle = o.cap; ctx.fill(); }
  bigHead(hx, hy, r, { mood: o.mood || 'determined', look: o.look || [d, 0], dir: d, blink: o.blink || 0 });
  return [hx, hy];
}

// ---------- standing on the sand, looking out ----------
/** o = { t, hz, shoreY, ripX, gap (gap width at the shore), rip (0..1 darkness of the channel) } */
export function beachView(o = {}) {
  const t = o.t || 0, hz = o.hz ?? 560, sy = o.shoreY ?? 1180, rx = o.ripX ?? 640, gw = o.gap ?? 260, rip = o.rip ?? 1;
  const g = ctx.createLinearGradient(0, -300, 0, hz); g.addColorStop(0, B.skyTop); g.addColorStop(1, B.sky); ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, hz + 300);
  circle(220, 230, 64, B.sun); ell(760, 200, 100, 34, P.white); ell(800, 180, 64, 34, P.white);
  const s2 = ctx.createLinearGradient(0, hz, 0, sy); s2.addColorStop(0, B.deep); s2.addColorStop(0.55, B.mid); s2.addColorStop(1, B.shallow); ctx.fillStyle = s2; ctx.fillRect(-300, hz, W + 600, sy - hz + 40);
  const pw = (y) => (y - hz) / (sy - hz);                        // perspective: 0 at the horizon, 1 at the shore
  if (rip > 0) { ctx.save(); ctx.globalAlpha = 0.85 * rip; ctx.beginPath(); ctx.moveTo(rx - gw * 0.55, sy + 10); ctx.lineTo(rx - gw * 0.16, hz + 110); ctx.quadraticCurveTo(rx, hz + 60, rx + gw * 0.16, hz + 110); ctx.lineTo(rx + gw * 0.55, sy + 10); ctx.closePath(); ctx.fillStyle = B.rip; ctx.fill(); ctx.restore(); }
  for (let k = 0; k < 4; k++) {
    const ph = (t * 0.3 + k / 4) % 1, y = lerp(hz + 140, sy - 30, ph * ph), p = pw(y), gap = gw * (0.3 + 0.7 * p) * (rip > 0 || o.gapAlways ? 1 : 0);
    foamBand(y, Math.sin(ph * Math.PI) * 0.95, rx, gap, k, t, 4 + 10 * p, 8 + 26 * p);
  }
  const sh = (x) => sy + Math.sin(x / 110 + t * 1.1) * 10;
  ctx.beginPath(); ctx.moveTo(-300, sh(-300)); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, sh(x)); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = B.wetSand; ctx.fill();
  const pts = []; for (let x = -300; x <= W + 300; x += 20) pts.push([x, sh(x)]); line(pts, B.foam, 12);
  ctx.beginPath(); ctx.moveTo(-300, sy + 110); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, sy + 110 + Math.sin(x / 160) * 12); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = B.sand; ctx.fill();
}
/** side-view beach umbrella standing in the sand */
export function umbrellaSide(x, y, s = 1, col = P.red) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); line([[0, 0], [10, -330]], P.ink, 10); ctx.beginPath(); ctx.moveTo(-170, -300); ctx.quadraticCurveTo(10, -470, 190, -300); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(10, -400); ctx.lineTo(-100 + i * 110, -300); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 6; ctx.stroke(); } ctx.restore(); }

// ---------- graphics ----------
/** energy bar: label + draining fill (red when low) */
export function energyBar(x, y, frac, sc = 1) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-260, -50, 520, 100, 50); ctx.fillStyle = P.navy; ctx.fill();
  ctx.font = '900 40px Inter'; ctx.fillStyle = P.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('ENERGY', -228, 3);
  rr(-50, -24, 280, 48, 24); ctx.fillStyle = '#3A4766'; ctx.fill();
  const f = clamp(frac); if (f > 0.02) { rr(-50, -24, 280 * f, 48, 24); ctx.fillStyle = f < 0.35 ? P.red : P.green; ctx.fill(); }
  ctx.restore();
}
/** speech bubble with bold text, tail toward (tx, ty) */
export function speech(text, x, y, sc, tx, ty) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.font = '900 72px Inter'; const w = ctx.measureText(text).width + 80;
  ctx.beginPath(); ctx.moveTo(-30, 40); ctx.lineTo((tx - x) / sc, (ty - y) / sc); ctx.lineTo(30, 40); ctx.closePath(); ctx.fillStyle = P.white; ctx.fill();
  rr(-w / 2, -60, w, 120, 40); ctx.fill(); ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 4); ctx.restore();
}
/** dashed warning ring (red) around a spot */
export function ring(x, y, rx, ry, a, col = P.red, t = 0) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([34, 22]); ctx.lineDashOffset = -t * 60; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.stroke(); ctx.restore(); }
