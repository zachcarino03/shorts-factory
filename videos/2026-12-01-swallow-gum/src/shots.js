// WHAT HAPPENS IF YOU SWALLOW GUM? : the shot list (Deep Dive 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, W, H } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const GREEN = '#7CF29A', REDP = '#FF5A5A', YEL = '#FFD43B';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.5, bloomThreshold: 0.55 };

  // ── the world ──────────────────────────────────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const FACE = V3(0.1, 1.68, -0.6);
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // adult x-ray body with stomach, intestine and a glowing gum wad on the gut path (all in spine-local space)
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat);
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  I.stomach.material.transparent = true; I.stomach.material.opacity = 0.62; I.stomach.material.depthWrite = false;
  const G = SETS.gut(); xh.spine.add(G.mesh);
  const xg = SETS.gum(0.95); xg.scale.setScalar(0.021); xh.spine.add(xg);
  const gumAt = (u, wob = 0) => { xg.position.copy(G.path.getPointAt(clamp(u))); xg.rotation.set(wob * 1.3, wob * 2.1, wob * 0.7); xg.visible = true; };
  const gumWorld = () => xg.getWorldPosition(new THREE.Vector3());
  const GS = 0.027; const reset = () => { hero.pose({}); xh.pose({}); xg.visible = true; xg.scale.setScalar(GS); xmat.uniforms.uCol.value.set('#4FD1E8'); };
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const g0 = G.gutStartU, uA = g0 + (1 - g0) * 0.1, uB = g0 + (1 - g0) * 0.86;

  // stomach interior: the vessel set recoloured (pink lining, acid-green bubbles, golden sugar flakes)
  const ST = SETS.vessel(E, { bg: '#2B0A16', fog: '#3E0F22', wall: '#C24A6E', wallEm: '#4A0A22', cell: '#F2C14E', cellDark: '#F2C14E', cellEm: '#6A4A08', bubble: '#D8F56A', bubbleEm: '#9FD13A', light: '#FFE4C0', hemi: '#FF9AB8', hemiGround: '#2A0612' });
  const mg = SETS.gum(0.12); mg.scale.setScalar(0.28); ST.scene.add(mg);
  const NE = 18, enz = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#9BF27A', emissive: '#4FD13A', emissiveIntensity: 1.1, roughness: 0.3 }), NE); ST.scene.add(enz);
  const eseed = []; for (let i = 0; i < NE; i++) { const a = i * 2.39996, z = 1 - 2 * ((i + 0.5) / NE), r = Math.sqrt(1 - z * z); eseed.push([V3(Math.cos(a) * r, z, Math.sin(a) * r), (i * 0.37) % 1]); }
  const enzymes = (lt, c, on) => { const m = new THREE.Matrix4(); enz.count = on ? NE : 0;
    eseed.forEach(([dir, off], i) => { const s = (lt / 1.3 + off) % 1, r = 0.15 + 0.5 * Math.abs(s * 2 - 1); m.makeTranslation(c.x + dir.x * r, c.y + dir.y * r, c.z + dir.z * r); enz.setMatrixAt(i, m); });
    enz.instanceMatrix.needsUpdate = true; };

  // a kid (x-ray) for the warning beat
  const X2 = SETS.xrayStage(E), kid = new Human({ scale: 0.72, shirt: '#F2A93B', hair: '#6B3E1F' }), kmat = SETS.xrayMaterial(); kid.setBodyMaterial(kmat);
  const KI = SETS.insides(); kid.spine.add(KI.group); X2.scene.add(kid.group);
  KI.stomach.material.transparent = true; KI.stomach.material.opacity = 0.62; KI.stomach.material.depthWrite = false;
  const KG = SETS.gut(); kid.spine.add(KG.mesh);
  const kgums = [0, 1, 2, 3, 4].map(() => { const g = SETS.gum(0.95); g.scale.setScalar(0.021); kid.spine.add(g); return g; });
  const spread = [[0.025, 0.01, 0], [-0.025, 0.015, 0.01], [0.0, -0.02, 0.012], [0.03, -0.015, -0.01], [-0.02, -0.01, -0.012]];
  const STOM = V3(0.02, 0.21, 0.05), STOMW = (h) => h.spine.localToWorld(STOM.clone());

  // 1 · HOOK: close-up, he gulps on "swallow"
  { const st = cut(0), sw = Wd('swallow', 0) - st;
    add({ id: 'S01', at: st, note: 'face close-up, gulp on "swallow", eyes go wide', draw(lt, d) {
      reset(); const g = Math.exp(-Math.pow((lt - sw - 0.15) / 0.18, 2)), wide = eo(seg(lt, sw + 0.2, sw + 0.6));
      hero.pose({ head: [9 * g - 3 * wide, 3, 0], spine: [2 * g, 0, 0], lid: lerp(0.05, -0.35, wide), look: [0, -3 * wide] });
      cam.position.copy(lerpV(V3(0.38, 1.72, 0.5), V3(0.26, 1.7, 0.14), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE));
      blitAll();
    } });
    cue(st + sw + 0.1, 'gulp'); }

  // 2 · the gum drops into the stomach; "7 YEARS?" counts up
  { const st = cut(1), arr = Wd('stomach', 1) - st, sev = Wd('seven', 1) - st;
    add({ id: 'S02', at: st, note: 'x-ray: gum slides down into the stomach, 7 YEARS? counter', draw(lt, d) {
      reset(); xh.pose({ head: [6, -8, 0] }); gumAt(G.stomachU * eio(seg(lt, 0.15, arr)), lt); xg.scale.setScalar(0.036);
      const tgt = V3(0.02, 1.33, 0); cam.position.copy(lerpV(V3(0.42, 1.45, 1.55), V3(0.22, 1.33, 1.05), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll();
      label('STOMACH', 790, 1180, ...screen(STOMW(xh), cam), lt > arr ? eob(seg(lt, arr, arr + 0.3)) : 0);
      const n = Math.max(1, Math.ceil(7 * seg(lt, sev, sev + 0.55))); pill(`${n} YEAR${n > 1 ? 'S' : ''}?`, 540, 330, lt > sev ? eob(seg(lt, sev, sev + 0.2)) : 0, YEL, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: arr - 0.2, gain: 0.5 }); cue(st + arr, 'plop'); for (let k = 0; k < 7; k++) cue(st + sev + k * 0.08, 'tock', { gain: 0.6 }); }

  // 3 · that's a myth
  { const st = cut(2), my = Wd('myth', 2) - st;
    add({ id: 'S03', at: st, note: 'kitchen medium orbit, head shake, MYTH stamp', draw(lt, d) {
      reset(); const sh = lt > my ? Math.sin((lt - my) * 14) * Math.exp(-(lt - my) * 2.5) : 0;
      hero.pose({ head: [0, 10 * sh, 0], lid: 0.12, look: [0, 0] });
      const a = lerp(-0.45, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.0, 1.5, -0.6 + Math.cos(a) * 2.0); cam.lookAt(0.1, 1.35, -0.6); kitchenRender(2.0);
      blitAll();
      pill('MYTH ✗', 540, 1200, lt > my - 0.05 ? eob(seg(lt, my - 0.05, my + 0.2)) * 1.15 : 0, '#FFFFFF', '#D62839', 84);
    } });
    cue(st, 'whoosh'); cue(st + my - 0.03, 'slam', { gain: 0.7 }); }

  // 4 · inside the stomach: acid bubbles, the sugar flakes dissolve, the gum tumbles past intact
  { const st = cut(3), su = Wd('sugar', 3) - st, fl = Wd('flavor', 3) - st;
    add({ id: 'S04', at: st, note: 'stomach interior: acid bubbles, sugar flakes dissolve, gum intact', draw(lt, d, t) {
      const z = -lt * 0.9; ST.update(t, z, 0.75, 0, lerp(1, 0.08, eio(seg(lt, su, d)))); enzymes(lt, V3(0, 0, 0), false);
      mg.scale.setScalar(0.2); mg.position.set(0.12 + Math.sin(lt * 0.8) * 0.08, -0.12 + Math.sin(lt * 1.3) * 0.04, z - 2.6); mg.rotation.set(lt * 0.5, lt * 0.8, 0.2);
      cam.position.set(Math.sin(lt * 0.6) * 0.08, 0.02, z); cam.lookAt(0.06, -0.06, z - 5); E.render(ST.scene, cam, { ...VLOOK, focus: 2.6 });
      blitAll();
      pill('SUGAR ✓', 540, 330, lt > su ? eob(seg(lt, su, su + 0.25)) : 0, GREEN); pill('FLAVOR ✓', 540, 470, lt > fl ? eob(seg(lt, fl, fl + 0.25)) : 0, GREEN);
      label('GUM', 300, 1180, ...screen(mg.position, cam), eob(seg(lt, 0.4, 0.7)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'bubbles', { dur: cut(5) - st - 0.1 }); cue(st + su, 'pop', { gain: 0.6 }); cue(st + fl, 'pop', { gain: 0.6 }); }

  // 5 · gum base: enzymes bounce off it
  { const st = cut(4), ba = Wd('base', 4) - st, ca = Wd("can't", 4) - st, GC = V3(0, -0.02, -9);
    add({ id: 'S05', at: st, note: 'close orbit on the gum, green enzymes bounce off; INDIGESTIBLE', draw(lt, d, t) {
      ST.update(t, -6.8, 0.3, 0, 0.12); mg.scale.setScalar(0.11); mg.position.copy(GC); mg.rotation.set(0.3 + lt * 0.15, lt * 0.25, 0.1); enzymes(lt, GC, true);
      const a = lerp(-0.22, 0.2, eio(lt / d)), r = lerp(2.5, 2.0, eio(lt / d)); cam.position.set(GC.x + Math.sin(a) * r, GC.y + 0.1, GC.z + Math.cos(a) * r); cam.lookAt(GC);
      E.render(ST.scene, cam, { ...VLOOK, focus: cam.position.distanceTo(GC), aperture: 0.004 });
      blitAll();
      label('GUM BASE', 780, 640, ...screen(GC.clone().add(V3(0.06, 0.06, 0)), cam), lt > ba ? eob(seg(lt, ba, ba + 0.3)) : 0);
      pill('INDIGESTIBLE', 540, 330, lt > ca ? eob(seg(lt, ca, ca + 0.25)) : 0, REDP, 'rgba(12,14,20,0.8)', 66);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'pop', { gain: 0.5 }); cue(st + ca, 'thud', { gain: 0.5 }); }
  const resetMacro = () => { enz.count = 0; };

  // 6 · it doesn't stick: the gum slides out of the stomach into the gut
  { const st = cut(5), sk = Wd('sticking', 5) - st, sl = Wd('slides', 5) - st;
    add({ id: 'S06', at: st, note: 'x-ray belly: NOT STUCK, gum slides out of the stomach into the coils', draw(lt, d) {
      reset(); resetMacro(); xh.pose({ head: [4, -6, 0] });
      const k = eio(seg(lt, sl - 0.1, d)); gumAt(lt < sl ? G.stomachU + 0.004 * Math.sin(lt * 6) : lerp(G.stomachU, uA, k), lt);
      const tgt = V3(0.03, 1.12, 0.05); cam.position.copy(lerpV(V3(0.5, 1.28, 1.15), V3(0.3, 1.18, 0.8), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll();
      label('NOT STUCK', 780, 560, ...screen(gumWorld(), cam), lt > sk ? eob(seg(lt, sk, sk + 0.3)) * (1 - seg(lt, sl + 0.3, sl + 0.6)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + sk, 'pop', { gain: 0.5 }); cue(st + sl, 'slide', { dur: cut(6) - st - sl, gain: 0.6 }); }

  // 7 · twenty-five feet of intestine: the camera rides along with the gum
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'follow cam along the intestine coils, 25 FT counter', draw(lt, d) {
      reset(); resetMacro(); xh.pose({ head: [4, -6, 0] }); gumAt(lerp(uA, uB, eio(lt / d) * 0.9 + lt / d * 0.1), lt * 1.5);
      const g = gumWorld(), tgt = g.clone().lerp(V3(0.0, 1.07, 0.06), 0.35); cam.position.copy(tgt.clone().add(lerpV(V3(0.2, 0.1, 0.5), V3(-0.08, 0.05, 0.4), eio(lt / d)))); cam.lookAt(tgt); xr(g, { aperture: 0.004 });
      blitAll();
      pill(`${Math.round(25 * eio(clamp(lt / (d * 0.92))))} FT`, 540, 330, eob(seg(lt, 0.05, 0.3)), YEL, 'rgba(12,14,20,0.8)', 80);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: cut(7) - st - 0.2, gain: 0.5 }); }

  // 8 · gone in a day or two
  { const st = cut(7), go = Wd('gone', 7) - st, dy = Wd('day', 7) - st;
    add({ id: 'S08', at: st, note: 'x-ray belly: gum leaves the coils and vanishes; GONE, 1-2 DAYS', draw(lt, d) {
      reset(); resetMacro(); xh.pose({ head: [4, -6, 0] }); gumAt(lerp(uB, 1, eio(seg(lt, 0, go))), lt); xg.scale.setScalar(GS * (1 - eo(seg(lt, go, go + 0.25))));
      const tgt = V3(0.02, 1.12, 0.03); cam.position.copy(lerpV(V3(-0.1, 1.3, 1.5), V3(-0.02, 1.2, 1.15), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll();
      pill('GONE ✓', 540, 330, lt > go ? eob(seg(lt, go, go + 0.25)) : 0, GREEN, 'rgba(12,14,20,0.8)', 74); pill('1–2 DAYS', 540, 480, lt > dy ? eob(seg(lt, dy, dy + 0.25)) : 0, YEL);
    } });
    cue(st, 'whoosh'); cue(st + go, 'sparkle', { dur: 1.0, gain: 0.6 }); cue(st + dy, 'pop', { gain: 0.5 }); }

  // 9 · the real problem: lots at once clump together (a kid, x-ray, red alarm, no gore)
  { const st = cut(8), lo = Wd('lot', 8) - st, cl = Wd('clump', 8) - st, bl = Wd('blockage', 8) - st;
    add({ id: 'S09', at: st, note: 'kid x-ray: five gums drop in, clump into a ball, stomach glows red, warning', draw(lt, d) {
      resetMacro(); kid.pose({ head: [8, -10, 0], lid: 0.1 }); const ck = eio(seg(lt, cl, cl + 0.6)), red = seg(lt, bl - 0.2, bl + 0.5), p = 0.5 + 0.5 * Math.sin(lt * 8);
      kgums.forEach((g, i) => { const t0 = lo - 0.2 + i * 0.2, k = eio(seg(lt, t0, t0 + 0.7)); const base = KG.path.getPointAt(KG.stomachU * k); const off = V3(...spread[i]).multiplyScalar(lerp(1.5, 0.5, ck)); g.position.copy(base).add(off.multiplyScalar(k)); g.visible = lt > t0; g.rotation.set(i + lt, i * 2, 0); g.scale.setScalar(0.034 * (1 + 0.15 * ck)); });
      kmat.uniforms.uCol.value.set('#4FD1E8').lerp(new THREE.Color('#FF3B3B'), red * (0.45 + 0.35 * p)); KI.stomach.material.emissiveIntensity = 0.18 + red * (0.5 + 0.4 * p);
      const tgt = V3(0.02, 0.88, 0.03); cam.position.copy(lerpV(V3(0.45, 1.0, 1.35), V3(0.22, 0.92, 0.95), eio(lt / d))); cam.lookAt(tgt); E.render(X2.scene, cam, { ...XLOOK, bloom: 0.7, focus: cam.position.distanceTo(tgt) });
      blitAll();
      warning(540, 350, lt > bl ? eob(seg(lt, bl, bl + 0.3)) * 0.75 : 0);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 5; i++) cue(st + lo - 0.2 + i * 0.2 + 0.7, 'plop', { gain: 0.45 }); cue(st + cl, 'thud', { gain: 0.6 }); cue(st + bl, 'slam', { gain: 0.6 }); }

  // 10 · one piece? fine. seven years? not even close. (back in the kitchen, relaxed)
  { const st = cut(9), fi = Wd('fine', 9) - st, no = Wd('not', 9) - st;
    add({ id: 'S10', at: st, note: 'kitchen: relaxed nod, 1 PIECE ✓ then 7 YEARS ✗', draw(lt, d) {
      reset(); resetMacro(); const nod = lt > fi ? Math.sin((lt - fi) * 9) * Math.exp(-(lt - fi) * 3) : 0, sh = lt > no ? Math.sin((lt - no) * 13) * Math.exp(-(lt - no) * 2.6) : 0;
      hero.pose({ head: [-2 + 6 * nod, 9 * sh, 0], lid: 0.1, look: [0, 0] });
      cam.position.copy(lerpV(V3(0.0, 1.6, 1.5), V3(0.06, 1.63, 0.95), eio(lt / d))); cam.lookAt(0.1, 1.55, -0.6); kitchenRender(cam.position.distanceTo(FACE));
      blitAll();
      pill('1 PIECE ✓', 540, 1150, lt > fi - 0.1 ? eob(seg(lt, fi - 0.1, fi + 0.15)) : 0, GREEN, 'rgba(12,14,20,0.8)', 64);
      pill('7 YEARS ✗', 540, 1300, lt > no - 0.1 ? eob(seg(lt, no - 0.1, no + 0.15)) : 0, '#FFFFFF', '#D62839', 64);
    } });
    cue(st, 'whoosh'); cue(st + fi - 0.05, 'pop', { gain: 0.6 }); cue(st + no - 0.05, 'slam', { gain: 0.5 }); }

  // every draw() gets blit through this closure (set per frame by main.js)
  let _blit = () => {}; function blitAll() { _blit(); }
  S.forEach((s) => { const f = s.draw; s.draw = (lt, d, t, blit) => { _blit = blit; f(lt, d, t); }; });
  return { shots: S, cues: CUES };
}
