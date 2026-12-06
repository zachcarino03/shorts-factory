// THE SHORTEST WAR IN HISTORY (Zanzibar, 27 August 1896) : the shot list (Paper Atlas). Everything is cut paper;
// no violence shown: the war is told with clocks, ships, smoke, a falling flag and a bill.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

// ── set pieces (cut paper) ──
/** day page: parchment + pale sky + sun; sea from y hz down in layered paper waves */
function seaPage(seed, hz, t, sunX = 820, sunY = 330) {
  K.parchment(seed); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, hz + 320);
  cut(P_circ(sunX, sunY, 80), '#EFC66A', { shadow: 0.4, edge: 5 });
  waves(hz, t, 3);
}
function waves(hz, t, n = 3, from = 0) {
  for (let i = from; i < n; i++) { const y = hz + i * 140; cut(() => { ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, y); for (let x = -300; x <= W + 300; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.012 + t * 1.5 + i) * 18); ctx.lineTo(W + 300, H + 300); ctx.closePath(); }, i % 2 ? P.seaDark : P.sea, { shadow: 0.6, edge: 5 }); }
}
/** sandy shore strip under the palace */
function shore(y, x0 = -300, x1 = W + 300) { cut(() => { ctx.beginPath(); ctx.moveTo(x0, y - 20); for (let x = x0; x <= x1; x += 60) ctx.lineTo(x, y - 20 + Math.sin(x * 0.02) * 8); ctx.lineTo(x1, y + 60); ctx.lineTo(x0, y + 60); ctx.closePath(); }, '#D8C08A', { shadow: 0.5, edge: 4 }); }
function palm(x, y, s = 1, t = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, -200, 10, -400); ctx.lineTo(28, -396); ctx.quadraticCurveTo(-6, -200, 14, 0); ctx.closePath(); }, '#8A6A48', { shadow: 0.5, edge: 3 }); ctx.translate(18, -400); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(t * 1.5 + i) * 0.05; ctx.save(); ctx.rotate(a); cut(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(80, -40, 170, 20); ctx.quadraticCurveTo(80, 10, 0, 0); ctx.closePath(); }, P.forest, { shadow: 0.4, edge: 3 }); ctx.restore(); } ctx.restore(); }
function crate(x, y, s = 1, c = '#9C7A50') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-60, -100, 120, 100, 4), c, { shadow: 0.6, edge: 4 }); ctx.strokeStyle = 'rgba(62,44,30,0.6)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-60, -100); ctx.lineTo(60, 0); ctx.moveTo(60, -100); ctx.lineTo(-60, 0); ctx.stroke(); ctx.restore(); }
function bale(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); ctx.ellipse(0, -50, 85, 52, 0, 0, TAU); }, '#C9B07A', { shadow: 0.6, edge: 4 }); ctx.strokeStyle = 'rgba(62,44,30,0.5)'; ctx.lineWidth = 5; for (const dx of [-35, 35]) { ctx.beginPath(); ctx.moveTo(dx, -100); ctx.lineTo(dx, 0); ctx.stroke(); } ctx.restore(); }
function shell(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-16, -40, 32, 70, 6), '#B79A62', { shadow: 0.5, edge: 3 }); cut(() => { ctx.beginPath(); ctx.moveTo(-16, -40); ctx.quadraticCurveTo(0, -84, 16, -40); ctx.closePath(); }, '#8C7A5E', { shadow: 0.3, edge: 3 }); ctx.restore(); }
/** a stopwatch: minute hand at m (0..60), crown button on top */
function stopwatch(x, y, r, m, o = {}) { cut(P_rr(x - r * 0.14, y - r * 1.42, r * 0.28, r * 0.3, 8), P.sepia, { shadow: 0.6, edge: 4 }); cut(P_rr(x - r * 0.24, y - r * 1.5, r * 0.48, r * 0.12, 6), P.gold, { shadow: 0.5, edge: 3 }); K.clock(x, y, r, 0, m, { ...o, noHour: true });
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(168,50,45,0.22)'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + m / 60 * TAU); ctx.closePath(); ctx.fill(); ctx.restore(); }
/** an ultimatum letter on the desk */
function letter(x, y, rot, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); cut(P_rr(-340, -480, 680, 900, 8), P.edge, { shadow: 0.9, edge: 0 }); K.label('ULTIMATUM', 0, -400, 62); ctx.strokeStyle = 'rgba(62,44,30,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-260, -310 + i * 54); ctx.lineTo(260 - (i === 2 ? 180 : 0), -310 + i * 54); ctx.stroke(); } ctx.restore(); }
/** the German consulate: a two-storey house with the black-white-red imperial flag; door 0..1 open */
function consulate(x, y, s = 1, t = 0, door = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  cut(P_rr(-230, -520, 460, 520, 4), '#E6D6B2', { shadow: 0.8, edge: 5 }); cut(P_poly([[-260, -510], [0, -660], [260, -510]]), '#8C5A3C', { shadow: 0.6, edge: 5 });
  for (const [wx, wy] of [[-130, -380], [130, -380], [-130, -200], [130, -200]]) { rr(wx - 40, wy - 55, 80, 110, 6); ctx.fillStyle = '#5A4632'; ctx.fill(); }
  rr(-60, -170, 120, 170, 6); ctx.fillStyle = '#2E2016'; ctx.fill(); ctx.save(); ctx.translate(-60, -170); ctx.scale(1 - 0.85 * door, 1); cut(P_rr(0, 0, 120, 170, 6), '#7A4B33', { shadow: 0.3, edge: 3 }); ctx.restore();
  cut(P_rr(150, -820, 10, 330, 3), P.ink, { shadow: 0.4, edge: 2 });
  [P.ink, '#F5F0E4', P.crimson].forEach((c, k) => cut(() => { ctx.beginPath(); const y0 = -812 + k * 36; ctx.moveTo(160, y0); for (let i = 0; i <= 6; i++) ctx.lineTo(160 + i * 30, y0 + Math.sin(t * 5 - i * 0.8) * 7 * i / 6); for (let i = 6; i >= 0; i--) ctx.lineTo(160 + i * 30, y0 + 36 + Math.sin(t * 5 - i * 0.8) * 7 * i / 6); ctx.closePath(); }, c, { shadow: 0.2, edge: 2 }));
  ctx.restore(); }
/** East African coast with Zanzibar and Pemba islands (invented-simple outline) */
function coastMap(t) {
  K.parchment(31); ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = P.sea; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  ctx.strokeStyle = 'rgba(62,44,30,0.16)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 40; y <= H; y += 130) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  cut(() => { ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(520, -300); for (let y = -300; y <= 2200; y += 50) ctx.lineTo(430 + Math.sin(y * 0.006) * 70 + Math.sin(y * 0.021) * 22 - (y > 1300 ? (y - 1300) * 0.08 : 0), y); ctx.lineTo(-300, 2200); ctx.closePath(); }, P.land, { shadow: 0.8, edge: 6 });
  cut(P_poly(K.landPts(650, 880, 62, 190, 4, 60)), P.land, { shadow: 0.7, edge: 5 });
  cut(P_poly(K.landPts(720, 430, 45, 120, 9, 50)), P.land, { shadow: 0.6, edge: 4 });
  K.label('AFRICA', 220, 1080, 52); K.label('INDIAN OCEAN', 860, 1180, 40);
  K.compass(930, 300, 0.7);
}

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · title card: the palace on the waterfront, red flag flying, warships at anchor; 1896 ribbon
  { const en = Wd('until', 0) - 0.08, sl = Wd('sultan', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.09, note: 'title card over the palace + red flag + two warships; 1896 ribbon; palace glows on "sultan"', draw(lt, d, t) {
      seaPage(1, 1180, t, 860, 260);
      palm(80, 1190, 1.1, t); palm(1010, 1190, 1.0, t + 1);
      shore(1200); K.palace(540, 1190, 1.0, { t, glow: lt > sl ? seg(lt, sl, sl + 0.4) : 0 });
      waves(1300, t, 3, 1);
      K.warship(250, 1420, 0.42, { t, funnel: 1 }); K.warship(840, 1450, 0.48, { t: t + 2, dir: -1, funnel: 1 });
      K.ribbon('1896', 260, 330, lt > 0.62 ? eob(seg(lt, 0.62, 1.0)) * 0.7 : 0);
    } });
    cue(0.02, 'whoosh'); cue(0.65, 'pop', { gain: 0.6 }); cue(sl, 'pop', { gain: 0.4 }); }

  // 2 · the ultimatum: a letter slides in, a big clock pops on "nine", wax seal on "palace"
  { const st = Wd('until', 0) - 0.08, nn = Wd('nine', 0) - st, pl = Wd('palace', 0) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.1, note: 'ULTIMATUM letter slides up; clock at 9:00 pops on "nine"; seal + small palace on "palace"', draw(lt, d, t) {
      K.parchment(2); ctx.fillStyle = 'rgba(122,100,70,0.25)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const p = eo(seg(lt, 0, 0.35)); letter(540, lerp(1500, 760, p), -0.03, 1.15);
      if (lt > nn - 0.1) { const q = eob(seg(lt, nn - 0.1, nn + 0.25)); ctx.save(); ctx.translate(540, 820); ctx.scale(q, q); K.clock(0, 0, 230, 9, 0, { alarm: 0.9 }); ctx.restore(); }
      if (lt > pl - 0.1) { const q = eob(seg(lt, pl - 0.1, pl + 0.25)); K.seal(800, 1130, q * 0.9, 'B'); }
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.4, gain: 0.4 }); cue(st + nn, 'tock', { gain: 0.7 }); cue(st + pl, 'thud', { gain: 0.5 }); }

  // 3 · "He didn't." close-up: the sultan fills the frame, palm up (no), red flag behind
  { const st = cut_(1);
    add({ id: 'S03', at: st, cam: [540, 600], zoom: 0.12, note: 'close-up Khalid (sultan figure, waist up), hand up = no; red flag waving behind', draw(lt, d, t) {
      K.parchment(3); ctx.fillStyle = '#E8DCC0'; ctx.fillRect(-300, -300, W + 600, H + 600);
      for (const ax of [160, 920]) { ctx.beginPath(); ctx.moveTo(ax - 120, 1400); ctx.lineTo(ax - 120, 500); ctx.arc(ax, 500, 120, Math.PI, TAU); ctx.lineTo(ax + 120, 1400); ctx.closePath(); ctx.fillStyle = '#D6C39B'; ctx.fill(); }
      cut(() => { ctx.beginPath(); ctx.moveTo(700, 160); for (let k = 0; k <= 8; k++) ctx.lineTo(700 + k * 50, 160 + Math.sin(t * 5 - k * 0.8) * 16 * k / 8); for (let k = 8; k >= 0; k--) ctx.lineTo(700 + k * 50, 400 + Math.sin(t * 5 - k * 0.8) * 16 * k / 8); ctx.closePath(); }, P.crimson, { shadow: 0.5, edge: 4 });
      cut(P_rr(688, 100, 14, 900, 4), P.ink, { shadow: 0.4, edge: 3 });
      K.figure({ x: 470, y: 2250, h: 2000, role: 'sultan', dir: 1, arm: 95 + Math.sin(lt * 9) * 6 });
    } });
    cue(st, 'whoosh'); cue(Wd('didn', 1), 'thud', { gain: 0.6 }); }

  // 4 · the shortest war in history: a stopwatch, the hand sweeps and stops
  { const st = cut_(2), sh = Wd('shortest', 2) - st, hi = Wd('history', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.1, note: 'stopwatch fills the frame, minute hand sweeps 0 to 38 and stops; SHORTEST WAR / IN HISTORY slips', draw(lt, d, t) {
      K.parchment(4); ctx.fillStyle = 'rgba(122,100,70,0.18)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      stopwatch(540, 860, 360, 38 * eio(seg(lt, 0.2, 2.6)));
      K.slip('SHORTEST WAR', 540, 260, lt > sh ? eob(seg(lt, sh, sh + 0.3)) : 0, -0.03, 64);
      K.slip('IN HISTORY', 540, 1340, lt > hi ? eob(seg(lt, hi, hi + 0.3)) : 0, 0.02, 56);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 9; i++) cue(st + 0.25 + i * 0.27, 'tock', { gain: 0.3 }); cue(st + sh, 'pop'); cue(st + hi, 'pop', { gain: 0.6 }); }

  // 5 · the old sultan of Zanzibar had just died: map, Zanzibar ringed, flag lowers to half-mast on "died"
  { const st = cut_(3), zz = Wd('zanzibar', 3) - st, di = Wd('died', 3) - st;
    add({ id: 'S05', at: st, cam: [650, 880], zoom: 0.18, note: 'East Africa coast map, AUG 1896 ribbon; Zanzibar island ringed + slip; island flag lowers to half-mast on "died"', draw(lt, d, t) {
      coastMap(t);
      K.ribbon('AUG 1896', 540, 200, eob(seg(lt, 0.05, 0.4)), 80);
      if (lt > zz - 0.1) { const p = eio(seg(lt, zz - 0.1, zz + 0.5)); ctx.strokeStyle = P.crimson; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(650, 880, 120, 250, 0, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke(); K.slip('ZANZIBAR', 860, 700, eob(seg(lt, zz, zz + 0.3)), 0.03, 54); }
      cut(P_rr(640, 690, 10, 200, 3), P.ink, { shadow: 0.4, edge: 2 });
      const fy = lerp(694, 770, lt > di ? eio(seg(lt, di, di + 0.6)) : 0); cut(P_rr(650, fy, 90, 56, 3), P.crimson, { shadow: 0.3, edge: 2 });
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + zz, 'zip', { gain: 0.5 }); cue(st + di, 'slide', { dur: 0.6, gain: 0.4 }); }

  // 6 · his nephew Khalid took over the palace: he walks in, the red flag rises; slip on "without"
  { const st = cut_(4), kh = Wd('khalid', 4) - st, pa = Wd('palace', 4) - st, wo = Wd('without', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.08, note: 'medium: palace front; Khalid walks to the door; red flag runs up the pole on "palace"; WITHOUT BRITAIN\'S OK slip', draw(lt, d, t) {
      seaPage(6, 1300, t, 180, 300); shore(1310);
      K.palace(600, 1300, 1.05, { t, flag: lt > pa - 0.2 ? eio(seg(lt, pa - 0.2, pa + 0.7)) : 0 });
      const wx = lerp(80, 560, eio(seg(lt, 0.1, pa))); K.figure({ x: wx, y: 1330, h: 520, role: 'sultan', dir: 1, walk: lt < pa ? lt * 9 : 0 });
      K.slip('KHALID', 200, 640, lt > kh ? eob(seg(lt, kh, kh + 0.3)) : 0, -0.04, 54);
      K.slip("WITHOUT BRITAIN'S OK", 540, 170, lt > wo ? eob(seg(lt, wo, wo + 0.3)) : 0, 0.02, 50);
    } });
    cue(st, 'whoosh'); cue(st + kh, 'pop', { gain: 0.5 }); cue(st + pa - 0.1, 'zip', { gain: 0.5 }); cue(st + wo, 'pop'); }

  // 7 · so Britain sent five warships into the harbor: they steam in one by one (low, sea-level angle)
  { const st = cut_(5), fv = Wd('five', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 1000], zoom: 0.07, note: 'sea-level wide: 5 warships glide in from the right one after another on "five"; palace small on the left shore; 5 WARSHIPS slip', draw(lt, d, t) {
      seaPage(7, 880, t, 900, 250); shore(890, -300, 520); K.palace(260, 890, 0.42, { t }); palm(470, 895, 0.5, t);
      const pos = [[760, 1010, 0.33], [380, 1100, 0.38], [880, 1200, 0.44], [500, 1330, 0.5], [860, 1480, 0.58]];
      pos.forEach(([x, y, s], i) => { const p = eo(seg(lt, fv - 0.5 + i * 0.22, fv + 0.7 + i * 0.22)); if (p <= 0) return; K.warship(lerp(1500, x, p), y, s, { t: t + i, dir: -1, funnel: 1 }); if (i < 4) waves(y + 40, t, 1); });
      K.slip('5 WARSHIPS', 540, 260, lt > fv ? eob(seg(lt, fv, fv + 0.3)) : 0, -0.03, 62);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 5; i++) cue(st + fv - 0.3 + i * 0.22, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + fv, 'pop'); }

  // 8 · Khalid barricaded the palace: crates and bales stack up in front of the door (close)
  { const st = cut_(6), ba = Wd('barricaded', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.1, note: 'close on the palace doorway; crates + bales drop in and stack on "barricaded"', draw(lt, d, t) {
      K.parchment(8); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 500);
      ctx.save(); ctx.translate(540, 1330); ctx.scale(1.9, 1.9); ctx.translate(-540, -1330); K.palace(540, 1330, 1, { t }); ctx.restore();
      cut(P_rr(-300, 1320, W + 600, 700, 0), '#D8C08A', { shadow: 0.5, edge: 4 });
      const items = [[300, 1340, 'c'], [470, 1340, 'b'], [640, 1340, 'c'], [800, 1340, 'b'], [390, 1235, 'b'], [560, 1235, 'c'], [720, 1235, 'b'], [480, 1130, 'c'], [640, 1130, 'b']];
      items.forEach(([x, y, k], i) => { const p = eob(seg(lt, ba + i * 0.14, ba + i * 0.14 + 0.28)); if (p <= 0) return; const yy = lerp(y - 220, y, clamp(p)); k === 'c' ? crate(x, yy, 1.0) : bale(x, yy, 1.0); });
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 9; i++) cue(st + ba + i * 0.14 + 0.2, 'thud', { gain: 0.35 }); }

  // 9 · with nearly three thousand defenders: rows of guards fill the courtyard (wide, high angle)
  { const st = Wd('with', 6) - 0.1, th = Wd('three', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 1000], zoom: 0.06, note: 'high wide: palace back, rows of small guard figures pop in row by row from "three"; ~3,000 slip', draw(lt, d, t) {
      K.parchment(9); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 700);
      K.palace(540, 760, 0.62, { t });
      cut(P_rr(-300, 740, W + 600, 1500, 0), '#D8C08A', { shadow: 0.5, edge: 4 });
      for (let r = 0; r < 5; r++) for (let i = 0; i < 9 + r; i++) { const p = eob(seg(lt, th - 0.2 + r * 0.18 + i * 0.02, th + r * 0.18 + i * 0.02 + 0.15)); if (p <= 0) continue; const x = 540 + (i - (8 + r) / 2) * (100 + r * 8), y = 880 + r * 110; ctx.save(); ctx.translate(x, y); ctx.scale(1, p); K.figure({ x: 0, y: 0, h: 150 + r * 28, role: 'guard', dir: i % 2 ? 1 : -1 }); ctx.restore(); }
      K.slip('~3,000 DEFENDERS', 540, 200, lt > th ? eob(seg(lt, th, th + 0.3)) : 0, -0.02, 58);
    } });
    cue(st, 'whoosh'); for (let r = 0; r < 5; r++) cue(st + th + r * 0.18, 'pop', { gain: 0.35 }); }

  // 10 · at nine, the deadline passed: clock close-up, minute hand clicks onto 12, red ring pulses
  { const st = cut_(7), nn = Wd('nine', 7) - st, ps = Wd('passed', 7) - st;
    add({ id: 'S10', at: st, cam: [540, 860], zoom: 0.14, note: 'clock fills the frame; minute hand ticks 58, 59, 12 (on "nine"); alarm ring on "passed"', draw(lt, d, t) {
      K.parchment(10); ctx.fillStyle = 'rgba(122,100,70,0.2)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const m = lt < nn ? 58 + Math.floor(seg(lt, 0, nn) * 2) : 60; const hr = lt < nn ? 8 : 9;
      K.clock(540, 860, 420, hr, m % 60 === 0 ? 0 : m, { alarm: lt > ps ? 0.5 + 0.5 * Math.sin((lt - ps) * 14) : 0 });
      K.slip('9:00 A.M.', 540, 250, lt > nn ? eob(seg(lt, nn, nn + 0.3)) : 0, -0.03, 64);
    } });
    cue(st, 'tock', { gain: 0.6 }); cue(st + nn * 0.5, 'tock', { gain: 0.6 }); cue(st + nn, 'tock', { gain: 0.8 }); cue(st + ps, 'alarm', { gain: 0.35, dur: 0.8 }); }

  // 11 · and the ships opened fire: one warship huge in frame (low angle), smoke bursts from its guns on "fire"
  { const st = cut_(8), fi = Wd('fire', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.08, note: 'low angle: a warship fills the frame, second ship behind; gun smoke bursts on "fire" (no impacts shown)', draw(lt, d, t) {
      seaPage(11, 1150, t, 180, 300);
      K.warship(820, 1080, 0.7, { t: t + 3, funnel: 1, fire: lt > fi + 0.15 ? seg(lt, fi + 0.15, fi + 1.4) : 0 });
      waves(1130, t, 1);
      K.warship(420, 1300, 1.25, { t, funnel: 1, fire: lt > fi ? seg(lt, fi, fi + 1.3) : 0 });
      waves(1340, t, 3, 1);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'slam', { gain: 0.55 }); cue(st + fi + 0.15, 'thud', { gain: 0.6 }); cue(st + fi + 0.3, 'thud', { gain: 0.45 }); }

  // 12 · before ten, the palace was burning (wide, smoke rising, clock in the corner shows 9:40)
  { const st = cut_(9), te = Wd('ten', 9) - st, bu = Wd('burning', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 820], zoom: 0.08, note: 'palace from the harbor; fire + smoke grow on "burning"; small clock 9:40 top-left on "ten"', draw(lt, d, t) {
      seaPage(12, 1240, t, 880, 230); shore(1250);
      K.palace(540, 1240, 1.0, { t, burn: lt > bu - 0.3 ? eio(seg(lt, bu - 0.3, bu + 0.8)) : 0.15 });
      waves(1340, t, 3, 1);
      if (lt > te - 0.1) { const p = eob(seg(lt, te - 0.1, te + 0.25)); ctx.save(); ctx.translate(190, 250); ctx.scale(p, p); K.clock(0, 0, 120, 9, 40); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + te, 'tock', { gain: 0.6 }); cue(st + bu, 'sizzle', { dur: 1.4, gain: 0.5 }); }

  // 13 · and its flag was shot down: close on the tower, the pole tips and falls on "down"
  { const st = Wd('and', 9) - 0.1, fl = Wd('flag', 9) - st, dn = Wd('down', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.12, note: 'close-up of the tower top + red flag in smoke; pole tips over on "down"', draw(lt, d, t) {
      K.parchment(13); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
      for (let i = 0; i < 4; i++) K.smoke(150 + i * 260, 1100 - ((t * 60 + i * 90) % 400), 1.6, 0.55, '#9A9288');
      ctx.save(); ctx.translate(540, 2750); ctx.scale(2.4, 2.4); K.palace(0, 0, 1, { t, burn: 0.55, down: lt > dn - 0.1 ? seg(lt, dn - 0.1, dn + 0.7) : 0 }); ctx.restore();
      if (lt > fl - 0.1 && lt < dn) { ctx.strokeStyle = P.crimson; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(756, 350, 170 * eob(seg(lt, fl - 0.1, fl + 0.25)), 0, TAU); ctx.stroke(); }
    } });
    cue(st + fl, 'pop', { gain: 0.5 }); cue(st + dn, 'slide', { dur: 0.5, gain: 0.5 }); cue(st + dn + 0.6, 'thud', { gain: 0.6 }); }

  // 14 · about five hundred people were killed or wounded: quiet, muted, respectful (smoke over the ruined palace)
  { const st = cut_(10), fh = Wd('five', 10) - st;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.05, note: 'quiet: muted wash, smoke drifting over the dark palace silhouette, ~500 KILLED OR WOUNDED slip; no bodies, no gore', draw(lt, d, t) {
      seaPage(14, 1240, t, 880, 230); shore(1250);
      K.palace(540, 1240, 1.0, { t, flag: 0, burn: 0.25 });
      ctx.fillStyle = 'rgba(70,62,58,0.42)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      for (let i = 0; i < 6; i++) K.smoke(((i * 230 + t * 30) % 1500) - 200, 380 + (i % 3) * 90, 1.3, 0.6, '#8C847A');
      K.slip('~500 KILLED OR WOUNDED', 540, 230, lt > fh ? eo(seg(lt, fh, fh + 0.5)) : 0, 0, 48);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); }

  // 15 · Khalid escaped to the German consulate: he hurries along the street into the door, which shuts
  { const st = cut_(11), es = Wd('escaped', 11) - st, ge = Wd('german', 11) - st;
    add({ id: 'S15', at: st, cam: [620, 900], zoom: 0.08, note: 'street: Khalid runs left to right into the consulate (black-white-red flag); door shuts; GERMAN CONSULATE slip', draw(lt, d, t) {
      K.parchment(15); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1400);
      for (let i = 0; i < 3; i++) K.smoke(80 + i * 140, 500 - i * 60, 0.9, 0.5, '#9A9288');
      cut(P_rr(-300, 1300, W + 600, 900, 0), '#D8C08A', { shadow: 0.5, edge: 4 });
      const arrive = 1.6, p = eio(seg(lt, 0, arrive));
      consulate(760, 1310, 1.05, t, lt < arrive ? 1 : 1 - eo(seg(lt, arrive, arrive + 0.3)));
      if (lt < arrive + 0.05) K.figure({ x: lerp(60, 760, p), y: 1330, h: 430, role: 'sultan', dir: 1, walk: lt * 14 });
      K.slip('GERMAN CONSULATE', 600, 230, lt > ge ? eob(seg(lt, ge, ge + 0.3)) : 0, -0.02, 54);
    } });
    cue(st, 'whoosh'); cue(st + es, 'zip', { gain: 0.5 }); cue(st + 1.65, 'slam', { gain: 0.4 }); cue(st + ge, 'pop', { gain: 0.5 }); }

  // 16 · then Britain made his supporters pay for the shells: the bill, a stamp on "pay", shells pop in on "shells"
  { const st = cut_(12), pa = Wd('pay', 12) - st, sh = Wd('shells', 12) - st;
    add({ id: 'S16', at: st, cam: [540, 800], zoom: 0.1, note: 'THE BILL slides in; 300,000 RUPEES + seal on "pay"; a row of shells pops in on "shells"', draw(lt, d, t) {
      K.parchment(16); ctx.fillStyle = 'rgba(122,100,70,0.22)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const p = eo(seg(lt, 0, 0.35)); ctx.save(); ctx.translate(540, lerp(1600, 800, p)); ctx.rotate(0.02);
      cut(P_rr(-420, -560, 840, 1060, 8), P.edge, { shadow: 0.9, edge: 0 });
      K.label('THE BILL', 0, -470, 80); ctx.strokeStyle = 'rgba(62,44,30,0.3)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-330, -370 + i * 50); ctx.lineTo(330 - i * 80, -370 + i * 50); ctx.stroke(); }
      if (lt > pa - 0.1) K.label('300,000 RUPEES', 0, -160, 66 * eob(seg(lt, pa - 0.1, pa + 0.2)), P.crimson);
      for (let i = 0; i < 8; i++) { const q = lt > sh - 0.1 ? eob(seg(lt, sh - 0.1 + i * 0.06, sh + i * 0.06 + 0.2)) : 0; if (q > 0) shell(-280 + i * 80, 120, q * 1.4); }
      if (lt > sh) K.label('FOR THE SHELLS', 0, 300, 50);
      ctx.restore();
      K.seal(850, 1290, lt > pa ? eob(seg(lt, pa, pa + 0.3)) * 0.9 : 0, 'B');
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.4, gain: 0.4 }); cue(st + pa, 'thud', { gain: 0.6 }); for (let i = 0; i < 8; i++) cue(st + sh + i * 0.06, 'tock', { gain: 0.3 }); }

  // 17 · thirty-eight minutes: the stopwatch stopped at 38, slip
  { const st = cut_(13), al = Wd('all', 13) - st;
    add({ id: 'S17', at: st, cam: [540, 860], zoom: 0.12, note: 'stopwatch close at 38 minutes, 38 MINUTES slip', draw(lt, d, t) {
      K.parchment(17); ctx.fillStyle = 'rgba(122,100,70,0.18)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      stopwatch(540, 880, 380, 38, { alarm: 0.8 });
      K.slip('38 MINUTES', 540, 165, eob(seg(lt, 0.05, 0.35)), -0.03, 72);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); }

  // 18 · ...because one man wouldn't leave by nine: back to the opening shot (palace, flag, 9:00 clock) so it loops
  { const st = Wd('all', 13) - 0.1, on = Wd('one', 13) - st, ni = Wd('nine', 13) - st;
    add({ id: 'S18', at: st, cam: [540, 760], zoom: 0.09, note: 'loop: the opening palace + ships framing; Khalid small in the doorway on "one"; clock 9:00 pops on "nine"', draw(lt, d, t) {
      seaPage(1, 1180, t, 860, 260);
      palm(80, 1190, 1.1, t); palm(1010, 1190, 1.0, t + 1);
      shore(1200); K.palace(540, 1190, 1.0, { t });
      if (lt > on - 0.1) K.figure({ x: 540, y: 1195, h: 200 * eob(seg(lt, on - 0.1, on + 0.25)), role: 'sultan', dir: 1 });
      waves(1300, t, 3, 1);
      K.warship(250, 1420, 0.42, { t, funnel: 1 }); K.warship(840, 1450, 0.48, { t: t + 2, dir: -1, funnel: 1 });
      if (lt > ni - 0.1) { const p = eob(seg(lt, ni - 0.1, ni + 0.25)); ctx.save(); ctx.translate(230, 330); ctx.scale(p, p); K.clock(0, 0, 115, 9, 0, { alarm: 0.9 }); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + on, 'pop', { gain: 0.5 }); cue(st + ni, 'tock', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
