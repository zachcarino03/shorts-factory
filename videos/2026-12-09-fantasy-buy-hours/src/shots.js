// IN THIS TOWN, YOU CAN BUY AN EXTRA HOUR (Block Town, Stories lane, fantasy).
// Sets: the town street (the hour shop replaces the house at x -9 z 0, front faces +x; the daughter's house at x -9 z 9),
// an open-front office at OF (-40, 0, 30), the shop's back room at BR (-40, 0, -30). Every shot moves the camera.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, Bird, town, puffs, bx, sign, hourJar, streetClock, paperStack, lollipop, room, shopFront } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
/** word time with a fallback (whisper may write "5:59" for "five fifty-nine") */
const W = (w, i, f = 0.5) => { try { return Wd(w, i); } catch (e) { return L(i) + (Le(i) - L(i)) * f; } };

const LOOK = {
  you: { shirt: '#FF8C42', pants: '#2E4E8A', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', tie: '#2E4E8A', belt: '#3A2A22' },
  kid: { shirt: '#F28CB8', pants: '#8A5FB3', skin: '#F6C945', hair: 'long', hairCol: '#6B3E1E' },
  boss: { shirt: '#2A2638', pants: '#2A2638', skin: '#F2D0B0', hair: 'none', tie: '#D8343F', glasses: 1 },
  keeper: { shirt: '#2E9A6A', pants: '#3A3A55', skin: '#B97A55', hair: 'short', hairCol: '#D9D9E2', hat: 'tophat', hatCol: '#5A2E6E', band: '#FFD43B', sash: '#FFD43B', glasses: 1 },
};
const SHIRTS = ['#3C7BE0', '#E05A8A', '#4FB04A', '#F2C230', '#7FC8E8', '#D8343F', '#B98ACF', '#2E9A6A', '#FFB25A', '#8A5FB3'];
const SKINS = ['#F6C945', '#E8B48A', '#B97A55', '#F2D0B0'];
const HAIRS = ['short', 'long', 'bun', 'short', 'long'], HCOL = ['#2A1A10', '#F2C230', '#6B3E1E', '#141418', '#B5553C'];
const person = (i, u) => new Blocky({ shirt: SHIRTS[i % 10], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: SKINS[i % 4], hair: HAIRS[i % 5], hairCol: HCOL[(i * 3) % 5], hat: i % 4 === 1 ? 'cap' : null, hatCol: '#2E4E8A', glasses: i % 5 === 3 }, { u });

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(38);
  const LK = { bloom: 0.2, aperture: 0.0009, maxblur: 0.006, sat: 1.18, exposure: 1.08 };
  const shoot = (from, to, at, at2, k, look = {}, focusAt) => {
    const fov = look.fov || 38; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    E.render(TW.scene, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the map ───────────────────────────────────────────────
  const TW = town(E), sc = TW.scene;
  TW.houses.filter((h) => h.side < 0 && h.z === 0).forEach((h) => (h.g.visible = false));
  const SHOP = shopFront(); SHOP.position.set(-9, 0, 0); SHOP.rotation.y = Math.PI / 2; sc.add(SHOP);
  const SOLD = SHOP.userData.sold;
  const CLK = streetClock(); CLK.position.set(-4.3, 0.16, -3.4); CLK.rotation.y = Math.PI / 2; sc.add(CLK);
  // party house (x -9 z 9): banner + balloons
  const ban = sign('PARTY AT 6!', 3.2, 0.7, '#F28CB8', '#FFFFFF'); ban.position.set(-6.86, 2.75, 9); ban.rotation.y = Math.PI / 2; sc.add(ban);
  const balloons = new THREE.Group(); ['#FF5A7A', '#FFD43B', '#7FC8E8', '#4FB04A'].forEach((c, i) => { const b = bx(0.42, 0.5, 0.42, c, (i - 1.5) * 0.32, 2.3 + (i % 2) * 0.35, (i % 2) * 0.15, balloons, 0.02); b.rotation.z = (i - 1.5) * 0.15; bx(0.015, 1.6, 0.015, '#FFFFFF', (i - 1.5) * 0.16, 1.2, 0, balloons, 0); }); balloons.position.set(-6.0, 0, 7.6); sc.add(balloons);

  // office set
  const OF = V3(-40, 0, 30);
  const office = room({ w: 7, d: 6, h: 4.6, wall: '#CFE3D8', side: '#BCD6C8', floor: '#9A6B4A' }); office.position.copy(OF); sc.add(office);
  const ow = (o, x, y, z) => { o.position.set(OF.x + x, y, OF.z + z); sc.add(o); return o; };
  const win = new THREE.Group(); bx(2.0, 1.4, 0.08, '#9FD8F2', 0, 0, 0, win, 0.04); bx(2.1, 0.1, 0.14, '#FFFFFF', 0, 0, 0.03, win, 0.01); bx(0.1, 1.4, 0.14, '#FFFFFF', 0, 0, 0.03, win, 0.01); ow(win, -1.7, 2.5, -2.88);
  const wclk = streetClock(0); wclk.scale.setScalar(0.9); ow(wclk, 1.2, 1.9, -3.05); wclk.set(4, 57); wclk.children[0].visible = wclk.children[1].visible = false;
  const pst = sign('WORK HARDER', 1.6, 0.6, '#D8343F', '#FFFFFF'); ow(pst, 2.6, 2.6, -2.86);
  const cab = new THREE.Group(); bx(0.8, 1.4, 0.7, '#8C93A3', 0, 0.7, 0, cab, 0.03); [0.35, 0.8, 1.2].forEach((y) => bx(0.3, 0.06, 0.05, '#E5E7EE', 0, y, 0.37, cab, 0)); ow(cab, -2.9, 0, -2.4);
  const plant = new THREE.Group(); bx(0.4, 0.45, 0.4, '#B5553C', 0, 0.22, 0, plant, 0.02); bx(0.6, 0.6, 0.6, '#4FB04A', 0, 0.75, 0, plant, 0.03); bx(0.35, 0.4, 0.35, '#5FC456', 0.1, 1.15, 0, plant, 0.03); ow(plant, 2.9, 0, -2.3);
  const desk = new THREE.Group(); bx(2.6, 0.12, 1.1, '#B5553C', 0, 0.86, 0, desk, 0.03); [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]].forEach(([x, z]) => bx(0.12, 0.8, 0.12, '#7A4A2E', x, 0.4, z, desk, 0.02)); bx(0.5, 0.36, 0.08, '#2A2638', -0.75, 1.1, -0.3, desk, 0.02); bx(0.6, 0.06, 0.3, '#3A3A44', -0.75, 0.95, 0.0, desk, 0.01); ow(desk, 0, 0, -0.4);
  const mug = new THREE.Group(); bx(0.14, 0.16, 0.14, '#FFFFFF', 0, 0.08, 0, mug, 0.01); bx(0.1, 0.02, 0.1, '#5A3A22', 0, 0.16, 0, mug, 0); sc.add(mug);
  const splash = new THREE.Group(); [[0, 0, 0, 0.09], [0.07, 0.08, 0.02, 0.06], [-0.05, 0.13, 0, 0.05], [0.03, 0.2, -0.02, 0.04]].forEach(([x, y, z, s]) => bx(s, s, s, '#6B3E1E', x, y, z, splash, 0.008)); sc.add(splash);
  const DESK_Y = 0.92, DZ = OF.z - 0.4;
  const stacks = [0, 1, 2, 3, 4].map((i) => { const p = paperStack(5, i + 1, 0.46); p.position.set(OF.x + [-0.6, 0.55, 0.0, -1.05, 1.05][i], DESK_Y, DZ + [0.1, 0.15, 0.3, 0.25, 0.2][i]); sc.add(p); return p; });
  const bigStack = paperStack(16, 9, 0.55); sc.add(bigStack);
  const deskJars = [0, 1, 2].map(() => { const j = hourJar(1.15); sc.add(j); return j; });

  // back room set
  const BR = V3(-40, 0, -30);
  const back = room({ w: 9, d: 7, h: 4.6, wall: '#5A3A6E', side: '#4A2E5E', floor: '#7A4A2E', trim: '#FFD43B' }); back.position.copy(BR); sc.add(back);
  const bw = (o, x, y, z) => { o.position.set(BR.x + x, y, BR.z + z); sc.add(o); return o; };
  const shelfJars = [];
  for (let r = 0; r < 3; r++) { bx(5.4, 0.1, 0.5, '#B5553C', BR.x, 1.25 + r * 0.85, BR.z - 3.2, sc, 0.02); for (let j = 0; j < 11; j++) { const jr = hourJar(1.15, ['#FFC93B', '#FFB25A', '#FFE27A'][(j + r) % 3]); bw(jr, -2.4 + j * 0.48, 1.3 + r * 0.85, -3.2); jr.set({ glow: 0.6 + 0.4 * rnd(j + r * 11), spin: rnd(j * 3 + r) * 6 }); shelfJars.push(jr); } }
  const bsign = sign('HOURS WANTED', 3.0, 0.6, '#FFD43B', '#141418'); bw(bsign, 0, 4.05, -3.38);
  const counter = new THREE.Group(); bx(2.6, 1.0, 0.8, '#B5553C', 0, 0.5, 0, counter, 0.04); bx(2.8, 0.1, 0.95, '#7A4A2E', 0, 1.05, 0, counter, 0.02); bw(counter, 0, 0, -1.9);
  const bucket = new THREE.Group(); bx(0.5, 0.36, 0.4, '#E5E7EE', 0, 0.18, 0, bucket, 0.02); [0, 1, 2, 3, 4, 5].forEach((i) => { const l = lollipop(['#FF5A7A', '#7FC8E8', '#FFD43B', '#4FB04A', '#B98ACF', '#FF8C42'][i], 0.9); l.position.set(-0.15 + (i % 3) * 0.15, 0.2, -0.08 + Math.floor(i / 3) * 0.14); l.rotation.z = (i - 2.5) * 0.12; bucket.add(l); }); bw(bucket, 0.95, 1.1, -1.9);
  const fillJar = hourJar(1.25); bw(fillJar, -0.3, 1.1, -1.75);
  const pop = lollipop('#FF5A7A', 1.0); sc.add(pop);
  const dframe = new THREE.Group(); bx(0.12, 2.6, 0.2, '#3A2A22', 0, 1.3, -0.65, dframe, 0.02); bx(0.12, 2.6, 0.2, '#3A2A22', 0, 1.3, 0.65, dframe, 0.02); bx(0.12, 0.2, 1.5, '#3A2A22', 0, 2.6, 0, dframe, 0.02); bx(0.06, 2.5, 1.2, '#1E1B28', 0.04, 1.25, 0, dframe, 0); bw(dframe, 4.38, 0, 0.6);
  // wisp: little glowing cubes drifting from a head into the jar
  const wM = new THREE.MeshStandardMaterial({ color: '#FFE27A', emissive: '#FFC93B', emissiveIntensity: 1.6, transparent: true });
  const wisps = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), wM); m.visible = false; sc.add(m); return m; });
  const wisp = (a, b, t, on = true) => wisps.forEach((m, i) => { m.visible = on; if (!on) return; const k = ((t * 0.55 + i / wisps.length) % 1); m.position.copy(mix(a, b, k)).add(V3(Math.sin(k * 9 + i) * 0.08, Math.sin(k * Math.PI) * 0.35, Math.cos(k * 7 + i) * 0.06)); m.scale.setScalar(0.6 + Math.sin(k * Math.PI) * 0.8); m.rotation.set(t * 3 + i, t * 2, 0); });

  // ── cast ───────────────────────────────────────────────────
  const P = {}; Object.keys(LOOK).forEach((k) => { P[k] = new Blocky(LOOK[k], { u: k === 'kid' ? 0.26 : 0.34 }); sc.add(P[k].group); });
  const kids = [0, 1, 2, 3, 4].map((i) => { const b = new Blocky({ shirt: ['#3C7BE0', '#4FB04A', '#F2C230', '#7FC8E8', '#D8343F'][i], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: SKINS[(i + 1) % 4], hair: ['short', 'bun', 'short', 'long', 'short'][i], hairCol: HCOL[(i + 2) % 5], hat: i === 2 ? 'cap' : null, hatCol: '#D8343F' }, { u: 0.25 + (i % 2) * 0.02 }); sc.add(b.group); return b; });
  const folk = Array.from({ length: 12 }, (_, i) => { const b = person(i, 0.32 + (i % 3) * 0.01); sc.add(b.group); return b; });
  const ALL = [...Object.values(P), ...kids, ...folk];
  const only = (...keep) => ALL.forEach((b) => (b.group.visible = keep.includes(b)));
  const handPos = (b) => { b.group.updateMatrixWorld(true); return b.hand.getWorldPosition(new THREE.Vector3()); };
  // jars that people carry (world-space, kept upright at the hand)
  const carry = Array.from({ length: 14 }, () => { const j = hourJar(1.1); j.visible = false; sc.add(j); return j; });
  const carryStacks = Array.from({ length: 8 }, (_, i) => { const p = paperStack(6, i + 3, 0.42); p.visible = false; sc.add(p); return p; });
  const heroJar = hourJar(1.25); sc.add(heroJar);
  const kidJar = hourJar(1.1); sc.add(kidJar);
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 18), new THREE.MeshStandardMaterial({ color: '#FFD43B', metalness: 0.6, roughness: 0.3 })); sc.add(coin);
  const hold = (j, b, dy = -0.05, dz = 0) => { j.visible = true; j.position.copy(handPos(b)).add(V3(0, dy, 0)); j.rotation.set(0, b.group.rotation.y, 0); if (dz) j.translateZ(dz); };
  // frozen-street props
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), new THREE.MeshStandardMaterial({ color: '#D8343F', roughness: 0.5 })); sc.add(ball);
  const birds = [0, 1, 2].map((i) => { const b = new Bird(i === 1 ? 'pigeon' : 'sparrow', i === 1 ? 0.34 : 0.26); sc.add(b.group); return b; });
  const POOF = puffs(sc, 40);

  // 2D overlays: speech bubble (toy-game look), yellow pill, freeze flash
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
  const pill = (text, k, y = 260, bg = '#FFD43B', fg = '#141418') => { if (k <= 0) return; ctx.save(); ctx.font = '900 92px Inter'; ctx.letterSpacing = '0px'; const w = ctx.measureText(text).width + 100; ctx.translate(540, y); ctx.scale(eob(clamp(k)), eob(clamp(k))); ctx.fillStyle = bg; ctx.strokeStyle = '#141418'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -66, w, 132, 66); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); };
  const flash = (k, col = '255,236,160') => { if (k <= 0 || k >= 1) return; ctx.save(); ctx.fillStyle = `rgba(${col},${(1 - k) * 0.75})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
  const base = () => {
    [...carry, ...carryStacks].forEach((o) => (o.visible = false)); heroJar.visible = kidJar.visible = coin.visible = pop.visible = false; heroJar.set({ glow: 1 }); kidJar.set({ glow: 1 });
    deskJars.forEach((j) => (j.visible = false)); bigStack.visible = false; stacks.forEach((s) => { s.visible = true; s.scale.set(1, 1, 1); });
    mug.visible = splash.visible = false; ball.visible = false; birds.forEach((b) => (b.group.visible = false)); SOLD.visible = false; wisp(null, null, 0, false); POOF.draw([], 0); CLK.set(5, 40);
    fillJar.set({ glow: 0.5 });
  };

  const ME = V3(OF.x, 0, OF.z - 1.25); // you, behind the desk
  const youDesk = (t, o = {}) => P.you.at(ME.x, 0, ME.z).yaw(0).set({ mood: 'happy', blink: blink(t), ...o });

  // ── S01 · HOOK: a glowing hour in a jar, right in your face (frame 0 = cover) ──
  { const tF = W('five', 0, 0.45), tJ = W('jar', 0, 0.9);
    add({ id: 'S01', at: 0, note: 'close-up: you hold up a glowing hour-jar outside the hour shop, amazed', draw(lt, d, t, blit) {
      base(); only(P.you, P.keeper); const k = eo(clamp(lt / d));
      P.you.at(-5.0, 0, 0.9).yaw(Math.PI / 2 + 0.35).set({ mood: lt < 0.9 ? 'shock' : 'grin', armR: [125, -12], armL: [30, 10], blink: blink(t, 1) });
      P.keeper.at(-6.3, 0, -0.4).yaw(Math.PI / 2 - 0.2).set({ mood: 'smug', talk: talk(t, lt > 0.8), blink: blink(t) });
      heroJar.visible = true; heroJar.position.copy(P.you.headPos()).add(V3(0.42, -0.42, -0.42)); heroJar.rotation.set(0, 1.2, 0); heroJar.set({ glow: 0.85 + 0.15 * Math.sin(t * 9), spin: t * 3 });
      shoot(V3(-2.15, 1.55, 1.75), V3(-2.65, 1.6, 1.45), V3(-4.45, 1.55, 0.8), V3(-4.6, 1.6, 0.8), k, { fov: 42, bloom: 0.35 }, heroJar.position);
      blit();
    } });
    cue(0.02, 'sparkle', { gain: 0.8 }); cue(0.62, 'whoosh', { gain: 0.4 });
    add({ id: 'S01b', at: tF - 0.06, note: 'pull back: the purple hour shop, "1 HOUR = $5", you pay a coin and get the jar', draw(lt, d, t, blit) {
      base(); only(P.you, P.keeper, folk[0], folk[1]); const k = eio(clamp(lt / d));
      P.keeper.at(-6.4, 0, -0.5).yaw(Math.PI / 2).set({ mood: 'smug', talk: talk(t, lt < 0.6), armR: [70, 0], blink: blink(t) });
      P.you.at(-5.2, 0, -0.5).yaw(-Math.PI / 2).set({ mood: t < tJ ? 'happy' : 'grin', armR: [70, 0], blink: blink(t, 1) });
      const ex = clamp((t - tJ + 0.25) / 0.4);
      if (ex <= 0) { coin.visible = true; coin.position.copy(handPos(P.you)).add(V3(-0.1, 0.05, 0)); hold(heroJar, P.keeper, -0.02); }
      else { hold(heroJar, P.you, -0.02); }
      heroJar.set({ glow: 1, spin: t * 3 });
      folk[0].at(-4.4, 0.16, -5.5 + lt * 0.6).yaw(0).set({ walk: 1, phase: t * 8, mood: 'happy' }); hold(carry[0], folk[0]);
      folk[1].at(-3.6, 0.16, 3.5 - lt * 0.5).yaw(Math.PI).set({ walk: 1, phase: t * 8 + 2, mood: 'grin' }); hold(carry[1], folk[1]);
      shoot(V3(-3.9, 1.5, 1.4), V3(-1.6, 2.3, 2.6), V3(-5.8, 1.35, -0.4), V3(-6.6, 1.9, -0.3), k, { fov: 48 });
      blit(); pill('$5 AN HOUR', (lt - 0.1) / 0.18, 330);
    } });
    cue(tF, 'ding', { gain: 0.7 }); cue(tJ, 'sparkle', { gain: 0.7 }); }

  // ── S02 · "And today, you need one," ──
  { const st = cut(1);
    add({ id: 'S02', at: st, note: 'office: you at the desk, stressed, the wall clock near five', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      youDesk(t, { mood: 'worried', armL: [60, 10], armR: [60, -10], nod: 0.08 + Math.sin(t * 7) * 0.02 });
      shoot(V3(OF.x + 1.6, 1.8, OF.z + 2.8), V3(OF.x + 0.9, 1.75, OF.z + 1.6), V3(OF.x + 0.2, 1.55, OF.z - 1.6), V3(OF.x + 0.5, 1.75, OF.z - 2.2), k, { fov: 46 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.3, 'tock', { gain: 0.6 }); cue(st + 0.8, 'tock', { gain: 0.6 }); }

  // ── S03 · "because your daughter's party starts at six," ──
  { const st = cut(2), tSix = W('six', 2, 0.45), tBur = W('buried', 2, 0.8), tAnd = W('and', 2, 0.6);
    add({ id: 'S03', at: st, note: 'your daughter in the yard with balloons under "PARTY AT 6!", waving', draw(lt, d, t, blit) {
      base(); only(P.kid); const k = eio(clamp(lt / d));
      P.kid.at(-6.1, 0, 8.6).yaw(Math.PI / 2 + 0.15).set({ mood: 'laugh', hop: Math.abs(Math.sin(t * 6)) * 0.12, armR: [160, 15 + Math.sin(t * 10) * 15], armL: [20, 10] });
      shoot(V3(-2.0, 1.0, 11.0), V3(-2.8, 1.3, 10.3), V3(-6.1, 1.0, 8.7), V3(-6.5, 1.9, 9.0), k, { fov: 46 });
      blit(); bubble('PARTY AT 6!|DON\'T BE LATE!', P.kid, (lt - 0.1) / 0.15, 0.35);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.15, 'boing', { gain: 0.4 }); cue(tSix, 'ding', { gain: 0.6 });
    add({ id: 'S03b', at: tAnd - 0.06, note: 'office: paper stacks shoot up around you until you are buried to the nose', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d)), g = eob(clamp((t - tBur + 0.35) / 0.6));
      youDesk(t, { mood: t > tBur ? 'shock' : 'worried', armL: [80, 30], armR: [80, -30] });
      stacks.forEach((s, i) => s.scale.set(1, 1 + (i === 2 ? 0.55 : 1.45) * clamp(g - i * 0.05), 1));
      shoot(V3(OF.x - 0.4, 1.5, OF.z + 3.0), V3(OF.x - 0.1, 2.0, OF.z + 2.3), V3(OF.x, 1.35, OF.z - 0.6), V3(OF.x, 1.75, OF.z - 1.2), k, { fov: 44 });
      blit();
    } });
    cue(tBur, 'slam', { gain: 0.8 }); cue(tBur + 0.1, 'whoosh', { gain: 0.5 }); }

  // ── S04 · "So you pop the lid, and the whole town freezes." ──
  { const st = cut(3), tLid = W('lid', 3, 0.3), tFr = W('freezes', 3, 0.8);
    add({ id: 'S04', at: st, note: 'macro: your hands pop the jar lid, golden light bursts out', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d)); stacks.forEach((s) => (s.visible = false));
      youDesk(t, { mood: t > tLid ? 'shock' : 'determined', armR: [62, 8], armL: [62, -8] });
      const o = eob(clamp((t - tLid + 0.05) / 0.3));
      heroJar.visible = true; heroJar.position.set(ME.x + 0.05, DESK_Y, ME.z + 0.62); heroJar.rotation.set(0, 0.3, 0); heroJar.set({ glow: 1 + o * 0.8, spin: t * (2 + o * 8), lid: o });
      shoot(V3(ME.x + 1.0, 1.5, ME.z + 2.4), V3(ME.x + 0.55, 1.4, ME.z + 1.9), V3(ME.x + 0.05, 1.12, ME.z + 0.62), V3(ME.x, 1.3, ME.z + 0.4), k, { fov: 40, bloom: 0.25 + 0.5 * o * (1 - clamp(t - tLid)) }, heroJar.position);
      blit(); flash(clamp((t - tLid) / 0.5));
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tLid, 'pop', { gain: 1.0 }); cue(tLid + 0.05, 'sparkle', { gain: 0.9 });
    add({ id: 'S04b', at: tFr - 0.3, note: 'bullet time: the street frozen mid-step, a ball and birds stuck in the air', draw(lt, d, t, blit) {
      base(); only(...folk.slice(0, 7), kids[0]); const k = eio(clamp(lt / d)), fz = 0;
      folk.slice(0, 7).forEach((b, i) => { const s = i % 2 ? 1 : -1; b.at(s * (0.8 + (i % 3) * 0.7), 0, -6 - i * 1.6).yaw(s > 0 ? Math.PI : 0).set({ walk: 1, phase: 1.1 + i * 0.9 + fz, mood: ['grin', 'shock', 'happy', 'laugh'][i % 4], armR: i === 2 ? [150, 20] : [0, 0] }); });
      kids[0].at(1.2, 0, -9.5).yaw(-0.6).set({ mood: 'laugh', hop: 0.45, armL: [150, 20], armR: [150, 20] });
      ball.visible = true; ball.position.set(0.6, 2.4, -9.8);
      birds.forEach((b, i) => { b.group.visible = true; b.group.position.set(-1.5 + i * 1.6, 3.0 + i * 0.4, -8 - i * 2); b.group.rotation.set(0, 0.8 + i, 0); b.set({ phase: 1.3, amp: 1 }); });
      const a = lerp(-0.5, 0.55, k), r = 6.2;
      shoot(V3(Math.sin(a) * r, 1.9, -9.5 + Math.cos(a) * r), V3(Math.sin(a) * r, 1.9, -9.5 + Math.cos(a) * r), V3(0, 1.5, -9.5), null, 0, { fov: 52, sat: 0.55, exposure: 1.12 });
      blit(); pill('FROZEN', (lt - 0.15) / 0.15, 300, '#7FC8E8');
    } });
    cue(tFr - 0.3, 'slam', { gain: 0.6 }); cue(tFr, 'ding', { gain: 0.5 }); }

  // ── S05 · "Except you." ──
  { const st = cut(4);
    add({ id: 'S05', at: st, note: 'office: the boss frozen mid-sip, coffee hanging in the air; you lean in and wave a hand at his face, grinning', draw(lt, d, t, blit) {
      base(); only(P.you, P.boss); const k = eo(clamp(lt / d));
      P.boss.at(OF.x + 1.75, 0, OF.z - 0.5).yaw(-Math.PI / 2 + 0.6).set({ mood: 'happy', armR: [95, -10] });
      mug.visible = true; mug.position.copy(handPos(P.boss)).add(V3(0, -0.05, 0)); mug.rotation.z = 0.6;
      splash.visible = true; splash.position.copy(mug.position).add(V3(-0.12, 0.16, 0));
      P.you.at(OF.x + 0.95, 0, OF.z - 0.2).yaw(Math.PI / 2 - 0.2).set({ mood: 'grin', armR: [95, -10 + Math.sin(t * 12) * 25], lean: 0.08, blink: blink(t) });
      shoot(V3(OF.x + 0.6, 1.7, OF.z + 3.6), V3(OF.x + 1.0, 1.7, OF.z + 3.0), V3(OF.x + 1.35, 1.45, OF.z - 0.4), null, k, { fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.25, 'boing', { gain: 0.4 }); }

  // ── S06 · "You finish everything!" ──
  { const st = cut(5), tFin = W('finish', 5, 0.2);
    add({ id: 'S06', at: st, note: 'paper stacks vanish in a poof; you jump with both arms up, DONE!', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eio(clamp(lt / d)), g = clamp((t - tFin) / 0.35);
      stacks.forEach((s) => { s.visible = g < 0.5; s.scale.set(1, 1 + 2.6 * (1 - g) - 2.6 * g * 0, 1); });
      POOF.draw(stacks.map((s) => [s.position.x, DESK_Y + 0.6, s.position.z, 0.5]), (t - tFin) / 0.8);
      youDesk(t, { mood: t > tFin ? 'laugh' : 'determined', hop: t > tFin ? Math.abs(Math.sin((t - tFin) * 7)) * 0.3 : 0, armL: t > tFin ? [165, 20] : [70, 0], armR: t > tFin ? [165, 20] : [70, 0] });
      shoot(V3(OF.x - 1.9, 0.9, OF.z + 2.6), V3(OF.x - 1.2, 1.1, OF.z + 1.9), V3(OF.x, 1.6, OF.z - 1.1), null, k, { fov: 46 });
      blit(); pill('DONE!', (t - tFin - 0.15) / 0.15, 300, '#4FB04A', '#FFFFFF');
    } });
    cue(tFin, 'thud', { gain: 0.6 }); cue(tFin + 0.02, 'sparkle', { gain: 0.8 }); }

  // ── S07 · "So your boss gives you double." ──
  { const st = cut(6), tD = W('double', 6, 0.75);
    add({ id: 'S07', at: st, note: 'the boss slams down a towering stack; your face drops', draw(lt, d, t, blit) {
      base(); only(P.you, P.boss); const k = eo(clamp(lt / d)), dn = eo(clamp((t - tD + 0.45) / 0.4));
      stacks.forEach((s) => (s.visible = false));
      P.boss.at(OF.x + 1.5, 0, OF.z - 0.55).yaw(-Math.PI / 2 + 0.2).set({ mood: 'grin', talk: talk(t, t < tD + 0.3), armL: [90, 0], armR: [90, 0], blink: blink(t) });
      bigStack.visible = true; bigStack.position.set(OF.x + 0.6, lerp(DESK_Y + 0.6, DESK_Y, dn), OF.z - 0.25);
      youDesk(t, { mood: t > tD ? 'shock' : 'happy', lean: t > tD ? -0.12 : 0 });
      shoot(V3(OF.x - 1.4, 1.5, OF.z + 2.4), V3(OF.x - 0.6, 1.6, OF.z + 2.0), V3(OF.x + 0.5, 1.6, OF.z - 0.6), V3(OF.x + 0.3, 1.8, OF.z - 0.8), k, { fov: 48 });
      blit(); bubble('GREAT JOB!|DO THESE TOO!', P.boss, (lt - 0.1) / 0.15, 0.4); pill('x2', (t - tD) / 0.15, 1120, '#D8343F', '#FFFFFF');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tD, 'slam', { gain: 1.0 }); }

  // ── S08 · "Fine. Three jars." ──
  { const st = cut(7), tT = W('three', 7, 0.45);
    add({ id: 'S08', at: st, note: 'low angle: you slam three glowing jars on the desk, one, two, three', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      stacks.forEach((s) => (s.visible = false)); bigStack.visible = true; bigStack.position.set(OF.x + 0.6, DESK_Y, OF.z - 0.25);
      youDesk(t, { mood: 'determined', armR: [70 + Math.sin(t * 9) * 10, -5], armL: [30, 10], nod: 0.06 });
      deskJars.forEach((j, i) => { const ti = tT - 0.2 + i * 0.22, dn = eob(clamp((t - ti) / 0.18)); j.visible = t > ti - 0.12; j.position.set(ME.x - 0.55 + i * 0.5, DESK_Y + (1 - dn) * 0.35, ME.z + 0.75); j.rotation.y = (i - 1) * 0.25; j.set({ glow: 1, spin: t * 3 + i }); });
      shoot(V3(ME.x + 0.45, 1.0, ME.z + 3.1), V3(ME.x + 0.15, 1.05, ME.z + 2.6), V3(ME.x - 0.05, 1.45, ME.z + 0.2), null, k, { fov: 44, bloom: 0.3 }, V3(ME.x, 1.1, ME.z + 0.75));
      blit(); pill('x3', (t - tT - 0.3) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); [0, 1, 2].forEach((i) => cue(tT - 0.2 + i * 0.22 + 0.15, 'thud', { gain: 0.8 })); }

  // ── S09 · "Now the whole town is buying hours," ──
  { const st = cut(8);
    add({ id: 'S09', at: st, note: 'crane up: a long line out of the hour shop, everyone leaving with a glowing jar', draw(lt, d, t, blit) {
      base(); only(P.keeper, ...folk); const k = eio(clamp(lt / d));
      P.keeper.at(-6.4, 0, 0.1).yaw(Math.PI / 2).set({ mood: 'smug', armR: [80, 0], talk: talk(t) });
      folk.forEach((b, i) => {
        if (i < 7) { b.at(-4.4 + (i % 2) * 0.2, 0.16, 1.2 + i * 0.95).yaw(Math.PI).set({ mood: i % 2 ? 'happy' : 'grin', blink: blink(t, i), nod: Math.sin(t * 3 + i) * 0.04 }); }
        else { const j = i - 7, z = -1.5 - ((lt * 1.6 + j * 2.2) % 9); b.at(-3.6 + (j % 2) * 0.6, 0.16, z).yaw(Math.PI).set({ walk: 1, phase: t * 10 + j, mood: 'grin' }); hold(carry[j], b); carry[j].set({ glow: 1, spin: t * 3 }); }
      });
      shoot(V3(1.2, 1.6, 6.5), V3(1.8, 5.2, 7.5), V3(-5.0, 1.4, 0.2), V3(-5.0, 1.0, 1.5), k, { fov: 52 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.4, 'ding', { gain: 0.4 }); cue(st + 0.9, 'ding', { gain: 0.4 }); }

  // ── S10 · "and somehow, everyone's busier than ever." ──
  { const st = cut(9), tB = W('busier', 9, 0.6);
    add({ id: 'S10', at: st, note: 'everyone sprints down the street with jars and paper, stressed, past the camera', draw(lt, d, t, blit) {
      base(); only(...folk.slice(0, 10)); const k = eio(clamp(lt / d));
      folk.slice(0, 10).forEach((b, i) => { const s = i % 2 ? 1 : -1, z = -14 + ((lt * 4.2 * (1 + (i % 3) * 0.15) + i * 2.6) % 22); b.at(s * (1.4 + (i % 3) * 0.7), 0, s > 0 ? z - 3 : -z - 9).yaw(s > 0 ? 0 : Math.PI).set({ walk: 1, phase: t * 16 + i, lean: 0.22, mood: i % 3 ? 'worried' : 'shock', blink: blink(t, i) }); hold(carry[i], b); carry[i].set({ glow: 1, spin: t * 8 });
        if (i < 8) { carryStacks[i].visible = true; carryStacks[i].position.copy(carry[i].position).add(V3(0, 0.42, 0)); carryStacks[i].rotation.y = b.group.rotation.y; } });
      shoot(V3(-0.2, 1.45, 6), V3(0.2, 1.5, 4.0), V3(0, 1.2, -6), V3(0.2, 1.3, -8), k, { fov: 52 });
      blit(); pill('BUSY BUSY BUSY', (t - tB) / 0.15, 300, '#D8343F', '#FFFFFF');
    } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.5, 'whoosh', { gain: 0.4 }); cue(tB, 'boing', { gain: 0.6 }); }

  // ── S11 · "Then, at five fifty-nine, the shop sells out." ──
  { const st = cut(10), t59 = W('fifty', 10, 0.35), tOut = W('out', 10, 0.95), tShop = W('shop', 10, 0.6);
    add({ id: 'S11', at: st, note: 'macro on the street clock: the minute hand clicks to 5:59', draw(lt, d, t, blit) {
      base(); only(); const k = eo(clamp(lt / d)), m = t < t59 ? 58 : 59; CLK.set(5, m + (t < t59 ? 0 : -0.25 * Math.exp(-(t - t59) * 18) * Math.cos((t - t59) * 40)));
      const C = V3(-4.3, 3.75, -3.4);
      shoot(V3(-1.2, 3.3, -2.4), V3(-1.8, 3.6, -3.0), C, null, k, { fov: 44 }, C);
      blit(); pill('5:59', (t - t59) / 0.15, 1120, '#D8343F', '#FFFFFF');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'tock', { gain: 0.7 }); cue(t59, 'tock', { gain: 1.0 });
    add({ id: 'S11b', at: tShop - 0.06, note: 'the SOLD OUT sign slams up in the window; the line (you in front) groans', draw(lt, d, t, blit) {
      base(); only(P.you, ...folk.slice(0, 5)); const k = eo(clamp(lt / d)), so = t > tOut - 0.1;
      CLK.set(5, 59); SOLD.visible = so; SOLD.scale.setScalar(so ? eob(clamp((t - tOut + 0.1) / 0.25)) : 1);
      P.you.at(-5.4, 0, 0.1).yaw(-Math.PI / 2 - 0.5).set({ mood: so ? 'shock' : 'worried', armL: so ? [120, 30] : [0, 5], armR: so ? [120, 30] : [0, 5] });
      folk.slice(0, 5).forEach((b, i) => b.at(-4.5 + (i % 2) * 0.3, 0.16, -0.9 - i * 0.9).yaw(-Math.PI / 2 - 0.6).set({ mood: so ? (i % 2 ? 'sad' : 'angry') : 'worried', lean: so ? 0.1 : 0, blink: blink(t, i) }));
      shoot(V3(-2.0, 1.9, 3.5), V3(-2.5, 2.0, 2.8), V3(-6.4, 1.6, 0.9), V3(-6.8, 1.9, 1.3), k, { fov: 50 });
      blit();
    } });
    cue(tOut, 'slam', { gain: 1.0 }); cue(tOut + 0.15, 'boing', { gain: 0.4 }); }

  // ── S12 · "So you sneak into the back for one more," ──
  { const st = cut(11);
    add({ id: 'S12', at: st, note: 'low tracking shot: you tiptoe along the side of the shop toward the back door', draw(lt, d, t, blit) {
      // director fix: fixed camera so the tiptoe actually crosses the frame (the old tracking cam made him look parked)
      base(); only(P.you); const k = eio(clamp(lt / d)), x = lerp(-6.4, -9.2, k);
      const peek = Math.sin(lt * 5.5) * 0.45;
      P.you.at(x, 0.06 + Math.abs(Math.sin(t * 6)) * 0.06, -2.95).yaw(-Math.PI / 2 + peek * 0.6).set({ walk: 0.8, phase: t * 6, lean: 0.32, mood: 'smug', armL: [70, 30], armR: [70, 30], blink: blink(t) });
      shoot(V3(-12.0, 0.95, -4.3), V3(-12.0, 0.95, -4.3), V3(x, 1.15, -2.95), null, 0, { fov: 46 }, V3(x, 1.2, -2.95));
      blit(); pill('SHHH...', (lt - 0.15) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); [0.3, 0.8, 1.3, 1.8].forEach((o) => cue(st + o, 'tock', { gain: 0.25 })); }

  // ── S13 · "and find out where the hours come from." ──
  { const st = cut(12), tWh = W('where', 12, 0.3);
    add({ id: 'S13', at: st, note: 'inside the back room: you peek round the dark doorway, eyes go wide', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(BR.x + 4.05, 0, BR.z + 0.6).yaw(-Math.PI / 2).set({ mood: t > tWh ? 'shock' : 'worried', lean: 0.15, tilt: 0.25, armR: [60, -10], blink: blink(t) });
      shoot(V3(BR.x + 1.6, 1.6, BR.z + 2.0), V3(BR.x + 2.6, 1.75, BR.z + 1.35), V3(BR.x + 4.0, 1.75, BR.z + 0.6), null, k, { fov: 42, bloom: 0.25 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tWh, 'ding', { gain: 0.6 }); cue(tWh + 0.05, 'heartbeat', { gain: 0.6 }); }

  // back room people
  const LINE_Z = (j) => BR.z - 0.95 + j * 0.75;
  const lineKids = (t, front, o = {}) => kids.forEach((b, i) => { const j = i + (front ? 1 : 0); b.at(BR.x + (j % 2) * 0.12, 0, LINE_Z(j)).yaw(Math.PI).set({ mood: 'sad', lean: 0.12, tilt: (i % 2 ? 0.2 : -0.2), nod: 0.15, armL: [0, 5], armR: [0, 5], blink: blink(t, i * 0.7), ...o }); });
  const keeperAt = (t, o = {}) => P.keeper.at(BR.x - 0.2, 0, BR.z - 2.75).yaw(0).set({ mood: 'smug', blink: blink(t), ...o });

  // ── S14 · "Bored kids, selling every hour that drags, for a lollipop." ──
  { const st = cut(13), tLo = W('lollipop', 13, 0.85), tDr = W('drags', 13, 0.6);
    add({ id: 'S14', at: st, note: 'reverse: a line of bored, slumped kids; glowing bits float from the first kid\'s head into a big jar', draw(lt, d, t, blit) {
      base(); only(P.keeper, ...kids); const k = eio(clamp(lt / d));
      lineKids(t, false); keeperAt(t, { armR: [60, 0], armL: [60, 0] });
      fillJar.set({ glow: 0.4 + 0.5 * clamp(lt / d), spin: t * 4 });
      wisp(kids[0].headPos().add(V3(0, 0.2, 0)), V3(BR.x - 0.3, 1.4, BR.z - 1.75), t);
      shoot(V3(BR.x + 1.9, 1.2, BR.z - 1.5), V3(BR.x + 1.6, 1.25, BR.z - 1.25), V3(BR.x, 1.0, BR.z + 0.3), V3(BR.x - 0.1, 1.0, BR.z + 0.6), k, { fov: 50, bloom: 0.3 });
      blit(); pill('BORED KIDS', (lt - 0.1) / 0.15, 300);
    } });
    // director fix: at "selling" cut close so you SEE the hour leave the kid's head and fill the jar (the wide line sat still for 3.5 s)
    const tSl = W('selling', 13, 0.3) - 0.06;
    add({ id: 'S14a', at: tSl, note: 'close: the first kid yawns, glowing bits stream out of their head into the big jar, it lights up; "+1 HOUR"', draw(lt, d, t, blit) {
      base(); only(P.keeper, ...kids); const k = eio(clamp(lt / d));
      lineKids(t, false); kids[0].set({ mood: 'sad', nod: 0.15 + 0.25 * k, tilt: -0.3, lean: 0.2 + 0.1 * Math.sin(t * 3) });
      keeperAt(t, { armR: [60, 0], armL: [60, 0] });
      fillJar.set({ glow: 0.5 + 0.7 * k, spin: t * (4 + 6 * k) });
      wisp(kids[0].headPos().add(V3(0, 0.15, 0)), V3(BR.x - 0.3, 1.35, BR.z - 1.75), t * 2.2); wisps.forEach((m) => m.scale.multiplyScalar(1.5));
      shoot(V3(BR.x + 2.7, 1.75, BR.z - 1.5), V3(BR.x + 2.25, 1.7, BR.z - 1.5), V3(BR.x - 0.15, 1.2, BR.z - 1.35), null, k, { fov: 44, bloom: 0.22 }, V3(BR.x - 0.1, 1.2, BR.z - 1.3));
      blit(); pill('+1 HOUR', (t - tDr) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.3, 'sparkle', { gain: 0.6 }); cue(tSl, 'whoosh', { gain: 0.3 }); cue(tSl + 0.2, 'sparkle', { gain: 0.6 }); cue(tDr, 'ding', { gain: 0.5 });
    add({ id: 'S14b', at: tLo - 0.35, note: 'close-up: the shopkeeper hands the kid a lollipop, the jar is full and glowing', draw(lt, d, t, blit) {
      base(); only(P.keeper, ...kids); const k = eo(clamp(lt / d));
      lineKids(t, false); kids[0].set({ mood: 'happy', lean: 0, nod: 0, armR: [80, 0] });
      keeperAt(t, { mood: 'grin', armR: [85, 10], armL: [60, 0], talk: talk(t, lt < 0.5) });
      fillJar.set({ glow: 1, spin: t * 4 });
      pop.visible = true; pop.position.copy(handPos(P.keeper)).add(V3(0, 0.0, 0.05)); pop.rotation.set(0, 0, 0.2);
      shoot(V3(BR.x + 0.75, 1.55, BR.z + 0.1), V3(BR.x + 0.6, 1.5, BR.z - 0.2), V3(BR.x - 0.15, 1.3, BR.z - 2.2), null, k, { fov: 46, bloom: 0.3 }, pop.position);
      blit(); bubble('THANKS FOR|THE HOUR!', P.keeper, (lt - 0.05) / 0.15, 0.55);
    } });
    cue(tLo - 0.3, 'whoosh', { gain: 0.3 }); cue(tLo, 'pop', { gain: 0.8 }); }

  // ── S15 · "And first in line?" ──
  { const st = cut(14);
    add({ id: 'S15', at: st, note: 'slow push from behind the line to the small girl at the front (pink shirt, back to us)', draw(lt, d, t, blit) {
      base(); only(P.keeper, P.kid, ...kids.slice(1)); const k = eio(clamp(lt / d));
      kids.slice(1).forEach((b, i) => b.at(BR.x + (i % 2 ? 0.55 : -0.55), 0, LINE_Z(i + 1) + 0.3).yaw(Math.PI).set({ mood: 'sad', lean: 0.12, nod: 0.15 }));
      P.kid.at(BR.x, 0, LINE_Z(0)).yaw(Math.PI).set({ mood: 'sad', nod: 0.15, armR: [40, 0], armL: [40, 0] });
      keeperAt(t, { armR: [60, 0] });
      kidJar.visible = true; kidJar.position.copy(handPos(P.kid)).add(V3(0.1, -0.05, -0.1)); kidJar.set({ glow: 0.9, spin: t * 2 });
      wisp(P.kid.headPos().add(V3(0, 0.15, 0)), kidJar.position.clone().add(V3(0, 0.2, 0)), t);
      shoot(V3(BR.x + 0.3, 1.45, BR.z + 3.0), V3(BR.x + 0.2, 1.35, BR.z + 1.4), V3(BR.x, 0.95, BR.z - 1.0), null, k, { fov: 42, aperture: 0.0014 }, V3(BR.x, 1.0, LINE_Z(0)));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.2, 'heartbeat', { gain: 0.7 }); cue(st + 0.9, 'heartbeat', { gain: 0.7 }); }

  // ── S16 · "Your daughter. Selling the hour she spent waiting for you." ──
  { const st = cut(15), tSel = W('selling', 15, 0.3), tWait = W('waiting', 15, 0.7);
    add({ id: 'S16', at: st, note: 'she turns around: it is your daughter, holding the glowing jar, sad eyes', draw(lt, d, t, blit) {
      base(); only(P.kid, P.keeper); const k = eo(clamp(lt / d)), tr = eio(clamp(lt / 0.3));
      P.kid.at(BR.x, 0, LINE_Z(0)).yaw(Math.PI - tr * Math.PI * 0.85).set({ mood: 'sad', nod: 0.05, armR: [55, 0], armL: [55, 0], blink: blink(t, 0.4) });
      keeperAt(t);
      kidJar.visible = true; kidJar.position.copy(handPos(P.kid)).add(V3(0, -0.05, 0)); kidJar.set({ glow: 1, spin: t * 2 });
      shoot(V3(BR.x + 0.45, 1.12, BR.z + 1.25), V3(BR.x + 0.3, 1.05, BR.z + 0.9), V3(BR.x, 1.05, LINE_Z(0)), null, k, { fov: 40, aperture: 0.0016 }, V3(BR.x, 1.05, LINE_Z(0)));
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(st + 0.35, 'ding', { gain: 0.5 });
    add({ id: 'S16b', at: tSel - 0.06, note: 'over your shoulder: your daughter holds the glowing jar up to you', draw(lt, d, t, blit) {
      base(); only(P.you, P.kid); const k = eo(clamp(lt / d));
      P.you.at(BR.x + 1.6, 0, BR.z + 0.4).yaw(-Math.PI / 2 - 0.6).set({ mood: 'shock', armL: [10, 5], armR: [10, 5] });
      P.kid.at(BR.x + 0.25, 0, LINE_Z(0) + 0.2).yaw(Math.PI / 2 - 0.5).set({ mood: 'sad', armR: [45, 0], armL: [45, 0], blink: blink(t, 0.4) });
      kidJar.visible = true; kidJar.position.copy(handPos(P.kid)).add(V3(0, -0.05, 0)); kidJar.set({ glow: 1, spin: t * 2 });
      shoot(V3(BR.x + 2.6, 1.3, BR.z - 0.4), V3(BR.x + 2.3, 1.25, BR.z - 0.65), V3(BR.x + 0.3, 1.05, BR.z - 0.65), null, k, { fov: 42, bloom: 0.3 }, V3(BR.x + 0.25, 1.0, LINE_Z(0) + 0.2));
      blit(); bubble('I WAITED|ALL DAY.', P.kid, (lt - 0.25) / 0.15, 0.3);
    } });
    add({ id: 'S16c', at: tWait - 0.1, note: 'close on your face: it sinks in', draw(lt, d, t, blit) {
      base(); only(P.you, P.kid); const k = eo(clamp(lt / d));
      P.you.at(BR.x + 1.6, 0, BR.z + 0.4).yaw(-Math.PI / 2 - 0.6).set({ mood: 'sad', nod: 0.08, blink: blink(t, 1) });
      P.kid.at(BR.x + 0.25, 0, LINE_Z(0) + 0.2).yaw(Math.PI / 2 - 0.5).set({ mood: 'sad', armR: [80, 0], armL: [80, 0] });
      kidJar.visible = true; kidJar.position.copy(handPos(P.kid)).add(V3(0, -0.05, 0)); kidJar.set({ glow: 1, spin: t * 2 });
      shoot(V3(BR.x + 0.2, 1.65, BR.z - 1.3), V3(BR.x + 0.55, 1.65, BR.z - 0.95), V3(BR.x + 1.6, 1.6, BR.z + 0.4), null, k, { fov: 40, aperture: 0.0016 }, V3(BR.x + 1.6, 1.6, BR.z + 0.4));
      blit();
    } });
    cue(tWait, 'heartbeat', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
