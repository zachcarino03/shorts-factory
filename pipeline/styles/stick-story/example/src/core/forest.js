// Stick Story: the FOREST SET (added 2026-12-07, lost-in-woods). Same palette all video, two views + props.
//   forest      eye level among the trees: sky (day | cloudy | dusk), soft far ridges + pines, mid pines, a few big near
//               trunks for depth, a leafy floor. `pan` slides the layers with parallax (walking shots), `sun` 0..1.
//   forestMap   top-down: tree crowns as soft rings on a green floor, for drawn walking paths (pathArrow / dashedPath)
//   props       stopSign, whistle, soundArcs, log, trailSign, blaze, campfire, fern, mushroom, clouds, footprints
import { ctx, W, H, lerp, clamp, rnd, rr, circle, ell, line, TAU } from './lib.js';
import { P } from './kit.js';

export const F = {
  skyDay: '#BFE3F2', skyDayTop: '#8FC6E6', skyCloud: '#B9C4CC', skyCloudTop: '#93A1AD', skyDusk: '#F3B98A', skyDuskTop: '#6C6A9C',
  far: '#9DC0A8', farCloud: '#9EAFAA', farDusk: '#8E86A6', mid: '#5E9468', midCloud: '#5F7F6E', midDusk: '#4F5E78',
  near: '#3E6B4A', trunk: '#7A5638', trunkDark: '#5E4029', bark: '#4E3522', floor: '#7FA35A', floorDark: '#6A8C4A',
  leafA: '#C9853A', leafB: '#D9A441', leafC: '#A85E33', fern: '#4E8A4E', moss: '#8DB35E', sun: '#FFE08A', cloud: '#F4F6F8',
  mapFloor: '#6E9A55', crown: '#3F7A4A', crownHi: '#56935C', crownDark: '#2F5E3A', path: '#E9D9AE', stop: '#D93B33',
};
const SKY = { day: [F.skyDayTop, F.skyDay, F.far, F.mid], cloudy: [F.skyCloudTop, F.skyCloud, F.farCloud, F.midCloud], dusk: [F.skyDuskTop, F.skyDusk, F.farDusk, F.midDusk] };

/** a flat layered pine: trunk + 3-4 stacked triangles. (x, base y, height) */
export function pine(x, y, h, col, trunkCol = F.trunkDark) {
  const w = h * 0.42; ctx.fillStyle = trunkCol; ctx.fillRect(x - h * 0.025, y - h * 0.2, h * 0.05, h * 0.2);
  ctx.fillStyle = col;
  for (let k = 0; k < 4; k++) {
    const top = y - h + k * h * 0.2, bot = y - h * 0.62 + k * h * 0.17, hw = w * (0.45 + k * 0.2) * 0.5;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + hw, bot); ctx.lineTo(x - hw, bot); ctx.closePath(); ctx.fill();
  }
}
/** a big near trunk with bark lines and a moss patch (fills top to ground) */
export function trunk(x, w, groundY, seed = 1) {
  ctx.fillStyle = F.trunk; ctx.fillRect(x - w / 2, -320, w, groundY + 340);
  ctx.fillStyle = F.trunkDark; ctx.fillRect(x + w * 0.18, -320, w * 0.32, groundY + 340);
  for (let i = 0; i < 9; i++) { const yy = rnd(seed * 7 + i) * groundY, xx = x - w * 0.3 + rnd(seed + i * 3) * w * 0.5; line([[xx, yy], [xx + 4, yy + 90 + rnd(i) * 80]], F.bark, w * 0.06); }
  ell(x - w * 0.1, groundY - 30, w * 0.62, 46, F.moss);
  ell(x, groundY + 6, w * 0.75, 22, 'rgba(0,0,0,0.18)');
}
export function fern(x, y, s = 1, col = F.fern) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const a of [-1.1, -0.6, -0.15, 0.3, 0.8, 1.2]) { ctx.save(); ctx.rotate(a); ell(0, -70, 16, 75, col); ctx.restore(); }
  ctx.restore();
}
export function mushroom(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); rr(-9, -34, 18, 36, 6); ctx.fillStyle = '#F2E6D0'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, -34, 34, 22, 0, Math.PI, TAU); ctx.fillStyle = P.red; ctx.fill(); circle(-12, -44, 5, P.white); circle(10, -48, 4, P.white); ctx.restore(); }
/** a puffy flat cloud */
export function cloud(x, y, s = 1, col = F.cloud) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [dx, dy, r] of [[-110, 10, 60], [-40, -30, 85], [50, -15, 75], [120, 15, 55], [0, 25, 70]]) circle(dx, dy, r, col); ctx.restore(); }

/**
 * Eye-level forest, full frame. o = { t, mood: 'day'|'cloudy'|'dusk', pan (px, layers slide by depth), sun (0..1 visible),
 * cover (0..1 clouds sliding over the sun), ground (y of the floor line, default 1300), near: true|false (big trunks), seed }
 */
