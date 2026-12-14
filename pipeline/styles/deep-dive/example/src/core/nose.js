// Deep Dive kit (added 2026-12-14, why-nose-runs-cold): cold-weather + nose parts. Everything is a pure function of t.
//  snowfall(n, min, max, size)   instanced falling snow in a box; .update(t)
//  breathPuff(n)                 soft white breath cloud sprites; .set(origin, dir, k, t) k 0..1 (0 = none, 1 = full puff drifting off)
//  drip()                        glossy water teardrop; add to h.head at NOSTRIL; .set(grow 0..1, fall 0..1)
//  noseCavity(head)              glowing nasal airway with 3 turbinate ridges inside a glassHead; .heat(k) blue → orange, .alarm(k) red
//  airFlow(head, n)              specks running along the airway (blue cold → orange warm); .set(t, amt, dir) dir +1 in, -1 out
//  foggyPane(o)                  a window (frame + glass) that fogs up in a patch with condensed drops; .update(t, fog, drops); set .cx/.cy (pane-local) to move the patch
//  NOSTRIL, NOSE_TIP             head-local points for a Human head (faces +z)
import * as THREE from 'three';
import { ellipsoid, capsule, smin, mesh } from './sdf.js';
import { clamp } from './lib.js';

export const NOSTRIL = new THREE.Vector3(0.01, 0.058, 0.127), NOSE_TIP = new THREE.Vector3(0, 0.084, 0.13);
function softTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
let SOFT = null; const soft = () => (SOFT ||= softTex());
const hash = (i, k = 1) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

export function snowfall(n = 400, min = [-3, 0, -3], max = [3, 4, 3], size = 0.018) {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 1), new THREE.MeshBasicMaterial({ color: '#FFFFFF', fog: true }), n);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  const H = max[1] - min[1];
  return { mesh: im, update(t) {
    for (let i = 0; i < n; i++) { const sp = 0.35 + 0.3 * hash(i, 2), y = max[1] - ((hash(i, 3) * H + t * sp) % H);
      P.set(min[0] + hash(i, 4) * (max[0] - min[0]) + 0.08 * Math.sin(t * 1.3 + i), y, min[2] + hash(i, 5) * (max[2] - min[2]) + 0.06 * Math.cos(t * 1.1 + i));
      S.setScalar(0.6 + 0.8 * hash(i, 6)); M.compose(P, Q, S); im.setMatrixAt(i, M); }
    im.instanceMatrix.needsUpdate = true; } };
}

export function breathPuff(n = 9, color = '#FFFFFF', size = 0.06) {
  const g = new THREE.Group(), sp = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft(), color, transparent: true, depthWrite: false, opacity: 0 })); g.add(s); sp.push(s); }
  const d = new THREE.Vector3();
  return { group: g, set(origin, dir, k, t = 0) {
    sp.forEach((s, i) => { const u = clamp(k * 1.25 - i / n * 0.25), off = hash(i, 7) - 0.5;
      d.copy(dir).multiplyScalar(0.03 + u * (0.18 + 0.1 * hash(i, 8)));
      s.position.copy(origin).add(d).add(new THREE.Vector3(off * 0.05 * u, 0.03 * u * u + 0.01 * Math.sin(t * 2 + i), (hash(i, 9) - 0.5) * 0.04 * u));
      s.scale.setScalar(size * (0.4 + 1.8 * u) * (0.7 + 0.6 * hash(i, 10)));
      s.material.opacity = 0.42 * Math.sin(Math.PI * clamp(u)) * (k > 0 ? 1 : 0); s.visible = k > 0; });
  } };
}

