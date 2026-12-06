// 3D props and buildings for the Tall Tale world. Each returns a THREE.Group (feet / base at y = 0) and, when it
// animates, an update function on the group (group.update(...)).
//   house({ wall, roof, trim }) .door (hinge group)   ·  signpost([['LEWISTON', 'r'], ...])   ·  platformScale() .set(lbs)
//   train() .update(t)  (locomotive + mail car + smoke)   ·  rails(len)   ·  cubbies(w, h)   ·  mailSack()   ·  parcel(w, h, d)
//   desk()   ·  poster(lines, opts)   ·  chickCrate() .update(t)
import * as THREE from 'three';
import { T, mat, canvasTex, signBoard } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };
const INK = '#1F1C33';

/** a farmhouse facing +z: 6 wide, 4.5 deep. Porch in front. g.door is the door's hinge group (rotate .y to open) */
export function house({ wall = '#F2E6CF', roof = '#B5553C', trim = '#FFFFFF', door = '#3C6FB6' } = {}) {
  const g = new THREE.Group(), W = 6, D = 4.5, H = 3.2;
  const wm = mat({ map: T.siding(wall, [3, 2]) });
  box(W, H, D, wm, 0, H / 2, 0, g);
  // gable: a triangular prism
  const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.4, 0); sh.lineTo(0, 2.0); sh.lineTo(W / 2 + 0.4, 0); sh.lineTo(-W / 2 - 0.4, 0);
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D - 0.02, bevelEnabled: false }), wm); gable.position.set(0, H, -D / 2 + 0.01); gable.castShadow = true; g.add(gable);
  const rm = mat({ color: roof, map: T.planks(roof, [2, 2]) }), slope = Math.hypot(W / 2 + 0.6, 2.1);
  [-1, 1].forEach((s) => { const r = box(slope, 0.14, D + 0.8, rm, s * (W / 4 + 0.15), H + 1.02, 0, g); r.rotation.z = -s * Math.atan2(2.1, W / 2 + 0.6); });
  cyl(0.3, 0.3, 1.4, mat({ color: '#9E4A3A', map: T.brick('#9E4A3A', [0.5, 1]) }), 1.6, H + 1.6, -0.6, g, 4);
  // porch
  box(W + 0.4, 0.25, 1.8, mat({ map: T.planks('#A8693E', [2, 1]) }), 0, 0.12, D / 2 + 0.9, g);
  [-W / 2, -1, 1, W / 2].forEach((x) => box(0.14, 2.6, 0.14, mat({ color: trim }), x, 1.4, D / 2 + 1.7, g));
  const pr = box(W + 0.6, 0.12, 2.0, mat({ color: roof }), 0, 2.75, D / 2 + 0.9, g); pr.rotation.x = 0.12;
  for (let x = -W / 2; x <= W / 2; x += 0.35) if (Math.abs(x) > 0.9) box(0.06, 0.7, 0.06, mat({ color: trim }), x, 0.6, D / 2 + 1.75, g);
  [-1, 1].forEach((sd) => box(W / 2 - 0.9, 0.08, 0.08, mat({ color: trim }), sd * (W / 4 + 0.45), 0.95, D / 2 + 1.75, g));
  // windows
  const winTex = canvasTex('housewin', 128, 160, (c) => { c.fillStyle = trim; c.fillRect(0, 0, 128, 160); const gr = c.createLinearGradient(0, 0, 128, 160); gr.addColorStop(0, '#9CC7E4'); gr.addColorStop(1, '#3F6E9A'); c.fillStyle = gr; c.fillRect(12, 12, 104, 136); c.fillStyle = trim; c.fillRect(60, 12, 8, 136); c.fillRect(12, 76, 104, 8); c.fillStyle = '#E58A9A'; c.fillRect(12, 12, 20, 136); c.fillRect(96, 12, 20, 136); });
  [-1.9, 1.9].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.15), mat({ map: winTex })); w.position.set(x, 1.7, D / 2 + 0.01); g.add(w); box(1.1, 0.1, 0.25, mat({ color: trim }), x, 1.07, D / 2 + 0.1, g); });
  // door on a hinge
  const hinge = new THREE.Group(); hinge.position.set(-0.5, 0.25, D / 2 + 0.03); g.add(hinge);
  const dTex = canvasTex('door' + door, 128, 256, (c) => { c.fillStyle = door; c.fillRect(0, 0, 128, 256); c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 6; c.strokeRect(16, 16, 96, 100); c.strokeRect(16, 136, 96, 104); c.fillStyle = '#E2B33C'; c.beginPath(); c.arc(104, 136, 7, 0, 7); c.fill(); });
  const dm = box(1.0, 2.1, 0.08, [mat({ color: door }), mat({ color: door }), mat({ color: door }), mat({ color: door }), mat({ map: dTex }), mat({ color: door })], 0.5, 1.05, 0, hinge);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 2.1), new THREE.MeshBasicMaterial({ color: '#2A1E1A' })); dark.position.set(0, 1.3, D / 2 + 0.005); g.add(dark);
  box(1.2, 0.1, 0.1, mat({ color: trim }), 0, 2.4, D / 2 + 0.05, g);
  g.door = hinge; return g;
}

