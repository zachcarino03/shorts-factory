// WHY YOUR NOSE RUNS WHEN IT'S COLD : the shot list (Deep Dive 3D).
// Worlds: (A) a snowy street, a hero in a beanie + scarf with a drip on his nose → (B) x-ray: glass head with a glowing
// airway (cold blue air turns warm orange), x-ray chest → (C) inside the nose: a pink, wet tunnel → back out: breath fogs a window.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import * as SKY from './core/sky.js';
import * as NOSE from './core/nose.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const at = (p, look) => { cam.position.copy(p); cam.lookAt(look); };
  const OUT = { aperture: 0.004, maxblur: 0.012, bloom: 0.18, bloomThreshold: 0.95, exposure: 1.08, warm: 0.02, vignette: 0.38 };
  const XLOOK = { aperture: 0.0012, bloom: 0.55, bloomThreshold: 0.4, vignette: 0.45 };
  const VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.35, bloomThreshold: 0.7, focus: 3.0, exposure: 1.15 };
  const CYANP = '#7FE3FF', REDP = '#FF6B6B', ORANGE = '#FFB070', YEL = '#FFD43B', DARK = 'rgba(12,14,20,0.84)';

  // ── (A) snowy street + the hero (beanie, scarf, drip) ─────────────────────────────────────
  const ST = SKY.duskStreet(E);
  const hero = new Human({ shirt: '#3E5C8A', pants: '#2B3550', shoes: '#3A2A22', hair: '#2E1F14', skin: '#E0A585', iris: '#3A5A7A' });
  hero.group.position.set(3.25, 0.12, 0); hero.group.rotation.y = Math.PI; ST.scene.add(hero.group);         // faces -z, lit by the low sun
  const knit = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });
  const beanie = new THREE.Mesh(new THREE.SphereGeometry(0.118, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), knit('#D94A3A')); beanie.position.set(0, 0.165, -0.008); beanie.scale.set(1, 0.95, 1.06); beanie.rotation.x = -0.18; hero.head.add(beanie);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.018, 12, 40), knit('#F2EDE4')); cuff.rotation.x = Math.PI / 2 - 0.18; cuff.position.set(0, 0.17, -0.004); cuff.scale.set(1, 1.07, 1); hero.head.add(cuff);
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.035, 2), knit('#F2EDE4')); pom.position.set(0, 0.285, -0.03); hero.head.add(pom);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.034, 14, 40), knit('#E9C46A')); scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 0.56, 0.005); hero.spine.add(scarf);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.03), knit('#E9C46A')); tail.position.set(0.05, 0.44, 0.1); tail.rotation.z = 0.12; hero.spine.add(tail);
  const DRIP = NOSE.drip(); hero.head.add(DRIP.group);
  const PUFF = NOSE.breathPuff(10, '#F4FAFF', 0.07); ST.scene.add(PUFF.group);
  const SNOW = NOSE.snowfall(420, [1.2, 0, -3.2], [5.6, 3.4, 2.2], 0.014); ST.scene.add(SNOW.mesh);
  const icy = new THREE.Sprite(new THREE.SpriteMaterial({ color: '#9FE6FF', transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending,
    map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })() }));
  icy.position.copy(NOSE.NOSE_TIP).add(V3(0, 0, 0.006)); icy.scale.setScalar(0.05); hero.head.add(icy);
  const beads = SETS.specks(70, NOSE.NOSE_TIP.clone().add(V3(0, -0.006, -0.004)), V3(0.017, 0.017, 0.017), 0.0016, '#EAF8FF', 0.6, 5); hero.head.add(beads.mesh);
  beads.mesh.material = new THREE.MeshPhysicalMaterial({ color: '#EAF8FF', roughness: 0.03, clearcoat: 1, emissive: '#A8E2F5', emissiveIntensity: 0.35 });
  const setBeads = (k) => { beads.base.forEach((b, i) => beads.set(i, b.p, clamp((k - b.k * 0.7) / 0.3) * (0.7 + 0.9 * b.k) * (b.n.z > -0.2 ? 1 : 0))); beads.done(); };
  const PANE = NOSE.foggyPane({ w: 0.9, h: 1.2 }); PANE.group.visible = false; ST.scene.add(PANE.group);
  const HW = (x, y, z) => hero.head.localToWorld(V3(x, y, z));
  const FWD = V3(0, 0, -1);
  const heroPose = (o = {}) => { hero.pose({ shL: [4, 0, 7], shR: [4, 0, 7], elL: 14, elR: 14, ...o }); };
  const street = (t, look = {}) => { SNOW.update(t); ST.update({ sun: 0.11, lamps: 0.35 }); E.render(ST.scene, cam, { ...OUT, ...look }); };
  const resetA = () => { heroPose({}); DRIP.set(0); PUFF.set(V3(0, 0, 0), FWD, 0); icy.material.opacity = 0; icy.scale.setScalar(0.05); setBeads(0); PANE.group.visible = false; };
  const puffAt = (k, t) => PUFF.set(HW(0, 0.05, 0.14), V3(0, -0.15, -1).normalize(), k, t);

  // ── (B) x-ray: glass head with the airway (left), x-ray chest with lungs (right) ───────────
  const X = SETS.xrayStage(E), xmat = SETS.xrayMaterial();
  const xh = new Human({}); xh.setBodyMaterial(xmat); const GH = SETS.glassHead(xh, xmat, { opacity: 0.5 }); GH.brain.visible = false; X.scene.add(xh.group);
  const CAV = NOSE.noseCavity(xh.head), AIR = NOSE.airFlow(xh.head, 80, 0.0034);
  const tipGlow = new THREE.Mesh(new THREE.SphereGeometry(0.017, 20, 14), new THREE.MeshBasicMaterial({ color: '#BFF2FF', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  tipGlow.position.copy(NOSE.NOSE_TIP); xh.head.add(tipGlow);
  const xmat2 = SETS.xrayMaterial(); const xb = new Human({}); xb.setBodyMaterial(xmat2); const I = SETS.insides(); xb.spine.add(I.group); xb.group.position.set(6, 0, 0); X.scene.add(xb.group);
  const XHW = (x, y, z) => xh.head.localToWorld(V3(x, y, z));
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const resetB = () => { xh.pose({}); xb.pose({}); CAV.reset(); AIR.set(0, 0); tipGlow.material.opacity = 0; xmat2.uniforms.uCol.value.copy(CYAN); I.lungs.forEach((l) => l.scale.setScalar(1)); };

  // ── (C) inside the nose: pink wet tunnel with flying air specks ───────────────────────────
  const VS = SETS.vessel(E, { bg: '#3A1018', fog: '#4A1622', wall: '#E8909E', wallEm: '#5A1422', bubble: '#E6F6FF', bubbleEm: '#9ACFE6', light: '#FFD0C0', hemi: '#FF9AA8', hemiGround: '#3A0A14' });
  const NA = 90, aGeo = new THREE.IcosahedronGeometry(0.05, 1);
  const aCold = new THREE.InstancedMesh(aGeo, new THREE.MeshStandardMaterial({ color: '#9ADFFF', emissive: '#6FC8FF', emissiveIntensity: 0.6 }), NA);
  const aWarm = new THREE.InstancedMesh(aGeo, new THREE.MeshStandardMaterial({ color: '#FFB878', emissive: '#FF8A3A', emissiveIntensity: 1.4 }), NA); VS.scene.add(aCold); VS.scene.add(aWarm);
  const hsh = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
  const M4 = new THREE.Matrix4(), QI = new THREE.Quaternion(), SV = new THREE.Vector3(), PV = new THREE.Vector3();
  const LCOLD = new THREE.Color('#9FD0FF'), LWARM = new THREE.Color('#FFC090');
  const tunnelAir = (t, camZ, heat, amt = 1) => {                  // specks stream toward the camera's look direction; heat 0..1 = how far down the tunnel they turn warm
    for (let i = 0; i < NA; i++) { const a = hsh(i, 1) * 6.283, r = 0.25 + hsh(i, 2) * 1.0, z = camZ - 0.6 - ((hsh(i, 3) * 14 + t * 3.2) % 14);
      PV.set(Math.cos(a + t * 0.3) * r, Math.sin(a + t * 0.3) * r, z); const w = clamp(((camZ - z) / 14 - (1 - heat)) / 0.12 + 0.5) , s = amt * (0.6 + 0.8 * hsh(i, 4));
      SV.setScalar(Math.max(1e-4, s * (1 - w))); M4.compose(PV, QI, SV); aCold.setMatrixAt(i, M4); SV.setScalar(Math.max(1e-4, s * w)); M4.compose(PV, QI, SV); aWarm.setMatrixAt(i, M4); }
    aCold.instanceMatrix.needsUpdate = aWarm.instanceMatrix.needsUpdate = true; };

  // ═════════════════════════ SHOTS ═════════════════════════
  // 1 · HOOK "You're not sick." face close-up in the snow, a drip swells on the nose, breath puffs (title card on top)
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'title card; face close-up in the snow, drip swelling, breath puff, push in', draw(lt, d, t, blit) {
      resetA(); const k = eio(lt / d); heroPose({ head: [4 - 3 * k, -8 + 6 * k, 2], lid: -0.12, look: [-4, 2] });
      DRIP.set(0.5 + 0.5 * eo(clamp(lt / d)), 0); puffAt(seg(lt, 0.15, 1.7), t);
      const F = HW(0, 0.1, 0.1); at(F.clone().add(V3(0.18 - 0.08 * k, 0.03, -0.95 + 0.25 * k)), F.clone().add(V3(0, 0.02, 0))); street(t, { focus: cam.position.distanceTo(F), aperture: 0.006 }); blit();
    } });
    cue(0.02, 'whoosh', { gain: 0.45 }); cue(0.5, 'inhale', { dur: 0.8, gain: 0.5 }); }

  // 2 · "Your nose is running because it's working as a heater." glass head profile, the airway glows from cold blue to orange
  { const st = cut(1), heat = Wd('heater', 1) - st, run = Wd('running', 1) - st;
    add({ id: 'S02', at: st, note: 'x-ray glass head side view, airway heats blue → orange on HEATER, air specks in', draw(lt, d, t, blit) {
      resetB(); xh.pose({ head: [0, 0, 0] }); const hk = eo(seg(lt, heat - 0.3, heat + 0.4)); CAV.heat(hk); AIR.set(t, 1, 1, 0.45);
      const C = XHW(0, 0.08, 0.04), k = eio(lt / d);
      at(C.clone().add(V3(1.0 - 0.12 * k - 0.12 * eob(seg(lt, heat - 0.1, heat + 0.3)), 0.02, 0.32 - 0.28 * k)), C); xr(C); blit();
      pill('COLD AIR IN', 540, 300, eob(seg(lt, run - 0.2, run + 0.1)) * (1 - seg(lt, heat - 0.35, heat - 0.15)), CYANP, DARK, 72);
      pill('HEATER', 540, 300, eob(seg(lt, heat - 0.15, heat + 0.15)), ORANGE, DARK, 92);
    } });
    cue(st, 'whoosh'); cue(st + run, 'slide', { dur: 1.0, gain: 0.4 }); cue(st + heat, 'sizzle', { dur: 0.8, gain: 0.5 }); }

  // 3 · "So why does your nose run in the cold?" low wide street shot, snow, he sniffs
  { const st = cut(2), runW = Wd('run', 2) - st;
    add({ id: 'S03', at: st, note: 'low wide angle up at the hero on the snowy street, he sniffs on RUN, puff', draw(lt, d, t, blit) {
      resetA(); const sn = Math.max(0, Math.sin(clamp((lt - runW) / 0.35) * Math.PI));
      heroPose({ head: [-6 + 10 * sn, -14, 0], spine: [2 * sn, 0, 0], lid: 0.1 * sn, shR: [20 + 40 * sn, 0, 12], elR: 30 + 70 * sn });
      DRIP.set(0.8, 0); puffAt(seg(lt, 0.2, 1.4), t);
      const k = eio(lt / d), a = lerp(-0.55, -0.2, k), F = HW(0, 0.0, 0);
      at(V3(3.25 + Math.sin(a) * 2.7, 0.6, -Math.cos(a) * 2.7), V3(3.25, 1.42, 0)); street(t, { focus: 2.8 }); blit();
      pill('WHY?', 540, 1120, eob(seg(lt, 0.1, 0.35)), YEL, DARK, 110);
    } });
    cue(st, 'whoosh'); cue(st + runW, 'inhale', { dur: 0.35, gain: 0.6 }); }

  // 4 · "your lungs hate cold, dry air" x-ray chest; blue air pours in, lungs flash red
  { const st = cut(3), cold = Wd('cold', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray chest orbit, lungs flash red on COLD; COLD + DRY pill', draw(lt, d, t, blit) {
      resetB(); const p = 0.5 + 0.5 * Math.sin(lt * 9), r = clamp((lt - cold) / 0.3);
      xmat2.uniforms.uCol.value.copy(CYAN).lerp(RED, r * (0.5 + 0.4 * p)); I.lungs.forEach((l) => l.scale.setScalar(1 - 0.05 * r * p));
      const C = V3(6, 1.33, 0), a = lerp(0.5, 0.15, eio(lt / d)); at(V3(6 + Math.sin(a) * 1.25, 1.45, Math.cos(a) * 1.25), C); xr(C); blit();
      const [lx, ly] = screen(V3(6.08, 1.4, 0.05), cam); label('LUNGS', 820, 560, lx, ly, eob(seg(lt, 0.1, 0.35)));
      pill('✗  COLD + DRY', 540, 330, eob(seg(lt, cold - 0.1, cold + 0.15)), REDP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + cold, 'alarm', { dur: 0.9, gain: 0.35 }); }

  // 5a · "so every breath gets warmed and soaked" inside the nose: flying through a wet pink tunnel, blue specks turn orange
  const ins = Wd('inside', 4) - 0.08;
  { const st = cut(4), warm = Wd('warmed', 4) - st, soak = Wd('soaked', 4) - st;
    add({ id: 'S05', at: st, note: 'inside the nose tunnel: cold blue specks fly in and turn warm orange, wet walls; WARM + WET pills', draw(lt, d, t, blit) {
      const z = -lt * 1.5, hk = eo(seg(lt, warm - 0.2, warm + 0.8)); VS.update(t, z, 0.25 + 0.35 * seg(lt, soak - 0.1, soak + 0.6), 0, 0); tunnelAir(t, z, 0.15 + 0.7 * hk);
      VS.light.color.copy(LCOLD).lerp(LWARM, hk);
      cam.position.set(Math.sin(lt * 0.8) * 0.12, 0.05, z); cam.lookAt(0.12, -0.05, z - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('WARMED', 540, 300, eob(seg(lt, warm - 0.1, warm + 0.15)), ORANGE, DARK, 84);
      pill('+ WET', 540, 430, eob(seg(lt, soak - 0.1, soak + 0.15)), CYANP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: ins - st - 0.1, gain: 0.45 }); cue(st + soak, 'bubbles', { dur: 1.0, gain: 0.5 }); }
  // 5b · "inside your nose first" glass head 3/4 front, the air runs in and turns warm before it goes down
  add({ id: 'S05b', at: ins, note: 'glass head 3/4 front: air specks run in through the nose, warm up, then go down the throat', draw(lt, d, t, blit) {
    resetB(); CAV.heat(0.55); AIR.set(t, 1, 1, 0.4); const C = XHW(0, 0.07, 0.05), k = eio(lt / d);
    at(C.clone().add(V3(0.45 - 0.12 * k, 0.12 - 0.04 * k, 0.78 - 0.12 * k)), C); xr(C); blit();
    const [lx, ly] = screen(XHW(0.01, 0.088, 0.07), cam); label('NOSE FIRST', 760, 380, lx, ly, eob(seg(lt, 0.1, 0.35)));
  } });
  cue(ins, 'whoosh', { gain: 0.6 });

  // 6 · "Winter air is so dry that your nose sounds the alarm" glass head front-ish, airway flashes red, warning sign
  { const st = cut(5), dry = Wd('dry', 5) - st, al = Wd('alarm', 5) - st;
    add({ id: 'S06', at: st, note: 'glass head low angle, airway flashes red on ALARM, warning sign, DRY pill', draw(lt, d, t, blit) {
      resetB(); xh.pose({ head: [-4, 10, 0] }); CAV.heat(0); const p = 0.5 + 0.5 * Math.sin(lt * 10); CAV.alarm(clamp((lt - al) / 0.25) * (0.5 + 0.5 * p)); AIR.set(t, 0.7, 1, 0.9);
      const C = XHW(0, 0.09, 0.05), k = eio(lt / d); at(C.clone().add(V3(-0.6 + 0.12 * k, -0.16 + 0.04 * k, 0.68 - 0.12 * k)), C); xr(C); blit();
      pill('AIR: VERY DRY', 540, 300, eob(seg(lt, dry - 0.15, dry + 0.15)), CYANP, DARK, 80);
      warning(540, 1060, eob(seg(lt, al - 0.05, al + 0.25)) * (1 + 0.06 * p));
    } });
    cue(st, 'whoosh'); cue(st + al, 'alarm', { dur: 1.0, gain: 0.45 }); }

  // 7a · "and floods itself with so much fluid" tunnel fills with water drops ; 7b · "that some drips out" face, the drip falls
  const dripW = Wd('drips', 6) - 0.1;
  { const st = cut(6), fl = Wd('floods', 6) - st;
    add({ id: 'S07', at: st, note: 'tunnel floods: drops fill the frame, camera slows; FLOOD pill', draw(lt, d, t, blit) {
      const z = -lt * 0.7, k = eio(seg(lt, fl, d)); VS.update(t, z, 0.3 + 0.7 * k, 0, 0); tunnelAir(t, z, 1, 0.5 * (1 - k));
      VS.light.color.copy(LWARM); cam.position.set(-0.1, Math.sin(lt * 1.2) * 0.06, z); cam.lookAt(-0.05, -0.1, z - 5); E.render(VS.scene, cam, VLOOK); blit();
      pill('EXTRA FLUID', 540, 300, eob(seg(lt, fl, fl + 0.25)) * (1 + 0.05 * Math.sin(lt * 8)), CYANP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + fl, 'bubbles', { dur: dripW - st - fl, gain: 0.6 }); }
  add({ id: 'S07b', at: dripW, note: 'side close-up of the nose: the drip swells and falls', draw(lt, d, t, blit) {
    resetA(); heroPose({ head: [6, -8, 0], lid: 0.05, look: [-6, 6] }); const f = clamp((lt - 0.45) / 0.55); DRIP.set(lerp(0.7, 1, seg(lt, 0, 0.45)), f);
    const F = HW(0, 0.07, 0.12); at(F.clone().add(V3(-0.34, 0.02 - 0.03 * eio(lt / d), -0.24)), F.clone().add(V3(0, -0.035, 0))); street(t, { focus: cam.position.distanceTo(F), aperture: 0.007 }); blit();
  } });
  cue(dripW + 0.5, 'plop', { gain: 0.6 });

  // 8 · "But here's the weird part." low-angle fast punch-in on the face, eyes go wide
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'low angle fast punch-in on the face, eyes widen, puff', draw(lt, d, t, blit) {
      resetA(); const k = eob(seg(lt, 0, 0.5)); heroPose({ head: [-10 * k, 4, -4 * k], lid: -0.3 * k, look: [0, -4] }); DRIP.set(0.4, 0); puffAt(seg(lt, 0.3, 1.5), t);
      const F = HW(0, 0.1, 0.1); at(F.clone().add(V3(0.25, -0.35 + 0.12 * k, -1.2 + 0.5 * k)), F); street(t, { focus: cam.position.distanceTo(F), aperture: 0.006 }); blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.35 }); }

  // 9 · "When you breathe out, that warm, wet air hits the tip of your nose" glass head side, warm specks flow OUT, tip glows icy
  { const st = cut(8), tip = Wd('tip', 8) - st, wet = Wd('wet', 8) - st;
    add({ id: 'S09', at: st, note: 'glass head side close: warm air flows out of the nose, the tip glows icy blue; NOSE TIP label', draw(lt, d, t, blit) {
      resetB(); CAV.heat(1); AIR.setOut(t, 1, eo(seg(lt, tip - 0.3, tip + 0.3))); tipGlow.material.opacity = 0.75 * eo(seg(lt, tip - 0.2, tip + 0.3));
      const C = XHW(0, 0.08, 0.07), k = eio(lt / d); at(C.clone().add(V3(0.72 - 0.2 * k, 0.04, 0.12 - 0.06 * k)), C); xr(C); blit();
      pill('WARM + WET', 540, 300, eob(seg(lt, wet - 0.15, wet + 0.15)) * (1 - seg(lt, tip - 0.3, tip - 0.1)), ORANGE, DARK, 80);
      const [lx, ly] = screen(XHW(0, 0.084, 0.13), cam); label('NOSE TIP', 720, 420, lx, ly, eob(seg(lt, tip - 0.1, tip + 0.15)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.4 }); cue(st + tip, 'pop', { gain: 0.5 }); }

  // 10 · "which is freezing" real nose, side macro, frost glow on the tip, FREEZING pill
  { const st = cut(9);
    add({ id: 'S10', at: st, note: 'side macro of the real nose, tip frosts icy blue; FREEZING pill', draw(lt, d, t, blit) {
      resetA(); heroPose({ head: [2, 10, 0], lid: 0.0, look: [-8, 8] }); icy.material.opacity = 0.95 * eo(seg(lt, 0.05, 0.5)); icy.scale.setScalar(0.075); DRIP.set(0.3, 0);
      const F = HW(0, 0.084, 0.13), k = eio(lt / d); at(F.clone().add(V3(0.2 - 0.06 * k, 0.03, -0.46 + 0.1 * k)), F); street(t, { focus: cam.position.distanceTo(F), aperture: 0.008 }); blit();
      pill('FREEZING', 540, 330, eob(seg(lt, 0.05, 0.3)), CYANP, DARK, 92);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 11a · "and the water in your breath turns back into drops" tiny beads condense on the nose tip
  const fogW = Wd('fog', 10) - 0.1;
  { const st = cut(10), dr = Wd('drops', 10) - st;
    add({ id: 'S11', at: st, note: 'nose tip macro from the front-side: tiny water beads condense on the tip; DROPS', draw(lt, d, t, blit) {
      resetA(); heroPose({ head: [-4, -12, 0], lid: -0.05 }); icy.material.opacity = 0.35; setBeads(eo(seg(lt, 0.1, dr + 0.3))); puffAt(seg(lt, 0, 1.2), t);
      const F = HW(0, 0.08, 0.13), k = eio(lt / d); at(F.clone().add(V3(-0.2 + 0.06 * k, 0.03, -0.32 + 0.1 * k)), F); street(t, { focus: cam.position.distanceTo(F), aperture: 0.008 }); blit();
      pill('BREATH → WATER', 540, 330, eob(seg(lt, dr - 0.15, dr + 0.15)), CYANP, DARK, 80);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'sparkle', { dur: 0.7, gain: 0.45 }); }
  // 11b · "like fog on a window" camera behind a window pane, he breathes on it, the glass fogs and beads up
  add({ id: 'S11b', at: fogW, note: 'view through a window pane: he leans in and breathes, the glass fogs and beads with drops', draw(lt, d, t, blit) {
    resetA(); const lean = eio(seg(lt, 0, 0.6)); heroPose({ spine: [8 * lean, 0, 0], head: [6 * lean, 0, 0], lid: -0.1 });
    const F = HW(0, 0.06, 0.12); PANE.group.visible = true; PANE.group.position.copy(F).add(V3(0.085, -0.15, -0.14)); PANE.group.rotation.set(0, Math.PI, 0); PANE.group.updateMatrixWorld(true);
    const lc = PANE.group.worldToLocal(F.clone()); PANE.cx = lc.x; PANE.cy = lc.y - 0.05; PANE.update(t, eo(seg(lt, 0.2, 1.3)), seg(lt, 0.6, d));
    puffAt(seg(lt, 0.15, 1.0) * 0.6, t);
    const k = eio(lt / d); at(F.clone().add(V3(0.1 - 0.06 * k, 0.03, -0.85 + 0.12 * k)), F); street(t, { focus: cam.position.distanceTo(F) - 0.1, aperture: 0.004 }); blit();
  } });
  cue(fogW, 'whoosh', { gain: 0.6 }); cue(fogW + 0.2, 'inhale', { dur: 0.9, gain: 0.4 });

  // 12 · "So that drip isn't a cold." medium close, the drip falls; NOT A COLD pill
  { const st = cut(11), cl = Wd('cold', 11) - st;
    add({ id: 'S12', at: st, note: 'medium close 3/4, grin-ish head tilt, drip falls; NOT A COLD pill', draw(lt, d, t, blit) {
      resetA(); heroPose({ head: [2, 12, 6 * eio(seg(lt, 0, 0.8))], lid: -0.08, look: [4, 0] }); DRIP.set(1, clamp((lt - 0.25) / 0.6));
      const F = HW(0, 0.08, 0.1), k = eio(lt / d); at(F.clone().add(V3(0.5 - 0.1 * k, -0.06, -1.0 + 0.2 * k)), F.clone().add(V3(0, -0.06, 0))); street(t, { focus: cam.position.distanceTo(F) }); blit();
      pill('✗  NOT A COLD', 540, 300, eob(seg(lt, cl - 0.15, cl + 0.15)), REDP, DARK, 88);
    } });
    cue(st, 'whoosh'); cue(st + 0.85, 'plop', { gain: 0.55 }); cue(st + cl, 'pop', { gain: 0.5 }); }

  // 13 · "It's partly your own breath, raining back out." big puff, then the camera rises and pulls out over the snowy street
  { const st = cut(12), br = Wd('breath', 12) - st, rain = Wd('raining', 12) - st;
    add({ id: 'S13', at: st, note: 'big breath cloud, drip forms again, crane pull-out over the snowy street; YOUR BREATH pill', draw(lt, d, t, blit) {
      resetA(); heroPose({ head: [-6, -4, 0], lid: -0.1 }); puffAt(seg(lt, br - 0.3, br + 1.6), t); DRIP.set(eo(seg(lt, rain - 0.2, rain + 0.6)), 0);
      const F = HW(0, 0.08, 0.1), k = eio(seg(lt, 0.2, d)); at(F.clone().add(V3(0.2 + 0.4 * k, 0.02 + 0.9 * k, -0.9 - 1.8 * k)), F.clone().add(V3(0, -0.3 * k, 0))); street(t, { focus: cam.position.distanceTo(F), aperture: 0.004 }); blit();
      pill('= YOUR BREATH', 540, 300, eob(seg(lt, br - 0.1, br + 0.15)), CYANP, DARK, 84);
    } });
    cue(st, 'whoosh'); cue(st + br, 'inhale', { dur: 1.0, gain: 0.4 }); cue(st + rain, 'sparkle', { dur: 1.0, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
