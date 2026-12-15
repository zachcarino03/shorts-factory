// Block Town kit: blocky toy-game people (box body, round-cylinder head, flat drawn face), blocky birds, and a
// bright studded toy town. Everything is built in code (no models, no AI). Thick black outlines on everything
// that acts (inverted-hull), plastic material, bright flat colours.
//   new Blocky(look, { u }).at(x, y, z).set({ mood, talk, walk, phase, armL, armR, hop })
//   new Bird('sparrow'|'pigeon'|'giant', scale).set({ phase, amp })
//   town(E) -> { scene, sun, houses, hall, podium, clouds }      puffs(scene).draw(list, k)
import * as THREE from 'three';
import { canvasTex, sky, sunlight, hills } from './world.js';

const INK = new THREE.MeshBasicMaterial({ color: '#141418', side: THREE.BackSide });
const plastic = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.0 });
const MATS = {}; const pm = (c) => (MATS[c] ||= plastic(c));
/** a box with a black outline shell */
export function bx(w, h, d, color, x = 0, y = 0, z = 0, parent, line = 0.035) {
  const g = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(g, typeof color === 'string' ? pm(color) : color);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  if (line) { const o = new THREE.Mesh(g, INK); o.scale.set(1 + line * 2 / w, 1 + line * 2 / h, 1 + line * 2 / d); m.add(o); }
  if (parent) parent.add(m); return m;
}
function outline(mesh, k = 1.05) { const o = new THREE.Mesh(mesh.geometry, INK); o.scale.setScalar(k); mesh.add(o); return mesh; }

// ---------- faces (drawn on a canvas, wrapped on the front of the head) ----------
const FACES = {};
function faceTex(mood, open, blink) {
  const key = `${mood}|${open.toFixed(1)}|${blink}`; if (FACES[key]) return FACES[key];
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#141418'; g.strokeStyle = '#141418'; g.lineCap = 'round'; g.lineJoin = 'round';
  const eye = (x, y, rx, ry) => { g.fillStyle = '#141418'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x - rx * 0.3, y - ry * 0.4, rx * 0.35, 0, 7); g.fill(); g.fillStyle = '#141418'; };
  const shut = (x, y) => { g.lineWidth = 11; g.beginPath(); g.arc(x, y + 8, 18, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); };
  const brow = (x, y, a) => { g.lineWidth = 10; g.beginPath(); g.moveTo(x - 22, y - a); g.lineTo(x + 22, y + a); g.stroke(); };
  const L = 88, R = 168, EY = 104;
  if (blink || mood === 'laugh') { shut(L, EY); shut(R, EY); }
  else if (mood === 'smug') { eye(L, EY + 6, 16, 13); eye(R, EY + 6, 16, 13); }
  else if (mood === 'shock') { eye(L, EY, 20, 30); eye(R, EY, 20, 30); }
  else if (mood === 'wink') { eye(L, EY, 16, 24); shut(R, EY); }
  else { eye(L, EY, 16, 24); eye(R, EY, 16, 24); }
  if (mood === 'smug') { g.lineWidth = 9; g.beginPath(); g.moveTo(L - 22, EY - 8); g.lineTo(L + 20, EY - 4); g.moveTo(R - 20, EY - 4); g.lineTo(R + 22, EY - 8); g.stroke(); }
  if (mood === 'worried' || mood === 'sad') { brow(L, EY - 40, -9); brow(R, EY - 40, 9); }
  if (mood === 'angry' || mood === 'determined') { brow(L, EY - 38, 9); brow(R, EY - 38, -9); }
  if (mood === 'shock') { brow(L, EY - 50, -4); brow(R, EY - 50, 4); }
  const MY = 182; g.lineWidth = 11;
  const openMouth = (w, h) => { g.fillStyle = '#141418'; g.beginPath(); g.ellipse(128, MY, w, h, 0, 0, 7); g.fill(); g.fillStyle = '#E2505E'; g.beginPath(); g.ellipse(128, MY + h * 0.45, w * 0.6, h * 0.4, 0, 0, 7); g.fill(); g.fillStyle = '#141418'; };
  if (mood === 'shock') openMouth(20, 26 + open * 6);
  else if (open > 0.15) openMouth(22 + open * 10, 8 + open * 20);
  else if (mood === 'laugh' || mood === 'grin' || mood === 'wink') { g.beginPath(); g.moveTo(84, MY - 14); g.quadraticCurveTo(128, MY + 52, 172, MY - 14); g.closePath(); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(96, MY - 13, 64, 10); g.fillStyle = '#141418'; }
  else if (mood === 'smug') { g.beginPath(); g.moveTo(92, MY + 2); g.quadraticCurveTo(140, MY + 18, 176, MY - 16); g.stroke(); }
  else if (mood === 'sad') { g.beginPath(); g.moveTo(96, MY + 14); g.quadraticCurveTo(128, MY - 12, 160, MY + 14); g.stroke(); }
  else if (mood === 'worried') { g.beginPath(); g.moveTo(94, MY + 4); g.bezierCurveTo(110, MY - 10, 120, MY + 14, 132, MY); g.bezierCurveTo(144, MY - 12, 152, MY + 10, 162, MY + 2); g.stroke(); }
  else if (mood === 'determined' || mood === 'angry') { g.beginPath(); g.moveTo(100, MY + 4); g.lineTo(156, MY + 4); g.stroke(); }
  else { g.beginPath(); g.moveTo(92, MY - 8); g.quadraticCurveTo(128, MY + 26, 164, MY - 8); g.stroke(); }
  if (mood === 'grin' || mood === 'laugh' || mood === 'wink') { g.fillStyle = 'rgba(240,110,120,0.45)'; g.beginPath(); g.ellipse(58, 150, 20, 12, 0, 0, 7); g.ellipse(198, 150, 20, 12, 0, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; FACES[key] = t; return t;
}

// rounded-cylinder head (the classic toy-game head)
function headGeo(r, h) {
  const p = [], b = r * 0.32, n = 6;
  p.push(new THREE.Vector2(0, -h / 2));
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + (i / n) * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h / 2 + b + Math.sin(a) * b)); }
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; p.push(new THREE.Vector2(r - b + Math.cos(a) * b, h / 2 - b + Math.sin(a) * b)); }
  p.push(new THREE.Vector2(0, h / 2));
  return new THREE.LatheGeometry(p, 32);
}

export class Blocky {
  constructor(look = {}, { u = 0.34 } = {}) {
    this.look = { shirt: '#3C7BE0', pants: '#2E3A55', skin: '#F6C945', hair: 'short', hairCol: '#5A3A22', hat: null, hatCol: '#2A2638', tie: null, ...look };
    this.u = u; const L = this.look;
    const g = (this.group = new THREE.Group()), body = (this.body = new THREE.Group()); g.add(body);
    this.legL = new THREE.Group(); this.legR = new THREE.Group();
    [[this.legL, -0.5], [this.legR, 0.5]].forEach(([p, s]) => { p.position.set(s * u, 2 * u, 0); bx(u * 0.98, 2 * u, u, L.pants, 0, -u, 0, p); bx(u, 0.3 * u, u * 1.1, '#2A2A30', 0, -1.85 * u, 0.04 * u, p); body.add(p); });
    this.torso = bx(2 * u, 2 * u, u, L.shirt, 0, 3 * u, 0, body);
    if (L.tie) bx(0.32 * u, 1.3 * u, 0.06 * u, L.tie, 0, 3.25 * u, 0.53 * u, body, 0);
    if (L.sash) { const s = bx(0.45 * u, 2.7 * u, 1.04 * u, L.sash, 0, 3 * u, 0, body, 0); s.rotation.z = 0.75; }
    if (L.belt) bx(2.02 * u, 0.3 * u, u * 1.02, L.belt, 0, 2.15 * u, 0, body, 0);
    this.armL = new THREE.Group(); this.armR = new THREE.Group();
    [[this.armL, -1], [this.armR, 1]].forEach(([p, s]) => { p.position.set(s * 1.5 * u, 3.75 * u, 0); bx(u, 0.8 * u, u, L.shirt, 0, -0.35 * u, 0, p); bx(u * 0.96, 1.25 * u, u * 0.96, L.skin, 0, -1.35 * u, 0, p); body.add(p); });
    this.hand = new THREE.Group(); this.hand.position.set(0, -2.05 * u, 0.25 * u); this.armR.add(this.hand);
    this.head = new THREE.Group(); this.head.position.set(0, 4.6 * u, 0); body.add(this.head);
    const hm = new THREE.Mesh(headGeo(0.62 * u, 1.18 * u), plastic(L.skin)); hm.castShadow = true; outline(hm, 1.06); this.head.add(hm);
    this.faceMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, map: faceTex('happy', 0, 0) });
    this.face = new THREE.Mesh(new THREE.CylinderGeometry(0.627 * u, 0.627 * u, 1.0 * u, 24, 1, true, -0.95, 1.9), this.faceMat); this.face.position.y = -0.02 * u; this.head.add(this.face);
    const top = 0.59 * u;
    if (L.hair === 'short') { bx(1.32 * u, 0.32 * u, 1.32 * u, L.hairCol, 0, top, -0.02 * u, this.head); bx(1.32 * u, 0.7 * u, 0.3 * u, L.hairCol, 0, top - 0.3 * u, -0.52 * u, this.head); bx(0.55 * u, 0.22 * u, 0.2 * u, L.hairCol, -0.3 * u, top - 0.18 * u, 0.6 * u, this.head); }
    if (L.hair === 'long') { bx(1.36 * u, 0.32 * u, 1.36 * u, L.hairCol, 0, top, 0, this.head); bx(1.4 * u, 1.5 * u, 0.4 * u, L.hairCol, 0, top - 0.75 * u, -0.52 * u, this.head); [-1, 1].forEach((s) => bx(0.28 * u, 1.2 * u, 0.8 * u, L.hairCol, s * 0.66 * u, top - 0.6 * u, -0.1 * u, this.head)); }
    if (L.hair === 'bun') { bx(1.32 * u, 0.3 * u, 1.32 * u, L.hairCol, 0, top, 0, this.head); bx(0.6 * u, 0.5 * u, 0.6 * u, L.hairCol, 0, top + 0.4 * u, -0.2 * u, this.head); }
    if (L.hat === 'cap') { bx(1.36 * u, 0.36 * u, 1.36 * u, L.hatCol, 0, top + 0.05 * u, 0, this.head); bx(1.1 * u, 0.1 * u, 0.6 * u, L.hatCol, 0, top - 0.1 * u, 0.85 * u, this.head); }
    if (L.hat === 'tophat') { bx(1.7 * u, 0.12 * u, 1.7 * u, L.hatCol, 0, top + 0.02 * u, 0, this.head); bx(1.1 * u, 1.0 * u, 1.1 * u, L.hatCol, 0, top + 0.55 * u, 0, this.head); bx(1.12 * u, 0.2 * u, 1.12 * u, L.band || '#D8343F', 0, top + 0.2 * u, 0, this.head, 0); }
    if (L.glasses) [-1, 1].forEach((s) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17 * u, 0.035 * u, 6, 16), pm('#141418')); r.position.set(s * 0.25 * u, 0.06 * u, 0.64 * u); this.head.add(r); });
    this.set({});
  }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
  yaw(a) { this.group.rotation.y = a; return this; }
  /** turn to face a point (x, z) */
  face2(x, z) { const p = this.group.position; this.group.rotation.y = Math.atan2(x - p.x, z - p.z); return this; }
  /** st = { mood, talk (0..1 mouth open), blink, walk (0..1), phase, armL:[fwd°, side°], armR, hop, lean, tilt, nod } */
  set(st = {}) {
    const w = st.walk ?? 0, ph = st.phase ?? 0, sw = Math.sin(ph) * 0.7 * w, rad = THREE.MathUtils.degToRad;
    this.legL.rotation.x = sw; this.legR.rotation.x = -sw;
    const [lf, ls] = st.armL || [0, 0], [rf, rs] = st.armR || [0, 0];
    this.armL.rotation.set(-sw - rad(lf), 0, -rad(ls)); this.armR.rotation.set(sw - rad(rf), 0, rad(rs));
    this.body.position.y = (st.hop ?? 0) + Math.abs(Math.sin(ph)) * 0.05 * w;
    this.body.rotation.x = st.lean ?? 0; this.head.rotation.z = st.tilt ?? 0; this.head.rotation.x = st.nod ?? 0;
    this.faceMat.map = faceTex(st.mood || 'happy', Math.round((st.talk ?? 0) * 10) / 10, st.blink ? 1 : 0);
    return this;
  }
  mouth() { this.group.updateMatrixWorld(true); const v = new THREE.Vector3(0, -0.26 * this.u, 0.7 * this.u); return this.head.localToWorld(v); }
  headPos() { this.group.updateMatrixWorld(true); return this.head.localToWorld(new THREE.Vector3(0, 0.1 * this.u, 0)); }
}

