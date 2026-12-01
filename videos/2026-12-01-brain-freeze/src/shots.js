// WHY DOES ICE CREAM GIVE YOU BRAIN FREEZE? : the shot list (Deep Dive 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
// Worlds: kitchen (hero with an ice cream cone) → x-ray glass head (palate, artery, brain, nerve) → inside a vessel → back out.
import * as THREE from 'three';
import { clamp, lerp, seg, eo, eio, eob, W, H, ctx } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import { mesh, ellipsoid, sphere, capsule, smin, ssub, noise3 } from './core/sdf.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const GREEN = '#7CF29A', REDP = '#FF5A5A', YEL = '#FFD43B', ICE = '#BFF3FF', DARKBG = 'rgba(12,14,20,0.8)';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const KLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, XLOOK = { aperture: 0.0015, bloom: 0.6, bloomThreshold: 0.4, vignette: 0.45 }, VLOOK = { aperture: 0.005, maxblur: 0.012, bloom: 0.6, bloomThreshold: 0.5 };

  // ── kitchen: hero + an ice cream cone that always follows his right hand ──────────────
  const K = SETS.kitchen(E), hero = new Human({}); hero.group.position.set(0.1, 0, -0.6); K.scene.add(hero.group);
  const FACE = V3(0.1, 1.68, -0.6);
  const cone = new THREE.Group(); K.scene.add(cone);
  { const waffle = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.12, 28), new THREE.MeshStandardMaterial({ color: '#D9A35F', roughness: 0.85 })); waffle.rotation.x = Math.PI; waffle.castShadow = true; cone.add(waffle);
    const scoop = new THREE.Mesh(mesh((p) => sphere(p, [0, 0, 0], 0.042) + 0.004 * noise3(p[0] * 60, p[1] * 60, p[2] * 60), [[-0.06, -0.06, -0.06], [0.06, 0.06, 0.06]], 0.003), new THREE.MeshPhysicalMaterial({ color: '#F7C9D9', roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#FFFFFF') }));
    scoop.position.y = 0.075; scoop.castShadow = true; cone.add(scoop); }
  const HAND = V3(0, -0.33, 0.02);
  const placeCone = () => { hero.group.updateMatrixWorld(true); cone.position.copy(hero.arm.R.el.localToWorld(HAND.clone())); cone.position.y += 0.01; };
  // arm poses (solved offline): LOW = cone at chest height, BITE = scoop just under the lips
  const LOW = { shR: [0, -6, -26], elR: 115 }, BITE = { shR: [36, -36, -14], elR: 125 };
  const armMix = (k) => ({ shR: LOW.shR.map((v, i) => lerp(v, BITE.shR[i], k)), elR: lerp(LOW.elR, BITE.elR, k) });
  const kitchenRender = (focus, extra = {}) => E.render(K.scene, cam, { ...KLOOK, focus, ...extra });

  // ── x-ray: glass body + glass head with palate, tongue, brain, artery, nerve ───────────
  const X = SETS.xrayStage(E), xh = new Human({}), xmat = SETS.xrayMaterial(); X.scene.add(xh.group);
  xh.setBodyMaterial(xmat); xh.parts.forEach((p) => { if (p.parent === xh.head) p.material = xmat; });
  xh.parts.filter((p) => p.parent === xh.head)[1].visible = false;                     // hair off: a clean glass head
  xh.head.children.forEach((c) => { if (!xh.parts.includes(c)) c.visible = false; });   // eyes + lids off
  const I = SETS.insides(); xh.spine.add(I.group);
  const organ = (col, o = {}) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: col, emissiveIntensity: 0.2, ...o });
  const brainM = organ('#F2A3B8', { transparent: true, opacity: 0.55, depthWrite: false, emissiveIntensity: 0.22 });
  const brain = new THREE.Mesh(mesh((p) => {
    let d = ellipsoid(p, [0, 0.182, -0.015], [0.086, 0.07, 0.096]);
    d = ssub(d, capsule(p, [0, 0.27, -0.12], [0, 0.27, 0.1], 0.006), 0.01);                                    // the split between the halves
    return d + 0.0045 * Math.abs(noise3(p[0] * 70, p[1] * 70, p[2] * 70));                                       // folds
  }, [[-0.1, 0.1, -0.12], [0.1, 0.26, 0.1]], 0.0028), brainM); xh.head.add(brain);
  const PINK = new THREE.Color('#E8798F'), ICEC = new THREE.Color('#CFF6FF');
  const palateM = organ('#E8798F', { emissiveIntensity: 0.3 });
  const palate = new THREE.Mesh(mesh((p) => ellipsoid(p, [0, 0.058, 0.064], [0.033, 0.0075, 0.042]), [[-0.04, 0.045, 0.015], [0.04, 0.07, 0.112]], 0.0018), palateM); xh.head.add(palate);
  const tongue = new THREE.Mesh(mesh((p) => ellipsoid(p, [0, 0, 0], [0.028, 0.011, 0.04]), [[-0.035, -0.016, -0.05], [0.035, 0.016, 0.05]], 0.002), organ('#D9576E', { emissiveIntensity: 0.3 })); xh.head.add(tongue);
  const TONGUE0 = V3(0, 0.032, 0.058), TONGUE1 = V3(0, 0.045, 0.062);
  const ice = new THREE.Mesh(new THREE.SphereGeometry(0.014, 24, 16), new THREE.MeshPhysicalMaterial({ color: '#F4FCFF', emissive: '#9FE8FF', emissiveIntensity: 0.9, roughness: 0.15, clearcoat: 1 })); xh.head.add(ice);
  const ICE0 = V3(0, 0.03, 0.2), ICE1 = V3(0, 0.044, 0.07);
  // the artery behind the forehead: a few pre-built thicknesses so it can widen
  const artPath = new THREE.CatmullRomCurve3([V3(0, 0.07, 0.03), V3(0, 0.11, 0.055), V3(0, 0.17, 0.088), V3(0, 0.228, 0.074), V3(0, 0.262, 0.025), V3(0, 0.268, -0.045)]);
  const artGeos = [0.0035, 0.0045, 0.0056, 0.0068, 0.008, 0.0093].map((r) => new THREE.TubeGeometry(artPath, 90, r, 14, false));
  const artM = organ('#D62839', { emissiveIntensity: 0.5 }); const artery = new THREE.Mesh(artGeos[0], artM); xh.head.add(artery);
  const arteryW = (k) => { artery.geometry = artGeos[Math.round(clamp(k) * (artGeos.length - 1))]; artM.emissiveIntensity = 0.45 + 0.9 * k; };
  // the face nerve: palate → up the side of the face → forehead; signal pulses ride along it
  const nervePath = new THREE.CatmullRomCurve3([V3(0.02, 0.058, 0.075), V3(0.048, 0.085, 0.07), V3(0.058, 0.14, 0.078), V3(0.042, 0.2, 0.098), V3(0.018, 0.232, 0.104)]);
  const nerveGeo = new THREE.TubeGeometry(nervePath, 80, 0.0024, 10, false), nerve = new THREE.Mesh(nerveGeo, new THREE.MeshBasicMaterial({ color: '#FFD43B' })); xh.head.add(nerve);
  const NIDX = nerveGeo.index.count, nerveGrow = (k) => { nerve.visible = k > 0.001; nerveGeo.setDrawRange(0, Math.floor(NIDX * clamp(k) / 6) * 6); };
  const pulses = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFF4B0' })); xh.head.add(m); return m; });
  const pulse = (lt, on) => pulses.forEach((m, i) => { m.visible = on; if (on) m.position.copy(nervePath.getPointAt(((lt * 0.9) + i / 3) % 1)); });
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.03, 24, 16), new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false })); glow.position.set(0, 0.222, 0.108); xh.head.add(glow);
  let PK = 0, PLT = 0; glow.visible = false;
  const pain = (k, lt) => { PK = k; PLT = lt; };
  const painGlow = () => { if (PK <= 0.01) return; const [x, y] = screen(HW(0, 0.222, 0.108), cam), r = (120 + 30 * Math.sin(PLT * 9)) * (0.6 + 0.4 * PK); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,70,70,${0.75 * PK})`); g.addColorStop(0.5, `rgba(255,59,59,${0.35 * PK})`); g.addColorStop(1, 'rgba(255,59,59,0)'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); };
  const CYAN = new THREE.Color('#4FD1E8'), RED = new THREE.Color('#FF3B3B');
  const xreset = () => {
    xh.pose({ head: [0, 0, 0] }); xmat.uniforms.uCol.value.copy(CYAN); palateM.color.copy(PINK); palateM.emissive.copy(PINK);
    tongue.position.copy(TONGUE0); ice.visible = false; arteryW(0); nerveGrow(0); pulse(0, false); pain(0, 0);
  };
  const cold = (k) => { palateM.color.copy(PINK).lerp(ICEC, k); palateM.emissive.copy(PINK).lerp(ICEC, k); palateM.emissiveIntensity = 0.3 + 0.6 * k; };
  const HW = (x, y, z) => xh.head.localToWorld(V3(x, y, z));                 // head-local → world
  const xr = (focusP, extra = {}) => E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(focusP), ...extra });
  const HEADC = V3(0, 1.69, 0.02);

  // ── inside a vessel ────────────────────────────────────────────────────────────────
  const VS = SETS.vessel(E); const wall = VS.scene.children.find((c) => c.geometry && c.geometry.type === 'CylinderGeometry');
  const VLIGHT = new THREE.Color('#FFB0A0'), VCOLD = new THREE.Color('#9FE8FF');
  const vwidth = (k) => wall.scale.set(k, 1, k);
  const frost = (k) => { if (k <= 0) return; const g = ctx.createRadialGradient(540, 900, 380, 540, 960, 1150); g.addColorStop(0, 'rgba(191,243,255,0)'); g.addColorStop(1, `rgba(191,243,255,${0.55 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); };
  const gauge = (k, x, y, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = DARKBG; ctx.beginPath(); ctx.roundRect(-300, -95, 600, 190, 40); ctx.fill();
    ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.fillText('PRESSURE', 0, -42);
    ctx.fillStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.roundRect(-250, 12, 500, 46, 23); ctx.fill();
    ctx.fillStyle = REDP; ctx.beginPath(); ctx.roundRect(-250, 12, Math.max(46, 500 * k), 46, 23); ctx.fill(); ctx.restore(); };

  // 1 · HOOK: close-up, he bites the ice cream… and winces on "hurt"
  { const st = cut(0), bi = Wd('ice', 0) - st, hu = Wd('hurt', 0) - st;
    add({ id: 'S01', at: st, note: 'face close-up, cone up to the lips on "ice cream", wince on "hurt"', draw(lt, d) {
      const up = eio(seg(lt, 0.05, bi + 0.25)), down = eio(seg(lt, hu - 0.35, hu + 0.15)), w = eo(seg(lt, hu - 0.1, hu + 0.2));
      const jolt = Math.exp(-Math.pow((lt - hu) / 0.2, 2));
      hero.pose({ ...armMix(up * (1 - down * 0.6)), head: [-4 * w + 4 * jolt, 4 - 6 * w, -5 * w], spine: [-2 * w, 0, 0], lid: lerp(0.05, 0.2, w), look: [0, -2] });
      placeCone();
      cam.position.copy(lerpV(V3(0.42, 1.66, 0.42), V3(0.3, 1.66, 0.1), eio(lt / d))); cam.lookAt(FACE.x, 1.62, FACE.z); kitchenRender(cam.position.distanceTo(FACE));
      blitAll();
    } });
    cue(st + bi + 0.2, 'pop', { gain: 0.4 }); cue(st + hu - 0.05, 'thud', { gain: 0.6 }); }

  // 2 · that stabbing pain is called brain freeze (medium orbit, he squints, an icy pill lands)
  { const st = cut(1), br = Wd('brain', 1) - st, sb = Wd('stabbing', 1) - st;
    add({ id: 'S02', at: st, note: 'kitchen medium orbit, squinting, BRAIN FREEZE pill on "brain"', draw(lt, d) {
      const sh = Math.sin(lt * 18) * Math.exp(-Math.max(0, lt - sb) * 3) * (lt > sb ? 1 : 0);
      hero.pose({ ...armMix(0), head: [-3, -4 + 3 * sh, -4], lid: 0.2, look: [0, 0] }); placeCone();
      const a = lerp(0.5, 0.18, eio(lt / d)); cam.position.set(0.1 + Math.sin(a) * 1.9, 1.5, -0.6 + Math.cos(a) * 1.9); cam.lookAt(0.1, 1.46, -0.6); kitchenRender(1.9);
      blitAll(); frost(0.35 * eo(seg(lt, br, br + 0.4)));
      pill('BRAIN FREEZE', 540, 250, lt > br - 0.05 ? eob(seg(lt, br - 0.05, br + 0.2)) : 0, ICE, DARKBG, 76);
    } });
    cue(st, 'whoosh'); cue(st + sb, 'slam', { gain: 0.4 }); cue(st + br - 0.03, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 3 · the weird part: the brain isn't cold (into the x-ray head)
  { const st = cut(2), bn = Wd('brain', 2) - st, co = Wd('cold', 2) - st;
    add({ id: 'S03', at: st, note: 'x-ray glass head, orbit, brain glows warm; BRAIN label, NOT COLD pill', draw(lt, d) {
      xreset(); xh.pose({ head: [2, -6, 0] });
      const a = lerp(0.75, 0.3, eio(lt / d)), r = lerp(1.0, 0.82, eio(lt / d)); cam.position.set(Math.sin(a) * r, 1.72, Math.cos(a) * r); cam.lookAt(HEADC); xr(HEADC);
      blitAll();
      label('BRAIN', 800, 470, ...screen(HW(0.03, 0.22, 0.02), cam), lt > bn ? eob(seg(lt, bn, bn + 0.3)) : 0);
      pill('NOT COLD ✓', 540, 1180, lt > co - 0.05 ? eob(seg(lt, co - 0.05, co + 0.2)) : 0, GREEN, DARKBG, 70);
    } });
    cue(st, 'whoosh'); cue(st + bn, 'pop', { gain: 0.5 }); cue(st + co, 'pop', { gain: 0.6 }); }

  // 4 · something icy hits the roof of your mouth (profile, the ice slides in and touches the palate, palate frosts)
  { const st = cut(3), ic = Wd('icy', 3) - st, ro = Wd('roof', 3) - st;
    add({ id: 'S04', at: st, note: 'x-ray profile: ice slides in, touches the palate on "roof", palate frosts icy', draw(lt, d) {
      xreset(); ice.visible = true; ice.position.copy(lerpV(ICE0, ICE1, eio(seg(lt, ic - 0.3, ro)))); cold(eo(seg(lt, ro, ro + 0.6)));
      const tgt = V3(0, 1.64, 0.06); cam.position.copy(lerpV(V3(0.78, 1.7, 0.32), V3(0.56, 1.66, 0.16), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll(); frost(0.3 * eo(seg(lt, ro, ro + 0.6)));
      label('ROOF OF MOUTH', 330, 1130, ...screen(HW(0, 0.06, 0.075), cam), lt > ro ? eob(seg(lt, ro, ro + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ic - 0.3, 'slide', { dur: ro - ic + 0.3, gain: 0.45 }); cue(st + ro, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // 5 · the vessels up there clamp down from the cold (inside a vessel, the wall squeezes in, icy light)
  { const st = cut(4), cl = Wd('clamp', 4) - st;
    add({ id: 'S05', at: st, note: 'inside a vessel: walls squeeze in on "clamp", icy tint, NARROWING pill', draw(lt, d, t) {
      const k = eio(seg(lt, cl - 0.1, cl + 0.6)), z = -lt * 0.5;
      vwidth(lerp(1, 0.62, k)); VS.light.color.copy(VLIGHT).lerp(VCOLD, 0.7 * k); VS.update(t * 0.6, z, 0, 0.2 * k);
      cam.position.set(Math.sin(lt * 0.7) * 0.05, 0.02, z); cam.lookAt(0, 0, z - 5); E.render(VS.scene, cam, { ...VLOOK, focus: 3.0 });
      blitAll(); frost(0.12 + 0.22 * k);
      pill('NARROWING', 540, 330, lt > cl ? eob(seg(lt, cl, cl + 0.25)) : 0, ICE, DARKBG, 70);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'thud', { gain: 0.55 }); }

  // 6 · then a big artery behind your forehead suddenly widens (front 3/4 x-ray head)
  { const st = cut(5), ar = Wd('artery', 5) - st, wi = Wd('widens', 5) - st;
    add({ id: 'S06', at: st, note: 'x-ray head 3/4 front, red artery behind the forehead, it swells on "widens"', draw(lt, d) {
      xreset(); cold(1); arteryW(eob(seg(lt, wi - 0.1, wi + 0.35)) * 1.0);
      const a = lerp(-0.55, -0.25, eio(lt / d)), r = lerp(0.8, 0.66, eio(lt / d)), tgt = V3(0, 1.73, 0.04); cam.position.set(Math.sin(a) * r, 1.76, Math.cos(a) * r); cam.lookAt(tgt); xr(tgt);
      blitAll();
      label('ARTERY', 270, 480, ...screen(HW(0, 0.2, 0.085), cam), lt > ar ? eob(seg(lt, ar, ar + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ar, 'pop', { gain: 0.5 }); cue(st + wi - 0.05, 'boing', { gain: 0.45 }); }

  // 7 · rushing in warm blood to protect your brain (inside the vessel: it opens up, bright warm flow, fast)
  { const st = cut(6), wa = Wd('warm', 6) - st, pr = Wd('protect', 6) - st;
    add({ id: 'S07', at: st, note: 'inside the vessel: walls open wide, warm fast flow, WARM BLOOD pill', draw(lt, d, t) {
      const k = eo(seg(lt, 0, 0.8)), z = -lt * 2.2;
      vwidth(lerp(0.75, 1.2, k)); VS.light.color.copy(VCOLD).lerp(VLIGHT, k); VS.light.intensity = 60 + 40 * k; VS.update(t * 1.8, z, 0, 0);
      cam.position.set(Math.sin(lt * 1.1) * 0.08, Math.cos(lt * 0.9) * 0.05, z); cam.lookAt(0, 0, z - 5); E.render(VS.scene, cam, { ...VLOOK, focus: 3.0, bloom: 0.75 });
      blitAll();
      pill('WARM BLOOD', 540, 330, lt > wa - 0.05 ? eob(seg(lt, wa - 0.05, wa + 0.2)) : 0, '#FFB070', DARKBG, 70);
      pill('PROTECTS THE BRAIN', 540, 1160, lt > pr - 0.05 ? eob(seg(lt, pr - 0.05, pr + 0.2)) : 0, GREEN, DARKBG, 56);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: cut(7) - st - 0.15, gain: 0.5 }); cue(st + wa, 'pop', { gain: 0.5 }); cue(st + pr, 'pop', { gain: 0.5 }); }
  const vreset = () => { vwidth(1); VS.light.color.copy(VLIGHT); VS.light.intensity = 60; };

  // 8 · the skull is a closed box, so the pressure builds (front x-ray head, the glass goes red and pulses)
  { const st = cut(7), bx = Wd('box', 7) - st, pr = Wd('pressure', 7) - st;
    add({ id: 'S08', at: st, note: 'x-ray head front push-in, glass head pulses red, PRESSURE gauge fills', draw(lt, d) {
      vreset(); xreset(); cold(1); arteryW(1);
      const red = seg(lt, pr - 0.2, d), p = 0.5 + 0.5 * Math.sin(lt * 9);
      xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, red * (0.45 + 0.35 * p));
      const tgt = V3(0, 1.71, 0.03); cam.position.copy(lerpV(V3(0.05, 1.74, 1.0), V3(0.02, 1.72, 0.72), eio(lt / d))); cam.lookAt(tgt); xr(tgt, { bloom: 0.7 });
      blitAll();
      label('CLOSED BOX', 800, 330, ...screen(HW(0.08, 0.25, 0.0), cam), lt > bx ? eob(seg(lt, bx, bx + 0.3)) : 0);
      gauge(eo(seg(lt, pr, d)) * 0.9 + 0.08, 540, 1130, lt > pr - 0.05 ? eob(seg(lt, pr - 0.05, pr + 0.2)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + bx, 'thud', { gain: 0.5 }); cue(st + pr, 'heartbeat', { gain: 0.5 }); cue(st + pr + 0.8, 'heartbeat', { gain: 0.5 }); }

  // 9 · a nerve in your face reports it as pain in your forehead (profile: yellow nerve grows, pulses ride up, forehead glows red)
  { const st = cut(8), ne = Wd('nerve', 8) - st, re = Wd('reports', 8) - st, pa = Wd('pain', 8) - st, fo = Wd('forehead', 8) - st;
    add({ id: 'S09', at: st, note: 'x-ray 3/4 profile: nerve draws palate→forehead, signals ride up, forehead glows red on "pain"', draw(lt, d) {
      xreset(); cold(1); arteryW(0.8); nerveGrow(eio(seg(lt, ne - 0.1, ne + 0.7))); pulse(lt, lt > re); pain(eo(seg(lt, pa - 0.1, pa + 0.4)), lt);
      xmat.uniforms.uCol.value.copy(CYAN).lerp(RED, 0.25 * seg(lt, pa, pa + 0.4));
      const tgt = V3(0, 1.7, 0.06); cam.position.copy(lerpV(V3(0.7, 1.72, 0.5), V3(0.52, 1.72, 0.48), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll(); painGlow();
      label('NERVE', 300, 1140, ...screen(HW(0.055, 0.12, 0.075), cam), lt > ne ? eob(seg(lt, ne, ne + 0.3)) * (1 - seg(lt, fo - 0.3, fo)) : 0);
      label('FELT HERE', 300, 360, ...screen(HW(0.0, 0.225, 0.11), cam), lt > fo - 0.05 ? eob(seg(lt, fo - 0.05, fo + 0.25)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + ne, 'zip', { gain: 0.4 }); cue(st + pa, 'slam', { gain: 0.5 }); }

  // 10 · the fix: press your tongue flat against the roof of your mouth (profile close on the mouth)
  { const st = cut(9), fx = Wd('fix', 9) - st, to = Wd('tongue', 9) - st, fl = Wd('flat', 9) - st;
    add({ id: 'S10', at: st, note: 'x-ray profile on the mouth: THE FIX pill, tongue rises and presses the frosty palate', draw(lt, d) {
      xreset(); cold(1); arteryW(0.8); pain(0.7, lt);
      tongue.position.copy(lerpV(TONGUE0, TONGUE1, eio(seg(lt, to, fl + 0.2)))); tongue.scale.set(1 + 0.08 * seg(lt, fl, fl + 0.3), 1, 1);
      const tgt = V3(0, 1.62, 0.06); cam.position.copy(lerpV(V3(0.6, 1.65, 0.2), V3(0.46, 1.63, 0.12), eio(lt / d))); cam.lookAt(tgt); xr(tgt);
      blitAll(); painGlow();
      pill('THE FIX', 540, 330, lt > fx - 0.05 ? eob(seg(lt, fx - 0.05, fx + 0.2)) : 0, GREEN, DARKBG, 80);
      label('TONGUE', 330, 1140, ...screen(tongue.getWorldPosition(V3(0, 0, 0)), cam), lt > to ? eob(seg(lt, to, to + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + fx, 'pop', { gain: 0.6 }); cue(st + fl, 'plop', { gain: 0.5 }); }

  // 11 · it warms back up and the freeze is gone (palate back to pink, artery relaxes, red fades)
  { const st = cut(10), wa = Wd('warms', 10) - st, go = Wd('gone', 10) - st, se = Wd('seconds', 10) - st;
    add({ id: 'S11', at: st, note: 'x-ray head pulls back: palate warms to pink, artery narrows, red fades; GONE pill', draw(lt, d) {
      xreset(); tongue.position.copy(TONGUE1); const k = eio(seg(lt, wa, go + 0.2));
      cold(1 - k); arteryW(0.8 * (1 - k)); pain(0.7 * (1 - eo(seg(lt, wa, go))), lt);
      const a = lerp(0.6, 0.15, eio(lt / d)), r = lerp(0.62, 0.9, eio(lt / d)); cam.position.set(Math.sin(a) * r, 1.7, Math.cos(a) * r); cam.lookAt(HEADC); xr(HEADC);
      blitAll(); painGlow();
      pill('GONE ✓', 540, 330, lt > go - 0.05 ? eob(seg(lt, go - 0.05, go + 0.2)) : 0, GREEN, DARKBG, 80);
      pill('IN SECONDS', 540, 1170, lt > se - 0.05 ? eob(seg(lt, se - 0.05, se + 0.2)) : 0, YEL, DARKBG, 62);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'sparkle', { dur: 1.0, gain: 0.5 }); cue(st + go, 'pop', { gain: 0.6 }); }

  // 12 · well… until your next bite (back in the kitchen, relaxed, the cone comes up again → loops to the hook)
  { const st = cut(11), ne = Wd('next', 11) - st, bi = Wd('bite', 11) - st;
    add({ id: 'S12', at: st, note: 'kitchen: relaxed, smiles, lifts the cone again on "bite" (loops to the hook)', draw(lt, d) {
      const up = eio(seg(lt, ne - 0.2, bi + 0.6));
      hero.pose({ ...armMix(up), head: [-2, 6 * (1 - up), 0], lid: lerp(0.1, -0.2, up), look: [0, -2 * up] }); placeCone();
      cam.position.copy(lerpV(V3(-0.15, 1.6, 1.3), V3(0.15, 1.64, 0.45), eio(lt / d))); cam.lookAt(FACE.x, 1.6, FACE.z); kitchenRender(cam.position.distanceTo(FACE));
      blitAll();
    } });
    cue(st, 'whoosh'); cue(st + bi, 'boing', { gain: 0.4 }); }

  // every draw() gets blit through this closure (set per frame by main.js)
  let _blit = () => {}; function blitAll() { _blit(); }
  S.forEach((s) => { const f = s.draw; s.draw = (lt, d, t, blit) => { _blit = blit; f(lt, d, t); }; });
  return { shots: S, cues: CUES };
}
