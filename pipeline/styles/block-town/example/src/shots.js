// IN THIS TOWN, EVERY LIE TURNS INTO A BIRD: Block Town test (code-built blocky toy-game look).
// One map (a studded toy street, Max's house on the left at x -9 z 0, the town hall on the right at x 13 z -17).
// cut(i) = just before line i, Wd('word', i) = when that word is said. Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, Bird, town, puffs, bx } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);

const LOOK = {
  max: { shirt: '#FF8C42', pants: '#2E4E8A', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', belt: '#3A2A22' },
  mom: { shirt: '#E05A8A', pants: '#3A3A55', skin: '#E8B48A', hair: 'bun', hairCol: '#4A2A18' },
  mayor: { shirt: '#2A2638', pants: '#2A2638', skin: '#F2D0B0', hair: 'none', tie: '#D8343F', sash: '#F2C230', hat: 'tophat', hatCol: '#1E1B28', band: '#F2C230', glasses: 1 },
  bob: { shirt: '#4FB04A', pants: '#5A4632', skin: '#D9A07A', hair: 'short', hairCol: '#2A1A10', hat: 'cap', hatCol: '#D8343F' },
  pat: { shirt: '#8A5FB3', pants: '#2E3A55', skin: '#F6C945', hair: 'long', hairCol: '#F2C230' },
  gus: { shirt: '#3C7BE0', pants: '#5A5D66', skin: '#B97A55', hair: 'short', hairCol: '#141418' },
  dale: { shirt: '#F2C230', pants: '#2E9A6A', skin: '#F2D0B0', hair: 'short', hairCol: '#B5553C', hat: 'cap', hatCol: '#2E4E8A' },
};

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(38);
  const LK = { bloom: 0.16, aperture: 0.0009, maxblur: 0.006, sat: 1.18, exposure: 1.06 };
  const shoot = (from, to, at, at2, k, look = {}, focusAt) => {
    const fov = look.fov || 38; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    E.render(TW.scene, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the map + cast ─────────────────────────────────────────────
  const TW = town(E), sc = TW.scene;
  const P = {}; Object.keys(LOOK).forEach((k) => { P[k] = new Blocky(LOOK[k], { u: k === 'max' ? 0.27 : k === 'mayor' ? 0.37 : 0.34 }); sc.add(P[k].group); });
  const extras = [0, 1, 2, 3, 4, 5].map((i) => { const b = new Blocky({ shirt: ['#2E9A6A', '#FFB25A', '#7FC8E8', '#D8343F', '#B98ACF', '#F2C230'][i], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: ['#F6C945', '#E8B48A', '#B97A55', '#F2D0B0'][i % 4], hair: ['short', 'long', 'bun', 'short', 'long', 'short'][i], hairCol: ['#2A1A10', '#F2C230', '#6B3E1E', '#141418', '#B5553C', '#D9D9E2'][i], hat: i === 3 ? 'cap' : null, hatCol: '#2E4E8A', glasses: i === 5 }, { u: 0.33 }); sc.add(b.group); return b; });
  const crowd = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const b = new Blocky({ shirt: ['#3C7BE0', '#E05A8A', '#4FB04A', '#FF8C42', '#8A5FB3', '#F2C230', '#7FC8E8', '#D8343F'][i], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: ['#F6C945', '#E8B48A', '#B97A55', '#F2D0B0'][i % 4], hair: ['short', 'long', 'bun', 'short'][i % 4], hairCol: ['#2A1A10', '#F2C230', '#6B3E1E', '#141418'][i % 4], hat: i % 3 === 0 ? 'cap' : null, hatCol: '#2E4E8A' }, { u: 0.32 }); sc.add(b.group); return b; });
  const ALL = [...Object.values(P), ...extras, ...crowd];
  const only = (...keep) => ALL.forEach((b) => (b.group.visible = keep.includes(b)));

  // props
  const cake = new THREE.Group(); bx(0.42, 0.22, 0.42, '#7A4A2E', 0, 0.11, 0, cake); bx(0.44, 0.08, 0.44, '#7FD36A', 0, 0.26, 0, cake); bx(0.06, 0.16, 0.06, '#FFFFFF', 0.08, 0.38, 0, cake); bx(0.5, 0.04, 0.5, '#E5E7EE', 0, 0.0, 0, cake); sc.add(cake);
  const fish = new THREE.Group(); bx(0.16, 0.08, 0.06, '#FF8C42', 0, 0, 0, fish, 0.02); bx(0.06, 0.1, 0.04, '#FF8C42', -0.1, 0, 0, fish, 0.015); P.dale.hand.add(fish);
  const brush = new THREE.Group(); bx(0.04, 0.32, 0.04, '#3C9AE0', 0, 0, 0, brush, 0.015); bx(0.05, 0.08, 0.06, '#FFFFFF', 0, 0.16, 0.03, brush, 0.01); P.max.hand.add(brush);
  const broc = new THREE.Group(); bx(0.07, 0.22, 0.07, '#7FC860', 0, 0, 0, broc, 0.015); [[0, 0.17, 0], [0.08, 0.13, 0.04], [-0.08, 0.13, -0.03], [0.02, 0.13, -0.08]].forEach(([x, y, z]) => bx(0.13, 0.13, 0.13, '#2E8A3A', x, y, z, broc, 0.015)); P.max.hand.add(broc);
  const page = new THREE.Group(); bx(0.26, 0.34, 0.03, '#FFFFFF', 0, 0, 0, page, 0.015); P.max.hand.add(page);
  const hold = (o) => [fish, brush, broc, page].forEach((p) => (p.visible = p === o));

  // birds: a pop pool, the birds that bury Max's house, the giant
  const pool = (kind, n, s) => Array.from({ length: n }, () => { const b = new Bird(kind, s); b.group.visible = false; sc.add(b.group); return b; });
  const SP = pool('sparrow', 12, 0.2), PG = pool('pigeon', 4, 0.32), GIANT = pool('giant', 1, 1)[0];
  const hideAll = () => [...SP, ...PG, GIANT].forEach((b) => (b.group.visible = false));
  /** bird flies out of mouth m along dir; age < 0 = not born yet */
  const flyOut = (b, m, dir, age, t, { dist = 1.4, rise = 0.7, s = 0.2, grow = 0.18 } = {}) => {
    if (age < 0) { b.group.visible = false; return; }
    b.group.visible = true; const k = eo(clamp(age / 1.1)), d = dir.clone().normalize();
    b.group.position.copy(m).addScaledVector(d, dist * 0.6 * k + 0.05).add(V3(0, rise * 0.5 * k + Math.sin(age * 6) * 0.04, 0));
    b.group.scale.setScalar(s * eob(clamp(age / grow)) + 1e-3);
    b.group.rotation.set(-0.25, Math.atan2(d.x, d.z), 0); b.set({ phase: t * 34, amp: 1 });
  };
  const houseX = -9, roofY = (lz) => 5.0 - 1.8 * (Math.abs(lz) / 2.4);
  const perched = [];
  for (let i = 0; i < 54; i++) { const lz = 0.25 + rnd(i) * 2.0, lx = -2.5 + rnd(i * 3.1) * 5.0; perched.push([houseX + lz, roofY(lz) + lz * 0.02, -lx, i % 7 === 3 ? 'p' : 's']); }
  [-1.6, 1.6].forEach((lx, j) => { for (let i = 0; i < 5; i++) perched.push([houseX + 2.2, 1.42, -(lx - 0.5 + i * 0.25), (i + j) % 3 ? 's' : 'p']); });
  for (let i = 0; i < 22; i++) perched.push([-6.7 + rnd(i * 5.3) * 1.6, 0.0, -2.2 + rnd(i * 7.7) * 4.4, i % 4 ? 's' : 'p']);
  const perchBirds = perched.map(([x, y, z, k], i) => { const b = new Bird(k === 'p' ? 'pigeon' : 'sparrow', k === 'p' ? 0.3 : 0.2); b.group.position.set(x, y + (k === 'p' ? 0.2 : 0.14), z); b.group.rotation.y = Math.PI / 2 + (rnd(i * 9) - 0.5) * 1.4; b.group.visible = false; sc.add(b.group); return b; });
  const onHead = new Bird('pigeon', 0.26); onHead.group.visible = false; sc.add(onHead.group);
  const showPerched = (on, t = 0) => perchBirds.forEach((b, i) => { b.group.visible = on; if (on) b.set({ phase: 0, amp: 0, peck: Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.5 }); });
  const POOF = puffs(sc, 130);
  const pfList = perched.map(([x, y, z, k]) => [x, y + 0.2, z, k === 'p' ? 0.35 : 0.25]);

  // 2D overlays: chat bubble over a head (the toy-game look) + a big pill
  const proj = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const bubble = (text, who, k = 1, dy = 0.42) => {
    if (k <= 0) return; const [hx, hy] = proj(who.headPos().add(V3(0, dy, 0)));
    ctx.save(); ctx.font = '900 58px Inter'; ctx.letterSpacing = '0px'; const lines = text.split('|'), w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 76, h = lines.length * 66 + 44;
    const x = clamp(hx, w / 2 + 30, 1050 - w / 2), y = clamp(hy - h / 2 - 40, 230 + h / 2, 1170 - h / 2), s = eob(clamp(k));
    ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(-w / 2 + 6, -h / 2 + 10, w, h, 30); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#141418'; ctx.lineWidth = 7; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 30); ctx.fill(); ctx.stroke();
    const tx = clamp(hx - x, -w / 2 + 44, w / 2 - 44); ctx.beginPath(); ctx.moveTo(tx - 22, h / 2 - 5); ctx.lineTo(tx, h / 2 + 34); ctx.lineTo(tx + 22, h / 2 - 5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - 22, h / 2); ctx.lineTo(tx, h / 2 + 34); ctx.lineTo(tx + 22, h / 2); ctx.stroke();
    ctx.fillStyle = '#141418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, 0, -h / 2 + 56 + i * 66));
    ctx.restore();
  };
  const pill = (text, k, y = 260) => { if (k <= 0) return; ctx.save(); ctx.font = '900 84px Inter'; ctx.letterSpacing = '0px'; const w = ctx.measureText(text).width + 96; ctx.translate(540, y); ctx.scale(eob(clamp(k)), eob(clamp(k))); ctx.fillStyle = '#FFD43B'; ctx.strokeStyle = '#141418'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -62, w, 124, 62); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); };
  const base = () => { hideAll(); showPerched(false); onHead.group.visible = false; cake.visible = false; hold(null); POOF.draw([], 0); };

  // ── S01 · HOOK: a bird bursts out of Bob's mouth (frame 0 = cover) ──
  { const end = 1.55;
    add({ id: 'S01', at: 0, note: 'close-up: Bob fibs, a sparrow bursts out of his mouth', draw(lt, d, t, blit) {
      base(); only(P.bob); const k = eo(clamp(lt / d));
      P.bob.at(-4.2, 0.16, 6).yaw(Math.PI / 2).set({ mood: lt < 0.5 ? 'grin' : 'shock', talk: lt < 0.45 ? talk(t) : 0.2, armL: [10, 6], armR: [10, 6] });
      flyOut(SP[0], P.bob.mouth(), V3(0.7, 0.45, -0.6), lt + 0.6, t, { dist: 0.75, rise: 0.35, s: 0.3 });
      flyOut(SP[1], P.bob.mouth(), V3(0.5, 0.5, 0.9), lt - 0.75, t, { dist: 0.7, rise: 0.4, s: 0.26 });
      shoot(V3(-1.1, 1.5, 6.2), V3(-1.7, 1.55, 6.1), V3(-4.2, 1.9, 6), V3(-4.2, 1.85, 6), k, { fov: 44 }, V3(-4.2, 1.5, 6));
      blit(); bubble('I LOVE YOUR|SWEATER!', P.bob, (lt - 0.8) / 0.15);
    } });
    cue(0.02, 'chirp', { gain: 0.8 }); cue(0.77, 'pop', { gain: 0.7 }); cue(0.8, 'chirp', { gain: 0.6 });
    add({ id: 'S01b', at: end, note: 'crane up the toy street, birds flying over the roofs', draw(lt, d, t, blit) {
      base(); only(...extras); const k = eio(clamp(lt / d));
      extras.forEach((b, i) => { const s = i % 2 ? 1 : -1; b.at(s * (1.2 + (i % 3) * 0.6), 0, 6 - i * 3 - lt * 1.2 * s).yaw(s > 0 ? Math.PI : 0).set({ walk: 1, phase: t * 8 + i, mood: i % 3 ? 'happy' : 'grin' }); });
      [...SP.slice(0, 8), ...PG.slice(0, 2)].forEach((b, i) => { b.group.visible = true; const a = t * 0.7 + i * 0.8; b.group.position.set(Math.sin(a) * 2.5 + (i % 3 - 1) * 1.5, 3.2 + (i % 4) * 0.7 + Math.sin(t * 2 + i) * 0.3, -i * 2.2 + 5 + Math.cos(a) * 2); b.group.rotation.set(0, a + Math.PI / 2, 0.2); b.group.scale.setScalar(i >= 8 ? 0.45 : 0.32); b.set({ phase: t * 30 + i, amp: 1 }); });
      shoot(V3(0.5, 1.6, 15), V3(0.0, 5.5, 13), V3(0, 2.8, -4), V3(0, 3.0, -10), k, { fov: 56 });
      blit();
    } });
    cue(end, 'whoosh', { gain: 0.6 }); cue(end + 0.4, 'chirp', { gain: 0.5 }); }

  // ── S02 · "A tiny fib? A sparrow flies right out of your mouth." ──
  { const st = cut(1), tSp = Wd('sparrow', 1);
    add({ id: 'S02', at: st, note: 'Pat says the ugly cake is delicious; a sparrow pops out', draw(lt, d, t, blit) {
      base(); only(P.pat, P.gus); cake.visible = true; const k = eio(clamp(lt / d));
      P.gus.at(-4.1, 0.16, 4.3).yaw(2.3).set({ mood: 'grin', armL: [70, 0], armR: [70, 0], blink: blink(t) });
      cake.position.set(-3.75, 1.02, 3.75);
      P.pat.at(-4.2, 0.16, 2.8).yaw(0.85).set({ mood: t < tSp ? 'grin' : 'shock', talk: t < tSp - 0.3 && t > st + 0.2 ? talk(t) : 0, armL: t > tSp ? [120, 10] : [8, 4], blink: blink(t, 1) });
      flyOut(SP[0], P.pat.mouth(), V3(0.8, 0.5, -0.3), t - tSp + 0.05, t, { dist: 0.8, rise: 0.4, s: 0.26 });
      shoot(V3(-0.6, 1.45, 3.4), V3(-1.6, 1.6, 3.0), V3(-4.1, 1.25, 3.5), V3(-4.2, 1.7, 2.9), k, { fov: 44 }, V3(-4.2, 1.5, 3.2));
      blit(); bubble("IT'S|DELICIOUS!", P.pat, (t - st - 0.25) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tSp, 'pop'); cue(tSp + 0.05, 'chirp', { gain: 0.7 }); }

  // ── S03 · "A big lie? That's a pigeon." ──
  { const st = cut(2), tP = Wd('pigeon', 2);
    add({ id: 'S03', at: st, note: 'Dale holds a tiny fish: "I caught a shark!" a fat pigeon bursts out', draw(lt, d, t, blit) {
      base(); only(P.dale); hold(fish); const k = eo(clamp(lt / d));
      P.dale.at(4.3, 0.16, 8).yaw(-Math.PI / 2).set({ mood: t < tP ? 'smug' : 'shock', talk: t < tP - 0.2 ? talk(t) : 0, armR: [80, 0], armL: [20, 30] });
      flyOut(PG[0], P.dale.mouth(), V3(-0.4, 0.8, 0.6), t - tP + 0.03, t, { dist: 0.8, rise: 0.4, s: 0.42, grow: 0.22 });
      shoot(V3(1.0, 1.4, 9.2), V3(2.3, 1.55, 8.5), V3(4.3, 1.45, 8), V3(4.2, 1.75, 7.9), k, {}, V3(4.3, 1.5, 8));
      blit(); bubble('I CAUGHT|A SHARK!', P.dale, (t - st - 0.1) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tP, 'boing', { gain: 0.8 }); }

  // ── S04 · "So everybody here tells the truth." ──
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'dolly back down the clean street: everyone smiling, no birds', draw(lt, d, t, blit) {
      base(); const ppl = [...extras, ...crowd.slice(0, 4)]; only(...ppl); const k = eio(clamp(lt / d));
      ppl.forEach((b, i) => { const s = i % 2 ? 1 : -1; b.at(s * (0.9 + (i % 3) * 0.7), 0, 3 - i * 1.6 + lt * 0.8 * s).yaw(s > 0 ? 0 : Math.PI).set({ walk: 1, phase: t * 8 + i * 2, mood: i % 2 ? 'grin' : 'happy', armR: i === 3 ? [150, 20] : [0, 0], blink: blink(t, i) }); });
      shoot(V3(0.3, 1.9, 5), V3(0.0, 2.3, 9), V3(0, 1.3, -6), V3(0, 1.5, -8), k, { fov: 54 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(Wd('truth', 3), 'sparkle', { gain: 0.5 }); }

  const MX = V3(-6.0, 0, 0.6), MOM = V3(-6.1, 0, -0.35);
  const maxAt = (yaw = Math.PI / 2) => P.max.at(MX.x, 0, MX.z).yaw(yaw);
  const momSet = (t, mood, o = {}) => P.mom.at(MOM.x, MOM.y, MOM.z).yaw(Math.PI / 2 - 0.55).set({ mood, armL: [0, 35], armR: [0, 35], blink: blink(t, 2), ...o });
  const headBird = (t, yaw) => { onHead.group.visible = true; onHead.group.position.copy(P.max.headPos()).add(V3(0, 0.3, 0)); onHead.group.rotation.y = yaw; onHead.set({ amp: 0, peck: Math.max(0, Math.sin(t * 4)) * 0.6 }); };

  // ── S05 · "Except Max." ──
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'fast push-in on Max, smug', draw(lt, d, t, blit) {
      base(); only(P.max); const k = eo(clamp(lt / d)); maxAt().set({ mood: 'smug', armL: [0, 10], armR: [0, 10], tilt: 0.1 });
      shoot(V3(-2.6, 1.3, 1.6), V3(-4.3, 1.22, 0.85), V3(-6.0, 1.15, 0.6), null, k, {}, V3(-6, 1.2, 0.6));
      blit(); pill('MAX', (lt - 0.1) / 0.15, 330);
    } });
    cue(st, 'whoosh', { gain: 0.7 }); cue(st + 0.1, 'tock'); }

  // ── S06 · "I did my homework!" … "Sparrow." ──
  { const st = cut(5), tS = L(6);
    add({ id: 'S06', at: st, note: 'Max lies about homework (blank page); a sparrow flies out; mom unimpressed', draw(lt, d, t, blit) {
      base(); only(P.max, P.mom); hold(page); const k = eio(clamp(lt / d));
      maxAt(Math.PI / 2 + 0.5).set({ mood: 'grin', talk: t < tS - 0.15 ? talk(t) : 0, armR: [75, 0], blink: blink(t) });
      momSet(t, t < tS ? 'happy' : 'determined');
      flyOut(SP[0], P.max.mouth(), V3(0.5, 0.8, 0.5), t - tS + 0.05, t, { dist: 0.7, rise: 0.4, s: 0.24 });
      shoot(V3(-1.2, 1.3, 0.3), V3(-1.9, 1.25, 0.2), V3(-6.0, 1.0, 0.12), V3(-6.0, 1.1, 0.12), k, { fov: 40 }, V3(-6, 1.1, 0.12));
      blit(); bubble('I DID MY|HOMEWORK!', P.max, (t - st - 0.05) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tS, 'pop'); cue(tS + 0.03, 'chirp', { gain: 0.7 }); }

  // ── S07 · "I brushed my teeth!" … "Two sparrows." ──
  { const st = cut(7), tS = L(8);
    add({ id: 'S07', at: st, note: 'Max waves a dry toothbrush; two sparrows pop out', draw(lt, d, t, blit) {
      base(); only(P.max, P.mom); hold(brush); const k = eio(clamp(lt / d));
      maxAt(Math.PI / 2 + 0.25).set({ mood: 'grin', talk: t < tS - 0.15 ? talk(t) : 0.1, armR: [110, 0], blink: blink(t, 0.5) });
      momSet(t, 'determined');
      flyOut(SP[1], P.max.mouth(), V3(0.5, 0.8, 0.6), t - tS + 0.02, t, { dist: 0.7, rise: 0.4, s: 0.24 });
      flyOut(SP[2], P.max.mouth(), V3(0.5, 0.8, -0.7), t - tS - 0.22, t, { dist: 0.7, rise: 0.5, s: 0.24 });
      shoot(V3(-3.6, 0.6, 1.9), V3(-4.1, 0.75, 1.4), V3(-6.0, 1.3, 0.4), null, k, {}, V3(-6, 1.2, 0.6));
      blit(); bubble('I BRUSHED|MY TEETH!', P.max, (t - st - 0.05) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tS, 'pop'); cue(tS + 0.24, 'pop'); cue(tS + 0.1, 'chirp', { gain: 0.7 }); }

  // ── S08 · "I love broccoli!" … "Pigeon." ──
  { const st = cut(9), tP = L(10);
    add({ id: 'S08', at: st, note: 'Max holds broccoli with a fake grin; a fat pigeon bursts out; mom shocked', draw(lt, d, t, blit) {
      base(); only(P.max, P.mom); hold(broc); const k = eo(clamp(lt / d));
      maxAt(Math.PI / 2 - 0.15).set({ mood: t < tP ? 'grin' : 'shock', talk: t < tP - 0.2 ? talk(t) : 0, armR: [95, 10], armL: [60, 20] });
      momSet(t, t < tP ? 'determined' : 'shock');
      flyOut(PG[0], P.max.mouth(), V3(0.4, 0.9, -0.5), t - tP + 0.03, t, { dist: 0.6, rise: 0.35, s: 0.36, grow: 0.22 });
      shoot(V3(-4.0, 1.25, 1.4), V3(-4.6, 1.2, 0.95), V3(-6.0, 1.25, 0.5), V3(-6.0, 1.4, 0.5), k, {}, V3(-6, 1.2, 0.6));
      blit(); bubble('I LOVE|BROCCOLI!', P.max, (t - st - 0.05) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tP, 'boing', { gain: 0.9 }); }

  // ── S09 · "By Friday, Max's whole house is buried in birds," ──
  { const st = cut(11), tB = Wd('buried', 11);
    add({ id: 'S09', at: st, note: 'crane up: the house covered in birds, Max tiny in the yard with a pigeon on his head', draw(lt, d, t, blit) {
      base(); only(P.max); const k = eio(clamp(lt / d)); showPerched(true, t);
      maxAt().set({ mood: 'sad', blink: blink(t) }); headBird(t, Math.PI / 2);
      [SP[3], SP[4], SP[5], PG[1]].forEach((b, i) => { b.group.visible = true; const a = clamp((t - st - 0.3 * i) / 2.2); b.group.position.set(lerp(2 + i, -8.4 + i * 0.4, eo(a)), lerp(7, 5.4, eo(a)), lerp(-6 + i * 2, -1 + i * 0.8, a)); b.group.rotation.y = -Math.PI / 2 - 0.4; b.group.scale.setScalar(i === 3 ? 0.3 : 0.2); b.set({ phase: t * 30 + i, amp: a < 1 ? 1 : 0 }); });
      shoot(V3(-1.2, 1.6, 6.5), V3(1.2, 5.2, 5.0), V3(-8.0, 2.4, 0.2), V3(-8.4, 3.0, 0), k);
      blit(); pill('FRIDAY', (t - st - 0.1) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(tB, 'chirp', { gain: 0.9, dur: 2.0 }); }

  // ── S10 · "and the whole street is laughing at him." ──
  { const st = cut(12);
    add({ id: 'S10', at: st, note: 'pan across the neighbours laughing and pointing at Max\'s house', draw(lt, d, t, blit) {
      base(); only(...extras.slice(0, 5)); const k = eio(clamp(lt / d)); showPerched(true, t);
      extras.slice(0, 5).forEach((b, i) => { b.at(3.9 + (i % 2) * 0.6, 0.16, 3.2 - i * 1.4).yaw(-Math.PI / 2 + (i - 2) * 0.12).set({ mood: 'laugh', hop: Math.abs(Math.sin(t * 9 + i)) * 0.06, armR: i % 2 ? [90, 0] : [20, 10], armL: i % 2 ? [10, 10] : [120, 20], lean: -0.1 + Math.sin(t * 9 + i) * 0.05 }); });
      shoot(V3(-2.8, 1.7, 3.4), V3(-2.8, 1.6, 0.2), V3(4.2, 1.4, 2.4), V3(4.2, 1.4, -1.8), k, { fov: 48 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'boing', { gain: 0.4 }); }

  // ── S11 · "So Max does the scariest thing he can think of." ──
  { const st = cut(13);
    add({ id: 'S11', at: st, note: 'slow push on Max\'s worried face; the bird house soft behind him', draw(lt, d, t, blit) {
      base(); only(P.max); const k = eio(clamp(lt / d)); showPerched(true, t);
      maxAt().set({ mood: 'worried', blink: blink(t), nod: Math.sin(t * 2) * 0.03 }); headBird(t, Math.PI / 2 + 0.6);
      const sh = Math.sin(t * 40) * 0.004;
      shoot(V3(-3.7, 1.3 + sh, 1.0), V3(-4.65, 1.27, 0.75), V3(-6.0, 1.35, 0.6), null, k, { aperture: 0.002, maxblur: 0.01 }, V3(-6, 1.3, 0.6));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.3, 'heartbeat', { gain: 0.6 }); cue(st + 1.1, 'heartbeat', { gain: 0.6 }); }

  // ── S12 · "He tells the truth." "I lied. About everything." ──
  { const st = cut(14), tL = Wd('lied', 15), tE = Le(15);
    add({ id: 'S12', at: st, note: 'low angle: Max shouts the truth, arms wide; the birds all look up', draw(lt, d, t, blit) {
      base(); only(P.max); const k = eio(clamp(lt / d)); showPerched(true, t);
      const on = t > tL - 0.1;
      maxAt().set({ mood: 'determined', talk: on && t < tE ? talk(t) : 0, armL: on ? [40, 70] : [0, 5], armR: on ? [40, 70] : [0, 5] });
      perchBirds.forEach((b) => b.set({ amp: 0, peck: on ? -0.35 : 0 }));
      shoot(V3(-3.2, 0.5, -1.0), V3(-3.4, 0.6, 0.6), V3(-6.1, 1.55, 0.3), V3(-6.3, 1.9, 0.6), k, { fov: 46 });
      blit(); bubble('I LIED.|ABOUT EVERYTHING.', P.max, (t - tL + 0.1) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tL, 'ding', { gain: 0.9 }); }

  // ── S13 · "And poof! Every bird is gone." ──
  { const st = cut(16), tP = Wd('poof', 16);
    add({ id: 'S13', at: st, note: 'POOF: every bird vanishes in a burst of white cubes; Max jumps for joy', draw(lt, d, t, blit) {
      base(); only(P.max); const k = eio(clamp(lt / d));
      if (t < tP) showPerched(true, t);
      POOF.draw(pfList, (t - tP) / 0.9);
      maxAt(Math.PI / 2 + 0.3).set({ mood: t < tP ? 'worried' : 'laugh', hop: t > tP ? Math.abs(Math.sin((t - tP) * 7)) * 0.35 : 0, armL: t > tP ? [160, 20] : [0, 5], armR: t > tP ? [160, 20] : [0, 5] });
      shoot(V3(-0.6, 2.2, 5.6), V3(-1.4, 2.8, 4.4), V3(-7.8, 1.9, 0.0), null, k, { fov: 50 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tP, 'thud', { gain: 0.9 }); cue(tP + 0.02, 'sparkle', { gain: 0.9 }); }

  const crowdAt = (t, f) => crowd.forEach((b, i) => b.at(1.6 + (i % 4) * 0.9, 0, -14.6 - Math.floor(i / 4) * 1.4 - (i % 2) * 0.4).yaw(Math.PI / 2 - 0.25 + (i % 3) * 0.2).set(f(i)));

  // ── S14 · "Well, almost every bird." ──
  { const st = cut(17);
    add({ id: 'S14', at: st, note: 'Max freezes; whip-pan across the street to the town hall', draw(lt, d, t, blit) {
      base(); only(P.max, P.mayor, ...crowd); const wp = eio(seg(lt, 0.35, 0.95));
      maxAt().set({ mood: 'worried' }); P.max.face2(8, -17);
      crowdAt(t, (i) => ({ mood: 'happy', blink: blink(t, i) }));
      P.mayor.at(7.3, 0, -17).yaw(-Math.PI / 2).set({ mood: 'smug', talk: talk(t) });
      shoot(V3(-4.2, 1.6, 2.2), V3(-4.0, 2.0, 1.8), V3(-6.0, 1.3, 0.6), V3(8.0, 3.4, -17), wp, { aperture: 0.0006 });
      blit();
    } });
    cue(st + 0.4, 'whoosh', { gain: 0.9 }); }

  // ── S15 · "Because across the street, the mayor is giving a speech." ──
  { const st = cut(18);
    add({ id: 'S15', at: st, note: 'push in over the crowd to the mayor at his podium', draw(lt, d, t, blit) {
      base(); only(P.mayor, ...crowd); const k = eio(clamp(lt / d));
      crowdAt(t, (i) => ({ mood: i % 3 ? 'happy' : 'grin', blink: blink(t, i), armR: i === 2 ? [150, 10] : [0, 0] }));
      P.mayor.at(7.3, 0, -17).yaw(-Math.PI / 2).set({ mood: 'smug', talk: talk(t), armR: [60 + Math.sin(t * 3) * 25, 20], blink: blink(t) });
      shoot(V3(-2.5, 3.6, -10.5), V3(1.6, 2.9, -14.2), V3(7.5, 2.8, -17), V3(7.3, 2.0, -17), k, { fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(Wd('mayor', 18), 'ding', { gain: 0.5 }); }

  // ── S16 · "Our town has no liars!" ──
  { const st = cut(19);
    add({ id: 'S16', at: st, note: 'mayor close-up, arms up, proud', draw(lt, d, t, blit) {
      base(); only(P.mayor); const k = eo(clamp(lt / d));
      P.mayor.at(7.3, 0, -17).yaw(-Math.PI / 2).set({ mood: 'smug', talk: talk(t), armL: [150, 25], armR: [150, 25] });
      shoot(V3(4.4, 1.5, -15.6), V3(5.1, 1.6, -16.3), V3(7.3, 2.0, -17), null, k, {}, V3(7.3, 1.7, -17));
      blit(); bubble('OUR TOWN HAS|NO LIARS!', P.mayor, (lt - 0.05) / 0.15, 0.7);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── S17 · "And out comes the biggest bird anyone has ever seen." ──
  { const st = cut(20), tO = Wd('out', 20), tBig = Wd('biggest', 20);
    add({ id: 'S17', at: st, note: 'a giant pigeon erupts from the mayor\'s mouth and towers over the town hall; pull way back', draw(lt, d, t, blit) {
      base(); only(P.mayor, ...crowd); const k = eio(clamp(lt / d)), sh = t > tO + 0.3;
      crowdAt(t, () => ({ mood: sh ? 'shock' : 'happy', lean: sh ? -0.15 : 0, armL: sh ? [140, 30] : [0, 0], armR: sh ? [140, 30] : [0, 0] }));
      P.mayor.at(7.3, 0, -17).yaw(-Math.PI / 2).set({ mood: 'shock', armL: [150, 25], armR: [150, 25] });
      const g = clamp((t - tO) / (tBig + 0.9 - tO)), m = P.mayor.mouth();
      if (t > tO - 0.05) {
        GIANT.group.visible = true; const e = eo(g); GIANT.group.scale.setScalar(lerp(0.2, 3.6, e));
        GIANT.group.position.set(lerp(m.x - 0.3, 10.5, e), lerp(m.y + 0.2, 6.2, e) + Math.sin(t * 2.4) * 0.3 * g, lerp(m.z, -17, e));
        GIANT.group.rotation.set(0, -Math.PI / 2 + 0.5, 0); GIANT.set({ phase: t * (g < 1 ? 14 : 6), amp: 1 });
      }
      shoot(V3(1.0, 1.9, -14.4), V3(-5.0, 3.0, -14.5), V3(7.3, 2.0, -17), V3(10.0, 6.3, -17), k, { fov: 50, aperture: 0.0003 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tO, 'pop', { gain: 1.0 }); cue(tBig, 'slam', { gain: 0.9 }); cue(tBig + 0.2, 'boing', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