// ---------- birds ----------
const BIRD = {
  sparrow: { body: '#9A6B3F', belly: '#F2DEC0', wing: '#6E4A2A', head: '#7A5233', cheek: '#F2DEC0', beak: '#F2B233' },
  pigeon: { body: '#8C93A3', belly: '#A9B0BF', wing: '#6F7686', head: '#6B7080', neck: '#4FA38C', beak: '#3A3A44' },
  giant: { body: '#8C93A3', belly: '#B3B9C7', wing: '#6F7686', head: '#6B7080', neck: '#8A5FB3', beak: '#F2B233' },
};
export class Bird {
  constructor(kind = 'sparrow', s = 0.22) {
    const C = BIRD[kind], g = (this.group = new THREE.Group()), b = (this.body = new THREE.Group()); g.add(b); g.scale.setScalar(s);
    const L = 0.06;
    bx(1.0, 0.8, 1.3, C.body, 0, 0, 0, b, L);
    bx(0.82, 0.5, 0.9, C.belly, 0, -0.22, 0.14, b, 0);
    bx(0.7, 0.18, 0.7, C.wing, 0, 0.18, -0.85, b, L).rotation.x = 0.35;
    this.head = new THREE.Group(); this.head.position.set(0, 0.55, 0.62); b.add(this.head);
    bx(0.78, 0.72, 0.72, C.head, 0, 0.1, 0, this.head, L);
    if (C.neck) bx(0.84, 0.2, 0.78, C.neck, 0, -0.28, 0, this.head, 0);
    if (C.cheek) [-1, 1].forEach((s2) => bx(0.04, 0.26, 0.3, C.cheek, s2 * 0.4, 0.0, 0.08, this.head, 0));
    bx(0.24, 0.2, 0.36, C.beak, 0, 0.0, 0.5, this.head, 0.04);
    [-1, 1].forEach((s2) => { bx(0.04, 0.22, 0.22, '#FFFFFF', s2 * 0.4, 0.2, 0.16, this.head, 0); bx(0.06, 0.14, 0.14, '#141418', s2 * 0.42, 0.2, 0.2, this.head, 0); });
    this.wings = [-1, 1].map((s2) => { const p = new THREE.Group(); p.position.set(s2 * 0.5, 0.2, 0); bx(0.9, 0.12, 0.9, C.wing, s2 * 0.45, 0, -0.05, p, L); b.add(p); return { p, s2 }; });
    [-1, 1].forEach((s2) => bx(0.08, 0.35, 0.08, '#E0A040', s2 * 0.22, -0.55, 0.1, b, 0));
  }
  /** phase: wing beat (radians), amp 0 sitting .. 1 flying, peck: head nod */
  set({ phase = 0, amp = 1, peck = 0, tilt = 0 } = {}) {
    const a = amp * (0.25 + 0.85 * Math.sin(phase)) + (1 - amp) * -0.05;
    this.wings.forEach(({ p, s2 }) => (p.rotation.z = s2 * a));
    this.head.rotation.x = peck; this.body.rotation.z = tilt; return this;
  }
}

