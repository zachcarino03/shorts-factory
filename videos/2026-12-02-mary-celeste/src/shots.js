// THE SHIP THAT SAILED ON WITHOUT ITS CREW (Mary Celeste, 1872): the shot list (Night File 3D).
// Night sea under one moon; deck shots lit by one swinging lantern; the ten missing people glow red (they are the subject).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets3d.js';
import * as K from './core/kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerpV = (a, b, k) => a.clone().lerp(b, k);
const NIGHT = { exposure: 1.3, bloom: 0.6, bloomThreshold: 0.78, vignette: 0.6, grain: 0.05, warm: 0 };
/** paper insert drawn in 2D: lines = [text, size, color, dy] */
function paper(x, y, w, h, rot, lines, sc = 1) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40;
  rr(-w / 2, -h / 2, w, h, 6); ctx.fillStyle = K.P.paper; ctx.fill(); ctx.shadowBlur = 0; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  lines.forEach(([txt, size, col, dy]) => { ctx.font = `700 ${size}px FreeMono`; ctx.fillStyle = col || K.P.ink; ctx.fillText(txt, -w / 2 + 40, -h / 2 + dy); });
  ctx.restore();
}
const label = (txt, x, y, a = 1, size = 40, col = K.P.cream) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px FreeMono`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14; ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore(); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.1);
  const cam = camera(40);
  const SEA = SETS.seaNight(), HOLD = SETS.shipHold(), D = SEA.DECK;
  const witness = () => { const h = new Human({ face: false }); h.setAllMaterial(SETS.witnessMat()); return h; };
  const w1 = witness(), w2 = witness(); SEA.ship.add(w1.group, w2.group);
  w1.group.position.set(-0.55, D, 0.7); w1.group.rotation.y = 2.6; w2.group.position.set(0.6, D, -1.9); w2.group.rotation.y = -0.4;
  const render = (scene, focusP, extra = {}) => { const f = extra.fov || 40; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } E.render(scene, cam, { ...NIGHT, focus: cam.position.distanceTo(focusP), aperture: 0.0008, ...extra }); };
  const sea = (t, o = {}) => { w1.group.visible = w2.group.visible = !!o.crew; SEA.update(t, o); };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const look = (p, at) => { cam.position.copy(p); cam.lookAt(at); };

  // 1 · the ship alone under the moon
  add({ id: 'S01', at: 0, note: 'wide: the ship drifting toward the moon, slow push-in', draw(lt, d, t, blit) {
    sea(t, { lifeboat: false }); look(lerpV(V3(12, 4, 17), V3(9, 3.4, 13), eio(lt / d)), V3(-1.2, 4.5, -1)); render(SEA.scene, V3(0, 4, 0)); blit();
  } });
  cue(0.2, 'slide', { dur: 2.2, gain: 0.35 });

  // 2 · it kept sailing without them: the empty helm, sails moving
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'behind the empty wheel looking forward, lantern swinging', draw(lt, d, t, blit) {
      sea(t, { lantern: true }); look(lerpV(V3(5.0, D + 4.2, 11), V3(4.2, D + 3.8, 9.6), eio(lt / d)), V3(0, D + 1.6, 1.5)); render(SEA.scene, V3(0, D + 1.2, 4)); blit();
    } });
    cue(st, 'whoosh', { gain: 0.45 }); }

  // 3 · the date, the ship tiny on the horizon
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'low over the water, ship small in the distance, date types on', draw(lt, d, t, blit) {
      sea(t, {}); look(lerpV(V3(-7, 1.5, 42), V3(-6, 1.4, 38), eio(lt / d)), V3(0, 4, 0)); render(SEA.scene, V3(0, 3, 0), { fov: 34 }); blit();
      K.dateStamp('DEC 4, 1872', 'NORTH ATLANTIC', clamp(lt / 1.6), 80, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'tock', { gain: 0.4 }); }

  // 4 · a passing ship finds the Mary Celeste: her name on the stern
  { const st = cut(3), nm = Wd('celeste', 3) - st;
    add({ id: 'S04', at: st, note: 'push in on the stern; the name reads on "Celeste"', draw(lt, d, t, blit) {
      sea(t, {}); look(lerpV(V3(3.4, 1.6, 15), V3(1.4, 1.3, 10.4), eio(lt / d)), V3(0, D - 0.2, 6.5)); render(SEA.scene, V3(0, D - 0.3, 6.5), { fov: 36 }); blit();
      if (lt > nm) { const [x, y] = toScreen(SEA.ship.localToWorld(V3(0, D - 0.35, 6.55))); K.redCircle(x, y, 300, 90, seg(lt, nm, nm + 0.5)); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + nm, 'slide', { dur: 0.5, gain: 0.35 }); }

  // 5 · they climb aboard: two dark figures on an empty deck
  { const st = cut(4), nb = Wd("nobody's", 4) - st;
    add({ id: 'S05', at: st, note: 'boarding party (dark, red rim) look around the deck', draw(lt, d, t, blit) {
      sea(t, { lantern: true, lifeboat: false, crew: true, moon: 1.4 });
      w1.pose({ head: [0, lerp(-30, 40, eio(clamp(lt / d))), 0], shR: [20, 0, 8], elR: 30 }); w2.pose({ head: [5, lerp(35, -25, eio(clamp((lt - 0.5) / d))), 0] });
      look(lerpV(V3(2.4, D + 1.9, 5.6), V3(1.7, D + 1.75, 4.3), eio(lt / d)), V3(0, D + 1.1, -1.5)); render(SEA.scene, V3(0, D + 1, -0.5)); blit();
    } });
    cue(st, 'thud', { gain: 0.4 }); cue(st + nb, 'slide', { dur: 1.2, gain: 0.3 }); }

  // 6 · the hold: 1,701 barrels still there
  { const st = cut(5);
    add({ id: 'S06', at: st, note: 'dolly down the aisle of barrels under one lantern', draw(lt, d, t, blit) {
      HOLD.update(t, { water: 0.18 }); look(lerpV(V3(0, 1.45, 1.6), V3(0, 1.3, 0.2), eio(lt / d)), V3(0, 0.7, -6)); render(HOLD.scene, V3(0, 0.8, -2.5), { fov: 52 }); blit();
      K.dateStamp('1,701 BARRELS', 'OF ALCOHOL', clamp(lt / 1.4), 80, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'tock', { gain: 0.35 }); }

  // 7 · six months of food and water (paper insert over the hold)
  { const st = cut(6), fd = Wd('food', 6) - st, wt = Wd('water', 6) - st;
    add({ id: 'S07', at: st, note: 'provisions list, food then water tick on', draw(lt, d, t, blit) {
      HOLD.update(t, { water: 0.18 }); look(V3(-0.6, 1.4, 0.8), V3(0, 0.8, -5)); render(HOLD.scene, V3(0, 1, 6), { fov: 52, aperture: 0.01, maxblur: 0.014, exposure: 0.9 }); blit();
      const k = eo(clamp(lt / 0.5)), py = lerp(1100, 820, k);
      paper(540, py, 820, 440, 0.03, [['ON BOARD WHEN FOUND', 36, K.P.redDeep, 70], ['FOOD ........ 6 MONTHS', 44, lt > fd ? null : 'rgba(6,7,10,0.18)', 190], ['WATER ....... 6 MONTHS', 44, lt > wt ? null : 'rgba(6,7,10,0.18)', 280], ['CREW ........ NONE', 44, K.P.red, 390]], k);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + fd, 'tock', { gain: 0.35 }); cue(st + wt, 'tock', { gain: 0.35 }); }

  // 8 · but the only lifeboat is gone: the empty chocks on the hatch
  { const st = cut(7), gn = Wd('gone', 7) - st;
    add({ id: 'S08', at: st, note: 'looking down on the main hatch, empty chocks, red circle on "gone"', draw(lt, d, t, blit) {
      sea(t, { lantern: true, lifeboat: lt < gn, moon: 1.4 }); look(lerpV(V3(3.0, D + 5.0, -4.8), V3(2.6, D + 4.6, -4.3), eio(lt / d)), V3(0, D + 0.3, -0.4)); render(SEA.scene, V3(0, D, -0.6)); blit();
      if (lt > gn - 0.1) { const [x, y] = toScreen(SEA.ship.localToWorld(V3(0, D + 0.3, -0.6))); K.redCircle(x, y, 260, 150, seg(lt, gn - 0.1, gn + 0.45)); }
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + gn, 'thud', { gain: 0.55 }); }

  // 9-10 · the ten people (2D figures over the dark sea), then they fade
  const fam = [{ w: 'captain', x: 300, h: 600, n: 'CAPT. BRIGGS' }, { w: 'wife', x: 560, h: 560, n: 'SARAH' }, { w: 'daughter', x: 790, h: 300, n: 'SOPHIA, 2' }];
  { const st = cut(8), en = cut(10), cr = Wd('crew', 9), ag = Wd('again', 9);
    add({ id: 'S09', at: st, note: 'captain, wife, daughter appear on their words; seven crew on "crew"; all fade on "again"', draw(lt, d, t, blit) {
      sea(t, {}); look(V3(6, 2.2, 26), V3(0, 4, 0)); render(SEA.scene, V3(0, 0, 60), { aperture: 0.012, maxblur: 0.016, exposure: 0.75 }); blit();
      const T = st + lt, fadeAll = seg(T, ag, ag + 1.0);
      for (let i = 0; i < 7; i++) { const a = seg(T, cr + i * 0.05, cr + 0.3 + i * 0.05); if (a > 0) K.figure({ x: 150 + i * 130, y: 820, h: 300, glow: true, dim: Math.max(1 - a * 0.75, fadeAll) }); }
      fam.forEach((f, i) => { const s = Wd(f.w, 8) - 0.05, a = seg(T, s, s + 0.3); if (a <= 0) return; K.figure({ x: f.x, y: 1200, h: f.h, glow: true, dim: Math.max(1 - a, fadeAll) }); label(f.n, f.x, 1200 - f.h - 60, a * (1 - seg(T, cr - 0.2, cr + 0.1)), 40); });
    } });
    cue(st, 'whoosh', { gain: 0.4 }); fam.forEach((f) => cue(Wd(f.w, 8), 'tock', { gain: 0.3 })); cue(cr, 'slide', { dur: 0.6, gain: 0.3 }); cue(ag, 'slide', { dur: 1.4, gain: 0.35 }); }

  // 11 · the last log entry (log slate insert)
  { const st = cut(10), er = Wd('earlier', 10) - st;
    add({ id: 'S11', at: st, note: 'the log slate: Nov 25, Santa Maria, circled on "earlier"', draw(lt, d, t, blit) {
      sea(t, { lantern: true }); look(V3(1.2, D + 1.7, 3.0), V3(0, D + 1.2, -3)); render(SEA.scene, V3(0, 0, 40), { aperture: 0.012, maxblur: 0.016, exposure: 0.85 }); blit();
      const k = eo(clamp(lt / 0.5)), py = lerp(1100, 800, k);
      paper(540, py, 840, 480, -0.03, [['SHIP’S LOG · LAST ENTRY', 34, K.P.redDeep, 70], ['NOV 25, 1872', 70, null, 190], ['SANTA MARIA ISLAND', 44, null, 290], ['6 MILES OFF', 40, '#6A6458', 370]], k);
      if (lt > er) K.redCircle(540 - 80, py - 240 + 166, 290, 70, seg(lt, er, er + 0.5));
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + er, 'slide', { dur: 0.5, gain: 0.35 }); }

  // 12 · four hundred miles away (a chart: island → where she was found)
  { const st = cut(11), mi = Wd('miles', 11) - st;
    add({ id: 'S12', at: st, note: 'chart: red dashed line from the island to the X, 400 MILES', draw(lt, d, t, blit) {
      sea(t, {}); look(V3(6, 2.2, 26), V3(0, 4, 0)); render(SEA.scene, V3(0, 0, 60), { aperture: 0.012, maxblur: 0.016, exposure: 0.75 }); blit();
      ctx.save(); ctx.translate(540, 820); ctx.rotate(0.02); ctx.shadowColor = 'rgba(0,0,0,0.7)'; ctx.shadowBlur = 40; rr(-430, -300, 860, 600, 6); ctx.fillStyle = K.P.paper; ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = '#A99F88'; ctx.beginPath(); ctx.ellipse(-300, 40, 38, 24, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.font = '700 32px FreeMono'; ctx.fillStyle = K.P.ink; ctx.textAlign = 'center'; ctx.fillText('SANTA MARIA', -300, 110); ctx.fillText('NOV 25', -300, 150);
      const p = eio(clamp((lt - 0.2) / 1.2)); ctx.setLineDash([22, 16]); ctx.strokeStyle = K.P.red; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-250, 20); ctx.lineTo(-250 + 520 * p, 20 - 120 * p); ctx.stroke(); ctx.setLineDash([]);
      if (p >= 1) { ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(250, -130); ctx.lineTo(310, -70); ctx.moveTo(310, -130); ctx.lineTo(250, -70); ctx.stroke(); ctx.fillStyle = K.P.ink; ctx.fillText('FOUND DEC 4', 280, -170); }
      if (lt > mi) { ctx.globalAlpha = seg(lt, mi, mi + 0.2); ctx.font = '700 80px FreeMono'; ctx.fillStyle = K.P.red; ctx.fillText('400 MILES', 0, 200); }
      ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + mi, 'tock', { gain: 0.4 }); }

  // 13 · one theory: the pump (back in the hold, water rising)
  { const st = cut(12), pm = Wd('pump', 12) - st, sk = Wd('sinking', 12) - st;
    add({ id: 'S13', at: st, note: 'the pump in pieces by the water; water creeps up on "sinking"', draw(lt, d, t, blit) {
      HOLD.update(t, { water: lerp(0.18, 0.36, eio(seg(lt, sk - 0.3, sk + 0.9))) });
      look(lerpV(V3(0.5, 1.45, 0.9), V3(0.3, 1.3, 0.35), eio(lt / d)), V3(-0.25, 0.6, -1.2)); render(HOLD.scene, V3(-0.25, 0.8, -1.2), { fov: 50 }); blit();
      K.dateStamp('THEORY', lt > pm ? 'A CLOGGED PUMP' : '', clamp(lt / 1.0), 80, 300);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + pm, 'tock', { gain: 0.35 }); cue(st + sk - 0.3, 'bubbles', { dur: 1.4, gain: 0.25 }); }

  // 14 · they take the lifeboat, the ship sails on alone
  { const st = cut(13), lb = Wd('lifeboat', 13) - st, al = Wd('sailed', 13) - st;
    add({ id: 'S14', at: st, note: 'the lifeboat with ten red figures; the ship sails away from it', draw(lt, d, t, blit) {
      const away = eio(seg(lt, al - 0.6, d + 0.6));
      sea(t, { boat: { x: -2.2, z: 13 - lt * 0.15, ry: -0.4 }, shipZ: -away * 9 });
      look(lerpV(V3(-1.0, 2.2, 22), V3(-1.3, 2.0, 21), eio(lt / d)), V3(-1.5, 1.2, 10)); render(SEA.scene, V3(-2.2, 0.5, 13), { fov: 46 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + al, 'slide', { dur: 1.8, gain: 0.35 }); }

  // 15 · the ship was found; the ten people never were: UNSOLVED
  { const st = cut(14), pp = Wd('people', 14) - st, wr = Wd('were', 14) - st;
    add({ id: 'S15', at: st, note: 'ship far off on the moonlit sea, then the case file slams with UNSOLVED', draw(lt, d, t, blit) {
      sea(t, { shipZ: -9 }); look(lerpV(V3(9, 2.4, 30), V3(8, 2.2, 26), eio(lt / d)), V3(0, 4, -9)); render(SEA.scene, V3(0, 4, -9), lt > pp ? { aperture: 0.01, maxblur: 0.014, exposure: 0.85 } : {}); blit();
      if (lt > pp - 0.15) K.caseFile(540, lerp(1500, 860, eob(seg(lt, pp - 0.15, pp + 0.3))), 1.3, 'MARY CELESTE · 1872', lt > wr ? seg(lt, wr, wr + 0.25) : 0, -0.04);
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + pp, 'thud', { gain: 0.5 }); cue(st + wr, 'slam'); }

  return { shots: S, cues: CUES };
}
