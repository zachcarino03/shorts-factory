// WHAT HAPPENS IF YOU EAT MOLDY BREAD? : the shot list (Deep Dive 3D).
// Worlds: (A) a cutting board with a moldy slice and a knife, a kitchen with the hero → (B) x-ray: the slice turns to cyan glass
// and glowing root threads spread far past the fuzz; an x-ray body swallows the bite → (C) macro: the fuzz forest, inside the
// spongy crumb, inside the stomach → back out: sniff, toss the loaf, and the knife over the corner again (loops to frame 1).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import * as MOLD from './core/mold.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const at = (p, look) => { cam.position.copy(p); cam.lookAt(look); };
  const TLOOK = { aperture: 0.006, maxblur: 0.014, bloom: 0.16, bloomThreshold: 0.95, exposure: 1.05, warm: 0.03, vignette: 0.34 };
  const KLOOK = { aperture: 0.004, maxblur: 0.012, bloom: 0.15, bloomThreshold: 0.95, exposure: 1.06, warm: 0.03, vignette: 0.36 };
  const XLOOK = { aperture: 0.0015, bloom: 0.6, bloomThreshold: 0.35, vignette: 0.42, exposure: 1.1 };
  const VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.4, bloomThreshold: 0.6, focus: 3.0, exposure: 1.2 };
  const GREENP = '#8BFFAE', CYANP = '#7FE3FF', REDP = '#FF6B6B', YEL = '#FFD43B', DARK = 'rgba(12,14,20,0.84)';

  // ── (A) the cutting board: moldy slice, knife, a clean twin slice, a blue-cheese wedge ─────────
  const TT = MOLD.tabletop(E);
  const SL = MOLD.breadSlice(); SL.group.position.set(0, MOLD.SLICE_T, 0); TT.scene.add(SL.group);
  const SL2 = MOLD.breadSlice({ spots: [{ c: [-0.22, 0.28], r: 0.14 }, { c: [-0.05, 0.42], r: 0.05 }], fuzz: 1100 }); SL2.group.position.set(0.05, MOLD.SLICE_T, -1.2); SL2.group.visible = false; TT.scene.add(SL2.group);
  const KN = MOLD.knife(); TT.scene.add(KN);
  const CH = MOLD.blueCheese(); CH.position.set(3.2, 0, 0); CH.rotation.y = -0.5; TT.scene.add(CH);
  const CHB = MOLD.breadSlice({ moldy: false }); CHB.group.position.set(3.1, MOLD.SLICE_T, -0.65); CHB.group.rotation.y = 0.6; TT.scene.add(CHB.group);
  const SPOT = V3(0.3, MOLD.SLICE_T * 2, 0.3);                       // world point of the main mold spot (on the top face)
  const CUTA = V3(-0.12, MOLD.SLICE_T * 2 + 0.002, 0.45), CUTB = V3(0.47, MOLD.SLICE_T * 2 + 0.002, -0.14);   // the cut line x + z = 0.33
  const knifeAt = (lift, slide = 0) => { KN.position.set(0.165 + slide * 0.7, MOLD.SLICE_T * 2 + lift, 0.165 - slide * 0.7); KN.rotation.set(0, Math.PI / 4, 0); };
  const table = (look) => E.render(TT.scene, cam, { ...TLOOK, ...look });
  const resetT = () => { onX(0); SL.setXray(0); SL.grow(0); SL.toxic(0); SL.spores(0, 0); SL2.group.visible = false; knifeAt(1.5); KN.visible = true; };
  const dashed = (a, b, k, col = '#FF4A4A') => { if (k <= 0) return; const [ax, ay] = screen(a, cam), [bx, by] = screen(b, cam); ctx.save(); ctx.globalAlpha = k; ctx.setLineDash([34, 22]); ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(lerp(ax, bx, k), lerp(ay, by, k)); ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };

  // ── (A2) the kitchen: hero, a small table with a moldy loaf, a pedal bin; a slice in his hand ─────
  const K = SETS.kitchen(E);
  const hero = new Human({ shirt: '#E07A3F', pants: '#2F3E5C', shoes: '#3A2A22', hair: '#3B2416', skin: '#D9A07E', iris: '#4A6A3A' });
  K.scene.add(hero.group);
  const tbl = new THREE.Group(); { const wood = new THREE.MeshPhysicalMaterial({ color: '#B98A5E', roughness: 0.5, clearcoat: 0.3 }); const top = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.05, 0.6), wood); top.position.y = 0.84; top.castShadow = top.receiveShadow = true; tbl.add(top); for (const [x, z] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.84, 0.05), wood); l.position.set(x, 0.42, z); l.castShadow = true; tbl.add(l); } }
  tbl.position.set(0, 0, 0.62); K.scene.add(tbl);
  const LF = MOLD.loaf({ moldy: true }); LF.scale.setScalar(0.3); LF.position.set(0.02, 0.865, 0.6); LF.rotation.y = Math.PI; K.scene.add(LF);
  const BN = MOLD.bin(); BN.position.set(1.15, 0, 0.75); K.scene.add(BN);
  const HS = MOLD.breadSlice({ fuzz: 700 }); HS.group.scale.setScalar(0.13); HS.group.rotation.set(-Math.PI / 2 + 0.25, Math.PI, 0); HS.group.position.set(0, -0.4, 0.06); hero.arm.R.el.add(HS.group);
  const HW = (x, y, z) => hero.head.localToWorld(V3(x, y, z));
  const NSP = 70, spK = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.006, 1), new THREE.MeshStandardMaterial({ color: '#7FC7A0', emissive: '#3E8E6A', emissiveIntensity: 0.7 }), NSP); K.scene.add(spK);
  const M4 = new THREE.Matrix4(), QI = new THREE.Quaternion(), SV = new THREE.Vector3(), PV = new THREE.Vector3();
  const hsh = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
  const sporeCloud = (from, to, k, t) => { spK.visible = k > 0; for (let i = 0; i < NSP; i++) { const u = (hsh(i, 1) + t * 0.5) % 1, f = clamp(u * k * 1.4); PV.copy(from).lerp(to, f).add(V3(Math.sin(i + t * 2) * 0.04 * f, 0, Math.cos(i * 1.3 + t) * 0.04 * f)); SV.setScalar(k > 0 ? 0.6 + hsh(i, 2) : 1e-4); M4.compose(PV, QI, SV); spK.setMatrixAt(i, M4); } spK.instanceMatrix.needsUpdate = true; };
  const kitchen = (look) => E.render(K.scene, cam, { ...KLOOK, ...look });
  const resetK = () => { hero.group.position.set(0, 0, 0); hero.group.rotation.set(0, 0, 0); hero.hips.position.y = 0.93; hero.pose({ shL: [4, 0, 7], shR: [4, 0, 7], elL: 14, elR: 14 }); HS.group.visible = false; LF.position.set(0.02, 0.865, 0.6); LF.rotation.set(0, Math.PI, 0); sporeCloud(V3(), V3(), 0, 0); };

  // ── (B) x-ray body: the bite slides down the throat into the stomach ─────────────────────────
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat);
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group); xh.group.position.x = 6;
  const onX = (k) => { const sc = k ? X.scene : TT.scene; if (SL.group.parent !== sc) sc.add(SL.group); };
  const xtable = (F, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(F), ...extra });
  I.stomach.material.transparent = true; I.stomach.material.opacity = 0.62; I.stomach.material.depthWrite = false;
  const G = SETS.gut(); xh.spine.add(G.mesh);
  const bite = SETS.gum(0.6); bite.material = new THREE.MeshPhysicalMaterial({ color: '#F0DCA8', roughness: 0.6, emissive: '#B8E07A', emissiveIntensity: 0.55 }); bite.scale.setScalar(0.024); xh.spine.add(bite);
  const biteAt = (u, w = 0) => { bite.position.copy(G.path.getPointAt(clamp(u))); bite.rotation.set(w * 1.3, w * 2.1, w * 0.7); };
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });

  // ── (C) macro sets: inside the crumb; inside the stomach (acid + mold specks + an immune cell) ─────
  const CT = MOLD.crumbTunnel(E);
  const ST = SETS.vessel(E, { bg: '#2B0A16', fog: '#3E0F22', wall: '#C24A6E', wallEm: '#4A0A22', cell: '#F2C14E', cellDark: '#F2C14E', cellEm: '#6A4A08', bubble: '#D8F56A', bubbleEm: '#9FD13A', light: '#FFE4C0', hemi: '#FF9AB8', hemiGround: '#2A0612' });
  const NM = 24, mspk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 2), new THREE.MeshStandardMaterial({ color: '#5FAF7F', emissive: '#2E7A50', emissiveIntensity: 0.7, roughness: 0.5 }), NM); ST.scene.add(mspk);
  const IC = MOLD.immuneCell(); IC.group.position.set(0, 0, -40); ST.scene.add(IC.group);
  const icSpore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.1, 2), mspk.material); ST.scene.add(icSpore);
  const moldSpecks = (camZ, t, shrink) => { for (let i = 0; i < NM; i++) { const a = hsh(i, 5) * 6.28, r = 0.3 + hsh(i, 6) * 0.9, z = camZ - 1.6 - hsh(i, 7) * 5; const s = Math.max(1e-4, (0.8 + 0.6 * hsh(i, 8)) * (1 - clamp(shrink * 1.3 - hsh(i, 9) * 0.3))); PV.set(Math.cos(a + t * 0.3) * r, Math.sin(a + t * 0.3) * r, z); SV.setScalar(s); M4.compose(PV, QI, SV); mspk.setMatrixAt(i, M4); } mspk.instanceMatrix.needsUpdate = true; };

  // ═════════════════════════ SHOTS ═════════════════════════
  // 1 · HOOK "Stop cutting the moldy corner off your bread." 3/4 close on the moldy slice, the knife drops toward the corner and freezes
  { const st = cut(0), stop = Wd('corner', 0) - st, br = Wd('bread', 0) - st;
    add({ id: 'S01', at: st, note: 'title card; 3/4 close on the moldy slice, knife swoops down toward the corner, freezes on CORNER, red X', draw(lt, d, t, blit) {
      resetT(); const k = eio(lt / d), drop = eo(seg(lt, 0.0, stop)); knifeAt(lerp(0.75, 0.035, drop)); SL.spores(t, 0.25);
      const F = V3(0.2, 0.15, 0.22); at(V3(1.25 - 0.2 * k, 1.35 - 0.2 * k, 2.1 - 0.3 * k), F); table({ focus: cam.position.distanceTo(F) }); blit();
      pill('✗', 760, 520, eob(seg(lt, br - 0.1, br + 0.15)), REDP, DARK, 110);
    } });
    cue(0.02, 'whoosh', { gain: 0.45 }); cue(stop, 'thud', { gain: 0.5 }); cue(br, 'pop', { gain: 0.5 }); }

  // 2 · "The roots already went deeper." the slice turns to x-ray glass, green root threads spread past the cut line
  { const st = cut(1), ro = Wd('roots', 1) - st, dp = Wd('deeper', 1) - st;
    add({ id: 'S02', at: st, note: 'slice turns x-ray, threads grow from under the fuzz far past the red dashed cut line; ROOTS label, DEEPER pill', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; const x = eo(seg(lt, 0, 0.35)); if (x > 0.02) onX(1); SL.setXray(x > 0.02 ? x : 0); SL.grow(eo(seg(lt, ro - 0.2, d - 0.1)));
      const k = eio(lt / d), F = V3(0.15, 0.08, 0.15); at(V3(-0.35 + 0.25 * k, 1.55 - 0.2 * k, 1.05 - 0.15 * k), F); if (x > 0.02) xtable(F); else table({ focus: cam.position.distanceTo(F) }); blit();
      dashed(CUTA, CUTB, eo(seg(lt, 0.2, 0.8)));
      const [lx, ly] = screen(V3(0.05, 0.08, 0.12), cam); label('ROOTS', 300, 470, lx, ly, eob(seg(lt, ro - 0.1, ro + 0.2)));
      pill('DEEPER', 700, 300, eob(seg(lt, dp - 0.1, dp + 0.15)), GREENP, DARK, 88);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.7, gain: 0.4 }); cue(st + ro, 'slide', { dur: 1.4, gain: 0.45 }); }

  // 3a · "That green fuzz is just the top of the mold," low macro over the fuzz forest, camera glides along the surface
  const lit = Wd('little', 2) - 0.08;
  { const st = cut(2), fz = Wd('fuzz', 2) - st, tp = Wd('top', 2) - st;
    add({ id: 'S03', at: st, note: 'low macro across the fuzz: stalks and spore heads fill the frame, glide; FUZZ label, ON TOP pill', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; SL.spores(t, 0.4); const k = eio(lt / d);
      const F = V3(0.3, 0.17, 0.3); at(V3(0.62 - 0.12 * k, 0.24 + 0.03 * k, 0.62 - 0.02 * k), F.clone().add(V3(0, -0.01 + 0.02 * k, 0))); table({ focus: cam.position.distanceTo(F), aperture: 0.012, maxblur: 0.02 }); blit();
      const [lx, ly] = screen(V3(0.3, 0.17, 0.32), cam); label('THE FUZZ', 300, 520, lx, ly, eob(seg(lt, fz - 0.1, fz + 0.2)));
      pill('ONLY THE TOP', 540, 300, eob(seg(lt, tp - 0.1, tp + 0.15)), YEL, DARK, 80);
    } });
    cue(st, 'whoosh'); cue(st + fz, 'pop', { gain: 0.45 }); }
  // 3b · "little stalks full of spores," extreme macro: a few stalks, the spore heads puff spores into the air
  { const sp = Wd('spores', 2) - lit, stk = Wd('stalks', 2) - lit;
    add({ id: 'S03b', at: lit, note: 'extreme macro on single stalks with round spore heads, spores drift up; STALKS + SPORES labels', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; SL.spores(t, eo(seg(lt, sp - 0.4, sp + 0.6))); const k = eio(lt / d);
      const F = V3(0.33, 0.175, 0.31); at(V3(0.42 - 0.03 * k, 0.2 + 0.015 * k, 0.48 - 0.06 * k), F); table({ focus: cam.position.distanceTo(F), aperture: 0.02, maxblur: 0.025 }); blit();
      const [ax, ay] = screen(V3(0.335, 0.155, 0.32), cam); label('STALKS', 260, 1050, ax, ay, eob(seg(lt, stk - 0.1, stk + 0.2)));
      const [bx, by] = screen(V3(0.33, 0.2, 0.31), cam); label('SPORES', 790, 420, bx, by, eob(seg(lt, sp - 0.1, sp + 0.2)));
    } });
    cue(lit, 'whoosh', { gain: 0.6 }); cue(lit + sp, 'sparkle', { dur: 0.9, gain: 0.45 }); }

  // 4a · "and underneath, thin threads spread through" side-on x-ray: threads creep down and sideways inside the slice
  const soft = Wd('soft', 3) - 0.08;
  { const st = cut(3), th = Wd('threads', 3) - st, spr = Wd('spread', 3) - st;
    add({ id: 'S04', at: st, note: 'eye level with the board, slice x-ray from the side: threads grow down and outward on SPREAD; THREADS label', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; onX(1); SL.setXray(1); SL.grow(0.25 + 0.75 * eo(seg(lt, spr - 0.5, d))); const k = eio(lt / d);
      const F = V3(0.2, 0.07, 0.2); at(V3(1.05 + 0.12 * k, 0.3 - 0.05 * k, 0.95 - 0.2 * k), F); xtable(F); blit();
      const [lx, ly] = screen(V3(0.1, 0.06, 0.25), cam); label('THREADS', 300, 560, lx, ly, eob(seg(lt, th - 0.1, th + 0.2)));
      pill('UNDERNEATH', 540, 300, eob(seg(lt, 0.0, 0.25)) * (1 - seg(lt, th - 0.3, th - 0.1)), CYANP, DARK, 80);
    } });
    cue(st, 'whoosh'); cue(st + spr, 'slide', { dur: 1.2, gain: 0.45 }); }
  // 4b · "the soft, spongy bread." fly through the crumb: cream spongy tunnel with glowing threads along it
  add({ id: 'S04b', at: soft, note: 'inside the spongy crumb: cream tunnel with air pores, green threads run along the walls; camera flies', draw(lt, d, t, blit) {
    const z = -lt * 1.6; CT.update(t, z, 0); CT.light.color.set('#FFE6B8'); cam.position.set(Math.sin(lt * 0.9) * 0.15, 0.05, z); cam.lookAt(0.1, -0.05, z - 5); E.render(CT.scene, cam, { ...VLOOK, bloomThreshold: 0.7 }); blit();
    pill('SPONGY = EASY TO SPREAD', 540, 300, eob(seg(lt, 0.15, 0.4)), GREENP, DARK, 64);
  } });
  cue(soft, 'whoosh', { gain: 0.6 }); cue(soft + 0.1, 'slide', { dur: 1.6, gain: 0.4 });

  // 5 · "Worse, some molds can make poisons called mycotoxins," top-down x-ray, the threads turn red, warning sign
  { const st = cut(4), po = Wd('poisons', 4) - st, my = Wd('mycotoxins', 4) - st;
    add({ id: 'S05', at: st, note: 'top-down x-ray slice orbit, threads glow red on POISONS, warning sign, MYCOTOXINS pill', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; onX(1); SL.setXray(1); SL.grow(1); const r = eo(seg(lt, po - 0.2, po + 0.4)), p = 0.5 + 0.5 * Math.sin(lt * 9); SL.toxic(r * (0.75 + 0.25 * p));
      const k = eio(lt / d), a = lerp(0.6, 1.2, k), F = V3(0.22, 0.1, 0.2); at(V3(0.22 + Math.sin(a) * 0.55, 1.5 - 0.15 * k, 0.2 + Math.cos(a) * 0.55), F); xtable(F); blit();
      warning(540, 1020, eob(seg(lt, po - 0.05, po + 0.25)) * (0.9 + 0.05 * p));
      pill('MYCOTOXINS', 540, 300, eob(seg(lt, my - 0.1, my + 0.15)), REDP, DARK, 86);
    } });
    cue(st, 'whoosh'); cue(st + po, 'alarm', { dur: 1.0, gain: 0.4 }); }

  // 6 · "and you can't tell which ones just by looking." two moldy slices side by side, '?' over each
  { const st = cut(5), ct = Wd("can't", 5) - st, lk = Wd('looking', 5) - st;
    add({ id: 'S06', at: st, note: 'two moldy slices side by side (real look), slow lateral track; SAFE? and TOXIC? pills over them', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; SL2.group.visible = true; SL.spores(t, 0.2); const k = eio(lt / d);
      const F = V3(0.05, 0.1, 0.0); at(V3(0.55 - 0.3 * k, 3.4, 3.0 - 0.15 * k), F); table({ focus: cam.position.distanceTo(F), aperture: 0.002 }); blit();
      const [ax, ay] = screen(V3(-0.17, 0.2, -0.92), cam), [bx, by] = screen(V3(0.3, 0.2, 0.3), cam);
      pill('SAFE?', ax, ay - 120, eob(seg(lt, ct - 0.1, ct + 0.15)), GREENP, DARK, 70);
      pill('TOXIC?', bx, by - 120, eob(seg(lt, ct + 0.25, ct + 0.5)), REDP, DARK, 70);
      pill('?', 880, 330, eob(seg(lt, lk - 0.15, lk + 0.1)), YEL, DARK, 110);
    } });
    cue(st, 'whoosh'); cue(st + ct, 'pop', { gain: 0.45 }); cue(st + ct + 0.3, 'pop', { gain: 0.45 }); }

  // 7 · "But wait, people eat mold on purpose!" kitchen, fast punch-in on the hero's surprised face
  { const st = cut(6), pu = Wd('purpose', 6) - st;
    add({ id: 'S07', at: st, note: 'kitchen, low-angle punch-in on the hero, eyebrows up, eyes wide, head tilt', draw(lt, d, t, blit) {
      resetK(); const k = eob(seg(lt, 0, 0.5)); hero.pose({ head: [-8 * k, 6, -5 * k], lid: -0.35 * k, look: [0, -3], shL: [8, 0, 10], shR: [8, 0, 10], elL: 30, elR: 30 });
      const F = HW(0, 0.1, 0.08); at(F.clone().add(V3(0.32, -0.3 + 0.1 * k, 1.25 - 0.45 * k)), F); kitchen({ focus: cam.position.distanceTo(F) }); blit();
      pill('ON PURPOSE?!', 540, 300, eob(seg(lt, pu - 0.15, pu + 0.15)), YEL, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.35 }); }

  // 8 · "Blue cheese gets its veins from a safe mold." macro orbit on a blue-cheese wedge; VEINS label, SAFE MOLD pill
  { const st = cut(7), vn = Wd('veins', 7) - st, sf = Wd('safe', 7) - st;
    add({ id: 'S08', at: st, note: 'macro orbit on a blue-cheese wedge, blue-green veins; VEINS label, SAFE MOLD pill', draw(lt, d, t, blit) {
      resetT(); KN.visible = false; const k = eio(lt / d), a = lerp(-0.15, 0.45, k), C = V3(3.3, 0.18, 0.05);
      at(C.clone().add(V3(Math.sin(a) * (4.6 - 0.7 * k), 1.7 - 0.3 * k, Math.cos(a) * (4.6 - 0.7 * k))), C); table({ focus: cam.position.distanceTo(C), aperture: 0.005 }); blit();
      const [lx, ly] = screen(V3(3.45, 0.22, 0.12), cam); label('VEINS = MOLD', 300, 520, lx, ly, eob(seg(lt, vn - 0.1, vn + 0.2)));
      pill('✓ SAFE MOLD', 540, 300, eob(seg(lt, sf - 0.1, sf + 0.15)), GREENP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + vn, 'pop', { gain: 0.45 }); cue(st + sf, 'sparkle', { dur: 0.8, gain: 0.45 }); }

  // 9 · "So what happens if you eat moldy bread?" hero holds a moldy slice up by his face, looks at it, then at us
  { const st = cut(8), mo = Wd('moldy', 8) - st;
    add({ id: 'S09', at: st, note: 'medium close: hero holds the moldy slice near his mouth, eyes on the fuzz, then a worried look to camera; ? pill', draw(lt, d, t, blit) {
      resetK(); HS.group.visible = true; const up = eo(seg(lt, 0, 0.8)), lk = seg(lt, mo - 0.3, mo + 0.2);
      hero.pose({ shR: [lerp(15, 38, up), -25, 8], elR: lerp(40, 95, up), shL: [4, 0, 7], elL: 14, head: [lerp(12, 2, lk), lerp(-12, 0, lk), 0], lid: lerp(0.05, -0.2, lk), look: [lerp(-10, 0, lk), lerp(10, 0, lk)] });
      HS.spores(t, 0.3);
      const F = HW(0, 0.0, 0.1).lerp(HS.group.getWorldPosition(V3(0, 0, 0)), 0.45), k = eio(lt / d); at(F.clone().add(V3(-0.15 + 0.1 * k, 0.04, 1.35 - 0.25 * k)), F); kitchen({ focus: cam.position.distanceTo(F) }); blit();
      pill('?', 850, 420, eob(seg(lt, mo - 0.1, mo + 0.15)), YEL, DARK, 110);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.45 }); }

  // 10 · "If you're healthy and not allergic, probably nothing." x-ray body: the bite slides down into the stomach, calm green
  { const st = cut(9), hl = Wd('healthy', 9) - st, nt = Wd('nothing', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray body 3/4, the glowing bite slides down the throat into the stomach; HEALTHY + NOT ALLERGIC pills, PROBABLY FINE check', draw(lt, d, t, blit) {
      xh.pose({ head: [4, -6, 0] }); bite.visible = true; biteAt(G.stomachU * eio(seg(lt, 0.1, nt - 0.3)), lt); xmat.uniforms.uCol.value.set('#4FD1E8');
      I.stomach.material.emissiveIntensity = 0.18 + 0.5 * eo(seg(lt, nt - 0.2, nt + 0.3)) * (0.6 + 0.4 * Math.sin(lt * 6));
      onX(0); const C = V3(6.02, 1.28, 0.05), k = eio(lt / d), a = lerp(0.55, 0.25, k); at(V3(6 + Math.sin(a) * 1.55, 1.4 - 0.08 * k, Math.cos(a) * 1.55), C); xr(C); blit();
      pill('✓ HEALTHY', 540, 300, eob(seg(lt, hl - 0.1, hl + 0.15)) * (1 - seg(lt, nt - 0.35, nt - 0.15)), GREENP, DARK, 72);
      pill('✓ NOT ALLERGIC', 540, 430, eob(seg(lt, hl + 0.7, hl + 0.95)) * (1 - seg(lt, nt - 0.35, nt - 0.15)), GREENP, DARK, 72);
      pill('PROBABLY FINE', 540, 300, eob(seg(lt, nt - 0.1, nt + 0.15)), GREENP, DARK, 88);
      const [lx, ly] = screen(I.stomach.getWorldPosition(V3(0, 0, 0)), cam); label('STOMACH', 780, 1080, lx, ly, eob(seg(lt, nt - 0.6, nt - 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.4, 'gulp', { gain: 0.6 }); cue(st + nt, 'sparkle', { dur: 0.8, gain: 0.45 }); }

  // 11a · "Stomach acid and your" inside the stomach: acid bubbles, green mold specks shrink away
  const imm = Wd('immune', 10) - 0.08;
  { const st = cut(10), ac = Wd('acid', 10) - st;
    add({ id: 'S11', at: st, note: 'inside the stomach: yellow-green acid bubbles, green mold specks shrink to nothing; ACID pill', draw(lt, d, t, blit) {
      const z = -lt * 1.0; ST.update(t, z, 0.5 + 0.4 * seg(lt, ac, d), 0, 0.35); moldSpecks(z, t, seg(lt, ac, d + 0.3)); mspk.visible = true; icSpore.visible = false;
      cam.position.set(Math.sin(lt * 0.8) * 0.12, 0.05, z); cam.lookAt(0.1, -0.05, z - 5); E.render(ST.scene, cam, VLOOK); blit();
      pill('ACID', 540, 300, eob(seg(lt, ac - 0.1, ac + 0.15)), '#D8F56A', DARK, 92);
    } });
    cue(st, 'whoosh'); cue(st + ac, 'sizzle', { dur: 1.0, gain: 0.5 }); }
  // 11b · "immune system handle a small bite." an immune cell swallows a green spore
  { const sm = Wd('small', 10) - imm;
    add({ id: 'S11b', at: imm, note: 'macro: a soft white immune cell swallows a green mold spore; IMMUNE CELL label', draw(lt, d, t, blit) {
      ST.update(t, -38, 0.3, 0, 0.2); mspk.visible = false; IC.update(t, 0); const k = eio(seg(lt, 0.1, d - 0.2));
      icSpore.visible = true; icSpore.position.set(lerp(1.0, 0.05, k), lerp(0.55, 0.0, k), -40 + 0.05); icSpore.scale.setScalar(Math.max(1e-4, 1 - eo(seg(lt, d - 0.9, d - 0.1)) * 0.95));
      const C = V3(0.1, 0.05, -40), a = lerp(-0.3, 0.2, eio(lt / d)); at(V3(Math.sin(a) * 5.2, 0.3, -40 + Math.cos(a) * 5.2), C); E.render(ST.scene, cam, { ...VLOOK, focus: 5.2 }); blit();
      const [lx, ly] = screen(V3(-0.2, 0.3, -40), cam); label('IMMUNE CELL', 330, 560, lx, ly, eob(seg(lt, 0.05, 0.3)));
      pill('SMALL BITE: HANDLED', 540, 300, eob(seg(lt, sm - 0.1, sm + 0.15)), GREENP, DARK, 66);
    } });
    cue(imm, 'whoosh', { gain: 0.6 }); cue(imm + 1.0, 'gulp', { gain: 0.5 }); }

  // 12a · "Just don't sniff it," hero leans over the moldy loaf, spores rise to his nose; DON'T SNIFF
  const toss = Wd('toss', 11) - 0.08;
  { const st = cut(11), sn = Wd('sniff', 11) - st;
    add({ id: 'S12', at: st, note: 'side 3/4: hero leans over the moldy loaf on the table, green spores puff up toward his nose; red DON\'T SNIFF', draw(lt, d, t, blit) {
      resetK(); const ln = eo(seg(lt, 0, 0.6)); hero.pose({ spine: [22 * ln, 0, 0], head: [20 * ln, 0, 0], lid: 0.2 * ln, shL: [20, 0, 12], shR: [20, 0, 12], elL: 40, elR: 40 });
      const nose = HW(0, 0.06, 0.13); sporeCloud(V3(0.05, 0.98, 0.62), nose, eo(seg(lt, 0.2, 0.9)), t);
      const F = nose.clone().lerp(V3(0.05, 0.95, 0.6), 0.5), k = eio(lt / d); at(F.clone().add(V3(1.35 - 0.15 * k, 0.15, 1.05 - 0.1 * k)), F); kitchen({ focus: cam.position.distanceTo(F) }); blit();
      pill("✗ DON'T SNIFF", 540, 300, eob(seg(lt, sn - 0.1, sn + 0.15)), REDP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'inhale', { dur: 0.5, gain: 0.5 }); cue(st + sn, 'pop', { gain: 0.5 }); }
  // 12b · "and toss the whole loaf," the loaf tumbles into the pedal bin (looking down into the bin)
  { const wh = Wd('whole', 11) - toss;
    add({ id: 'S12b', at: toss, note: 'high angle over the pedal bin: the moldy loaf tumbles in; WHOLE LOAF pill', draw(lt, d, t, blit) {
      resetK(); hero.group.position.set(-0.6, 0, 0); const f = eio(seg(lt, 0.05, 0.75));
      LF.position.copy(lerpV(V3(0.85, 1.25, 0.6), V3(1.15, 0.12, 0.75), f)); LF.rotation.set(f * 1.4, Math.PI + f * 0.8, f * 0.6);
      const C = V3(1.15, 0.45, 0.75), k = eio(lt / d); at(C.clone().add(V3(-0.3 + 0.1 * k, 1.5 - 0.1 * k, 1.75 - 0.1 * k)), C.clone().add(V3(0, 0.25 * (1 - k), 0))); kitchen({ focus: cam.position.distanceTo(C) }); blit();
      pill('THE WHOLE LOAF', 540, 300, eob(seg(lt, wh - 0.1, wh + 0.15)), YEL, DARK, 84);
    } });
    cue(toss, 'whoosh', { gain: 0.6 }); cue(toss + 0.75, 'thud', { gain: 0.6 }); }

  // 13 · "instead of cutting off the corner." back on the board: the knife hovers over the moldy corner (loops to the hook)
  { const st = cut(12), cu = Wd('cutting', 12) - st;
    add({ id: 'S13', at: st, note: 'low angle on the board, the knife lowers over the moldy corner, red X + dashed cut line; ends near frame 1 for the loop', draw(lt, d, t, blit) {
      resetT(); const k = eio(lt / d); knifeAt(lerp(0.4, 0.06, eo(seg(lt, 0, cu + 0.3)))); SL.spores(t, 0.25);
      const F = V3(0.2, 0.15, 0.22); at(V3(-0.75 + 0.3 * k, 0.6 + 0.2 * k, 1.5 - 0.1 * k), F); table({ focus: cam.position.distanceTo(F) }); blit();
      dashed(CUTA, CUTB, eo(seg(lt, cu - 0.1, cu + 0.4)));
      pill('✗', 760, 520, eob(seg(lt, cu + 0.3, cu + 0.55)), REDP, DARK, 110);
    } });
    cue(st, 'whoosh'); cue(st + cu + 0.3, 'pop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
