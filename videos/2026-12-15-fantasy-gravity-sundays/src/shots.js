// IN YOUR TOWN, GRAVITY QUITS EVERY SUNDAY: Block Town fantasy, second person.
// Sets: the toy street (Sunday: everything floats on ropes), the living room RL (Saturday night, Grandma ties it all
// down), your bedroom RB, and the sky above town (clouds, Grandma's cloud). One bed group BEDG travels between sets.
// cut(i) = just before line i, Wd('word', i) = when that word is said. Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, town, bx, room, sitDown, cloud, sign, bench, ropeLine, ropeWrap, bed, couch, BlockCat, cookieJar, teacup, toyCar, trashCan, mailbox, wallWindow, streetClock } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const RL = V3(-60, 0, 0), RB = V3(-40, 0, 0);
const at = (o, x, y, z) => V3(o.x + x, o.y + y, o.z + z);

const LOOK = {
  you: { shirt: '#4FC3F7', pants: '#4FC3F7', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', belt: '#FFFFFF' },
  gran: { shirt: '#8A5FB3', pants: '#5A4A6A', skin: '#F2D0B0', hair: 'bun', hairCol: '#E5E7EE', glasses: true, sash: '#F28CB8' },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(44);
  const LK = { bloom: 0.16, aperture: 0.0012, maxblur: 0.008, sat: 1.16, exposure: 1.08 };
  const shoot = (from, to, tg, tg2, k, look = {}, focusAt) => {
    const fov = look.fov || 44; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = tg2 ? mix(tg, tg2, k) : tg; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    CUP.visible = P.gran.group.visible && !noCup; if (CUP.visible) cupOn();
    E.render(TW.scene, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the world ───────────────────────────────────────────────
  const TW = town(E), sc = TW.scene;
  // big sky clouds above our street (Grandma's is GC)
  const GC = V3(-6, 25, -5);
  const SKYC = [[-6, 25, -5, 0.75], [-13, 27, -12, 1.4], [2, 26.5, -14, 1.6], [6, 22, 9, 0.9], [-14, 24, 2, 1.1], [5, 29, -4, 1.2], [-9, 31, -10, 1.5]].map(([x, y, z, s]) => { const c = cloud(s); c.position.set(x, y, z); sc.add(c); return c; });
  // our house: left side, z 0 (front faces +x). Open the right front window (house-local x +1.6).
  const HOME = TW.houses.find((h) => h.side < 0 && h.z === 0).g;
  bx(1.5, 1.2, 0.04, '#2A2638', 1.6, 2.0, 2.09, HOME, 0.03);
  [-1, 1].forEach((s) => { const sh = new THREE.Group(); sh.position.set(1.6 + s * 0.75, 2.0, 2.1); bx(0.7, 1.2, 0.06, '#3C6FB6', s * 0.35, 0, 0, sh, 0.02); sh.rotation.y = s * 1.2; HOME.add(sh); });
  const winW = (z = 0, y = 0) => HOME.localToWorld(V3(1.6, 1.45 + y, 2.1 + z)); // window sill point, pushed out by z
  HOME.updateMatrixWorld(true);

  // Sunday yard floaters: things tied down on ropes, bobbing (anchor = ground point, len = rope length)
  const FL = [];
  const floater = (obj, ax, az, len, ph, s = 1) => { obj.scale.setScalar(s); sc.add(obj); const r = ropeLine(sc); FL.push({ obj, a: V3(ax, 0.05, az), len, ph, r }); return obj; };
  floater(toyCar('#D8343F'), -6.0, 7.0, 3.2, 0.0);
  floater(trashCan(), -6.3, 2.6, 2.0, 1.3);
  floater(mailbox(), -5.2, -3.4, 1.6, 2.1);
  floater(bench(), -6.2, -6.0, 2.6, 3.0);
  floater(toyCar('#F2C230'), 6.0, -2.0, 3.6, 4.1);
  floater(trashCan('#2E9A6A'), 6.3, 4.0, 2.2, 5.2);
  floater(bench(), 6.2, 8.5, 2.8, 0.7);
  const yardCat = new BlockCat(0.9, '#8C93A3', '#6F7686'); floater(yardCat.group, -5.6, 1.0, 3.0, 2.6);
  const neighbor = new Blocky({ shirt: '#FF5A7A', pants: '#2E3A55', skin: '#B97A55', hair: 'long', hairCol: '#141418' }, { u: 0.32 }); sc.add(neighbor.group);
  const nRope = ropeLine(sc);
  const yard = (t, on = true) => {
    FL.forEach((f, i) => { f.obj.visible = f.r.visible = on; if (!on) return; const sw = Math.sin(t * 0.8 + f.ph) * 0.35, sz = Math.cos(t * 0.6 + f.ph) * 0.3;
      f.obj.position.set(f.a.x + sw, f.len + Math.sin(t * 1.1 + f.ph) * 0.18, f.a.z + sz); f.obj.rotation.set(Math.sin(t * 0.7 + f.ph) * 0.15, f.ph + Math.sin(t * 0.4) * 0.2, Math.cos(t * 0.9 + f.ph) * 0.12);
      f.r.span(f.a, f.obj.position.clone().add(V3(0, 0.05, 0))); });
    yardCat.set({ tail: t * 3, blink: blink(t, 0.7), annoyed: 0.6 });
    neighbor.group.visible = nRope.visible = on; if (!on) return;
    // the neighbour floats upside-down-ish on an ankle rope from the fence post, waving, happy
    const p = V3(5.4 + Math.sin(t * 0.7) * 0.3, 3.4 + Math.sin(t * 1.2) * 0.2, 0.5); neighbor.group.position.copy(p); neighbor.group.rotation.set(0, -Math.PI / 2 + 0.4, Math.PI * 0.85 + Math.sin(t) * 0.1);
    neighbor.set({ mood: 'laugh', armL: [0, 160 + Math.sin(t * 8) * 20], armR: [0, 30], blink: blink(t, 2) }); nRope.span(V3(5.6, 0.05, 0.5), neighbor.group.localToWorld(V3(-0.17, 0.0, 0)));
  };

  // ── living room (Saturday night) ──
  const LR = room({ w: 7, d: 6, h: 3.4, wall: '#F2D8B0', side: '#E8C99C', floor: '#8A5A36' }); LR.position.copy(RL); sc.add(LR);
  const putL = (o, x, y, z, ry = 0) => { o.position.copy(at(RL, x, y, z)); o.rotation.y = ry; sc.add(o); return o; };
  bx(3.2, 0.02, 2.2, '#D8343F', RL.x, 0.03, RL.z - 0.9, sc, 0); bx(2.8, 0.025, 1.8, '#F2C230', RL.x, 0.035, RL.z - 0.9, sc, 0);
  const COUCH = putL(couch('#2E9A6A'), 0, 0, -1.9); ropeWrap(COUCH, 2.2, 1.0, 1.0, 0, 0.5, 0);
  putL(wallWindow(true, 1.4, 1.1), -1.7, 2.1, -2.88); putL(wallWindow(true, 1.4, 1.1), 1.7, 2.1, -2.88);
  const lampL = new THREE.Group(); bx(0.08, 1.6, 0.08, '#3A3A44', 0, 0.8, 0, lampL, 0.015); bx(0.5, 0.4, 0.5, new THREE.MeshStandardMaterial({ color: '#FFE9B0', emissive: '#FFD27A', emissiveIntensity: 0.8 }), 0, 1.75, 0, lampL, 0.02); bx(0.4, 0.06, 0.4, '#3A3A44', 0, 0.03, 0, lampL, 0.01); putL(lampL, 2.7, 0, -2.4);
  const sideT = new THREE.Group(); bx(0.7, 0.06, 0.6, '#B5553C', 0, 0.62, 0, sideT, 0.02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.06, 0.6, 0.06, '#5A3A22', a * 0.3, 0.3, c * 0.25, sideT, 0.012)); putL(sideT, -2.3, 0, -0.9);
  const JAR = putL(cookieJar(1.6), -2.3, 0.65, -0.9); const jarRopes = [ropeLine(sc, 0.018), ropeLine(sc, 0.018)];
  [[-0.05, 0], [0.05, Math.PI / 2]].forEach(([o, ry]) => { const b = bx(0.48, 0.03, 0.03, '#D9B26F', 0, 0.52, 0, JAR, 0.008); b.rotation.y = ry; const b2 = bx(0.03, 0.55, 0.43, '#D9B26F', 0, 0.26, 0, JAR, 0.008); b2.rotation.y = ry; });
  [[-1.2, 2.3, '#3C7BE0'], [0.0, 2.5, '#D8343F'], [1.0, 2.25, '#F2C230']].forEach(([x, y, c]) => { const f = new THREE.Group(); bx(0.6, 0.5, 0.05, '#C9A13B', 0, 0, 0, f, 0.015); bx(0.48, 0.38, 0.04, c, 0, 0, 0.02, f, 0); putL(f, x + (x === 0 ? 0 : 0), y + 0.3, -2.86); });
  const wclock = streetClock(0); wclock.set(11, 50); wclock.scale.setScalar(0.5); putL(wclock, 0, 2.55, -2.85);
  const plantL = new THREE.Group(); bx(0.45, 0.45, 0.45, '#B5553C', 0, 0.22, 0, plantL, 0.02); [[0, 0.75, 0, 0.6], [0.12, 1.1, 0.05, 0.45]].forEach(([a, y, c, k]) => bx(k, k, k, '#4FB04A', a, y, c, plantL, 0.02)); putL(plantL, -3.0, 0, -2.4);
  const CAT = new BlockCat(1.1); sc.add(CAT.group); CAT.group.position.copy(at(RL, -1.3, 0.04, 0.35)); CAT.group.rotation.y = 0.35;
  bx(0.36, 0.05, 0.36, '#D8343F', 0, 0.3, 0.02, CAT.group, 0.01); // harness band
  const catRope = ropeLine(sc, 0.018), liveLight = new THREE.PointLight('#FFC88A', 7, 10, 1.6); liveLight.position.copy(at(RL, 1.0, 2.6, 0.6)); sc.add(liveLight);

  // ── your bedroom ──
  const BR = room({ w: 6, d: 5, h: 3.2, wall: '#BFE3F2', side: '#A9D5EC', floor: '#C98A4A' }); BR.position.copy(RB); sc.add(BR);
  const putB = (o, x, y, z, ry = 0) => { o.position.copy(at(RB, x, y, z)); o.rotation.y = ry; sc.add(o); return o; };
  const winNight = putB(wallWindow(true, 1.3, 1.1), -1.7, 1.9, -2.38), winDay = putB(wallWindow(false, 1.3, 1.1), -1.7, 1.9, -2.38);
  const poster = sign('SPACE CAMP', 1.0, 0.7, '#2E4E8A', '#FFD43B'); putB(poster, 1.6, 2.1, -2.37);
  bx(2.6, 0.02, 1.6, '#F28CB8', RB.x, 0.03, RB.z - 0.2, sc, 0);
  const BED = bed({ blanket: '#3C7BE0' }); const BEDG = new THREE.Group(); BEDG.add(BED); sc.add(BEDG);
  const BEDROPE = new THREE.Group(); for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.16 + i * 0.012, 0.022, 5, 14), new THREE.MeshStandardMaterial({ color: '#D9B26F', roughness: 0.8 })); r.rotation.x = Math.PI / 2; r.position.y = 0.02 + i * 0.03; BEDROPE.add(r); } putB(BEDROPE, 0.85, 0, 0.3);
  const bedTail = ropeLine(sc, 0.018); // the untied rope end dangling from the bed leg
  // bedroom floaters (all tied down): nightstand + clock, chair, lamp, books
  const nst = new THREE.Group(); bx(0.6, 0.6, 0.5, '#8A5A36', 0, 0.3, 0, nst, 0.02); bx(0.5, 0.04, 0.02, '#5A3A22', 0, 0.42, 0.26, nst, 0); const alarm = streetClock(0); alarm.set(7, 0); alarm.scale.setScalar(0.22); alarm.position.set(0, 0.6, 0.05); nst.add(alarm);
  const chair = new THREE.Group(); bx(0.55, 0.08, 0.55, '#F2C230', 0, 0.45, 0, chair, 0.02); bx(0.55, 0.6, 0.08, '#F2C230', 0, 0.8, -0.25, chair, 0.02); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.06, 0.45, 0.06, '#B5553C', a * 0.23, 0.22, c * 0.23, chair, 0.012));
  const books = new THREE.Group(); ['#D8343F', '#2E9A6A', '#F2C230', '#8A5FB3'].forEach((c, i) => bx(0.36, 0.07, 0.26, c, Math.sin(i) * 0.03, 0.035 + i * 0.075, 0, books, 0.012));
  const lampB = new THREE.Group(); bx(0.08, 1.3, 0.08, '#3A3A44', 0, 0.65, 0, lampB, 0.015); bx(0.42, 0.34, 0.42, new THREE.MeshStandardMaterial({ color: '#FFE9B0', emissive: '#FFD27A', emissiveIntensity: 0.5 }), 0, 1.45, 0, lampB, 0.02);
  const BF = [[nst, 1.05, -1.8, 0.0], [chair, -2.1, -0.4, 0.5], [books, 1.6, 0.4, 0.9], [lampB, 2.3, -1.9, 1.7]].map(([o, x, z, ph]) => { putB(o, x, 0, z, ph * 0.4); return { o, a: at(RB, x, 0.03, z), ph, r: ropeLine(sc, 0.018) }; });
  const roomFloat = (t, k) => BF.forEach((f) => { const h = k * (0.35 + f.ph * 0.15) + (k > 0 ? Math.sin(t * 1.3 + f.ph) * 0.06 * k : 0); f.o.position.set(f.a.x, h, f.a.z); f.o.rotation.z = k * Math.sin(t + f.ph) * 0.12; f.r.visible = k > 0.05; if (k > 0.05) f.r.span(f.a, f.o.position.clone().add(V3(0, 0.02, 0))); });
  const bedLight = new THREE.PointLight('#FFE2B0', 5, 9, 1.6); bedLight.position.copy(at(RB, 0.5, 2.6, 1.2)); sc.add(bedLight);

  // cast
  const P = { you: new Blocky(LOOK.you, { u: 0.34 }), gran: new Blocky(LOOK.gran, { u: 0.32 }) };
  sc.add(P.gran.group); BEDG.add(P.you.group);
  let noCup = false; const CUP = teacup(1.3); sc.add(CUP);
  const cupOn = () => { P.gran.group.updateMatrixWorld(true); CUP.position.copy(P.gran.hand.localToWorld(V3(0, -0.06, 0))).add(V3(0, 0.04, 0)); CUP.rotation.set(0, P.gran.group.rotation.y, 0); };
  const ROPE_H = ropeLine(sc, 0.022); // the rope Grandma pulls
  // you on the bed (bed-local): lying asleep, or sitting up
  const lie = (st = {}) => { const y = P.you; y.set({ mood: 'happy', blink: 1, armL: [0, 8], armR: [0, 8], ...st }); y.group.position.set(0, 0.55 + 0.17, 0.95); y.group.rotation.set(-Math.PI / 2, 0, 0); return y; };
  const sitUp = (st = {}) => { const y = P.you; y.group.rotation.set(0, 0, 0); y.set({ mood: 'shock', ...st }); y.group.position.set(0, 0, -0.45); sitDown(y, 0.55); return y; };
  const blanket = (k, t) => { const b = BED.blanket; b.position.set(0, 0.78 + k * 2.6, 0.35 + k * 0.4); b.rotation.set(k * 0.5 + Math.sin(t * 2) * 0.1 * k, k * 0.8, k * 0.35); b.visible = k < 1.4; };
  const bedPlace = (p, ry = 0, rz = 0) => { BEDG.position.copy(p); BEDG.rotation.set(0, ry, rz); BEDG.updateMatrixWorld(true); };
  const BL = (x, y, z) => BEDG.localToWorld(V3(x, y, z));
  const HY = () => P.you.headPos(), HG = () => P.gran.headPos();
  const only = (...k) => { P.gran.group.visible = k.includes(P.gran); BEDG.visible = k.includes(BEDG); };

  // tiny particles: sweat drops, Zzz letters (2D), sparkles
  const mk = (n, f) => Array.from({ length: n }, (_, i) => { const o = f(i); o.visible = false; sc.add(o); return o; });
  const SWEAT = mk(4, () => bx(0.05, 0.08, 0.05, '#7FC8E8', 0, 0, 0, null, 0.01));
  const sweat = (t, on = 1) => SWEAT.forEach((o, i) => { const a = ((t * 1.4 + i * 0.27) % 1), h = HY(); o.visible = on > 0; o.position.copy(h).add(V3((i % 2 ? 1 : -1) * (0.16 + a * 0.25), 0.2 - a * 0.5 + 0.25 * Math.sin(a * Math.PI), -0.05)); o.scale.setScalar(1 - a * 0.5); });
  const base = (t) => { SWEAT.forEach((o) => (o.visible = false)); ROPE_H.visible = catRope.visible = bedTail.visible = false; CUP.puff(t); noCup = false; BEDROPE.visible = true; };

  // 2D overlays
  const proj = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const bubble = (text, who, k = 1, dy = 0.42) => {
    if (k <= 0) return; const [hx, hy] = proj(who.headPos().add(V3(0, dy, 0)));
    ctx.save(); ctx.font = '900 62px Inter'; ctx.letterSpacing = '0px'; const lines = text.split('|'), w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 80, h = lines.length * 70 + 44;
    const x = clamp(hx, w / 2 + 30, 1050 - w / 2), y = clamp(hy - h / 2 - 40, 230 + h / 2, 1170 - h / 2), s = eob(clamp(k));
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 30); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#141418'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.stroke();
    const tx = clamp(hx - x, -w / 2 + 44, w / 2 - 44); ctx.beginPath(); ctx.moveTo(tx - 22, h / 2 - 5); ctx.lineTo(tx, h / 2 + 34); ctx.lineTo(tx + 22, h / 2 - 5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 22, h / 2); ctx.lineTo(tx, h / 2 + 34); ctx.lineTo(tx + 22, h / 2); ctx.stroke();
    ctx.fillStyle = '#141418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + 58 + i * 70));
    ctx.restore();
  };
  const pill = (text, k, y = 300) => { if (k <= 0) return; ctx.save(); ctx.font = '900 88px Inter'; ctx.letterSpacing = '0px'; const w = ctx.measureText(text).width + 100; ctx.translate(540, y); ctx.scale(eob(clamp(k)), eob(clamp(k))); ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#141418'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -64, w, 128, 64); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); };
  const zzz = (t, k = 1) => { if (k <= 0) return; const [hx, hy] = proj(HY()); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { const a = (t * 0.5 + i / 3) % 1, sz = 54 + a * 40; ctx.globalAlpha = Math.sin(a * Math.PI) * k; ctx.font = `900 ${sz}px Inter`; const x = hx + 40 + a * 120, y = clamp(hy - 70 - a * 220, 160, 1150); ctx.lineWidth = sz * 0.18; ctx.strokeStyle = '#141418'; ctx.strokeText('Z', x, y); ctx.fillStyle = '#FFFFFF'; ctx.fillText('Z', x, y); }
    ctx.restore(); };

  // ── S01 · HOOK (cover): you asleep in your bed, floating over the yard; everything else tied down on ropes ──
  { const tS = Wd('Sunday', 0);
    add({ id: 'S01', at: 0, note: 'cover: your bed floats past the roofline, you asleep; tied-down car/cans/cat bob on ropes; crane up', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eio(clamp(lt / d));
      bedPlace(V3(-4.6, 5.4 + t * 0.9, 0.6), 0.15 + t * 0.08, Math.sin(t * 1.6) * 0.09); BED.blanket.visible = true; blanket(0, t); lie(); BEDROPE.visible = false;
      shoot(V3(-0.4, 5.0, 5.8), V3(-1.0, 5.9, 4.8), V3(-4.6, 6.9, 0.6), V3(-4.6, 8.2, 0.6), k, { fov: 52, aperture: 0.0002 }, BL(0, 0.7, 0));
      blit(); zzz(t, 1); pill('SUNDAY', (t - tS + 0.1) / 0.15, 330);
    } });
    cue(0.02, 'boing', { gain: 0.5 }); cue(tS, 'ding', { gain: 0.6 }); }

  // ── S02 · "And you didn't tie down your bed." ──
  { const st = cut(1), tB = Wd('bed', 1);
    add({ id: 'S02', at: st, note: 'close: you snoring on the floating bed, the untied rope dangling from the leg swings; push in', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eio(clamp(lt / d));
      bedPlace(V3(-4.6, 6.0 + t * 0.3, 0.6), 0.15, Math.sin(t * 0.9) * 0.05); blanket(0, t); lie({ talk: 0.25 + 0.15 * Math.sin(t * 3) }); BEDROPE.visible = false;
      const leg = BEDG.localToWorld(V3(0.48, 0.02, 0.98)); bedTail.span(leg, leg.clone().add(V3(Math.sin(t * 2.2) * 0.45, -1.6, Math.cos(t * 1.7) * 0.3)));
      shoot(BL(3.3, 1.5, 3.6), BL(2.7, 1.6, 2.9), BL(0.2, 0.2, 0.3), BL(0.1, 0.35, 0.1), k, { fov: 48, aperture: 0.0004 }, BL(0.2, 0.4, 0.3));
      blit(); zzz(t, 1); pill('NOT TIED DOWN', (t - Wd('tie', 1) + 0.1) / 0.15, 330);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tB, 'boing', { gain: 0.5 }); }

  // ── S03 · "Every Saturday night, Grandma ties down the couch," ──
  { const st = cut(2), tG = Wd('Grandma', 2), tC = Wd('couch', 2);
    add({ id: 'S03', at: st, note: 'living room, night window: Grandma yanks a rope tight around the green couch; push in', draw(lt, d, t, blit) {
      base(t); only(P.gran); yard(t, false); const k = eio(clamp(lt / d)), tug = Math.max(0, Math.sin((t - st) * 6));
      P.gran.at(RL.x + 1.4, 0, RL.z - 0.7).face2(RL.x + 0.6, RL.z - 1.9).set({ mood: 'determined', armL: [70, 0], armR: [70, 0], lean: -0.12 - tug * 0.1, blink: blink(t, 0.4) });
      ROPE_H.span(at(RL, 0.95, 0.75, -1.55), P.gran.hand.localToWorld(V3(0, 0, 0)));
      CAT.set({ tail: t * 2, blink: blink(t), annoyed: 0.5 }); catRope.span(CAT.group.localToWorld(V3(0, 0.3, 0)), at(RL, -2.0, 0.1, -0.75));
      noCup = true;
      shoot(at(RL, 0.7, 1.9, 4.6), at(RL, 1.1, 1.6, 3.2), at(RL, 0.8, 1.1, -1.1), null, k, { fov: 48, aperture: 0.0006 }, at(RL, 1.2, 1.1, -1.0));
      blit(); pill('SATURDAY NIGHT', (t - st - 0.15) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tG, 'pop', { gain: 0.5 }); cue(tC, 'slam', { gain: 0.5 }); }

  // ── S04 · "the cat, even the cookies." ──
  { const st = cut(3), t2 = Wd('even', 3) - 0.1, tK = Wd('cookies', 3);
    add({ id: 'S04a', at: st, note: 'cat close-up: tied by a harness to the table leg, deeply unimpressed, tail flicking', draw(lt, d, t, blit) {
      base(t); only(P.gran); yard(t, false); const k = eo(clamp(lt / d)); noCup = true;
      P.gran.at(RL.x + 1.75, 0, RL.z - 0.9).face2(RL.x + 0.6, RL.z - 1.9).set({ mood: 'happy' });
      CAT.set({ tail: t * 5, blink: blink(t, 0.3), annoyed: 0.85, look: 0.25 }); catRope.span(CAT.group.localToWorld(V3(0, 0.3, 0)), at(RL, -2.0, 0.1, -0.75));
      const c = CAT.group.localToWorld(V3(0, 0.4, 0.1));
      shoot(c.clone().add(V3(0.9, 0.15, 1.5)), c.clone().add(V3(0.55, 0.1, 1.05)), c.clone().add(V3(-0.05, 0.05, 0)), null, k, { fov: 40, aperture: 0.0016 }, c);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.25, 'boing', { gain: 0.3 });
    add({ id: 'S04b', at: t2, note: 'macro: the cookie jar on the side table, roped shut; Grandma tugs the knot tight on "cookies"', draw(lt, d, t, blit) {
      base(t); only(P.gran); yard(t, false); const k = eio(clamp(lt / d)), snap = eo(clamp((t - tK) / 0.25)); noCup = true;
      P.gran.at(RL.x - 2.3, 0, RL.z - 1.6).face2(RL.x - 2.3, RL.z - 0.9).set({ mood: t > tK ? 'smug' : 'determined', armL: [75 - snap * 15, -12 + Math.sin(t * 14) * 6 * (1 - snap)], armR: [75 - snap * 15, -12 - Math.sin(t * 14) * 6 * (1 - snap)], lean: 0.12 });
      CAT.set({ tail: t * 3, annoyed: 0.8 }); catRope.span(CAT.group.localToWorld(V3(0, 0.3, 0)), at(RL, -2.0, 0.1, -0.75));
      JAR.scale.setScalar(1.6 * (1 + 0.06 * Math.sin(snap * Math.PI)));
      const j = at(RL, -2.3, 0.95, -0.9);
      shoot(j.clone().add(V3(1.5, 0.45, 1.7)), j.clone().add(V3(1.1, 0.35, 1.3)), j.clone().add(V3(0, 0.25, 0)), null, k, { fov: 42, aperture: 0.0014 }, j);
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); cue(tK, 'ding', { gain: 0.5 }); }

  // ── S05 · "But all you want is to sleep in." ──
  { const st = cut(4), tW = Wd('want', 4), tS = Wd('sleep', 4);
    add({ id: 'S05', at: st, note: 'your bedroom, night window: you flop into bed hugging the pillow, smug; the rope coil left on the floor', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t, false); winNight.visible = true; winDay.visible = false; roomFloat(t, 0); const k = eio(clamp(lt / d));
      bedPlace(at(RB, 0, 0, -1.0), 0, 0); blanket(0, t);
      const sl = t > tS; lie({ mood: sl ? 'happy' : 'smug', blink: sl ? 1 : blink(t), armL: [sl ? 150 : 0, 8], armR: [sl ? 150 : 0, 8] });
      shoot(at(RB, 2.3, 2.5, 1.6), at(RB, 1.6, 2.2, 0.8), at(RB, 0.1, 0.7, -1.1), at(RB, 0.0, 0.75, -1.4), k, { fov: 46, aperture: 0.0008 }, at(RB, 0, 0.8, -1.3));
      blit(); bubble('5 MORE|HOURS...', P.you, (t - tW) / 0.15, 0.5); zzz(t, clamp((t - tS) / 0.3));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tW, 'pop', { gain: 0.5 }); cue(tS, 'sparkle', { gain: 0.4 }); }

  // ── S06 · "Sunday morning, your blanket floats away." ──
  { const st = cut(5), tB = Wd('blanket', 5), tA = Wd('away', 5);
    add({ id: 'S06', at: st, note: 'morning sun: the roped-down chair, lamp and books hover in your room; your blanket peels off and floats up', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t, false); winNight.visible = false; winDay.visible = true; const k = eio(clamp(lt / d));
      roomFloat(t, eo(clamp(lt / 0.8)));
      bedPlace(at(RB, 0, 0.05 + Math.max(0, t - tA) * 0.15, -1.0), 0, 0); blanket(eio(clamp((t - tB + 0.2) / (d - (tB - st) + 0.1))), t); lie();
      shoot(at(RB, -0.4, 1.8, 3.6), at(RB, -0.2, 2.4, 2.8), at(RB, 0.0, 1.0, -1.0), at(RB, 0.0, 1.9, -0.8), k, { fov: 50, aperture: 0.0006 }, at(RB, 0, 1.0, -1.0));
      blit(); pill('SUNDAY', (t - st - 0.1) / 0.15, 300); zzz(t, 1);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tB, 'boing', { gain: 0.5 }); cue(tA, 'whoosh', { gain: 0.4 }); }

  // ── S07 · "Then your whole bed drifts out the window." ──
  { const st = cut(6), tW = Wd('window', 6);
    add({ id: 'S07', at: st, note: 'outside the house: the bed slides out of the open window feet first and rises; tied cans bob in the yard', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eio(clamp(lt / d)), m = clamp((t - st + 0.2) / (d + 0.6));
      const p = winW(-0.95 + m * 3.4, 0.02 + Math.max(0, m - 0.35) * 2.2); bedPlace(p, Math.PI / 2, 0); BEDG.rotation.y = Math.PI / 2 - 0.15 * Math.max(0, m - 0.4);
      BED.blanket.visible = false; lie(); BEDROPE.visible = false;
      shoot(V3(-1.2, 1.9, 4.8), V3(-1.6, 2.6, 3.6), V3(-6.4, 2.2, -1.4), V3(-5.4, 2.8, -1.4), k, { fov: 50, aperture: 0.0005 }, winW(1.0));
      blit(); zzz(t, 1);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tW, 'boing', { gain: 0.6 }); }

  // ── S08 · "Now you're above the rooftops, in your pajamas," ──
  const rise = (t) => { const a = clamp((t - cut(7)) / (cut(9) - cut(7))); return V3(-5.8 - a * 0.4, 9 + a * 13.5, 0.8 - a * 4.2); };
  { const st = cut(7), tR = Wd('rooftops', 7), tP = Wd('pajamas', 7);
    add({ id: 'S08', at: st, note: 'high orbit: you sit up awake on the bed above the roofs, town and floating stuff far below', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eio(clamp(lt / d)), bp = rise(t);
      bedPlace(bp, Math.PI / 2 + 0.3 + lt * 0.12, Math.sin(t * 1.1) * 0.06); BED.blanket.visible = false; BEDROPE.visible = false;
      sitUp({ mood: 'shock', armL: [40, 55], armR: [40, 55], blink: 0, talk: 0, lean: -0.05 });
      shoot(BL(2.6, 2.4, 3.0), BL(3.4, 1.8, 1.2), BL(0, 1.0, -0.2), BL(0, 1.1, -0.4), k, { fov: 50, aperture: 0.0004 }, BL(0, 1.0, -0.4));
      blit(); pill('PAJAMAS', (t - tP + 0.1) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tR, 'boing', { gain: 0.4 }); cue(tP, 'pop', { gain: 0.5 }); }

  // ── S09 · "heading for the clouds with nothing to grab." ──
  { const st = cut(8), t2 = Wd('nothing', 8) - 0.1, tG = Wd('grab', 8);
    add({ id: 'S09a', at: st, note: 'from below: the bed rises toward a ceiling of big white clouds', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eio(clamp(lt / d)), bp = rise(t);
      bedPlace(bp, Math.PI / 2 + 0.55, Math.sin(t * 1.1) * 0.06); BED.blanket.visible = false; BEDROPE.visible = false;
      sitUp({ mood: 'worried', armL: [150, 30], armR: [150, 30] });
      shoot(BL(2.2, -2.8, 3.2), BL(1.8, -2.0, 2.4), BL(0, 1.0, 0), BL(0, 1.6, -0.6), k, { fov: 54, aperture: 0.0003 }, BL(0, 0.8, 0));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 });
    add({ id: 'S09b', at: t2, note: 'close: you grab at the air with both hands, sweating; nothing there', draw(lt, d, t, blit) {
      base(t); only(BEDG); yard(t); const k = eo(clamp(lt / d)), bp = rise(t);
      bedPlace(bp, Math.PI / 2 + 0.55, Math.sin(t * 1.1) * 0.06); BED.blanket.visible = false; BEDROPE.visible = false;
      const g = Math.sin(t * 11); sitUp({ mood: 'worried', armL: [110 + g * 40, 20], armR: [110 - g * 40, 20], lean: -0.1, tilt: g * 0.06 }); sweat(t);
      const h = HY(); shoot(BL(3.0, 2.3, 3.2), BL(2.4, 2.0, 2.5), h.clone().add(V3(0, -0.3, 0)), null, k, { fov: 46, aperture: 0.0008 }, h);
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(tG, 'heartbeat', { gain: 0.6 }); }

  // Grandma on her cloud: sitting on GC's top, cup in hand
  const granSit = (t, st = {}) => { P.gran.group.rotation.set(0, 0, 0); P.gran.at(GC.x - 0.5, 0, GC.z + 0.85).yaw(0.5).set({ mood: 'happy', armR: [70, 6], armL: [10, 6], blink: blink(t, 1.1), ...st }); sitDown(P.gran, GC.y + 0.75); };
  const bedNear = (t) => { const p = V3(GC.x + 1.5, GC.y - 0.2 + Math.sin(t * 1.2) * 0.06, GC.z + 4.5); bedPlace(p, Math.PI / 2, Math.sin(t) * 0.04); BED.blanket.visible = false; BEDROPE.visible = false; return p; };

  // ── S10 · "And up there, sipping tea on a cloud..." ──
  { const st = cut(9), tT = Wd('tea', 9);
    add({ id: 'S10', at: st, note: 'the bed breaks through the clouds; macro on a steaming teacup in a purple sleeve; the face stays out of frame', draw(lt, d, t, blit) {
      base(t); only(BEDG, P.gran); yard(t, false); const k = eio(clamp(lt / d));
      bedNear(t); sitUp({ mood: 'worried' }); granSit(t, { armR: [70 + Math.sin(t * 1.5) * 6, 6] });
      cupOn(); const c = CUP.localToWorld(V3(0, 0.12, 0));
      shoot(c.clone().add(V3(-2.6, 0.7, 3.2)), c.clone().add(V3(-2.0, 0.5, 2.5)), c.clone().add(V3(-0.35, -0.4, 0)), null, k, { fov: 44, aperture: 0.0006 }, c);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tT, 'sparkle', { gain: 0.5 }); cue(tT + 0.6, 'heartbeat', { gain: 0.6 }); }

  // ── S11 · "is Grandma." ──
  { const st = cut(10), tG = Wd('Grandma', 10);
    add({ id: 'S11', at: st, note: 'reveal: whip up to Grandma, sipping, glasses, perfectly calm; punch-in on "Grandma"', draw(lt, d, t, blit) {
      base(t); only(BEDG, P.gran); yard(t, false); const pk = eo(clamp((t - tG) / 0.3));
      bedNear(t); sitUp({ mood: 'shock' }); granSit(t, { mood: t > tG + 0.1 ? 'smug' : 'happy', armR: [118, 4], blink: 0 });
      const h = HG(); const from = h.clone().add(V3(0.95, -0.15, 1.9)), to = h.clone().add(V3(0.55, -0.05, 1.1));
      shoot(from, to, h.clone().add(V3(0, -0.15, 0)), null, pk, { fov: 40, aperture: 0.0014 }, h);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(tG, 'slam', { gain: 0.7 }); cue(tG + 0.05, 'boing', { gain: 0.5 }); }

  // ── S12 · "Forty years of tying everything down. Never herself." ──
  { const st = cut(11), t2 = Wd('Never', 11) - 0.1;
    add({ id: 'S12a', at: st, note: 'wide: Grandma floats up off her cloud and does a slow happy somersault in the sky; you on the bed watch', draw(lt, d, t, blit) {
      base(t); only(BEDG, P.gran); yard(t, false); const k = eio(clamp(lt / d)), sp = eio(clamp(lt / d));
      const bp = bedNear(t); sitUp({ mood: 'shock', armL: [40, 50], armR: [40, 50] });
      const gp = V3(GC.x - 0.2, GC.y + 0.6 + sp * 1.2, GC.z + 1.0); P.gran.group.position.copy(gp); P.gran.group.rotation.set(sp * Math.PI * 2 * 0.85, 0.5, 0.2);
      P.gran.set({ mood: 'laugh', armL: [0, 150], armR: [90, 30], hop: 0 });
      shoot(V3(GC.x + 5.5, GC.y + 1.6, GC.z + 8.0), V3(GC.x + 4.2, GC.y + 2.6, GC.z + 7.4), V3(GC.x - 0.2, GC.y + 1.2, GC.z + 1.5), null, k, { fov: 50, aperture: 0.0003 }, gp);
      blit(); pill('40 YEARS', (t - st - 0.15) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.3, 'sparkle', { gain: 0.5 });
    add({ id: 'S12b', at: t2, note: 'Grandma floating upside down, no rope on her, smug, sipping; slow roll', draw(lt, d, t, blit) {
      base(t); only(BEDG, P.gran); yard(t, false); const k = eio(clamp(lt / d));
      bedNear(t); sitUp({ mood: 'shock' });
      const gp = V3(GC.x - 0.2, GC.y + 2.3 + Math.sin(t * 1.3) * 0.08, GC.z + 1.0); P.gran.group.position.copy(gp); P.gran.group.rotation.set(0.15, 0.4 + Math.sin(t * 1.4) * 0.5, Math.sin(t) * 0.12);
      P.gran.set({ mood: 'smug', armR: [80, 6], armL: [10, 70], blink: blink(t, 0.6), tilt: 0.1 });
      const h = HG(); shoot(h.clone().add(V3(0.8, -0.3, 2.8)), h.clone().add(V3(0.5, -0.35, 2.3)), h.clone().add(V3(0, -0.45, 0)), null, k, { fov: 42, aperture: 0.0012 }, h);
      blit(); pill('NO ROPE', (t - t2 - 0.25) / 0.15, 300);
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(t2 + 0.2, 'pop', { gain: 0.5 }); }

  // ── S13 · "She winks: 'Same time next Sunday?'" ──
  { const st = cut(12), tWk = Wd('winks', 12), t2 = Wd('Same', 12), tE = Le(12);
    add({ id: 'S13', at: st, note: 'two-shot in the sky: Grandma winks and raises her cup; you crack up; bubble', draw(lt, d, t, blit) {
      base(t); only(BEDG, P.gran); yard(t, false); const k = eio(clamp(lt / d)), lo = t > t2 + 0.3;
      const bp = bedNear(t); sitUp({ mood: lo ? 'laugh' : 'shock', armL: lo ? [60, 30] : [40, 50], armR: lo ? [60, 30] : [40, 50], lean: lo ? -0.06 + Math.sin(t * 9) * 0.04 : 0 });
      const gp = bp.clone().add(V3(-0.3, 0.75 + Math.sin(t * 1.3) * 0.08, -1.2)); P.gran.group.position.copy(gp); P.gran.group.rotation.set(0, 0, Math.sin(t) * 0.05); P.gran.face2(bp.x + 3.0, bp.z + 2.0);
      P.gran.set({ mood: t > tWk ? 'wink' : 'smug', talk: t > t2 && t < tE ? talk(t) * 0.6 : 0, armR: [125, 4], armL: [30, 30], tilt: 0.12 });
      const mid = HG().lerp(HY(), 0.5);
      shoot(mid.clone().add(V3(3.0, 0.3, 2.6)), mid.clone().add(V3(2.5, 0.25, 2.1)), mid.clone().add(V3(0, 0.0, 0)), null, k, { fov: 48, aperture: 0.0006 }, mid);
      blit(); bubble('SAME TIME|NEXT SUNDAY?', P.gran, (t - t2 + 0.05) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tWk, 'ding', { gain: 0.6 }); cue(t2 + 0.3, 'boing', { gain: 0.5 }); cue(t2 + 0.4, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