export function forest(o = {}) {
  const m = SKY[o.mood || 'day'], pan = o.pan || 0, gy = o.ground ?? 1300, t = o.t || 0, seed = o.seed || 1;
  const g = ctx.createLinearGradient(0, -300, 0, gy); g.addColorStop(0, m[0]); g.addColorStop(1, m[1]);
  ctx.fillStyle = g; ctx.fillRect(-300, -300, W + 600, gy + 300);
  // sun + clouds
  const sx = 760 - pan * 0.03, sy = 330;
  if ((o.sun ?? (o.mood === 'day' ? 1 : 0)) > 0) { ctx.save(); ctx.globalAlpha = o.sun ?? 1; circle(sx, sy, 150, 'rgba(255,224,138,0.35)'); circle(sx, sy, 95, F.sun); ctx.restore(); }
  const cv = o.cover ?? 0;
  if (cv > 0 || o.mood === 'cloudy') {
    const k = o.mood === 'cloudy' ? 1 : cv, cc = o.mood === 'cloudy' ? '#D3DADF' : F.cloud;
    cloud(lerp(-250, sx - 40, k) + Math.sin(t * 0.3) * 10, sy + 10, 1.5, cc);
    cloud(lerp(W + 260, sx + 120, k), sy - 40, 1.25, cc);
    cloud(220 - pan * 0.02 + t * 6, 170, 0.9, cc);
  }
  // far ridge + far pines (low contrast)
  ctx.fillStyle = m[2]; ctx.beginPath(); ctx.moveTo(-300, gy - 380);
  for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, gy - 420 - Math.sin((x + pan * 0.1) / 170) * 60 - Math.sin((x + pan * 0.1) / 61) * 18);
  ctx.lineTo(W + 300, gy); ctx.lineTo(-300, gy); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 22; i++) { const x = ((rnd(i + seed) * 1700 - pan * 0.2) % 1700 + 1700) % 1700 - 310; pine(x, gy - 140, 380 + rnd(i + 9) * 160, m[2]); }
  // mid pines
  for (let i = 0; i < 12; i++) { const x = ((rnd(i * 3 + seed + 50) * 1800 - pan * 0.5) % 1800 + 1800) % 1800 - 360; pine(x, gy + 10, 620 + rnd(i + 30) * 260, m[3], F.trunkDark); }
  // floor
  ctx.fillStyle = F.floor; ctx.fillRect(-300, gy, W + 600, H - gy + 300);
  ctx.fillStyle = F.floorDark; for (let i = 0; i < 6; i++) ell(((rnd(i + 70) * 1600 - pan) % 1600 + 1600) % 1600 - 260, gy + 120 + rnd(i + 71) * 480, 220, 26, F.floorDark);
  for (let i = 0; i < 40; i++) { const x = ((rnd(i + 90) * 1500 - pan) % 1500 + 1500) % 1500 - 210, y = gy + 40 + rnd(i + 91) * (H - gy); ell(x, y, 16, 8, [F.leafA, F.leafB, F.leafC][i % 3], rnd(i) * 3); }
  for (let i = 0; i < 4; i++) fern(((rnd(i + 120) * 1500 - pan * 1.1) % 1500 + 1500) % 1500 - 210, gy + 60 + rnd(i + 121) * 140, 0.9);
  // near trunks (big, at the frame edges so the middle stays calm)
  if (o.near !== false) for (const [x0, w, k] of [[60, 150, 1], [1010, 180, 2], [1700, 160, 3], [-520, 140, 4]]) { const x = x0 - pan * 1.3; if (x > -250 && x < W + 250) trunk(x, w, gy + 260 + k * 18, k); }
}

/** top-down forest map. o = { t, cloud (0..1 grey overcast), clear: [x, y, r] clearing, seed } */
export function forestMap(o = {}) {
  ctx.fillStyle = F.mapFloor; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let i = 0; i < 140; i++) {
    const x = rnd(i + 300) * (W + 400) - 200, y = rnd(i + 600) * (H + 400) - 200, r = 60 + rnd(i + 900) * 50;
    if (o.clear && Math.hypot(x - o.clear[0], y - o.clear[1]) < o.clear[2] + r * 0.6) continue;
    circle(x + 10, y + 14, r, 'rgba(0,0,0,0.16)'); circle(x, y, r, F.crown); circle(x - r * 0.25, y - r * 0.25, r * 0.55, F.crownHi);
  }
  if (o.cloud > 0) { ctx.save(); ctx.globalAlpha = 0.28 * o.cloud; ctx.fillStyle = '#8796A2'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
}
/** a dashed walking trail through pts (drawn up to prog), optional footprint dots */
export function dashedPath(pts, prog = 1, col = F.path, w = 16) {
  if (prog <= 0) return; let tot = 0; const L = [0];
  for (let i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(tot); }
  const end = tot * clamp(prog), out = [pts[0]];
  for (let i = 1; i < pts.length && L[i - 1] < end; i++) { const f = clamp((end - L[i - 1]) / (L[i] - L[i - 1])); out.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); }
  ctx.save(); ctx.setLineDash([w * 1.6, w * 1.4]); line(out, 'rgba(0,0,0,0.25)', w + 8); line(out, col, w); ctx.restore();
  return out[out.length - 1];
}
/** a looping walk path that curls into a circle and crosses itself (top-down), as points */
export function circlePath(x0, y0, n = 120) {
  const o = [];
  for (let i = 0; i <= n; i++) { const k = i / n, a = -Math.PI / 2 + k * TAU * 1.25, r = lerp(520, 300, k); o.push([x0 + Math.cos(a) * r * 0.85 + k * 120, y0 + Math.sin(a) * r + 360 - k * 80]); }
  return o;
}

