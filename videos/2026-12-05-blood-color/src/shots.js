// WHY DO VEINS LOOK BLUE IF BLOOD IS RED? : the shot list (Deep Dive 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Worlds: kitchen (hero's forearm veins, a rack of 48 blood vials) → inside a vessel (one red cell, iron, oxygen) →
// skin cross-section lab (red light soaked up, blue light bounces) → underwater (octopus, blue copper blood) → hero again.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, W, H } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera, lightRig } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const GREEN = '#7CF29A', REDP = '#FF5A5A', YEL = '#FFD43B', CYANP = '#7FF0FF', BLUEP = '#8FB8FF', DARKBG = 'rgba(12,14,20,0.82)';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const d_ = (i) => (i + 1 < T.lines.length ? cut(i + 1) : T.dur) - cut(i);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2, exposure: 1.1 };

  // ── kitchen: hero with visible forearm veins, a rack of 48 blood vials on the worktop ─────
  const K = SETS.kitchen(E);
  const hero = new Human({ shirt: '#E07A3F' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  SETS.forearmVeins(hero, 'R'); SETS.forearmVeins(hero, 'L');
  const RACK = SETS.vialRack(4, 12); RACK.group.position.set(0.45, 0.955, -1.68); K.scene.add(RACK.group);
  const RW = (i) => RACK.group.localToWorld(RACK.pos(i));
  const FACE = V3(0.1, 1.68, -0.6);
  const armPose = (k = 1, extra = {}) => hero.pose({ shR: [lerp(4, 58, k), lerp(0, -28, k), lerp(6, 10, k)], elR: lerp(10, 62, k), head: [lerp(2, 24, k), lerp(0, -14, k), 0], look: [lerp(0, -6, k), lerp(0, 12, k)], ...extra });
  const ARM = () => hero.arm.R.el.localToWorld(V3(0, -0.13, 0.03));
  const kr = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ── inside a vessel: the flowing cells + one hero cell (iron specks, oxygen molecules) ────
  const VS = SETS.vessel(E, { bubble: '#E6F6FF', bubbleEm: '#9CC8E0' });
  const VLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5, exposure: 1.35, vignette: 0.35 };
  const cell = SETS.bloodCell('#D8243A'); cell.scale.setScalar(0.55); VS.scene.add(cell);
  const iron = SETS.specks(34, V3(0, 0, 0), V3(0.25, 0.0, 0.25), 0.011, '#FFB347', 0.9, 11); cell.add(iron.mesh);
  iron.base.forEach((b, i) => { const r = 0.06 + 0.2 * b.k, a = i * 2.4; const tt = r / 0.32, y = 0.05 * (0.35 + 0.65 * Math.sqrt(1 - tt * tt)) * (0.6 + 0.8 * tt * tt) + 0.004; b.p.set(Math.cos(a) * r, y, Math.sin(a) * r); iron.set(i, b.p, 1); }); iron.done();
  const O2N = 14, o2 = new THREE.InstancedMesh(new THREE.SphereGeometry(0.014, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#EAF7FF', roughness: 0.15, clearcoat: 1, emissive: '#9CD4F0', emissiveIntensity: 0.5 }), O2N * 2); VS.scene.add(o2);
  const OM = new THREE.Matrix4(), OQ = new THREE.Quaternion(), OS = V3(1, 1, 1);
  // oxygen: k = 0 far away … 1 stuck on the cell (in cell-local space, so they ride with it)
  const setO2 = (k, t) => { for (let i = 0; i < O2N; i++) { const a = i * 2.39996, r = 0.08 + 0.18 * ((i * 0.618) % 1), kk = clamp((k - (i / O2N) * 0.4) / 0.6), e = eo(kk);
    const on = V3(Math.cos(a) * r, 0.075, Math.sin(a) * r), far = V3(Math.cos(a) * 0.9, 0.5 + 0.3 * Math.sin(i), Math.sin(a) * 0.9), p = lerpV(far, on, e);
    p.y += 0.01 * Math.sin(t * 4 + i); const w = cell.localToWorld(p.clone()), dir = V3(Math.cos(a + t), 0.4, Math.sin(a + t)).normalize().multiplyScalar(0.02);
    const sc = kk > 0 || k > 0 ? 1 : 0; OS.setScalar(Math.max(1e-4, sc));
    OM.compose(w.clone().add(dir), OQ, OS); o2.setMatrixAt(i * 2, OM); OM.compose(w.clone().sub(dir), OQ, OS); o2.setMatrixAt(i * 2 + 1, OM); } o2.instanceMatrix.needsUpdate = true; };
  const DARKC = new THREE.Color('#6A0C18'), BRIGHT = new THREE.Color('#E8283C');
  const cellAt = (camP, off, rx, ry, t) => { cell.position.copy(camP).add(off); cell.rotation.set(rx, ry + t * 0.15, 0.2); cell.updateMatrixWorld(true); };

  // ── skin cross-section lab ─────────────────────────────────────────────────────────────
  const LAB = new THREE.Scene(); LAB.environment = E.envMap; LAB.environmentIntensity = 0.35;
  { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5A7AA6'); gr.addColorStop(1, '#25344E'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; LAB.background = tx; }
  lightRig(LAB, { key: '#FFE6CC', keyI: 1.7, keyPos: [1.5, 3, 3], target: [0, -0.1, 0], rimCol: '#BFD8FF', rimI: 1.0, hemiI: 0.45, shadowBox: 1.5 }); LAB.environmentIntensity = 0.2;
  const SK = SETS.skinSlab({ w: 1.4, d: 0.7, veinDepth: 0.2, skin: '#D9967A' }); LAB.add(SK.group);
  const ZF = SK.d / 2 + 0.012, VEIN = V3(0, -SK.veinDepth, ZF);
  const RB = SETS.beam('#FF4A3A', 0.011), BB = SETS.beam('#4AA8FF', 0.011), BB2 = SETS.beam('#4AA8FF', 0.011), RB2 = SETS.beam('#FF4A3A', 0.004); LAB.add(RB.group, BB.group, BB2.group, RB2.group);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), new THREE.MeshBasicMaterial({ color: '#FF5040', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.copy(VEIN); LAB.add(glow);
  const R0 = V3(-0.5, 0.55, ZF), R1 = V3(-0.035, -SK.veinDepth + 0.05, ZF), B0 = V3(0.08, 0.55, ZF), B1 = V3(0.24, -0.03, ZF), B2 = V3(0.42, 0.55, ZF);
  const labReset = () => { RB.set(R0, R1, 0); BB.set(B0, B1, 0); BB2.set(B1, B2, 0); RB2.set(VEIN, V3(-0.2, 0.55, ZF), 0); glow.material.opacity = 0; SK.tint.material.opacity = 0; SK.veinM.emissiveIntensity = 0.5; };
  const LLOOK = { aperture: 0.0008, maxblur: 0.005, bloom: 0.5, bloomThreshold: 0.92, exposure: 1.0 };
  const lr = (focusP, extra = {}) => E.render(LAB, cam, { ...LLOOK, focus: cam.position.distanceTo(focusP), ...extra });

  // ── underwater: the octopus ────────────────────────────────────────────────────────────
  const UW = SETS.underwater(E), OCT = SETS.octopus(); UW.scene.add(OCT.group);
  const VB = SETS.vessel(E, { bg: '#04152E', fog: '#0A2648', wall: '#2F6FB8', wallEm: '#0A2A5A', cell: '#4FA8F0', cellDark: '#1C4C8A', cellEm: '#0A3A7A', light: '#A8D8FF', hemi: '#6BB0FF', hemiGround: '#03122A' });
  const ULOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.35, bloomThreshold: 0.6, exposure: 1.2, vignette: 0.35 };

  // 1 · HOOK: nobody tells you the blood in your veins was never blue (title card; close on the forearm veins → face)
  { const st = cut(0), ve = Wd('veins', 0) - st, ne = Wd('never', 0) - st;
    add({ id: 'S01', at: st, note: 'title card; over-the-shoulder close on raised forearm veins, push in', draw(lt, d, t, blit) {
      hero.group.visible = true; armPose(1, { head: [24, -14 + 3 * Math.sin(lt), 0] });
      const a = ARM(), k = eio(lt / d), tg = lerpV(lerpV(a, FACE, 0.35), a, k); cam.position.copy(a.clone().add(lerpV(V3(0.5, 0.15, 0.7), V3(0.16, 0.08, 0.3), k))); cam.lookAt(tg); kr(cam.position.distanceTo(tg), { aperture: 0.004 }); blit();
      label('VEINS', 300, 760, ...screen(a, cam), eob(seg(lt, ve, ve + 0.3)));
      pill('BLUE?', 760, 300, eob(seg(lt, ne, ne + 0.25)), BLUEP, DARKBG, 76);
    } });
    cue(st + 0.6, 'whoosh'); cue(st + ve, 'pop', { gain: 0.5 }); cue(st + ne, 'pop', { gain: 0.5 }); }

  // 2 · scientists now count forty-eight blood types (dolly along the rack, vials fill one by one, counter to 48)
  { const st = cut(1), ty = Wd('types', 1) - st;
    add({ id: 'S02', at: st, note: 'kitchen worktop: dolly along the 48-vial rack as vials fill; counter to 48', draw(lt, d, t, blit) {
      hero.group.visible = false; const k = clamp(lt / (ty + 0.2)); let n = 0;
      for (let i = 0; i < RACK.n; i++) { const c = i % 12, r = Math.floor(i / 12), f = clamp((k * 13 - c - r * 0.22) / 1); RACK.setVial(i, f, '#B3121F'); if (f > 0.99) n++; } RACK.done();
      const x = lerp(0.3, 0.66, eio(lt / d)); cam.position.set(x - 0.04, 1.2, -1.12); const tg = V3(x, 1.01, -1.68); cam.lookAt(tg); kr(cam.position.distanceTo(tg), { aperture: 0.004 }); blit();
      pill(`${Math.max(1, Math.round(48 * k))} BLOOD TYPES`, 540, 300, eob(seg(lt, 0, 0.25)), YEL, DARKBG, 72);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 8; i++) cue(st + (i + 0.5) / 8 * ty, 'tock', { gain: 0.45 }); }

  // 3 · and every single one of them is red (low macro along the front row)
  { const st = cut(2), re = Wd('red', 2) - st;
    add({ id: 'S03', at: st, note: 'low macro along the front row of vials, all red; ALL RED pill', draw(lt, d, t, blit) {
      hero.group.visible = false; for (let i = 0; i < RACK.n; i++) RACK.setVial(i, 1, ['#C0141F', '#A80F1C', '#B81623', '#9E0D19'][i % 4]); RACK.done();
      const p0 = RW(36), p1 = RW(47); cam.position.copy(lerpV(V3(p0.x - 0.18, 1.06, p0.z + 0.22), V3(p0.x - 0.08, 1.03, p0.z + 0.2), eio(lt / d))); const tg = lerpV(V3(p0.x + 0.12, 1.02, p0.z), V3(p1.x, 1.02, p1.z), 0.4); cam.lookAt(tg);
      kr(cam.position.distanceTo(RW(38)) + 0.05, { aperture: 0.007, maxblur: 0.012 }); blit();
      pill('ALL RED ✓', 540, 300, eob(seg(lt, re - 0.05, re + 0.2)), GREEN, DARKBG, 80);
    } });
    cue(st, 'whoosh'); cue(st + re, 'slam', { gain: 0.5 }); }

  // 4 · that red comes from iron in your blood cells (inside the vessel, travelling with one cell; iron specks light up)
  { const st = cut(3), ir = Wd('iron', 3) - st;
    add({ id: 'S04', at: st, note: 'inside a vessel, ride along with one red cell; iron specks glow on "iron"', draw(lt, d, t, blit) {
      const z = -lt * 1.4; VS.update(t, z, 0, 0); const cp = V3(0.05 * Math.sin(lt), 0.02, z);
      cam.position.copy(cp); cellAt(cp, V3(0, -0.04, lerp(-1.35, -1.0, eio(lt / d))), 0.9, 0.3, t); cell.material.color.copy(DARKC).lerp(BRIGHT, 0.6); setO2(0, t);
      const g = eob(seg(lt, ir - 0.1, ir + 0.3)); iron.mesh.visible = true; iron.mesh.material.emissiveIntensity = 0.2 + 1.6 * g * (0.8 + 0.2 * Math.sin(lt * 8));
      cam.lookAt(cell.position); E.render(VS.scene, cam, { ...VLOOK, focus: cam.position.distanceTo(cell.position) }); blit();
      pill('IRON (Fe)', 540, 300, eob(seg(lt, ir, ir + 0.25)), '#FFB347', DARKBG, 76);
      label('BLOOD CELL', 300, 1130, ...screen(cell.position.clone().add(V3(-0.08, 0.02, 0)), cam), eob(seg(lt, 0.3, 0.6)));
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: d_(3), gain: 0.4 }); cue(st + ir, 'sparkle', { gain: 0.5 }); }

  // 5 · which grabs oxygen and turns bright red (oxygen pairs fly in and stick; the cell brightens)
  { const st = cut(4), gr = Wd('grabs', 4) - st, br = Wd('bright', 4) - st;
    add({ id: 'S05', at: st, note: 'top-down onto the cell, oxygen pairs fly in on "grabs", cell turns bright red on "bright"', draw(lt, d, t, blit) {
      const z = -lt * 1.1; VS.update(t, z, 0, 0); const cp = V3(0.15, 0.25, z);
      cam.position.copy(cp); cellAt(cp, V3(-0.12, -0.35, -0.9), 0.55, 0.0, t); setO2(seg(lt, gr - 0.2, br), t);
      cell.material.color.copy(DARKC).lerp(BRIGHT, 0.35 + 0.65 * eio(seg(lt, br - 0.2, br + 0.3))); cell.material.emissiveIntensity = 0.35 + 0.4 * seg(lt, br, br + 0.3);
      iron.mesh.material.emissiveIntensity = 0.5; cam.lookAt(cell.position); E.render(VS.scene, cam, { ...VLOOK, focus: cam.position.distanceTo(cell.position) }); blit();
      pill('+ OXYGEN', 540, 300, eob(seg(lt, gr, gr + 0.25)), CYANP, DARKBG, 72);
      pill('BRIGHT RED', 540, 1160, eob(seg(lt, br, br + 0.25)), REDP, DARKBG, 72);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'bubbles', { dur: 1.2, gain: 0.45 }); cue(st + br, 'pop', { gain: 0.5 }); }

  // 6 · when it drops the oxygen off, it turns darker (side view; oxygen leaves, the cell and the stream darken)
  { const st = cut(5), dr = Wd('drops', 5) - st, da = Wd('darker', 5) - st;
    add({ id: 'S06', at: st, note: 'low side angle, oxygen floats away on "drops", cell + stream darken on "darker"', draw(lt, d, t, blit) {
      const k = eio(seg(lt, da - 0.3, da + 0.4)), z = -lt * 1.2; VS.update(t, z, 0, 0.85 * k); const cp = V3(-0.25, -0.12, z);
      cam.position.copy(cp); cellAt(cp, V3(0.18, 0.06, -1.0), 1.35, 0.6, t); setO2(1 - seg(lt, dr - 0.1, da), t);
      cell.material.color.copy(BRIGHT).lerp(DARKC, k); cell.material.emissiveIntensity = 0.5 - 0.2 * k;
      cam.lookAt(cell.position); E.render(VS.scene, cam, { ...VLOOK, focus: cam.position.distanceTo(cell.position) }); blit();
      pill('OXYGEN OUT', 540, 300, eob(seg(lt, dr, dr + 0.25)), CYANP, DARKBG, 68);
      pill('DARKER RED', 540, 1160, eob(seg(lt, da, da + 0.25)), '#E06070', DARKBG, 72);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + da, 'thud', { gain: 0.5 }); }

  // 7 · but it never, ever turns blue (two vials side by side: bright red vs dark red, both red; BLUE ✗)
  { const st = cut(6), bl = Wd('blue', 6) - st, ne = Wd('never', 6) - st;
    add({ id: 'S07', at: st, note: 'vial close-up pair: bright red (oxygen-rich) vs dark red (oxygen-poor); BLUE crossed out', draw(lt, d, t, blit) {
      hero.group.visible = false; for (let i = 0; i < RACK.n; i++) RACK.setVial(i, 1, (i % 12) < 6 ? '#E01E2E' : '#5C0A14'); RACK.done();
      const a = RW(41), b = RW(42), mid = lerpV(a, b, 0.5); mid.y = 1.02;
      cam.position.copy(lerpV(V3(mid.x - 0.06, 1.1, mid.z + 0.42), V3(mid.x + 0.02, 1.06, mid.z + 0.3), eio(lt / d))); cam.lookAt(mid); kr(cam.position.distanceTo(mid), { aperture: 0.005 }); blit();
      label('OXYGEN-RICH', 270, 640, ...screen(V3(a.x, 1.05, a.z), cam), eob(seg(lt, 0.1, 0.4)));
      label('OXYGEN-POOR', 810, 860, ...screen(V3(b.x, 1.05, b.z), cam), eob(seg(lt, 0.35, 0.65)));
      pill('BLUE ✗', 540, 1150, eob(seg(lt, bl - 0.05, bl + 0.2)) * (1 + 0.04 * Math.sin(lt * 9)), REDP, DARKBG, 84);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'pop', { gain: 0.45 }); cue(st + bl, 'slam', { gain: 0.55 }); }

  // 8 · so why do veins look blue? (hero turns the forearm, puzzled; low orbit)
  { const st = cut(7), ve = Wd('veins', 7) - st;
    add({ id: 'S08', at: st, note: 'low 3/4 orbit: hero lifts and turns the forearm, puzzled brow; WHY BLUE? pill', draw(lt, d, t, blit) {
      hero.group.visible = true; const k = eio(seg(lt, 0, 0.8)); armPose(k, { shR: [lerp(4, 22, k), lerp(0, -15, k), 12], elR: lerp(10, 45, k), head: [20 * k, -16 * k, -6 * k], lid: -0.15 });
      const a = lerp(0.15, 0.4, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 0.95, 1.42, -0.6 + Math.cos(a) * 0.95); const tg = V3(0.12, 1.56, -0.6); cam.lookAt(tg); kr(cam.position.distanceTo(tg), { aperture: 0.004 }); blit();
      pill('WHY BLUE?', 540, 300, eob(seg(lt, ve - 0.1, ve + 0.2)), BLUEP, DARKBG, 80);
    } });
    cue(st, 'whoosh'); cue(st + ve, 'boing', { gain: 0.4 }); }

  // 9 · red light dives deep into your skin and gets soaked up by the blood (skin cross-section, red beam into the vein)
  { const st = cut(8), de = Wd('dives', 8) - st, so = Wd('soaked', 8) - st;
    add({ id: 'S09', at: st, note: 'skin cross-section, red beam dives to the vein on "dives", vein glows (absorbed) on "soaked"', draw(lt, d, t, blit) {
      labReset(); RB.set(R0, R1, eio(seg(lt, 0.1, de + 0.6))); const ab = eo(seg(lt, so - 0.1, so + 0.4)); glow.material.opacity = 0.55 * ab * (0.85 + 0.15 * Math.sin(lt * 10)); SK.veinM.emissiveIntensity = 0.5 + 0.9 * ab;
      cam.position.copy(lerpV(V3(-0.6, 0.45, 2.2), V3(-0.35, 0.25, 1.75), eio(lt / d))); const tg = V3(-0.15, -0.12, ZF); cam.lookAt(tg); lr(tg); blit();
      label('SKIN', 250, 640, ...screen(V3(-0.4, -0.01, ZF), cam), eob(seg(lt, 0.2, 0.5)));
      label('VEIN', 820, 1140, ...screen(V3(0.05, -SK.veinDepth, ZF), cam), eob(seg(lt, de, de + 0.3)));
      pill('RED: ABSORBED', 540, 300, eob(seg(lt, so, so + 0.25)), REDP, DARKBG, 66);
    } });
    cue(st, 'whoosh'); cue(st + de, 'slide', { dur: 0.9, gain: 0.45 }); cue(st + so, 'thud', { gain: 0.45 }); }

  // 10 · while blue light bounces right back out (other side; blue beam hits shallow and reflects up)
  { const st = cut(9), bo = Wd('bounces', 9) - st;
    add({ id: 'S10', at: st, note: 'cross-section from the right; blue beam hits the shallow skin and bounces out on "bounces"', draw(lt, d, t, blit) {
      labReset(); RB.set(R0, R1, 1); glow.material.opacity = 0.45; SK.veinM.emissiveIntensity = 1.2;
      BB.set(B0, B1, eio(seg(lt, 0.05, bo))); BB2.set(B1, B2, eio(seg(lt, bo, bo + 0.5)));
      cam.position.copy(lerpV(V3(0.75, 0.45, 2.1), V3(0.5, 0.3, 1.7), eio(lt / d))); const tg = V3(0.2, 0.05, ZF); cam.lookAt(tg); lr(tg); blit();
      pill('BLUE: BOUNCES BACK', 540, 300, eob(seg(lt, bo, bo + 0.25)), BLUEP, DARKBG, 62);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'boing', { gain: 0.45 }); }

  // 11 · less red comes back from the vein, so your brain sees blue (crane up to the skin surface; the vein line goes blue)
  { const st = cut(10), br = Wd('brain', 10) - st, bl = Wd('blue', 10) - st;
    add({ id: 'S11', at: st, note: 'crane up over the slab; faint red return vs strong blue; vein stripe on the surface tints blue on "blue"', draw(lt, d, t, blit) {
      labReset(); RB.set(R0, R1, 1); glow.material.opacity = 0.4; SK.veinM.emissiveIntensity = 1.1; BB.set(B0, B1, 1); BB2.set(B1, B2, 1); RB2.set(V3(-0.05, -0.01, ZF), V3(-0.2, 0.5, ZF), eo(seg(lt, 0.2, 1.0)));
      SK.tint.material.opacity = 0.8 * eio(seg(lt, bl - 0.4, bl + 0.3));
      cam.position.copy(lerpV(V3(0.1, 0.6, 2.0), V3(0.05, 1.9, 1.0), eio(lt / d))); const tg = lerpV(V3(0, -0.05, 0.2), V3(0, 0, 0), eio(lt / d)); cam.lookAt(tg); lr(tg, { aperture: 0.0015 }); blit();
      pill('LESS RED BACK', 540, 300, eob(seg(lt, 0.2, 0.45)), REDP, DARKBG, 64);
      pill('= LOOKS BLUE', 540, 1150, eob(seg(lt, br, br + 0.25)), BLUEP, DARKBG, 72);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.45 }); cue(st + bl, 'sparkle', { gain: 0.5 }); }

  // 12 · want real blue blood? ask an octopus (underwater; the octopus jets up into frame and stops, facing us)
  { const st = cut(11), oc = Wd('octopus', 11) - st;
    add({ id: 'S12', at: st, note: 'underwater: octopus rises from the sand into a big centred frame on "octopus"', draw(lt, d, t, blit) {
      UW.update(t); const k = eio(seg(lt, 0.0, oc + 0.2)); OCT.update(t, 1 - 0.6 * k); OCT.group.position.set(lerp(0.5, 0, k), lerp(0.1, 0.55, k) + 0.03 * Math.sin(t * 2), lerp(-1.2, 0, k)); OCT.group.rotation.set(0.15, lerp(-0.6, 0, k), 0);
      cam.position.copy(lerpV(V3(-0.3, 0.75, 2.9), V3(0, 0.7, 2.35), eio(lt / d))); const tg = OCT.group.position.clone().add(V3(0, 0.12, 0)); cam.lookAt(tg); E.render(UW.scene, cam, { ...ULOOK, focus: cam.position.distanceTo(tg) }); blit();
      pill('REAL BLUE BLOOD', 540, 300, eob(seg(lt, oc, oc + 0.25)), CYANP, DARKBG, 68);
    } });
    cue(st, 'whoosh'); cue(st, 'bubbles', { dur: 1.4, gain: 0.4 }); cue(st + oc, 'pop', { gain: 0.5 }); }

  // 13 · its blood carries oxygen with copper instead of iron (inside a blue octopus vessel; Cu vs Fe)
  { const st = cut(12), co = Wd('copper', 12) - st, ir = Wd('iron', 12) - st;
    add({ id: 'S13', at: st, note: 'inside a blue vessel, blue cells stream past; COPPER (Cu) pill, then IRON crossed', draw(lt, d, t, blit) {
      const z = -lt * 1.8; VB.update(t, z, 0, 0); cam.position.set(0.1 * Math.sin(lt * 0.8), 0.05, z); cam.lookAt(0.12, -0.05, z - 5); cam.rotation.z += 0.15 * Math.sin(lt * 0.5);
      E.render(VB.scene, cam, { ...VLOOK, bloom: 0.5 }); blit();
      pill('COPPER (Cu)', 540, 300, eob(seg(lt, co - 0.05, co + 0.2)), '#E8A060', DARKBG, 76);
      pill('NOT IRON', 540, 1150, eob(seg(lt, ir - 0.05, ir + 0.2)), REDP, DARKBG, 68);
    } });
    cue(st, 'whoosh'); cue(st, 'slide', { dur: d_(12), gain: 0.4 }); cue(st + co, 'sparkle', { gain: 0.5 }); cue(st + ir, 'pop', { gain: 0.45 }); }

  // 14 · so the octopus has the blue blood (octopus close, orbit) … your veins are just good liars (hero, smug, forearm)
  { const st = cut(13), yo = Wd('your', 13) - st, li = Wd('liars', 13) - st;
    add({ id: 'S14a', at: st, note: 'octopus face close-up, slow orbit; BLUE BLOOD ✓', draw(lt, d, t, blit) {
      UW.update(t); OCT.update(t, 0.4); OCT.group.position.set(0, 0.55 + 0.03 * Math.sin(t * 2), 0); OCT.group.rotation.set(0.1, 0.25 * Math.sin(lt * 0.6), 0);
      const a = lerp(0.5, 0.1, eio(lt / Math.max(0.5, yo))); const tg = V3(0, 0.75, 0.1); cam.position.set(Math.sin(a) * 1.25, 0.82, Math.cos(a) * 1.25); cam.lookAt(tg); E.render(UW.scene, cam, { ...ULOOK, focus: cam.position.distanceTo(tg) }); blit();
      pill('BLUE BLOOD ✓', 540, 300, eob(seg(lt, 0.3, 0.55)), CYANP, DARKBG, 72);
    } });
    add({ id: 'S14b', at: st + yo - 0.08, note: 'hero front close-up, forearm raised, raised brow to camera; label JUST LIGHT on the veins', draw(lt0, d, t, blit) {
      const lt = lt0; hero.group.visible = true; armPose(1, { shR: [58, -28, 10], elR: 62, head: [6, -4, 4], lid: 0.25, look: [0, 6] });
      const a = ARM(); cam.position.copy(lerpV(V3(0.45, 1.48, 0.75), V3(0.36, 1.5, 0.5), eio(clamp(lt / 2.5)))); const tg = lerpV(a, FACE, 0.5); cam.lookAt(tg); kr(cam.position.distanceTo(tg), { aperture: 0.003 }); blit();
      label('JUST LIGHT', 790, 1120, ...screen(a, cam), eob(seg(lt, li - yo - 0.1, li - yo + 0.2)));
    } });
    cue(st, 'whoosh'); cue(st + yo, 'whoosh'); cue(st + li, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