export function signpost(arms = [['LEWISTON  73 MI', 'r'], ['GRANGEVILLE', 'l']]) {
  const g = new THREE.Group(); cyl(0.08, 0.1, 3, mat({ color: '#7A5236', map: T.planks('#7A5236', [0.3, 1]) }), 0, 1.5, 0, g, 8);
  arms.forEach(([txt, dir], i) => {
    const t = canvasTex('arm' + txt, 512, 128, (c) => { c.fillStyle = '#F2E6CF'; c.beginPath(); if (dir === 'r') { c.moveTo(0, 8); c.lineTo(440, 8); c.lineTo(504, 64); c.lineTo(440, 120); c.lineTo(0, 120); } else { c.moveTo(512, 8); c.lineTo(72, 8); c.lineTo(8, 64); c.lineTo(72, 120); c.lineTo(512, 120); } c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.stroke(); c.fillStyle = INK; c.font = '700 54px Caladea, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 256, 68); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }));
    m.position.set(dir === 'r' ? 0.85 : -0.85, 2.5 - i * 0.55, 0.1); m.rotation.y = (i ? -0.15 : 0.12); m.castShadow = true; g.add(m);
  });
  return g;
}

/** a post-office platform scale with a round dial (0-60 lb). g.set(lbs) moves the needle */
export function platformScale() {
  const g = new THREE.Group(), iron = mat({ color: '#2E3A35', roughness: 0.4, metalness: 0.4 }), brass = mat({ color: '#C9A13B', roughness: 0.3, metalness: 0.7 });
  box(0.9, 0.08, 0.7, brass, 0, 0.04, 0, g); box(0.95, 0.04, 0.75, iron, 0, 0.0, 0, g);
  box(0.08, 1.45, 0.08, iron, 0, 0.75, -0.3, g);
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 40), [iron, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 }), iron]);
  dial.rotation.x = Math.PI / 2; dial.position.set(0, 1.62, -0.28); dial.castShadow = true; g.add(dial);
  const ang = (v) => -Math.PI * 0.75 + (v / 60) * Math.PI * 1.5;
  g.set = (lbs) => {
    c.fillStyle = '#C9A13B'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#FFF8E6'; c.beginPath(); c.arc(256, 256, 236, 0, 7); c.fill();
    c.strokeStyle = '#D8343F'; c.lineWidth = 34; c.beginPath(); c.arc(256, 256, 196, ang(50) - Math.PI / 2, ang(60) - Math.PI / 2); c.stroke();
    c.fillStyle = INK; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let v = 0; v <= 60; v += 5) { const a = ang(v) - Math.PI / 2, big = v % 10 === 0; c.strokeStyle = INK; c.lineWidth = big ? 8 : 4; c.beginPath(); c.moveTo(256 + Math.cos(a) * 214, 256 + Math.sin(a) * 214); c.lineTo(256 + Math.cos(a) * (big ? 176 : 192), 256 + Math.sin(a) * (big ? 176 : 192)); c.stroke(); if (big) c.fillText(String(v), 256 + Math.cos(a) * 140, 256 + Math.sin(a) * 140); }
    c.font = '900 30px Inter'; c.fillStyle = '#D8343F'; c.fillText('LIMIT', 256, 360); c.fillStyle = INK; c.fillText('POUNDS', 256, 400);
    const a = ang(lbs) - Math.PI / 2; c.strokeStyle = '#B5372E'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(256 - Math.cos(a) * 30, 256 - Math.sin(a) * 30); c.lineTo(256 + Math.cos(a) * 200, 256 + Math.sin(a) * 200); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(256, 256, 18, 0, 7); c.fill();
    tex.needsUpdate = true;
  };
  g.set(0); g.dial = dial; return g;
}

export function rails(len = 200) {
  const g = new THREE.Group(), steel = mat({ color: '#6E6A6A', roughness: 0.4, metalness: 0.6 });
  [-0.72, 0.72].forEach((z) => box(len, 0.1, 0.08, steel, 0, 0.17, z, g));
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(0.25, 0.1, 2.2), mat({ color: '#5A3E2A' }), Math.floor(len / 0.7)), m4 = new THREE.Matrix4();
  for (let i = 0; i < ties.count; i++) { m4.makeTranslation(-len / 2 + i * 0.7, 0.07, 0); ties.setMatrixAt(i, m4); } ties.receiveShadow = true; g.add(ties);
  const bed = box(len, 0.06, 3.0, mat({ map: T.dirt('#9C8A78', [len / 4, 1], false) }), 0, 0.02, 0, g); bed.castShadow = false;
  return g;
}