// ═══════════ props ═══════════
export function stopSign(x, y, s = 1, word = 'STOP') {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const oct = (r, col) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  ctx.fillStyle = '#8A8F98'; ctx.fillRect(-14, 150, 28, 520); oct(186, 'rgba(0,0,0,0.22)'); oct(180, P.white); oct(164, F.stop);
  ctx.font = '900 112px Inter'; ctx.fillStyle = P.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(word, 0, 6);
  ctx.restore();
}
export function whistle(x, y, s = 1, ang = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  rr(-70, -26, 110, 52, 14); ctx.fillStyle = '#F08A24'; ctx.fill(); circle(40, 4, 40, '#F08A24'); circle(40, 4, 16, '#C96A10');
  ctx.fillStyle = '#1C1C22'; ctx.fillRect(-20, -26, 26, 14); ctx.restore();
}
/** n sound arcs fanning out from (x, y) toward dir (rad), a = 0..1 grow */
export function soundArcs(x, y, s = 1, dir = 0, a = 1, col = P.white) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(dir); ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const p = clamp(a * 3 - k); if (p <= 0) continue; ctx.globalAlpha = p; ctx.beginPath(); ctx.arc(0, 0, (60 + k * 55) * s, -0.6, 0.6); ctx.lineWidth = 16 * s; ctx.strokeStyle = col; ctx.stroke(); }
  ctx.restore();
}
export function log(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 12, 300, 24, 'rgba(0,0,0,0.2)'); rr(-280, -110, 560, 120, 60); ctx.fillStyle = F.trunk; ctx.fill();
  ctx.fillStyle = F.trunkDark; ctx.fillRect(-240, -60, 470, 14); ell(270, -50, 44, 60, '#C99A6A'); ell(270, -50, 24, 34, '#B0814F');
  ell(-120, -112, 70, 18, F.moss); ctx.restore();
}
export function trailSign(x, y, s = 1, text = 'TRAIL') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = F.trunkDark; ctx.fillRect(-14, -360, 28, 360);
  ctx.beginPath(); ctx.moveTo(-150, -370); ctx.lineTo(170, -370); ctx.lineTo(220, -310); ctx.lineTo(170, -250); ctx.lineTo(-150, -250); ctx.closePath(); ctx.fillStyle = '#A8754E'; ctx.fill();
  ctx.font = '900 64px Inter'; ctx.fillStyle = P.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 20, -308); ctx.restore();
}
/** a painted trail blaze (marker) on a trunk */
export function blaze(x, y, s = 1) { rr(x - 22 * s, y - 34 * s, 44 * s, 68 * s, 6 * s); ctx.fillStyle = P.gold; ctx.fill(); }
export function campfire(x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 10, 120, 22, 'rgba(0,0,0,0.25)'); for (const a of [-0.4, 0.4]) { ctx.save(); ctx.rotate(a); rr(-100, -18, 200, 32, 16); ctx.fillStyle = F.trunkDark; ctx.fill(); ctx.restore(); }
  const f = 1 + Math.sin(t * 13) * 0.08; ctx.scale(1, f); ctx.beginPath(); ctx.moveTo(-60, -10); ctx.quadraticCurveTo(-70, -110, 0, -190); ctx.quadraticCurveTo(70, -110, 60, -10); ctx.closePath(); ctx.fillStyle = '#F08A24'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, -10); ctx.quadraticCurveTo(-34, -70, 0, -120); ctx.quadraticCurveTo(34, -70, 30, -10); ctx.closePath(); ctx.fillStyle = '#FFD34D'; ctx.fill(); ctx.restore();
}
/** footprint pairs along pts (top-down), up to prog */
export function footprints(pts, prog = 1, s = 1, col = 'rgba(60,40,20,0.55)') {
  const n = Math.floor(pts.length * clamp(prog));
  for (let i = 1; i < n; i += 2) { const [x, y] = pts[i], [px, py] = pts[i - 1], a = Math.atan2(y - py, x - px), side = (i % 4 === 1 ? 1 : -1) * 12 * s; ell(x + Math.cos(a + Math.PI / 2) * side, y + Math.sin(a + Math.PI / 2) * side, 13 * s, 8 * s, col, a); }
}
