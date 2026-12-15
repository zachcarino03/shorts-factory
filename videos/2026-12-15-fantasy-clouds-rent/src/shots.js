// IN YOUR TOWN, YOU CAN RENT A CLOUD: Block Town fantasy, second person.
// Sets: the toy street with the CLOUD RENTAL shop (replaces the right-hand house at z 9), and your house at PH
// (x -40, far off the street): backyard pool party behind it, front door + lawn in front, a neighbour's dry garden
// at NB, and the cloud herd tied to a post at HP (side yard). cut(i) = just before line i, Wd('word', i) = that word.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, town, bx, house, shopFront, fence, tree, sign, ropeLine, rentCloud, bike, pool, floatRing, balloon, banner, piggyBank, cashBill, wateringCan, wiltBed, rain, sitDown } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const PH = V3(-40, 0, -4), NB = V3(-50, 0, -4), HP = V3(-33.2, 0, 1.8);
const at = (o, x, y, z) => V3(o.x + x, o.y + y, o.z + z);

const LOOK = {
  you: { shirt: '#FF8C42', pants: '#3C6FB6', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', hat: 'cap', hatCol: '#3C7BE0', belt: '#FFFFFF' },
  keep: { shirt: '#FFFFFF', pants: '#2E3A55', skin: '#E8B48A', hair: 'short', hairCol: '#141418', hat: 'tophat', hatCol: '#2E4E8A', band: '#FFD43B', tie: '#D8343F' },
  nb: { shirt: '#2E9A6A', pants: '#8A5A36', skin: '#B97A55', hair: 'bun', hairCol: '#E5E7EE', glasses: true },
};
const CROWD = [['#D8343F', 'long', '#141418', '#F2D0B0'], ['#3C7BE0', 'short', '#6B3E1E', '#B97A55'], ['#F2C230', 'bun', '#5A3A22', '#F6C945'], ['#8A5FB3', 'short', '#141418', '#E8B48A'],
  ['#2E9A6A', 'long', '#B5553C', '#F2D0B0'], ['#FF5A7A', 'short', '#E5E7EE', '#8A5A36'], ['#4FC3F7', 'bun', '#141418', '#F6C945'], ['#B5553C', 'short', '#F2C230', '#B97A55'],
  ['#FFFFFF', 'long', '#6B3E1E', '#E8B48A'], ['#9BD36A', 'short', '#5A3A22', '#F2D0B0'], ['#F28CB8', 'bun', '#8A5A36', '#B97A55']];

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(48);
  const LK = { bloom: 0.16, aperture: 0.0008, maxblur: 0.008, sat: 1.16, exposure: 1.08 };
  const TW = town(E), sc = TW.scene; TW.clouds.forEach((c) => (c.visible = false));
  const key = TW.sun.key, key0 = key.position.clone(), tg0 = key.target.position.clone();
  const sunAt = (c) => { key.position.set(c.x + 10, 16, c.z + 9); key.target.position.set(c.x - 2, 0, c.z - 4); key.target.updateMatrixWorld(); };
  let setC = V3(0, 0, 0);
  const shoot = (from, to, tg, tg2, k, look = {}, focusAt) => {
    const fov = look.fov || 48; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    sunAt(setC); const tgt = tg2 ? mix(tg, tg2, k) : tg; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    E.render(sc, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the street: CLOUD RENTAL shop in place of the right-hand house at z 9 (front faces -x, door at x ~6.9) ──
  const old = TW.houses.find((h) => h.side > 0 && h.z === 9).g; old.visible = false;
  const SHOP = shopFront({ name: 'CLOUD RENTAL', price: '1 CLOUD = $5/HR', wall: '#4FC3F7', roof: '#2E4E8A', door: '#F2C230' }); SHOP.position.copy(old.position); SHOP.rotation.y = old.rotation.y; sc.add(SHOP);
  const CNT = new THREE.Group(); bx(0.55, 0.95, 1.7, '#B5553C', 0, 0.475, 0, CNT, 0.03); bx(0.7, 0.08, 1.85, '#F2C230', 0, 0.98, 0, CNT, 0.02); CNT.position.set(5.75, 0, 9); sc.add(CNT);
  const CASH = new THREE.Group(); for (let i = 0; i < 14; i++) { const b = cashBill(1); b.rotation.set(-Math.PI / 2, 0, (i * 0.7) % 1.2 - 0.6); b.position.set(Math.sin(i * 3.1) * 0.12, 0.03 + i * 0.022, Math.cos(i * 2.3) * 0.25); CASH.add(b); } CASH.position.set(5.75, 1.0, 9.75); sc.add(CASH);
  const SHOPC = [[9.2, 7.4, 6.6, 0.55], [10.2, 8.6, 9.6, 0.6], [8.6, 7.8, 12.4, 0.5]].map(([x, y, z, s]) => { const c = rentCloud(s); c.position.set(x, y, z); sc.add(c); const r = ropeLine(sc, 0.02); return { c, r, y, a: V3(x - 0.3, 4.6, z) }; });
  const shopClouds = (t, on = true) => SHOPC.forEach((o, i) => { o.c.visible = o.r.visible = on; if (!on) return; o.c.position.y = o.y + Math.sin(t * 1.1 + i * 2) * 0.15; o.c.tag.rotation.z = Math.sin(t * 2 + i) * 0.15; o.r.span(o.a, o.c.hook()); });

  // ── your house (PH, front +z) + backyard party + front lawn ──
  const HOME = house({ wall: '#F28CB8', roof: '#8A5FB3', door: '#2E9A6A' }); HOME.position.copy(PH); sc.add(HOME);
  [[NB, '#9BD36A', '#B5553C', '#F2C230'], [at(PH, 13, 0, -6), '#FFB25A', '#2E4E8A', '#FFFFFF']].forEach(([p, w, r, d]) => { const h = house({ wall: w, roof: r, door: d }); h.position.copy(p); sc.add(h); });
  [[-46, -14], [-33, -15], [-53, -10], [-27, -9]].forEach(([x, z], i) => { const t = tree(0.9 + i * 0.1); t.position.set(x, 0, z); sc.add(t); });
  const fb = fence(9); fb.position.set(PH.x - 4.5, 0, PH.z - 10.5); sc.add(fb);
  const POOL = pool({ w: 4.4, d: 3 }); POOL.position.copy(at(PH, 0, 0, -6.2)); sc.add(POOL);
  const RING = floatRing('#FF5A7A', 1.3); sc.add(RING);
  const BAN = banner('HAPPY BIRTHDAY'); BAN.position.copy(at(PH, 0, 0, -9.6)); sc.add(BAN);
  const BAL = [['#FF5A7A', -2.8, -4.6], ['#FFD43B', -2.9, -7.9], ['#4FC3F7', -2.6, -9.0], ['#9BD36A', 2.9, -8.0], ['#B98ACF', 2.6, -9.3]].map(([c, x, z], i) => { const b = balloon(c, 1.3 + (i % 2) * 0.3); b.position.copy(at(PH, x, 0, z)); sc.add(b); return b; });
  const CAKE = new THREE.Group(); bx(1.0, 0.7, 0.8, '#FFFFFF', 0, 0.35, 0, CAKE, 0.02); bx(0.5, 0.3, 0.5, '#F28CB8', 0, 0.85, 0, CAKE, 0.02); bx(0.04, 0.16, 0.04, '#4FC3F7', 0, 1.08, 0, CAKE, 0); CAKE.position.copy(at(PH, -3.1, 0, -6.3)); sc.add(CAKE);
  const BELL = bx(0.14, 0.2, 0.06, '#F2C230', 0.75, 1.2, 2.06, HOME, 0.01);
  const DOORP = HOME.localToWorld(V3(0, 0.95, 2.02)); HOME.updateMatrixWorld(true);
  // the front lawn's flower beds + the neighbour's dry garden (foreshadow: they're already droopy)
  const BEDS = [[at(PH, -3.0, 0, 2.25)], [at(PH, 0.95, 0, 2.25)], [at(NB, -2.2, 0, 2.5)], [at(NB, -2.2, 0, 3.4)]].map(([p], i) => { const b = wiltBed(8, i + 1); b.position.copy(p); sc.add(b); return b; });
  const wilt = (k) => BEDS.forEach((b) => b.set(k));
  const CAN = wateringCan(); sc.add(CAN);
  const DROP = bx(0.07, 0.11, 0.07, '#7FC8F8', 0, 0, 0, sc, 0.01);
  // the herd post (side yard) where all your clouds end up
  const POST = new THREE.Group(); bx(0.24, 1.3, 0.24, '#8A5A36', 0, 0.65, 0, POST, 0.02); const PS = sign('MINE', 0.8, 0.36, '#FFD43B', '#141418'); PS.position.set(0, 1.05, 0.14); POST.add(PS); POST.position.copy(HP); sc.add(POST);
  // a blocky sun for Saturday
  const SUN = new THREE.Group(); bx(5, 5, 0.5, new THREE.MeshBasicMaterial({ color: '#FFE45A', toneMapped: false }), 0, 0, 0, SUN, 0.1); for (let i = 0; i < 8; i++) { const r = bx(0.9, 2.2, 0.3, new THREE.MeshBasicMaterial({ color: '#FFC83B', toneMapped: false }), 0, 0, 0, SUN, 0.06); const a = i * Math.PI / 4; r.position.set(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0); r.rotation.z = a - Math.PI / 2; } SUN.position.copy(at(PH, 2, 26, -38)); SUN.visible = false; sc.add(SUN);

  // ── cast ──
  const P = { you: new Blocky(LOOK.you, { u: 0.3 }), keep: new Blocky(LOOK.keep, { u: 0.33 }), nb: new Blocky(LOOK.nb, { u: 0.32 }) };
  Object.values(P).forEach((b) => sc.add(b.group));
  const crowd = CROWD.map(([shirt, hair, hairCol, skin]) => { const b = new Blocky({ shirt, hair, hairCol, skin, pants: '#2E3A55' }, { u: 0.32 }); sc.add(b.group); return b; });
  const BILLS = crowd.map(() => { const b = cashBill(1.4); sc.add(b); return b; });
  const BIKE = bike('#D8343F'); sc.add(BIKE);
  const PIG = piggyBank(0.7); sc.add(PIG);
  const COIN = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 14), new THREE.MeshStandardMaterial({ color: '#F2C230', metalness: 0.5, roughness: 0.3 })); sc.add(COIN);
  const MYBILL = cashBill(1.2); sc.add(MYBILL);
  const SIGN10 = new THREE.Group(); const s10 = sign('$10/HR', 1.1, 0.55, '#FFD43B', '#D8343F'); s10.position.y = 0.3; SIGN10.add(s10); bx(0.06, 0.5, 0.06, '#8A5A36', 0, -0.15, 0, SIGN10, 0.01); sc.add(SIGN10);
  // your clouds: CL[0] = the one over your house, CL[1] = the next one, CL[2..9] = the rest of the town's
  const CL = Array.from({ length: 10 }, (_, i) => { const c = rentCloud(0.42 + (i % 3) * 0.06, i % 4 === 3 ? 'RENTED' : '$5/HR', i % 4 === 3 ? '#FF8C42' : '#FFD43B'); c.traverse((m) => { if (m.isMesh && m.material?.emissive) m.castShadow = true; }); sc.add(c); return c; });
  const RP = CL.map(() => ropeLine(sc, 0.02));
  const RAIN = rain(sc, 90);
  const cl = (i, p, t, { tie, sway = 1 } = {}) => { const c = CL[i]; c.visible = true; c.position.copy(p).add(V3(Math.sin(t * 0.9 + i) * 0.12 * sway, Math.sin(t * 1.3 + i * 1.7) * 0.15 * sway, 0)); c.rotation.y = Math.sin(t * 0.3 + i) * 0.08; c.tag.rotation.z = Math.sin(t * 2.2 + i) * 0.18; if (tie) RP[i].span(tie, c.hook()); return c; };
  const hand = (b) => { b.group.updateMatrixWorld(true); return b.hand.localToWorld(V3(0, -0.06, 0)); };

  const base = (t) => {
    Object.values(P).forEach((b) => { b.group.visible = false; b.group.rotation.set(0, 0, 0); }); crowd.forEach((b) => (b.group.visible = false)); BILLS.forEach((b) => (b.visible = false));
    CL.forEach((c) => (c.visible = false)); RP.forEach((r) => (r.visible = false)); RAIN.draw(t, V3(0, 0, 0), 1, 1, 1, false);
    [BIKE, PIG, COIN, MYBILL, SIGN10, CAN, DROP, RING].forEach((o) => (o.visible = false)); SUN.visible = false; wilt(0.45);
    shopClouds(t); BAL.forEach((b, i) => { b.rotation.z = Math.sin(t * 1.4 + i) * 0.08; b.rotation.x = Math.cos(t * 1.1 + i) * 0.06; });
    RING.visible = true; RING.position.copy(at(PH, 0.6 + Math.sin(t * 0.6) * 0.3, 0.6, -6.0 + Math.cos(t * 0.5) * 0.2)); RING.rotation.set(0, t * 0.2, 0);
  };
  const show = (b) => { b.group.visible = true; return b; };
  // a held bill in world space at a blocky's hand
  const holdBill = (b, obj = MYBILL, yaw = 0) => { obj.visible = true; obj.position.copy(hand(b)); obj.rotation.set(0, b.group.rotation.y + yaw, 0.2); };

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
  const pill = (text, k, y = 300, bg = '#FFD43B') => { if (k <= 0) return; ctx.save(); ctx.font = '900 88px Inter'; ctx.letterSpacing = '0px'; const w = ctx.measureText(text).width + 100; ctx.translate(540, y); ctx.scale(eob(clamp(k)), eob(clamp(k))); ctx.fillStyle = bg; ctx.strokeStyle = '#141418'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -64, w, 128, 64); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141418'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore(); };
  const burst = (text, v, k, rot = -0.12) => { if (k <= 0) return; const [x, y] = proj(v); ctx.save(); ctx.translate(clamp(x, 360, 720), clamp(y, 260, 1150)); ctx.rotate(rot); const s = eob(clamp(k)); ctx.scale(s, s); ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#141418'; ctx.strokeText(text, 0, 0); ctx.fillStyle = '#FFD43B'; ctx.fillText(text, 0, 0); ctx.restore(); };

  // ── S01 · HOOK (cover) "Five dollars an hour is what one cloud costs in your town." ──
  { const tH = Wd('hour', 0), t2 = Wd('cloud', 0) - 0.12;
    add({ id: 'S01a', at: 0, note: 'cover: you walk a cloud on a leash out of the CLOUD RENTAL shop toward us; low angle, push in', draw(lt, d, t, blit) {
      setC = V3(5, 0, 8); base(t); const k = eio(clamp(lt / d)), y = show(P.you);
      const p = V3(4.4 - lt * 0.32, 0, 8.4 - lt * 0.55); y.at(p.x, 0, p.z).yaw(-2.3).set({ mood: 'grin', walk: 1, phase: t * 8, armR: [150, 10], blink: blink(t) });
      cl(0, V3(p.x - 0.9, 3.1, p.z - 0.2), t, { tie: hand(y) });
      shoot(V3(0.2, 0.9, 2.2), V3(0.6, 1.0, 2.9), V3(3.4, 2.7, 7.2), V3(3.2, 2.8, 6.9), k, { fov: 58, aperture: 0.0003 }, y.headPos());
      blit(); pill('$5 AN HOUR', (t - tH + 0.1) / 0.15, 330);
    } });
    cue(0.02, 'boing', { gain: 0.5 }); cue(tH, 'ding', { gain: 0.6 });
    add({ id: 'S01b', at: t2, note: 'the shop: shopkeeper in a top hat behind the counter tips his hat; price board; crane up to the tied clouds and their $5 tags', draw(lt, d, t, blit) {
      setC = V3(5, 0, 8); base(t); const k = eio(clamp(lt / d)), kp = show(P.keep);
      kp.at(6.35, 0, 9).yaw(-Math.PI / 2).set({ mood: 'smug', armL: [0, 6], armR: [60 + Math.sin(t * 5) * 20, 10], blink: blink(t, 0.5), tilt: 0.08 });
      shoot(V3(2.6, 1.6, 12.2), V3(2.3, 2.6, 11.6), V3(6.6, 1.8, 9.6), V3(8.2, 5.8, 9.2), k, { fov: 52, aperture: 0.0003 }, V3(6.4, 1.8, 9));
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(Wd('town', 0), 'pop', { gain: 0.5 }); }

  // ── S02 · "And Saturday is your birthday pool party, so all you want is sun." ──
  { const st = cut(1), tS = Wd('Saturday', 1), t2 = Wd('so', 1) - 0.12, tW = Wd('sun', 1);
    add({ id: 'S02a', at: st, note: 'backyard party: pool, float ring, HAPPY BIRTHDAY banner, balloons; you hop by the pool; slow dolly', draw(lt, d, t, blit) {
      setC = at(PH, 0, 0, -6); base(t); const k = eio(clamp(lt / d)), y = show(P.you), hop = Math.abs(Math.sin(t * 6)) * 0.18;
      y.at(PH.x + 0.4, 0, PH.z - 4.1).yaw(1.0).set({ mood: 'laugh', armL: [160, 20], armR: [160, 20], hop, blink: blink(t) });
      shoot(at(PH, 5.6, 2.6, -3.4), at(PH, 4.6, 2.2, -3.8), at(PH, -0.8, 1.0, -5.6), at(PH, -1.0, 1.2, -6.2), k, { fov: 52, aperture: 0.0004 }, y.headPos());
      blit(); pill('SATURDAY', (t - tS + 0.1) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tS, 'pop', { gain: 0.5 }); cue(Wd('party', 1), 'sparkle', { gain: 0.5 });
    add({ id: 'S02b', at: t2, note: 'low, in front of you: you look up, hands together, pleading; a cloud hangs over your roof; bubble JUST SUN', draw(lt, d, t, blit) {
      setC = at(PH, 0, 0, -6); base(t); const k = eio(clamp(lt / d)), y = show(P.you);
      y.at(PH.x + 3.2, 0, PH.z - 5.6).face2(PH.x + 4.6, PH.z - 8.0).set({ mood: 'worried', armL: [55, -30], armR: [55, -30], blink: 0 });
      cl(0, at(PH, 0.4, 6.6, 0.2), t);
      const h = y.headPos();
      shoot(at(PH, 4.9, 0.7, -8.4), at(PH, 4.6, 0.7, -8.0), at(PH, 1.8, 3.4, -0.6), at(PH, 1.4, 4.0, 0.0), k, { fov: 56, aperture: 0.0003 }, h);
      blit(); bubble('JUST SUN.|PLEASE!', y, (t - tW + 0.2) / 0.15, 0.5);
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); cue(tW, 'pop', { gain: 0.5 }); }

  // ── S03 · "So you rent a cloud, the one over your house," ──
  { const st = cut(2), tR = Wd('rent', 2), t2 = Wd('the', 2) - 0.1, tH = Wd('house', 2);
    add({ id: 'S03a', at: st, note: 'shop counter two-shot: you slap a $5 bill down, the shopkeeper hands you a rope; pill RENT A CLOUD', draw(lt, d, t, blit) {
      setC = V3(5, 0, 8); base(t); const k = eio(clamp(lt / d)), pay = eo(clamp((t - tR) / 0.3)), y = show(P.you), kp = show(P.keep);
      y.at(5.05, 0, 8.95).face2(6.35, 9.3).set({ mood: 'smug', armR: [75 - pay * 10, 0], armL: [0, 6], blink: blink(t) });
      kp.at(6.35, 0, 9.3).yaw(-Math.PI / 2 + 0.4).set({ mood: t > tR ? 'grin' : 'happy', armR: [80, 0], armL: [0, 6], blink: blink(t, 1) });
      holdBill(y); if (pay > 0) MYBILL.position.lerp(V3(5.7, 1.03, 8.8), pay);
      shoot(V3(2.3, 3.1, 4.9), V3(2.8, 2.9, 5.5), V3(5.7, 1.4, 9.1), V3(6.2, 2.3, 8.8), k, { fov: 48, aperture: 0.0004 }, V3(5.7, 1.4, 9.0));
      blit(); pill('RENT A CLOUD', (t - tR + 0.05) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tR, 'slam', { gain: 0.5 }); cue(tR + 0.25, 'ding', { gain: 0.5 });
    add({ id: 'S03b', at: t2, note: 'your house, wide: the cloud over the roof, its rope down to you on the lawn; you tug, the cloud lurches; crane down', draw(lt, d, t, blit) {
      setC = PH; base(t); const k = eio(clamp(lt / d)), tug = Math.max(0, Math.sin((t - t2) * 5)), y = show(P.you);
      y.at(PH.x + 1.6, 0, PH.z + 4.2).yaw(Math.PI - 0.2).set({ mood: 'determined', armR: [150, 0], armL: [150, -10], lean: -0.15 - tug * 0.1, blink: blink(t) });
      cl(0, at(PH, 0.6 + tug * 0.3, 6.6, 0.5), t, { tie: hand(y) });
      shoot(at(PH, 6.5, 3.6, 12.5), at(PH, 5.5, 2.4, 11.0), at(PH, 0.6, 4.0, 0.5), at(PH, 1.0, 3.2, 1.5), k, { fov: 50, aperture: 0.0003 }, y.headPos());
      blit(); pill('YOUR HOUSE', (t - tH + 0.1) / 0.15, 300);
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); cue(tH, 'boing', { gain: 0.5 }); }

  // ── S04 · "and drag it across town on a rope." ──
  { const st = cut(3), tD = Wd('drag', 3), tR = Wd('rope', 3);
    add({ id: 'S04', at: st, note: 'street, low and ahead: you haul the rope over your shoulder walking at us, the cloud follows above; sweat', draw(lt, d, t, blit) {
      setC = V3(0, 0, -6); base(t); const k = eio(clamp(lt / d)), y = show(P.you), p = V3(-1.2, 0, -11 + lt * 0.9);
      y.at(p.x, 0, p.z).yaw(0).set({ mood: 'determined', walk: 1, phase: t * 6, armR: [170, -10], armL: [165, 10], lean: 0.25, blink: blink(t) });
      cl(0, V3(p.x + 0.4, 4.4, p.z - 3.4), t, { tie: hand(y) });
      shoot(V3(0.6, 0.6, -3.2), V3(0.4, 0.7, -3.9), V3(-1.1, 1.8, -9.5), V3(-0.9, 2.3, -9.8), k, { fov: 50, aperture: 0.0004 }, y.headPos());
      blit(); pill('ACROSS TOWN', (t - tD) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tD, 'thud', { gain: 0.5 }); cue(tR, 'boing', { gain: 0.4 }); }

  // ── S05 · "But the next cloud drifts right in." ──
  { const st = cut(4), tN = Wd('next', 4), tI = Wd('in', 4);
    add({ id: 'S05', at: st, note: 'back home, sunny lawn: a new cloud slides in over your roof; you whip round, shocked', draw(lt, d, t, blit) {
      setC = PH; base(t); const k = eio(clamp(lt / d)), m = eio(clamp((t - st) / (tI - st + 0.1))), y = show(P.you);
      y.at(PH.x + 2.2, 0, PH.z + 5.0).yaw(t > tN ? 0.5 : Math.PI + 0.4).set({ mood: t > tN ? 'shock' : 'happy', armL: [t > tN ? 40 : 0, 45], armR: [t > tN ? 40 : 0, 45], blink: blink(t) });
      cl(1, at(PH, 9 - m * 8.6, 6.6, 0.4), t);
      shoot(at(PH, 4.6, 1.2, 10.6), at(PH, 4.2, 1.4, 9.6), at(PH, 1.5, 3.4, 1.5), at(PH, 1.2, 3.8, 1.0), k, { fov: 54, aperture: 0.0003 }, y.headPos());
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(tN, 'slide', { gain: 0.4 }); cue(tI, 'thud', { gain: 0.6 }); }

  // ── S06 · "So you rent that one too. And the next one." ──
  { const st = cut(5), tT = Wd('too', 5), t2 = Wd('And', 5) - 0.1, tN = Wd('next', 5);
    add({ id: 'S06a', at: st, note: 'shop counter, closer: another bill slapped down; the shopkeeper grins wider; two ropes in your hand now', draw(lt, d, t, blit) {
      setC = V3(5, 0, 8); base(t); const k = eio(clamp(lt / d)), pay = eo(clamp((t - tT + 0.25) / 0.25)), y = show(P.you), kp = show(P.keep);
      y.at(5.0, 0, 8.8).yaw(Math.PI / 2 + 0.15).set({ mood: 'angry', armR: [80, 0], armL: [150, 10], blink: blink(t) });
      kp.at(6.35, 0, 9.0).yaw(-Math.PI / 2 - 0.2).set({ mood: 'laugh', armR: [40, 20], armL: [40, 20], blink: blink(t, 1) });
      holdBill(y); if (pay > 0) MYBILL.position.lerp(V3(5.7, 1.03, 8.9), pay);
      const hl = y.armL; y.group.updateMatrixWorld(true); const hp = hl.localToWorld(V3(0, -0.62, 0.07));
      cl(0, V3(3.2, 5.8, 6.6), t, { tie: hp }); cl(1, V3(2.4, 6.4, 10.2), t, { tie: hp });
      shoot(V3(3.0, 2.0, 12.8), V3(3.4, 1.8, 12.1), V3(5.4, 1.8, 8.9), V3(5.3, 2.4, 8.8), k, { fov: 50, aperture: 0.0008 }, V3(5.6, 1.4, 8.9));
      blit(); pill('2 CLOUDS', (t - tT) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tT, 'slam', { gain: 0.5 }); cue(tT + 0.2, 'ding', { gain: 0.4 });
    add({ id: 'S06b', at: t2, note: 'street orbit: more clouds pop in above you one by one, ropes bunching in your fist; counter pill climbs', draw(lt, d, t, blit) {
      setC = V3(0, 0, 0); base(t); const k = eio(clamp(lt / d)), y = show(P.you), n = 2 + Math.floor(clamp((t - t2) / Math.max(0.3, d - 0.3)) * 4.99);
      y.at(-1.0, 0, 2).yaw(0.3).set({ mood: n > 4 ? 'worried' : 'determined', armR: [165, 5], armL: [0, 8], blink: blink(t) });
      const hp = hand(y), POS = [[-2.6, 6.2, 0.2], [0.8, 6.8, -0.8], [-0.6, 8.2, -3.2], [2.6, 7.6, 1.4], [-3.6, 8.6, -2.6], [1.8, 9.2, -4.0], [-1.8, 7.2, 3.2]];
      for (let i = 0; i < Math.min(n, 7); i++) { const pk = i < 2 ? 1 : eob(clamp((t - t2 - (i - 2) * (d / 5)) / 0.2)); const c = cl(i, V3(POS[i][0] - 1.0, POS[i][1] - 1.6, POS[i][2] + 2), t, { tie: hp }); c.scale.setScalar(Math.max(0.01, pk)); }
      const a = 0.5 + lt * 0.35; shoot(V3(-1.0 + Math.sin(a) * 5.6, 1.2 + lt * 0.3, 2 + Math.cos(a) * 5.6), V3(-1.0 + Math.sin(a + 0.15) * 5.2, 1.4 + lt * 0.3, 2 + Math.cos(a + 0.15) * 5.2), V3(-1.0, 3.6, 1.4), null, k, { fov: 60, aperture: 0.0002 }, y.headPos());
      blit(); pill(`${Math.min(n, 7)} CLOUDS`, (t - t2) / 0.12, 300);
      CL.forEach((c) => c.scale.setScalar(1));
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); [0, 1, 2, 3, 4].forEach((i) => cue(t2 + i * ((cut(6) - t2) / 5), 'pop', { gain: 0.45 })); }

  // ── S07 · "By Friday, you've spent every birthday dollar," ──
  { const st = cut(6), tF = Wd('Friday', 6), tE = Wd('every', 6);
    add({ id: 'S07', at: st, note: 'close: you shake your upside-down piggy bank over the counter, one last coin drops; shopkeeper behind a cash pile', draw(lt, d, t, blit) {
      setC = V3(5, 0, 8); base(t); const k = eio(clamp(lt / d)), y = show(P.you), kp = show(P.keep), sh = Math.sin(t * 22) * 0.06;
      y.at(5.05, 0, 8.6).yaw(Math.PI / 2 - 0.35).set({ mood: t > tE ? 'sad' : 'worried', armR: [110, -12], armL: [110, 12], tilt: sh * 0.5, blink: 0 });
      kp.at(6.4, 0, 9.4).yaw(-Math.PI / 2 - 0.3).set({ mood: 'smug', armR: [0, 6], armL: [0, 6], blink: blink(t, 1.3) });
      const hp = hand(y); PIG.visible = true; PIG.position.copy(hp).add(V3(0.3, 0.38 + sh, -0.18)); PIG.rotation.set(0, -0.6, 0); PIG.rotateZ(Math.PI + sh * 2);
      const cf = clamp((t - tE) / 0.5); COIN.visible = t > tE - 0.05; COIN.position.copy(PIG.position).add(V3(0, 0.05 - cf * cf * 0.4, 0)); COIN.rotation.set(t * 6, 0, 0.5);
            const c = PIG.position.clone();
      shoot(c.clone().add(V3(-2.2, 0.5, 3.0)), c.clone().add(V3(-1.8, 0.4, 2.5)), c.clone().add(V3(0.3, -0.2, 0)), null, k, { fov: 46, aperture: 0.0010 }, c);
            blit(); pill('FRIDAY', (t - tF + 0.1) / 0.15, 300); pill('$0 LEFT', (t - tE - 0.3) / 0.15, 470, '#FF5A7A');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tF, 'pop', { gain: 0.4 }); cue(tE + 0.3, 'tock', { gain: 0.6 }); }

  // ── S08 · "towing every cloud in town behind your bike." ──
  { const st = cut(7), t2 = Wd('behind', 7) - 0.1, tB = Wd('bike', 7);
    const train = (t, bp, dir = 1) => { for (let i = 0; i < 10; i++) { const row = Math.floor(i / 2), side = i % 2 ? 1 : -1; cl(i, V3(bp.x + side * (1.3 + row * 0.25) + Math.sin(i * 1.7) * 0.4, 4.6 + row * 0.9 + (i % 3) * 0.3, bp.z - dir * (3 + row * 2.6)), t, { tie: BIKE.localToWorld(V3(0, 0.85, -0.7)) }); } };
    const ride = (t, x, z, yaw) => { BIKE.visible = true; BIKE.position.set(x, 0, z); BIKE.rotation.set(0, yaw, 0); BIKE.wheels.forEach((w) => (w.rotation.x = t * 9)); BIKE.pedal.rotation.x = t * 6; BIKE.updateMatrixWorld(true);
      const y = show(P.you); y.at(x, 0, z).yaw(yaw); y.group.position.add(V3(Math.sin(yaw) * -0.12, 0, Math.cos(yaw) * -0.12)); y.set({ mood: 'laugh', armR: [70, 8], armL: [70, -8], lean: 0.2, blink: 0 }); sitDown(y, 0.86);
      y.legL.rotation.x = -1.0 + Math.sin(t * 6) * 0.5; y.legR.rotation.x = -1.0 - Math.sin(t * 6) * 0.5; return y; };
    add({ id: 'S08a', at: st, note: 'street, low by a droopy flower bed: you pedal at us towing a long train of clouds; neighbour with an empty can watches', draw(lt, d, t, blit) {
      setC = V3(0, 0, 0); base(t); const k = eio(clamp(lt / d)), bp = V3(1.0, 0, -6 + lt * 2.6);
      ride(t, bp.x, bp.z, 0); train(t, bp);
      const n = show(P.nb); n.at(6.2, 0, 3.2).face2(bp.x, bp.z).set({ mood: 'sad', armR: [60, 0], blink: blink(t) }); CAN.visible = true; CAN.position.copy(hand(n)).add(V3(0, -0.35, 0)); CAN.rotation.set(0.5, n.group.rotation.y, 0);
      shoot(V3(4.2, 0.5, 6.6), V3(3.6, 0.6, 5.6), V3(0.8, 2.8, -6.0), V3(0.8, 3.2, -4.0), k, { fov: 56, aperture: 0.0003 }, V3(bp.x, 1, bp.z));
      blit(); pill('EVERY CLOUD', (t - Wd('every', 7)) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'chug', { gain: 0.3 });
    add({ id: 'S08b', at: t2, note: 'high crane beside the street: the cloud train snakes behind the tiny bike down the whole road', draw(lt, d, t, blit) {
      setC = V3(0, 0, 0); base(t); const k = eio(clamp(lt / d)), bp = V3(1.0, 0, -1 + (t - t2) * 2.6);
      ride(t, bp.x, bp.z, 0); train(t, bp);
      shoot(V3(-9, 9.5, bp.z + 9), V3(-8, 11, bp.z + 7), V3(0.8, 2.2, bp.z - 3), null, k, { fov: 54, aperture: 0.0001 }, V3(1, 3, bp.z - 5));
      blit();
    } });
    cue(t2, 'whoosh', { gain: 0.4 }); cue(tB, 'boing', { gain: 0.5 }); }

  // ── S09 · "Saturday: not one cloud in the sky." ──
  { const st = cut(8), tS = Wd('Saturday', 8), tK = Wd('sky', 8);
    add({ id: 'S09', at: st, note: 'backyard: you lounge on the float ring in the pool, smug; crane up past you to a clear sky and a big blocky sun', draw(lt, d, t, blit) {
      setC = at(PH, 0, 0, -6); base(t); SUN.visible = true; const k = eio(clamp(lt / d)), y = show(P.you);
      RING.position.copy(at(PH, 0.3, 0.6, -6.6)); RING.rotation.set(0, 0, 0);
      y.at(PH.x + 0.3, 0, PH.z - 6.6).face2(PH.x + 1.5, PH.z - 2.8); y.set({ mood: 'smug', armL: [150, 40], armR: [150, 40], blink: blink(t), tilt: 0.12 }); sitDown(y, 0.62);
      shoot(at(PH, 1.8, 2.2, -2.4), at(PH, 1.2, 2.0, -3.2), at(PH, 0.3, 0.8, -6.8), at(PH, 1.0, 7.0, -20), k, { fov: 54, aperture: 0.0002 }, at(PH, 0.3, 1, -6.6));
      blit(); pill('SATURDAY', (t - tS + 0.1) / 0.15, 300); pill('0 CLOUDS', (t - tK + 0.1) / 0.15, 470, '#4FC3F7');
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tS, 'sparkle', { gain: 0.6 }); cue(tK, 'ding', { gain: 0.5 }); }

  // the crowd on your front lawn, facing the door
  const crowdAt = (t, f, dz = 0) => crowd.forEach((b, i) => { const r = Math.floor(i / 4), c = i % 4; b.group.visible = true; b.at(PH.x - 2.1 + c * 1.35 + (r % 2) * 0.5, 0, PH.z + 3.2 + dz + r * 1.3).face2(DOORP.x, DOORP.z).set(f(i)); });
  const waveBills = (t) => crowd.forEach((b, i) => { BILLS[i].visible = true; BILLS[i].position.copy(hand(b)).add(V3(0, 0.1, 0)); BILLS[i].rotation.set(0, b.group.rotation.y, Math.sin(t * 9 + i) * 0.4); });

  // ── S10 · "Then the doorbell rings." ──
  { const st = cut(9), tD = Wd('doorbell', 9), tR = Wd('rings', 9);
    add({ id: 'S10', at: st, note: 'front door close: a finger jabs the doorbell, the door rattles; DING DONG burst', draw(lt, d, t, blit) {
      setC = PH; base(t); const k = eio(clamp(lt / d)), jab = Math.max(0, Math.sin((t - tD) * 10)) * (t > tD - 0.1 ? 1 : 0);
      const c = crowd[0]; c.group.visible = true; c.at(PH.x + 0.95, 0, PH.z + 3.05).yaw(Math.PI + 0.25).set({ mood: 'worried', armR: [88 + jab * 6, -8], armL: [0, 6], lean: jab * 0.05, blink: blink(t) });
      HOME.position.x = PH.x + (t > tR ? Math.sin(t * 50) * 0.01 : 0);
      shoot(at(PH, -2.4, 1.5, 4.8), at(PH, -1.9, 1.4, 4.2), at(PH, 0.6, 1.2, 2.1), null, k, { fov: 48, aperture: 0.0008 }, at(PH, 0.75, 1.2, 2.06));
      HOME.position.x = PH.x;
      blit(); burst('DING DONG!', at(PH, -0.2, 2.4, 2.2), (t - tR + 0.05) / 0.15);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tD, 'ding', { gain: 0.8 }); cue(tR, 'ding', { gain: 0.7 }); }

  // ── S11 · "It's the whole town, waving cash." ──
  { const st = cut(10), tT = Wd('town', 10), tC = Wd('cash', 10);
    add({ id: 'S11', at: st, note: 'door open: you in the doorway, jaw dropped; the whole town on your lawn waving bills; push in', draw(lt, d, t, blit) {
      setC = PH; base(t); const k = eio(clamp(lt / d)), y = show(P.you);
      y.at(PH.x, 0, PH.z + 2.25).yaw(0).set({ mood: 'shock', armL: [30, 40], armR: [30, 40], blink: 0 });
      crowdAt(t, (i) => ({ mood: ['angry', 'worried', 'determined'][i % 3], armR: t > tC - 0.3 ? [160 + Math.sin(t * 9 + i) * 15, 10] : [60, 0], armL: [0, 6], hop: Math.abs(Math.sin(t * 7 + i)) * 0.06, blink: blink(t, i) }));
      waveBills(t);
      shoot(at(PH, 5.4, 3.2, 7.6), at(PH, 4.6, 2.8, 6.8), at(PH, -0.2, 1.1, 3.0), at(PH, 0.0, 1.2, 2.8), k, { fov: 54, aperture: 0.0003 }, at(PH, 0, 1.2, 3.6));
      blit(); pill('THE WHOLE TOWN', (t - tT + 0.05) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(tT, 'slam', { gain: 0.6 }); cue(tC, 'sparkle', { gain: 0.5 }); }

  // ── S12 · "It hasn't rained in a month, and every garden is dying." ──
  { const st = cut(11), tM = Wd('month', 11), t2 = Wd('and', 11) - 0.1, tD = Wd('dying', 11);
    add({ id: 'S12a', at: st, note: 'neighbour garden: she tips her watering can over the dry bed, ONE drop falls; pill NO RAIN: 1 MONTH', draw(lt, d, t, blit) {
      setC = NB; base(t); wilt(0.75); const k = eio(clamp(lt / d)), n = show(P.nb), tip = eo(clamp(lt / 0.6));
      n.at(NB.x + 0.9, 0, NB.z + 3.0).yaw(-Math.PI / 2 - 0.2).set({ mood: 'sad', armR: [70, 0], armL: [0, 6], blink: blink(t) });
      CAN.visible = true; CAN.position.copy(hand(n)).add(V3(-0.05, -0.2, 0)); CAN.rotation.set(0, n.group.rotation.y, 0); CAN.rotateX(0.2 + tip * 0.7);
      const df = ((t - st - 0.6) % 1.4) / 1.4; DROP.visible = t > st + 0.6 && df < 0.6; DROP.position.copy(CAN.localToWorld(V3(0, 0.48, 0.6))).add(V3(0, -df * 1.2, 0));
      shoot(at(NB, -4.4, 2.7, 9.8), at(NB, -3.7, 2.3, 8.8), at(NB, -0.7, 0.9, 3.0), null, k, { fov: 48, aperture: 0.0004 }, at(NB, -0.2, 0.9, 3.0));
      blit(); pill('NO RAIN: 1 MONTH', (t - tM + 0.1) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.9, 'plop', { gain: 0.5 }); cue(tM, 'pop', { gain: 0.4 });
    add({ id: 'S12b', at: t2, note: 'wide raised: the whole dry garden droops and browns, neighbour slumps with her empty can', draw(lt, d, t, blit) {
      setC = NB; base(t); const k = eio(clamp(lt / d)); wilt(0.55 + 0.45 * eio(clamp((t - t2) / (tD - t2 + 0.3))));
      // wide, raised: the whole dry garden, the house and the neighbour slumping with her empty can (was an unreadable macro)
      const n = show(P.nb); n.at(NB.x + 0.9, 0, NB.z + 3.0).yaw(-Math.PI / 2 + 0.5).set({ mood: 'sad', armR: [10, 0], armL: [0, 6], blink: blink(t), tilt: -0.12 });
      CAN.visible = true; CAN.position.copy(hand(n)).add(V3(0, -0.25, 0)); CAN.rotation.set(0, n.group.rotation.y, 0);
      shoot(at(NB, -1.6, 4.8, 10.6), at(NB, -0.8, 3.6, 8.8), at(NB, -0.6, 0.6, 3.0), null, k, { fov: 50, aperture: 0.0003 }, at(NB, -1.2, 0.6, 3.0));
      blit(); pill('EVERY GARDEN', (t - Wd('garden', 11) + 0.05) / 0.15, 300, '#FF5A7A');
    } });
    cue(t2, 'whoosh', { gain: 0.3 }); cue(tD, 'thud', { gain: 0.5 }); }

  // herd at the post
  const herd = (t) => { const H = [[-1.6, 5.6, -1.2], [1.4, 6.0, -0.6], [-0.2, 7.2, -3.0], [2.6, 7.6, -3.4], [-2.8, 7.8, -3.6], [0.6, 8.8, -5.4], [-1.6, 9.6, -6.2], [2.8, 9.4, -6.8], [-3.6, 6.6, 0.6], [3.4, 5.4, 1.0]];
    H.forEach(([x, y, z], i) => cl(i, at(HP, x, y, z), t, { tie: at(HP, 0, 1.25, 0) })); };

  // ── S13 · "And you own every cloud." ──
  { const st = cut(12), tY = Wd('you', 12), tC = Wd('cloud', 12);
    add({ id: 'S13', at: st, note: 'side yard: you at the MINE post, sly grin; crane up the ropes to the whole herd of clouds', draw(lt, d, t, blit) {
      setC = HP; base(t); const k = eio(clamp(lt / d)), y = show(P.you);
      y.at(HP.x - 0.8, 0, HP.z + 0.9).yaw(0.5).set({ mood: 'smug', armL: [0, 6], armR: [60, 30], blink: blink(t), tilt: 0.1 });
      herd(t);
      shoot(at(HP, -2.6, 1.0, 4.6), at(HP, -3.4, 1.6, 6.4), y.headPos(), at(HP, 0, 5.6, -2.4), k, { fov: 52, aperture: 0.0003 }, y.headPos());
      blit(); pill('ALL YOURS', (t - tC + 0.1) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tY, 'pop', { gain: 0.4 }); cue(tC, 'sparkle', { gain: 0.6 }); }

  // ── S14 · "So now it's ten dollars an hour." ──
  { const st = cut(13), tT = Wd('ten', 13), tH = Wd('hour', 13);
    add({ id: 'S14', at: st, note: 'front door: you hold up a $10/HR sign and wink; the crowd cheers waving cash; behind them a rented cloud rains on a garden that perks up', draw(lt, d, t, blit) {
      setC = PH; base(t); const k = eio(clamp(lt / d)), y = show(P.you);
      y.at(PH.x + 0.1, 0, PH.z + 2.4).yaw(-0.5).set({ mood: t > tH ? 'wink' : 'grin', armR: [140, 0], armL: [0, 6], blink: 0 });
      SIGN10.visible = true; SIGN10.position.copy(hand(y)).add(V3(0, 0.35, 0.05)); SIGN10.rotation.set(0, -0.5, Math.sin(t * 4) * 0.05);
      crowdAt(t, (i) => ({ mood: 'laugh', armR: [160 + Math.sin(t * 9 + i) * 15, 10], armL: [0, 6], hop: Math.abs(Math.sin(t * 8 + i)) * 0.12, blink: blink(t, i) }), 1.6);
      waveBills(t);
      const rc = at(PH, 2.2, 4.0, 2.4); cl(9, rc, t); RAIN.draw(t, rc.clone().add(V3(0, -0.5, 0)), 2.4, 0.9, 3.5, true);
      BEDS[1].set(0.6 - 0.6 * eio(clamp((t - st) / d)));
      shoot(at(PH, -2.6, 1.6, 3.9), at(PH, -2.1, 1.6, 3.6), at(PH, 0.4, 1.7, 3.0), at(PH, 0.3, 1.8, 2.8), k, { fov: 52, aperture: 0.0004 }, y.headPos());
      blit(); pill('$10 AN HOUR', (t - tT + 0.05) / 0.15, 300);
    } });
    cue(st, 'whoosh', { gain: 0.3 }); cue(tT, 'ding', { gain: 0.6 }); cue(tH, 'sparkle', { gain: 0.6 }); cue(tH + 0.3, 'boing', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
