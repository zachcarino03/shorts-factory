// HOW 20,000 EMUS BEAT THE AUSTRALIAN ARMY : the shot list (Paper Atlas). Everything is cut paper; no violence shown.
import { ctx, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell, line } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const { P, cut, P_rr, P_poly, P_circ } = K;

// ── set pieces (cut paper) ──
const GROUND = '#CDB27E', GROUND2 = '#B89B67', SCRUB = '#7E8B5A';
/** day page: parchment, pale sky to the horizon, sun, hills, ground */
function dayPage(seed, hz = 1150, sunX = 820) {
  K.parchment(seed); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, hz + 300);
  cut(P_circ(sunX, 330, 80), '#EFC66A', { shadow: 0.4, edge: 5 });
  cut(() => { ctx.beginPath(); ctx.moveTo(-300, hz + 20); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, hz - 40 - Math.sin(x * 0.006 + seed) * 40 - Math.sin(x * 0.017 + seed * 2) * 14); ctx.lineTo(W + 300, hz + 20); ctx.closePath(); }, '#BFA877', { shadow: 0.4, edge: 4 });
  cut(P_rr(-300, hz, W + 600, H - hz + 300, 0), GROUND, { shadow: 0.5, edge: 5 });
}
function bush(x, y, s = 1, c = SCRUB) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(() => { ctx.beginPath(); for (const [dx, dy, r] of [[-50, -30, 48], [0, -62, 60], [52, -30, 46], [0, -20, 50]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, TAU); } }, c, { shadow: 0.6, edge: 4 }); ctx.restore(); }
function fence(x0, x1, y, fall = 0, from = 0) {
  const posts = []; for (let x = x0; x <= x1; x += 150) posts.push(x);
  ctx.strokeStyle = '#6B5A44'; ctx.lineWidth = 4;
  for (let i = 0; i < posts.length - 1; i++) { const broke = fall > 0 && posts[i] >= from; if (broke) continue; for (const dy of [-70, -120]) { ctx.beginPath(); ctx.moveTo(posts[i], y + dy); ctx.lineTo(posts[i + 1], y + dy); ctx.stroke(); } }
  posts.forEach((x, i) => { const r = fall > 0 && x >= from ? fall * (i % 2 ? 1.2 : -1.1) : 0; ctx.save(); ctx.translate(x, y); ctx.rotate(r); cut(P_rr(-9, -150, 18, 150, 3), '#7A6248', { shadow: 0.5, edge: 3 }); ctx.restore(); });
}
/** a top-down emu dot for the paddock map */
function topEmu(x, y, a, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ell(0, 0, 22, 15, '#4A3A2C'); ell(24, 0, 8, 7, '#5D4A38'); ctx.restore(); }
/** simplified Australia (lon/lat → page) */
const AU = [[113.5, -22], [114, -26], [115, -30], [115, -33.5], [116, -35], [118, -35], [121, -34], [124, -33.5], [129, -31.6], [132, -32], [134, -33], [135.5, -34.8], [137.5, -35], [138, -34.5], [138.5, -35.5], [140, -37.5], [142, -38.4], [144, -38.2], [146.5, -39], [148, -37.8], [150, -37.3], [151.3, -33.8], [153, -31], [153.6, -28], [153, -25], [150.8, -23], [149, -20.5], [146.3, -19], [145.4, -16], [143.5, -14], [142.5, -10.7], [141.6, -13], [141.5, -16.5], [140, -17.6], [137.8, -16.3], [136.5, -14], [136.8, -12], [135, -12.2], [132.5, -11.4], [131, -12.2], [129.5, -15], [128, -15], [126, -14], [124.5, -16.4], [122.2, -17.5], [121, -19.5], [118.5, -20.3], [116.7, -20.6], [114.5, -21.8]];
const pj = ([lon, lat]) => [100 + (lon - 113) * 21.5, 520 + (-lat - 10) * 21.5];
function auMap() {
  K.parchment(21); ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = P.sea; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
  ctx.strokeStyle = 'rgba(62,44,30,0.16)'; ctx.lineWidth = 2; for (let x = 0; x <= W; x += 120) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); } for (let y = 40; y <= H; y += 130) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  cut(P_poly(AU.map(pj)), P.land, { shadow: 0.8, edge: 6 });
  cut(P_poly([[146, -40.6], [148.3, -40.9], [148, -43.2], [146.6, -43.5], [145.3, -42]].map(pj)), P.land, { shadow: 0.6, edge: 5 });
}
function scrollGround(t, speed, y, seed) { for (let i = 0; i < 9; i++) { const x = ((i * 260 - t * speed) % 2340 + 2340) % 2340 - 400; bush(x, y + (i % 3) * 18, 0.7 + rnd(i + seed) * 0.5, i % 2 ? SCRUB : '#6E7A4E'); } }
function shell(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); cut(P_rr(-16, -40, 32, 70, 6), '#B79A62', { shadow: 0.5, edge: 3 }); cut(() => { ctx.beginPath(); ctx.moveTo(-16, -40); ctx.quadraticCurveTo(0, -84, 16, -40); ctx.closePath(); }, '#8C7A5E', { shadow: 0.3, edge: 3 }); ctx.restore(); }

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut_ = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // 1 · title card over the emu army marching through the wheat; a tiny soldier appears on "army"
  { const ar = Wd('army', 0);
    add({ id: 'S01', at: 0, cam: [600, 900], zoom: 0.07, note: 'title card; lead emu + marching herd in the wheat; tiny soldier with gun on "army"', draw(lt, d, t) {
      dayPage(1, 1080);
      for (let i = 0; i < 9; i++) { const x = ((i * 150 + t * 90) % 1500) - 200; K.emu(x, 1090 + (i % 2) * 22, 210, { walk: t * 7 + i, dir: 1 }); }
      K.wheat(1120, 1240, t, 1);
      if (lt > ar - 0.1) { const p = eob(seg(lt, ar - 0.1, ar + 0.25)); ctx.save(); ctx.translate(170, 1240); ctx.scale(p, p); K.figure({ x: 0, y: 0, h: 330, role: 'soldier', dir: 1 }); K.lewisGun(150, 0, 0.42); ctx.restore(); }
      K.emu(740, 1420, 560, { walk: t * 5, dir: -1 });
      K.wheat(1300, 1500, t, 2);
    } });
    cue(0.02, 'whoosh'); cue(0.4, 'pop', { gain: 0.5 }); cue(ar, 'pop', { gain: 0.6 }); }

  // 2 · 1932: map of Australia, emus stream into the Western Australian wheatbelt
  { const st = cut_(1), fl = Wd('flock', 1) - st, wh = Wd('wheat', 1) - st, wa = Wd('western', 1) - st;
    add({ id: 'S02', at: st, cam: [400, 900], zoom: 0.1, note: 'Australia map, 1932 ribbon, emu routes into the wheatbelt, WESTERN AUSTRALIA slip', draw(lt, d, t) {
      auMap();
      const belt = pj([117.6, -31.2]);
      if (lt > wh - 0.1) { const p = eob(seg(lt, wh - 0.1, wh + 0.3)); ctx.save(); ctx.translate(...belt); ctx.scale(p, p); cut(() => { ctx.beginPath(); ctx.ellipse(0, 0, 95, 70, -0.5, 0, TAU); }, '#E3BC5C', { shadow: 0.5, edge: 4 }); ctx.strokeStyle = P.crimson; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 95, 70, -0.5, 0, TAU); ctx.stroke(); ctx.restore(); }
      const routes = [[pj([126, -26]), pj([122, -29]), belt], [pj([124, -22.5]), pj([120.5, -26.5]), belt], [pj([127, -31]), pj([122, -31.5]), belt]];
      if (lt > fl - 0.1) routes.forEach((r, i) => { const p = eio(seg(lt, fl - 0.1 + i * 0.15, fl + 2.0 + i * 0.15)); const hd = K.dashedRoute(r, p); for (let k = 0; k < 3; k++) topEmu(hd[0] - Math.cos(hd[2]) * k * 40, hd[1] - Math.sin(hd[2]) * k * 40, hd[2], 1.1); });
      K.ribbon('1932', 540, 300, eob(seg(lt, 0.05, 0.45)));
      K.slip('WESTERN AUSTRALIA', 330, 1170, lt > wa ? eob(seg(lt, wa, wa + 0.3)) : 0, -0.03, 46);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + fl, 'slide', { dur: 1.8, gain: 0.6 }); cue(st + wh, 'pop'); cue(st + wa, 'pop', { gain: 0.6 }); }

  // 3 · eating crops, smashing fences
  { const st = cut_(2), sm = Wd('smashing', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 1000], zoom: 0.1, note: 'emus pecking the wheat, fence posts fall on "smashing"', draw(lt, d, t) {
      dayPage(3, 1000, 260);
      fence(-60, 1160, 1060, lt > sm ? eob(seg(lt, sm, sm + 0.35)) * 0.9 : 0, 380);
      K.wheat(1080, 1180, t, 3, (x) => x > 200 && x < 420);
      K.emu(300, 1210, 380, { peck: 0.5 + 0.5 * Math.sin(lt * 6), dir: 1 });
      K.emu(800, 1230, 430, { walk: lt * 4, dir: -1, peck: lt > sm ? 0 : 0.5 + 0.5 * Math.sin(lt * 5 + 1) });
      K.wheat(1220, 1320, t, 4, (x) => x > 620 && x < 900);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'plop', { gain: 0.4 }); cue(st + 0.7, 'plop', { gain: 0.4 }); cue(st + sm, 'slam', { gain: 0.6 }); cue(st + sm + 0.15, 'thud', { gain: 0.5 }); }

  // 4 · the farmers were ex-soldiers
  { const st = cut_(3), ex = Wd('ex-soldiers', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 950], zoom: 0.09, note: 'two farmer-veterans with medals in front of their wheat; EX-SOLDIERS slip + old army hat', draw(lt, d, t) {
      dayPage(4, 1050, 860); K.wheat(1060, 1120, t, 5);
      for (const [x, dir] of [[360, 1], [720, -1]]) { K.figure({ x, y: 1230, h: 620, role: 'worker', dir }); cut(P_circ(x + dir * 30, 1230 - 400, 20), P.gold, { shadow: 0.4, edge: 3 }); rr(x + dir * 30 - 8, 1230 - 440, 16, 26, 3); ctx.fillStyle = P.crimson; ctx.fill(); }
      if (lt > ex) { const p = eob(seg(lt, ex, ex + 0.35)); K.slip('EX-SOLDIERS', 540, 300, p, -0.03, 60); ctx.save(); ctx.translate(540, 470); ctx.scale(p, p); ctx.rotate(-0.1); cut(() => { ctx.beginPath(); ctx.ellipse(0, 0, 130, 28, 0, 0, TAU); }, '#8A7650', { shadow: 0.5, edge: 4 }); cut(() => { ctx.beginPath(); ctx.arc(0, -4, 66, Math.PI, TAU); ctx.closePath(); }, '#8A7650', { shadow: 0.3, edge: 4 }); rr(-68, -16, 136, 14, 4); ctx.fillStyle = P.ink; ctx.fill(); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + ex, 'pop'); }

  // 5 · so they asked for machine guns (a letter with a seal; a gun drawn on it)
  { const st = Wd('so', 3) - 0.08, mg = Wd('machine', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 820], zoom: 0.12, note: 'a request letter slides in, seal stamps, a machine gun appears on "machine"', draw(lt, d, t) {
      K.parchment(5); ctx.fillStyle = 'rgba(122,100,70,0.25)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      const p = eo(seg(lt, 0, 0.4)); ctx.save(); ctx.translate(540, lerp(1500, 820, p)); ctx.rotate(-0.04);
      cut(P_rr(-340, -520, 680, 900, 8), P.edge, { shadow: 0.9, edge: 0 });
      K.label('TO THE MINISTER', 0, -430, 46); ctx.strokeStyle = 'rgba(62,44,30,0.35)'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-260, -340 + i * 56); ctx.lineTo(260 - (i === 3 ? 160 : 0), -340 + i * 56); ctx.stroke(); }
      if (lt > mg - 0.1) { const q = eob(seg(lt, mg - 0.1, mg + 0.25)); ctx.save(); ctx.translate(40, 80); ctx.scale(q * 0.85, q * 0.85); K.lewisGun(0, 0, 1); ctx.restore(); K.label('PLEASE SEND', 0, 200, 50, P.crimson); }
      K.seal(220, 300, eob(seg(lt, 0.45, 0.7)) * 0.9, 'W');
      ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.5 }); cue(st + mg, 'pop'); }

  // 6 · and the army sent them (a truck rolls in)
  { const st = cut_(4), ar = Wd('army', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 1000], zoom: 0.08, note: 'army truck rolls in across the plain and stops', draw(lt, d, t) {
      dayPage(6, 1040, 300); for (let i = 0; i < 5; i++) bush(80 + i * 240, 1060, 0.6 + rnd(i) * 0.4);
      const p = eo(seg(lt, 0, Math.max(0.6, d - 0.3))); K.truck(lerp(-500, 520, p), 1230, 1.25, t * (1 - p * 0.95), 3 * (1 - p), (x0, yt) => { cut(P_rr(x0 - 120, yt - 60, 90, 60, 4), '#6B5A3C', { shadow: 0.5, edge: 3 }); cut(P_rr(x0 - 20, yt - 60, 90, 60, 4), '#6B5A3C', { shadow: 0.5, edge: 3 }); });
      K.slip('THE ARMY', 540, 330, lt > ar ? eob(seg(lt, ar, ar + 0.3)) : 0, 0.02, 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.5 }); cue(st + ar, 'pop'); }

  // 7 · three soldiers, two guns, ten thousand bullets
  { const st = Wd('three', 4) - 0.1, tw = Wd('two', 4) - st, tn = Wd('ten', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 800], zoom: 0.06, note: 'tally: 3 soldiers pop in, 2 Lewis guns, 10,000 bullets', draw(lt, d, t) {
      dayPage(7, 1060, 900);
      for (let i = 0; i < 3; i++) { const p = eob(seg(lt, i * 0.12, i * 0.12 + 0.3)); if (p <= 0) continue; ctx.save(); ctx.translate(250 + i * 290, 1230); ctx.scale(1, p); K.figure({ x: 0, y: 0, h: 430, role: 'soldier', dir: i === 2 ? -1 : 1 }); ctx.restore(); }
      K.slip('3 SOLDIERS', 540, 250, eob(seg(lt, 0, 0.3)), -0.02, 52);
      for (let i = 0; i < 2; i++) { const p = lt > tw ? eob(seg(lt, tw + i * 0.15, tw + i * 0.15 + 0.3)) : 0; if (p <= 0) continue; ctx.save(); ctx.translate(300 + i * 440, 520); ctx.scale(p * 0.5, p * 0.5); K.lewisGun(0, 0, 1); ctx.restore(); }
      if (lt > tn) { const p = eob(seg(lt, tn, tn + 0.3)); K.slip('10,000 BULLETS', 540, 640, p, 0.02, 52); }
    } });
    cue(st, 'pop', { gain: 0.6 }); cue(st + 0.12, 'pop', { gain: 0.5 }); cue(st + 0.24, 'pop', { gain: 0.5 }); cue(st + tw, 'thud', { gain: 0.5 }); cue(st + tw + 0.15, 'thud', { gain: 0.5 }); cue(st + tn, 'pop'); }

  // 8 · emus run at nearly 50 km/h
  { const st = cut_(5), ff = Wd('fifty', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.08, note: 'emu sprinting, landscape scrolling, speed lines, 50 KM/H slip', draw(lt, d, t) {
      K.parchment(8); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1350); cut(P_circ(200, 330, 70), '#EFC66A', { shadow: 0.4, edge: 5 });
      cut(P_rr(-300, 1050, W + 600, 1200, 0), GROUND, { shadow: 0.5, edge: 5 }); scrollGround(t, 900, 1060, 8);
      ctx.strokeStyle = 'rgba(62,44,30,0.45)'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = 720 + i * 70, x = ((i * 190 - t * 1400) % 1300 + 1300) % 1300 - 100; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 160, y); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const a = clamp(1 - ((t * 3 + i / 6) % 1)); circle(380 - ((t * 3 + i / 6) % 1) * 300, 1170 - ((t * 3 + i / 6) % 1) * 60, 20 + (1 - a) * 30, `rgba(150,120,80,${0.5 * a})`); }
      K.emu(560, 1200, 560, { walk: t * 16, run: 1, dir: 1 });
      if (lt > ff - 0.1) K.slip('~50 KM/H', 540, 330, eob(seg(lt, ff - 0.1, ff + 0.25)), -0.03, 70);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 2.4, gain: 0.5 }); cue(st + ff, 'pop'); }

  // 9 · they split into tiny groups (top-down paddock)
  { const st = cut_(6), sa = Wd('started', 6) - st, sp = Wd('split', 6) - st;
    const G = 6, birds = Array.from({ length: 36 }, (_, i) => ({ g: i % G, ox: (rnd(i) - 0.5) * 80, oy: (rnd(i + 9) - 0.5) * 80, bx: (rnd(i + 3) - 0.5) * 300, by: (rnd(i + 5) - 0.5) * 300 }));
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.06, note: 'top-down paddock: one big flock; gun at the edge; on "split" it bursts into 6 small groups', draw(lt, d, t) {
      K.parchment(9); ctx.fillStyle = '#D9C391'; ctx.fillRect(-300, -300, W + 600, H + 600);
      ctx.strokeStyle = 'rgba(62,44,30,0.25)'; ctx.lineWidth = 4; for (let y = 140; y < 1300; y += 90) { ctx.beginPath(); ctx.moveTo(-100, y); ctx.lineTo(1180, y + 30); ctx.stroke(); }
      fence(-60, 1160, 1220, 0); [[120, 300], [960, 260], [100, 1080], [980, 1100]].forEach(([x, y], i) => bush(x, y, 0.8 + i * 0.05));
      const cx = 540, cy = 720, p = lt > sp ? eo(seg(lt, sp, sp + 1.2)) : 0;
      if (lt > sp) for (let g = 0; g < G; g++) { const a = g / G * TAU + 0.4; K.dashedRoute([[cx, cy], [cx + Math.cos(a) * 470, cy + Math.sin(a) * 430]], p); }
      birds.forEach((b, i) => { const a = b.g / G * TAU + 0.4, gx = cx + Math.cos(a) * 470 * p, gy = cy + Math.sin(a) * 430 * p, x = lerp(cx + b.bx, gx + b.ox, p) + Math.sin(t * 3 + i) * 6, y = lerp(cy + b.by, gy + b.oy, p) + Math.cos(t * 2.5 + i) * 6; topEmu(x, y, p > 0 ? a : Math.sin(t + i) * 0.6, 1.3); });
      if (lt > sa - 0.1) { ctx.save(); ctx.translate(140, 1180); ctx.scale(0.5, 0.5); ctx.rotate(-0.5); K.lewisGun(0, 0, 1); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + sa, 'tock', { gain: 0.6 }); cue(st + sp, 'zip', { gain: 0.6 }); cue(st + sp + 0.05, 'whoosh', { gain: 0.6 }); }

  // 10 · a thousand emus walked into one ambush, and the gun jammed
  { const st = cut_(7), th = Wd('thousand', 7) - st, am = Wd('ambush', 7) - st, jm = Wd('jammed', 7) - st;
    add({ id: 'S10', at: st, cam: [380, 1000], zoom: 0.12, note: 'dam scene: rows of emus walk in; the hidden gun is revealed on "ambush"; spring pops out + JAMMED on "jammed"', draw(lt, d, t) {
      dayPage(10, 960, 880);
      cut(() => { ctx.beginPath(); ctx.ellipse(620, 1080, 300, 60, 0, 0, TAU); }, P.sea, { shadow: 0.4, edge: 5 });
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = 760 - lt * 60 + i * 110 + r * 55, y = 990 + r * 45; if (x < 560 || x > 1200) continue; K.emu(x, y, 150 + r * 25, { walk: t * 7 + i + r, dir: -1 }); }
      const rev = lt > am ? eo(seg(lt, am, am + 0.4)) : 0, jam = lt > jm ? seg(lt, jm, jm + 0.5) : 0;
      ctx.save(); ctx.translate(230, 1200); K.lewisGun(0, 0, 0.7 * (0.85 + 0.15 * rev), 0.04); if (jam > 0) { ctx.save(); ctx.translate(-60, -150 - eob(jam) * 140); ctx.rotate(jam * 6); ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.beginPath(); for (let k = 0; k < 40; k++) ctx.lineTo(Math.cos(k * 0.8) * 22, -k * 2.4); ctx.stroke(); ctx.restore(); } ctx.restore();
      for (const [x, y, s] of [[110, 1210, 1.3], [300, 1230, 1.2], [200, 1260, 1.4]]) { ctx.save(); ctx.translate(lerp(0, x < 200 ? -160 : 160, rev), 0); bush(x, y, s, '#6E7A4E'); ctx.restore(); }
      K.slip('1,000+ EMUS', 640, 300, lt > th ? eob(seg(lt, th, th + 0.3)) : 0, -0.03, 56);
      if (jam > 0) K.slip('JAMMED!', 330, 680, eob(seg(lt, jm, jm + 0.3)), 0.05, 64);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop'); cue(st + am, 'slide', { dur: 0.5, gain: 0.5 }); cue(st + jm, 'boing', { gain: 0.6 }); }

  // 11 · a gun on a truck, too bumpy to aim
  { const st = cut_(8), bm = Wd('bumpy', 8) - st;
    add({ id: 'S11', at: st, cam: [420, 1000], zoom: 0.08, note: 'truck with gunner bounces over rough ground; emus pull away to the right', draw(lt, d, t) {
      K.parchment(11); ctx.fillStyle = P.sky; ctx.fillRect(-300, -300, W + 600, 1350);
      cut(() => { ctx.beginPath(); ctx.moveTo(-300, 2200); ctx.lineTo(-300, 1180); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, 1180 + Math.sin((x + t * 700) * 0.03) * 16); ctx.lineTo(W + 300, 2200); ctx.closePath(); }, GROUND, { shadow: 0.5, edge: 5 });
      scrollGround(t, 500, 1100, 11);
      for (let i = 0; i < 4; i++) K.emu(640 + i * 110 + lt * 40, 1140 + (i % 2) * 30, 230, { walk: t * 15 + i, run: 1, dir: 1 });
      const hard = lt > bm ? 1 : 0.4;
      K.truck(280, 1260, 0.95, t, 9 * hard, (x0, yt) => { ctx.save(); ctx.translate(x0 + 30, yt); ctx.rotate(Math.sin(t * 19) * 0.12 * hard); K.figure({ x: -60, y: 0, h: 300, role: 'soldier', dir: 1, arm: 40 }); K.lewisGun(40, -20, 0.42, -0.05 + Math.sin(t * 23) * 0.25 * hard); ctx.restore(); });
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 8; i++) cue(st + 0.2 + i * 0.4, 'thud', { gain: 0.35 }); cue(st + bm, 'boing', { gain: 0.5 }); }

  // 12 · the army's own report: about ten bullets for every emu
  { const st = cut_(9), tn = Wd('ten', 9) - st, ev = Wd('every', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 850], zoom: 0.08, note: 'the official report sheet; 10 shells pop in a row, then = 1 emu', draw(lt, d, t) {
      K.parchment(12); ctx.fillStyle = 'rgba(122,100,70,0.22)'; ctx.fillRect(-300, -300, W + 600, H + 600);
      ctx.save(); ctx.translate(540, 820); ctx.rotate(0.02); cut(P_rr(-420, -560, 840, 1060, 8), P.edge, { shadow: 0.9, edge: 0 });
      K.label('REPORT', 0, -470, 70); K.label('MAJOR MEREDITH · 1932', 0, -390, 34, P.sepia);
      ctx.strokeStyle = 'rgba(62,44,30,0.3)'; ctx.lineWidth = 5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-330, -310 + i * 50); ctx.lineTo(330 - i * 80, -310 + i * 50); ctx.stroke(); }
      for (let i = 0; i < 10; i++) { const p = lt > tn ? eob(seg(lt, tn + i * 0.07, tn + i * 0.07 + 0.25)) : 0; if (p > 0) shell(-315 + (i % 5) * 70, -40 + Math.floor(i / 5) * 120, p * 1.05); }
      if (lt > ev - 0.2) { const p = eob(seg(lt, ev - 0.2, ev + 0.15)); ctx.save(); ctx.scale(1, 1); ctx.globalAlpha = clamp(p); ctx.font = '700 120px Caladea'; ctx.fillStyle = P.crimson; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('=', 90, 20); ctx.restore(); K.emu(260, 150, 300 * p, { dir: -1 }); }
      ctx.restore();
      K.seal(860, 1240, lt > 0.3 ? eob(seg(lt, 0.3, 0.55)) * 0.8 : 0, 'R');
    } });
    cue(st, 'whoosh'); cue(st + 0.35, 'thud', { gain: 0.5 }); for (let i = 0; i < 10; i++) cue(st + tn + i * 0.07, 'tock', { gain: 0.35 }); cue(st + ev, 'pop'); }

  // 13 · the soldiers went home, and the emus won (crown)
  { const st = cut_(10), wo = Wd('won', 10) - st;
    add({ id: 'S13', at: st, cam: [600, 900], zoom: 0.1, note: 'truck drives off left; the lead emu on the hill gets a gold crown on "won"', draw(lt, d, t) {
      dayPage(13, 1100, 860);
      cut(() => { ctx.beginPath(); ctx.moveTo(380, 1110); ctx.quadraticCurveTo(720, 820, 1200, 900); ctx.lineTo(1200, 1200); ctx.lineTo(380, 1200); ctx.closePath(); }, '#C4A46C', { shadow: 0.5, edge: 5 });
      K.truck(lerp(240, -420, eio(seg(lt, 0, 1.6))), 1220, 0.6, t, 2);
      for (let i = 0; i < 5; i++) K.emu(860 + i * 70 - 70, 930 + Math.abs(i - 2) * 30, 190, { walk: t * 2 + i, peck: i % 2 ? 0.3 : 0, dir: -1 });
      const cr = lt > wo - 0.05;
      K.emu(700, 1000, 470, { dir: -1, crown: cr && eob(seg(lt, wo - 0.05, wo + 0.25)) > 0.3 });
      K.wheat(1240, 1320, t, 13);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.4, gain: 0.4 }); cue(st + wo, 'sparkle', { dur: 1.2 }); }

  return { shots: S, cues: CUES };
}
