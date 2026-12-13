// THE MAN WHO TURNED PUDDING INTO FREE FLIGHTS (Block Town, Stories lane, true story, second person).
// Sets: your living room HS (-40, 0, -30) buried in pudding cases; the grocery store G (-40, 0, 30);
// the charity hall C (40, 0, 30); the plane cabin PL (40, 0, -30); the town street (your house at x -9 z 0) + the sky.
// Every shot moves the camera; reveals land on their words.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Blocky, town, puffs, bx, sign, room, puddingPack, puddingCase, puddingShelf, barcode, airliner, calendarPage, deskPhone, paperStack } from './core/blocky.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.3 + 0.7 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.1) < 0.12 ? 1 : 0);
const W = (w, i, f = 0.5) => { try { return Wd(w, i); } catch (e) { return L(i) + (Le(i) - L(i)) * f; } };
const fmt = (n) => Math.round(n).toLocaleString('en-US');

const LOOK = {
  you: { shirt: '#FF8C42', pants: '#2E4E8A', skin: '#F6C945', hair: 'short', hairCol: '#6B3E1E', glasses: 1, belt: '#3A2A22' },
  cashier: { shirt: '#2E9A6A', pants: '#3A3A55', skin: '#E8B48A', hair: 'bun', hairCol: '#2A1A10', hat: 'cap', hatCol: '#2E9A6A' },
};
const SKINS = ['#F6C945', '#E8B48A', '#B97A55', '#F2D0B0'];
const HCOL = ['#2A1A10', '#F2C230', '#6B3E1E', '#141418', '#B5553C'];

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(38);
  const LK = { bloom: 0.2, aperture: 0.0009, maxblur: 0.006, sat: 1.18, exposure: 1.1 };
  const shoot = (from, to, at, at2, k, look = {}, focusAt) => {
    const fov = look.fov || 38; if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const tgt = at2 ? mix(at, at2, k) : at; cam.position.copy(mix(from, to, k)); cam.lookAt(tgt); cam.updateMatrixWorld();
    E.render(TW.scene, cam, { ...LK, ...look, focus: cam.position.distanceTo(focusAt || tgt) });
  };

  // ── the map ───────────────────────────────────────────────
  const TW = town(E), sc = TW.scene;
  const POOF = puffs(sc, 40);

  // your house on the street (x -9 z 0, front faces +x): pudding cases piled on the lawn, porch and in the windows
  const yard = new THREE.Group(); sc.add(yard);
  for (let i = 0; i < 34; i++) {
    const c = puddingCase(1.0); const col = i % 6, row = Math.floor(i / 6);
    c.position.set(-6.55 + (row % 2) * 0.15 + (i % 2) * 0.05, row * 0.5, -2.6 + col * 0.86 + (row % 2) * 0.3 + (col > 2 ? 0.9 : 0)); c.rotation.y = Math.PI / 2 + (rnd(i) - 0.5) * 0.3; yard.add(c);
  }
  [[-6.6, 3.0, -1.6], [-6.6, 3.0, 1.6]].forEach(([x, y, z]) => { for (let j = 0; j < 2; j++) { const c = puddingCase(0.9); c.position.set(x + 0.1, 1.45 + j * 0.45, z + (j - 0.5) * 0.4); c.rotation.y = Math.PI / 2; yard.add(c); } });
  const yardFall = [0, 1, 2].map(() => { const c = puddingCase(1.0); sc.add(c); return c; });

  // ── living room (HS) ──
  const HS = V3(-40, 0, -30);
  const lr = room({ w: 9, d: 7, h: 4.4, wall: '#F2E6CF', side: '#E8DCC2', floor: '#B5553C' }); lr.position.copy(HS); sc.add(lr);
  const hw = (o, x, y, z) => { o.position.set(HS.x + x, y, HS.z + z); sc.add(o); return o; };
  const towers = [];
  const TP = [[-4.0, -3.0, 6], [-3.2, -3.0, 7], [-2.4, -3.0, 5], [-1.6, -3.0, 8], [-0.8, -3.0, 6], [0.0, -3.0, 7], [0.8, -3.0, 5],
    [-4.0, -2.3, 5], [-3.2, -2.3, 4], [-4.0, -1.6, 6], [-4.0, -0.9, 4], [-4.0, -0.2, 5], [-3.2, -1.2, 3], [3.8, -1.0, 6], [3.8, -0.2, 7], [3.8, 0.6, 5], [3.0, 0.2, 3], [3.8, 1.4, 4], [-3.6, 1.0, 3], [-2.8, 1.6, 2]];
  TP.forEach(([x, z, n], i) => { const g = new THREE.Group(); for (let j = 0; j < n; j++) { const c = puddingCase(1.0); c.position.set((rnd(i * 9 + j) - 0.5) * 0.08, j * 0.5, 0); c.rotation.y = (rnd(i + j * 3) - 0.5) * 0.25; g.add(c); } hw(g, x, 0, z); towers.push(g); });
  const cal = calendarPage('MAY', 31, 1.0); hw(cal, 1.6, 2.4, -3.37);
  const calRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 28), new THREE.MeshBasicMaterial({ color: '#D8343F', toneMapped: false })); sc.add(calRing);
  const lwin = new THREE.Group(); bx(1.6, 1.2, 0.08, '#9FD8F2', 0, 0, 0, lwin, 0.04); bx(1.7, 0.1, 0.14, '#FFFFFF', 0, 0, 0.03, lwin, 0.01); bx(0.1, 1.2, 0.14, '#FFFFFF', 0, 0, 0.03, lwin, 0.01); hw(lwin, 3.5, 2.6, -3.38);
  const couch = new THREE.Group(); bx(2.2, 0.45, 0.9, '#3C7BE0', 0, 0.3, 0, couch, 0.03); bx(2.2, 0.6, 0.25, '#2E5FB8', 0, 0.75, -0.35, couch, 0.03); [-1, 1].forEach((s) => bx(0.25, 0.65, 0.9, '#2E5FB8', s * 1.1, 0.4, 0, couch, 0.03)); hw(couch, 1.9, 0, -2.1);
  const sideT = new THREE.Group(); bx(0.7, 0.08, 0.6, '#7A4A2E', 0, 0.75, 0, sideT, 0.02); bx(0.6, 0.72, 0.5, '#8A5A36', 0, 0.36, 0, sideT, 0.02); hw(sideT, 1.0, 0, 0.6);
  const phone = deskPhone('#D8343F'); hw(phone, 1.0, 0.79, 0.6); phone.rotation.y = -0.5;
  const pile = new THREE.Group(); for (let i = 0; i < 46; i++) { const b = barcode(1.0, i); b.rotation.set(-Math.PI / 2 + (rnd(i) - 0.5) * 0.3, 0, rnd(i * 3) * 6.28); b.position.set((rnd(i * 5) - 0.5) * 0.9, 0.02 + i * 0.006, (rnd(i * 7) - 0.5) * 0.7); pile.add(b); } hw(pile, -1.0, 0, 0.9);
  const falling = [0, 1, 2, 3, 4].map(() => { const c = puddingCase(1.0); sc.add(c); return c; });
  const taxForm = sign('TAX WRITE-OFF', 0.62, 0.42, '#FFFFFF', '#2E7A3A'); sc.add(taxForm);
  const loosePack = puddingPack(1.3, 7); sc.add(loosePack);
  const looseCode = barcode(1.3, 77); sc.add(looseCode);

  // ── grocery store (G) ──
  const G = V3(-40, 0, 30);
  const st = room({ w: 12, d: 9, h: 4.6, wall: '#F4EFE4', side: '#E9E2D2', floor: '#D9DCE3', trim: '#2E9A6A' }); st.position.copy(G); sc.add(st);
  const gw = (o, x, y, z) => { o.position.set(G.x + x, y, G.z + z); sc.add(o); return o; };
  const shelf = puddingShelf(4.8, 4); gw(shelf, -0.6, 0, -3.95);
  const tag = sign('25¢', 0.62, 0.34, '#FFD43B', '#D8343F'); gw(tag, 0.6, 0.62, -3.53);
  gw(sign('FREE AIR MILES!', 3.0, 0.62, '#2E7BE0', '#FFFFFF'), -0.6, 2.75, -4.33);
  gw(sign('10 CODES = 1,000 MILES', 3.8, 0.55, '#FFFFFF', '#2E4E8A'), -0.6, 3.45, -4.33);
  gw(sign('GROCERY', 3.0, 0.7, '#2E9A6A', '#FFFFFF'), 3.6, 3.7, -4.33);
  const promo = sign('FREE MILES!', 0.42, 0.18, '#D8343F', '#FFFFFF'); sc.add(promo);
  // other-goods shelves (dense set dressing): coloured boxes, cans, bottles
  const goods = (w, seed) => { const g = new THREE.Group(); const h = 2.5; bx(w, h, 0.08, '#E5E7EE', 0, h / 2, -0.32, g, 0.02); [-1, 1].forEach((s) => bx(0.08, h, 0.7, '#B8BCC8', s * w / 2, h / 2, 0, g, 0.02));
    for (let r = 0; r < 4; r++) { const y = 0.15 + r * 0.58; bx(w, 0.06, 0.7, '#C9CCD3', 0, y, 0, g, 0.015); for (let i = 0; i < Math.floor(w / 0.32); i++) { const c = ['#D8343F', '#F2C230', '#3C7BE0', '#4FB04A', '#FF8C42', '#B98ACF', '#7FC8E8'][Math.floor(rnd(seed + r * 13 + i) * 7)]; const hh = 0.25 + rnd(seed * 3 + i + r) * 0.2; bx(0.26, hh, 0.22, c, -w / 2 + 0.2 + i * 0.32, y + 0.03 + hh / 2, 0.05, g, 0.012); } }
    return g; };
  const gL = goods(3.6, 5); gw(gL, -5.6, 0, -1.6); gL.rotation.y = Math.PI / 2;
  const gB = goods(2.4, 9); gw(gB, 3.8, 0, -3.95);
  const water = new THREE.Group(); for (let i = 0; i < 12; i++) bx(0.3, 0.4, 0.3, '#9FD8F2', (i % 4) * 0.32, 0.2 + Math.floor(i / 4) * 0.42, 0, water, 0.012); gw(water, 4.6, 0, -1.2);
  gw(sign('Y2K READY?', 1.5, 0.4, '#FFD43B', '#141418'), 5.2, 1.6, -1.2).rotation.y = -0.4;
  // checkout
  const counter = new THREE.Group(); bx(2.8, 0.95, 0.8, '#B5553C', 0, 0.475, 0, counter, 0.04); bx(2.8, 0.06, 0.6, '#2A2A30', 0, 0.98, 0, counter, 0.01);
  bx(0.55, 0.4, 0.45, '#3A3A44', 1.15, 1.2, -0.15, counter, 0.02); bx(0.4, 0.25, 0.06, '#8FE38F', 1.15, 1.52, -0.34, counter, 0.01); gw(counter, 3.2, 0, 1.2);
  const belt = new THREE.Group(); for (let i = 0; i < 8; i++) { const c = puddingCase(0.8); c.position.set(-1.1 + (i % 4) * 0.55, 1.0 + Math.floor(i / 4) * 0.4, (rnd(i) - 0.5) * 0.1); c.rotation.y = (rnd(i * 3) - 0.5) * 0.3; belt.add(c); } gw(belt, 1.8, 0, 1.2);
  const lane = sign('CHECKOUT 1', 1.6, 0.4, '#D8343F', '#FFFFFF'); gw(lane, 3.2, 2.6, 0.9);
  // shopping cart (basket on wheels) + its load of cases
  const mkCart = () => { const g = new THREE.Group(); const m = '#B8BCC8';
    bx(1.0, 0.04, 0.62, m, 0, 0.45, 0, g, 0.01); [-1, 1].forEach((s) => { bx(1.0, 0.5, 0.03, m, 0, 0.7, s * 0.31, g, 0.008); bx(0.03, 0.5, 0.62, m, s * 0.5, 0.7, 0, g, 0.008); });
    bx(0.04, 0.5, 0.6, '#D8343F', -0.62, 1.05, 0, g, 0.01); [[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].forEach(([x, z]) => { bx(0.03, 0.4, 0.03, m, x, 0.25, z, g, 0); bx(0.1, 0.1, 0.05, '#2A2A30', x, 0.05, z, g, 0.008); });
    g.load = []; for (let i = 0; i < 9; i++) { const c = puddingCase(0.62); c.position.set(-0.25 + (i % 2) * 0.48, 0.48 + Math.floor(i / 2) * 0.31, (rnd(i) - 0.5) * 0.1); c.rotation.y = (rnd(i * 7) - 0.5) * 0.3; g.add(c); g.load.push(c); }
    g.fill = (k) => g.load.forEach((c, i) => (c.visible = i < Math.round(k * g.load.length))); return g; };
  const cart = mkCart(); sc.add(cart);

  // ── charity hall (C) ──
  const C = V3(40, 0, 30);
  const hall = room({ w: 11, d: 8, h: 4.4, wall: '#E3EEF7', side: '#D3E2EE', floor: '#9A6B4A', trim: '#D8343F' }); hall.position.copy(C); sc.add(hall);
  const cw = (o, x, y, z) => { o.position.set(C.x + x, y, C.z + z); sc.add(o); return o; };
  const table = new THREE.Group(); bx(5.4, 0.1, 1.1, '#E9E4DA', 0, 0.85, 0, table, 0.02); [[-2.5, -0.45], [2.5, -0.45], [-2.5, 0.45], [2.5, 0.45]].forEach(([x, z]) => bx(0.1, 0.8, 0.1, '#7A7F8C', x, 0.4, z, table, 0.01)); cw(table, 0, 0, -0.6);
  cw(sign('VOLUNTEERS', 3.4, 0.7, '#D8343F', '#FFFFFF'), 0, 3.5, -3.88);
  cw(sign('THANK YOU!', 2.2, 0.6, '#FFD43B', '#141418'), -3.6, 2.6, -3.88);
  cw(sign('FOOD BANK', 2.0, 0.55, '#2E9A6A', '#FFFFFF'), 3.6, 2.6, -3.88);
  const bin = new THREE.Group(); bx(0.8, 0.6, 0.6, '#3C7BE0', 0, 0.3, 0, bin, 0.03); const bl = sign('LABELS', 0.7, 0.22, '#FFFFFF', '#3C7BE0'); bl.position.set(0, 0.35, 0.31); bin.add(bl); cw(bin, 0.2, 0, 0.6);
  const binFill = new THREE.Group(); for (let i = 0; i < 24; i++) { const b = barcode(0.9, i + 40); b.rotation.set(-Math.PI / 2 + (rnd(i) - 0.5) * 0.6, 0, rnd(i * 3) * 6); b.position.set((rnd(i * 5) - 0.5) * 0.6, 0.6 + (rnd(i * 11)) * 0.08, (rnd(i * 7) - 0.5) * 0.45); binFill.add(b); } cw(binFill, 0.2, 0, 0.6);
  const crates = [0, 1, 2].map((i) => { const g = new THREE.Group(); bx(1.0, 0.55, 0.7, '#C9925A', 0, 0.275, 0, g, 0.03); const l = sign('FOOD BANK', 0.8, 0.22, '#2E9A6A', '#FFFFFF'); l.position.set(0, 0.3, 0.36); g.add(l);
    g.packs = [0, 1, 2, 3].map((j) => { const p = puddingPack(1.0, i * 4 + j); p.position.set(-0.22 + (j % 2) * 0.44, 0.45 + Math.floor(j / 2) * 0.12, -0.1 + Math.floor(j / 2) * 0.12); g.add(p); return p; }); cw(g, 3.6 + (i % 2) * 0.2, 0, -2.4 + i * 1.1); return g; });
  const tablePacks = [-2, -1, 0, 1, 2].map((i) => { const g = new THREE.Group(); for (let j = 0; j < 3; j++) { const p = puddingPack(1.0, i * 3 + j + 60); p.position.set((j - 1) * 0.38, 0.9, 0.05 + (j % 2) * 0.12); g.add(p); } cw(g, i * 1.05, 0, -0.6); return g; });
  const hallCases = new THREE.Group(); for (let i = 0; i < 12; i++) { const c = puddingCase(1.0); c.position.set(-4.6 + (i % 3) * 0.85, Math.floor(i / 3) * 0.5, -2.6); hallCases.add(c); } cw(hallCases, 0, 0, 0);
  const flyCodes = Array.from({ length: 10 }, (_, i) => { const b = barcode(1.0, i + 90); sc.add(b); return b; });
  const carryPacks = [0, 1].map((i) => { const p = puddingPack(1.0, 120 + i); sc.add(p); return p; });

  // ── plane cabin (PL), seats face +x, windows in the back wall ──
  const PL = V3(40, 0, -30);
  const cab = room({ w: 8, d: 3.6, h: 2.9, wall: '#EEF1F5', side: '#E1E5EC', floor: '#5A6E8A', trim: '#2E7BE0' }); cab.position.copy(PL); sc.add(cab);
  const pw = (o, x, y, z) => { o.position.set(PL.x + x, y, PL.z + z); sc.add(o); return o; };
  for (let i = 0; i < 6; i++) { const w = new THREE.Group(); bx(0.55, 0.7, 0.06, '#FFFFFF', 0, 0, 0, w, 0.02); bx(0.4, 0.55, 0.05, '#7FC8F2', 0, 0, 0.02, w, 0.0); bx(0.24, 0.1, 0.04, '#FFFFFF', 0.05, -0.08, 0.05, w, 0); pw(w, -3.2 + i * 1.3, 1.55, -1.72); }
  const seat = (x, z, col = '#2E4E8A') => { const g = new THREE.Group(); bx(0.6, 0.16, 0.6, col, 0, 0.45, 0, g, 0.02); bx(0.16, 0.95, 0.6, col, -0.3, 0.95, 0, g, 0.02); bx(0.18, 0.22, 0.5, '#D9DCE3', -0.3, 1.5, 0, g, 0.01); [-1, 1].forEach((s) => bx(0.5, 0.1, 0.08, '#3A3A44', 0, 0.65, s * 0.31, g, 0.01)); bx(0.2, 0.4, 0.4, '#3A3A44', 0, 0.2, 0, g, 0.01); pw(g, x, 0, z); return g; };
  [[-2.6, -1.1], [-2.6, -0.45], [-1.2, -0.45], [-1.2, -1.1], [1.6, -0.45], [1.6, -1.1], [-2.6, 0.9], [-1.2, 0.9], [0.2, 0.9]].forEach(([x, z]) => seat(x, z));
  const tray = new THREE.Group(); bx(0.45, 0.04, 0.5, '#B8BCC8', 0, 0.82, 0, tray, 0.01); bx(0.04, 0.8, 0.04, '#3A3A44', 0.2, 0.4, 0, tray, 0); pw(tray, -0.85, 0, -1.1);
  const trayCup = puddingPack(0.9, 5); pw(trayCup, -0.85, 0.84, -1.1);
  const bins = new THREE.Group(); bx(8, 0.45, 0.6, '#D9DCE3', 0, 2.45, -1.45, bins, 0.02); pw(bins, 0, 0, 0);

  // the plane in the sky
  const plane = airliner(); sc.add(plane);

  // ── cast ───────────────────────────────────────────────────
  const P = {}; Object.keys(LOOK).forEach((k) => { P[k] = new Blocky(LOOK[k], { u: 0.34 }); sc.add(P[k].group); });
  const clerks = [0, 1].map((i) => { const b = new Blocky({ shirt: '#2E9A6A', pants: '#3A3A55', skin: SKINS[i * 2], hair: i ? 'long' : 'short', hairCol: HCOL[i + 3], hat: 'cap', hatCol: '#2E9A6A' }, { u: 0.33 }); sc.add(b.group); return b; });
  const vols = [0, 1, 2, 3, 4].map((i) => { const b = new Blocky({ shirt: ['#D8343F', '#3C7BE0', '#F2C230', '#B98ACF', '#4FB04A'][i], pants: ['#2E3A55', '#5A4632', '#3A3A55'][i % 3], skin: SKINS[(i + 1) % 4], hair: ['short', 'bun', 'long', 'short', 'bun'][i], hairCol: HCOL[(i * 2) % 5], glasses: i === 3 }, { u: 0.32 }); sc.add(b.group); return b; });
  const ALL = [...Object.values(P), ...clerks, ...vols];
  const only = (...keep) => ALL.forEach((b) => (b.group.visible = keep.includes(b)));
  const handPos = (b) => { b.group.updateMatrixWorld(true); return b.hand.getWorldPosition(new THREE.Vector3()); };
  const sit = (b, y = -0.2) => { b.group.position.y = y; b.legL.rotation.x = b.legR.rotation.x = -1.5; };

  // 2D overlays: speech bubble, yellow pill, flash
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
  const pill = (text, k, y = 260, bg = '#FFD43B', fg = '#141418', size = 92) => { if (k <= 0) return; ctx.save(); ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '0px'; const w = Math.min(1040, ctx.measureText(text).width + 100); ctx.translate(540, y); ctx.scale(eob(clamp(k)), eob(clamp(k))); ctx.fillStyle = bg; ctx.strokeStyle = '#141418'; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.72, w, size * 1.44, size * 0.72); ctx.fill(); ctx.stroke(); ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.065, w - 60); ctx.restore(); };
  const flash = (k, col = '255,236,160') => { if (k <= 0 || k >= 1) return; ctx.save(); ctx.fillStyle = `rgba(${col},${(1 - k) * 0.75})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); };
  const base = () => {
    falling.forEach((c) => (c.visible = false)); yardFall.forEach((c) => (c.visible = false)); calRing.visible = false; taxForm.visible = false; loosePack.visible = looseCode.visible = false;
    promo.visible = false; cart.visible = false; cart.fill(1); shelf.fill(1); flyCodes.forEach((b) => (b.visible = false)); carryPacks.forEach((p) => (p.visible = false));
    plane.visible = false; POOF.draw([], 0); phone.handset.position.set(0, 0.2, -0.06); phone.handset.rotation.set(0, 0, 0);
    crates.forEach((c) => c.packs.forEach((p) => (p.visible = true)));
    ALL.forEach((b) => { b.group.position.y = 0; b.legL.rotation.x = b.legR.rotation.x = 0; });
  };
  const YOU = V3(HS.x, 0, HS.z + 0.4); // your spot in the living room

  // ── S01 · HOOK (frame 0 = cover): cases still raining down around you in a living room buried in pudding ──
  { const tP = W('pudding', 0, 0.9);
    add({ id: 'S01', at: 0, note: 'living room buried in pudding cases, more cases tumbling down, you arms up grinning; fast push-in', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(YOU.x, 0, YOU.z).yaw(0.15).set({ mood: lt < 1.2 ? 'shock' : 'grin', armL: [150, 25 + 8 * Math.sin(t * 6)], armR: [150, 25 + 8 * Math.sin(t * 6 + 1)], hop: Math.abs(Math.sin(t * 5)) * 0.04, blink: blink(t, 1) });
      falling.forEach((c, i) => { const ph = (lt * 0.9 + i * 0.37) % 1.6, fx = [-1.6, 1.5, -0.9, 0.9, 2.2][i], fz = [-1.2, -0.8, -2.2, -1.9, -0.4][i]; c.visible = true; c.position.set(HS.x + fx, Math.max(0, 5.2 - ph * ph * 6), HS.z + fz); c.rotation.set(ph * 1.5 * (i % 2 ? 1 : -1), i, ph); });
      shoot(V3(HS.x + 0.5, 1.75, HS.z + 6.0), V3(HS.x + 0.25, 1.6, HS.z + 3.3), V3(HS.x, 1.55, YOU.z), null, k, { fov: 50 }, P.you.headPos());
      blit(); pill('12,000 CUPS', clamp((lt - 1.4) / 0.2), 1110);
    } });
    cue(0.02, 'boing', { gain: 0.7 }); cue(0.7, 'thud', { gain: 0.5 }); cue(1.4, 'pop'); cue(2.1, 'thud', { gain: 0.4 });
    add({ id: 'S01b', at: tP - 0.5, note: 'low angle: you hug a tall tower of cases, smug', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eio(clamp(lt / d));
      P.you.at(HS.x - 2.75, 0, HS.z - 1.6).yaw(0.5).set({ mood: 'smug', armL: [70, -10], armR: [80, 20], lean: 0.05, blink: blink(t) });
      shoot(V3(HS.x - 1.2, 0.5, HS.z + 1.4), V3(HS.x - 1.6, 0.7, HS.z + 0.8), V3(HS.x - 2.9, 1.6, HS.z - 1.9), V3(HS.x - 2.9, 2.0, HS.z - 2.0), k, { fov: 48 }, P.you.headPos());
      blit();
    } });
    cue(tP - 0.5, 'whoosh', { gain: 0.4 }); }

  // ── S02 · "and it's NOT for eating": you hold up a pack, the barcode peels off and glows ──
  { const tN = W('not', 1);
    add({ id: 'S02', at: cut(1), note: 'close-up: pack in your hand, the barcode peels off on "not", you wag a finger', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d)), at = L(1) - 0.06;
      P.you.at(YOU.x, 0, YOU.z).yaw(0).set({ mood: t < tN ? 'happy' : 'smug', armR: [95, -18], armL: [120 + 12 * Math.sin(t * 14), 8], tilt: t > tN ? 0.12 * Math.sin(t * 9) : 0, blink: blink(t) });
      const hp = handPos(P.you); loosePack.visible = true; loosePack.position.copy(hp).add(V3(0.0, -0.12, 0.12)); loosePack.rotation.set(0.15, -0.2, 0);
      const pk = clamp((t - tN) / 0.5); looseCode.visible = true; looseCode.position.copy(loosePack.position).add(V3(0.12 + pk * 0.12, 0.1 + pk * 0.42, 0.25 + pk * 0.15)); looseCode.rotation.set(-0.2 + pk * 0.2, -0.2, pk * 0.4); looseCode.scale.setScalar(1 + pk * 0.5);
      shoot(V3(YOU.x + 0.6, 1.55, YOU.z + 2.9), V3(YOU.x + 0.35, 1.55, YOU.z + 2.35), V3(YOU.x + 0.05, 1.45, YOU.z), null, k, { fov: 42, bloom: 0.3 }, loosePack.position);
      blit();
    } });
    cue(cut(1), 'whoosh', { gain: 0.35 }); cue(tN, 'zip', { gain: 0.6 }); cue(tN + 0.1, 'sparkle', { gain: 0.6 }); }

  // ── S03 · "You want to fly for free": on the street, a plane roars over your house; you look up dreaming ──
  add({ id: 'S03', at: cut(2), note: 'low angle on the street: a passenger plane flies over you, you point up, dreamy', draw(lt, d, t, blit) {
    base(); only(P.you); const k = eio(clamp(lt / d));
    P.you.at(-3.0, 0, 5.4).yaw(0.25).set({ mood: 'happy', armR: [160, 10], armL: [20, 10], nod: -0.35, blink: 0 });
    plane.visible = true; plane.rotation.set(0, Math.PI / 2, -0.08); plane.position.set(-3.5, lerp(5.0, 8.5, k), lerp(12, -16, eo(clamp(lt / d * 0.95))));
    shoot(V3(-2.0, 0.55, 10.2), V3(-2.3, 0.6, 9.6), V3(-3.0, 2.6, 4.2), V3(-3.0, 3.6, 2.0), k, { fov: 52 }, P.you.headPos());
    blit();
  } });
  cue(cut(2), 'whoosh', { gain: 0.8, d: 1.0 });

  // ── S04 · "the pudding box has a deal": macro on the shelf, a FREE MILES sticker pops on a pack ──
  { const tD = W('deal', 3);
    add({ id: 'S04', at: cut(3), note: 'store: macro push-in on a shelf of pudding packs; a red FREE MILES sticker pops on "deal"; you peek in', draw(lt, d, t, blit) {
      base(); only(); const k = eo(clamp(lt / d));
      const pk = shelf.packs[2][5]; pk.updateMatrixWorld(true); const pp = pk.getWorldPosition(new THREE.Vector3());
      promo.visible = t > tD - 0.05; promo.position.copy(pp).add(V3(0, 0.2, 0.2)); promo.rotation.set(0, 0, -0.12); promo.scale.setScalar(promo.visible ? eob(clamp((t - tD + 0.05) / 0.25)) * 0.9 : 0.01);
      shoot(V3(pp.x - 0.3, pp.y + 0.35, pp.z + 2.4), V3(pp.x - 0.15, pp.y + 0.25, pp.z + 1.75), V3(pp.x + 0.15, pp.y + 0.15, pp.z), null, k, { fov: 44, aperture: 0.0014 }, pp);
      blit();
    } });
    cue(cut(3), 'whoosh', { gain: 0.4 }); cue(tD, 'pop'); cue(tD + 0.05, 'ding', { gain: 0.6 }); }

  // ── S05 · "ten barcodes ... a thousand frequent flyer miles": ten barcodes fly into a row, then poof into miles ──
  { const tB = W('barcodes', 4), tT = W('thousand', 4), tF = W('frequent', 4);
    add({ id: 'S05', at: cut(4), note: 'ten barcodes fly off the shelf packs into a row, one by one; on "thousand" they poof into 1,000 MILES', draw(lt, d, t, blit) {
      base(); only(); const k = eio(clamp(lt / d));
      const c0 = V3(G.x - 0.6, 2.0, G.z - 2.2);
      flyCodes.forEach((b, i) => { const ti = tB - 0.1 + i * 0.09, kk = eo(clamp((t - ti) / 0.35)); const src = shelf.packs[i % 4][i % 7]; src.updateMatrixWorld(true); const sp = src.getWorldPosition(new THREE.Vector3()).add(V3(0.09, 0.08, 0.2));
        const dst = V3(c0.x + (i % 5 - 2) * 0.42, c0.y + (i < 5 ? 0.28 : -0.05), c0.z); b.visible = t > ti && t < tT + 0.05; b.position.copy(mix(sp, dst, kk)).add(V3(0, Math.sin(kk * Math.PI) * 0.4, 0)); b.rotation.set(0, (1 - kk) * 3, 0); b.scale.setScalar(1.2 + kk * 0.4); });
      if (t > tT) POOF.draw([c0], clamp((t - tT) / 0.5));
      shoot(V3(G.x - 0.2, 2.0, G.z + 2.0), V3(G.x - 0.6, 2.1, G.z + 1.3), V3(G.x - 0.6, 1.75, G.z - 2.3), null, k, { fov: 48 }, c0);
      blit();
      pill('10 BARCODES', clamp((t - tB) / 0.2) * (t < tT ? 1 : 0), 300);
      pill('= 1,000 MILES', clamp((t - tT) / 0.2), 300, '#2E7BE0', '#FFFFFF');
    } });
    cue(cut(4), 'whoosh', { gain: 0.35 }); for (let i = 0; i < 10; i += 2) cue(tB - 0.1 + i * 0.09, 'chirp', { gain: 0.35 }); cue(tT, 'sparkle', { gain: 0.8 });
    add({ id: 'S05b', at: tF - 0.08, note: 'your face lights up under the FREE AIR MILES poster, a toy plane swoops by', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(G.x - 0.4, 0, G.z - 1.6).yaw(0.1).set({ mood: 'grin', armL: [165, 30], armR: [165, 30], hop: Math.abs(Math.sin(lt * 9)) * 0.05, blink: blink(t) });
      shoot(V3(G.x + 0.5, 1.5, G.z + 1.4), V3(G.x + 0.3, 1.5, G.z + 0.8), V3(G.x - 0.45, 1.95, G.z - 2.6), null, k, { fov: 54 }, P.you.headPos());
      blit(); pill('= 1,000 MILES', 1, 300, '#2E7BE0', '#FFFFFF');
    } }); }

  // ── S06 · "One cup costs twenty-five cents": macro on the yellow 25¢ shelf tag, punch-in on "twenty-five" ──
  { const tQ = W('twenty-five', 5, 0.45);
    add({ id: 'S06', at: cut(5), note: 'macro: the 25¢ tag on the shelf edge; punch-in on "twenty-five"; you smug behind, soft', draw(lt, d, t, blit) {
      base(); only(P.you); const pk = clamp((t - tQ) / 0.3), k = eio(clamp(lt / d)) * 0.4 + eob(pk) * 0.6;
      const tp = tag.position.clone();
      P.you.at(tp.x - 1.2, 0, tp.z + 1.1).face2(tp.x, tp.z).set({ mood: t < tQ ? 'happy' : 'smug', blink: blink(t) });
      shoot(V3(tp.x + 0.35, tp.y + 0.45, tp.z + 1.6), V3(tp.x + 0.15, tp.y + 0.25, tp.z + 0.75), V3(tp.x - 0.2, tp.y + 0.15, tp.z), null, k, { fov: 44, aperture: 0.0012 }, tp);
      blit();
    } });
    cue(cut(5), 'whoosh', { gain: 0.35 }); cue(tQ, 'ding', { gain: 0.7 }); }

  // ── S07 · "So you buy EVERY case you can find": you sweep the shelf into an overflowing cart ──
  { const tE = W('every', 6), tFi = W('find', 6);
    add({ id: 'S07', at: cut(6), note: 'wide aisle: the pudding shelf empties left to right as you sweep packs into a cart that piles up', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eio(clamp(lt / d)), ek = clamp((t - tE + 0.2) / (tFi - tE + 0.3));
      shelf.fill(1 - ek); cart.visible = true; cart.fill(0.15 + ek * 0.85); cart.position.set(G.x - 0.6 + lerp(-1.8, 1.3, ek), 0, G.z - 2.6); cart.rotation.y = 0;
      P.you.at(cart.position.x - 0.95, 0, G.z - 2.6).yaw(Math.PI / 2 - 0.5).set({ mood: 'laugh', walk: 1, phase: t * 9, armR: [90 + 40 * Math.sin(t * 12), -20], armL: [80, 0], blink: blink(t) });
      shoot(V3(G.x + 0.6, 1.9, G.z + 2.4), V3(G.x + 0.1, 1.75, G.z + 1.6), V3(G.x - 1.4, 1.0, G.z - 3.0), V3(G.x - 0.2, 1.0, G.z - 3.0), k, { fov: 52 }, P.you.headPos());
      blit();
    } });
    cue(cut(6), 'whoosh', { gain: 0.4 }); [0, 0.3, 0.6, 0.9, 1.2, 1.5].forEach((o) => cue(tE + o, 'plop', { gain: 0.45 })); }

  // ── S08 · "The cashier asks why": checkout, a mountain of pudding on the belt, the cashier squints ──
  { const tA = W('asks', 7);
    add({ id: 'S08', at: cut(7), note: 'checkout: mountain of cases on the belt; cashier squints, bubble WHY SO MUCH PUDDING?', draw(lt, d, t, blit) {
      base(); only(P.cashier, P.you); const k = eo(clamp(lt / d));
      P.cashier.at(G.x + 3.4, 0, G.z + 0.35).yaw(0.25).set({ mood: 'worried', talk: talk(t, t > tA && t < tA + 0.9), armR: [60, 0], tilt: 0.12, blink: blink(t) });
      P.you.at(G.x + 2.2, 0, G.z + 2.3).yaw(Math.PI - 0.4).set({ mood: 'happy', blink: blink(t, 1) });
      shoot(V3(G.x + 3.9, 1.8, G.z + 3.9), V3(G.x + 3.8, 1.75, G.z + 3.2), V3(G.x + 3.3, 1.4, G.z + 0.6), null, k, { fov: 46 }, P.cashier.headPos());
      blit(); bubble('WHY SO MUCH|PUDDING?', P.cashier, (t - tA + 0.1) / 0.2);
    } });
    cue(cut(7), 'whoosh', { gain: 0.35 }); cue(tA, 'pop'); }

  // ── S09 · "It's for Y2K!": close on your too-confident fake smile ──
  { const tY = W('Y2K', 8, 0.6);
    add({ id: 'S09', at: cut(8), note: 'close-up: you, fake-confident grin, bubble IT\'S FOR Y2K!; pill explains Y2K', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(G.x + 3.0, 0, G.z + 2.3).yaw(Math.PI / 2 + 0.2).set({ mood: 'grin', talk: talk(t, lt < 1.0), armR: [40, 15], armL: [0, 5], tilt: 0.1 * Math.sin(t * 7), blink: 0 });
      const hp = P.you.headPos();
      shoot(V3(hp.x + 2.9, hp.y + 0.05, hp.z + 0.15), V3(hp.x + 2.4, hp.y, hp.z), V3(hp.x, hp.y - 0.25, hp.z), null, k, { fov: 42, aperture: 0.0016 }, hp);
      blit(); bubble("IT'S FOR|Y2K!", P.you, (lt - 0.1) / 0.18, 0.3); pill('YEAR 2000 PANIC', clamp((t - tY) / 0.2), 1170, '#FFFFFF', '#141418', 70);
    } });
    cue(cut(8), 'whoosh', { gain: 0.35 }); cue(cut(8) + 0.12, 'boing', { gain: 0.5 }); }

  // ── S10 · "The clerks start calling you Pudding Guy": two clerks point and crack up as you roll past ──
  { const tC = W('calling', 9);
    add({ id: 'S10', at: cut(9), note: 'store: two clerks point and laugh, bubble HEY, PUDDING GUY!, you roll your cart across, smug', draw(lt, d, t, blit) {
      base(); only(P.you, ...clerks); const k = eio(clamp(lt / d));
      clerks.forEach((c, i) => c.at(G.x - 3.6 + i * 0.8, 0, G.z - 0.8 + i * 0.35).yaw(0.9 - i * 0.15).set({ mood: t > tC - 0.2 ? 'laugh' : 'happy', armR: [85, -5], armL: [i ? 30 : 0, 0], hop: t > tC ? Math.abs(Math.sin(t * 11 + i)) * 0.05 : 0, talk: talk(t, i === 0 && t > tC && t < tC + 1.0), blink: blink(t, i) }));
      const cx = lerp(G.x + 1.8, G.x - 1.0, k); cart.visible = true; cart.fill(1); cart.position.set(cx, 0, G.z + 1.2); cart.rotation.y = Math.PI;
      P.you.at(cx + 0.95, 0, G.z + 1.2).yaw(-Math.PI / 2).set({ mood: 'smug', walk: 1, phase: t * 8, armR: [70, 0], armL: [70, 0], blink: blink(t) });
      shoot(V3(G.x + 1.6, 1.7, G.z + 6.2), V3(G.x + 0.9, 1.6, G.z + 5.6), V3(G.x - 1.2, 1.2, G.z), null, k, { fov: 46 }, clerks[0].headPos());
      blit(); bubble('HEY,|PUDDING GUY!', clerks[0], (t - tC) / 0.2);
    } });
    cue(cut(9), 'whoosh', { gain: 0.35 }); cue(tC, 'pop'); }

  // ── S11 · "But the double miles end in May": the calendar, May 31 ringed in red, push in, heartbeat ──
  { const tM = W('May', 10, 0.8);
    add({ id: 'S11', at: cut(10), note: 'living room wall: calendar MAY, 31 ringed; red ring pulses on "May"; your worried face in the corner', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      const cp = cal.position.clone();
      calRing.visible = true; calRing.position.copy(cp).add(V3(-0.28, -0.475, 0.04)); calRing.scale.setScalar(1 + (t > tM ? 0.35 * Math.abs(Math.sin((t - tM) * 7)) : 0));
      P.you.at(cp.x - 0.95, 0, cp.z + 1.6).face2(cp.x, cp.z).set({ mood: 'worried', blink: blink(t) });
      shoot(V3(cp.x + 0.5, cp.y - 0.2, cp.z + 3.0), V3(cp.x + 0.25, cp.y - 0.15, cp.z + 1.9), V3(cp.x + 0.1, cp.y - 0.25, cp.z), null, k, { fov: 44 }, cp);
      blit(); pill('DOUBLE MILES END MAY 31', clamp((t - tM) / 0.2), 300, '#D8343F', '#FFFFFF', 64);
    } });
    cue(cut(10), 'whoosh', { gain: 0.35 }); cue(tM, 'heartbeat', { gain: 0.6 }); }

  // ── S12 · "twelve thousand labels to peel": crane up over you sitting among the towers, counter runs to 12,000 ──
  { const tL = W('labels', 11), t12 = W('twelve', 11);
    add({ id: 'S12', at: cut(11), note: 'front, face height: you sit on the floor between pudding towers, both hands peeling packs fast, barcodes fly onto the growing pile; counter climbs to 12,000; punch-in on "peel"', draw(lt, d, t, blit) {
      base(); only(P.you); const tPe = W('peel', 11); const pk = clamp((t - tPe) / 0.3), k = eio(clamp(lt / d)) * 0.55 + eo(pk) * 0.45;
      P.you.at(YOU.x - 1.0, 0, YOU.z + 0.4).yaw(0.15).set({ mood: t > tPe ? 'shock' : 'determined', armL: [50 + 12 * Math.sin(t * 16), 22], armR: [50 + 12 * Math.sin(t * 16 + 1.6), -22], nod: 0.15, blink: blink(t) }); sit(P.you, -0.45);
      const hp = handPos(P.you); loosePack.visible = true; loosePack.position.copy(hp).add(V3(-0.15, -0.12, 0.1)); loosePack.rotation.set(0.9, 0.2, 0);
      flyCodes.forEach((b, i) => { const ph = ((lt * 3.2 + i / flyCodes.length * 3) % 3) / 3; b.visible = ph < 0.9; const s = hp.clone().add(V3(0, 0, 0.1)); const sd = i % 2 ? 1 : -1; const e = V3(HS.x - 1.0 + sd * (0.9 + rnd(i * 13) * 0.6), 0.05, HS.z + 0.3 + (rnd(i * 5) - 0.5) * 0.8);
        b.position.copy(mix(s, e, ph)); b.position.y += Math.sin(ph * Math.PI) * 0.55; b.rotation.set(-0.3 + ph * 2, sd * 0.8 + ph * 3, ph * 4); b.scale.setScalar(0.8); });
      const hd = P.you.headPos();
      shoot(V3(hd.x + 0.6, hd.y + 0.55, hd.z + 3.6), V3(hd.x + 0.3, hd.y + 0.35, hd.z + 2.5), V3(hd.x, hd.y - 0.3, hd.z), null, k, { fov: 46 }, hd);
      blit(); const n = 12000 * eo(clamp((t - t12) / (tL - t12 + 0.3))); pill(fmt(n) + ' LABELS', clamp((t - t12) / 0.2), 300);
    } });
    cue(cut(11), 'whoosh', { gain: 0.35 }); cue(t12, 'slide', { gain: 0.5 }); cue(tL + 0.2, 'stamp', { gain: 0.6 }); }

  // ── S13 · "Your fingers hurt": close on the peeling, sore fingers, OW ──
  { const tH = W('hurt', 12), tHo = W('house', 12);
    add({ id: 'S13', at: cut(12), note: 'close-up: you peel a barcode, it sticks, you wince; bubble OW', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(YOU.x - 1.0, 0, YOU.z + 0.4).yaw(0.3).set({ mood: t > tH ? 'sad' : 'determined', armR: [75 + 8 * Math.sin(t * 18), -15], armL: [70, 15], nod: 0.25, blink: blink(t) }); sit(P.you, -0.45);
      const hp = handPos(P.you); loosePack.visible = true; loosePack.position.copy(hp).add(V3(-0.12, -0.1, 0.12)); loosePack.rotation.set(0.5, 0.3, 0);
      const pk = clamp((lt - 0.2) / 1.0); looseCode.visible = true; looseCode.position.copy(loosePack.position).add(V3(0.15, 0.12 + pk * 0.08, 0.22)); looseCode.rotation.set(-0.5 + pk * 0.8, 0.3, pk * 0.5); looseCode.scale.setScalar(1);
      const lp = loosePack.position;
      shoot(V3(lp.x + 0.7, lp.y + 0.45, lp.z + 1.25), V3(lp.x + 0.5, lp.y + 0.35, lp.z + 0.95), V3(lp.x, lp.y + 0.1, lp.z), V3(lp.x - 0.05, lp.y + 0.2, lp.z), k, { fov: 46, aperture: 0.0016 }, lp);
      blit(); bubble('OW!', P.you, (t - tH) / 0.15, 0.25);
    } });
    cue(cut(12), 'whoosh', { gain: 0.3 }); cue(cut(12) + 0.3, 'zip', { gain: 0.5 }); cue(tH, 'boing', { gain: 0.4 });
    // "Your house is full of pudding": outside, cases stacked to the windows, a couple tumble off the top
    add({ id: 'S13b', at: tHo - 0.25, note: 'street: your house with pudding cases piled up the porch and in both windows; you shrug at the door; camera pulls back', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eio(clamp(lt / d));
      P.you.at(-6.25, 0, 0.0).yaw(Math.PI / 2).set({ mood: 'sad', armL: [30, 40], armR: [30, 40], blink: blink(t) });
      yardFall.forEach((c, i) => { const ph = clamp((lt - 0.3 - i * 0.35) / 0.7); c.visible = true; c.position.set(-6.3 + ph * (0.8 + i * 0.3), Math.max(0.0, 3.1 - ph * ph * 3.1), -0.6 + i * 1.1); c.rotation.set(ph * 1.2, Math.PI / 2, ph * 2); });
      shoot(V3(-1.8, 1.6, 2.6), V3(-0.6, 2.4, 4.4), V3(-6.8, 1.9, 0), null, k, { fov: 52 }, P.you.headPos());
      blit();
    } });
    cue(tHo - 0.25, 'whoosh', { gain: 0.35 }); cue(tHo + 0.4, 'thud', { gain: 0.5 }); cue(tHo + 0.8, 'thud', { gain: 0.4 }); }

  // ── S14 · "So you call the Salvation Army": lightbulb grin, phone to ear ──
  { const tCa = W('call', 13), tS = W('Salvation', 13);
    add({ id: 'S14', at: cut(13), note: 'living room: you grab the phone with a sly grin, bubble HI! WANT SOME PUDDING?; punch-in on "Salvation"', draw(lt, d, t, blit) {
      base(); only(P.you); const pk = clamp((t - tS) / 0.35), k = eio(clamp(lt / d)) * 0.5 + eo(pk) * 0.5;
      const pp = phone.position;
      P.you.at(pp.x - 0.15, 0, pp.z + 0.75).face2(pp.x + 1.5, pp.z + 3).set({ mood: t < tCa ? 'determined' : 'grin', talk: talk(t, t > tS - 0.3), armR: [t > tCa - 0.3 ? 150 : 40, -20], tilt: -0.12, blink: blink(t) });
      if (t > tCa - 0.3) { P.you.group.updateMatrixWorld(true); phone.updateMatrixWorld(true); const ear = P.you.head.localToWorld(V3(0.27, -0.05, 0.04)); phone.handset.position.copy(phone.worldToLocal(ear)); const q = P.you.head.getWorldQuaternion(new THREE.Quaternion()); const pq = phone.getWorldQuaternion(new THREE.Quaternion()).invert(); phone.handset.quaternion.copy(pq.multiply(q)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 1.45))); }
      shoot(V3(pp.x + 1.4, 1.75, pp.z + 3.2), V3(pp.x + 0.9, 1.7, pp.z + 2.5), V3(pp.x - 0.1, 1.5, pp.z + 0.75), null, k, { fov: 46 }, P.you.headPos());
      blit(); bubble('HI! WANT SOME|PUDDING?', P.you, (t - tS + 0.15) / 0.2, 0.35);
    } });
    cue(cut(13), 'whoosh', { gain: 0.35 }); cue(tCa - 0.3, 'ding', { gain: 0.6 }); cue(tS, 'pop'); }

  // ── S15 · "Their volunteers help peel the labels": a long table of volunteers, labels fly into the LABELS bin ──
  { const tV = W('volunteers', 14), tK = W('keep', 14), tCh = W('charity', 14);
    add({ id: 'S15', at: cut(14), note: 'charity hall: five volunteers peeling at a long table, barcodes arc into the LABELS bin', draw(lt, d, t, blit) {
      base(); only(...vols, P.you); const k = eio(clamp(lt / d));
      vols.forEach((v, i) => v.at(C.x + (i - 2) * 1.05, 0, C.z - 1.5).yaw(0).set({ mood: i % 2 ? 'grin' : 'happy', armR: [70 + 15 * Math.sin(t * 10 + i), -10], armL: [65, 10], talk: talk(t + i, i === 1), blink: blink(t, i * 0.7) }));
      P.you.at(C.x + 2.7, 0, C.z + 1.3).yaw(-0.6).set({ mood: 'laugh', blink: blink(t) });
      const binP = V3(C.x + 0.2, 0.7, C.z + 0.6);
      flyCodes.forEach((b, i) => { const vi = i % 5, ph = ((lt * 1.3 + i * 0.29) % 1); const s = V3(C.x + (vi - 2) * 1.05, 1.05, C.z - 0.45); b.visible = true; b.position.copy(mix(s, binP, ph)).add(V3(0, Math.sin(ph * Math.PI) * 0.8, 0)); b.rotation.set(ph * 4, ph * 3, 0); b.scale.setScalar(1.3); });
      shoot(V3(C.x - 1.8, 2.3, C.z + 4.6), V3(C.x - 0.6, 2.0, C.z + 3.8), V3(C.x - 0.4, 1.1, C.z - 0.8), V3(C.x + 0.3, 1.1, C.z - 0.8), k, { fov: 50 }, V3(C.x, 1.2, C.z - 0.8));
      blit();
    } });
    cue(cut(14), 'whoosh', { gain: 0.35 }); [0.2, 0.6, 1.0, 1.4].forEach((o) => cue(cut(14) + o, 'zip', { gain: 0.35 }));
    // "and they keep the pudding for charity": packs go into FOOD BANK crates, a volunteer hugs one
    add({ id: 'S15b', at: tK - 0.3, note: 'FOOD BANK crates fill with pudding packs; a volunteer hugs a pack and laughs', draw(lt, d, t, blit) {
      base(); only(vols[0], vols[2]); const k = eo(clamp(lt / d));
      crates.forEach((c, i) => c.packs.forEach((p, j) => (p.visible = t > tK - 0.2 + (i * 4 + j) * 0.12)));
      vols[0].at(C.x + 2.6, 0, C.z - 1.0).yaw(0.9).set({ mood: 'laugh', armR: [80, -30], armL: [80, 30], hop: Math.abs(Math.sin(t * 8)) * 0.04, blink: blink(t) });
      const hp = handPos(vols[0]); carryPacks[0].visible = true; carryPacks[0].position.copy(hp).add(V3(-0.15, -0.05, 0.18)); carryPacks[0].rotation.set(0, 0.9, 0);
      vols[2].at(C.x + 4.4, 0, C.z - 0.4).yaw(-0.7).set({ mood: 'happy', armR: [70, 0], armL: [70, 0], blink: blink(t, 1) });
      const h2 = handPos(vols[2]); carryPacks[1].visible = true; carryPacks[1].position.copy(h2).add(V3(0.05, -0.05, 0.15)); carryPacks[1].rotation.set(0, -0.7, 0);
      shoot(V3(C.x + 2.0, 1.4, C.z + 2.4), V3(C.x + 2.6, 1.55, C.z + 1.8), V3(C.x + 3.4, 0.9, C.z - 1.6), null, k, { fov: 50 }, vols[0].headPos());
      blit(); pill('FOR FAMILIES IN NEED', clamp((t - tCh) / 0.2), 300, '#2E9A6A', '#FFFFFF', 64);
    } });
    cue(tK - 0.3, 'whoosh', { gain: 0.35 }); [0, 0.36, 0.72, 1.08].forEach((o) => cue(tK + o, 'plop', { gain: 0.4 })); cue(tCh, 'sparkle', { gain: 0.5 }); }

  // ── S16 · "Which even gets you a tax write-off": you hold up the form, jaw drops, stamp ──
  { const tW = W('write-off', 15, 0.7);
    add({ id: 'S16', at: cut(15), note: 'living room: you hold up a TAX WRITE-OFF form, shock then laugh; green stamp pill on "write-off"', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d));
      P.you.at(YOU.x + 0.3, 0, YOU.z).yaw(-0.2).set({ mood: t < tW ? 'shock' : 'laugh', armR: [100, -25], armL: [40, 15], hop: t > tW ? Math.abs(Math.sin(t * 10)) * 0.05 : 0, blink: 0 });
      const hp = handPos(P.you); taxForm.visible = true; taxForm.position.copy(hp).add(V3(0.2, 0.15, 0.12)); taxForm.rotation.set(0, -0.15, 0.08); taxForm.scale.setScalar(1.05);
      shoot(V3(YOU.x - 0.5, 1.55, YOU.z + 3.0), V3(YOU.x - 0.3, 1.6, YOU.z + 2.3), V3(YOU.x + 0.25, 1.55, YOU.z), null, k, { fov: 44 }, P.you.headPos());
      blit(); pill('TAX WRITE-OFF ✓', clamp((t - tW) / 0.18), 300, '#2E9A6A', '#FFFFFF', 80);
    } });
    cue(cut(15), 'whoosh', { gain: 0.35 }); cue(tW, 'stamp', { gain: 0.7 }); }

  // ── S17 · "Final count: 1.25 million miles": the plane over the town, the miles counter spins up ──
  { const tO = W('one', 16), tMi = W('million', 16), tMs = W('miles', 16);
    const miles = (t) => pill(fmt(1250000 * eo(clamp((t - tO) / (tMs - tO + 0.2)))) + ' MILES', clamp((t - tO + 0.3) / 0.2), 300);
    add({ id: 'S17', at: cut(16), note: 'sky: the plane banks over the toy town, camera arcs alongside; miles counter spins up', draw(lt, d, t, blit) {
      base(); only(); const k = eio(clamp(lt / d));
      plane.visible = true; const z = lerp(10, -22, lt / (tMi - cut(16) + 1.0)); plane.position.set(0, 22, z); plane.rotation.set(0.0, Math.PI / 2, -0.25 + 0.08 * Math.sin(t * 2));
      shoot(V3(9.5, 25, z + 6), V3(8.5, 23.5, z - 3), V3(0, 21.5, z - 1), null, k, { fov: 50 }, plane.position);
      blit(); miles(t);
    } });
    cue(cut(16), 'whoosh', { gain: 0.7, d: 1.0 }); cue(tO, 'slide', { gain: 0.5 });
    add({ id: 'S17b', at: tMi - 0.1, note: 'low angle from the street: the plane thunders straight overhead, counter lands on 1,250,000', draw(lt, d, t, blit) {
      base(); only(); const k = eio(clamp(lt / d));
      plane.visible = true; plane.position.set(0, 22, lerp(-18, -30, k)); plane.rotation.set(0, Math.PI / 2, 0.2 * Math.sin(t * 1.5));
      shoot(V3(4.0, 25.5, -6), V3(2.2, 24.0, -11), V3(0, 21.0, -20), V3(0, 21.5, -31), k, { fov: 50 }, plane.position);
      blit(); miles(t);
    } });
    cue(tMi - 0.1, 'whoosh', { gain: 0.9, d: 1.2 }); cue(tMs + 0.2, 'ding', { gain: 0.8 }); cue(tMs + 0.25, 'sparkle', { gain: 0.6 }); }

  // ── S18 · "For about three thousand dollars of pudding": window seat, pudding on the tray, you crack up ──
  { const tTh = W('three', 17), tPu = W('pudding', 17);
    add({ id: 'S18', at: cut(17), note: 'plane cabin: you in the window seat, a pudding pack on the tray, laughing; pill $3,000 OF PUDDING', draw(lt, d, t, blit) {
      base(); only(P.you); const k = eo(clamp(lt / d * 1.3));
      P.you.at(PL.x - 1.15, 0, PL.z - 1.1).yaw(Math.PI / 2 - 0.5).set({ mood: t < tPu ? 'grin' : 'laugh', armR: [55, -10], armL: [20, 10], hop: t > tPu ? Math.abs(Math.sin(t * 10)) * 0.03 : 0, blink: blink(t) }); sit(P.you, -0.18);
      shoot(V3(PL.x + 1.5, 1.75, PL.z + 1.6), V3(PL.x + 0.8, 1.65, PL.z + 0.95), V3(PL.x - 1.3, 1.4, PL.z - 1.25), null, k, { fov: 50 }, P.you.headPos());
      blit(); pill('$3,000 OF PUDDING', clamp((t - tTh) / 0.2), 300);
    } });
    cue(cut(17), 'whoosh', { gain: 0.35 }); cue(tTh, 'pop'); cue(tPu + 0.1, 'boing', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
