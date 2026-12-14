// IN THIS TOWN, EVERY LIE IS A BIRD (first date): Block Town fantasy, second person.
// Set: a date-night restaurant (kit restaurant()) at R = (-40, 0, 0), open front = +z; the toy street for one establishing shot.
// You sit on the left (x -0.85, facing +x), your date on the right (x +0.85, facing -x).
// cut(i) = just before line i, Wd('word', i) = when that word is said. Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, Bird, Ostrich, town, bx, restaurant, dinerTable, blockChair, spaghetti, candle, heart, sitDown } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const R = V3(-40, 0, 0), RV = (x, y, z) => V3(R.x + x, y, R.z + z);
const TZ = 0.6; // date table z

const LOOK = {
  you: { shirt: '#FF8C42', pants: '#2E4E8A', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', tie: '#2E4E8A' },
  her: { shirt: '#8A5FB3', pants: '#3A3A55', skin: '#E8B48A', hair: 'long', hairCol: '#2A1A10' },
  waiter: { shirt: '#FFFFFF', pants: '#1E1B28', skin: '#D9A07A', hair: 'short', hairCol: '#141418', tie: '#141418', belt: '#1E1B28' },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(40);
  const LK = { bloom: 0.16, aperture: 0.0012, maxblur: 0.008, sat: 1.16, exposure: 1.08 };
  const shoot = (from, to, at, at2, k, look = {}, focusAt) => {
    const fov = look.fov || 40; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    E.render(TW.scene, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the world: toy town + the restaurant ───────────────────────
  const TW = town(E), sc = TW.scene;
  const REST = restaurant({ name: 'BELLA BLOCK', menu: 'TODAY: SPAGHETTI' }); REST.g.position.copy(R); sc.add(REST.g);
  const put = (o, x, y, z, ry = 0) => { o.position.copy(RV(x, y, z)); o.rotation.y = ry; sc.add(o); return o; };
  put(dinerTable({ w: 1.3, d: 0.9, cloth: '#D8343F' }), 0, 0, TZ);
  put(blockChair('#B5553C'), -0.85, 0, TZ, Math.PI / 2); put(blockChair('#B5553C'), 0.85, 0, TZ, -Math.PI / 2);
  const cand = put(candle(), 0, 0.9, TZ - 0.22);
  const plate = (x) => { const g = new THREE.Group(); bx(0.4, 0.03, 0.4, '#FFFFFF', 0, 0.015, 0, g, 0.015); return put(g, x, 0.9, TZ); };
  plate(-0.36); plate(0.36);
  put(spaghetti(1), 0.36, 0.92, TZ);
  const glass = (x, z) => { const g = new THREE.Group(); bx(0.09, 0.2, 0.09, new THREE.MeshStandardMaterial({ color: '#BFE7FA', transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.1, 0, g, 0.01); return put(g, x, 0.9, z); };
  glass(-0.3, TZ - 0.3); glass(0.3, TZ - 0.3);
  const basket = new THREE.Group(); bx(0.34, 0.1, 0.24, '#C98A4A', 0, 0.05, 0, basket, 0.015); [[-0.07, 0], [0.07, 0.02]].forEach(([x, z]) => bx(0.14, 0.08, 0.1, '#F2C27A', x, 0.13, z, basket, 0.012)); put(basket, -0.02, 0.9, TZ + 0.3);
  const menuCard = new THREE.Group(); bx(0.34, 0.46, 0.03, '#8A2E2E', 0, 0, 0, menuCard, 0.012); bx(0.2, 0.05, 0.01, '#FFD43B', 0, 0.13, 0.02, menuCard, 0);

  // cast
  const P = {}; Object.keys(LOOK).forEach((k) => { P[k] = new Blocky(LOOK[k], { u: 0.34 }); sc.add(P[k].group); });
  const extras = [0, 1, 2, 3, 4, 5].map((i) => { const b = new Blocky({ shirt: ['#2E9A6A', '#FFB25A', '#7FC8E8', '#D8343F', '#F28CB8', '#F2C230'][i], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: ['#F6C945', '#E8B48A', '#B97A55', '#F2D0B0'][i % 4], hair: ['short', 'long', 'bun', 'short', 'long', 'short'][i], hairCol: ['#2A1A10', '#F2C230', '#6B3E1E', '#141418', '#B5553C', '#D9D9E2'][i], hat: i === 3 ? 'cap' : null, hatCol: '#2E4E8A', glasses: i === 5 }, { u: 0.33 }); sc.add(b.group); return b; });
  const ALL = [...Object.values(P), ...extras];
  const only = (...keep) => ALL.forEach((b) => (b.group.visible = keep.includes(b)));
  const tray = new THREE.Group(); bx(0.5, 0.03, 0.36, '#C9CCD3', 0, 0, 0, tray, 0.015); bx(0.1, 0.14, 0.1, '#BFE7FA', 0.1, 0.08, 0, tray, 0.01); P.waiter.hand.add(tray); tray.position.set(0, -0.02, 0.15);
  P.her.hand.add(menuCard); menuCard.position.set(0, 0.12, 0.12);

  // poses
  const youAt = (st = {}) => { P.you.at(R.x - 0.85, 0, TZ).yaw(Math.PI / 2).set({ armL: [22, 4], armR: [22, 4], ...st }); return sitDown(P.you); };
  const herAt = (st = {}, menu = false) => { menuCard.visible = menu; P.her.at(R.x + 0.85, 0, TZ).yaw(-Math.PI / 2).set({ armL: [22, 4], armR: menu ? [38, 0] : [22, 4], ...st }); return sitDown(P.her); };
  const DINERS = [[0, -1], [1, 1], [2, -1], [3, 1]];
  const dinersAt = (t, f = () => ({})) => DINERS.forEach(([i, sx]) => { const tb = REST.tables[i < 2 ? 0 : 1]; extras[i].at(R.x + tb.x + sx * 0.85, 0, tb.z).yaw(sx < 0 ? Math.PI / 2 : -Math.PI / 2).set({ mood: i % 2 ? 'happy' : 'grin', blink: blink(t, i), armL: [60, 6], armR: [60, 6], ...f(i) }); sitDown(extras[i]); });
  const diners = () => extras.slice(0, 4);
  const waiterAt = (t, st = {}) => P.waiter.at(R.x + 1.9, 0, -0.7).yaw(-0.5).set({ armR: [80, 0], blink: blink(t, 1.3), ...st });
  const HY = () => P.you.headPos(), HH = () => P.her.headPos();

  // birds
  const pool = (kind, n, s) => Array.from({ length: n }, () => { const b = new Bird(kind, s); b.group.visible = false; sc.add(b.group); return b; });
  const SP = pool('sparrow', 18, 0.2), PG = pool('pigeon', 6, 0.3), FLY = pool('sparrow', 22, 0.2), FLYP = pool('pigeon', 6, 0.3);
  const pig = pool('pigeon', 1, 0.3)[0];
  const noodle = bx(0.9, 0.09, 0.09, '#F2D37A', 0, 0.55, 0.05, pig.head, 0.02); noodle.rotation.z = 0.25; const noodle2 = bx(0.09, 0.6, 0.09, '#F2D37A', 0.38, 0.25, 0.1, pig.head, 0.02);
  const sparrowPet = pool('sparrow', 1, 0.2)[0];
  const OST = new Ostrich(1); OST.group.visible = false; sc.add(OST.group);
  const headBird = new Bird('pigeon', 0.26); headBird.group.visible = false; sc.add(headBird.group);
  const hideBirds = () => [...SP, ...PG, ...FLY, ...FLYP, pig, sparrowPet, headBird].forEach((b) => (b.group.visible = false));
  /** bird flies out of mouth m along dir; age < 0 = not born yet */
  const flyOut = (b, m, dir, age, t, { dist = 1.4, rise = 0.7, s = 0.2, grow = 0.18 } = {}) => {
    if (age < 0) { b.group.visible = false; return; }
    b.group.visible = true; const k = eo(clamp(age / 1.1)), d = dir.clone().normalize();
    b.group.position.copy(m).addScaledVector(d, dist * 0.6 * k + 0.05).add(V3(0, rise * 0.5 * k + Math.sin(age * 6) * 0.04, 0));
    b.group.scale.setScalar(s * eob(clamp(age / grow)) + 1e-3);
    b.group.rotation.set(-0.25, Math.atan2(d.x, d.z), 0); b.set({ phase: t * 34, amp: 1 });
  };
  /** the restaurant full of birds: n of them circling under the ceiling */
  const roomBirds = (t, n = 28, k = 1) => [...FLY, ...FLYP].slice(0, n).forEach((b, i) => {
    b.group.visible = k > 0; if (k <= 0) return;
    const r = 1.4 + (i % 5) * 0.75, a = t * (0.5 + (i % 3) * 0.18) * (i % 2 ? 1 : -1) + i * 1.7, y = 2.1 + (i % 4) * 0.5 + Math.sin(t * 2 + i) * 0.15;
    const p = RV(Math.cos(a) * r, y, -0.6 + Math.sin(a) * r * 0.7); b.group.position.copy(p).lerp(RV(-0.7, 1.5, TZ), 1 - k);
    b.group.rotation.set(0, a + (i % 2 ? 0 : Math.PI), 0.25 * (i % 2 ? 1 : -1)); b.group.scale.setScalar((i >= 22 ? 0.3 : 0.2) * clamp(k * 1.5)); b.set({ phase: t * 30 + i, amp: 1 });
  });
  // pigeon sitting in her spaghetti (after it lands)
  const BOWL = RV(0.36, 1.13, TZ);
  const pigInBowl = (t) => { pig.group.visible = true; noodle.visible = noodle2.visible = true; pig.group.position.copy(BOWL); pig.group.scale.setScalar(0.3); pig.group.rotation.set(0, -0.5, Math.sin(t * 2) * 0.05); pig.set({ amp: 0, peck: Math.max(0, Math.sin(t * 3.3)) * 0.4 }); };
  const onHead = (t) => { headBird.group.visible = true; headBird.group.position.copy(HY()).add(V3(0, 0.3, 0)); headBird.group.rotation.y = 0.9; headBird.set({ amp: 0, peck: Math.max(0, Math.sin(t * 4)) * 0.6 }); };

  // little particle sets: sweat drops, sauce splash, feathers, hearts
  const mk = (n, f) => Array.from({ length: n }, (_, i) => { const o = f(i); o.visible = false; sc.add(o); return o; });
  const SWEAT = mk(4, () => bx(0.05, 0.08, 0.05, '#7FC8E8', 0, 0, 0, null, 0.01));
  const SAUCE = mk(10, () => bx(0.05, 0.05, 0.05, '#D8343F', 0, 0, 0, null, 0.008));
  const FEATH = mk(14, (i) => bx(0.12, 0.012, 0.05, i % 3 ? '#FFFFFF' : '#9A6B3F', 0, 0, 0, null, 0.006));
  const HEARTS = mk(4, (i) => heart(['#FF5A7A', '#FF8CB0'][i % 2], 0.035));
  const hideFx = () => [...SWEAT, ...SAUCE, ...FEATH, ...HEARTS].forEach((o) => (o.visible = false));
  const sweat = (t, on = 1) => SWEAT.forEach((o, i) => { const a = ((t * 1.4 + i * 0.27) % 1), h = HY(); o.visible = on > 0; o.position.copy(h).add(V3(-0.1 + (i % 2) * 0.05, 0.2 - a * 0.5 + 0.25 * Math.sin(a * Math.PI), (i % 2 ? 1 : -1) * (0.16 + a * 0.25))); o.scale.setScalar(1 - a * 0.5); });
  const splash = (age) => SAUCE.forEach((o, i) => { if (age < 0 || age > 0.9) { o.visible = false; return; } o.visible = true; const a = i * 0.63, v = 0.9 + rnd(i) * 0.6; o.position.copy(BOWL).add(V3(Math.cos(a) * v * age, 0.1 + 1.6 * age - 3.2 * age * age, Math.sin(a) * v * age)); });
  const feathers = (t, n = 14) => FEATH.forEach((o, i) => { o.visible = i < n; const a = ((t * 0.25 + rnd(i)) % 1); o.position.copy(RV(-0.85 + (rnd(i * 3) - 0.5) * 1.4, 2.6 - a * 2.0, TZ - 0.25 + (rnd(i * 7) - 0.5) * 0.7)).add(V3(Math.sin(t * 2 + i) * 0.12, 0, 0)); o.rotation.set(Math.sin(t * 3 + i) * 0.6, i, Math.cos(t * 2.5 + i) * 0.5); });
  const hearts = (t, k) => HEARTS.forEach((o, i) => { const a = ((t * 0.45 + i * 0.25) % 1); o.visible = k > 0; o.position.copy(RV(-0.05 + (i - 1.5) * 0.12, 1.55 + a * 0.7, TZ + 0.2 + (i % 2) * 0.15)); o.scale.setScalar(Math.sin(a * Math.PI) * k + 1e-3); o.rotation.y = -0.6 + Math.sin(t * 2 + i) * 0.3; });

  // 2D overlays: chat bubble over a head (the toy-game look) + a big pill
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
  const base = (t) => { hideBirds(); hideFx(); OST.group.visible = false; cand.flame.scale.set(1, 0.85 + 0.3 * Math.abs(Math.sin(t * 9)), 1); };

  // ── S01 · HOOK (cover): birds burst out of your mouth at the table ──
  { const end = 1.55;
    add({ id: 'S01', at: 0, note: 'close-up: you, shocked, a pigeon and two sparrows bursting out of your mouth', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d));
      youAt({ mood: 'shock', talk: 0.6, armL: [30, 65], armR: [30, 65], lean: -0.08 }); herAt({ mood: 'happy', blink: blink(t) });
      const m = P.you.mouth();
      flyOut(PG[0], m, V3(0.6, 0.7, 0.5), lt + 0.55, t, { dist: 0.9, rise: 0.5, s: 0.32 });
      flyOut(SP[0], m, V3(0.9, 0.3, 0.7), lt + 0.25, t, { dist: 0.8, rise: 0.3, s: 0.24 });
      flyOut(SP[1], m, V3(0.5, 0.9, -0.4), lt - 0.5, t, { dist: 0.8, rise: 0.5, s: 0.24 });
      flyOut(SP[2], m, V3(1.0, 0.5, 0.2), lt - 1.0, t, { dist: 0.8, rise: 0.4, s: 0.24 });
      roomBirds(t, 6);
      shoot(RV(0.75, 1.75, 2.5), RV(0.45, 1.7, 2.1), RV(-0.65, 1.72, TZ), RV(-0.7, 1.68, TZ), k, { fov: 44 }, RV(-0.85, 1.5, TZ));
      blit();
    } });
    cue(0.02, 'chirp', { gain: 0.8 }); cue(0.5, 'pop', { gain: 0.7 }); cue(1.0, 'pop', { gain: 0.6 });
    add({ id: 'S01b', at: end, note: 'crane up the toy street: birds flapping over the roofs (the town rule)', draw(lt, d, t, blit) {
      base(t); only(...extras); const k = eio(clamp(lt / d));
      extras.forEach((b, i) => { const s = i % 2 ? 1 : -1; b.at(s * (1.2 + (i % 3) * 0.6), 0, 6 - i * 3 - lt * 1.2 * s).yaw(s > 0 ? Math.PI : 0).set({ walk: 1, phase: t * 8 + i, mood: i % 3 ? 'happy' : 'grin' }); });
      [...SP.slice(0, 8), ...PG.slice(0, 2)].forEach((b, i) => { b.group.visible = true; const a = t * 0.7 + i * 0.8; b.group.position.set(Math.sin(a) * 2.5 + (i % 3 - 1) * 1.5, 3.2 + (i % 4) * 0.7 + Math.sin(t * 2 + i) * 0.3, -i * 2.2 + 5 + Math.cos(a) * 2); b.group.rotation.set(0, a + Math.PI / 2, 0.2); b.group.scale.setScalar(i >= 8 ? 0.45 : 0.32); b.set({ phase: t * 30 + i, amp: 1 }); });
      shoot(V3(0.5, 1.6, 15), V3(0.0, 5.5, 13), V3(0, 2.8, -4), V3(0, 3.0, -10), k, { fov: 56, aperture: 0.0004 });
      blit();
    } });
    cue(end, 'whoosh', { gain: 0.6 }); cue(end + 0.4, 'chirp', { gain: 0.5 }); }

  // ── S02 · "And you just told three on a first date." ──
  { const st = cut(1), tF = Wd('first', 1);
    add({ id: 'S02', at: st, note: 'push in from the restaurant door to your table: candle, checked cloth, the date', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her, P.waiter, ...diners()); const k = eio(clamp(lt / d));
      youAt({ mood: 'grin', blink: blink(t) }); herAt({ mood: 'happy', blink: blink(t, 1), tilt: 0.08 });
      dinersAt(t); waiterAt(t, { mood: 'happy' });
      shoot(RV(0.2, 2.6, 7.6), RV(0.0, 1.9, 4.9), RV(0, 1.3, 0), RV(0, 1.35, TZ), k, { fov: 48 }, RV(0, 1.3, TZ));
      blit(); pill('FIRST DATE', (t - tF + 0.1) / 0.15, 330);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tF, 'ding', { gain: 0.6 }); }

  // ── S03 · "You really like her, so you try to impress her." ──
  { const st = cut(2), t2 = Wd('so', 2) - 0.1, tL = Wd('like', 2);
    add({ id: 'S03a', at: st, note: 'her close-up: she laughs at something you said; little hearts float up', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d));
      youAt({ mood: 'grin' }); herAt({ mood: t > tL ? 'laugh' : 'happy', blink: blink(t, 0.4), tilt: -0.08 + Math.sin(t * 3) * 0.03 });
      hearts(t, clamp((t - tL + 0.3) / 0.3));
      shoot(HH().add(V3(-1.35, 0.05, 1.3)), HH().add(V3(-1.12, 0.03, 1.05)), HH().add(V3(0, 0.12, 0)), null, k, { fov: 40, aperture: 0.0016 }, HH());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tL, 'sparkle', { gain: 0.5 });
    const tI = Wd('impress', 2);
    add({ id: 'S03b', at: t2, note: 'your close-up: you fix your hair and straighten your tie, then lean in smug', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d)), fix = t < tI;
      youAt({ mood: fix ? 'determined' : 'smug', armR: fix ? [160, 20 + Math.sin(t * 9) * 10] : [65, 6], armL: fix ? [70, 0] : [65, 6], lean: fix ? 0 : 0.12, blink: blink(t, 2) });
      herAt({ mood: 'happy' });
      shoot(HY().add(V3(1.35, 0.05, 1.3)), HY().add(V3(1.1, 0.03, 1.02)), HY().add(V3(0, 0.12, 0)), null, k, { fov: 40, aperture: 0.0016 }, HY());
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(tI, 'boing', { gain: 0.4 }); }

  // ── S04 · "I'm not nervous at all!" … "A sparrow." ──
  { const st = cut(3), tS = Wd('sparrow', 4), tE = Le(3);
    add({ id: 'S04', at: st, note: 'you, sweating, fake grin, say the lie; a sparrow pops out; she reads the menu', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d));
      youAt({ mood: t < tS ? 'grin' : 'worried', talk: t < tE ? talk(t) : 0, armR: [40, 20] });
      herAt({ mood: 'happy', nod: 0.25, blink: blink(t, 0.7) }, true);
      sweat(t);
      flyOut(SP[0], P.you.mouth(), V3(0.5, 0.6, 0.6), t - tS + 0.06, t, { dist: 0.75, rise: 0.35, s: 0.24 });
      shoot(HY().add(V3(1.6, 0.0, 1.95)), HY().add(V3(1.3, 0.05, 1.6)), HY().add(V3(0.25, -0.05, 0)), null, k, { fov: 44 }, HY());
      blit(); bubble("I'M NOT|NERVOUS!", P.you, (t - st - 0.1) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tS, 'pop'); cue(tS + 0.05, 'chirp', { gain: 0.7 }); }

  // ── S05 · "Tiny. She doesn't notice." ──
  { const st = Wd('Tiny', 4) - 0.06, tSh = Wd('She', 4);
    add({ id: 'S05', at: st, note: 'macro: the tiny sparrow pecks the bread basket; rack back to her, nose in the menu', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp((t - tSh + 0.3) / 1.1));
      youAt({ mood: 'worried', blink: blink(t) }); herAt({ mood: 'happy', nod: 0.25, blink: blink(t, 1.2) }, true);
      sparrowPet.group.visible = true; sparrowPet.group.position.copy(RV(-0.02, 1.08, TZ + 0.3)); sparrowPet.group.scale.setScalar(0.17); sparrowPet.group.rotation.y = 0.25 + Math.sin(t * 1.3) * 0.3;
      sparrowPet.set({ amp: 0, peck: Math.max(0, Math.sin(t * 7)) * 0.7 });
      const bird = RV(-0.02, 1.12, TZ + 0.3);
      shoot(bird.clone().add(V3(0.5, 0.55, 2.1)), RV(-0.9, 1.75, 3.2), bird.clone().add(V3(0, -0.1, 0)), HH().add(V3(0, -0.05, 0)), k, { fov: 40, aperture: 0.0012, maxblur: 0.008 }, k < 0.5 ? bird : HH());
      blit();
    } });
    cue(st, 'chirp', { gain: 0.6 }); cue(st + 0.6, 'chirp', { gain: 0.4 }); cue(tSh, 'whoosh', { gain: 0.3 }); }

  // ── S06 · "I'm actually a doctor." … "A pigeon" ──
  { const st = cut(5), tP = Wd('pigeon', 6), tE = Le(5);
    add({ id: 'S06', at: st, note: 'low angle: you puff your chest, hand on heart; a fat pigeon bursts out', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d));
      youAt({ mood: t < tP ? 'smug' : 'shock', talk: t < tE ? talk(t) : 0, armL: [45, -20], armR: [15, 10], lean: -0.06 });
      herAt({ mood: 'happy' });
      flyOut(pig, P.you.mouth(), V3(0.7, 0.6, 0.4), t - tP + 0.04, t, { dist: 0.7, rise: 0.4, s: 0.32, grow: 0.22 }); noodle.visible = noodle2.visible = false;
      shoot(HY().add(V3(1.35, -0.35, 1.35)), HY().add(V3(1.12, -0.4, 1.1)), HY().add(V3(0, 0.12, 0)), null, k, { fov: 42 }, HY());
      blit(); bubble("I'M ACTUALLY|A DOCTOR.", P.you, (t - st - 0.08) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tP, 'boing', { gain: 0.8 }); }

  // ── S07 · "flaps out and lands right in her spaghetti." ──
  { const st = Wd('flaps', 6) - 0.06, t0 = Wd('pigeon', 6), tLand = Wd('lands', 6) + 0.3, tSp = Wd('spaghetti', 6);
    add({ id: 'S07', at: st, note: 'high three-quarter: the pigeon flaps across the table and plops into her spaghetti; sauce splashes; punch-in', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const kk = eio(clamp(lt / (tSp - st))), k2 = eo(clamp((t - tSp) / 0.4));
      youAt({ mood: 'shock', armL: [40, 60], armR: [40, 60] }); herAt({ mood: t > tLand ? 'shock' : 'happy', lean: t > tLand ? -0.12 : 0, armL: t > tLand ? [50, 65] : [22, 4], armR: t > tLand ? [50, 65] : [22, 4] });
      if (t < tLand) {
        const a = clamp((t - t0) / (tLand - t0)), m = RV(-0.62, 1.45, TZ);
        pig.group.visible = true; noodle.visible = noodle2.visible = false; pig.group.position.copy(m.clone().lerp(BOWL, eio(a))).add(V3(0, Math.sin(a * Math.PI) * 0.55, 0));
        pig.group.scale.setScalar(0.3); pig.group.rotation.set(0, Math.PI / 2, 0); pig.set({ phase: t * 30, amp: 1 });
      } else { pigInBowl(t); noodle.visible = noodle2.visible = t > tLand + 0.1; }
      splash(t - tLand);
      const from = RV(-1.0, 2.45, 3.1), to = RV(-0.6, 2.15, 2.6);
      cam.fov = 44; const p0 = mix(from, to, kk), p1 = BOWL.clone().add(V3(-0.15, 1.45, 1.0));
      shoot(p0.clone().lerp(p1, k2), p0.clone().lerp(p1, k2), RV(0.1, 1.05, TZ).lerp(BOWL.clone().add(V3(0, -0.12, 0)), k2), null, 1, { fov: 44 }, BOWL);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tLand, 'slam', { gain: 0.6 }); cue(tLand + 0.02, 'pop', { gain: 0.6 }); cue(tSp, 'boing', { gain: 0.5 }); }

  // ── S08 · "So you panic: 'That's my pet pigeon!'" ──
  { const st = cut(7), t2 = Wd("That's", 7) - 0.1, tE = Le(7);
    add({ id: 'S08a', at: st, note: 'fast push on your face: panic, both hands on your head, sweat flying', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d)), sh = Math.sin(t * 47) * 0.006;
      youAt({ mood: 'worried', armL: [170, 25], armR: [170, 25], tilt: Math.sin(t * 14) * 0.06 }); herAt({ mood: 'shock' }); pigInBowl(t);
      sweat(t * 1.5);
      shoot(HY().add(V3(1.35, 0.05 + sh, 1.35)), HY().add(V3(1.0, 0.05, 1.0)), HY().add(V3(0, 0.12, 0)), null, k, { fov: 40, aperture: 0.0016 }, HY());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.15, 'heartbeat', { gain: 0.6 });
    add({ id: 'S08b', at: t2, note: 'two-shot from the front: you point at the pigeon in the spaghetti with a fake grin; she stares', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d));
      youAt({ mood: 'grin', talk: t < tE ? talk(t) : 0, armR: [88, 0] }); herAt({ mood: 'determined', blink: blink(t, 0.3) }); pigInBowl(t);
      shoot(RV(-0.35, 1.85, 4.7), RV(0.1, 1.75, 4.25), RV(0, 1.35, TZ), null, k, { fov: 50 }, RV(0, 1.35, TZ));
      blit(); bubble("THAT'S MY|PET PIGEON!", P.you, (t - t2 - 0.05) / 0.15);
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(t2 + 0.3, 'chirp', { gain: 0.4 }); }

  // ── S09 · "And now a whole flock pours out of your mouth," ──
  { const st = cut(8), tF = Wd('flock', 8);
    add({ id: 'S09', at: st, note: 'a stream of sparrows and pigeons pours out of your mouth; pull back fast', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d));
      youAt({ mood: 'shock', talk: 0.9, armL: [40, 60], armR: [40, 60], lean: -0.1 }); herAt({ mood: 'shock', lean: -0.15 }); pigInBowl(t);
      const m = P.you.mouth();
      [...SP, ...PG].forEach((b, i) => { const a = i * 2.39; flyOut(b, m, V3(0.5 + Math.cos(a) * 0.4, 0.5 + (i % 4) * 0.25, Math.sin(a) * 0.9), t - tF + 0.35 - i * 0.075, t, { dist: 2.4, rise: 1.6, s: i >= 18 ? 0.3 : 0.2 }); });
      shoot(HY().add(V3(1.3, 0.1, 1.4)), RV(0.9, 2.4, 4.3), HY(), RV(-0.3, 2.0, TZ), k, { fov: 48 }, HY());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(tF, 'chirp', { gain: 1.0, dur: 2.0 }); cue(tF + 0.1, 'pop'); cue(tF + 0.4, 'pop'); cue(tF + 0.7, 'pop'); }

  // ── S10 · "and the entire restaurant is full of birds." ──
  { const st = cut(9), tR = Wd('restaurant', 9);
    add({ id: 'S10', at: st, note: 'wide crane: birds everywhere under the string lights, diners ducking, waiter arms up', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her, P.waiter, ...diners()); const k = eio(clamp(lt / d));
      youAt({ mood: 'shock', armL: [170, 25], armR: [170, 25] }); herAt({ mood: 'shock', armL: [150, 30], armR: [150, 30] }); pigInBowl(t);
      dinersAt(t, (i) => ({ mood: 'shock', armL: [160, 30], armR: [160, 30], lean: i % 2 ? 0.2 : -0.2 }));
      waiterAt(t, { mood: 'shock', armL: [170, 30], armR: [170, 30], hop: Math.abs(Math.sin(t * 9)) * 0.12 });
      roomBirds(t, 28, 1);
      shoot(RV(0.6, 1.7, 6.6), RV(-0.3, 3.3, 7.4), RV(0, 1.6, -0.3), RV(0, 1.4, -0.6), k, { fov: 54, aperture: 0.0005 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tR, 'chirp', { gain: 0.9, dur: 2.2 }); cue(tR + 0.3, 'slam', { gain: 0.4 }); }

  // ── S11 · "It's over. You've ruined everything." ──
  { const st = cut(10), tRu = Wd('ruined', 10);
    add({ id: 'S11', at: st, note: 'slow push on your sad face, a pigeon on your head, feathers drifting down; head drops on "ruined"', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d)), dr = eo(clamp((t - tRu) / 0.3));
      youAt({ mood: 'sad', blink: blink(t), nod: 0.25 * dr }); herAt({ mood: 'determined' }); pigInBowl(t);
      onHead(t); feathers(t); roomBirds(t, 10, 1);
      shoot(HY().add(V3(1.45, 0.1, 1.45)), HY().add(V3(1.12, 0.05 - 0.06 * dr, 1.12)), HY().add(V3(0, 0.2, 0)), null, k, { fov: 40, aperture: 0.0016 }, HY());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tRu, 'thud', { gain: 0.6 }); }

  // ── S12 · "Then she smiles and says, 'I'm having a great time!'" ──
  { const st = cut(11), tSm = Wd('smiles', 11), t2 = Wd("I'm", 11) - 0.1, tE = Le(11);
    add({ id: 'S12a', at: st, note: 'two-shot over the table: she looks up at you and smiles; birds soft behind', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d));
      youAt({ mood: 'sad', nod: 0.2 }); herAt({ mood: t > tSm ? 'grin' : 'determined', tilt: t > tSm ? 0.1 : 0, blink: blink(t, 0.9) }); pigInBowl(t); onHead(t); roomBirds(t, 10, 1); feathers(t, 6);
      shoot(RV(-1.7, 1.9, 4.1), RV(-1.35, 1.85, 3.7), RV(0.2, 1.35, TZ), RV(0.4, 1.42, TZ), k, { fov: 44 }, HH());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tSm, 'sparkle', { gain: 0.5 });
    add({ id: 'S12b', at: t2, note: 'her close-up, sweet and polite: speech bubble', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d));
      youAt({ mood: 'sad' }); herAt({ mood: 'grin', talk: t < tE ? talk(t) : 0, tilt: 0.1, blink: blink(t, 0.2) }); pigInBowl(t);
      shoot(HH().add(V3(-1.15, -0.1, 1.35)), HH().add(V3(-0.98, -0.05, 1.12)), HH().add(V3(0, 0.12, 0)), null, k, { fov: 40, aperture: 0.0016 }, HH());
      blit(); bubble("I'M HAVING A|GREAT TIME!", P.her, (t - t2 - 0.05) / 0.15);
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); }

  // ── S13 · "And out of her mouth comes… an ostrich." ──
  { const st = cut(12), tC = Wd('comes', 12), tO = Wd('ostrich', 12);
    add({ id: 'S13', at: st, note: 'tense push on her mouth (it wobbles); an ostrich bursts out and lands by the table; pull way back', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); pigInBowl(t);
      const pre = t < tO - 0.05, wob = t > tC ? Math.abs(Math.sin(t * 16)) * 0.35 : 0;
      youAt({ mood: pre ? 'worried' : 'shock', armL: pre ? [65, 6] : [150, 30], armR: pre ? [65, 6] : [150, 30], lean: pre ? 0.1 : -0.15 });
      herAt({ mood: pre ? 'worried' : 'shock', talk: pre ? wob : 1, lean: pre ? 0 : -0.1 });
      const g = clamp((t - tO + 0.05) / 0.55);
      if (!pre) {
        OST.group.visible = true; const e = eo(g), m = P.her.mouth(), dst = RV(0.25, 0, -0.8);
        OST.group.scale.setScalar(lerp(0.06, 1.2, eob(g)));
        OST.group.position.set(lerp(m.x, dst.x, e), lerp(m.y - 0.1, dst.y, e) + Math.sin(g * Math.PI) * 0.6, lerp(m.z, dst.z, e));
        OST.group.rotation.y = -0.3; OST.set({ flap: g < 1 ? 1 : 0.2, phase: t * 12, bob: Math.sin(t * 5) * 0.3, blink: blink(t, 0.5) });
      }
      const kp = eio(clamp((t - st) / (tO - st))), kb = eo(clamp((t - tO) / 0.7));
      const pin = mix(HH().add(V3(-1.3, 0, 1.3)), HH().add(V3(-0.92, 0, 0.92)), kp), out = RV(0, 1.85, 5.0);
      shoot(pin.clone().lerp(out, kb), pin.clone().lerp(out, kb), HH().add(V3(0, 0.1, 0)).lerp(RV(0, 1.65, 0.1), kb), null, 1, { fov: lerp(40, 52, kb), aperture: lerp(0.0016, 0.0004, kb) }, HH().lerp(RV(0.1, 1.5, 0.2), kb));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tC, 'heartbeat', { gain: 0.7 }); cue(tC + 0.6, 'heartbeat', { gain: 0.7 }); cue(tO, 'pop', { gain: 1.0 }); cue(tO + 0.15, 'slam', { gain: 0.9 }); cue(tO + 0.35, 'boing', { gain: 0.6 }); }

  // ── S14 · "Every lie is a bird. Even hers." ──
  { const st = cut(13), t2 = Wd('Even', 13) - 0.06;
    const ost = (t) => { OST.group.visible = true; OST.group.scale.setScalar(1.2); OST.group.position.copy(RV(0.25, 0, -0.8)); OST.group.rotation.y = -0.3; OST.set({ bob: Math.sin(t * 3) * 0.4, look: Math.sin(t * 1.7) * 0.4, blink: blink(t, 0.5), flap: 0.1, phase: t * 4 }); };
    add({ id: 'S14a', at: st, note: 'orbit: the ostrich stands by the table blinking; you stare at her, she looks guilty', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eio(clamp(lt / d)); pigInBowl(t); ost(t); onHead(t);
      youAt({ mood: 'shock', blink: blink(t, 1) }); herAt({ mood: 'worried', tilt: -0.1, blink: blink(t, 2) });
      shoot(RV(-1.7, 1.95, 4.7), RV(1.0, 1.95, 4.7), RV(0.1, 1.6, 0.2), null, k, { fov: 50, aperture: 0.0005 }, RV(0, 1.5, 0.4));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(Wd('bird', 13), 'chirp', { gain: 0.5 });
    add({ id: 'S14b', at: t2, note: 'close two-shot: you crack up laughing, she grins sheepishly, the ostrich head pokes in between', draw(lt, d, t, blit) {
      base(t); only(P.you, P.her); const k = eo(clamp(lt / d)); pigInBowl(t); ost(t); onHead(t);
      const lo = t > t2 + 0.35;
      youAt({ mood: lo ? 'laugh' : 'shock', lean: lo ? -0.08 + Math.sin(t * 9) * 0.04 : 0, hop: lo ? Math.abs(Math.sin(t * 9)) * 0.03 : 0 });
      herAt({ mood: lo ? 'laugh' : 'grin', tilt: 0.12, lean: lo ? -0.06 + Math.sin(t * 9 + 1) * 0.04 : 0 });
      OST.neck.rotation.x = 0.7; OST.neck2.rotation.x = 0.2;
      shoot(RV(0.05, 1.85, 4.4), RV(0.05, 1.8, 3.95), RV(0.05, 1.62, 0.3), null, k, { fov: 50 }, RV(0, 1.5, TZ));
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); cue(t2 + 0.35, 'boing', { gain: 0.5 }); cue(t2 + 0.4, 'sparkle', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