let smokeT = null;
function smokeTex() { if (smokeT) return smokeT; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60); gr.addColorStop(0, 'rgba(240,240,245,1)'); gr.addColorStop(0.7, 'rgba(225,225,235,0.85)'); gr.addColorStop(1, 'rgba(225,225,235,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); smokeT = new THREE.CanvasTexture(c); return smokeT; }

/** an old steam locomotive pulling a green U.S. MAIL car, running along +x. g.update(t) puffs smoke + turns wheels */
export function train() {
  const g = new THREE.Group(), black = mat({ color: '#25242B', roughness: 0.45, metalness: 0.3 }), red = mat({ color: '#B5372E', roughness: 0.5 }), brass = mat({ color: '#C9A13B', metalness: 0.7, roughness: 0.3 });
  const loco = new THREE.Group(); g.add(loco);
  const boiler = cyl(0.62, 0.62, 3.4, black, 1.0, 1.55, 0, loco, 24); boiler.rotation.z = Math.PI / 2;
  [0.2, 1.0, 1.8].forEach((x) => { const b = cyl(0.64, 0.64, 0.08, brass, x, 1.55, 0, loco, 24); b.rotation.z = Math.PI / 2; });
  const front = cyl(0.5, 0.5, 0.1, mat({ color: '#3A3940' }), 2.72, 1.55, 0, loco, 24); front.rotation.z = Math.PI / 2;
  const lampM = new THREE.MeshStandardMaterial({ color: '#FFF3C8', emissive: '#FFE7A0', emissiveIntensity: 1 }); const lp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), lampM); lp.position.set(2.75, 2.3, 0); loco.add(lp);
  cyl(0.2, 0.32, 0.9, black, 2.2, 2.55, 0, loco); cyl(0.36, 0.2, 0.25, black, 2.2, 3.05, 0, loco);
  cyl(0.22, 0.22, 0.4, brass, 1.2, 2.3, 0, loco);
  box(1.6, 1.9, 1.7, red, -1.3, 1.95, 0, loco); box(1.9, 0.12, 1.95, black, -1.3, 2.95, 0, loco);
  [-0.86, 0.86].forEach((z) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), mat({ color: '#F2D37A', emissive: '#F2C060', emissiveIntensity: 0.25 })); w.position.set(-1.3, 2.2, z * 1.001); w.rotation.y = z > 0 ? 0 : Math.PI; loco.add(w); });
  box(4.6, 0.3, 1.5, black, 0.2, 0.75, 0, loco);
  const cc = new THREE.Mesh(new THREE.ConeGeometry(0.8, 0.9, 4), red); cc.rotation.set(0, Math.PI / 4, Math.PI / 2); cc.position.set(3.0, 0.55, 0); cc.scale.set(1, 1, 0.5); loco.add(cc);
  const wheels = [];
  [[-1.3, 0.55], [0.0, 0.55], [1.0, 0.55], [2.1, 0.38]].forEach(([x, r]) => [-0.72, 0.72].forEach((z) => { const w = cyl(r, r, 0.12, red, x, r + 0.2, z, loco, 20); w.rotation.x = Math.PI / 2; wheels.push(w); const hub = cyl(r * 0.3, r * 0.3, 0.14, brass, x, r + 0.2, z, loco, 10); hub.rotation.x = Math.PI / 2; }));
  // mail car
  const car = new THREE.Group(); car.position.x = -6.2; g.add(car);
  const green = mat({ color: '#2E5A44', roughness: 0.6, map: T.planks('#2E5A44', [2, 1]) });
  box(7.0, 2.4, 2.2, green, 0, 2.0, 0, car); box(7.3, 0.2, 2.5, black, 0, 3.3, 0, car); box(7.0, 0.3, 1.6, black, 0, 0.75, 0, car);
  [1, -1].forEach((s) => { const sb = signBoard('U.S. MAIL', { w: 3.2, h: 0.55, bg: '#2E5A44', fg: '#F2D37A' }); sb.position.set(0, 2.6, s * 1.13); if (s < 0) sb.rotation.y = Math.PI; car.add(sb); for (let x = -3; x <= 3; x += 2) if (Math.abs(x) > 1.5) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.6), mat({ color: '#F2D37A', emissive: '#F2C060', emissiveIntensity: 0.3 })); w.position.set(x, 2.0, s * 1.115); if (s < 0) w.rotation.y = Math.PI; car.add(w); } });
  [-2.6, -1.8, 1.8, 2.6].forEach((x) => [-0.72, 0.72].forEach((z) => { const w = cyl(0.4, 0.4, 0.12, black, x, 0.6, z, car, 18); w.rotation.x = Math.PI / 2; wheels.push(w); }));
  // smoke
  const puffs = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), transparent: true, depthWrite: false, color: '#EEEEF4' })); g.add(s); puffs.push(s); }
  g.update = (t, speed = 6) => {
    wheels.forEach((w) => { w.rotation.y = -t * speed * 1.6; });
    puffs.forEach((p, i) => { const age = ((t * 1.4 + i / puffs.length) % 1); const k = age; p.position.set(2.2 - k * speed * 0.9 - k * 1.5, 3.2 + k * 2.6, (rnd(i) - 0.5) * k * 1.4); const sc = 0.5 + k * 2.4; p.scale.set(sc, sc, 1); p.material.opacity = (1 - k) * 0.9; });
  };
  g.update(0); return g;
}

