// WHY DO WE HICCUP? : shot list (Deep Dive 3D). Kitchen (the farmer) → x-ray (diaphragm) → throat macro (vocal folds)
// → womb (baby hiccups) → pond (tadpoles) → x-ray baby brain → back to the kitchen with a tadpole in a glass.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import * as BR from './core/breath.js';
import { label, pill, soundRings } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
// hiccup impulse: 1 right at each beat, decaying fast
const hicAt = (lt, beats) => beats.reduce((a, b) => Math.max(a, lt >= b ? Math.exp(-(lt - b) * 11) : 0), 0);
const every = (from, to, step) => { const r = []; for (let x = from; x < to; x += step) r.push(x); return r; };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const W_ = (w, i, fb) => { try { return Wd(w, i); } catch (e) { return L(i) + fb; } };
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.18 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.4 };
  const hicCue = (t) => { cue(t, 'pop', { gain: 0.55 }); cue(t + 0.01, 'thud', { gain: 0.3 }); };

  // ── kitchen: the farmer, a little side table with a glass ──
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#B5483A', pants: '#3B5A85', hair: '#5A3A22' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const FACE = V3(0.1, 1.68, -0.6);
  const table = new THREE.Group(); { const tm = new THREE.MeshStandardMaterial({ color: '#8A5A3A', roughness: 0.5 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 40), tm); top.position.y = 1.25; top.castShadow = top.receiveShadow = true; table.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.24, 16), tm); leg.position.y = 0.62; table.add(leg); }
  table.position.set(0.05, 0, -0.1); K.scene.add(table);
  const soda = BR.sodaGlass(); soda.group.position.set(0.05, 1.265, -0.08); K.scene.add(soda.group);
  const water = BR.sodaGlass({ color: '#8FD3EE', r: 0.065, h: 0.18, foam: false, opacity: 0.15, bubbles: 10 }); water.group.position.set(0.05, 1.265, -0.08); K.scene.add(water.group);
  const tadG = BR.tadpole(); tadG.group.scale.setScalar(0.22); tadG.group.position.set(0.05, 1.34, -0.08); tadG.group.rotation.y = 0.7; K.scene.add(tadG.group);
  const kset = (mode) => { soda.group.visible = mode === 'soda'; water.group.visible = tadG.group.visible = mode === 'tad'; table.visible = mode !== 'none'; };
  const heroHic = (j, extra = {}) => { hero.pose({ spine: [-5 * j, 0, 0], head: [-12 * j, 0, 0], lid: lerp(0, -0.35, j), shL: [0, 0, 6 + 10 * j], shR: [0, 0, 6 + 10 * j], ...extra }); hero.parts[0].scale.set(1 + 0.03 * j, 1 + 0.02 * j, 1 + 0.07 * j); };
  const kr = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ── x-ray body with lungs + diaphragm ──
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat);
  const I = SETS.insides(); xh.spine.add(I.group); const D = BR.diaphragm(); xh.spine.add(D.group); X.scene.add(xh.group);
  const CYAN = new THREE.Color('#4FD1E8');
  const xHic = (j) => { xmat.uniforms.uS.value = 1; xh.pose({ spine: [-5 * j, 0, 0], head: [-10 * j, 0, 0] }); xh.parts[0].scale.set(1 + 0.03 * j, 1 + 0.02 * j, 1 + 0.08 * j); I.lungs.forEach((l) => l.scale.set(1 + 0.15 * j, 1 + 0.12 * j, 1 + 0.15 * j)); D.set(j, j * 0.9); };
  const xr = (p, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(p), ...extra });
  const DIA = V3(0, 0.97 + 0.04 + 0.215 + 0.02, 0.03);

  // ── macro sets ──
  const G = BR.glottis(E), WB = BR.womb(E), UW = SETS.underwater(E);
  const tads = [0, 1, 2].map((i) => { const t = BR.tadpole({ color: ['#6E6238', '#5E5A34', '#776A40'][i] }); UW.scene.add(t.group); return t; });
  const big = BR.tadpole(); big.group.scale.setScalar(1.4); big.group.position.set(0, 0.7, 0); UW.scene.add(big.group);
  const NF = 60, flowM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.01, 6, 4), new THREE.MeshBasicMaterial({ color: '#BFEFFF', transparent: true, opacity: 0.55 }), NF); UW.scene.add(flowM);
  const MM = new THREE.Matrix4();
  const flow = (t, on) => { for (let i = 0; i < NF; i++) { const s = i % 2 ? 1 : -1, u = (t * 0.55 + i * 0.137) % 1, y = 0.68 + 0.12 * ((i * 0.618) % 1) - 0.06;
    const z = 0.7 - u * 1.6, x = s * (0.24 + 0.04 * Math.sin(i)); const k = on * Math.sin(Math.PI * u) * 0.45; MM.makeScale(k, k, k * 4).setPosition(x, y, z); flowM.setMatrixAt(i, MM); } flowM.instanceMatrix.needsUpdate = true; };
  const uwr = (focus, extra = {}) => E.render(UW.scene, cam, { aperture: 0.004, maxblur: 0.012, bloom: 0.25, bloomThreshold: 0.8, focus, ...extra });
  const KX = SETS.xrayStage(E), kid = new Human({ scale: 0.62 }), kmat = SETS.xrayMaterial(); kid.setBodyMaterial(kmat); const GH = SETS.glassHead(kid, kmat, { color: '#F2A3B8' }); KX.scene.add(kid.group);

  // 1 · HOOK: the farmer mid-hiccup, counter racing to 430 million
  { const st = cut(0), d0 = cut(1), beats = every(0.0, d0, 0.62);
    add({ id: 'S01', at: st, note: 'farmer close: hiccup jolts, counter to 430,000,000', draw(lt, d, t, blit) {
      kset('none'); const j = hicAt(lt, beats); heroHic(Math.min(1, j * 1.8), { look: [0, 2], spine: [-10 * j, 0, 0], head: [-24 * j, 6 * j, 0], shL: [0, 0, 6 + 22 * j], shR: [0, 0, 6 + 22 * j] });
      cam.position.copy(lerpV(V3(0.5, 1.55, 0.75), V3(0.26, 1.62, 0.22), eio(lt / d))).add(V3(0.012 * j, 0.03 * j, -0.05 * j)); cam.lookAt(0.1, lerp(1.7, 1.57, eio(seg(lt, 0.3, 1.4))) + 0.02 * j, -0.6); kr(cam.position.distanceTo(FACE), { aperture: 0.0025 }); blit();
      const n = Math.round(430e6 * eo(seg(lt, 0.3, d * 0.95))); pill(n.toLocaleString('en-US'), 540, 1170, eob(seg(lt, 0.3, 0.55)), '#FFD43B', 'rgba(12,14,20,0.82)', 84);
      if (lt > 0.7) pill('HIC!', 820 + 30 * Math.sin(lt * 9), 640 - 40 * j, eob(seg(lt, 0.7, 0.85)) * (0.55 + 0.75 * j), '#FFFFFF', 'rgba(181,72,58,0.9)', 96);
    } });
    beats.forEach((b) => hicCue(st + b)); }

  // 2 · nobody knows why (x-ray body, jolting, question marks)
  { const st = cut(1), beats = every(0.15, cut(2) - st, 0.62);
    add({ id: 'S02', at: st, note: 'x-ray full body hiccups, ? pills', draw(lt, d, t, blit) {
      const j = hicAt(lt, beats); xHic(j); xmat.uniforms.uCol.value.copy(CYAN);
      const a = lerp(0.55, 0.15, eio(lt / d)); cam.position.set(Math.sin(a) * 2.6, 1.3, Math.cos(a) * 2.6); cam.lookAt(0, 1.15, 0); xr(V3(0, 1.15, 0)); blit();
      [[250, 560, 0.2], [830, 480, 0.5], [800, 1050, 0.8]].forEach(([x, y, w]) => pill('?', x, y + 10 * Math.sin(lt * 3 + x), eob(seg(lt, w, w + 0.3)), '#FFD43B', 'rgba(12,14,20,0.8)', 110));
    } });
    beats.forEach((b) => hicCue(st + b)); }

  // 3 · 1922 → 68 years (low side angle, year counter)
  { const st = cut(2), y68 = W_('sixty-eight', 2, 2.5) - st, beats = every(0.3, cut(3) - st, 0.7);
    add({ id: 'S03', at: st, note: 'low angle farmer, 1922 to 1990 counter', draw(lt, d, t, blit) {
      kset('none'); const j = hicAt(lt, beats); heroHic(j, { look: [-8, 0] });
      cam.position.copy(lerpV(V3(-1.15, 0.95, 0.75), V3(-0.8, 1.05, 0.45), eio(lt / d))); cam.lookAt(0.1, 1.42, -0.6); kr(cam.position.distanceTo(V3(0.1, 1.4, -0.6))); blit();
      const yr = Math.round(lerp(1922, 1990, eio(seg(lt, y68 - 0.6, d * 0.97)))); pill(String(yr), 540, 1170, eob(seg(lt, 0.1, 0.35)), '#FFFFFF', 'rgba(12,14,20,0.82)', 96);
      pill('68 YEARS!', 540, 1030, eob(seg(lt, y68, y68 + 0.3)), '#FFD43B', 'rgba(181,72,58,0.92)', 78);
    } });
    cue(st, 'whoosh'); beats.forEach((b) => hicCue(st + b)); cue(st + y68, 'slam', { gain: 0.5 }); }

  // 4 · so what causes hiccups? (fast dive into the x-ray chest)
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'dive into x-ray chest', draw(lt, d, t, blit) {
      xHic(0); xmat.uniforms.uCol.value.copy(CYAN); const k = eio(clamp(lt / d));
      cam.position.copy(lerpV(V3(-0.5, 1.5, 2.8), V3(-0.15, 1.3, 0.95), k)); cam.lookAt(0, 1.25, 0); xr(V3(0, 1.25, 0)); blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.9, gain: 0.4 }); }

  // 5 · the diaphragm twitches (3/4 close-up, dome flattens and flares)
  { const st = cut(4), tw = W_('twitches', 4, 2.2) - st, lab = W_('diaphragm', 4, 0.3) - st;
    add({ id: 'S05', at: st, note: 'diaphragm dome glows, flattens on twitches', draw(lt, d, t, blit) {
      const j = hicAt(lt, [tw, tw + 0.75]); xHic(j); D.set(j, 0.15 + j); xmat.uniforms.uCol.value.copy(CYAN); xmat.uniforms.uS.value = 0.55; const lu = W_('lungs', 4, 1.4) - st, k2 = eio(seg(lt, lu - 0.3, lu + 0.6));
      cam.position.copy(lerpV(lerpV(V3(1.15, 1.5, 1.15), V3(0.85, 1.42, 0.9), eio(seg(lt, 0, lu))), lerpV(V3(-0.35, 1.12, 1.05), V3(-0.25, 1.1, 0.85), eio(seg(lt, lu, d))), k2)); cam.lookAt(DIA); xr(DIA, { bloom: 0.35, bloomThreshold: 0.6 }); blit();
      const [lx, ly] = screen(V3(-0.1, DIA.y + 0.03, 0.08), cam); label('DIAPHRAGM', 330, 1120, lx, ly, eob(seg(lt, lab, lab + 0.3)));
      if (lt > tw) pill('TWITCH!', 760, 420, eob(seg(lt, tw, tw + 0.25)), '#FFD43B', 'rgba(12,14,20,0.82)', 74);
    } });
    cue(st, 'whoosh'); hicCue(st + tw); hicCue(st + tw + 0.75); }

  // 6 · air yanked in, vocal folds slam shut: HIC (looking down the throat)
  { const st = cut(5), sh = W_('shut', 5, 2.0) - st, hc = W_('Hic', 5, sh + 0.5) - st;
    add({ id: 'S06', at: st, note: 'throat macro: air rushes in, folds slam shut, HIC', draw(lt, d, t, blit) {
      const open = 1 - eo(seg(lt, sh - 0.12, sh + 0.05)), fl = lt < sh ? eo(seg(lt, 0, 0.3)) : Math.max(0, 1 - (lt - sh) * 4), burst = lt > hc ? Math.exp(-(lt - hc) * 4) : 0;
      G.update(t, open, fl, burst); const sk = lt > sh ? 0.01 * Math.exp(-(lt - sh) * 10) * Math.sin(lt * 80) : 0;
      cam.up.set(0, 0, -1); cam.position.copy(lerpV(V3(0.05, 2.1, 0.5), V3(0.0, 1.6, 0.35), eio(lt / d))).add(V3(sk, 0, 0)); cam.lookAt(0, -0.1, 0);
      E.render(G.scene, cam, { aperture: 0.003, maxblur: 0.01, bloom: 0.2, bloomThreshold: 0.9, focus: cam.position.distanceTo(V3(0, 0, 0)), exposure: 0.85 }); cam.up.set(0, 1, 0); blit();
      label('VOCAL CORDS', 300, 420, ...screen(V3(-0.1, 0.03, 0.0), cam), eob(seg(lt, 0.4, 0.7)));
      if (lt > hc) { soundRings(540, 900, lt - hc, 1); pill('HIC!', 540, 900, eob(seg(lt, hc, hc + 0.2)) * 1.4, '#FFD43B', 'rgba(12,14,20,0.85)', 110); }
    } });
    cue(st, 'inhale', { dur: Math.max(0.4, sh - 0.1) }); cue(st + sh, 'slam', { gain: 0.6 }); cue(st + hc, 'boing', { gain: 0.5 }); }

  // 7 · gulping food or fizzy drinks (glass close-up, focus pulls to the farmer)
  { const st = cut(6), fz = W_('fizzy', 6, 0.8) - st, off = W_('off', 6, 1.8) - st;
    add({ id: 'S07', at: st, note: 'fizzy glass close, focus pull to farmer who hics on off', draw(lt, d, t, blit) {
      kset('soda'); soda.update(t); const j = hicAt(lt, [off, off + 0.6]); heroHic(j, { look: [-10, -6], head: [-12 * j, -8, 0] });
      cam.position.copy(lerpV(V3(-0.2, 1.36, 0.45), V3(-0.12, 1.42, 0.62), eio(lt / d))); cam.lookAt(lerpV(V3(0.05, 1.34, -0.08), V3(0.08, 1.5, -0.4), eio(seg(lt, fz, off))));
      const f = lerp(cam.position.distanceTo(V3(0.05, 1.34, -0.08)), cam.position.distanceTo(FACE), eio(seg(lt, fz, off))); kr(f, { aperture: 0.005 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: off, gain: 0.5 }); hicCue(st + off); hicCue(st + off + 0.6); }

  // 8 · before you were born (womb, wide, baby hiccups)
  { const st = cut(7), born = 26.77 - st, hcp = W_('hiccupping', 7, 1.4) - st, beats = [born, born + 0.7, born + 1.4];
    add({ id: 'S08', at: st, note: 'womb wide: glowing sac, curled baby hiccups', draw(lt, d, t, blit) {
      WB.update(t, hicAt(lt, beats)); const a = lerp(-0.7, 0.1, eio(lt / d)), r = lerp(3.4, 1.35, eio(seg(lt, 0, born))) - 0.06 * hicAt(lt, beats);
      cam.position.set(Math.sin(a) * r, lerp(0.5, 0.18, eio(lt / d)), Math.cos(a) * r); cam.lookAt(0, 0.03, 0); E.render(WB.scene, cam, { aperture: 0.002, bloom: 0.4, bloomThreshold: 0.6, focus: r, exposure: 1.2 }); blit();
      pill('BEFORE BIRTH', 540, 1150, eob(seg(lt, hcp, hcp + 0.3)), '#FFD43B', 'rgba(12,14,20,0.82)', 80);
      if (lt > born) pill('HIC!', 790, 640, eob(seg(lt, born, born + 0.2)) * (0.8 + 0.4 * hicAt(lt, beats)), '#FFD43B', 'rgba(12,14,20,0.82)', 80);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'heartbeat'); cue(st + 0.9, 'heartbeat'); beats.forEach((b) => cue(st + b, 'pop', { gain: 0.45 })); }

  // 9 · in the womb, before you ever breathed air (close on the baby's face, other side)
  { const st = cut(8), br = W_('breathed', 8, 1.3) - st, wm = W_('womb', 8, 0.3) - st, beats = every(0.35, cut(9) - st, 0.75);
    add({ id: 'S09', at: st, note: 'womb close on baby face, NO AIR YET', draw(lt, d, t, blit) {
      const j = hicAt(lt, beats); WB.update(t, j); WB.baby.updateMatrixWorld(true); const P = WB.baby.localToWorld(V3(0, 0.06, 0.08));
      const off = lerpV(V3(0.35, 0.12, 1.7), V3(0.1, 0.05, 1.2), eio(lt / d)).applyAxisAngle(V3(0, 1, 0), WB.baby.rotation.y);
      cam.position.copy(P.clone().add(off)).add(V3(0, 0.025 * j, 0)); cam.lookAt(P.clone().add(V3(0, -0.02 * j, 0))); E.render(WB.scene, cam, { aperture: 0.0012, maxblur: 0.006, bloom: 0.35, bloomThreshold: 0.7, focus: cam.position.distanceTo(P), exposure: 1.1 }); blit();
      if (j > 0.05) pill('HIC!', 800, 560, 0.6 + 0.6 * j, '#FFD43B', 'rgba(12,14,20,0.82)', 80);
      pill('IN THE WOMB', 540, 330, eob(seg(lt, wm - 0.1, wm + 0.2)), '#FFFFFF', 'rgba(181,72,58,0.9)', 80);
      pill('NO AIR YET', 540, 1150, eob(seg(lt, br - 0.1, br + 0.2)), '#7FE8FF', 'rgba(12,14,20,0.82)', 88);
    } });
    beats.forEach((b) => cue(st + b, 'pop', { gain: 0.4 })); }

  // 10 · ancestors that breathed with gills (pond: tadpoles swim at us)
  { const st = cut(9), gl = W_('gills', 9, 2.5) - st;
    add({ id: 'S10', at: st, note: 'pond wide: three tadpoles swim toward camera', draw(lt, d, t, blit) {
      UW.update(t); big.group.visible = false; flow(t, 0);
      tads.forEach((tp, i) => { tp.group.visible = true; tp.update(t + i, 1, 0); tp.group.scale.setScalar(1.1); tp.group.position.set(-0.45 + i * 0.42, 0.45 + 0.12 * (i % 2) + 0.03 * Math.sin(t * 2 + i), -0.6 + i * 0.25 + lt * 0.18); tp.group.rotation.y = 0.25 - i * 0.25; });
      cam.position.copy(lerpV(V3(0.35, 0.62, 1.9), V3(0.15, 0.56, 1.35), eio(lt / d))); cam.lookAt(0, 0.5, 0); uwr(cam.position.distanceTo(V3(0, 0.5, 0))); blit();
      pill('GILLS', 540, 1150, eob(seg(lt, gl - 0.15, gl + 0.15)), '#FF9AAA', 'rgba(12,14,20,0.82)', 84);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: 1.8, gain: 0.5 }); }

  // 11 · tadpoles still do the same move: airway shut, water over the gills (macro side view)
  { const st = cut(10), mv = W_('move', 10, 1.2) - st, sh = W_('shut', 10, 2.2) - st, gl = W_('gills', 10, 3.5) - st, beats = [mv, sh, sh + 0.8, sh + 1.6];
    add({ id: 'S11', at: st, note: 'tadpole macro: gills glow, water streams past, airway shut', draw(lt, d, t, blit) {
      UW.update(t); tads.forEach((tp) => (tp.group.visible = false)); big.group.visible = true; const j = hicAt(lt, beats); big.update(t, 0.35, j); big.group.rotation.y = -0.15; flow(t, eo(seg(lt, 0, 0.4)));
      const P = V3(0, 0.7, 0.05); cam.position.copy(lerpV(V3(1.5, 1.0, 1.9), V3(1.15, 0.88, 1.45), eio(lt / d))); cam.lookAt(P); uwr(cam.position.distanceTo(P), { aperture: 0.003 }); blit();
      label('GILLS', 820, 470, ...screen(V3(0.17, 0.72, -0.04), cam), eob(seg(lt, gl - 0.6, gl - 0.3)));
      pill('AIRWAY: SHUT', 540, 1160, eob(seg(lt, sh - 0.1, sh + 0.2)), '#FFD43B', 'rgba(12,14,20,0.82)', 78);
    } });
    cue(st, 'whoosh'); beats.forEach((b) => cue(st + b, 'plop', { gain: 0.5 })); }

  // 12 · each hic lights up a baby's brain (x-ray glass head, brain flashes)
  { const st = cut(11), hc = W_('hic', 11, 0.6) - st, beats = [hc, hc + 0.9, hc + 1.8, hc + 2.7];
    add({ id: 'S12', at: st, note: 'x-ray baby head: brain flashes on each hic', draw(lt, d, t, blit) {
      const j = hicAt(lt, beats); kid.pose({ head: [-8 * j, -10, 0], spine: [-4 * j, 0, 0] }); kmat.uniforms.uCol.value.copy(CYAN);
      GH.brainM.emissive.set('#FFD43B'); GH.brainM.emissiveIntensity = 0.22 + 2.2 * j; GH.brainM.opacity = 0.55 + 0.4 * j;
      kid.group.updateMatrixWorld(true); const P = kid.head.localToWorld(GH.center.clone());
      cam.position.copy(P.clone().add(lerpV(V3(0.32, 0.02, 0.55), V3(0.2, 0.0, 0.38), eio(lt / d)))); cam.lookAt(P.clone().add(V3(0, -0.03, 0))); E.render(KX.scene, cam, { ...XLOOK, bloom: 0.7, focus: cam.position.distanceTo(P) }); blit();
      const [bx, by] = screen(P, cam); if (lt > hc) soundRings(bx, by, lt - hc, j + 0.2, '#FFD43B');
      label('BRAIN', 800, 380, bx + 40, by - 60, eob(seg(lt, hc + 0.2, hc + 0.5)));
    } });
    cue(st, 'whoosh'); beats.forEach((b) => cue(st + b, 'sparkle', { dur: 0.5, gain: 0.4 })); }

  // 13 · payoff: your inner tadpole (farmer hics, a tadpole in his glass hics with him)
  { const st = cut(12), tp = W_('tadpole', 12, 2.0) - st, beats = every(0.3, 20, 0.85);
    add({ id: 'S13', at: st, note: 'farmer + tadpole in a glass, hiccup in sync', draw(lt, d, t, blit) {
      kset('tad'); water.update(t * 0.3); const j = hicAt(lt, beats); heroHic(j, { look: [-12, -8], head: [-12 * j, -10, 0] }); tadG.update(t, 0.6, j); tadG.group.position.y = 1.33 + 0.012 * j;
      const k = eio(seg(lt, tp - 0.9, tp)), dr = lt * 0.03; cam.position.copy(lerpV(V3(0.2, 1.52, 0.95), V3(0.05, 1.42, 0.26), k)).add(V3(dr, 0, -dr)); cam.lookAt(lerpV(V3(0.1, 1.56, -0.45), V3(0.05, 1.3, -0.08), k));
      kr(lerp(cam.position.distanceTo(FACE), cam.position.distanceTo(V3(0.05, 1.34, -0.08)), k), { aperture: 0.004 }); blit();
      if (j > 0.05) pill('HIC!', k > 0.5 ? 760 : 820, k > 0.5 ? 700 : 520, 0.6 + 0.5 * j, '#FFFFFF', 'rgba(181,72,58,0.9)', 70);
    } });
    cue(st, 'whoosh'); beats.filter((b) => st + b < T.dur).forEach((b) => hicCue(st + b)); }

  return { shots: S, cues: CUES };
}
