// WHY DOES YOUR STOMACH GROWL? : shot list (Deep Dive 3D).
// kitchen (real world) → x-ray belly (stomach + coiled small intestine) → inside the gut (macro) → back out.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, soundRings } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const GREEN = '#7CF29A', REDP = '#FF5A5A', YEL = '#FFD43B', CYANP = '#7FE6F5';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.4 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.5, bloomThreshold: 0.55 };

  // ── the world ──────────────────────────────────────────────────────────
  const K = SETS.kitchen(E), hero = new Human({ shirt: '#E07A3F' }); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const FACE = V3(0.1, 1.68, -0.6), BELLY = V3(0.1, 1.08, -0.45);
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  // a plate of food on the worktop for the "big meal" beat
  const plate = new THREE.Group(); { const pm = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.25, clearcoat: 0.8 });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.025, 40), pm); p.castShadow = p.receiveShadow = true; plate.add(p);
    [['#E8A33D', -0.05, 0.02, 0.06], ['#6BAF4E', 0.05, -0.03, 0.045], ['#C9572F', 0.03, 0.06, 0.05], ['#F2D36B', -0.06, -0.05, 0.04]].forEach(([c, x, z, r]) => { const f = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.5, clearcoat: 0.4 })); f.scale.y = 0.6; f.position.set(x, 0.03, z); f.castShadow = true; plate.add(f); }); }
  plate.position.set(-0.45, 0.97, -1.6); K.scene.add(plate);

  // x-ray body: stomach + small intestine + the cleanup wave, all in spine-local space
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); xh.setBodyMaterial(xmat);
  const I = SETS.insides(); xh.spine.add(I.group); X.scene.add(xh.group);
  I.stomach.material.transparent = true; I.stomach.material.opacity = 0.62; I.stomach.material.depthWrite = false;
  const G = SETS.gut(); xh.spine.add(G.mesh); const WV = SETS.gutWave(G); xh.spine.add(WV.group);
  const gutM = G.mesh.material, GUT0 = new THREE.Color('#F0A0B4'), GUTE0 = new THREE.Color('#E87A9C'), FOOD = new THREE.Color('#E8B04A');
  const STOM = V3(0.02, 0.21, 0.05), BELLYX = V3(0.0, 1.03, 0.08);
  const reset = () => { hero.pose({}); hero.parts[0].scale.set(1, 1, 1); xh.pose({ head: [4, -6, 0] }); xmat.uniforms.uCol.value.set('#4FD1E8');
    I.stomach.material.emissiveIntensity = 0.18; gutM.color.copy(GUT0); gutM.emissive.copy(GUTE0); gutM.emissiveIntensity = 0.22; gutM.opacity = 0.55; WV.set(0, 0); };
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const sw = (p) => xh.spine.localToWorld(p.clone());
  const gutGlow = (k, t) => { gutM.emissiveIntensity = 0.22 + k * (0.6 + 0.25 * Math.sin(t * 9)); };
  const g0 = G.gutStartU;

  // inside the gut: the vessel set recoloured (pink lining, golden crumbs, glassy gas bubbles)
  const GT = SETS.vessel(E, { bg: '#3A0F1E', fog: '#4A1426', wall: '#D2607F', wallEm: '#5A1428', cell: '#E8B04A', cellDark: '#9C6B2A', cellEm: '#5A3A08', bubble: '#DDF3FF', bubbleEm: '#8FC8E0', light: '#FFE4C8', hemi: '#FFA0BC', hemiGround: '#3A0A1A' });
  const gutMacro = (lt, speed, gas, crumbs, shake = 0) => { const z = -lt * speed; GT.update(lt + 3, z, gas, 0, crumbs);
    const sx = shake * 0.06 * Math.sin(lt * 37), sy = shake * 0.05 * Math.cos(lt * 29); cam.position.set(sx + Math.sin(lt * 0.8) * 0.12, sy, z); cam.lookAt(0.1 + sx, -0.05 + sy, z - 5); E.render(GT.scene, cam, { ...VLOOK, focus: 3.2, ...(speed > 3 ? { bloom: 0.3, bloomThreshold: 0.7 } : {}) }); };

  // 1 · HOOK: x-ray belly growling (rings + glowing coils) under the title card, clock pill on "hours"
  { const st = cut(0), hr = Wd('hours', 0) - st;
    add({ id: 'S01', at: st, note: 'x-ray belly: coils glow and rumble, sound rings, EVERY ~2 HOURS', draw(lt, d, t, blit) {
      reset(); gutGlow(1, t); xh.pose({ head: [6, -8, 0], spine: [0, 0, Math.sin(lt * 31) * 0.5] });
      const tgt = V3(0.0, 1.1, 0.05); cam.position.copy(lerpV(V3(0.35, 1.25, 1.25), V3(0.18, 1.15, 0.78), eio(lt / d))); cam.lookAt(tgt); xr(tgt); blit();
      const [bx, by] = screen(BELLYX, cam); soundRings(bx, by, t, 0.9);
      pill('EVERY ~2 HOURS', 540, 330, lt > hr ? eob(seg(lt, hr - 0.2, hr + 0.1)) : 0, YEL, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(0.05, 'growl', { dur: 1.6 }); cue(st + hr - 0.2, 'pop', { gain: 0.5 }); }

  // 2 · …and it's not asking for food (kitchen, he looks down at his belly, the plate is ignored)
  { const st = cut(1), fo = Wd('food', 1) - st;
    add({ id: 'S02', at: st, note: 'kitchen medium: hero looks down at belly, NOT HUNGER pill', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0, 0.5)); hero.pose({ head: [22 * k, -6, 0], spine: [4 * k, 0, 0], look: [0, 10 * k], shR: [30 * k, 0, 14], elR: 60 * k, shL: [30 * k, 0, 14], elL: 60 * k });
      const a = lerp(-0.5, -0.25, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.9, 1.35, -0.6 + Math.cos(a) * 1.9); cam.lookAt(0.1, 1.3, -0.6); kitchenRender(1.9); blit();
      const [bx, by] = screen(BELLY, cam); soundRings(bx, by, t, 0.5 * (1 - seg(lt, 0.8, 1.6)));
      pill('NOT HUNGER', 540, 820, lt > fo - 0.4 ? eob(seg(lt, fo - 0.4, fo - 0.1)) : 0, REDP, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + fo - 0.4, 'pop', { gain: 0.5 }); }

  // 3 · so why does your stomach growl? (face close-up, puzzled, slow orbit)
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'face close-up: puzzled look down, then up at us', draw(lt, d, t, blit) {
      reset(); const k = eio(seg(lt, 0.2, d * 0.8)); hero.pose({ head: [lerp(14, -2, k), lerp(-12, 6, k), lerp(4, -6, k)], lid: lerp(0.15, -0.25, k), look: [lerp(-4, 2, k), lerp(12, 0, k)] });
      cam.position.copy(lerpV(V3(-0.3, 1.72, 0.25), V3(-0.12, 1.7, 0.05), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      pill('?', 860, 420, eob(seg(lt, 0.3, 0.6)) * (1 + 0.08 * Math.sin(lt * 6)), YEL, 'rgba(12,14,20,0.8)', 110);
    } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.4 }); }

  // 4 · a lot of that noise isn't even your stomach (x-ray: stomach lights up, then gets crossed out)
  { const st = cut(3), ev = Wd('even', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray: stomach glows, label STOMACH? then dims; gut stays dim', draw(lt, d, t, blit) {
      reset(); const on = eo(seg(lt, 0.1, 0.5)) * (1 - 0.8 * seg(lt, ev, ev + 0.4)); I.stomach.material.emissiveIntensity = 0.18 + on * 1.1;
      const tgt = sw(STOM); cam.position.copy(lerpV(V3(-0.45, 1.3, 0.85), V3(-0.25, 1.22, 0.6), eio(lt / d))); cam.lookAt(tgt); xr(tgt, { aperture: 0.003 }); blit();
      const [sx, sy] = screen(tgt, cam); label(lt < ev ? 'STOMACH?' : 'NOT JUST IT', 760, 520, sx, sy, eob(seg(lt, 0.25, 0.5)));
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.5 }); cue(st + ev, 'thud', { gain: 0.4 }); }

  // 5 · it's your small intestine (camera tilts down to the coils; they light up)
  { const st = cut(4), sm = Wd('small', 4) - st, lo = Wd('long', 4) - st, co = Wd('coiled', 4) - st;
    add({ id: 'S05', at: st, note: 'x-ray: tilt down to the coiled small intestine, it lights up, label', draw(lt, d, t, blit) {
      reset(); gutGlow(eo(seg(lt, sm - 0.1, sm + 0.4)), t);
      const tgt = lerpV(V3(0.03, 1.18, 0.05), V3(0.0, 1.03, 0.07), eio(seg(lt, 0, d * 0.7)));
      const pk = eo(seg(lt, lo - 0.1, lo + 0.25)); if (lt > lo - 0.1) gutGlow(1 + 0.6 * Math.sin(seg(lt, co, co + 0.5) * Math.PI), t);
      cam.position.copy(lerpV(lerpV(V3(0.15, 1.3, 0.85), V3(0.12, 1.1, 0.72), eio(lt / d)), V3(-0.12, 1.02, 0.5), pk)); cam.lookAt(tgt); xr(tgt, { aperture: 0.003 }); blit();
      const [gx, gy] = screen(sw(V3(0.1, 0.07, 0.065)), cam); if (pk < 0.5) label('SMALL INTESTINE', 540, 360, gx, gy, lt > sm ? eob(seg(lt, sm, sm + 0.3)) : 0);
      else pill(lt < co ? 'LONG TUBE' : 'COILED UP ↻', 540, 330, eob(seg(lt, lt < co ? lo : co, (lt < co ? lo : co) + 0.25)), YEL, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + sm, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 6 · when it's empty, your gut runs a cleanup crew (inside the empty gut, a few crumbs drift)
  { const st = cut(5), cr = Wd('cleanup', 5) - st;
    add({ id: 'S06', at: st, note: 'macro inside the empty gut, crumbs drifting, CLEANUP CREW pill', draw(lt, d, t, blit) {
      gutMacro(lt, 0.8, 0, 0.25); blit();
      pill('EMPTY', 540, 330, eob(seg(lt, 0.1, 0.35)) * (1 - seg(lt, cr - 0.3, cr - 0.1)), '#C9D6DD');
      pill('CLEANUP CREW', 540, 330, lt > cr - 0.2 ? eob(seg(lt, cr - 0.2, cr + 0.1)) : 0, YEL, 'rgba(12,14,20,0.8)', 70);
    } });
    cue(st, 'whoosh'); cue(st + cr - 0.2, 'pop', { gain: 0.5 }); }

  // 7 · a wave of squeezing starts in your stomach (x-ray close on the stomach: the glowing ring is born)
  const uStart = G.stomachU, uMid = g0 + (1 - g0) * 0.35, uEnd = 0.985;
  { const st = cut(6);
    add({ id: 'S07', at: st, note: 'x-ray close: glowing squeeze ring forms in the stomach and starts moving', draw(lt, d, t, blit) {
      reset(); const k = eio(lt / d); WV.set(lerp(uStart, G.pylorusU, k), eo(seg(lt, 0.05, 0.4)), t); I.stomach.material.emissiveIntensity = 0.18 + 0.5 * (1 - k);
      const tgt = sw(G.path.getPointAt(lerp(uStart, G.pylorusU, k * 0.8))); cam.position.copy(tgt.clone().add(lerpV(V3(0.38, 0.14, 0.55), V3(0.2, 0.08, 0.45), k))); cam.lookAt(tgt); xr(tgt, { aperture: 0.003, bloom: 0.35, bloomThreshold: 0.6 }); blit();
      const [wx, wy] = screen(WV.ring.getWorldPosition(V3(0, 0, 0)), cam); label('SQUEEZE WAVE', 540, 360, wx, wy, eob(seg(lt, 0.3, 0.6)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: cut(7) - st, gain: 0.5 }); }

  // 8 · and sweeps all the way down (follow cam rides the ring through the coils)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'follow cam: the ring sweeps through every coil, counter of coils', draw(lt, d, t, blit) {
      reset(); const k = eio(lt / d) * 0.85 + lt / d * 0.15, u = lerp(G.pylorusU, uMid, k); WV.set(u, 1, t); gutGlow(0.3, t);
      const g = sw(G.path.getPointAt(u)), tgt = g.clone().lerp(V3(0.0, 1.07, 0.06), 0.3); cam.position.copy(tgt.clone().add(lerpV(V3(-0.22, 0.14, 0.5), V3(0.12, 0.04, 0.46), eio(lt / d)))); cam.lookAt(tgt); xr(g, { aperture: 0.003, bloom: 0.35, bloomThreshold: 0.6 }); blit();
      pill('SWEEP ↓', 540, 330, eob(seg(lt, 0.05, 0.3)), YEL, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: cut(8) - st, gain: 0.5 }); }

  // 9 · pushing out leftover crumbs and bacteria (macro: crumbs stream past fast, camera shoved along)
  { const st = cut(8), ba = Wd('bacteria', 8) - st;
    add({ id: 'S09', at: st, note: 'macro: crumbs + bacteria rushing past, pills', draw(lt, d, t, blit) {
      gutMacro(lt, 4.5, 0.15, 1, 0.25); blit();
      pill('CRUMBS', 540, 330, eob(seg(lt, 0.15, 0.4)), '#F2C14E');
      pill('+ BACTERIA', 540, 480, lt > ba - 0.3 ? eob(seg(lt, ba - 0.3, ba)) : 0, GREEN);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: cut(9) - st - 0.1, gain: 0.6 }); cue(st + ba - 0.3, 'pop', { gain: 0.45 }); }

  // 10 · the gas and fluid it shoves along? That's the growl. (macro fills with bubbles, then shakes + rings)
  { const st = cut(9), ga = Wd('gas', 9) - st, gr = Wd('growl', 9) - st;
    add({ id: 'S10', at: st, note: 'macro: gas bubbles flood in, on GROWL the tube shakes with sound rings', draw(lt, d, t, blit) {
      const sh = lt > gr - 0.15 ? 1 : 0; gutMacro(lt, 1.6, 0.2 + 0.8 * eio(seg(lt, ga - 0.2, gr)), 0.35, sh); blit();
      pill('GAS + FLUID', 540, 330, lt > ga - 0.2 ? eob(seg(lt, ga - 0.2, ga + 0.1)) * (1 - seg(lt, gr - 0.3, gr - 0.1)) : 0, CYANP);
      if (sh) { soundRings(540, 900, t, 1); pill('GRRRR!', 540, 330, eob(seg(lt, gr - 0.15, gr + 0.15)) * (1 + 0.05 * Math.sin(lt * 30)), YEL, 'rgba(12,14,20,0.85)', 96); }
    } });
    cue(st, 'whoosh'); cue(st + ga, 'bubbles', { dur: gr - ga }); cue(st + gr - 0.15, 'growl', { dur: Math.max(1.2, cut(10) - st - gr) }); }

  // 11 · your gut gurgles after a big meal, too (kitchen, low angle: he pats a full belly, plate is empty)
  { const st = cut(10), me = Wd('meal', 10) - st;
    add({ id: 'S11', at: st, note: 'kitchen low angle: full belly, satisfied lean back, small rings', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0.1, 0.7)); hero.parts[0].scale.set(1 + 0.04 * k, 1, 1 + 0.12 * k);
      const pat = Math.max(0, Math.sin(lt * 7)) * k; hero.pose({ spine: [-4 * k, 0, 0], head: [-4 * k, 10, 0], lid: 0.08 * k, shR: [4 + 3 * pat, 0, 16], elR: 80 + 6 * pat, shL: [4, 0, 16], elL: 78 });
      plate.children.slice(1).forEach((f) => (f.visible = false));
      cam.position.copy(lerpV(V3(0.9, 1.05, 1.0), V3(0.65, 1.15, 0.8), eio(lt / d))); cam.lookAt(0.1, 1.35, -0.6); kitchenRender(cam.position.distanceTo(BELLY), { aperture: 0.0035 }); blit();
      const [bx, by] = screen(BELLY, cam); soundRings(bx, by, t, lt > me ? 0.45 : 0);
      pill('FULL ✓', 540, 1120, eob(seg(lt, 0.15, 0.4)), GREEN, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + me, 'growl', { dur: 1.0, gain: 0.45 }); }

  // 12 · full of food, the sound gets muffled (x-ray from the side: coils packed with warm food, tiny rings)
  { const st = cut(11), mu = Wd('muffled', 11) - st;
    add({ id: 'S12', at: st, note: 'x-ray side view: coils filled with golden food, rings tiny, MUFFLED', draw(lt, d, t, blit) {
      reset(); xh.pose({ head: [4, -6, 0] }); gutM.color.copy(GUT0).lerp(FOOD, 0.85); gutM.emissive.copy(GUTE0).lerp(FOOD, 0.8); gutM.emissiveIntensity = 0.5; gutM.opacity = 0.9;
      const tgt = V3(0.0, 1.06, 0.06); cam.position.copy(lerpV(V3(0.9, 1.15, 0.55), V3(0.7, 1.1, 0.7), eio(lt / d))); cam.lookAt(tgt); xr(tgt); blit();
      const [bx, by] = screen(sw(V3(0, 0.04, 0.07)), cam); soundRings(bx, by, t, 0.18, '#9AA6AD');
      pill('MUFFLED', 540, 330, lt > mu - 0.5 ? eob(seg(lt, mu - 0.5, mu - 0.2)) : 0, '#C9D6DD', 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'growl', { dur: 1.0, gain: 0.15 }); }

  // 13 · empty, nothing to soak it up, so it echoes (x-ray front, glass-empty coils, huge rings)
  { const st = cut(12), ec = Wd('echoes', 12) - st;
    add({ id: 'S13', at: st, note: 'x-ray front: empty glowing coils, big echoing rings on ECHOES', draw(lt, d, t, blit) {
      reset(); gutGlow(0.6 + 0.4 * seg(lt, ec - 0.2, ec), t); xh.pose({ head: [6, 4, 0], spine: [0, 0, lt > ec ? Math.sin(lt * 33) * 0.6 : 0] });
      const tgt = V3(0.0, 1.05, 0.06); cam.position.copy(lerpV(V3(-0.15, 0.95, 0.95), V3(-0.05, 1.0, 0.62), eio(lt / d))); cam.lookAt(tgt); xr(tgt); blit();
      const [bx, by] = screen(sw(V3(0, 0.04, 0.07)), cam); soundRings(bx, by, t, lt > ec - 0.2 ? 1 : 0.35);
      pill('EMPTY', 540, 330, eob(seg(lt, 0.1, 0.35)) * (1 - seg(lt, ec - 0.35, ec - 0.15)), '#C9D6DD', 'rgba(12,14,20,0.8)', 74);
      pill('ECHO!', 540, 330, lt > ec - 0.2 ? eob(seg(lt, ec - 0.2, ec + 0.1)) : 0, YEL, 'rgba(12,14,20,0.85)', 96);
    } });
    cue(st, 'whoosh'); cue(st + ec - 0.2, 'growl', { dur: 1.4, gain: 1.0 }); }

  // 14 · so that growl isn't hunger talking (face, smirk) … it's your gut taking out the trash (x-ray wave, loop)
  { const st = cut(13), gt = Wd('gut', 13) - 0.08, hu = Wd('hunger', 13) - st;
    add({ id: 'S14', at: st, note: 'face close-up, knowing half-smile, NOT HUNGER pill', draw(lt, d, t, blit) {
      reset(); const k = eo(seg(lt, 0.1, 0.6)); hero.pose({ head: [-4, -10 * k, -5 * k], lid: 0.12 * k, look: [6 * k, 0] });
      cam.position.copy(lerpV(V3(0.35, 1.66, 0.2), V3(0.2, 1.68, 0.02), eio(lt / d))); cam.lookAt(FACE); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      pill('NOT HUNGER', 540, 330, lt > hu - 0.3 ? eob(seg(lt, hu - 0.3, hu)) : 0, REDP, 'rgba(12,14,20,0.8)', 74);
    } });
    cue(st, 'whoosh'); cue(st + hu - 0.3, 'pop', { gain: 0.45 });
    const tr = Wd('trash', 13) - gt;
    add({ id: 'S15', at: gt, note: 'x-ray belly (opening framing): wave sweeps the coils to the end, TRASH DAY pill, rings loop to the hook', draw(lt, d, t, blit) {
      reset(); WV.set(lerp(uMid, uEnd, eio(clamp(lt / (d * 0.8)))), 1 - seg(lt, d * 0.8, d * 0.9), t); gutGlow(0.5, t);
      const tgt = V3(0.0, 1.1, 0.05); cam.position.copy(lerpV(V3(0.1, 1.08, 0.7), V3(0.35, 1.25, 1.25), eio(lt / d))); cam.lookAt(tgt); xr(tgt); blit();
      const [bx, by] = screen(BELLYX, cam); soundRings(bx, by, t, lt > tr ? 0.9 : 0.3);
      pill('TRASH DAY', 540, 330, lt > tr - 0.3 ? eob(seg(lt, tr - 0.3, tr)) : 0, YEL, 'rgba(12,14,20,0.85)', 80);
    } });
    cue(gt, 'whoosh'); cue(gt + 0.1, 'slide', { dur: 1.2, gain: 0.5 }); cue(gt + tr, 'growl', { dur: 1.2, gain: 0.8 }); }

  return { shots: S, cues: CUES };
}