/** a wall of wooden mail cubbies with letters poking out (w x h metres, faces +z) */
export function cubbies(w = 3, h = 1.8) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#8A5A36', [1, 1]) });
  box(w, h, 0.4, mat({ color: '#4A2E1E' }), 0, h / 2, 0, g);
  const nx = Math.round(w / 0.32), ny = Math.round(h / 0.26);
  for (let i = 0; i <= nx; i++) box(0.03, h, 0.42, wood, -w / 2 + i * w / nx, h / 2, 0.01, g);
  for (let j = 0; j <= ny; j++) box(w, 0.03, 0.42, wood, 0, j * h / ny, 0.01, g);
  const lm = [mat({ color: '#FFFDF4' }), mat({ color: '#F2E6CF' }), mat({ color: '#E9D7A5' })];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (rnd(i * 17 + j) > 0.35) { const l = box(w / nx * 0.7, h / ny * (0.4 + rnd(i + j * 3) * 0.4), 0.02, lm[(i + j) % 3], -w / 2 + (i + 0.5) * w / nx, j * h / ny + 0.03 + h / ny * 0.25, 0.12, g); l.rotation.z = (rnd(i * j) - 0.5) * 0.2; }
  return g;
}
export function mailSack(s = 1, col = '#C9B48A') {
  const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.4 * s, 16, 12), mat({ color: col, roughness: 1 })); m.scale.set(1, 1.2, 0.85); m.position.y = 0.42 * s; m.castShadow = m.receiveShadow = true; g.add(m);
  const tie = cyl(0.08 * s, 0.14 * s, 0.25 * s, mat({ color: col }), 0, 0.98 * s, 0, g, 10);
  const lab = canvasTex('sacklab', 128, 64, (c) => { c.fillStyle = '#F2E6CF'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#2E4E8A'; c.font = '900 26px Inter'; c.textAlign = 'center'; c.fillText('U.S. MAIL', 64, 42); });
  const l = new THREE.Mesh(new THREE.PlaneGeometry(0.4 * s, 0.2 * s), mat({ map: lab })); l.position.set(0, 0.45 * s, 0.35 * s); g.add(l); return g;
}
export function parcel(w = 0.5, h = 0.35, d = 0.4, label = true) {
  const t = canvasTex('parcel', 256, 256, (c) => { c.fillStyle = '#C8935A'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#B07A48'; for (let i = 0; i < 30; i++) c.fillRect(rnd(i) * 256, rnd(i * 3) * 256, 40, 2); c.fillStyle = '#E9D7A5'; c.fillRect(120, 0, 16, 256); c.fillRect(0, 120, 256, 16); if (label) { c.fillStyle = '#FFFDF4'; c.fillRect(150, 150, 90, 70); c.fillStyle = '#D8343F'; c.fillRect(214, 156, 20, 24); } });
  const g = new THREE.Group(); box(w, h, d, mat({ map: t }), 0, h / 2, 0, g); return g;
}
export function desk(w = 2.2) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#6B3E26', [1, 1]) });
  box(w, 0.08, 1.0, mat({ map: T.felt('#2E5A44') }), 0, 0.84, 0, g); box(w + 0.1, 0.06, 1.1, wood, 0, 0.78, 0, g);
  box(0.5, 0.76, 0.95, wood, -w / 2 + 0.3, 0.38, 0, g); box(0.5, 0.76, 0.95, wood, w / 2 - 0.3, 0.38, 0, g); box(w - 1, 0.6, 0.06, wood, 0, 0.45, -0.45, g);
  return g;
}
/** a printed notice on paper (plane). g.mesh to animate */
export function poster(lines = ['NOTICE'], { w = 1.6, h = 2.0, bg = '#F4EBD6', fg = '#1F1C33', accent = '#B5372E' } = {}) {
  const t = canvasTex('poster' + lines.join('|'), Math.round(w * 300), Math.round(h * 300), (c, cw, ch) => {
    c.fillStyle = bg; c.fillRect(0, 0, cw, ch); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(16, 16, cw - 32, ch - 32);
    c.textAlign = 'center'; c.textBaseline = 'middle'; let y = ch * 0.16;
    lines.forEach((l, i) => { const big = i === 0 || l.startsWith('!'); const txt = l.replace(/^!/, ''); let fs = big ? ch * 0.12 : ch * 0.065; c.font = `${big ? 900 : 800} ${fs}px Inter`; while (c.measureText(txt).width > cw * 0.84) { fs -= 2; c.font = `${big ? 900 : 800} ${fs}px Inter`; } c.fillStyle = l.startsWith('!') ? accent : fg; c.fillText(txt, cw / 2, y); y += fs * 1.35; if (i === 0) { c.fillStyle = accent; c.fillRect(cw * 0.2, y - fs * 0.3, cw * 0.6, 8); y += 24; } });
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({ map: t, side: THREE.DoubleSide })); m.castShadow = true; const g = new THREE.Group(); g.add(m); g.mesh = m; return g;
}
/** a crate of peeping baby chicks (2D cut-outs that bob). g.update(t) */
export function chickCrate(n = 6) {
  const g = new THREE.Group();
  const holes = canvasTex('crate', 256, 128, (c) => { c.fillStyle = '#C8935A'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#5A3E2A'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(30 + i * 49, 64, 12, 0, 7); c.fill(); } c.fillStyle = '#D8343F'; c.font = '900 22px Inter'; c.textAlign = 'center'; c.fillText('LIVE CHICKS', 128, 112); c.fillText('THIS SIDE UP', 128, 26); });
  const wood = mat({ color: '#C8935A' }), fm = mat({ map: holes });
  box(1.0, 0.36, 0.6, [wood, wood, wood, wood, fm, wood], 0, 0.18, 0, g);
  const ct = canvasTex('chick', 256, 256, (c) => { c.lineWidth = 9; c.strokeStyle = INK; c.fillStyle = '#F6D54A'; c.beginPath(); c.ellipse(128, 160, 88, 80, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(128, 92, 62, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#F6D54A'; c.beginPath(); c.moveTo(118, 32); c.quadraticCurveTo(128, 6, 140, 34); c.fill(); c.stroke(); c.fillStyle = INK; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 24, 86, 8, 11, 0, 0, 7); c.fill(); }); c.fillStyle = '#F2913A'; c.beginPath(); c.moveTo(114, 104); c.lineTo(142, 104); c.lineTo(128, 124); c.closePath(); c.fill(); c.lineWidth = 5; c.stroke(); c.fillStyle = 'rgba(240,120,130,0.4)'; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(128 + s * 44, 112, 12, 7, 0, 0, 7); c.fill(); }); });
  const chicks = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: ct, transparent: true, alphaTest: 0.1 })); s.position.set(-0.38 + i * 0.76 / (n - 1), 0.4, -0.05 + (i % 2) * 0.1); g.add(s); chicks.push(s); }
  g.update = (t) => chicks.forEach((c, i) => { c.position.y = 0.38 + Math.max(0, Math.sin(t * 7 + i * 1.7)) * 0.07; c.rotation.z = Math.sin(t * 5 + i) * 0.15; });
  g.chicks = chicks; return g;
}

// ── added 2026-12-04 (shadow-quit): a dressed bedroom kit, a café table, a handwritten note ──
/** a single bed facing +z (headboard at z = -1.05): frame, mattress, quilt, pillow. g.pillowTop = where a note sits */
export function bed({ quilt = '#3C6FB6', quilt2 = '#F2C230', frame = '#8A5A36' } = {}) {
  const g = new THREE.Group(), wood = mat({ map: T.planks(frame, [1, 1]) });
  box(1.3, 0.3, 2.1, wood, 0, 0.25, 0, g);                                       // frame
  box(1.4, 1.2, 0.1, wood, 0, 0.6, -1.05, g); box(1.4, 0.7, 0.08, wood, 0, 0.45, 1.05, g);
  box(1.2, 0.22, 2.0, mat({ color: '#F4EFE4' }), 0, 0.5, 0, g);                // mattress
  const qt = canvasTex('quilt' + quilt + quilt2, 256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? quilt : quilt2; c.fillRect(i * 32, j * 32, 32, 32); } c.strokeStyle = 'rgba(255,255,255,0.5)'; c.setLineDash([5, 5]); c.lineWidth = 2; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, 256); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(256, i * 32); c.stroke(); } });
  const q = box(1.28, 0.08, 1.35, mat({ map: qt }), 0, 0.64, 0.32, g); q.rotation.x = 0.02;
  const pil = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12), mat({ color: '#FFFDF4' })); pil.scale.set(0.95, 0.2, 0.5); pil.position.set(0, 0.68, -0.7); pil.castShadow = pil.receiveShadow = true; g.add(pil);
  g.pillowTop = new THREE.Vector3(0, 0.79, -0.66); return g;
}
/** nightstand with a lamp (warm glow), an alarm clock and a book */
export function nightstand() {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#B07A48', [0.5, 0.5]) });
  box(0.55, 0.6, 0.45, wood, 0, 0.3, 0, g); box(0.4, 0.04, 0.02, mat({ color: '#E2B33C', metalness: 0.5 }), 0, 0.42, 0.235, g);
  cyl(0.08, 0.1, 0.05, mat({ color: '#3A3A3F' }), -0.12, 0.625, -0.05, g); cyl(0.015, 0.015, 0.3, mat({ color: '#C9A13B', metalness: 0.5 }), -0.12, 0.78, -0.05, g);
  const shade = cyl(0.09, 0.16, 0.18, new THREE.MeshStandardMaterial({ color: '#F2D37A', emissive: '#FFC46A', emissiveIntensity: 0.8, side: THREE.DoubleSide }), -0.12, 0.98, -0.05, g); shade.castShadow = false;
  const lt = new THREE.PointLight('#FFC98A', 1.6, 4, 1.8); lt.position.set(-0.12, 0.95, 0.05); g.add(lt);
  const face = canvasTex('clockface', 128, 128, (c) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, 128, 128); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(92, 64); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.fillStyle = INK; c.fillRect(62 + Math.sin(a) * 50, 62 - Math.cos(a) * 50, 4, 4); } });
  const ck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 24), [mat({ color: '#D8343F' }), mat({ map: face }), mat({ color: '#D8343F' })]); ck.rotation.x = Math.PI / 2; ck.position.set(0.12, 0.68, 0.0); ck.castShadow = true; g.add(ck);
  [-1, 1].forEach((s) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), mat({ color: '#E2B33C', metalness: 0.5 })); b.position.set(0.12 + s * 0.045, 0.75, 0); g.add(b); });
  box(0.16, 0.04, 0.22, mat({ color: '#2E8A5A' }), 0.12, 0.62, -0.1, g);
  return g;
}
/** a bookshelf full of coloured books, 1.2 wide x 1.8 tall, back against -z */
export function bookshelf(w = 1.2, h = 1.8) {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#7A4A2E', [1, 1]) });
  box(w, h, 0.05, wood, 0, h / 2, -0.15, g); [-1, 1].forEach((s) => box(0.05, h, 0.32, wood, s * w / 2, h / 2, 0, g));
  const cols = ['#D8343F', '#3C6FB6', '#2E8A5A', '#E2B33C', '#8C6FC9', '#E58A6A', '#F4EFE4', '#2B5E73'];
  for (let r = 0; r < 4; r++) { const y = 0.05 + r * h / 4; box(w, 0.04, 0.32, wood, 0, y, 0, g);
    let x = -w / 2 + 0.06; let i = r * 11; while (x < w / 2 - 0.12) { const bw = 0.05 + rnd(i) * 0.05, bh = 0.24 + rnd(i * 2) * 0.12; const b = box(bw, bh, 0.24, mat({ color: cols[i % cols.length] }), x + bw / 2, y + 0.02 + bh / 2, 0, g); if (rnd(i * 5) > 0.85) b.rotation.z = 0.25; x += bw + 0.008; i++; } }
  const pot = cyl(0.08, 0.06, 0.14, mat({ color: '#C9603F' }), w / 2 - 0.15, h + 0.07, 0, g); const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), mat({ color: '#4E9A3C' })); leaf.position.set(w / 2 - 0.15, h + 0.26, 0); leaf.castShadow = true; g.add(leaf);
  return g;
}
/** a round rug (canvas pattern) lying flat */
export function rug(r = 1.2, a = '#D8343F', b = '#F2C230') {
  const t = canvasTex('rug' + a + b, 256, 256, (c) => { [a, b, '#F4EFE4', a, b].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(128, 128, 128 - i * 24, 0, 7); c.fill(); }); });
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.receiveShadow = true; return m;
}
/** a potted plant (big leaves) */
export function plant(s = 1) {
  const g = new THREE.Group(); cyl(0.2 * s, 0.15 * s, 0.4 * s, mat({ color: '#3C6FB6' }), 0, 0.2 * s, 0, g);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.16 * s, 12, 8), mat({ color: i % 2 ? '#4E9A3C' : '#5DB04A' })); l.scale.set(0.5, 1.6, 0.25); const a = i / 7 * 6.28; l.position.set(Math.cos(a) * 0.14 * s, 0.62 * s + rnd(i) * 0.1, Math.sin(a) * 0.14 * s); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); l.castShadow = true; g.add(l); }
  return g;
}
/** a framed picture on a wall (lines = little drawing kind: 'sun' | 'boat' | 'dog') */
export function frame(kind = 'sun', w = 0.6, h = 0.48, col = '#C9A13B') {
  const t = canvasTex('frame' + kind, 256, 200, (c) => { c.fillStyle = '#E9F2F7'; c.fillRect(0, 0, 256, 200); c.fillStyle = '#79C25A'; c.fillRect(0, 140, 256, 60); c.strokeStyle = INK; c.lineWidth = 5;
    if (kind === 'sun') { c.fillStyle = '#F2C230'; c.beginPath(); c.arc(190, 60, 28, 0, 7); c.fill(); c.stroke(); }
    else if (kind === 'boat') { c.fillStyle = '#3C6FB6'; c.fillRect(0, 120, 256, 80); c.fillStyle = '#D8343F'; c.beginPath(); c.moveTo(80, 120); c.lineTo(170, 120); c.lineTo(150, 145); c.lineTo(100, 145); c.fill(); c.stroke(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(125, 115); c.lineTo(125, 50); c.lineTo(165, 110); c.fill(); c.stroke(); }
    else { c.fillStyle = '#C8935A'; c.beginPath(); c.ellipse(128, 130, 50, 26, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(178, 100, 22, 0, 7); c.fill(); c.stroke(); } });
  const g = new THREE.Group(), fm = mat({ color: col, metalness: 0.3, roughness: 0.5 });
  box(w + 0.08, h + 0.08, 0.04, fm, 0, 0, 0, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({ map: t })); p.position.z = 0.025; g.add(p); return g;
}
/** a handwritten note (paper plane, lying flat on its back side): text in marker */
export function note(text = 'I QUIT.', w = 0.34, h = 0.24) {
  const t = canvasTex('note' + text, 512, 360, (c) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, 512, 360); c.strokeStyle = '#A9C7E8'; c.lineWidth = 3; for (let y = 70; y < 360; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); } c.strokeStyle = '#E58A9A'; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, 360); c.stroke();
    c.fillStyle = '#2A2342'; c.font = 'italic 900 118px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.save(); c.translate(280, 190); c.rotate(-0.06); c.fillText(text, 0, 0); c.restore(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat({ map: t, side: THREE.DoubleSide, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.mesh = m; return g;
}
/** a café table with a checked cloth, a cup and a plate; and a chair */
export function cafeTable(cloth = '#D8343F') {
  const g = new THREE.Group();
  const ct = canvasTex('cloth' + cloth, 128, 128, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? cloth : '#FFFDF4'; c.fillRect(i * 16, j * 16, 16, 16); } });
  cyl(0.45, 0.45, 0.04, mat({ map: ct }), 0, 0.76, 0, g, 32); cyl(0.46, 0.46, 0.12, mat({ map: ct }), 0, 0.7, 0, g, 32);
  cyl(0.04, 0.04, 0.72, mat({ color: '#2A2A33', metalness: 0.6, roughness: 0.4 }), 0, 0.37, 0, g); cyl(0.22, 0.22, 0.03, mat({ color: '#2A2A33', metalness: 0.6 }), 0, 0.015, 0, g);
  cyl(0.05, 0.04, 0.09, mat({ color: '#FFFDF4' }), 0.18, 0.825, 0.05, g); cyl(0.14, 0.14, 0.015, mat({ color: '#FFFDF4' }), -0.12, 0.79, 0.08, g);
  return g;
}
export function chair(col = '#2E8A5A') {
  const g = new THREE.Group(), m = mat({ color: col });
  box(0.42, 0.05, 0.42, m, 0, 0.46, 0, g); box(0.42, 0.5, 0.05, m, 0, 0.72, -0.19, g);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(0.04, 0.46, 0.04, m, a * 0.18, 0.23, b * 0.18, g));
  return g;
}

