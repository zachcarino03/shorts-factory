// WHAT HAPPENS IF YOU NEVER SLEEP? : the shot list (Deep Dive 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Worlds: kitchen (tired hero, a falling mug) → x-ray glass head (brain washed by cyan fluid, waste specks) →
// 1964 kitchen (Randy, warm grade, 11 days, a bed) → back to the hero's face, eyes closing (loops to the hook).
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, W, H, ctx } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { label, pill, blackout } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const GREEN = '#7CF29A', REDP = '#FF5A5A', YEL = '#FFD43B', CYANP = '#7FF0FF', DARKBG = 'rgba(12,14,20,0.82)';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2, exposure: 1.08 }, XLOOK = { aperture: 0.0015, bloom: 0.6, bloomThreshold: 0.4, vignette: 0.4, exposure: 1.25 };

  // ── kitchen: the hero, Randy (1964), a mug, a bed, a "hallucination" ghost ──────────────
  const K = SETS.kitchen(E);
  const hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const randy = new Human({ shirt: '#C9503E', pants: '#3B3F4A', hair: '#6B4424', skin: '#EDB896', iris: '#3B5A7A' }); randy.group.position.set(0.1, 0, -0.6); K.scene.add(randy.group);
  const ghostM = SETS.xrayMaterial('#9FE8FF', 0.9), ghost = new Human({}); ghost.setAllMaterial(ghostM); ghost.head.children.forEach((c) => { if (!ghost.parts.includes(c)) c.visible = false; }); ghost.group.position.set(0.85, 0, -1.25); ghost.group.rotation.y = -0.5; K.scene.add(ghost.group);
  const BED = SETS.bed({ blanket: '#4F7CB8' }); BED.group.position.set(0.1, 0, -1.3); K.scene.add(BED.group);
  const mug = new THREE.Group(); K.scene.add(mug);
  { const mm = new THREE.MeshPhysicalMaterial({ color: '#F2C14E', roughness: 0.35, clearcoat: 0.7 });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.105, 40, 1, true), mm); body.position.y = 0.0525; body.castShadow = true; mm.side = THREE.DoubleSide; mug.add(body);
    const base = new THREE.Mesh(new THREE.CircleGeometry(0.04, 32), mm); base.rotation.x = -Math.PI / 2; base.position.y = 0.002; mug.add(base);
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.043, 32), new THREE.MeshStandardMaterial({ color: '#3B2416', roughness: 0.2 })); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.09; mug.add(coffee);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 12, 28), mm); handle.position.set(0.05, 0.055, 0); handle.castShadow = true; mug.add(handle); }
  const show = (o) => { hero.group.visible = !!o.hero; randy.group.visible = !!o.randy; ghost.group.visible = !!o.ghost; BED.group.visible = !!o.bed; mug.visible = !!o.mug;
    for (const h of [hero, randy]) { h.group.rotation.set(0, 0, 0); h.group.position.set(0.1, 0, -0.6); } };
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });
  const FACE = V3(0.1, 1.68, -0.6);

  // ── x-ray: glass head with a brain, cyan cleaning fluid, waste specks ───────────────────
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); X.scene.add(xh.group);
  xh.setBodyMaterial(xmat); const GH = SETS.glassHead(xh, xmat, { opacity: 0.7 });
  const BC = GH.center, BR = V3(0.086, 0.07, 0.096);
  const flow = SETS.specks(260, BC, BR.clone().multiplyScalar(1.1), 0.003, '#5FD8F0', 0.5, 3); xh.head.add(flow.mesh);
  const junk = SETS.specks(240, BC, BR.clone().multiplyScalar(1.035), 0.0036, '#D8A93A', 0.45, 7); xh.head.add(junk.mesh);
  const PINKB = new THREE.Color('#F2A3B8'), DULL = new THREE.Color('#C98A5A');
  const tmp = V3(0, 0, 0), ax = V3(1, 0, 0);
  const setFlow = (t, amt) => { flow.base.forEach((b, i) => { tmp.copy(b.n).applyAxisAngle(ax, (t * 0.55 + b.k) * Math.PI * 2 * 0.35); const w = 1 + 0.06 * Math.sin(t * 6 + i);
    flow.set(i, V3(BC.x + tmp.x * BR.x * 1.1 * w, BC.y + tmp.y * BR.y * 1.1 * w, BC.z + tmp.z * BR.z * 1.1 * w), amt * (0.7 + 0.6 * b.k)); }); flow.done(); };
  // junk: grow = how many specks are there (0..1), out = how far the wash has carried them off (0..1)
  const setJunk = (grow, out = 0, t = 0) => { junk.base.forEach((b, i) => { const here = clamp((grow - b.k * 0.8) / 0.2), go = clamp((out - b.k * 0.6) / 0.4);
    const p = b.p.clone().addScaledVector(b.n, go * 0.05).add(V3(0, 0.01 * go, -0.06 * go)); p.addScaledVector(b.n, 0.002 * Math.sin(t * 3 + i));
    junk.set(i, p, here * (1 - go) * (0.8 + 0.6 * b.k)); }); junk.done(); };
  const brainTint = (k) => { GH.brainM.color.copy(PINKB).lerp(DULL, k); GH.brainM.emissive.copy(PINKB).lerp(DULL, k); };
  const xreset = () => { xh.pose({}); setFlow(0, 0); setJunk(0); brainTint(0); };
  const HW = (x, y, z) => xh.head.localToWorld(V3(x, y, z));
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });

  // 2D: a meter bar (alcohol level / timers)
  const meter = (title, k, limitK, limitTxt, valTxt, x, y, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = DARKBG; ctx.beginPath(); ctx.roundRect(-340, -110, 680, 240, 44); ctx.fill();
    ctx.font = '900 52px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText(title, -290, -52);
    ctx.textAlign = 'right'; ctx.fillStyle = k > limitK ? REDP : YEL; ctx.fillText(valTxt, 290, -52);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(-290, 10, 580, 44, 22); ctx.fill();
    ctx.fillStyle = k > limitK ? REDP : YEL; ctx.beginPath(); ctx.roundRect(-290, 10, Math.max(44, 580 * k), 44, 22); ctx.fill();
    const lx = -290 + 580 * limitK; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(lx - 3, -2, 6, 68);
    ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.fillText(limitTxt, lx, 92); ctx.restore(); };

  // 1 · HOOK: what happens if you never sleep? (face close-up, heavy eyelids droop … snap open; title card on top)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'title card; face close-up, eyelids droop then snap open', draw(lt, d, t, blit) {
      show({ hero: 1 }); const droop = eio(seg(lt, 0.2, 1.25)), snap = eob(seg(lt, 1.3, 1.5));
      hero.pose({ head: [10 * droop * (1 - snap) - 2, 6, 3 * droop], spine: [3 * droop, 0, 0], lid: lerp(0.35, 0.85, droop) * (1 - snap) + snap * -0.3, look: [0, 4] });
      cam.position.copy(lerpV(V3(0.5, 1.7, 0.5), V3(0.34, 1.69, 0.15), eio(lt / d))); cam.lookAt(V3(0.1, 1.72, -0.6)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
    } });
    cue(st + 1.3, 'pop', { gain: 0.5 }); }

  // 2 · after 24 hours you're basically drunk (medium orbit, he sways; hours counter, then the drunk pill)
  { const st = cut(1), hrs = Wd('hours', 1) - st, dr = Wd('drunk', 1) - st;
    add({ id: 'S02', at: st, note: 'medium orbit, swaying; HOURS AWAKE counter to 24, DRUNK pill', draw(lt, d, t, blit) {
      show({ hero: 1 }); const sw = Math.sin(lt * 2.4) * clamp(lt / 1.2);
      hero.pose({ head: [6, -4 + sw * 6, sw * 9], spine: [2, 0, sw * 4], lid: 0.5, look: [3, 2], shL: [4, 0, 8], shR: [4, 0, 8] });
      const a = lerp(-0.55, -0.15, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 2.2, 1.5, -0.6 + Math.cos(a) * 2.2); cam.lookAt(0.1, 1.44, -0.6); kitchenRender(2.2); blit();
      const h = Math.round(24 * eo(clamp(lt / hrs))); pill(`${h} HOURS AWAKE`, 540, 1160, eob(seg(lt, 0, 0.25)), YEL, DARKBG, 66);
      pill('≈ DRUNK', 540, 1020, eob(seg(lt, dr - 0.05, dr + 0.2)) * (1 + 0.04 * Math.sin(lt * 9)), REDP, DARKBG, 84);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + dr, 'slam', { gain: 0.55 }); }

  // 3 · your reactions get as sloppy… (low close-up at the counter: the mug tips off, the hand arrives too late)
  { const st = cut(2), tip = Wd('reactions', 2) - st, MUG0 = V3(-0.1, 0.955, -1.47);
    add({ id: 'S03', at: st, note: 'low close-up: mug tips off the counter, slow hand misses it', draw(lt, d, t, blit) {
      show({ hero: 1, mug: 1 }); hero.group.rotation.y = Math.PI; hero.group.position.set(0.1, 0, -1.02);
      const k = eio(seg(lt, tip - 0.1, d * 0.98)); hero.pose({ shR: [lerp(0, 42, k), 0, lerp(6, -2, k)], elR: lerp(10, 18, k), head: [22, 0, 4], spine: [6, 0, 0], lid: 0.45 });
      const f = clamp((lt - tip) / 0.75), tipA = eio(clamp((lt - tip) / 0.25));
      mug.position.set(MUG0.x, MUG0.y - 0.9 * f * f, MUG0.z + 0.07 * tipA + 0.18 * f); mug.rotation.set(1.3 * tipA + 2.2 * f, 0, 0.3 * f);
      if (mug.position.y < 0.045) { mug.position.y = 0.045; mug.rotation.set(Math.PI / 2, 0, 0.6); }
      const tgt = V3(-0.08, lerp(0.92, 0.55, eio(seg(lt, tip, tip + 0.9))), -1.38);
      cam.position.copy(lerpV(V3(-0.78, 1.04, -1.02), V3(-0.62, 0.9, -1.12), eio(lt / d))); cam.lookAt(tgt); kitchenRender(cam.position.distanceTo(tgt), { aperture: 0.005 }); blit();
      pill('REACTIONS ↓', 540, 300, eob(seg(lt, 0.15, 0.4)), REDP, DARKBG, 70);
    } });
    cue(st, 'whoosh'); cue(st + tip + 0.72, 'thud', { gain: 0.7 }); }

  // 4 · …as someone way over the legal limit (glass head, the brain dims and flickers; alcohol meter past the limit)
  { const st = cut(3), ov = Wd('over', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray head 3/4, brain flickers dim; meter needle passes LIMIT 0.08 to 0.10', draw(lt, d, t, blit) {
      xreset(); const fl = 0.5 + 0.5 * Math.sin(lt * 11) * Math.sin(lt * 4.3); GH.brainM.emissiveIntensity = 0.12 + 0.25 * fl; brainTint(0.25);
      xh.pose({ head: [6, -10 + 8 * Math.sin(lt * 1.6), 6 * Math.sin(lt * 2.1)] });
      const c = HW(BC.x, BC.y, BC.z); cam.position.copy(lerpV(V3(0.55, 1.78, 0.75), V3(0.32, 1.76, 0.5), eio(lt / d))); cam.lookAt(c.x, c.y - 0.04, c.z); xr(c, { aperture: 0.004 }); blit();
      const k = 0.7 * eio(seg(lt, 0.2, ov)) + 0.13 * eio(seg(lt, ov, ov + 0.5));
      meter('LIKE ALCOHOL', k, 0.8 * 0.7, 'LEGAL LIMIT 0.08', (k / 0.7 * 0.08).toFixed(2) + '%', 540, 290, eob(seg(lt, 0, 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + ov, 'alarm', { dur: 1.1, gain: 0.35 }); }

  // 5 · keep going and your brain sneaks in microsleeps (low front close-up; the lids slam shut, the world blinks out)
  { const st = cut(4), sn = Wd('sneaking', 4) - st, ms = Wd('microsleeps', 4) - st;
    add({ id: 'S05', at: st, note: 'low front close-up; lids shut on "microsleeps", blackout blink, MICROSLEEP pill', draw(lt, d, t, blit) {
      show({ hero: 1 }); const nod1 = Math.exp(-Math.pow((lt - sn - 0.2) / 0.25, 2)), shut = seg(lt, ms, ms + 0.15) * (1 - seg(lt, ms + 0.85, ms + 1.0));
      hero.pose({ head: [4 + 14 * Math.max(nod1 * 0.5, shut), -8, 2], spine: [2 + 4 * shut, 0, 0], lid: lerp(0.45, 1.05, Math.max(nod1 * 0.6, shut)), look: [0, 2] });
      cam.position.copy(lerpV(V3(-0.15, 1.5, 0.35), V3(-0.08, 1.55, 0.05), eio(lt / d))); cam.lookAt(V3(0.1, 1.68, -0.6)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      blackout(0.85 * shut);
      pill('MICROSLEEP', 540, 300, eob(seg(lt, ms, ms + 0.25)), CYANP, DARKBG, 76);
    } });
    cue(st, 'whoosh'); cue(st + ms, 'slide', { dur: 0.9, gain: 0.5 }); }

  // 6 · tiny naps a few seconds long that you don't even notice (profile: the head sinks… and jerks up on "notice")
  { const st = cut(5), no = Wd('notice', 5) - st;
    add({ id: 'S06', at: st, note: 'profile medium-close: head sinks for ~3 s, jerks awake on "notice"; 0:01-0:03 timer', draw(lt, d, t, blit) {
      show({ hero: 1 }); const sink = eio(seg(lt, 0.1, no - 0.1)), jerk = eob(seg(lt, no - 0.1, no + 0.15));
      const down = sink * (1 - jerk); hero.pose({ head: [26 * down - 4 * jerk, 0, 5 * down], spine: [8 * down, 0, 0], lid: lerp(0.4, 1.05, Math.min(1, sink * 2)) * (1 - jerk) - 0.35 * jerk, shL: [3, 0, 6], shR: [3, 0, 6] });
      cam.position.copy(lerpV(V3(1.25, 1.62, -0.35), V3(1.0, 1.58, -0.5), eio(lt / d))); cam.lookAt(V3(0.1, 1.58, -0.6)); kitchenRender(cam.position.distanceTo(V3(0.1, 1.6, -0.6)), { aperture: 0.004 }); blit();
      const s = Math.min(3, 1 + Math.floor(2.99 * clamp((lt - 0.4) / (no - 0.6)))); pill(`ASLEEP 0:0${s}`, 540, 300, eob(seg(lt, 0.3, 0.55)) * (1 - seg(lt, no + 0.1, no + 0.3)), CYANP, DARKBG, 70);
      if (lt > no) pill('HUH?!', 540, 300, eob(seg(lt, no + 0.1, no + 0.3)), YEL, DARKBG, 80);
    } });
    cue(st, 'whoosh'); cue(st + no, 'boing', { gain: 0.5 }); }

  // 7 · while you sleep, your brain washes itself (glass head orbit, cyan fluid sweeps over the brain)
  { const st = cut(6), sl = Wd('sleep', 6) - st, wa = Wd('washes', 6) - st;
    add({ id: 'S07', at: st, note: 'x-ray glass head orbit; cyan fluid starts flowing over the brain on "sleep", bright on "washes"', draw(lt, d, t, blit) {
      xreset(); xh.pose({ head: [8, 0, 4] }); const amt = 0.35 * eo(seg(lt, sl - 0.3, sl + 0.3)) + 0.65 * eo(seg(lt, wa - 0.1, wa + 0.4));
      setFlow(t, amt); setJunk(1, 0.35 * seg(lt, wa, d), t); GH.brainM.emissiveIntensity = 0.22 + 0.25 * amt;
      const c = HW(BC.x, BC.y, BC.z), a = lerp(1.0, 0.25, eio(lt / d)); cam.position.set(c.x + Math.sin(a) * 0.62, c.y + 0.08, c.z + Math.cos(a) * 0.62); cam.lookAt(c.x, c.y - 0.03, c.z); xr(c, { aperture: 0.003, bloom: 0.4, bloomThreshold: 0.6 }); blit();
      pill('WHILE YOU SLEEP', 540, 300, eob(seg(lt, sl - 0.1, sl + 0.15)), CYANP, DARKBG, 66);
      label('BRAIN FLUID', 300, 1120, ...screen(HW(-0.06, 0.2, 0.06), cam), eob(seg(lt, wa, wa + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + sl, 'bubbles', { dur: d_(7) - sl, gain: 0.5 }); cue(st + wa, 'sparkle', { gain: 0.5 }); }

  // 8 · flushing out the junk that builds up all day (macro on the brain surface: specks carried away)
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'macro brain surface, waste specks swept off by the cyan stream', draw(lt, d, t, blit) {
      xreset(); xh.pose({ head: [8, 0, 4] }); setFlow(t, 1); setJunk(1, 0.35 + 0.65 * eio(clamp(lt / (d * 0.9))), t); GH.brainM.emissiveIntensity = 0.4;
      const tg = HW(0.0, 0.25, 0.02), c0 = HW(0.07, 0.31, 0.16), c1 = HW(0.035, 0.295, 0.11); cam.position.copy(lerpV(c0, c1, eio(lt / d))); cam.lookAt(tg); xr(tg, { aperture: 0.012, maxblur: 0.012, bloom: 0.35, bloomThreshold: 0.65 }); blit();
      pill('WASTE OUT ✓', 540, 300, eob(seg(lt, 0.2, 0.45)), GREEN, DARKBG, 70);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.6, gain: 0.45 }); }

  // 9 · no sleep, and that junk just piles up (low side macro, no stream, specks multiply, brain turns dull)
  { const st = cut(8), pu = Wd('piles', 8) - st;
    add({ id: 'S09', at: st, note: 'side macro: no cyan stream, waste specks multiply, brain dulls; BUILD-UP pill', draw(lt, d, t, blit) {
      xreset(); xh.pose({ head: [8, 0, 4] }); const g = eio(clamp(lt / (d * 0.95))); setJunk(0.15 + 0.85 * g, 0, t); brainTint(0.6 * g); GH.brainM.emissiveIntensity = 0.3 - 0.12 * g;
      const tg = HW(0.07, 0.2, 0.0), c0 = HW(0.24, 0.17, 0.12), c1 = HW(0.19, 0.19, 0.07); cam.position.copy(lerpV(c0, c1, eio(lt / d))); cam.lookAt(tg); xr(tg, { aperture: 0.01, maxblur: 0.012, bloom: 0.55 }); blit();
      pill('BUILD-UP ↑', 540, 300, eob(seg(lt, pu - 0.1, pu + 0.15)) * (1 + 0.04 * Math.sin(lt * 9)), REDP, DARKBG, 72);
    } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + 0.3 + k * 0.33, 'plop', { gain: 0.35 }); }

  // 10 · 1964: a seventeen-year-old named Randy Gardner (warm vintage grade, wide → medium dolly)
  { const st = cut(9), yr = Wd('nineteen', 9) - st, ag = Wd('seventeen-year-old', 9) - st;
    add({ id: 'S10', at: st, note: '1964 warm grade, Randy in the kitchen, dolly in; 1964 pill, RANDY, 17 label', draw(lt, d, t, blit) {
      show({ randy: 1 }); randy.pose({ head: [-2, 8 * Math.sin(lt * 0.8), 0], lid: 0.1, look: [0, 0], shL: [2, 0, 7], shR: [2, 0, 7] });
      cam.position.copy(lerpV(V3(-0.6, 1.55, 2.6), V3(-0.25, 1.6, 1.3), eio(lt / d))); cam.lookAt(0.1, 1.42, -0.6); kitchenRender(cam.position.distanceTo(V3(0.1, 1.5, -0.6)), { warm: 0.35, grain: 0.05, vignette: 0.45 }); blit();
      pill('1964', 540, 300, eob(seg(lt, yr - 0.1, yr + 0.15)), YEL, DARKBG, 96);
      label('RANDY, 17', 820, 640, ...screen(V3(0.18, 1.78, -0.55), cam), eob(seg(lt, ag, ag + 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + yr, 'pop', { gain: 0.5 }); cue(st + ag, 'pop', { gain: 0.5 }); }

  // 11 · stayed awake for eleven days straight (high over-the-shoulder; day/night light cycles, DAY 1 → 11)
  { const st = cut(10);
    add({ id: 'S11', at: st, note: 'high 3/4 angle, light cycles day/night, DAY counter 1-11', draw(lt, d, t, blit) {
      show({ randy: 1 }); const k = clamp(lt / (d * 0.92)), day = 1 + Math.floor(10.99 * k), night = 0.5 - 0.5 * Math.cos(k * 11 * Math.PI * 2);
      randy.pose({ head: [8, -10, 6 * Math.sin(lt * 2)], spine: [3, 0, 2 * Math.sin(lt * 2)], lid: 0.35 + 0.15 * k, look: [-4, 4] });
      cam.position.copy(lerpV(V3(-1.3, 2.4, 0.9), V3(-1.0, 2.2, 0.5), eio(lt / d))); cam.lookAt(0.1, 1.38, -0.7); kitchenRender(2.0, { warm: 0.35 - 0.25 * night, exposure: 1.08 - 0.3 * night, grain: 0.05 }); blit();
      pill(`DAY ${day}`, 540, 1180, eob(seg(lt, 0, 0.2)) * (1 + 0.05 * Math.sin(k * 11 * Math.PI)), YEL, DARKBG, 84);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 10; i++) cue(st + (i + 1) / 10.99 * (cut(11) - st) * 0.92, 'tock', { gain: 0.6 }); }

  // 12 · moody, forgetful, seeing things (Randy close-up; pills pop on the words; a glassy ghost appears behind him)
  { const st = cut(11), mo = Wd('moody', 11) - st, fo = Wd('forgetful', 11) - st, se = Wd('seeing', 11) - st;
    add({ id: 'S12', at: st, note: 'Randy close-up, MOODY / FORGETFUL / SEEING THINGS pills; glass ghost fades in behind', draw(lt, d, t, blit) {
      show({ randy: 1, ghost: 1 }); const g = eio(seg(lt, se - 0.2, se + 0.5)); ghostM.uniforms.uCol.value.set('#9FE8FF').multiplyScalar(g);
      ghost.group.position.set(-0.5, 0.05 * Math.sin(lt * 2), -1.45); ghost.group.rotation.y = 0.5; ghost.pose({ shL: [30, 0, 40], shR: [30, 0, 40], head: [0, -20, 0] });
      randy.pose({ head: [-6 + 6 * seg(lt, fo, fo + 0.5), -6 - 34 * eio(seg(lt, se, se + 0.6)), 4], lid: lerp(0.3, -0.3, eio(seg(lt, se, se + 0.3))), look: [8 * seg(lt, se, se + 0.4), 0] });
      cam.position.copy(lerpV(V3(-0.42, 1.62, 0.1), V3(-0.3, 1.66, -0.12), eio(lt / d))); const pan = eio(seg(lt, se - 0.1, se + 0.7)); cam.lookAt(lerpV(V3(0.15, 1.66, -0.65), V3(-0.42, 1.62, -1.3), pan)); kitchenRender(lerp(cam.position.distanceTo(FACE), 1.35, pan), { warm: 0.35, grain: 0.05, aperture: 0.004 }); blit();
      pill('MOODY', 540, 250, eob(seg(lt, mo - 0.05, mo + 0.2)), REDP, DARKBG, 64);
      pill('FORGETFUL', 540, 380, eob(seg(lt, fo - 0.05, fo + 0.2)), YEL, DARKBG, 64);
      pill('SEEING THINGS', 540, 510, eob(seg(lt, se - 0.05, se + 0.2)), CYANP, DARKBG, 64);
    } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.5 }); cue(st + fo, 'pop', { gain: 0.5 }); cue(st + se, 'sparkle', { gain: 0.55 }); }

  // 13 · he slept about fourteen hours (top-down over the bed, slow turn + descent; breathing; 14 HOURS counter)
  { const st = cut(12), fo = Wd('fourteen', 12) - st;
    add({ id: 'S13', at: st, note: 'top-down: Randy asleep in bed, slow rotate/descend, chest breathing, hours counter to 14', draw(lt, d, t, blit) {
      show({ randy: 1, bed: 1 }); randy.group.rotation.set(-Math.PI / 2, 0, 0); randy.group.position.set(0.1, BED.top + 0.12, -1.3 + 1.95);
      const br = 0.5 - 0.5 * Math.cos(lt * 2.4); randy.pose({ lid: 1.05, head: [-4, 12, 0], shL: [0, 0, 10], shR: [0, 0, 10] }); randy.parts[0].scale.set(1 + 0.02 * br, 1, 1 + 0.05 * br);
      const a = lerp(0.35, -0.05, eio(lt / d)), r = lerp(0.9, 0.55, eio(lt / d)), c = V3(0.1, 0.7, -0.95);
      cam.position.set(c.x + Math.sin(a) * r * 0.5, lerp(2.4, 1.85, eio(lt / d)), c.z + Math.cos(a) * r); cam.up.set(0, 0, -1); cam.lookAt(c); kitchenRender(cam.position.distanceTo(c), { warm: 0.35, grain: 0.05, aperture: 0.002 }); cam.up.set(0, 1, 0); blit();
      const h = Math.round(14 * eo(clamp((lt - 0.2) / Math.max(0.5, fo + 0.3)))); pill(`${h} HOURS ASLEEP`, 540, 300, eob(seg(lt, 0.1, 0.35)), CYANP, DARKBG, 70);
      randy.parts[0].scale.set(1, 1, 1);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'inhale', { dur: 1.2, gain: 0.5 }); cue(st + fo, 'pop', { gain: 0.5 }); }

  // 14 · if you won't sleep, your brain will do it for you (hero close-up, other side; eyes close, head sinks → loop)
  { const st = cut(13), bw = Wd('brain', 13) - st;
    add({ id: 'S14', at: st, note: 'hero 3/4 close-up (other side), stubborn wide eyes, lids close from "brain", head sinks', draw(lt, d, t, blit) {
      show({ hero: 1 }); const k = eio(seg(lt, bw - 0.2, d - 0.6));
      hero.pose({ head: [-2 + 14 * k, -10, -4 * k], spine: [4 * k, 0, 0], lid: lerp(-0.25, 1.05, k), look: [-4, 0] });
      cam.position.copy(lerpV(V3(-0.5, 1.66, 0.4), V3(-0.3, 1.66, 0.08), eio(lt / d))); cam.lookAt(V3(0.1, 1.7, -0.6)); kitchenRender(cam.position.distanceTo(FACE), { aperture: 0.004 }); blit();
      blackout(0.6 * seg(lt, d - 1.2, d));
    } });
    cue(st, 'whoosh'); cue(st + bw, 'slide', { dur: 1.5, gain: 0.45 }); }

  function d_(i) { return (i + 1 < T.lines.length ? cut(i + 1) : T.dur) - cut(i); }
  return { shots: S, cues: CUES };
}