export function drip() {
  const prof = []; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI; const r = Math.sin(a) * (0.5 + 0.5 * Math.sin(a / 2)) ** 1.2; prof.push(new THREE.Vector2(r, -Math.cos(a) * 1.4 - 0.2 * (1 - i / 20))); }
  const geo = new THREE.LatheGeometry(prof.reverse(), 24); geo.translate(0, -1.4, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#D9F3FF', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, opacity: 0.85, emissive: '#7FCFEA', emissiveIntensity: 0.35, metalness: 0.1 }));
  const g = new THREE.Group(); g.add(m); g.position.copy(NOSTRIL);
  return { group: g, mesh: m, set(grow = 1, fall = 0) { const s = 0.0085 * (0.25 + 0.75 * grow); m.scale.set(s, s * (1 + 0.5 * grow), s);
    m.position.y = -0.45 * fall * fall; g.visible = grow > 0.02 && fall < 1; } };
}

// airway centreline in head-local space (nostril → back of the nose → down the throat)
const PATH = [[0.008, 0.055, 0.118], [0.006, 0.075, 0.095], [0.004, 0.1, 0.06], [0, 0.1, 0.02], [0, 0.085, -0.012], [0, 0.04, -0.02], [0, -0.02, -0.012]].map((p) => new THREE.Vector3(...p));
export const AIRWAY = new THREE.CatmullRomCurve3(PATH);
export function noseCavity(head) {
  const COLD = new THREE.Color('#6FC8FF'), WARM = new THREE.Color('#FF9A4A'), RED = new THREE.Color('#FF3B3B');
  const m = new THREE.MeshPhysicalMaterial({ color: COLD, roughness: 0.3, clearcoat: 0.8, emissive: COLD, emissiveIntensity: 0.55, transparent: true, opacity: 0.75, depthWrite: false });
  const geo = mesh((p) => {
    let d = capsule(p, [0, 0.07, 0.105], [0, 0.1, 0.03], 0.016, 0.03);                                       // the main chamber (tall, narrow)
    d = Math.max(d, Math.abs(p[0]) - 0.012);                                                                // flatten sideways
    d = smin(d, capsule(p, [0, 0.095, 0.03], [0, 0.07, -0.012], 0.02), 0.015);
    d = smin(d, capsule(p, [0, 0.07, -0.012], [0, -0.02, -0.012], 0.013), 0.015);                           // throat
    for (let k = 0; k < 3; k++) d = smin(d, ellipsoid(p, [0.008, 0.075 + k * 0.016, 0.06 - k * 0.006], [0.006, 0.005, 0.038 - k * 0.006]), 0.004);   // turbinates
    return d;
  }, [[-0.03, -0.035, -0.04], [0.03, 0.135, 0.13]], 0.0022);
  const cav = new THREE.Mesh(geo, m); head.add(cav);
  const c = new THREE.Color();
  return { mesh: cav, mat: m,
    heat(k) { c.copy(COLD).lerp(WARM, clamp(k)); m.color.copy(c); m.emissive.copy(c); },
    alarm(k) { m.emissive.lerp(RED, clamp(k)); m.color.lerp(RED, clamp(k)); m.emissiveIntensity = 0.55 + 0.6 * clamp(k); },
    reset() { m.emissiveIntensity = 0.55; this.heat(0); } };
}
export function airFlow(head, n = 70, size = 0.0032) {
  const geo = new THREE.IcosahedronGeometry(size, 1);
  const cold = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#8FD8FF', emissive: '#6FC8FF', emissiveIntensity: 1.2 }), n);
  const warm = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: '#FFB070', emissive: '#FF8A3A', emissiveIntensity: 1.2 }), n);
  head.add(cold); head.add(warm);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), P = new THREE.Vector3(), O = new THREE.Vector3();
  return { cold, warm, set(t, amt = 1, dir = 1, heatAt = 0.45) {
    for (let i = 0; i < n; i++) { let u = (hash(i, 11) + t * 0.45) % 1; if (dir < 0) u = 1 - u; u *= 0.62;       // only the nose part of the path
      AIRWAY.getPoint(u, P); O.set((hash(i, 12) - 0.5) * 0.012, (hash(i, 13) - 0.5) * 0.014, (hash(i, 14) - 0.5) * 0.01); P.add(O);
      const w = dir > 0 ? clamp((u - heatAt * 0.62 + 0.08) / 0.16) : 1, s = amt * (0.7 + 0.6 * hash(i, 15));
      S.setScalar(Math.max(1e-4, s * (1 - w))); M.compose(P, Q, S); cold.setMatrixAt(i, M);
      S.setScalar(Math.max(1e-4, s * w)); M.compose(P, Q, S); warm.setMatrixAt(i, M); }
    cold.instanceMatrix.needsUpdate = warm.instanceMatrix.needsUpdate = true;
  }, setOut(t, amt, toTip) {                                                                                  // breathe out: warm specks run from the back out of the nostril, cooling at the tip
    for (let i = 0; i < n; i++) { const u = 0.62 - ((hash(i, 11) + t * 0.5) % 1) * 0.62; AIRWAY.getPoint(Math.max(0, u), P);
      O.set((hash(i, 12) - 0.5) * 0.012, (hash(i, 13) - 0.5) * 0.014, (hash(i, 14) - 0.5) * 0.01); P.add(O);
      const w = clamp((0.12 - u) / 0.12) * toTip, s = amt * (0.7 + 0.6 * hash(i, 15));
      S.setScalar(Math.max(1e-4, s * w)); M.compose(P, Q, S); cold.setMatrixAt(i, M);
      S.setScalar(Math.max(1e-4, s * (1 - w))); M.compose(P, Q, S); warm.setMatrixAt(i, M); }
    cold.instanceMatrix.needsUpdate = warm.instanceMatrix.needsUpdate = true;
  } };
}

