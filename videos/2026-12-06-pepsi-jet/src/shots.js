// THE KID WHO TRIED TO BUY A FIGHTER JET WITH PEPSI POINTS (Tall Tale 3D, true story, 1996-1999).
// One shot per line, camera always moving. Sets: school field (jet), dorm room, main street, head office, courtroom.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t) => 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3));
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);
const after = (t, w, a, b) => (t >= w ? a : b);

const LOOK = {
  john: { body: '#3C6FB6', pattern: 'stripes', patCol: '#5A88C8', hat: 'cap', hatCol: '#D8343F', extra: ['freckles'] },
  kid: { body: '#F2C230', hat: 'visor', hatCol: '#D8343F', extra: ['blush'], kid: true },
  exec: { body: '#2A2638', hat: 'none', neck: 'tie', neckCol: '#3C6FB6', extra: ['glasses', 'mustache'] },
  judge: { body: '#1F1C33', hat: 'none', neck: 'collar', neckCol: '#FFFFFF', extra: ['glasses'] },
  inv1: { body: '#6FA35A', hat: 'beanie', hatCol: '#D8343F', neck: 'scarf', neckCol: '#F2C230' },
  inv2: { body: '#B98ACF', hat: 'bun', hatCol: '#7A5236', pattern: 'check', patCol: '#8E64A8', extra: ['glasses'] },
  inv3: { body: '#4FB3A9', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', neck: 'bowtie', neckCol: '#D8343F' },
  inv4: { body: '#9E4A3A', hat: 'bowler', hatCol: '#2A2638', neck: 'tie', neckCol: '#F2C230', extra: ['mustache'] },
  inv5: { body: '#E58A6A', hat: 'flower', hatCol: '#F2C230', pattern: 'apron', patCol: '#FFF4E0', extra: ['blush'] },
};
const person = (k, opts = {}) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { out: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, close: { bloom: 0.2, aperture: 0.0022, maxblur: 0.012 }, room: { bloom: 0.3, aperture: 0.0018, maxblur: 0.011 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); const tg = at2 ? mix(at, at2, k) : at; cam.lookAt(tg); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(tg) });
  };
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const only = (all, keep) => all.forEach((p) => (p.group.visible = keep.includes(p)));
  const sunAt = (sun, target, off) => { sun.key.target.position.copy(target); sun.key.position.copy(target).add(off); sun.key.target.updateMatrixWorld(); };
  const faceY = (obj) => { const p = new THREE.Vector3(); obj.getWorldPosition(p); obj.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z); };

  // ── 2D overlays (channel look: Inter Black, white/yellow, black edge) ──
  const outlined = (txt, x, y, size, fill = '#FFFFFF', rot = 0, sc = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(txt, 4, 10); ctx.lineWidth = size * 0.17; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore();
  };
  // a card that slaps in (paper tag with ink edge)
  const card = (lines, t, t0, { x = 540, y = 330, w = 820, bg = '#F4EBD6', rot = -0.03 } = {}) => {
    const a = clamp((t - t0) / 0.22); if (a <= 0) return;
    const h = 40 + lines.reduce((s, l) => s + l.size * 1.18, 0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(lerp(-0.22, rot, eo(a))); const s = lerp(1.5, 1, eob(a)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-w / 2 + 10, -h / 2 + 14, w, h);
    ctx.fillStyle = bg; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 18); ctx.fill(); ctx.stroke();
    let yy = -h / 2 + 20; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach((l) => { const la = l.at == null ? 1 : clamp((t - l.at) / 0.18); yy += l.size * 0.59; if (la > 0) { ctx.save(); ctx.globalAlpha *= la; ctx.translate(0, yy); const ls = lerp(1.4, 1, eob(la)); ctx.scale(ls, ls); let fs = l.size; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(l.text).width > w - 60) { fs -= 2; ctx.font = `900 ${fs}px Inter`; } ctx.fillStyle = l.col || '#1F1C33'; ctx.fillText(l.text, 0, 0); ctx.restore(); } yy += l.size * 0.59; });
    ctx.restore();
  };
  const stamp = (txt, t, t0, { x = 540, y = 420, size = 150, col = '#D8343F', rot = -0.14 } = {}) => {
    const a = clamp((t - t0) / 0.16); if (a <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = lerp(2.2, 1, eo(a)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 1.6);
    ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + 70, h = size * 1.25;
    ctx.fillStyle = 'rgba(255,253,244,0.88)'; ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-w / 2 + 16, -h / 2 + 16, w - 32, h - 32, 12); ctx.stroke();
    ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6); ctx.restore();
  };
  const ring = (x, y, rx, ry, a, col = '#FFD43B') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5); ctx.strokeStyle = '#0B0B10'; ctx.lineWidth = 18; ctx.setLineDash([34, 20]); ctx.beginPath(); ctx.ellipse(x, y, rx * eob(a), ry * eob(a), 0, 0, 7); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); };
  // a retro TV bezel: "it's an ad"
  const tvFrame = (t, label) => {
    ctx.save(); ctx.strokeStyle = 'rgba(20,18,30,0.85)'; ctx.lineWidth = 70; ctx.beginPath(); ctx.roundRect(10, 10, 1060, 1900, 90); ctx.stroke();
    ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(46, 46, 988, 1828, 64); ctx.stroke();
    ctx.globalAlpha = 0.07; ctx.fillStyle = '#000'; for (let y = 0; y < 1920; y += 8) ctx.fillRect(0, y, 1080, 3); ctx.globalAlpha = 1;
    ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.roundRect(90, 110, 250, 84, 16); ctx.fill(); ctx.strokeStyle = '#0B0B10'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.font = '900 50px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 215, 154);
    if (Math.floor(t * 2) % 2 === 0) { ctx.fillStyle = '#FF3B3B'; ctx.beginPath(); ctx.arc(390, 152, 16, 0, 7); ctx.fill(); }
    ctx.restore();
  };

  // ── sets ─────────────────────────────────────────────────────────────
  // FIELD: the school yard where the ad jet lands
  const FD = WD.meadow(E, { fenceOn: true }); sunAt(FD.sun, V3(0, 0, -2), V3(8, 12, 7));
  Object.assign(FD.sun.key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 }); FD.sun.key.shadow.camera.updateProjectionMatrix();
  const school = PR.house({ wall: '#E8C77A', roof: '#B5553C', door: '#3C6FB6' }); school.position.set(-1, 0, -11); FD.scene.add(school);
  { const sb = WD.signBoard('SCHOOL', { w: 2.6, h: 0.6, bg: '#2E4E3F', fg: '#F2D37A', font: 'Inter' }); sb.position.set(-1, 3.5, -8.5); FD.scene.add(sb);
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 7, 10), WD.mat({ color: '#D9D9E2', metalness: 0.6, roughness: 0.3 })); fp.position.set(-6, 3.5, -7); fp.castShadow = true; FD.scene.add(fp);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), WD.mat({ side: THREE.DoubleSide, map: WD.canvasTex('flagS', 140, 90, (c) => { for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#FFFFFF' : '#D8343F'; c.fillRect(0, i * 13, 140, 13); } c.fillStyle = '#2E4E8A'; c.fillRect(0, 0, 60, 46); }) })); flag.position.set(-5.27, 6.4, -7); FD.scene.add(flag);
    FD.scene.add(WD.bunting(V3(-5.95, 5.6, -7), V3(1.9, 3.2, -8.6)));
    [[4.8, -6.5], [-4.2, -4.6]].forEach(([x, z], i) => { const t = WD.tree(1.2 + i * 0.2); t.position.set(x, 0, z); FD.scene.add(t); });
    [[3.2, -7.6, 'c'], [3.9, -7.3, 'b'], [-3.6, -8.2, 'c']].forEach(([x, z, k]) => { const o = k === 'b' ? WD.barrel() : WD.crate(0.7); o.position.set(x, 0, z); FD.scene.add(o); });
    const bus = new THREE.Group(); const bb = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.0, 2.0), WD.mat({ color: '#F2B630' })); bb.position.y = 1.4; bb.castShadow = true; bus.add(bb); PR.inkOutline(bb, 0.04);
    const bw = WD.canvasTex('buswin', 512, 128, (c) => { c.fillStyle = '#F2B630'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#9FD6F2'; for (let i = 0; i < 6; i++) c.fillRect(20 + i * 80, 14, 64, 54); c.fillStyle = '#1F1C33'; c.fillRect(0, 84, 512, 10); c.font = '900 26px Inter'; c.textAlign = 'center'; c.fillText('SCHOOL BUS', 256, 118); });
    const side = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), WD.mat({ map: bw })); side.position.set(0, 1.6, 1.01); bus.add(side);
    [-1.7, 1.7].forEach((x) => [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 18), WD.mat({ color: '#22242A' })); w.rotation.x = Math.PI / 2; w.position.set(x, 0.42, s * 1.0); bus.add(w); }));
    bus.position.set(6.5, 0, -9.5); bus.rotation.y = -0.3; FD.scene.add(bus); }
  const jet = PR.jumpJet(); FD.scene.add(jet);
  const pilot = person('kid', { height: 1.4 }); jet.add(pilot.group); pilot.at(jet.seat.x, 1.2, 0); pilot.mesh.renderOrder = 2; pilot.blob.visible = false;
  const fdJohn = person('john'); FD.scene.add(fdJohn.group);
  const check = PR.bigCheck('$700,008.50', { w: 1.05 }); FD.scene.add(check);

  // ROOM: John's dorm room (desk, cans, rules poster)
  const RM = WD.interior(E, { w: 6.4, depth: 5.2, h: 3.4, wall: '#E3C16F', motif: '#EBD08A', floor: '#9A6337', ceiling: '#F2E6CF', signText: null, picture: false, counterOn: false, litter: true,
    view: (() => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.set(6, 3, 14); c.lookAt(-1, 2.5, -10); return WD.snapshot(E, FD.scene, c); })() });
  const desk = PR.desk(2.0); desk.position.set(0, 0, -3.3); RM.scene.add(desk);
  const pyr = PR.canPyramid(6, 1.0); pyr.position.set(0.55, 0.88, -3.35); RM.scene.add(pyr);
  const rules = PR.poster(['PEPSI STUFF', 'RULES', '15 POINTS, PLUS...', '!10¢ PER POINT', 'BUY THE REST'], { w: 1.25, h: 1.6, bg: '#F4EBD6', accent: '#D8343F' }); rules.position.set(-3.08, 1.85, -2.6); rules.rotation.y = Math.PI / 2; RM.scene.add(rules);
  { const sh = PR.bookshelf(1.2, 1.8); sh.position.set(2.5, 0, -4.9); RM.scene.add(sh);
    const bd = PR.bed({ quilt: '#D8343F', quilt2: '#F4EFE4' }); bd.position.set(2.2, 0, -1.6); bd.rotation.y = -Math.PI / 2; RM.scene.add(bd);
    const r = PR.rug(1.2, '#3C6FB6', '#F2C230'); r.position.set(0.3, 0.012, -1.8); RM.scene.add(r);
    const pl = PR.plant(1.1); pl.position.set(-2.7, 0, -4.6); RM.scene.add(pl);
    const p2 = PR.poster(['GO TEAM!', '!CLASS OF 97'], { w: 0.9, h: 0.7, bg: '#3C6FB6', fg: '#FFFFFF', accent: '#F2C230' }); p2.position.set(-2.2, 2.45, -5.08); RM.scene.add(p2);
    const p3 = PR.poster(['CATALOG', 'T-SHIRT 75', 'JACKET 1450', '!JET 7,000,000'], { w: 0.75, h: 0.95, bg: '#FFFDF4', accent: '#D8343F' }); p3.position.set(2.2, 2.3, -5.08); p3.rotation.z = 0.05; RM.scene.add(p3);
    const f1 = PR.frame('boat', 0.6, 0.45); f1.position.set(-3.08, 2.55, -4.1); f1.rotation.y = Math.PI / 2; RM.scene.add(f1);
    const lampG = new THREE.Group(); const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.05, 12), WD.mat({ color: '#2A2638' })); const la = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), WD.mat({ color: '#2A2638' })); la.position.y = 0.25; const lh = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.2, 14, 1, true), WD.mat({ color: '#2E8A5A', side: THREE.DoubleSide })); lh.position.y = 0.5; lampG.add(lb, la, lh); lampG.position.set(-0.75, 0.88, -3.55); RM.scene.add(lampG);
    const books = PR.parcel(0.3, 0.12, 0.22, false); books.position.set(-0.35, 0.88, -3.2); RM.scene.add(books);
    [[-2.4, -1.2], [-2.0, -0.9]].forEach(([x, z], i) => { const c = PR.colaCan(1); c.position.set(x, 0, z); c.rotation.z = i ? Math.PI / 2 : 0; if (i) c.position.y = 0.1; RM.scene.add(c); });
    const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.45, 16, 1, true), WD.mat({ color: '#7A8A99', side: THREE.DoubleSide, metalness: 0.4 })); bin.position.set(-1.4, 0.225, -3.6); RM.scene.add(bin); }
  const rmJohn = person('john'); RM.scene.add(rmJohn.group);

  // STREET: investors, the post office, the courthouse, the billboard
  const SHOPS = [['POST OFFICE', '#6FA3B8', 'brick', '#2E4E8A'], ['BANK', '#C7B79A', 'brick', null], ['DINER', '#E58A6A', 'wood', '#D8343F'], ['COURTHOUSE', '#D9D2C2', 'brick', null],
    ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['RECORDS', '#B98ACF', 'wood', '#2E4E3F'], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['THEATER', '#A3485A', 'brick', '#F2C230'],
    ['PHARMACY', '#5FA39A', 'wood', '#D8343F'], ['SHOES', '#D9A34A', 'wood', null], ['BAKERY', '#C9603F', 'brick', '#D8343F'], ['ARCADE', '#7FA36A', 'brick', '#2E4E8A']];
  const ST = WD.mainStreet(E, { shops: SHOPS, cars: false });
  const POST = ST.buildings.find((b) => b.name === 'POST OFFICE'), COURT = ST.buildings.find((b) => b.name === 'COURTHOUSE');
  const board = PR.liveBoard(4.6, 2.6, { pole: 2.6 }); board.position.set(-1.2, 0, -19); board.rotation.y = 0.18; ST.scene.add(board);
  const mbox = new THREE.Group(); { const m = WD.mat({ color: '#2E4E8A', roughness: 0.5, metalness: 0.2 }); const bxx = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.75, 0.5), m); bxx.position.y = 0.75; bxx.castShadow = true; PR.inkOutline(bxx, 0.02);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.55, 20, 1, false, 0, Math.PI), m); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 1.12; PR.inkOutline(top, 0.02);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.02), WD.mat({ color: '#111' })); slot.position.set(0, 1.05, 0.26);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.16), WD.mat({ map: WD.canvasTex('mboxlab', 128, 52, (c) => { c.fillStyle = '#2E4E8A'; c.fillRect(0, 0, 128, 52); c.fillStyle = '#FFFFFF'; c.font = '900 26px Inter'; c.textAlign = 'center'; c.fillText('U.S. MAIL', 64, 36); }) })); lab.position.set(0, 0.8, 0.26);
    [-1, 1].forEach((s) => [-1, 1].forEach((u) => { const lg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 0.05), m); lg.position.set(s * 0.22, 0.2, u * 0.2); mbox.add(lg); }));
    mbox.add(bxx, top, slot, lab); }
  mbox.position.set(POST.side * 4.7, 0.18, POST.z + 1.2); ST.scene.add(mbox);
  const stJohn = person('john'), invs = ['inv1', 'inv2', 'inv3', 'inv4', 'inv5'].map((k) => person(k));
  const stAll = [stJohn, ...invs]; stAll.forEach((p) => ST.scene.add(p.group));
  const mailCheck = PR.bigCheck('$700,008.50', { w: 0.42 }); ST.scene.add(mailCheck); mailCheck.visible = false;

  // OFFICE: the soda company's head office
  const OF = WD.interior(E, { w: 7, depth: 5.6, h: 3.6, wall: '#3C6FB6', motif: '#5A88C8', floor: '#7A3E24', ceiling: '#E8DCC0', signText: 'HEAD OFFICE', counterOn: false, litter: false, picture: true,
    view: (() => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.set(6, 3, 14); c.lookAt(-1, 2.5, -10); return WD.snapshot(E, FD.scene, c); })() });
  const odesk = PR.desk(2.4); odesk.position.set(0, 0, -2.8); OF.scene.add(odesk);
  { const pyr2 = PR.canPyramid(4, 1.0); pyr2.position.set(-0.75, 0.88, -2.85); OF.scene.add(pyr2);
    const chart = PR.poster(['SALES', '!UP UP UP'], { w: 1.0, h: 1.2, bg: '#FFFDF4', accent: '#2E8A5A' }); chart.position.set(-2.3, 2.2, -5.48); OF.scene.add(chart);
    const pl = PR.plant(1.3); pl.position.set(2.9, 0, -4.8); OF.scene.add(pl); const pl2 = PR.plant(1.0); pl2.position.set(-3.0, 0, -4.9); OF.scene.add(pl2);
    const sh = PR.bookshelf(1.2, 1.9); sh.position.set(2.3, 0, -5.3); OF.scene.add(sh);
    const ph = PR.parcel(0.25, 0.1, 0.2, false); ph.position.set(0.7, 0.88, -2.7); OF.scene.add(ph); }
  const exec = person('exec'); OF.scene.add(exec.group);

  // COURT: the courtroom, bench reads LEONARD v. PEPSICO
  const CT = WD.interior(E, { w: 7.4, depth: 6, h: 4.0, wall: '#8A5A36', motif: '#9A6A43', floor: '#6B3E26', ceiling: '#E8DCC0', signText: null, counterOn: false, litter: false, picture: false, bulbs: true });
  { const wood = WD.mat({ map: WD.T.planks('#5A3420', [1, 1]) });
    const plat = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.5, 1.8), wood); plat.position.set(0, 0.25, -4.9); plat.receiveShadow = plat.castShadow = true; CT.scene.add(plat);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 0.7), wood); bench.position.set(0, 0.675, -3.9); bench.castShadow = bench.receiveShadow = true; CT.scene.add(bench); PR.inkOutline(bench, 0.03);
    const top = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.9), WD.mat({ color: '#3A2214' })); top.position.set(0, 1.38, -3.9); CT.scene.add(top);
    const nm = WD.signBoard('LEONARD v. PEPSICO', { w: 2.6, h: 0.42, bg: '#1F1C33', fg: '#F2D37A', font: 'Inter' }); nm.position.set(0, 0.95, -3.53); CT.scene.add(nm);
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), WD.mat({ map: WD.canvasTex('seal', 256, 256, (c) => { c.fillStyle = '#C9A13B'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#2E4E8A'; c.beginPath(); c.arc(128, 128, 100, 0, 7); c.fill(); c.fillStyle = '#F2D37A'; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('U.S.', 128, 112); c.fillText('COURT', 128, 156); }) })); seal.position.set(0, 3.1, -5.88); CT.scene.add(seal);
    [-1, 1].forEach((s) => { const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8), WD.mat({ color: '#C9A13B', metalness: 0.7, roughness: 0.3 })); fp.position.set(s * 2.4, 1.3, -5.3); CT.scene.add(fp);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5), WD.mat({ side: THREE.DoubleSide, map: WD.canvasTex('flagS', 140, 90, () => {}) })); fl.position.set(s * 2.4 + 0.36, 2.3, -5.3); CT.scene.add(fl); });
    const tbl = PR.desk(1.6); tbl.position.set(1.3, 0, -1.2); tbl.rotation.y = Math.PI; CT.scene.add(tbl);
    const ps = PR.poster(['ORDER', 'IN THE', 'COURT'], { w: 0.8, h: 1.0, bg: '#F4EBD6', accent: '#B5372E' }); ps.position.set(-3.68, 2.2, -3); ps.rotation.y = Math.PI / 2; CT.scene.add(ps);
    const pl = PR.plant(1.1); pl.position.set(-3.1, 0, -5.4); CT.scene.add(pl); }
  const judge = person('judge'); CT.scene.add(judge.group);
  const ctJohn = person('john'); CT.scene.add(ctJohn.group);

  // billboard picture: the ad (a painted jet, "HARRIER FIGHTER", points price)
  const paintAd = (pts, kidding, k) => board.paint((c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2E6FD0'); gr.addColorStop(1, '#9FD6F2'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w * 0.27, h * 0.42); c.rotate(-0.12); c.scale(w / 1180, w / 1180); c.fillStyle = '#7F96AE'; c.strokeStyle = '#1F1C33'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(-200, 0); c.lineTo(150, -20); c.quadraticCurveTo(230, 0, 150, 20); c.lineTo(-200, 24); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-20, 0); c.lineTo(-110, 110); c.lineTo(-60, 110); c.lineTo(50, 4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-170, -2); c.lineTo(-215, -80); c.lineTo(-180, -80); c.lineTo(-130, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#9FD6F2'; c.beginPath(); c.ellipse(90, -18, 50, 20, 0, 0, 7); c.fill(); c.stroke(); c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const txt = (s, x, y, fs, fill) => { c.font = `900 ${fs}px Inter`; c.lineWidth = fs * 0.16; c.strokeStyle = '#0B0B10'; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); };
    txt('HARRIER FIGHTER', w * 0.68, h * 0.2, h * 0.13, '#FFFFFF');
    txt(pts, w * 0.62, h * 0.52, h * (0.2 + 0.03 * k), '#FFD43B'); txt('PEPSI POINTS', w * 0.62, h * 0.7, h * 0.1, '#FFFFFF');
    if (kidding > 0) { c.save(); c.globalAlpha = Math.min(1, kidding * 2); c.translate(w / 2, h * 0.88); c.scale(lerp(1.6, 1, eob(kidding)), lerp(1.6, 1, eob(kidding))); c.fillStyle = '#D8343F'; c.beginPath(); c.roundRect(-w * 0.32, -h * 0.085, w * 0.64, h * 0.17, 20); c.fill(); c.lineWidth = 8; c.strokeStyle = '#0B0B10'; c.stroke(); txt('(JUST KIDDING)', 0, 4, h * 0.11, '#FFFFFF'); c.restore(); }
  });

  paintAd('7,000,000', 0, 0);
  const johnHold = (p, st) => p.set({ armL: [55, -70], armR: [55, -70], ...st });

  // ── 1 · "Stop laughing." (TITLE CARD: John proudly holds a giant check in front of a real fighter jet) ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'TITLE CARD. School field, low angle: John holds a giant $700,008.50 check, the jump jet parked behind him', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); jet.visible = true; jet.position.set(1.4, 0, -3.2); jet.rotation.y = 0.35; jet.gear.visible = true; jet.swivel(0); jet.update(t, 0); pilot.group.visible = false;
      fdJohn.group.visible = true; fdJohn.at(-0.4, 0, 1.4); johnHold(fdJohn, { mood: 'smug', look: [0, 0], blink: blink(t) });
      check.visible = true; check.position.set(-0.4, 0.82, 1.62);
      shoot(FD.scene, [fdJohn], V3(-2.6, 0.8, 7.6), V3(-2.3, 0.85, 6.8), V3(0.4, 1.7, -1.0), null, k, { ...LOOKS.out, fov: 44 }, 6.0);
      faceY(check);
      blit();
    } });
    cue(st + 0.6, 'whoosh', { gain: 0.6 }); }

  // ── 2 · "This kid really tried to buy a fighter jet" (close on John + check, push in; jet nose behind) ──
  { const st = cut(1), wf = Wd('fighter', 1);
    add({ id: 'S02', at: st, note: 'close-up: John grinning over the giant check, jet nose and canopy behind him (soft focus); push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); jet.position.set(1.4, 0, -3.2); jet.rotation.y = 0.35; jet.gear.visible = true; jet.update(t, 0); pilot.group.visible = false;
      fdJohn.at(-0.4, 0, 1.4); johnHold(fdJohn, { mood: t > wf ? 'happy' : 'smug', look: [0.3, 0], blink: blink(t, 1), talk: 0 });
      check.visible = true; check.position.set(-0.4, 0.82, 1.62);
      shoot(FD.scene, [fdJohn], V3(-2.6, 1.55, 5.4), V3(-2.0, 1.5, 4.6), V3(-0.1, 1.25, 1.0), null, k, LOOKS.close, null);
      faceY(check);
      blit();
    } });
    cue(st, 'pop', { gain: 0.5 }); cue(wf, 'boing', { gain: 0.6 }); }

  // ── 3 · "with Pepsi points." (a cola can flips up next to his face, POINTS caps sparkle) ──
  { const st = cut(2);
    add({ id: 'S03', at: st, note: 'medium: John lowers the check and raises a cola can; quick orbit', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); jet.position.set(1.4, 0, -3.2); jet.rotation.y = 0.35; pilot.group.visible = false; check.visible = false;
      fdJohn.at(-0.4, 0, 1.4); fdJohn.set({ mood: 'proud', armR: [130, -40], holdR: PROPS.can, armL: [20, 0], look: [0.5, -0.3], blink: blink(t), v: 'can' });
      shoot(FD.scene, [fdJohn], V3(1.2, 1.3, 4.6), V3(0.2, 1.35, 4.1), V3(-0.3, 1.25, 1.2), V3(-0.35, 1.3, 1.2), k, LOOKS.close);
      blit();
    } });
    cue(st, 'pop', { gain: 0.7 }); }

  // ── 4 · "In nineteen ninety-six, a Pepsi ad offered a Harrier jet" (TV ad: the jet hovers down into the school yard) ──
  { const st = cut(3), wh = Wd('harrier', 3);
    add({ id: 'S04', at: st, note: 'TV-ad frame "1996": the jump jet descends onto the school yard, nozzles down, a kid in the cockpit', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fdJohn.group.visible = false; check.visible = false;
      jet.visible = true; jet.position.set(-1.2, lerp(5.5, 1.2, eo(clamp(lt / d))), -4.2 + (1 - k) * -2); jet.rotation.y = 0.0; jet.body.rotation.x = Math.sin(t * 2) * 0.03; jet.gear.visible = true; jet.swivel(-Math.PI / 2); jet.update(t, 1);
      pilot.group.visible = true; pilot.set({ mood: t > wh ? 'laugh' : 'happy', armR: [150, -20], armL: [20, 0], blink: blink(t) });
      shoot(FD.scene, [pilot], V3(4.6, 0.8, 6.6), V3(3.8, 1.2, 5.4), V3(-1.2, 3.4, -4.4), V3(-1.0, 2.0, -4.2), k, { ...LOOKS.out, fov: 42 }, 9);
      blit(); tvFrame(t, '1996');
    } });
    cue(st, 'whoosh', { gain: 0.8 }); cue(wh, 'ding', { gain: 0.5 }); }

  // ── 5 · "for seven million points." (close on the hovering jet, price tag slaps in) ──
  { const st = cut(4), wp = Wd('points', 4);
    add({ id: 'S05', at: st, note: 'close: jet canopy + grinning kid, nozzles blasting; tag 7,000,000 PEPSI POINTS slaps in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); jet.position.set(-1.2, 1.2 + 0.08 * Math.sin(t * 3), -4.2); jet.rotation.y = 0; jet.swivel(-Math.PI / 2); jet.update(t, 1); pilot.group.visible = true;
      pilot.set({ mood: 'smug', armR: [100, -60], armL: [20, 0], look: [0.4, 0], blink: blink(t) });
      shoot(FD.scene, [pilot], V3(1.2, 3.3, 1.2), V3(0.8, 3.1, 0.2), V3(0.0, 2.8, -4.2), null, k, LOOKS.close);
      blit(); tvFrame(t, '1996');
      card([{ text: '7,000,000', size: 150, col: '#D8343F' }, { text: 'PEPSI POINTS', size: 76 }], t, st + 0.1, { y: 320, w: 760 });
    } });
    cue(st + 0.1, 'stamp', { gain: 0.7 }); cue(wp, 'ding', { gain: 0.5 }); }

  // ── 7 · "But John Leonard, twenty-one, read the rules:" (over the shoulder: John reads the rule book, name tag) ──
  { const st = cut(5), wr = Wd('rules', 5);
    add({ id: 'S07', at: st, note: 'dorm, low angle from the desk: John (cap, stripes) reads the open rule book, name tag JOHN LEONARD, 21', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pyr.show(21);
      rmJohn.at(-0.2, 0, -3.95); rmJohn.set({ legs: 'sit', mood: t > wr ? 'sly' : 'neutral', holdR: PROPS.book('RULES', 1), armR: [95, -80], armL: [95, -80], look: [0, 0.5], blink: blink(t), v: 'rules' });
      shoot(RM.scene, [rmJohn], V3(-1.4, 1.25, -1.4), V3(-0.9, 1.3, -2.0), V3(-0.2, 1.25, -3.95), null, k, LOOKS.close);
      blit();
      card([{ text: 'JOHN LEONARD, 21', size: 70 }], t, st + 0.15, { y: 300, w: 700, bg: '#FFD43B', rot: 0.02 });
    } });
    cue(st, 'whoosh'); cue(wr, 'pop', { gain: 0.6 }); }

  // ── 8 · "you could just buy points, at ten cents each." (macro on the rules poster, ring on 10¢ PER POINT) ──
  { const st = cut(6), wb = Wd('buy', 6), wc = Wd('cents', 6);
    add({ id: 'S08', at: st, note: 'macro push onto the rules poster on the wall; yellow ring around 10¢ PER POINT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); rmJohn.group.visible = false;
      shoot(RM.scene, [], V3(-1.4, 1.95, -1.4), V3(-2.15, 1.75, -2.25), V3(-3.08, 1.85, -2.6), V3(-3.08, 1.6, -2.6), k, LOOKS.close);
      blit();
      const [x, y] = scr(V3(-3.06, 1.53, -2.6)); ring(x, y, 330, 90, clamp((t - wb) / 0.25));
    } });
    cue(st, 'whoosh'); cue(wb, 'ding', { gain: 0.6 }); cue(wc, 'pop', { gain: 0.6 }); }

  // ── 9 · "Seven million points? Seven hundred thousand dollars," (John at the desk does the math, equation card) ──
  { const st = cut(7), w2 = Wd('hundred', 7);
    add({ id: 'S09', at: st, note: 'dorm close-up: John taps a pencil, smug; card 7,000,000 x 10¢ = $700,000 builds up', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); rmJohn.group.visible = true; pyr.show(21);
      rmJohn.at(-0.2, 0, -3.95); rmJohn.set({ legs: 'sit', mood: t > w2 ? 'smug' : 'neutral', holdR: PROPS.pen, armR: [80 + Math.sin(t * 12) * 8, -80], armL: [40, -60], extraLook: 0, look: [0.4, -0.2], blink: blink(t), v: 'math' });
      shoot(RM.scene, [rmJohn], V3(-1.3, 1.4, -1.5), V3(-0.95, 1.45, -2.1), V3(-0.2, 1.35, -3.95), null, k, LOOKS.close);
      blit();
      card([{ text: '7,000,000 x 10¢', size: 96 }, { text: '= $700,000', size: 120, col: '#2E8A5A', at: w2 - 0.1 }], t, st + 0.05, { y: 360, w: 820 });
    } });
    cue(st, 'whoosh'); cue(w2, 'ding', { gain: 0.7 }); }

  // ── 10 · "for a jet worth about twenty-three million." (the parked jet, two price tags) ──
  { const st = cut(8), wj = Wd('jet', 8), wa = Wd('about', 8);
    add({ id: 'S10', at: st, note: 'school field: camera tracks along the parked jet; tag $700,000 (small) vs $23,000,000 (big, red)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); fdJohn.group.visible = false; check.visible = false; pilot.group.visible = false;
      jet.position.set(0, 0, -3); jet.rotation.y = 0; jet.body.rotation.x = 0; jet.gear.visible = true; jet.swivel(0); jet.update(t, 0);
      shoot(FD.scene, [], V3(-3.6, 1.4, 4.2), V3(1.4, 1.8, 5.0), V3(-1.0, 1.3, -3), V3(1.0, 1.4, -3), k, { ...LOOKS.out, fov: 44 }, 7.5);
      blit();
      card([{ text: 'YOU PAY: $700,000', size: 64, col: '#2E8A5A' }], t, st + 0.05, { y: 290, w: 660, rot: -0.04 });
      card([{ text: 'REAL PRICE:', size: 60 }, { text: '$23,000,000', size: 120, col: '#D8343F' }], t, wa - 0.1, { y: 520, w: 800, rot: 0.03 });
    } });
    cue(st, 'whoosh'); cue(wa, 'stamp', { gain: 0.7 }); }

  // ── 11 · "So he found five investors," (main street: five backers pop in beside John, cash in hand) ──
  { const st = cut(9), wf = Wd('five', 9), wi = Wd('investors', 9);
    add({ id: 'S11', at: st, note: 'main street: John in front, five investors pop in one by one behind him holding money; crane down', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stJohn, ...invs]); mailCheck.visible = false;
      sunAt(ST.sun, V3(0, 0, -8), V3(9, 13, 5));
      stJohn.at(0, 0, -6); stJohn.set({ mood: 'happy', armL: [150, 10], armR: [20, 0], blink: blink(t), look: [0, 0] });
      const xs = [-1.9, -1.0, 1.0, 1.9, 0.0], zs = [-7.4, -7.9, -7.9, -7.4, -8.6];
      invs.forEach((p, i) => { const ti = wf - 0.25 + i * 0.16, a = clamp((t - ti) / 0.2); p.group.visible = a > 0; p.at(xs[i], 0, zs[i]); p.group.scale.setScalar(Math.max(0.01, eob(a)));
        p.set({ mood: i % 2 ? 'smug' : 'happy', holdR: i % 2 ? PROPS.stack : PROPS.cash(3), armR: [100, -40], armL: [20, 0], blink: blink(t, i), v: 'cash' + i }); });
      shoot(ST.scene, [...ST.people, ...stAll], V3(0.4, 2.3, -1.6), V3(0.2, 1.4, -2.9), V3(0, 1.1, -7.4), null, k, LOOKS.out);
      blit();
    } });
    cue(st, 'whoosh'); [0, 1, 2, 3, 4].forEach((i) => cue(wf - 0.25 + i * 0.16, 'pop', { gain: 0.5 })); }

  // ── 12 · "and mailed Pepsi a check." (close on the mailbox: John feeds the check into the slot) ──
  { const st = cut(10), wc = Wd('check', 10);
    add({ id: 'S12', at: st, note: 'post office boardwalk, close-up: John slides the check into the blue U.S. MAIL box', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stJohn]); invs.forEach((p) => p.group.scale.setScalar(1));
      const mx = mbox.position.x, mz = mbox.position.z, s = POST.side;
      sunAt(ST.sun, V3(mx, 0, mz), V3(5, 13, 6));
      stJohn.at(mx - s * 0.85, 0.18, mz + 0.35); stJohn.set({ mood: t > wc ? 'proud' : 'smug', armL: [20, 0], armR: [80, -10], look: [-s * 0.6, 0.2], blink: blink(t) });
      const kk = clamp((t - (wc - 0.5)) / 0.5); mailCheck.visible = kk < 1; mailCheck.position.set(mx - s * lerp(0.35, 0.02, eio(kk)), 1.22 - 0.2 * eio(kk), mz + 0.28); mailCheck.rotation.set(-0.3, 0, 0); mailCheck.scale.set(1, 1 - 0.7 * kk, 1);
      const cx = mx - s * 2.2;
      shoot(ST.scene, [...ST.people, stJohn], V3(cx, 1.35, mz + 3.0), V3(cx + s * 0.5, 1.3, mz + 2.4), V3(mx - s * 0.4, 1.1, mz + 0.3), null, k, LOOKS.close);
      blit();
    } });
    cue(st, 'whoosh'); cue(wc, 'stamp', { gain: 0.8 }); }

  // ── 13 · "Pepsi said: it's a joke." (head office: the exec cries with laughter at the check) ──
  { const st = cut(11), wj = Wd('joke', 11);
    add({ id: 'S13', at: st, note: 'head office: a suit behind the desk holds the check and bursts out laughing (tears)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      exec.at(0, 0, -3.5); exec.set({ legs: 'sit', mood: t > wj - 0.3 ? 'laugh' : 'shock', tears: t > wj ? 1 : 0, holdR: PROPS.smallCheck, armR: [110, -60], armL: t > wj ? [150, -150] : [30, -20], bob: Math.sin(t * 18) * (t > wj ? 1 : 0), blink: blink(t), v: 'chk' });
      shoot(OF.scene, [exec], V3(0.6, 1.75, -0.4), V3(0.35, 1.75, -1.2), V3(0, 1.0, -3.4), null, k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh'); cue(wj, 'boing', { gain: 0.6 }); }

  // ── 14 · "So he sued." (John outside the courthouse, furious; SUED! stamp) ──
  { const st = cut(12), ws = Wd('sued', 12);
    add({ id: 'S14', at: st, note: 'main street at the COURTHOUSE: John marches up angry, punch-in; red SUED! stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stJohn]); mailCheck.visible = false;
      const cz = COURT.z, s = COURT.side; sunAt(ST.sun, V3(s * 4, 0, cz), V3(6, 13, 7));
      stJohn.at(s * 3.6, 0, cz + 1.4); stJohn.set({ mood: 'angry', legs: lt < 0.5 ? 'walk' : 'stand', phase: t * 8, armR: [150, -30], armL: [30, -20], holdR: PROPS.paper('LAWSUIT'), v: 'suit', blink: 0 });
      shoot(ST.scene, [...ST.people, stJohn], V3(s * 0.6, 1.2, cz + 5.5), V3(s * 2.0, 1.4, cz + 3.9), V3(s * 4.6, 2.0, cz + 0.6), V3(s * 3.7, 1.4, cz + 1.2), k, LOOKS.out);
      blit();
      stamp('SUED!', t, ws, { y: 430, size: 190 });
    } });
    cue(st, 'whoosh'); cue(ws, 'stamp', { gain: 1.0 }); }

  // ── 15 · "In nineteen ninety-nine, a judge sided with Pepsi:" (courtroom wide, crane down; gavel bang) ──
  { const st = cut(13), wsd = Wd('sided', 13);
    add({ id: 'S15', at: st, note: 'courtroom wide, crane down onto the bench LEONARD v. PEPSICO; the judge bangs the gavel on "sided"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const bang = clamp((t - wsd + 0.15) / 0.15);
      judge.at(0, 0.5, -4.6); judge.set({ mood: 'proud', holdR: PROPS.gavel, armR: bang < 1 ? [150, -40] : [80, -40], armL: [20, 0], blink: blink(t), v: 'gavel' });
      ctJohn.at(1.3, 0, -0.5); ctJohn.set({ mood: t > wsd ? 'shock' : 'worried', armL: [20, 0], armR: [20, 0], look: [0, 0.6], blink: blink(t) });
      shoot(CT.scene, [judge, ctJohn], V3(-0.6, 3.4, 2.4), V3(-0.4, 2.5, 1.0), V3(0, 1.0, -4.2), V3(0, 0.95, -4.2), k, LOOKS.room);
      blit();
    } });
    cue(st, 'whoosh'); cue(wsd, 'thud', { gain: 0.9 }); }

  // ── 16 · "no reasonable person would take that offer seriously." (close on the judge; John small and sweaty) ──
  { const st = cut(14), wser = Wd('seriously', 14);
    add({ id: 'S16', at: st, note: 'close-up: the judge, one eyebrow up, explaining; slow push-in over the bench', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      judge.at(0, 0.5, -4.6); judge.set({ mood: t > wser - 0.2 ? 'smug' : 'sly', talk: talk(t), holdR: PROPS.gavel, armR: [80, -40], armL: [120, -110], look: [0.3, 0], blink: blink(t), v: 'gavel' });
      shoot(CT.scene, [judge, ctJohn], V3(0.8, 1.95, -1.6), V3(0.45, 2.0, -2.4), V3(0, 2.15, -4.6), null, k, LOOKS.close);
      blit();
    } });
    cue(st, 'whoosh'); cue(wser, 'pop', { gain: 0.5 }); }

  // ── 17 · "Then Pepsi changed the ad to seven hundred million points," (billboard: the number rolls up 100x) ──
  { const st = cut(15), wc = Wd('changed', 15), wp = Wd('points', 15);
    add({ id: 'S17', at: st, note: 'main street billboard (the ad): 7,000,000 rolls up to 700,000,000 PEPSI POINTS; push in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, []); sunAt(ST.sun, V3(-1, 0, -18), V3(9, 13, 6));
      const r = clamp((t - wc) / Math.max(0.4, wp - wc)); const n = Math.round(lerp(7, 700, Math.pow(r, 2))) * 1000000;
      paintAd(n.toLocaleString('en-US'), 0, r > 0 && r < 1 ? 1 : 0);
      shoot(ST.scene, ST.people, V3(1.6, 1.6, -9.5), V3(0.6, 2.8, -13.2), V3(-1.6, 3.6, -19), V3(-1.5, 3.9, -19), k, LOOKS.out);
      blit();
    } });
    cue(st, 'whoosh'); cue(wc, 'slide', { gain: 0.6 }); cue(wp, 'ding', { gain: 0.7 }); }

  // ── 18 · "and added two words: just kidding." (JUST KIDDING lands; John below stares up in shock) ──
  { const st = cut(16), wj = Wd('just', 16), wk = Wd('kidding', 16);
    add({ id: 'S18', at: st, note: 'low angle: John in the foreground gapes up at the billboard as (JUST KIDDING) slams on', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 2.6))); only(stAll, [stJohn]);
      paintAd('700,000,000', clamp((t - wj) / 0.25), 0);
      stJohn.at(1.4, 0, -13.8); stJohn.set({ mood: t > wk ? 'shock' : 'worried', armL: [70, -30], armR: [110, -10], look: [-0.4, 0.8], sweat: t > wk ? 1 : 0, blink: 0 });
      shoot(ST.scene, [...ST.people, stJohn], V3(2.2, 1.45, -10.4), V3(1.9, 1.35, -11.1), V3(-0.9, 3.6, -19), null, k, { ...LOOKS.out, fov: 42 }, 3.4);
      blit();
    } });
    cue(st, 'whoosh'); cue(wj, 'stamp', { gain: 0.9 }); cue(wk, 'boing', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
