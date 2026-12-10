// WHY IS THE EARLIEST SUNSET BEFORE THE SHORTEST DAY? : the shot list (Deep Dive 3D, sky kit).
// Worlds: (A) a snowy street at sunset (real world) → (B) space: sun, tilted Earth, oval orbit, a clock → back to the street.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets.js';
import * as SKY from './core/sky.js';
import { label, pill } from './core/look2d.js';
import { lightRig } from './core/engine.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30), tele = camera(12);
  const at = (c, p, look, fov) => { if (fov && c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.position.copy(p); c.lookAt(look); return c; };
  const OUT = { aperture: 0.004, maxblur: 0.012, bloom: 0.18, bloomThreshold: 0.95, exposure: 1.0, warm: 0.03, vignette: 0.4 };
  const SPACE = { aperture: 0.0015, maxblur: 0.008, bloom: 0.45, bloomThreshold: 0.8, exposure: 1.1, vignette: 0.4 };

  // ── the worlds ──────────────────────────────────────────────────────────
  const ST = SKY.duskStreet(E);
  const hero = new Human({ shirt: '#C8553D', pants: '#2B3550', shoes: '#3A2A22', hair: '#2E1F14', skin: '#E0A585' });
  hero.group.position.set(3.25, 0.12, 0); hero.group.rotation.y = Math.PI; ST.scene.add(hero.group);       // on the right sidewalk, facing the sun (-z)
  const HEAD = V3(3.25, 1.82, 0);
  const SP = SKY.space(E);
  const noonBeam = SETS.beam('#FFD27A', 0.03); SP.scene.add(noonBeam.group || noonBeam);
  // the clock lives in a small warm studio
  const CL = new THREE.Scene(); CL.environment = E.envMap; CL.environmentIntensity = 0.4; CL.background = new THREE.Color('#F1DCC2');
  const clk = SKY.clock3d(); CL.add(clk.group); lightRig(CL, { key: '#FFE2C2', keyI: 3.0, keyPos: [2, 3, 4], target: [0, 0, 0], hemiI: 0.9, shadowBox: 2 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#F1DCC2', roughness: 0.95 })); wall.position.z = -1.2; wall.receiveShadow = true; CL.add(wall);
  const street = (o, look) => { ST.update(o); E.render(ST.scene, cam, { ...OUT, ...look }); };
  const heroPose = (o = {}) => hero.pose({ shL: [4, 0, 6], shR: [4, 0, 6], ...o });

  // 1a · HOOK: over the shoulder down the snowy street, the sun sinking at the far end, lamps flick on
  const dec = Wd('your', 0) - 0.12, dday = Wd('december', 0) - 0.1;
  const sol = Wd('solstice', 0) - 0.05;
  add({ id: 'S01', at: cut(0), note: 'low road-centre view, big sun sinking fast at the end of the street, lamps flick on, NOT THE SOLSTICE stamp (director fix: was the back of a head)', draw(lt, d, t, blit) {
    heroPose({});
    at(cam, lerpV(V3(0.2, 0.55, -4), V3(0.1, 0.75, -9), eio(lt / d)), V3(0, 2.9 - 0.9 * eio(lt / d), -45), 15);
    street({ sun: lerp(0.13, 0.04, eio(lt / d)), lamps: eo(seg(lt, 0.9, 1.5)) }, { aperture: 0, bloom: 0.3, bloomThreshold: 0.9, exposure: 0.9, vignette: 0.55 }); blit();
    pill('✗  NOT THE SOLSTICE', 540, 400, eob(seg(lt, sol, sol + 0.25)), '#FF6B6B', 'rgba(12,14,20,0.85)', 72);
  } });
  cue(0.02, 'whoosh', { gain: 0.5 }); cue(0.95, 'tock', { gain: 0.45 });

  // 1b · "on December eighth": telephoto on the sun touching the rooftops, date pill
  add({ id: 'S02', at: dec, note: 'telephoto sun touching rooftops, DEC 8 pill', draw(lt, d, t, blit) {
    heroPose({});
    at(tele, lerpV(V3(0.9, 1.0, -1), V3(0.7, 1.05, -2.6), eio(lt / d)), V3(0, 1.4 - 0.25 * eio(lt / d), -45), 12);
    ST.update({ sun: lerp(0.03, 0.012, lt / d), lamps: 1 }); E.render(ST.scene, tele, { ...OUT, aperture: 0, bloom: 0.35, bloomThreshold: 0.9 }); blit();
    pill('EARLIEST SUNSET', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FFFFFF', 'rgba(12,14,20,0.82)', 72);
    pill('DEC 8', 540, 500, eob(seg(lt, dday - dec - 0.1, dday - dec + 0.15)), '#FFD43B', 'rgba(12,14,20,0.82)', 110);
  } });
  cue(dec, 'whoosh'); cue(dec + 0.15, 'pop', { gain: 0.5 }); cue(dday, 'pop', { gain: 0.6 });

  // 2 · two weeks before the shortest day: a December calendar over the soft sunset street
  const ny = Wd('york', 1), two = Wd('two', 1), sho = Wd('shortest', 1);
  add({ id: 'S03', at: cut(1), note: 'calendar: 8 circled red, 21 circled blue, 2-week arrow', draw(lt, d, t, blit) {
    heroPose({});
    at(cam, lerpV(V3(-0.8, 1.4, 4), V3(-0.3, 1.6, 2.8), eio(lt / d)), V3(0, 1.4, -30), 30);
    street({ sun: 0.025, lamps: 1 }, { focus: 1.5, aperture: 0.012, maxblur: 0.02 }); blit();
    const t0 = cut(1); const k8 = seg(lt, ny - t0 - 0.3, ny - t0 + 0.2), k21 = seg(lt, sho - t0 - 0.1, sho - t0 + 0.4);
    SKY.calendar(540, 720, 1.1 * eob(seg(lt, 0, 0.3)), { 8: { col: '#D9433A', k: k8 }, 21: { col: '#2B6CC4', k: k21 } }, { from: 8, to: 21, arrow: eio(seg(lt, two - t0 - 0.1, two - t0 + 0.6)) });
    if (lt > two - t0) pill('2 WEEKS', 540, 1170, eob(seg(lt, two - t0, two - t0 + 0.25)), '#7CC4FF', 'rgba(12,14,20,0.85)', 62);
  } });
  cue(cut(1), 'whoosh'); cue(ny - 0.2, 'zip', { gain: 0.5 }); cue(two, 'slide', { dur: 0.6, gain: 0.4 }); cue(sho, 'zip', { gain: 0.5 });

  // 3 · sunsets have been getting later since: hero's sunlit face, the day counter ticks, sunset clock pill climbs
  const lat = Wd('later', 2);
  add({ id: 'S04', at: cut(2), note: 'hero face lit by low sun, DEC 9..15 ticking, SUNSET LATER', draw(lt, d, t, blit) {
    heroPose({ head: [-8, 6 * Math.sin(lt * 0.9), 0], lid: -0.25, look: [0, -3] });
    at(cam, lerpV(V3(2.45, 1.5, -1.6), V3(2.75, 1.6, -1.15), eio(lt / d)), V3(3.25, 1.72, 0), 30);
    street({ sun: 0.03, lamps: 1 }, { focus: cam.position.distanceTo(HEAD), aperture: 0.006 }); blit();
    const day = 8 + Math.min(7, Math.floor(seg(lt, 0.2, d - 0.3) * 8));
    pill(`DEC ${day}`, 540, 330, eob(seg(lt, 0, 0.25)), '#FFFFFF', 'rgba(12,14,20,0.82)', 80);
    pill('SUNSET: LATER ↑', 540, 1150, eob(seg(lt, lat - cut(2) - 0.2, lat - cut(2) + 0.1)), '#7CF29A', 'rgba(12,14,20,0.85)', 66);
  } });
  cue(cut(2), 'whoosh'); for (let k = 0; k < 7; k++) cue(cut(2) + 0.2 + k * (L(3) - cut(2) - 0.5) / 8, 'tock', { gain: 0.3 }); cue(lat - 0.1, 'sparkle', { gain: 0.5 });

  // 4 · but mornings are still getting darker: cold blue dawn, lamps on, hero trudges past
  const jan = Wd('january', 3);
  add({ id: 'S05', at: cut(3), note: 'blue dawn, lamps on, hero walks sleepily, LATEST SUNRISE pill', draw(lt, d, t, blit) {
    const ph = lt * 4.2; hero.walk(ph, 0.8); hero.head.rotation.set(0.24, 0, 0.07 * Math.sin(lt * 2)); hero.group.updateMatrixWorld(true);
    hero.group.position.z = -1.2 + lt * 0.55;
    at(cam, lerpV(V3(-0.6, 3.6, 4.6), V3(0.1, 3.0, 3.6), eio(lt / d)), V3(3.0, 1.1, -0.2 + lt * 0.4), 30);
    street({ sun: -0.2, dawn: 1, lamps: 1 }, { focus: cam.position.distanceTo(V3(3.2, 1.2, 0)), aperture: 0.003, exposure: 0.85, bloom: 0.3, bloomThreshold: 0.9 }); blit();
    hero.group.position.z = 0;
    pill('MORNINGS: DARKER ↓', 540, 330, eob(seg(lt, 0.1, 0.35)), '#9FB4FF', 'rgba(12,14,20,0.85)', 64);
    pill('UNTIL EARLY JAN', 540, 470, eob(seg(lt, jan - cut(3) - 0.2, jan - cut(3) + 0.1)), '#FFD43B', 'rgba(12,14,20,0.85)', 64);
  } });
  cue(cut(3), 'whoosh'); cue(jan - 0.1, 'pop', { gain: 0.5 });

  // 5 · so why? up into space: sun, Earth on its (exaggerated) oval orbit
  add({ id: 'S06', at: cut(4), note: 'space wide: dolly toward Earth near the sun, WHY?', draw(lt, d, t, blit) {
    SP.update(t); SP.orbit.visible = false; SP.axis.visible = false; SP.tilt(1); SP.spin(lt * 40); const e = SP.earthAt(-0.45 + lt * 0.05); noonBeam.set && noonBeam.set(V3(0, 0, 0), e, 0);
    at(cam, lerpV(V3(e.x + 7, 6, e.z + 15), V3(e.x + 2.6, 1.4, e.z + 5.6), eio(lt / d)), e, 30);
    E.render(SP.scene, cam, { ...SPACE, aperture: 0 }); blit();
    pill('WHY?', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FFD43B', 'rgba(12,14,20,0.82)', 110);
  } });
  cue(cut(4), 'whoosh', { gain: 0.8 }); cue(cut(4) + 0.15, 'pop', { gain: 0.6 });

  // 6 · your clock says every day is exactly 24 hours: the clock spins through a whole day
  const tw = Wd('twenty', 5);
  add({ id: 'S07', at: cut(5), note: 'red alarm clock spins a full 24 h, 24:00:00 pill', draw(lt, d, t, blit) {
    clk.set(24 * eio(seg(lt, 0.1, d - 0.2)));
    clk.group.rotation.set(0.05 * Math.sin(lt * 2), -0.35 + 0.25 * eio(lt / d), 0);
    at(cam, lerpV(V3(0.6, -0.2, 6.6), V3(0.2, -0.35, 5.0), eio(lt / d)), V3(0, -0.45, 0), 30);
    E.render(CL, cam, { aperture: 0.002, focus: cam.position.length(), bloom: 0.2, exposure: 1.0 }); blit();
    const hrs = Math.floor(24 * eio(seg(lt, 0.1, d - 0.2)));
    pill(`${String(hrs).padStart(2, '0')}:00:00`, 540, 330, eob(seg(lt, 0, 0.25)) * (lt > tw - cut(5) ? 1 + 0.08 * Math.exp(-(lt - (tw - cut(5))) * 6) : 1), hrs >= 24 ? '#FFD43B' : '#FFFFFF', 'rgba(12,14,20,0.85)', 92);
  } });
  cue(cut(5), 'whoosh'); for (let k = 0; k < 10; k++) cue(cut(5) + 0.15 + k * (L(6) - cut(5) - 0.4) / 10, 'tock', { gain: 0.35 }); cue(tw, 'pop');

  // 7 · the sun disagrees: slam into the sun close-up
  add({ id: 'S08', at: cut(6), note: 'sun close-up, NOPE pill', draw(lt, d, t, blit) {
    SP.update(t); SP.orbit.visible = false; SP.earthAt(2.5);
    at(cam, lerpV(V3(3.5, 2.4, 27), V3(2.6, 1.8, 20), eo(lt / d)), V3(0, 0, 0), 30);
    E.render(SP.scene, cam, { ...SPACE, bloom: 0.55, focus: 20 }); blit();
    pill('✗  NOT 24 H', 540, 330, eob(seg(lt, 0.1, 0.35)), '#FF6B6B', 'rgba(12,14,20,0.85)', 84);
  } });
  cue(cut(6), 'slam', { gain: 0.6 });

  // 8 · a sun day runs up to 30 s longer: Earth macro, city pin has to turn a bit past one full spin to face the sun again
  const th = Wd('thirty', 7);
  add({ id: 'S09', at: cut(7), note: 'Earth macro with NY pin turning to the noon beam, +30 s stopwatch', draw(lt, d, t, blit) {
    SP.update(t); SP.orbit.visible = false; SP.axis.visible = false; SP.tilt(1); const e = SP.earthAt(-0.3);
    // the pin faces the sun when the spin = noon angle; it lags a little behind and catches up on "longer"
    const noon = Math.atan2(-e.x, -e.z) * 180 / Math.PI; SP.spin(noon - 90 + 60 * eio(seg(lt, 0, d * 0.85)) - 25);
    if (noonBeam.set) noonBeam.set(V3(0, 0, 0), e, 1);
    const off = V3(-e.x, 0, -e.z).normalize();
    const side = V3(off.z, 0, -off.x);
    at(cam, lerpV(e.clone().add(side.clone().multiplyScalar(3.0)).add(V3(0, 1.4, 0)).add(off.clone().multiplyScalar(5.0)), e.clone().add(side.clone().multiplyScalar(6.2)).add(V3(0, 2.2, 0)).add(off.clone().multiplyScalar(4.0)), eio(lt / d)), e.clone().add(V3(0, 0.25, 0)), 30);
    E.render(SP.scene, cam, { ...SPACE, bloom: 0.5, aperture: 0 }); blit();
    const [px, py] = screen(SP.pin.getWorldPosition(new THREE.Vector3()), cam); label('YOU', Math.min(900, Math.max(180, px + 200)), Math.max(260, py - 260), px, py, eob(seg(lt, 0.2, 0.45)));
    const s = Math.round(30 * eio(seg(lt, 0.3, th - cut(7) + 0.5)));
    pill(`24 H + ${s} S`, 540, 1150, eob(seg(lt, 0.1, 0.35)), s >= 30 ? '#FFD43B' : '#FFFFFF', 'rgba(12,14,20,0.85)', 84);
  } });
  cue(cut(7), 'whoosh'); cue(th - 0.05, 'sparkle', { gain: 0.6 });

  // 9 · Earth's tilt, then (on "oval") the camera pulls up to a top-down view of the (exaggerated) oval orbit
  const ov = Wd('oval', 8) - 0.1;
  add({ id: 'S10', at: cut(8), note: 'Earth tilts to 23.4 deg (axis rod), then pull up to top-down oval orbit', draw(lt, d, t, blit) {
    const o = ov - cut(8), up = eio(seg(lt, o - 0.15, d));
    SP.update(t); SP.orbit.visible = up > 0.05; SP.axis.visible = up < 0.6; SP.tilt(eio(seg(lt, 0.05, 0.6))); SP.spin(t * 60);
    const e = SP.earthAt(lerp(0.9, -0.2 + 0.5 * seg(lt, o, d), up)); if (noonBeam.set) noonBeam.set(V3(0, 0, 0), e, 0);
    const dir = e.clone().normalize(), near = e.clone().add(dir.clone().multiplyScalar(-2.5)).add(V3(0, 0.6, 0)).add(V3(-dir.z, 0, dir.x).multiplyScalar(7.6 - 1.0 * eio(seg(lt, 0, o))));
    SP.earth.scale.setScalar(1 + 0.5 * up);
    cam.up.set(0, 1, 0).lerp(V3(1, 0, 0), up).normalize(); at(cam, lerpV(near, V3(1, 40, 0.3), up), lerpV(e.clone(), V3(1, 0, 0), up), 30);
    if (up < 0.5) { const vd = e.clone().sub(cam.position).normalize(); SP.earth.quaternion.setFromAxisAngle(vd, THREE.MathUtils.degToRad(23.4) * eio(seg(lt, 0.05, 0.6))); }
    E.render(SP.scene, cam, { ...SPACE, bloom: 0.5, aperture: 0 }); blit(); SP.earth.scale.setScalar(1); cam.up.set(0, 1, 0); SP.tilt(1);
    pill(`TILT ${(23.4 * eio(seg(lt, 0.05, 0.6))).toFixed(1)}°`, 540, 330, eob(seg(lt, 0.05, 0.3)) * (1 - seg(lt, o - 0.1, o + 0.1)), '#FFD43B', 'rgba(12,14,20,0.85)', 84);
    if (lt > o - 0.1) { pill('OVAL ORBIT', 540, 330, eob(seg(lt, o - 0.05, o + 0.2)), '#FFD43B', 'rgba(12,14,20,0.85)', 84); pill('(exaggerated)', 540, 455, eob(seg(lt, o + 0.1, o + 0.35)), '#C9D6E8', 'rgba(12,14,20,0.7)', 44); }
  } });
  cue(cut(8), 'whoosh'); cue(cut(8) + 0.1, 'slide', { dur: 0.5, gain: 0.5 }); cue(ov, 'whoosh', { gain: 0.6 });

  // 10 · the whole day slides later: the day bar over a high wide of the street
  const sr = Wd('sunrise', 9), ss = Wd('sunset', 9);
  add({ id: 'S12', at: cut(9), note: 'day bar slides right, sunrise + sunset both later', draw(lt, d, t, blit) {
    heroPose({ head: [-4, 0, 0] });
    at(cam, lerpV(V3(-1.8, 6.5, 6), V3(-1.0, 5.6, 4.5), eio(lt / d)), V3(0.8, 0.5, -16), 30);
    street({ sun: 0.05, lamps: 0.6 }, { focus: 12, aperture: 0.008, maxblur: 0.018 }); blit();
    const sl = 0.9 * eio(seg(lt, 0.3, d - 0.3));
    SKY.dayBar(540, 760, 960, 7.2 + sl, 16.4 + sl, { k: eob(seg(lt, 0, 0.3)), h: 140, riseText: lt > sr - cut(9) ? 'LATER →' : 'SUNRISE', setText: lt > ss - cut(9) ? 'LATER →' : 'SUNSET', riseCol: lt > sr - cut(9) ? '#FFD43B' : undefined, setCol: lt > ss - cut(9) ? '#FFD43B' : undefined });
    pill('THE WHOLE DAY SLIDES', 540, 1120, eob(seg(lt, 0.25, 0.5)), '#FFFFFF', 'rgba(12,14,20,0.85)', 56);
  } });
  cue(cut(9), 'whoosh'); cue(cut(9) + 0.3, 'slide', { dur: 1.6, gain: 0.45 }); cue(sr, 'pop', { gain: 0.45 }); cue(ss, 'pop', { gain: 0.45 });

  // 11 · daylight barely shrinks, so in the evening the slide wins: low road-centre view, sun on the horizon, bar again
  const ev = Wd('evening', 10), wn = Wd('wins', 10);
  add({ id: 'S13', at: cut(10), note: 'road-centre low view, bar: daylight -1/2 min vs slide +1/2 min, SUNSET LATER', draw(lt, d, t, blit) {
    heroPose({});
    at(cam, lerpV(V3(0.4, 0.55, 3.5), V3(0.1, 0.75, 1.6), eio(lt / d)), V3(0, 1.6, -45), 30);
    street({ sun: 0.025, lamps: 1 }, { focus: 30, aperture: 0.003 }); blit();
    const sl = 0.6 * eio(seg(lt, 0.3, d - 0.3)), shr = 0.25 * eio(seg(lt, 0.3, d - 0.3));
    const win = lt > wn - cut(10);
    SKY.dayBar(540, 700, 960, 7.6 + sl + shr * 0.5, 16.6 + sl - shr * 0.5, { k: 1, h: 140, riseText: 'SUNRISE', setText: win ? 'LATER ✓' : 'SUNSET', setCol: win ? '#7CF29A' : undefined });
    pill('DAYLIGHT −½ MIN', 540, 330, eob(seg(lt, 0.15, 0.4)), '#FFFFFF', 'rgba(12,14,20,0.85)', 62);
    pill('SLIDE +½ MIN', 540, 460, eob(seg(lt, ev - cut(10) - 0.4, ev - cut(10) - 0.1)), '#FFD43B', 'rgba(12,14,20,0.85)', 62);
    if (win) pill('SUNSET WINS', 540, 1080, eob(seg(lt, wn - cut(10), wn - cut(10) + 0.25)), '#7CF29A', 'rgba(12,14,20,0.88)', 76);
  } });
  cue(cut(10), 'whoosh'); cue(ev - 0.35, 'pop', { gain: 0.5 }); cue(wn, 'sparkle', { gain: 0.7 });

  // 12 · payoff: hero turns to us in the sunset glow, lamps on: "your sunsets are coming back"
  const back = Wd('sunsets', 11);
  add({ id: 'S14', at: cut(11), note: 'hero 3/4 close-up turns to camera, warm glow, SUNSETS COMING BACK', draw(lt, d, t, blit) {
    const k = eio(seg(lt, 0.2, 1.4));
    heroPose({ head: [-4, 34 * k, 0], spine: [0, 12 * k, 0], lid: -0.15, look: [8 * k, 0] });
    at(cam, lerpV(V3(2.55, 1.85, -1.9), V3(2.75, 1.8, -1.35), eio(lt / d)), V3(3.25, 1.68, 0), 30);
    street({ sun: lerp(0.03, 0.04, lt / d), lamps: 1 }, { focus: cam.position.distanceTo(HEAD), aperture: 0.006 }); blit();
    pill('SUNSETS: COMING BACK', 540, 1150, eob(seg(lt, back - cut(11) - 0.1, back - cut(11) + 0.2)), '#7CF29A', 'rgba(12,14,20,0.85)', 62);
  } });
  cue(cut(11), 'whoosh'); cue(back, 'sparkle', { gain: 0.6 });

  return { shots: S, cues: CUES };
}