// ── added 2026-12-06 (pepsi-jet) ─────────────────────────────────────────────────────────────────────────────
/** thick ink outline for any mesh (inverted hull, the toon look on 3D props). w = outline thickness in metres */
export function inkOutline(mesh, w = 0.03, col = INK) {
  const m = new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + w.toFixed(4);
  const o = new THREE.Mesh(mesh.geometry, m); o.userData.ink = true; mesh.add(o); return o;
}
/** a chunky cartoon jump jet (Harrier-like), nose toward +x, wheels at y = 0, ~6 m long.
 *  g.nozzles (4 swivel groups: .rotation.z 0 = blowing back, -PI/2 = straight down) · g.seat (Vector3, cockpit, local)
 *  g.update(t, thrust 0..1) flickers the exhaust · g.gear (group, hide when flying) */
export function jumpJet({ paint = '#7F96AE', belly = '#C9D3DC', trim = '#3C6FB6', marks = true } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); body.position.y = 1.15; g.add(body);
  const skin = canvasTex('jetskin' + paint, 512, 256, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, paint); gr.addColorStop(0.62, paint); gr.addColorStop(0.7, belly); gr.addColorStop(1, belly); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(20,28,40,0.35)'; c.lineWidth = 2; for (let i = 1; i < 9; i++) { c.beginPath(); c.moveTo(i * w / 9, 0); c.lineTo(i * w / 9, h); c.stroke(); } [0.3, 0.5].forEach((k) => { c.beginPath(); c.moveTo(0, h * k); c.lineTo(w, h * k); c.stroke(); });
    c.fillStyle = 'rgba(20,28,40,0.4)'; for (let i = 0; i < 9; i++) for (let j = 0; j < 18; j++) c.fillRect(i * w / 9 + 4, j * h / 18 + 3, 2, 2);
    if (marks) { c.fillStyle = trim; c.beginPath(); c.arc(w * 0.42, h * 0.25, 26, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 9 : 22; c.lineTo(w * 0.42 + Math.cos(a) * r, h * 0.25 + Math.sin(a) * r); } c.fill(); c.fillStyle = '#D8343F'; c.fillRect(w * 0.42 - 70, h * 0.25 - 5, 36, 10); c.fillRect(w * 0.42 + 34, h * 0.25 - 5, 36, 10); }
  });
  const skinM = mat({ map: skin, roughness: 0.45, metalness: 0.25 }), darkM = mat({ color: '#3A4350', roughness: 0.5, metalness: 0.4 }), paintM = mat({ color: paint, roughness: 0.45, metalness: 0.25 });
  const add = (m, x = 0, y = 0, z = 0, ink = 0.035) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; body.add(m); if (ink) inkOutline(m, ink); return m; };
  // fuselage along x
  const fus = add(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 4.2, 28, 1), skinM), -0.2, 0, 0); fus.rotation.z = Math.PI / 2; fus.scale.set(1, 1, 0.92);
  const nose = add(new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.4, 28), paintM), 2.6, 0, 0); nose.rotation.z = -Math.PI / 2; nose.scale.set(1, 1, 0.92);
  const tip = add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), darkM), 3.28, 0, 0, 0);
  const tail = add(new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.3, 28), paintM), -2.95, 0.05, 0); tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, 0.7);
  // canopy (glass bubble) + frame
  const glass = new THREE.MeshStandardMaterial({ color: '#9FD6F2', roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 1.5 });
  const can = add(new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass), 1.35, 0.3, 0, 0.025); can.scale.set(1.7, 0.95, 0.72);
  g.seat = new THREE.Vector3(1.25, 1.15 + 0.05, 0);
  // intakes (big round cheeks)
  [-1, 1].forEach((s) => { const it = add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 1.3, 20, 1, true), paintM), 0.55, 0.0, s * 0.56); it.rotation.z = Math.PI / 2; it.material = paintM.clone(); it.material.side = THREE.DoubleSide;
    const lip = add(new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.05, 8, 24), darkM), 1.2, 0, s * 0.56, 0); lip.rotation.y = Math.PI / 2;
    const fan = add(new THREE.Mesh(new THREE.CircleGeometry(0.33, 20), darkM), 1.0, 0, s * 0.56, 0); fan.rotation.y = Math.PI / 2; });
  // wings: swept trapezoid, high mounted, slight droop
  const wingShape = new THREE.Shape(); wingShape.moveTo(0.9, 0); wingShape.lineTo(-0.9, 0); wingShape.lineTo(-1.25, 2.5); wingShape.lineTo(-0.6, 2.5); wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  [-1, 1].forEach((s) => { const w = add(new THREE.Mesh(wingGeo, skinM), -0.4, 0.42, 0, 0.03); w.rotation.x = s * (Math.PI / 2 + 0.1);
    const pod = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.35, 4, 8), darkM), -1.0, 0.25, s * 2.35, 0.02); pod.rotation.z = Math.PI / 2; });
  // tail fin + tailplanes
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(1.2, 0); finShape.lineTo(0.35, 1.2); finShape.lineTo(-0.1, 1.2); finShape.closePath();
  const fin = add(new THREE.Mesh(new THREE.ExtrudeGeometry(finShape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }), paintM), -3.35, 0.3, -0.035, 0.03);
  const tpShape = new THREE.Shape(); tpShape.moveTo(0.5, 0); tpShape.lineTo(-0.4, 0); tpShape.lineTo(-0.5, 1.1); tpShape.lineTo(-0.15, 1.1); tpShape.closePath();
  const tpGeo = new THREE.ExtrudeGeometry(tpShape, { depth: 0.05, bevelEnabled: false });
  [-1, 1].forEach((s) => { const tp = add(new THREE.Mesh(tpGeo, paintM), -3.0, 0.15, 0, 0.025); tp.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; });
  // trim stripe + fin flash
  const fl = add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.09), mat({ color: trim })), -3.0, 1.0, 0, 0);
  // swivel nozzles (the jump-jet trick): 4 stubby pipes under the wings + exhaust cones
  g.nozzles = []; const hot = new THREE.MeshBasicMaterial({ color: '#FFB347', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  [[0.35, 1], [0.35, -1], [-0.75, 1], [-0.75, -1]].forEach(([x, s]) => { const pv = new THREE.Group(); pv.position.set(x, -0.2, s * 0.62); body.add(pv);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.45, 14), darkM); n.rotation.z = Math.PI / 2; n.position.x = -0.15; n.castShadow = true; pv.add(n); inkOutline(n, 0.02);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.1, 14, 1, true), hot); flame.rotation.z = Math.PI / 2; flame.position.x = -0.95; pv.add(flame); pv.flame = flame; g.nozzles.push(pv); });
  // landing gear
  const gear = new THREE.Group(); body.add(gear); g.gear = gear;
  [[1.6, 0], [-1.2, 0]].forEach(([x, z]) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8, 8), darkM); st.position.set(x, -0.75, z); gear.add(st);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18), mat({ color: '#22242A' })); wh.rotation.x = Math.PI / 2; wh.position.set(x, -0.95, z); wh.castShadow = true; gear.add(wh); });
  [-1, 1].forEach((s) => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), darkM); st.position.set(-1.0, -0.25, s * 2.35); gear.add(st);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 14), mat({ color: '#22242A' })); wh.rotation.x = Math.PI / 2; wh.position.set(-1.0, -0.8, s * 2.35); gear.add(wh); });
  g.body = body;
  g.update = (t, thrust = 0) => { g.nozzles.forEach((pv, i) => { pv.flame.material.opacity = thrust * (0.55 + 0.25 * Math.sin(t * 40 + i * 2)); pv.flame.scale.set(1, 0.8 + 0.4 * thrust + 0.1 * Math.sin(t * 33 + i), 1); }); };
  g.swivel = (a) => g.nozzles.forEach((pv) => (pv.rotation.z = a));
  return g;
}
/** a cola can (~0.12 m tall x2 scale for toons): s = scale. Plain text label, no brand logo */
const canGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.3, 20);
export function colaCan(s = 1, label = 'COLA') {
  const t = canvasTex('can' + label, 256, 128, (c, w, h) => { c.fillStyle = '#1F4FA8'; c.fillRect(0, 0, w, h); c.fillStyle = '#D8343F'; c.fillRect(0, h * 0.62, w, h * 0.16); c.fillStyle = '#FFFFFF'; c.fillRect(0, h * 0.58, w, h * 0.05); c.font = '900 44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w * 0.3, h * 0.36); c.fillText(label, w * 0.8, h * 0.36); c.fillStyle = '#C9D3DC'; c.fillRect(0, 0, w, 7); c.fillRect(0, h - 7, w, 7); });
  const m = new THREE.Mesh(canGeo, [mat({ map: t, roughness: 0.35, metalness: 0.4 }), mat({ color: '#C9D3DC', metalness: 0.7, roughness: 0.3 }), mat({ color: '#C9D3DC', metalness: 0.7, roughness: 0.3 })]);
  m.position.y = 0.15; m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); g.scale.setScalar(s); return g;
}
/** a pyramid of cans. g.cans = list (bottom row first), show the first n with g.show(n) */
export function canPyramid(rows = 6, s = 1, label = 'COLA') {
  const g = new THREE.Group(); g.cans = [];
  for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) { const c = colaCan(s, label); c.position.set((i - (rows - r - 1) / 2) * 0.21 * s, r * 0.305 * s, (rnd(r * 9 + i) - 0.5) * 0.02); c.rotation.y = rnd(r * 3 + i) * 6.28; g.add(c); g.cans.push(c); }
  g.show = (n) => g.cans.forEach((c, i) => (c.visible = i < n)); return g;
}
/** a giant presentation cheque on a board (plane, 2:1). g.mesh */
export function bigCheck(amount = '$700,008.50', { to = 'PEPSICO', from = 'JOHN LEONARD', w = 1.6 } = {}) {
  const t = canvasTex('check' + amount, 1024, 480, (c, cw, ch) => {
    c.fillStyle = '#E9F2E1'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#7FA36A'; c.lineWidth = 3; for (let i = 0; i < cw; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 40, ch); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = 14; c.strokeRect(10, 10, cw - 20, ch - 20); c.fillStyle = INK; c.textBaseline = 'middle';
    c.font = '800 38px Inter'; c.textAlign = 'left'; c.fillText('PAY TO THE', 50, 90); c.fillText('ORDER OF', 50, 132); c.font = '900 64px Inter'; c.fillText(to, 260, 115);
    c.fillStyle = '#FFFFFF'; c.fillRect(640, 200, 340, 100); c.strokeRect(640, 200, 340, 100); c.fillStyle = '#1F5A2E'; c.font = '900 62px Inter'; c.textAlign = 'center'; c.fillText(amount, 810, 252);
    c.fillStyle = INK; c.font = '700 34px Inter'; c.textAlign = 'left'; c.fillText('FOR: 1 HARRIER JET', 50, 250); c.fillRect(50, 380, 460, 5); c.fillRect(560, 380, 420, 5);
    c.font = 'italic 700 48px Caladea'; c.fillText(from, 580, 350); c.font = '700 26px Inter'; c.fillText('MEMO', 50, 410);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 480 / 1024), mat({ map: t, side: THREE.DoubleSide, roughness: 0.7 })); m.castShadow = true;
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, w * 480 / 1024 + 0.04, 0.02), mat({ color: INK })); back.position.z = -0.012;
  const g = new THREE.Group(); g.add(m, back); g.mesh = m; return g;
}
/** a billboard / TV screen whose picture is a live 2D canvas: g.paint((ctx, w, h) => {...}) redraws it. Feet at y = 0 */
export function liveBoard(w = 4, h = 2.25, { pole = 3, frame = '#2A2638', res = 256 } = {}) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * res); cv.height = Math.round(h * res); const c2 = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const g = new THREE.Group();
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); scr.position.set(0, pole + h / 2, 0.08); g.add(scr);
  box(w + 0.3, h + 0.3, 0.14, mat({ color: frame, roughness: 0.5 }), 0, pole + h / 2, 0, g);
  if (pole > 0) [-w / 3, w / 3].forEach((x) => box(0.16, pole, 0.16, mat({ color: '#5A5560' }), x, pole / 2, -0.05, g));
  g.paint = (fn) => { c2.setTransform(1, 0, 0, 1, 0, 0); fn(c2, cv.width, cv.height); tex.needsUpdate = true; }; g.screen = scr; return g;
}