// a puff of white cubes (the "poof")
export function puffs(scene, n = 120) {
  const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.9, transparent: true, emissive: '#FFFFFF', emissiveIntensity: 0.3 });
  const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, n * 6); im.count = 0; im.frustumCulled = false; scene.add(im);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  return {
    /** list of [x, y, z, size]; k = 0..1 progress */
    draw(list, k) {
      im.count = 0; if (k <= 0 || k >= 1) { im.instanceMatrix.needsUpdate = true; return; } m.opacity = 1 - k * k;
      list.forEach(([x, y, z, s], i) => { for (let j = 0; j < 6; j++) { const a = j * 1.05 + i, r = s * (0.3 + k * 1.4); e.set(a, a * 1.3, 0); q.setFromEuler(e);
        const sc = s * 0.6 * Math.sin(Math.PI * Math.min(1, k * 1.3)) + 1e-3; M.compose(V.set(x + Math.cos(a) * r, y + Math.sin(a * 2) * r * 0.6 + k * s, z + Math.sin(a) * r), q, S.set(sc, sc, sc)); im.setMatrixAt(im.count++, M); } });
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

// ---------- the town ----------
function studs(col, key, rep) {
  return canvasTex('stud' + key + col, 128, 128, (g, w, h) => {
    g.fillStyle = col; g.fillRect(0, 0, w, h);
    const c = new THREE.Color(col), lt = '#' + c.clone().offsetHSL(0, 0, 0.06).getHexString(), dk = '#' + c.clone().offsetHSL(0, 0, -0.07).getHexString();
    g.fillStyle = dk; g.beginPath(); g.arc(68, 70, 30, 0, 7); g.fill(); g.fillStyle = lt; g.beginPath(); g.arc(64, 64, 30, 0, 7); g.fill();
    g.strokeStyle = dk; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
  }, rep);
}
function label(text, w, h, bg, fg) {
  return canvasTex('lbl' + text + bg, 512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = `900 ${Math.min(H * 0.62, W / (text.length * 0.62))}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.54); g.strokeStyle = '#141418'; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); });
}
export function sign(text, w, h, bg = '#2E4E8A', fg = '#FFFFFF') {
  const k = pm('#141418');
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), [k, k, k, k, new THREE.MeshStandardMaterial({ map: label(text, w, h, bg, fg), roughness: 0.6 }), pm(bg)]); m.castShadow = true; return m; // back face = plain bg (a black back read as a black box)
}
function prism(w, h, d, color) {
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); geo.translate(0, 0, -w / 2); geo.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(geo, pm(color)); m.castShadow = m.receiveShadow = true; const o = new THREE.Mesh(geo, INK); o.scale.set(1.02, 1.04, 1.03); m.add(o); return m;
}
export function house({ wall = '#F2C230', roof = '#D8343F', door = '#3C6FB6', trim = '#FFFFFF' } = {}) {
  const g = new THREE.Group();
  bx(5, 3.2, 4, wall, 0, 1.6, 0, g, 0.05);
  const r = prism(5.6, 1.8, 4.8, roof); r.position.y = 3.2; g.add(r);
  bx(1.0, 1.9, 0.12, door, 0, 0.95, 2.02, g, 0.04); bx(0.14, 0.14, 0.1, '#F2C230', 0.32, 0.95, 2.1, g, 0);
  [-1.6, 1.6].forEach((x) => { bx(1.2, 1.0, 0.1, '#9FD8F2', x, 1.9, 2.02, g, 0.04); bx(1.32, 0.12, 0.16, trim, x, 1.36, 2.05, g, 0.02); bx(0.08, 1.0, 0.12, trim, x, 1.9, 2.07, g, 0); });
  bx(0.6, 1.2, 0.6, '#B5553C', 1.6, 4.3, -0.6, g, 0.04);
  bx(1.6, 0.18, 0.9, '#B8B8C0', 0, 0.09, 2.5, g, 0.03);
  return g;
}
export function tree(s = 1) { const g = new THREE.Group(); bx(0.5 * s, 1.6 * s, 0.5 * s, '#8A5A36', 0, 0.8 * s, 0, g, 0.04); bx(2.0 * s, 1.5 * s, 2.0 * s, '#4FB04A', 0, 2.2 * s, 0, g, 0.05); bx(1.3 * s, 1.0 * s, 1.3 * s, '#5FC456', 0, 3.3 * s, 0, g, 0.05); return g; }
export function lampPost() { const g = new THREE.Group(); bx(0.18, 3.2, 0.18, '#3A3A44', 0, 1.6, 0, g, 0.03); bx(0.5, 0.5, 0.5, new THREE.MeshStandardMaterial({ color: '#FFF2B0', emissive: '#FFE680', emissiveIntensity: 0.6 }), 0, 3.4, 0, g, 0.03); return g; }
export function fence(len) { const g = new THREE.Group(); for (let x = 0; x <= len; x += 0.6) bx(0.16, 0.8, 0.16, '#FFFFFF', x, 0.4, 0, g, 0.025); bx(len, 0.14, 0.08, '#FFFFFF', len / 2, 0.55, 0, g, 0.02); return g; }
export function flowerBed(n, seed = 1) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const r = Math.sin(i * 91.7 + seed) * 0.5 + 0.5; bx(0.12, 0.3, 0.12, '#3E9A3A', i * 0.35, 0.15, r * 0.3, g, 0); bx(0.24, 0.24, 0.24, ['#FF5A7A', '#FFD43B', '#FFFFFF', '#B98ACF', '#FF8C42'][i % 5], i * 0.35, 0.38, r * 0.3, g, 0.02); } return g; }
export function bench() { const g = new THREE.Group(); bx(1.8, 0.12, 0.5, '#B5553C', 0, 0.5, 0, g, 0.02); bx(1.8, 0.5, 0.1, '#B5553C', 0, 0.85, -0.22, g, 0.02); [-0.75, 0.75].forEach((x) => bx(0.1, 0.5, 0.45, '#3A3A44', x, 0.25, 0, g, 0.02)); return g; }
export function cloud(s) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, emissive: '#FFFFFF', emissiveIntensity: 0.35 }); [[0, 0, 0, 4, 2, 3], [3, 0.6, 0, 3.4, 2.6, 2.8], [-3, -0.2, 0.5, 3, 1.6, 2.6], [1, 1.4, 0, 3, 1.6, 2.4]].forEach(([x, y, z, w, h, d]) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * s, h * s, d * s), m); b.position.set(x * s, y * s, z * s); g.add(b); }); return g; }

/** The whole map. Street runs along z at x 0 (road x -3..3). Houses face the road at x ±9 every 9 m; the town hall
 *  is on the right at x 11, z -17 (front faces -x, podium at x 4.9). */
export function town(E) {
  const scene = new THREE.Scene();
  sky(scene, { top: '#2F8BEA', horizon: '#BFE7FA' });
  const sun = sunlight(scene, E, { pos: [10, 16, 9], target: [-2, 0, -4], box: 22, hemi: 1.35, env: 0.35 });
  hills(scene, { z: -95, col: '#5FC456' });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: studs('#5DBB4E', 'g', [200, 200]), roughness: 0.6 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 160), new THREE.MeshStandardMaterial({ map: studs('#5A5D66', 'r', [5, 133]), roughness: 0.7 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -40); road.receiveShadow = true; scene.add(road);
  for (let z = 30; z > -110; z -= 4) bx(0.25, 0.04, 1.6, '#FFFFFF', 0, 0.03, z, scene, 0);
  [-1, 1].forEach((s) => { const w = new THREE.Mesh(new THREE.BoxGeometry(2, 0.16, 160), new THREE.MeshStandardMaterial({ map: studs('#C9CCD3', 's', [2 / 1.2, 160 / 1.2]), roughness: 0.6 })); w.position.set(s * 4, 0.08, -40); w.receiveShadow = true; scene.add(w); });
  const COL = [['#F2C230', '#D8343F', '#3C6FB6'], ['#7FC8E8', '#3E5FA8', '#D8343F'], ['#F28CB8', '#8A5FB3', '#2E9A6A'], ['#9BD36A', '#B5553C', '#F2C230'], ['#FFB25A', '#2E4E8A', '#FFFFFF'], ['#E5E7EE', '#2E9A6A', '#D8343F']];
  const houses = []; let k = 0;
  for (let z = 18; z > -96; z -= 9) {
    [-1, 1].forEach((s) => {
      if (s > 0 && z <= -6 && z >= -28) return;
      const [wall, roof, door] = COL[k++ % COL.length], h = house({ wall, roof, door }); h.position.set(s * 9, 0, z); h.rotation.y = -s * Math.PI / 2; scene.add(h); houses.push({ g: h, side: s, z });
      const f = fence(4.2); f.position.set(s * 5.6, 0, z + 2.1 + (s > 0 ? -4.2 : 0)); f.rotation.y = -Math.PI / 2; scene.add(f);
      const fb = flowerBed(8, z); fb.position.set(s * 6.4, 0, z - 1.4 + (s > 0 ? -1.4 : 0)); fb.rotation.y = Math.PI / 2; scene.add(fb);
      const t = tree(0.9 + (k % 3) * 0.15); t.position.set(s * 13.5, 0, z - 4); scene.add(t);
      if (k % 2 && !(s < 0 && z > -12 && z < 12)) { const l = lampPost(); l.position.set(s * 3.4, 0.16, z - 4.5); scene.add(l); }
    });
  }
  const hall = new THREE.Group(); hall.position.set(13, 0, -17); hall.rotation.y = -Math.PI / 2; scene.add(hall);
  bx(12, 6, 6, '#F4EFE4', 0, 3, 0, hall, 0.06); bx(13, 0.6, 7, '#D9D2C2', 0, 6.3, 0, hall, 0.05);
  const pr = prism(13, 2.2, 7, '#2E4E8A'); pr.position.y = 6.6; hall.add(pr);
  bx(4, 3, 2, '#F4EFE4', 0, 8.9, 0, hall, 0.05);
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 24), pm('#FFFFFF')); clock.rotation.x = Math.PI / 2; clock.position.set(0, 9, 1.05); hall.add(outline(clock, 1.08));
  bx(0.14, 0.8, 0.08, '#141418', 0, 9.3, 1.18, hall, 0); bx(0.6, 0.14, 0.08, '#141418', 0.25, 9, 1.18, hall, 0);
  for (let x = -4.5; x <= 4.5; x += 1.8) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 5.6, 14), pm('#FFFFFF')); c.position.set(x, 2.8, 3.6); c.castShadow = true; hall.add(outline(c, 1.08)); }
  [0, 1, 2].forEach((i) => bx(11 - i * 0.6, 0.3, 1.6 - i * 0.3, '#C9CCD3', 0, 0.15 + i * 0.3, 4.6 - i * 0.25, hall, 0.03));
  const hs = sign('TOWN HALL', 6, 1.1, '#2E4E8A', '#FFD43B'); hs.position.set(0, 5.4, 3.95); hall.add(hs);
  bx(1.6, 2.6, 0.1, '#7A4A2E', 0, 1.3, 3.02, hall, 0.03);
  const flag = new THREE.Group(); bx(0.14, 5, 0.14, '#B8B8C0', 0, 2.5, 0, flag, 0.02); bx(1.6, 1.0, 0.06, '#D8343F', 0.8, 4.4, 0, flag, 0.02); flag.position.set(6.2, 0, 5.5); hall.add(flag);
  const podium = new THREE.Group(); bx(1.4, 1.2, 0.8, '#7A4A2E', 0, 0.6, 0, podium, 0.04); bx(1.5, 0.12, 0.9, '#5A3A22', 0, 1.24, 0, podium, 0.02);
  const ps = sign('MAYOR', 1.2, 0.36, '#D8343F', '#FFFFFF'); ps.position.set(0, 0.75, 0.43); podium.add(ps);
  bx(0.05, 0.5, 0.05, '#3A3A44', 0, 1.5, 0.2, podium, 0); bx(0.14, 0.18, 0.14, '#141418', 0, 1.78, 0.2, podium, 0);
  podium.position.set(6.4, 0, -17); podium.rotation.y = -Math.PI / 2; scene.add(podium);
  const b1 = bench(); b1.position.set(-4.6, 0.16, 4); b1.rotation.y = Math.PI / 2; scene.add(b1);
  const clouds = [[-20, 26, -70, 2.4], [14, 30, -80, 3], [40, 24, -60, 2], [-45, 34, -90, 3], [0, 22, -55, 1.6], [-8, 20, 40, 2], [20, 24, 45, 2.4]].map(([x, y, z, s]) => { const c = cloud(s); c.position.set(x, y, z); scene.add(c); return c; });
  return { scene, sun, houses, hall, podium, clouds };
}

// ---------- props for time / shop stories (added 2026-12-09, "buy an extra hour") ----------
const glassM = new THREE.MeshStandardMaterial({ color: '#D8F0FF', transparent: true, opacity: 0.38, roughness: 0.08, metalness: 0.1, depthWrite: false });
/** a glass jar with a glowing hour inside (a little clock face on the front). Origin = bottom centre.
 *  returns group with .lid (pop it), .core (glow), .hands; jar.set({ glow 0..1, spin (rad), lid 0..1 open }) */
export function hourJar(s = 1, glow = '#FFC93B') {
  const g = new THREE.Group();
  const coreM = new THREE.MeshStandardMaterial({ color: '#FFE27A', emissive: glow, emissiveIntensity: 1.2, roughness: 0.4 });
  const core = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.26 * s, 0.22 * s), coreM); core.position.y = 0.17 * s; g.add(core);
  const jar = new THREE.Mesh(new THREE.BoxGeometry(0.3 * s, 0.38 * s, 0.3 * s), glassM); jar.position.y = 0.19 * s; g.add(jar);
  const eg = new THREE.EdgesGeometry(jar.geometry); const edges = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: '#141418' })); jar.add(edges);
  const lid = new THREE.Group(); lid.position.set(0, 0.38 * s, 0); g.add(lid);
  bx(0.34 * s, 0.08 * s, 0.34 * s, '#D8343F', 0, 0.04 * s, 0, lid, 0.012 * s); bx(0.18 * s, 0.04 * s, 0.18 * s, '#F2C230', 0, 0.1 * s, 0, lid, 0.008 * s);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.085 * s, 0.01 * s, 20), pm('#FFFFFF')); face.rotation.x = Math.PI / 2; face.position.set(0, 0.19 * s, 0.155 * s); g.add(outline(face, 1.12));
  const hands = new THREE.Group(); hands.position.set(0, 0.19 * s, 0.163 * s); g.add(hands);
  bx(0.012 * s, 0.07 * s, 0.005 * s, '#141418', 0, 0.03 * s, 0, hands, 0); const h2 = bx(0.012 * s, 0.05 * s, 0.005 * s, '#141418', 0.0, 0.0, 0, hands, 0); h2.geometry.translate(0, 0.025 * s, 0); h2.rotation.z = -1.6;
  g.userData = { core, coreM, lid, hands, s };
  g.set = ({ glow: k = 1, spin = 0, lid: o = 0 } = {}) => { coreM.emissiveIntensity = 0.3 + 1.4 * k; core.visible = k > 0.02; core.scale.setScalar(0.5 + 0.5 * Math.min(1, k)); hands.rotation.z = -spin; lid.position.set(0.12 * s * o, 0.38 * s + 0.35 * s * o, 0); lid.rotation.z = -1.2 * o; return g; };
  return g;
}
/** a street clock on a pole (front faces +z). .set(hours, minutes) moves the hands. */
export function streetClock(h = 3.2) {
  const g = new THREE.Group();
  bx(0.2, h, 0.2, '#2E4E3F', 0, h / 2, 0, g, 0.03); bx(0.5, 0.3, 0.5, '#2E4E3F', 0, 0.15, 0, g, 0.03);
  bx(1.3, 1.3, 0.4, '#2E4E3F', 0, h + 0.55, 0, g, 0.04);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.05, 32), pm('#FFF8E6')); face.rotation.x = Math.PI / 2; face.position.set(0, h + 0.55, 0.21); g.add(face);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, t = bx(i % 3 ? 0.04 : 0.07, i % 3 ? 0.1 : 0.16, 0.02, '#141418', Math.sin(a) * 0.46, h + 0.55 + Math.cos(a) * 0.46, 0.24, g, 0); t.rotation.z = -a; }
  const mk = (len, wid) => { const p = new THREE.Group(); p.position.set(0, h + 0.55, 0.255); const m = bx(wid, len, 0.02, '#141418', 0, len / 2 - 0.05, 0, p, 0); g.add(p); return p; };
  const hr = mk(0.3, 0.07), mn = mk(0.46, 0.045); bx(0.08, 0.08, 0.03, '#D8343F', 0, h + 0.55, 0.27, g, 0);
  g.set = (H, M) => { mn.rotation.z = -M / 60 * Math.PI * 2; hr.rotation.z = -((H % 12) + M / 60) / 12 * Math.PI * 2; return g; };
  return g;
}
/** a messy stack of paper, n sheets-bundles high (origin bottom centre) */
export function paperStack(n = 8, seed = 1, w = 0.5) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) { const r = Math.sin(i * 12.9898 + seed * 78.233) * 0.5; const b = bx(w, 0.07, w * 0.72, i % 4 === 2 ? '#F2E6CF' : '#FFFFFF', r * 0.08, 0.035 + i * 0.072, r * 0.05, g, 0.008); b.rotation.y = r * 0.25; }
  return g;
}
/** a swirl lollipop (origin = bottom of the stick) */
export function lollipop(col = '#FF5A7A', s = 1) {
  const g = new THREE.Group(); bx(0.025 * s, 0.26 * s, 0.025 * s, '#FFFFFF', 0, 0.13 * s, 0, g, 0.006 * s);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.1 * s, 0.1 * s, 0.04 * s, 20), pm(col)); d.rotation.x = Math.PI / 2; d.position.y = 0.33 * s; g.add(outline(d, 1.1));
  const d2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055 * s, 0.055 * s, 0.045 * s, 16), pm('#FFFFFF')); d2.rotation.x = Math.PI / 2; d2.position.y = 0.33 * s; g.add(d2);
  return g;
}
/** an open-front room (floor + 3 walls, no ceiling); front = +z. Origin = floor centre. */
export function room({ w = 7, d = 6, h = 3.4, wall = '#F2E6CF', floor = '#B5553C', trim = '#FFFFFF', side = '#E8DCC2' } = {}) {
  const g = new THREE.Group();
  bx(w, 0.1, d, floor, 0, -0.035, 0, g, 0); bx(w, h, 0.2, wall, 0, h / 2, -d / 2, g, 0.04); // floor top at y 0.015, above the town grass (y 0): no z-fighting flicker
  [-1, 1].forEach((sx) => bx(0.2, h, d, side, sx * w / 2, h / 2, 0, g, 0.04));
  bx(w, 0.22, 0.1, trim, 0, 0.11, -d / 2 + 0.14, g, 0.02);
  return g;
}
/** a shop front: a house with a big sign, a price board, a striped awning and jars in the windows. Front = +z. */
export function shopFront({ name = 'EXTRA HOURS', price = '1 HOUR = $5', wall = '#8A5FB3', roof = '#F2C230', door = '#2E4E8A' } = {}) {
  const g = house({ wall, roof, door });
  const s1 = sign(name, 4.4, 0.9, '#FFD43B', '#141418'); s1.position.set(0, 2.85, 2.12); g.add(s1);
  for (let i = 0; i < 6; i++) { const a = bx(0.86, 0.1, 0.9, i % 2 ? '#FFFFFF' : '#D8343F', -2.15 + i * 0.86, 2.48, 2.45, g, 0.015); a.rotation.x = 0.35; }
  const pb = sign(price, 1.7, 0.75, '#FFFFFF', '#D8343F'); pb.position.set(1.6, 0.55, 2.3); pb.rotation.x = -0.15; g.add(pb);
  bx(0.1, 0.5, 0.1, '#3A3A44', 1.6, 0.25, 2.3, g, 0.01);
  [-1.6].forEach((x) => { for (let j = 0; j < 3; j++) { const jr = hourJar(0.9); jr.position.set(x - 0.35 + j * 0.35, 1.45, 2.1); g.add(jr); } });
  const sold = sign('SOLD OUT', 1.25, 0.5, '#D8343F', '#FFFFFF'); sold.position.set(-1.6, 1.95, 2.14); sold.visible = false; g.add(sold);
  g.userData.sold = sold; return g;
}

// ---------- props for grocery / travel stories (added 2026-12-13, "pudding for air miles") ----------
/** barcode label texture (white, black bars, small digits) */
function barcodeTex(seed = 1) {
  return canvasTex('bc' + seed, 256, 160, (g, W, H) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); g.fillStyle = '#141418'; let x = 22;
    for (let i = 0; x < W - 22; i++) { const r = Math.sin(i * 12.9898 + seed * 4.1) * 43758.5453, f = r - Math.floor(r), w = 3 + Math.floor(f * 4) * 3; if (i % 2 === 0) g.fillRect(x, 16, w, H - 56); x += w; }
    g.font = '700 28px Inter'; g.textAlign = 'center'; g.fillText('0 12345 67890 ' + (seed % 10), W / 2, H - 14);
    g.strokeStyle = '#141418'; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  });
}
/** a loose barcode label (thin card, origin = centre, front = +z). s = scale */
export function barcode(s = 1, seed = 1) {
  const k = pm('#FFFFFF');
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.32 * s, 0.2 * s, 0.012 * s), [k, k, k, k, new THREE.MeshStandardMaterial({ map: barcodeTex(seed), roughness: 0.5 }), k]);
  m.castShadow = true; return m;
}
/** a 4-cup chocolate pudding pack: 2x2 cups in a cardboard sleeve with a barcode on the front. Origin = bottom centre,
 *  front = +z. g.code = the barcode mesh (hide it when it's peeled), g.cups. Plain made-up label, no brand. */
export function puddingPack(s = 1, seed = 1) {
  const g = new THREE.Group(); g.cups = [];
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z]) => {
    const c = new THREE.Group(); bx(0.15 * s, 0.17 * s, 0.15 * s, '#F7F2E6', 0, 0.085 * s, 0, c, 0.008 * s);
    bx(0.16 * s, 0.02 * s, 0.16 * s, '#E9E4DA', 0, 0.175 * s, 0, c, 0.006 * s); bx(0.12 * s, 0.012 * s, 0.12 * s, '#6B3E1E', 0, 0.19 * s, 0, c, 0);
    c.position.set(x * 0.085 * s, 0, z * 0.085 * s); g.add(c); g.cups.push(c);
  });
  const sleeveT = canvasTex('pudsleeve', 512, 256, (c, W, H) => {
    c.fillStyle = '#6B3E1E'; c.fillRect(0, 0, W, H); c.fillStyle = '#F2C230'; c.fillRect(0, H * 0.66, W, H * 0.34);
    c.fillStyle = '#FFFFFF'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PUDDING', W / 2, H * 0.36);
    c.fillStyle = '#6B3E1E'; c.font = '900 52px Inter'; c.fillText('CHOCOLATE', W / 2, H * 0.83);
  });
  const sm = new THREE.MeshStandardMaterial({ map: sleeveT, roughness: 0.6 }), sk = pm('#6B3E1E');
  const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, 0.13 * s, 0.36 * s), [sk, sk, sk, sk, sm, sm]); sleeve.position.y = 0.075 * s; sleeve.castShadow = true; g.add(outline(sleeve, 1.03));
  const code = barcode(0.55 * s, seed); code.position.set(0.09 * s, 0.075 * s, 0.186 * s); g.add(code); g.code = code;
  return g;
}
/** a cardboard case of pudding (origin bottom centre, front +z) */
export function puddingCase(s = 1) {
  const g = new THREE.Group(); bx(0.8 * s, 0.5 * s, 0.6 * s, '#C9925A', 0, 0.25 * s, 0, g, 0.02 * s); bx(0.82 * s, 0.04 * s, 0.1 * s, '#B5824C', 0, 0.5 * s, 0, g, 0);
  const l = sign('PUDDING', 0.6 * s, 0.2 * s, '#6B3E1E', '#FFFFFF'); l.position.set(0, 0.28 * s, 0.31 * s); g.add(l); return g;
}
/** a grocery shelf unit (front +z) with rows of pudding packs. g.packs[row][i]; g.fill(k) hides packs left-to-right */
export function puddingShelf(w = 3, rows = 4, s = 1) {
  const g = new THREE.Group(); g.packs = []; const h = 0.55 * rows + 0.3;
  bx(w, h, 0.08, '#E5E7EE', 0, h / 2, -0.32, g, 0.02); [-1, 1].forEach((sx) => bx(0.08, h, 0.7, '#B8BCC8', sx * w / 2, h / 2, 0, g, 0.02));
  for (let r = 0; r < rows; r++) {
    const y = 0.15 + r * 0.55; bx(w, 0.06, 0.7, '#C9CCD3', 0, y, 0, g, 0.015); bx(w, 0.09, 0.03, '#D8343F', 0, y - 0.02, 0.36, g, 0.006);
    const row = []; const n = Math.floor(w / 0.4);
    for (let i = 0; i < n; i++) { const p = puddingPack(1.0, r * 20 + i); p.position.set(-w / 2 + 0.22 + i * (w - 0.44) / (n - 1), y + 0.03, 0.02); p.rotation.y = (Math.sin(i * 7 + r) * 0.08); g.add(p); row.push(p); }
    g.packs.push(row);
  }
  g.fill = (k) => { const all = g.packs.flat(); all.forEach((p, i) => (p.visible = i >= Math.floor((1 - k) * all.length))); };
  return g;
}
/** a blocky passenger plane, nose = +x, length ~9. Windows down both sides; g.prop spins. */
export function airliner({ body = '#FFFFFF', stripe = '#2E7BE0', tail = '#D8343F' } = {}) {
  const g = new THREE.Group();
  bx(7.2, 1.3, 1.3, body, 0, 0, 0, g, 0.05); bx(1.0, 1.0, 1.0, body, 4.0, -0.05, 0, g, 0.05); bx(0.5, 0.6, 0.7, body, 4.65, -0.12, 0, g, 0.04);
  bx(0.4, 0.3, 1.05, '#2A3A55', 4.3, 0.18, 0, g, 0.02); bx(7.24, 0.18, 1.34, stripe, 0, -0.18, 0, g, 0);
  for (let i = 0; i < 11; i++) [-1, 1].forEach((sz) => bx(0.22, 0.26, 0.04, '#9FD8F2', -2.8 + i * 0.58, 0.18, sz * 0.66, g, 0.012));
  bx(1.0, 0.9, 0.9, body, -4.1, 0.1, 0, g, 0.04);
  const fin = bx(1.2, 1.6, 0.16, tail, -4.2, 1.2, 0, g, 0.03); fin.rotation.z = 0.3;
  bx(1.0, 0.12, 2.8, body, -4.2, 0.2, 0, g, 0.03);
  [-1, 1].forEach((sz) => { const w = bx(1.6, 0.16, 4.2, body, 0.2, -0.3, sz * 2.6, g, 0.04); w.rotation.y = sz * -0.35; bx(0.9, 0.55, 0.55, '#B8BCC8', 0.6, -0.65, sz * 2.0, g, 0.03); bx(0.06, 0.5, 0.5, '#2A2A30', 1.08, -0.65, sz * 2.0, g, 0.0); bx(0.2, 0.18, 0.22, stripe, -0.5, -0.24, sz * 4.6, g, 0.02); });
  return g;
}
/** a wall calendar page: big month + a grid of days, one day ringed in red. Front = +z */
export function calendarPage(month = 'MAY', ring = 31, w = 1.2) {
  const t = canvasTex('cal' + month + ring, 400, 480, (c, W, H) => {
    c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); c.fillStyle = '#D8343F'; c.fillRect(0, 0, W, 110); c.fillStyle = '#FFFFFF'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(month, W / 2, 60);
    c.fillStyle = '#141418'; c.font = '800 34px Inter';
    for (let d = 1; d <= 31; d++) { const i = d + 5, x = 30 + (i % 7) * 57, y = 140 + Math.floor(i / 7) * 58; c.fillText(String(d), x + 0, y); if (d === ring) { c.strokeStyle = '#D8343F'; c.lineWidth = 7; c.beginPath(); c.arc(x, y, 28, 0, 7); c.stroke(); } }
    c.strokeStyle = '#141418'; c.lineWidth = 10; c.strokeRect(5, 5, W - 10, H - 10);
  });
  const k = pm('#FFFFFF'); const m = new THREE.Mesh(new THREE.BoxGeometry(w, w * 1.2, 0.04), [k, k, k, k, new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), k]); m.castShadow = true; return m;
}
/** an old desk phone (handset = g.handset). Origin bottom centre, front +z */
export function deskPhone(col = '#D8343F') {
  const g = new THREE.Group(); bx(0.36, 0.14, 0.3, col, 0, 0.07, 0, g, 0.015); bx(0.2, 0.02, 0.14, '#F2E6CF', 0, 0.15, 0.05, g, 0.005);
  const h = new THREE.Group(); bx(0.42, 0.07, 0.09, col, 0, 0, 0, h, 0.012); [-1, 1].forEach((s) => bx(0.1, 0.08, 0.13, col, s * 0.18, -0.04, 0, h, 0.012)); h.position.set(0, 0.2, -0.06); g.add(h); g.handset = h; return g;
}

// ── added 2026-12-14 (fantasy-lies-birds): sitting pose, a date-night restaurant, spaghetti, an ostrich ──
/** sit a Blocky on a seat whose top is at seatY: legs straight forward (the toy-game sit). Call AFTER b.set(). */
export function sitDown(b, seatY = 0.48) { b.legL.rotation.x = b.legR.rotation.x = -Math.PI / 2; b.group.position.y = seatY + b.u * 0.5 - 2 * b.u; return b; }
/** a blocky chair facing +z (seat top at y 0.48) */
export function blockChair(col = '#B5553C') {
  const g = new THREE.Group(); bx(0.62, 0.08, 0.6, col, 0, 0.44, 0, g, 0.025); bx(0.62, 0.8, 0.08, col, 0, 0.84, -0.28, g, 0.025);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.07, 0.42, 0.07, '#5A3A22', a * 0.26, 0.2, c * 0.25, g, 0.015)); return g;
}
/** a bowl of spaghetti with sauce and meatballs (bowl rim at y ~0.12) */
export function spaghetti(s = 1) {
  const g = new THREE.Group(); bx(0.42 * s, 0.1 * s, 0.42 * s, '#FFFFFF', 0, 0.05 * s, 0, g, 0.02);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = (i % 4) * 0.04 * s; const n = bx(0.2 * s, 0.03 * s, 0.03 * s, '#F2D37A', Math.cos(a) * r, (0.12 + (i % 3) * 0.02) * s, Math.sin(a) * r, g, 0); n.rotation.y = a; }
  bx(0.2 * s, 0.05 * s, 0.2 * s, '#D8343F', 0, 0.17 * s, 0, g, 0.01);
  [[0.05, 0.02], [-0.05, -0.03], [0.0, -0.07]].forEach(([x, z]) => bx(0.07 * s, 0.07 * s, 0.07 * s, '#7A3A22', x * s, 0.21 * s, z * s, g, 0.012));
  return g;
}
/** a candle in a little holder with a glowing flame (g.flame to flicker) */
export function candle() {
  const g = new THREE.Group(); bx(0.14, 0.04, 0.14, '#C9A13B', 0, 0.02, 0, g, 0.01); bx(0.07, 0.22, 0.07, '#FFFDF4', 0, 0.15, 0, g, 0.01);
  g.flame = bx(0.05, 0.08, 0.05, new THREE.MeshBasicMaterial({ color: '#FFC93B', toneMapped: false }), 0, 0.3, 0, g, 0); return g;
}
/** a table for two with a red checked cloth that hangs to the floor (top at y 0.9), long side along x */
export function dinerTable({ w = 1.3, d = 0.9, cloth = '#D8343F' } = {}) {
  const g = new THREE.Group();
  const ct = canvasTex('dcloth' + cloth, 128, 128, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? cloth : '#FFFDF4'; c.fillRect(i * 16, j * 16, 16, 16); } }, [2, 2]);
  const cm = new THREE.MeshStandardMaterial({ map: ct, roughness: 0.8 });
  bx(w, 0.06, d, cm, 0, 0.87, 0, g, 0.025); bx(w * 0.96, 0.32, d * 0.96, cm, 0, 0.7, 0, g, 0.02); bx(0.12, 0.6, 0.12, '#5A3A22', 0, 0.3, 0, g, 0.02);
  return g;
}
/** a little blocky pixel heart (for crush/love beats) */
export function heart(col = '#FF5A7A', s = 0.06) {
  const g = new THREE.Group(), rows = [' XX XX ', 'XXXXXXX', 'XXXXXXX', ' XXXXX ', '  XXX  ', '   X   '];
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === 'X') bx(s, s, s, col, (i - 3) * s, (2 - j) * s, 0, g, 0); })); return g;
}
/** an ostrich (stands ~2.3 m tall at s = 1; feet at y 0, faces +z). set({ phase (walk), walk 0..1, bob, blink, flap 0..1, look }) */
export class Ostrich {
  constructor(s = 1) {
    const g = (this.group = new THREE.Group()), b = (this.body = new THREE.Group()); g.add(b); g.scale.setScalar(s);
    const BK = '#26232B', WH = '#FFFDF4', SK = '#E8A3A0', LG = '#D98C86', BE = '#F2B880';
    b.position.y = 1.15;
    bx(0.95, 0.75, 1.15, BK, 0, 0, 0, b, 0.04);
    bx(0.75, 0.5, 0.35, WH, 0, 0.12, -0.7, b, 0.03).rotation.x = -0.5; bx(0.55, 0.4, 0.3, WH, 0, 0.3, -0.82, b, 0.03).rotation.x = -0.8;
    this.wings = [-1, 1].map((s2) => { const p = new THREE.Group(); p.position.set(s2 * 0.48, 0.15, 0); bx(0.12, 0.55, 0.85, BK, s2 * 0.05, -0.1, -0.05, p, 0.03); bx(0.12, 0.2, 0.5, WH, s2 * 0.06, -0.42, -0.25, p, 0.02); b.add(p); return { p, s2 }; });
    this.neck = new THREE.Group(); this.neck.position.set(0, 0.3, 0.45); b.add(this.neck);
    bx(0.18, 0.5, 0.18, SK, 0, 0.25, 0, this.neck, 0.025);
    this.neck2 = new THREE.Group(); this.neck2.position.set(0, 0.5, 0); this.neck.add(this.neck2);
    bx(0.16, 0.5, 0.16, SK, 0, 0.25, 0, this.neck2, 0.025);
    this.head = new THREE.Group(); this.head.position.set(0, 0.55, 0.05); this.neck2.add(this.head);
    bx(0.3, 0.26, 0.36, SK, 0, 0, 0, this.head, 0.03); bx(0.2, 0.07, 0.26, BE, 0, -0.06, 0.26, this.head, 0.02); bx(0.18, 0.05, 0.22, '#D98A50', 0, -0.11, 0.24, this.head, 0.015);
    this.eyes = [-1, 1].map((s2) => { const e = new THREE.Group(); e.position.set(s2 * 0.155, 0.04, 0.04); bx(0.03, 0.16, 0.16, '#FFFFFF', 0, 0, 0, e, 0.012); bx(0.035, 0.09, 0.08, '#141418', s2 * 0.005, -0.01, 0.03, e, 0); [0, 1, 2].forEach((k) => bx(0.02, 0.07, 0.02, '#141418', 0, 0.11, -0.05 + k * 0.05, e, 0)); this.head.add(e); return e; });
    bx(0.22, 0.12, 0.2, BK, 0, 0.16, -0.04, this.head, 0.015);
    this.legs = [-1, 1].map((s2) => { const p = new THREE.Group(); p.position.set(s2 * 0.22, -0.25, 0.05); bx(0.22, 0.45, 0.24, LG, 0, -0.2, 0, p, 0.025); const sh = new THREE.Group(); sh.position.y = -0.42; p.add(sh); bx(0.09, 0.5, 0.09, LG, 0, -0.25, 0, sh, 0.02); bx(0.16, 0.06, 0.3, LG, 0, -0.5, 0.08, sh, 0.015); b.add(p); return { p, sh }; });
    this.set({});
  }
  set({ phase = 0, walk = 0, bob = 0, blink = 0, flap = 0, look = 0 } = {}) {
    const sw = Math.sin(phase) * 0.6 * walk;
    this.legs[0].p.rotation.x = sw; this.legs[1].p.rotation.x = -sw; this.legs.forEach((l) => (l.sh.rotation.x = Math.abs(sw) * 0.6));
    this.neck.rotation.x = 0.25 + bob * 0.3; this.neck2.rotation.x = -0.35 - bob * 0.2; this.head.rotation.x = 0.1 + bob * 0.1; this.neck.rotation.y = look;
    this.wings.forEach(({ p, s2 }) => (p.rotation.z = s2 * (0.1 + flap * (0.6 + 0.4 * Math.sin(phase * 2)))));
    this.eyes.forEach((e) => (e.scale.y = blink ? 0.15 : 1));
    this.body.position.y = 1.15 + Math.abs(Math.sin(phase)) * 0.04 * walk; return this;
  }
}
/** a cosy date-night restaurant (open front = +z, origin = floor centre): checked floor, a name sign, string lights,
 *  framed pictures, a window, a menu board, plants, two background tables. Returns { g, light, tables: [Vector3...] } */
export function restaurant({ name = 'BELLA BLOCK', menu = 'TODAY: SPAGHETTI', w = 10, d = 8, h = 4.4 } = {}) {
  const g = room({ w, d, h, wall: '#E9C9A8', side: '#DDB894', floor: '#7A4A2E', trim: '#8A2E2E' });
  const ft = canvasTex('rfloor', 256, 256, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#2A2638' : '#F4EFE4'; c.fillRect(i * 32, j * 32, 32, 32); } }, [w / 2, d / 2]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, d - 0.2), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.5 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.03; fl.receiveShadow = true; g.add(fl);
  bx(w - 0.2, 1.1, 0.08, '#8A2E2E', 0, 0.55, -d / 2 + 0.12, g, 0.02); // wainscot
  const s = sign(name, 4.2, 0.9, '#8A2E2E', '#FFD43B'); s.position.set(0, h - 0.75, -d / 2 + 0.16); g.add(s);
  for (let i = 0; i < 17; i++) { const x = -w / 2 + 0.5 + i * (w - 1) / 16; bx(0.12, 0.16, 0.12, new THREE.MeshBasicMaterial({ color: ['#FFD43B', '#FF8C42', '#FF5A7A', '#7FC8E8'][i % 4], toneMapped: false }), x, h - 0.15 - Math.sin(i / 16 * Math.PI * 4) ** 2 * 0.25, -d / 2 + 0.2, g, 0.01); }
  const win = new THREE.Group(); bx(1.8, 1.4, 0.06, '#9FD8F2', 0, 0, 0, win, 0.03); bx(1.9, 0.1, 0.12, '#FFFFFF', 0, 0, 0.02, win, 0.01); bx(0.1, 1.4, 0.12, '#FFFFFF', 0, 0, 0.02, win, 0.01); bx(2.1, 0.12, 0.25, '#FFFFFF', 0, -0.75, 0.08, win, 0.01); win.position.set(-2.9, 2.15, -d / 2 + 0.14); g.add(win);
  const mb = sign(menu.replace(': ', ':  '), 2.0, 0.9, '#2A2638', '#FFFDF4'); mb.position.set(2.9, 2.2, -d / 2 + 0.16); g.add(mb);
  [[-1.2, 2.4, '#3C7BE0'], [1.2, 2.4, '#2E9A6A']].forEach(([x, y, c]) => { const f = new THREE.Group(); bx(0.8, 0.6, 0.05, '#C9A13B', 0, 0, 0, f, 0.015); bx(0.64, 0.44, 0.04, c, 0, 0, 0.02, f, 0); bx(0.3, 0.18, 0.03, '#F2C230', 0.08, -0.06, 0.04, f, 0); f.position.set(x, y, -d / 2 + 0.14); g.add(f); });
  [[-w / 2 + 0.6, -d / 2 + 0.6], [w / 2 - 0.6, -d / 2 + 0.6]].forEach(([x, z]) => { const p = new THREE.Group(); bx(0.5, 0.5, 0.5, '#B5553C', 0, 0.25, 0, p, 0.02); [[0, 0.8, 0, 0.7], [0.15, 1.2, 0.05, 0.5], [-0.12, 1.35, -0.05, 0.4]].forEach(([a, y, c, k]) => bx(k, k, k, '#4FB04A', a, y, c, p, 0.02)); p.position.set(x, 0, z); g.add(p); });
  const tables = [];
  [[-3.0, -1.9, '#3C7BE0'], [3.0, -1.9, '#2E9A6A']].forEach(([x, z, c]) => { const t = dinerTable({ cloth: c }); t.position.set(x, 0, z); g.add(t); const cd = candle(); cd.position.set(x, 0.9, z); g.add(cd); [-1, 1].forEach((sx) => { const ch = blockChair('#8A5A36'); ch.position.set(x + sx * 0.85, 0, z); ch.rotation.y = -sx * Math.PI / 2; g.add(ch); }); tables.push(new THREE.Vector3(x, 0, z)); });
  const light = new THREE.PointLight('#FFC88A', 6, 9, 1.6); light.position.set(0, h - 0.6, 0.5); g.add(light);
  return { g, light, tables };
}

// ── added 2026-12-15 (fantasy-gravity-sundays): ropes, a bed, a couch, a cat, a cookie jar, a teacup, small yard props ──
const ROPE = new THREE.MeshStandardMaterial({ color: '#D9B26F', roughness: 0.8 });
/** a rope between two world points: const r = ropeLine(scene); r.span(a, b) each frame (r.visible to hide) */
export function ropeLine(parent, thick = 0.025, col) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(thick, thick, 1, 6), col ? pm(col) : ROPE); m.castShadow = true; outline(m, 1.35);
  const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  m.span = (a, b) => { d.subVectors(b, a); const L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(1, Math.max(L, 1e-3), 1); m.quaternion.setFromUnitVectors(up, d.normalize()); m.visible = true; return m; };
  if (parent) parent.add(m); return m;
}
/** two rope bands around a box of size w x h x d centred at (x, y, z) in parent (the "tied down" look) */
export function ropeWrap(parent, w, h, d, x = 0, y = 0, z = 0, t = 0.05) {
  [-0.25, 0.25].forEach((k) => bx(t, h + 0.04, d + 0.04, ROPE, x + k * w, y, z, parent, 0.012));
  bx(w + 0.04, t, d + 0.04, ROPE, x, y + h * 0.15, z, parent, 0.012);
}
/** a bed (origin = floor centre, headboard at -z, mattress top at y 0.55). g.blanket, g.pillow; L = 2.1 long, 1.1 wide */
export function bed({ frame = '#8A5A36', sheet = '#FFFFFF', blanket = '#3C7BE0', stripe = '#FFD43B' } = {}) {
  const g = new THREE.Group();
  bx(1.1, 0.18, 2.1, frame, 0, 0.3, 0, g, 0.03); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.12, 0.22, 0.12, frame, a * 0.48, 0.11, c * 0.98, g, 0.02));
  bx(1.18, 0.95, 0.12, frame, 0, 0.62, -1.06, g, 0.03); bx(1.18, 0.12, 0.16, '#6B4428', 0, 1.12, -1.06, g, 0.02); bx(1.18, 0.5, 0.1, frame, 0, 0.5, 1.06, g, 0.03);
  bx(1.04, 0.16, 2.0, sheet, 0, 0.47, 0, g, 0.02);
  g.pillow = bx(0.75, 0.14, 0.38, '#FFFDF4', 0, 0.62, -0.78, g, 0.02);
  const bl = (g.blanket = new THREE.Group()); bx(1.14, 0.08, 1.3, blanket, 0, 0, 0, bl, 0.025); bx(1.15, 0.085, 0.18, stripe, 0, 0, -0.45, bl, 0); bx(1.15, 0.085, 0.18, stripe, 0, 0, 0.35, bl, 0);
  bl.position.set(0, 0.78, 0.35); g.add(bl);
  return g;
}
/** a chunky sofa (origin floor centre, front +z, 2.2 wide, seat top ~0.5) */
export function couch(col = '#2E9A6A', cush = '#47B884') {
  const g = new THREE.Group();
  bx(2.2, 0.36, 0.95, col, 0, 0.26, 0, g, 0.03); bx(2.2, 0.75, 0.25, col, 0, 0.7, -0.38, g, 0.03);
  [-1, 1].forEach((s) => bx(0.25, 0.62, 0.95, col, s * 1.0, 0.4, 0, g, 0.03));
  [-0.45, 0.45].forEach((x) => { bx(0.86, 0.14, 0.78, cush, x, 0.5, 0.06, g, 0.02); bx(0.8, 0.5, 0.16, cush, x, 0.82, -0.2, g, 0.02); });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.1, 0.1, 0.1, '#5A3A22', a * 1.0, 0.04, c * 0.4, g, 0.01));
  return g;
}
/** a blocky cat (faces +z, feet at y 0, ~0.55 tall at s 1). set({ tail, blink, annoyed 0..1, look }) */
export class BlockCat {
  constructor(s = 1, col = '#FF9F43', dark = '#D9772A') {
    const g = (this.group = new THREE.Group()); g.scale.setScalar(s);
    bx(0.32, 0.24, 0.52, col, 0, 0.28, 0, g, 0.025); [0.1, -0.06].forEach((z) => bx(0.33, 0.25, 0.05, dark, 0, 0.29, z, g, 0));
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([a, c]) => bx(0.08, 0.17, 0.08, col, a * 0.1, 0.085, c * 0.19, g, 0.015));
    bx(0.33, 0.02, 0.36, '#FFFDF4', 0, 0.165, 0.06, g, 0);
    this.head = new THREE.Group(); this.head.position.set(0, 0.47, 0.25); g.add(this.head);
    bx(0.34, 0.27, 0.26, col, 0, 0, 0, this.head, 0.025); bx(0.16, 0.08, 0.05, '#FFFDF4', 0, -0.07, 0.13, this.head, 0); bx(0.05, 0.035, 0.03, '#F28CB8', 0, -0.035, 0.16, this.head, 0);
    [-1, 1].forEach((k) => { const e = bx(0.09, 0.09, 0.07, col, k * 0.11, 0.17, -0.02, this.head, 0.015); e.rotation.z = Math.PI / 4; });
    this.eyes = [-1, 1].map((k) => { const e = new THREE.Group(); e.position.set(k * 0.08, 0.035, 0.131); bx(0.075, 0.08, 0.01, '#C8F07A', 0, 0, 0, e, 0); bx(0.022, 0.07, 0.012, '#141418', 0, 0, 0.003, e, 0); this.head.add(e); return e; });
    this.lids = [-1, 1].map((k) => bx(0.085, 0.045, 0.014, col, k * 0.08, 0.06, 0.138, this.head, 0));
    [-1, 1].forEach((k) => [0, 1].forEach((j) => { const w = bx(0.12, 0.008, 0.008, '#FFFFFF', k * 0.16, -0.05 - j * 0.025, 0.13, this.head, 0); w.rotation.z = k * (j ? -0.15 : 0.15); }));
    this.tail = new THREE.Group(); this.tail.position.set(0, 0.34, -0.25); g.add(this.tail); bx(0.06, 0.36, 0.06, col, 0, 0.16, 0, this.tail, 0.012);
    this.set({});
  }
  set({ tail = 0, blink = 0, annoyed = 0, look = 0, nod = 0 } = {}) {
    this.tail.rotation.set(-0.5, 0, Math.sin(tail) * 0.5); this.head.rotation.set(nod, look, 0);
    const a = blink ? 1 : annoyed * 0.55; this.lids.forEach((l) => { l.scale.y = 0.2 + a * 1.6; l.position.y = 0.075 - a * 0.03; });
    this.eyes.forEach((e) => (e.scale.y = blink ? 0.1 : 1)); return this;
  }
}
/** a glass cookie jar full of cookies (origin bottom centre) */
export function cookieJar(s = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.075 * s, 0.075 * s, 0.025 * s, 14), pm('#C98A4A')); c.position.set(Math.sin(i * 2.1) * 0.05 * s, (0.03 + i * 0.032) * s, Math.cos(i * 2.1) * 0.04 * s); c.rotation.set(0.3 * Math.sin(i), 0, 0.3 * Math.cos(i * 1.3)); g.add(c); bx(0.022 * s, 0.012 * s, 0.022 * s, '#5A3A22', c.position.x + 0.02 * s, c.position.y + 0.012 * s, c.position.z + 0.03 * s, g, 0); }
  const jar = new THREE.Mesh(new THREE.BoxGeometry(0.26 * s, 0.3 * s, 0.26 * s), glassM); jar.position.y = 0.15 * s; g.add(jar);
  jar.add(new THREE.LineSegments(new THREE.EdgesGeometry(jar.geometry), new THREE.LineBasicMaterial({ color: '#141418' })));
  bx(0.29 * s, 0.06 * s, 0.29 * s, '#D8343F', 0, 0.33 * s, 0, g, 0.01 * s); bx(0.1 * s, 0.05 * s, 0.1 * s, '#F2C230', 0, 0.38 * s, 0, g, 0.008 * s);
  const l = sign('COOKIES', 0.22 * s, 0.07 * s, '#FFFDF4', '#D8343F'); l.position.set(0, 0.2 * s, 0.135 * s); g.add(l);
  return g;
}
/** a teacup on a saucer (origin bottom centre). g.steam = 3 cubes to animate */
export function teacup(s = 1, col = '#F28CB8') {
  const g = new THREE.Group(); bx(0.2 * s, 0.02 * s, 0.2 * s, '#FFFDF4', 0, 0.01 * s, 0, g, 0.008 * s);
  bx(0.12 * s, 0.1 * s, 0.12 * s, col, 0, 0.07 * s, 0, g, 0.01 * s); bx(0.105 * s, 0.01 * s, 0.105 * s, '#9A5A2A', 0, 0.118 * s, 0, g, 0);
  bx(0.03 * s, 0.06 * s, 0.025 * s, col, 0.075 * s, 0.075 * s, 0, g, 0.006 * s);
  const sm = new THREE.MeshStandardMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.7, emissive: '#FFFFFF', emissiveIntensity: 0.4 });
  g.steam = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.035 * s, 0.035 * s, 0.035 * s), sm); g.add(m); return m; });
  g.puff = (t) => g.steam.forEach((m, i) => { const a = (t * 0.6 + i / 3) % 1; m.position.set(Math.sin(t * 3 + i * 2) * 0.03 * s, (0.14 + a * 0.25) * s, 0); m.scale.setScalar(1 - a * 0.6); });
  return g;
}
/** a toy car (nose +x), a trash can, a mailbox, a garden gnome: small yard props (origin bottom centre) */
export function toyCar(col = '#D8343F') { const g = new THREE.Group(); bx(1.9, 0.5, 0.95, col, 0, 0.45, 0, g, 0.03); bx(1.0, 0.42, 0.85, col, -0.15, 0.9, 0, g, 0.03); [-1, 1].forEach((s) => bx(0.8, 0.3, 0.02, '#9FD8F2', -0.15, 0.92, s * 0.43, g, 0.01)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.36, 0.36, 0.16, '#2A2A30', a * 0.6, 0.2, c * 0.45, g, 0.02)); bx(0.06, 0.12, 0.7, '#FFF2B0', 0.96, 0.5, 0, g, 0); return g; }
export function trashCan(col = '#6F7686') { const g = new THREE.Group(); bx(0.5, 0.7, 0.5, col, 0, 0.35, 0, g, 0.02); bx(0.56, 0.08, 0.56, '#4E5460', 0, 0.74, 0, g, 0.015); bx(0.16, 0.05, 0.05, '#4E5460', 0, 0.8, 0, g, 0.01); return g; }
export function mailbox(col = '#3C6FB6') { const g = new THREE.Group(); bx(0.1, 1.0, 0.1, '#8A5A36', 0, 0.5, 0, g, 0.015); bx(0.32, 0.3, 0.5, col, 0, 1.12, 0, g, 0.02); bx(0.04, 0.2, 0.04, '#D8343F', 0.18, 1.25, -0.1, g, 0.008); return g; }
/** a night window (navy sky, moon, stars) or a day window (sky + sun) for a room wall. Front = +z */
export function wallWindow(night = false, w = 1.4, h = 1.2) {
  const g = new THREE.Group(); const t = canvasTex('win' + night + w, 256, Math.round(256 * h / w), (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, night ? '#14204A' : '#5FB4F0'); gr.addColorStop(1, night ? '#2E3E7A' : '#CDEEFF'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (night) { c.fillStyle = '#FFF2B0'; c.beginPath(); c.arc(W * 0.7, H * 0.3, 26, 0, 7); c.fill(); c.fillStyle = '#14204A'; c.beginPath(); c.arc(W * 0.7 + 12, H * 0.3 - 8, 22, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 14; i++) c.fillRect((Math.sin(i * 7.3) * 0.5 + 0.5) * W, (Math.cos(i * 3.1) * 0.5 + 0.5) * H * 0.8, 4, 4); }
    else { c.fillStyle = '#FFE680'; c.beginPath(); c.arc(W * 0.3, H * 0.3, 30, 0, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.fillRect(W * 0.55, H * 0.55, 80, 22); c.fillRect(W * 0.6, H * 0.5, 50, 22); }
  });
  const k = pm('#FFFFFF'); const pane = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), [k, k, k, k, new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), k]); g.add(pane);
  bx(w + 0.16, 0.1, 0.1, '#FFFFFF', 0, h / 2, 0.04, g, 0.015); bx(w + 0.16, 0.1, 0.1, '#FFFFFF', 0, -h / 2, 0.04, g, 0.015); [-1, 0, 1].forEach((s) => bx(0.08, h, 0.1, '#FFFFFF', s * w / 2, 0, 0.04, g, 0.01)); bx(w, 0.07, 0.08, '#FFFFFF', 0, 0, 0.04, g, 0);
  bx(w + 0.3, 0.1, 0.22, '#FFFFFF', 0, -h / 2 - 0.06, 0.1, g, 0.015);
  return g;
}

// ---------- props for weather / party stories (added 2026-12-15, "rent a cloud") ----------
/** a rentable cloud: kit cloud(s) + a swinging price tag on a string; origin = cloud centre.
 *  .tag (rotate .z to swing), .hook() = world point under the cloud where a rope ties on */
export function rentCloud(s = 0.6, tag = '$5/HR', tagBg = '#FFD43B') {
  const g = new THREE.Group(); const c = cloud(s); g.add(c); g.userData.c = c;
  const tg = new THREE.Group(); tg.position.set(0.6 * s, -1.0 * s, 1.2 * s); g.add(tg);
  bx(0.03, 0.5, 0.03, '#3A3A44', 0, -0.25, 0, tg, 0); const sg = sign(tag, 0.9, 0.42, tagBg, '#141418'); sg.position.y = -0.7; tg.add(sg);
  g.tag = tg; g.hook = () => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(0, -1.0 * s, 0)); };
  return g;
}
/** a blocky kid's bike, front = +z, origin = ground under the middle. .wheels (spin .rotation.x), .pedal */
export function bike(col = '#D8343F') {
  const g = new THREE.Group(); g.wheels = [];
  [-0.55, 0.55].forEach((z) => { const w = new THREE.Group(); w.position.set(0, 0.34, z); const tire = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 6, 18), pm('#2A2A30')); tire.rotation.y = Math.PI / 2; w.add(tire);
    [0, Math.PI / 3, -Math.PI / 3].forEach((a) => { const sp = bx(0.03, 0.56, 0.03, '#C9CCD3', 0, 0, 0, w, 0); sp.rotation.x = a; }); g.add(w); g.wheels.push(w); });
  const bar = (x1, y1, z1, x2, y2, z2) => { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), m = bx(0.07, 0.07, a.distanceTo(b), col, 0, 0, 0, g, 0.012); m.position.copy(a).lerp(b, 0.5); m.lookAt(b.clone().add(g.position)); return m; };
  bar(0, 0.34, -0.55, 0, 0.42, 0.0); bar(0, 0.42, 0.0, 0, 0.75, -0.2); bar(0, 0.75, -0.2, 0, 0.78, 0.42); bar(0, 0.42, 0.0, 0, 0.78, 0.42); bar(0, 0.34, 0.55, 0, 0.95, 0.45);
  bx(0.22, 0.07, 0.3, '#2A2A30', 0, 0.82, -0.24, g, 0.012); bx(0.62, 0.06, 0.06, '#2A2A30', 0, 0.98, 0.44, g, 0.012);
  const pd = new THREE.Group(); pd.position.set(0, 0.42, 0.0); bx(0.5, 0.05, 0.05, '#3A3A44', 0, 0, 0, pd, 0); [-1, 1].forEach((s) => bx(0.1, 0.04, 0.16, '#2A2A30', s * 0.26, s * 0.1, 0, pd, 0)); g.add(pd); g.pedal = pd;
  return g;
}
/** above-ground toy pool (w x d, wall h 0.7): tiled sides, bright water; origin = ground centre. .water */
export function pool({ w = 4, d = 3, h = 0.7, wall = '#3C7BE0', rim = '#FFFFFF', water = '#4FC3F7' } = {}) {
  const g = new THREE.Group();
  [[w, 0, d / 2], [w, 0, -d / 2]].forEach(([l, x, z]) => bx(l + 0.2, h, 0.2, wall, x, h / 2, z, g, 0.03));
  [[-w / 2], [w / 2]].forEach(([x]) => bx(0.2, h, d, wall, x, h / 2, 0, g, 0.03));
  [[w + 0.3, 0.12, 0.32, 0, h + 0.03, d / 2], [w + 0.3, 0.12, 0.32, 0, h + 0.03, -d / 2], [0.32, 0.12, d, -w / 2, h + 0.03, 0], [0.32, 0.12, d, w / 2, h + 0.03, 0]].forEach(([a, b, c, x, y, z]) => bx(a, b, c, rim, x, y, z, g, 0.02));
  g.water = bx(w - 0.1, 0.05, d - 0.1, new THREE.MeshStandardMaterial({ color: water, roughness: 0.12, metalness: 0.05, emissive: water, emissiveIntensity: 0.18 }), 0, h - 0.12, 0, g, 0);
  for (let i = 0; i < 6; i++) bx(0.5 + (i % 3) * 0.2, 0.012, 0.06, '#BDEBFF', -w / 2 + 0.6 + i * (w - 1.2) / 5, h - 0.09, Math.sin(i * 2.3) * d * 0.3, g, 0);
  return g;
}
/** striped pool float ring, origin = centre, lies flat */
export function floatRing(col = '#FF5A7A', s = 1) {
  const g = new THREE.Group(); const r = new THREE.Mesh(new THREE.TorusGeometry(0.42 * s, 0.17 * s, 8, 20), pm(col)); r.rotation.x = Math.PI / 2; r.castShadow = true; g.add(r);
  const o = new THREE.Mesh(r.geometry, INK); o.scale.setScalar(1.06); r.add(o);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, b = bx(0.2 * s, 0.36 * s, 0.36 * s, '#FFFFFF', Math.cos(a) * 0.42 * s, 0, Math.sin(a) * 0.42 * s, g, 0); b.rotation.y = -a; }
  return g;
}
/** a party balloon on a string; origin = bottom of the string. .ball */
export function balloon(col = '#FF5A7A', len = 1.4) {
  const g = new THREE.Group(); bx(0.015, len, 0.015, '#FFFFFF', 0, len / 2, 0, g, 0);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 })); b.scale.set(1, 1.2, 1); b.position.y = len + 0.33; b.castShadow = true; const o = new THREE.Mesh(b.geometry, INK); o.scale.setScalar(1.07); b.add(o); g.add(b);
  bx(0.08, 0.08, 0.08, col, 0, len + 0.02, 0, g, 0); g.ball = b; return g;
}
/** a banner on two poles (text on the +z face), origin = ground centre */
export function banner(text = 'HAPPY BIRTHDAY', w = 4.4, h = 0.75, bg = '#FF5A7A', fg = '#FFFFFF') {
  const g = new THREE.Group(); const s = sign(text, w, h, bg, fg); s.position.y = 2.2; g.add(s);
  [-1, 1].forEach((k) => bx(0.1, 2.6, 0.1, '#FFFFFF', k * (w / 2 + 0.05), 1.3, 0, g, 0.015));
  for (let i = 0; i < 9; i++) { const f = bx(0.26, 0.3, 0.02, ['#FFD43B', '#4FC3F7', '#2E9A6A'][i % 3], -w / 2 + 0.25 + i * (w - 0.5) / 8, 1.7, 0.05, g, 0.01); f.rotation.z = Math.PI / 4; }
  return g;
}
/** pink blocky piggy bank, front = +z, origin = ground centre. s = scale */
export function piggyBank(s = 1) {
  const g = new THREE.Group(), P = '#F59CB8';
  bx(0.7 * s, 0.55 * s, 0.9 * s, P, 0, 0.42 * s, 0, g, 0.03); bx(0.34 * s, 0.26 * s, 0.14 * s, '#F28CB8', 0, 0.42 * s, 0.5 * s, g, 0.02);
  [-0.07, 0.07].forEach((x) => bx(0.06 * s, 0.08 * s, 0.03 * s, '#B5536E', x * s, 0.42 * s, 0.58 * s, g, 0));
  [-0.22, 0.22].forEach((x) => { bx(0.16 * s, 0.16 * s, 0.08 * s, P, x * s, 0.76 * s, 0.32 * s, g, 0.015); bx(0.06 * s, 0.05 * s, 0.02 * s, '#141418', x * s * 0.6, 0.56 * s, 0.46 * s, g, 0); });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, c]) => bx(0.16 * s, 0.18 * s, 0.16 * s, P, a * 0.22 * s, 0.09 * s, c * 0.3 * s, g, 0.015));
  bx(0.3 * s, 0.03 * s, 0.06 * s, '#2A2A30', 0, 0.7 * s, -0.05 * s, g, 0);
  return g;
}
/** a dollar bill (thin green card), origin = centre, face = +z */
export function cashBill(s = 1, text = '$5') { const m = sign(text, 0.5 * s, 0.24 * s, '#7CCB6A', '#1E5A2A'); m.scale.z = 0.4; return m; }
/** a watering can, spout = +z */
export function wateringCan(col = '#3C7BE0') {
  const g = new THREE.Group(); bx(0.4, 0.42, 0.34, col, 0, 0.21, 0, g, 0.02); const sp = bx(0.07, 0.07, 0.5, col, 0, 0.32, 0.36, g, 0.01); sp.rotation.x = -0.6;
  bx(0.06, 0.22, 0.3, col, 0, 0.52, -0.02, g, 0.012); bx(0.14, 0.14, 0.05, col, 0, 0.48, 0.6, g, 0.01); return g;
}
/** a flower bed that can wilt: .set(k) 0 = fresh & bright, 1 = brown, drooping; dry soil under it */
export function wiltBed(n = 8, seed = 1) {
  const g = new THREE.Group(), F = [];
  bx(n * 0.35 + 0.2, 0.06, 0.7, '#7A5233', (n - 1) * 0.175, 0.03, 0.15, g, 0.01);
  for (let i = 0; i < n; i++) { const r = Math.sin(i * 91.7 + seed) * 0.5 + 0.5, f = new THREE.Group(); f.position.set(i * 0.35, 0.06, r * 0.3); g.add(f);
    const st = new THREE.MeshStandardMaterial({ color: '#3E9A3A', roughness: 0.6 }), hd = new THREE.MeshStandardMaterial({ color: ['#FF5A7A', '#FFD43B', '#FFFFFF', '#B98ACF', '#FF8C42'][i % 5], roughness: 0.5 });
    const stem = bx(0.1, 0.36, 0.1, st, 0, 0.18, 0, f, 0), top = new THREE.Group(); top.position.y = 0.36; f.add(top); bx(0.26, 0.26, 0.26, hd, 0, 0.1, 0, top, 0.02);
    F.push({ f, top, st, hd, c0: hd.color.clone(), dir: i % 2 ? 1 : -1 }); }
  const dry = new THREE.Color('#9A7A4A'), dryH = new THREE.Color('#8A6A44'), grn = new THREE.Color('#3E9A3A');
  g.set = (k) => F.forEach((o) => { o.top.rotation.z = o.dir * k * 1.9; o.f.rotation.z = o.dir * k * 0.35; o.st.color.copy(grn).lerp(dry, k); o.hd.color.copy(o.c0).lerp(dryH, k * 0.85); });
  g.set(0); return g;
}
/** falling rain under a cloud: rain(scene, n).draw(t, centre(world), w, d, fall, on) */
export function rain(scene, n = 60) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.32, 0.04), new THREE.MeshBasicMaterial({ color: '#7FC8F8' }), n); m.frustumCulled = false; scene.add(m); const o = new THREE.Object3D();
  return { mesh: m, draw(t, c, w = 3, d = 2, fall = 5, on = true) { m.visible = on; if (!on) return;
    for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.99) * 0.5 + 0.5, b = Math.sin(i * 78.2) * 0.5 + 0.5, ph = ((t * 1.6 + Math.sin(i * 4.1) * 0.5 + 0.5) % 1);
      o.position.set(c.x + (a - 0.5) * w, c.y - ph * fall, c.z + (b - 0.5) * d); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}