export function foggyPane(o = {}) {
  const w = o.w || 0.9, h = o.h || 1.2, g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: o.frame || '#F4F1EA', roughness: 0.6 });
  for (const [x, y, bw, bh] of [[0, h / 2, w + 0.1, 0.06], [0, -h / 2, w + 0.1, 0.06], [-w / 2, 0, 0.06, h], [w / 2, 0, 0.06, h], [0, 0, 0.035, h], [0, 0, w, 0.035]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.05), wood); b.position.set(x, y, 0); b.castShadow = true; g.add(b); }
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ color: '#CFE6F5', roughness: 0.05, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); g.add(glass);
  const fogM = new THREE.MeshBasicMaterial({ map: soft(), color: '#F2F8FF', transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fogM); fog.position.z = 0.004; g.add(fog);
  const N = 140, drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ color: '#E8F7FF', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.9, emissive: '#9AD8F0', emissiveIntensity: 0.25 }), N);
  drops.position.z = 0.006; g.add(drops);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3();
  const cx = o.cx || 0, cy = o.cy || 0;
  return { group: g, cx, cy, update(t, k = 0, dk = 0) {
    const cx = this.cx, cy = this.cy; fog.position.set(cx, cy, 0.004); fog.scale.setScalar(0.06 + 0.2 * clamp(k)); fogM.opacity = 0.55 * clamp(k * 1.6);
    for (let i = 0; i < N; i++) { const a = hash(i, 21) * Math.PI * 2, r = Math.sqrt(hash(i, 22)) * 0.085 * (0.4 + 0.6 * clamp(k)), here = clamp((dk - hash(i, 23) * 0.7) / 0.3);
      const big = hash(i, 24) > 0.85, slide = big ? clamp(dk - 0.5) * 0.5 * hash(i, 25) : 0;
      P.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8 - slide, 0); const s = here * (big ? 0.0055 : 0.002 + 0.002 * hash(i, 26));
      S.set(s, s * (big ? 1.25 : 1), s * 0.5); M.compose(P, Q, S.setX(Math.max(1e-4, S.x)).setY(Math.max(1e-4, S.y)).setZ(Math.max(1e-4, S.z))); drops.setMatrixAt(i, M); }
    drops.instanceMatrix.needsUpdate = true;
  } };
}
