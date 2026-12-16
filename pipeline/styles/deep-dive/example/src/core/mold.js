// Mold kit (added 2026-12-16, moldy-food): a cutting-board tabletop set, a bread slice with fuzzy mold (instanced stalks +
// spore heads + drifting spores), glowing root threads (hyphae) that grow through an x-ray version of the slice, a chef's
// knife, a bread loaf, a blue-cheese wedge with veins, a pedal bin, a "crumb tunnel" macro set and an immune cell.
// Everything is built at "tabletop scale" (a slice is ~1 unit wide) so macro cameras stay outside the 0.05 near plane;
// scale the group down (e.g. 0.13) to put a prop in a person's hand.
import * as THREE from 'three';
import { rbox, ellipsoid, smin, smax, mesh, noise3 } from './sdf.js';
import { lightRig } from './engine.js';
import { xrayMaterial, vessel } from './sets.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const C3 = (h) => new THREE.Color(h);
const mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const rgb = (h) => { const c = C3(h); return [c.r, c.g, c.b]; };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const vcMat = (o = {}) => new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.8, ...o });
let seedS = 7; const rnd = () => (seedS = (seedS * 16807) % 2147483647) / 2147483647;

// 2D bread-slice outline (x = width, z = height of the slice), ~1 unit across
function plan(x, z) {
  const qx = Math.abs(x) - 0.4, qz = Math.abs(z + 0.12) - 0.3;
  const box = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - 0.06;
  const ex = x / 0.5, ez = (z - 0.2) / 0.3, ell = (Math.hypot(ex, ez) - 1) * 0.3;
  return smin(box, ell, 0.1);
}
export const SLICE_T = 0.07;                      // half thickness; the slice's top face is at y = +SLICE_T (group origin = middle)
export const MOLD_SPOTS = [{ c: [0.3, 0.3], r: 0.15 }, { c: [0.14, 0.43], r: 0.05 }, { c: [0.42, 0.12], r: 0.045 }];

/** a slice of bread lying flat; origin at its middle (bottom face at y = -SLICE_T).
 *  Returns { group, solid, glass, threads, fuzz, setXray(k), grow(k), toxic(k), spores(t, k) } */
export function breadSlice(o = {}) {
  const spots = o.spots || MOLD_SPOTS, moldy = o.moldy !== false;
  const CRUMB = rgb('#F3DFB2'), PORE = rgb('#D6B983'), CRUST = rgb('#B8742F'), CRUSTD = rgb('#7E4519'), M1 = rgb('#2E6A5C'), M2 = rgb('#6CA88C'), M3 = rgb('#E9F0DC');
  const sdf = (p) => { const d2 = plan(p[0], p[2]); return smax(d2, Math.abs(p[1]) - SLICE_T, 0.03) + 0.006 * noise3(p[0] * 22, p[1] * 22, p[2] * 22); };
  const col = (p) => {
    const d2 = plan(p[0], p[2]); let c;
    if (d2 > -0.045) c = mix3(CRUST, CRUSTD, cl((d2 + 0.045) / 0.05));
    else { const n = noise3(p[0] * 34 + 3, p[1] * 34, p[2] * 34); c = n > 0.32 ? mix3(CRUMB, PORE, cl((n - 0.32) * 4)) : CRUMB; }
    if (moldy && p[1] > SLICE_T - 0.03) for (const s of spots) {
      const r = Math.hypot(p[0] - s.c[0], p[2] - s.c[1]) / (s.r * (1 + 0.25 * noise3(p[0] * 9, 0, p[2] * 9)));
      if (r < 1.25) { const k = cl(r); const m = k < 0.5 ? mix3(M1, M2, k * 2) : mix3(M2, M3, (k - 0.5) * 2); c = mix3(m, c, cl((r - 1) / 0.25)); }
    }
    return c;
  };
  const geo = mesh(sdf, [[-0.56, -0.12, -0.5], [0.56, 0.12, 0.56]], 0.011, col);
  const group = new THREE.Group();
  const solidM = vcMat({ sheen: 0.4, sheenColor: C3('#FFF2D0'), transparent: true, opacity: 1 });
  const solid = new THREE.Mesh(geo, solidM); solid.castShadow = solid.receiveShadow = true; group.add(solid);
  const xm = xrayMaterial('#4FD1E8', 0); const glass = new THREE.Mesh(geo, xm); glass.visible = false; group.add(glass);

  // fuzz: instanced stalks with spore heads on the spots
  const NF = moldy ? (o.fuzz ?? 1400) : 0;
  const stalkG = new THREE.CylinderGeometry(0.0016, 0.0026, 1, 5); stalkG.translate(0, 0.5, 0);
  const headG = new THREE.IcosahedronGeometry(0.0044, 1);
  const stalks = new THREE.InstancedMesh(stalkG, new THREE.MeshStandardMaterial({ color: '#F1F4EA', roughness: 0.6 }), Math.max(1, NF));
  const heads = new THREE.InstancedMesh(headG, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55 }), Math.max(1, NF));
  const fz = new THREE.Group(); fz.add(stalks, heads); group.add(fz);
  const HC = ['#2F7A68', '#4C9A7E', '#2B6670', '#6FB08F', '#3D8A86', '#9ACB9A', '#EEF3E6'].map(C3);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E1 = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const headPos = [];
  const areas = spots.map((s) => s.r * s.r), tot = areas.reduce((a, b) => a + b, 0);
  for (let i = 0; i < NF; i++) {
    let u = rnd() * tot, si = 0; while (u > areas[si]) { u -= areas[si]; si++; } const s = spots[Math.min(si, spots.length - 1)];
    const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * s.r * 0.95, x = s.c[0] + Math.cos(a) * rr, z = s.c[1] + Math.sin(a) * rr;
    const h = (0.02 + 0.06 * rnd()) * Math.pow(1 - rr / s.r, 0.6) + 0.004;
    E1.set((rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5); Q.setFromEuler(E1);
    P.set(x, SLICE_T - 0.004, z); S.set(1, h, 1); M.compose(P, Q, S); stalks.setMatrixAt(i, M);
    const top = V3(0, h, 0).applyQuaternion(Q).add(P); headPos.push(top);
    const hs = 0.7 + rnd() * 0.8; S.setScalar(hs); M.compose(top, Q, S); heads.setMatrixAt(i, M); heads.setColorAt(i, HC[Math.floor(rnd() * HC.length)]);
  }
  if (NF) { stalks.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; heads.instanceColor.needsUpdate = true; } else fz.visible = false;

  // drifting spores released from the heads
  const NS = moldy ? 160 : 0, spM = new THREE.MeshStandardMaterial({ color: '#7FC7A0', emissive: '#3E8E6A', emissiveIntensity: 0.6, roughness: 0.5 });
  const sp = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.0035, 1), spM, Math.max(1, NS)); sp.visible = false; group.add(sp);
  const spSeed = []; for (let i = 0; i < NS; i++) spSeed.push([Math.floor(rnd() * NF), rnd(), rnd() * 6.283, 0.6 + rnd() * 0.8]);

  // root threads (hyphae): branching tubes from under each spot, spreading far past the visible fuzz
  const thrM = new THREE.MeshBasicMaterial({ color: '#8BFFAE', transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending });
  const threads = new THREE.Group(); threads.visible = false; group.add(threads);
  const tubes = [];
  const inside = (x, y, z) => plan(x, z) < -0.03 && Math.abs(y) < SLICE_T - 0.012;
  const walk = (start, dir, n, step, t0, rad, depth) => {
    const pts = [start.clone()]; let p = start.clone(), d = dir.clone();
    for (let k = 0; k < n; k++) {
      d.x += (rnd() - 0.5) * 0.8; d.z += (rnd() - 0.5) * 0.8; d.y = -0.25 + (rnd() - 0.5) * 0.5; d.normalize();
      const q = p.clone().addScaledVector(d, step * (0.7 + rnd() * 0.6)); q.y = cl(q.y, -SLICE_T + 0.016, SLICE_T - 0.02);
      if (!inside(q.x, q.y, q.z)) break; pts.push(q); p = q;
    }
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts), segs = (pts.length - 1) * 8;
    const g = new THREE.TubeGeometry(curve, segs, rad, 5, false), m = new THREE.Mesh(g, thrM); m.frustumCulled = false; threads.add(m);
    const span = 0.55 * (pts.length - 1) / n; tubes.push({ m, t0, t1: t0 + span, n: g.index.count });
    if (depth < 2) for (let k = 1; k < pts.length - 1; k++) if (rnd() < 0.55) {
      const bd = V3(d.z * (rnd() < 0.5 ? 1 : -1), 0, d.x).normalize();
      walk(pts[k], bd, 3 + Math.floor(rnd() * 3), step * 0.8, t0 + span * k / (pts.length - 1), rad * 0.75, depth + 1);
    }
  };
  if (moldy) spots.forEach((s, si) => { const nr = si === 0 ? 14 : 5; for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + rnd() * 0.4; walk(V3(s.c[0], SLICE_T - 0.02, s.c[1]), V3(Math.cos(a), -0.3, Math.sin(a)), si === 0 ? 7 : 4, 0.07, rnd() * 0.08, 0.0042, 0); } });
  const GREEN = C3('#8BFFAE'), RED = C3('#FF4A4A');

  return {
    group, solid, glass, threads, fuzz: fz, heads, headPos,
    /** 0 = real bread, 1 = cyan glass x-ray with the threads showing */
    setXray(k) { solidM.opacity = 1 - 0.92 * k; solidM.depthWrite = k < 0.5; solid.castShadow = k < 0.5; glass.visible = k > 0.001; xm.uniforms.uS.value = k; threads.visible = k > 0.001; thrM.opacity = cl(k * 1.4); fz.visible = NF > 0; },
    /** grow the threads 0..1 */
    grow(k) { for (const t of tubes) { const f = cl((k - t.t0) / (t.t1 - t.t0)); t.m.geometry.setDrawRange(0, Math.floor(f * t.n / 6) * 6); t.m.visible = f > 0; } },
    /** threads turn red (toxins) 0..1 */
    toxic(k) { thrM.color.copy(GREEN).lerp(RED, k); },
    /** spores drift up off the fuzz; k = how many, t = time */
    spores(t, k) {
      sp.visible = k > 0; if (!NS) return;
      for (let i = 0; i < NS; i++) { const [hi, ph, a, sz] = spSeed[i], life = (ph + t * 0.35) % 1, on = i / NS < k ? 1 : 0, h = headPos[hi];
        P.set(h.x + Math.cos(a + t) * 0.02 * life, h.y + life * 0.22, h.z + Math.sin(a + t) * 0.02 * life); S.setScalar(Math.max(1e-4, on * sz * (1 - life * 0.5))); M.compose(P, Q.identity(), S); sp.setMatrixAt(i, M); }
      sp.instanceMatrix.needsUpdate = true;
    },
  };
}

/** chef's knife, blade along +x (tip at +x), edge down; origin = middle of the edge */
export function knife() {
  const g = new THREE.Group(), sh = new THREE.Shape();
  sh.moveTo(-0.38, 0); sh.lineTo(0.22, 0); sh.quadraticCurveTo(0.36, 0.02, 0.42, 0.12); sh.lineTo(-0.38, 0.14); sh.lineTo(-0.38, 0);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); bg.translate(0, 0, -0.003);
  const blade = new THREE.Mesh(bg, new THREE.MeshPhysicalMaterial({ color: '#D9DEE4', metalness: 1, roughness: 0.22, clearcoat: 0.6 })); blade.castShadow = true; g.add(blade);
  const hm = new THREE.MeshPhysicalMaterial({ color: '#3A2316', roughness: 0.45, clearcoat: 0.5 });
  const handle = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.26, 6, 16), hm); handle.rotation.z = Math.PI / 2; handle.scale.set(1, 1, 0.6); handle.position.set(-0.53, 0.085, 0); handle.castShadow = true; g.add(handle);
  for (const x of [-0.6, -0.5]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 12), new THREE.MeshStandardMaterial({ color: '#C9CED4', metalness: 1, roughness: 0.3 })); r.rotation.x = Math.PI / 2; r.position.set(x, 0.085, 0); g.add(r); }
  return g;
}

/** a loaf of bread (~1.2 long along x), origin at the bottom middle; optional mold patch on the near side */
export function loaf(o = {}) {
  const CR = rgb('#B36A28'), CRL = rgb('#D9974E'), M1 = rgb('#2E6A5C'), M2 = rgb('#7DB396'), M3 = rgb('#E6EEDA');
  const f = (p) => smin(rbox(p, [0, 0.17, 0], [0.56, 0.17, 0.27], 0.08), ellipsoid(p, [0, 0.3, 0], [0.6, 0.2, 0.3]), 0.08) + 0.006 * noise3(p[0] * 14, p[1] * 14, p[2] * 14);
  const col = (p) => { const sc = Math.abs(Math.sin(p[0] * 15)) < 0.12 && p[1] > 0.38 ? 0.6 : 0; let c = mix3(CR, CRL, cl(0.5 + 0.5 * noise3(p[0] * 6, p[1] * 6, p[2] * 6)) * 0.6 + sc);
    if (o.moldy) { const r = Math.hypot(p[0] - 0.22, p[1] - 0.28) / (0.11 * (1 + 0.3 * noise3(p[0] * 8, p[1] * 8, 0))); if (p[2] > 0.1 && r < 1.2) { const k = cl(r); const m = k < 0.5 ? mix3(M1, M2, k * 2) : mix3(M2, M3, (k - 0.5) * 2); c = mix3(m, c, cl((r - 1) / 0.2)); } }
    return c; };
  const m = new THREE.Mesh(mesh(f, [[-0.7, -0.02, -0.36], [0.7, 0.52, 0.36]], 0.018, col), vcMat({ roughness: 0.7, clearcoat: 0.25, clearcoatRoughness: 0.6 }));
  m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); return g;
}

/** wedge of blue cheese, tip toward +x, origin at the bottom middle; blue-green veins through a crumbly cream paste */
export function blueCheese() {
  const PASTE = rgb('#F1E8CB'), V1 = rgb('#2E5566'), V2 = rgb('#5E8C8C'), RIND = rgb('#D7C394');
  const f = (p) => { const w = 0.36 * (0.72 - p[0]) / 1.12, side = (Math.abs(p[2]) - w) * 0.95; let d = smax(side, -0.4 - p[0], 0.02); d = smax(d, Math.abs(p[1] - 0.18) - 0.18, 0.02);
    return d + 0.01 * noise3(p[0] * 18, p[1] * 18, p[2] * 18); };
  const col = (p) => { if (p[0] < -0.37) return RIND; const n = Math.abs(noise3(p[0] * 5.5 + 2, p[1] * 5.5, p[2] * 5.5)), n2 = Math.abs(noise3(p[0] * 13, p[1] * 13 + 5, p[2] * 13));
    if (n < 0.07) return mix3(V1, V2, n / 0.07); if (n2 < 0.04) return mix3(V2, PASTE, n2 / 0.04); return PASTE; };
  const m = new THREE.Mesh(mesh(f, [[-0.45, -0.03, -0.42], [0.78, 0.4, 0.42]], 0.011, col), vcMat({ roughness: 0.75, sheen: 0.3, sheenColor: C3('#FFF6DD') }));
  m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); return g;
}

/** pedal bin (~0.62 tall at scale 1), open lid; origin at the floor centre */
export function bin() {
  const g = new THREE.Group(), body = new THREE.MeshPhysicalMaterial({ color: '#4F8FB0', roughness: 0.35, clearcoat: 0.7, side: THREE.DoubleSide });
  const prof = [V3(0, 0, 0), V3(0.2, 0, 0), V3(0.21, 0.02, 0), V3(0.235, 0.6, 0), V3(0.245, 0.62, 0), V3(0.235, 0.62, 0), V3(0.225, 0.6, 0), V3(0.2, 0.03, 0), V3(0, 0.03, 0)].map((v) => new THREE.Vector2(v.x, v.y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), body); b.castShadow = b.receiveShadow = true; g.add(b);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({ color: '#1E2A33', roughness: 0.9 })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.05; g.add(inner);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.02, 48), body); lid.geometry.translate(0, 0, 0.25); const hinge = new THREE.Group(); hinge.position.set(0, 0.63, -0.25); hinge.add(lid); hinge.rotation.x = -1.75; hinge.visible = false; g.add(hinge);
  const pedal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.07), new THREE.MeshStandardMaterial({ color: '#9AA4AC', metalness: 0.8, roughness: 0.3 })); pedal.position.set(0, 0.03, 0.25); g.add(pedal);
  return g;
}

/** tabletop set: wooden cutting board on a worktop, soft warm kitchen backdrop (stays blurred). Board top at y = 0. */
export function tabletop(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color('#E9D9C2'); scene.fog = new THREE.Fog('#E9D9C2', 7, 16);
  const grain = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#C89462'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(${110 + (i % 5) * 8},${62 + (i % 7) * 4},28,${0.12 + (i % 3) * 0.05})`; g.lineWidth = 1 + (i % 4); g.beginPath(); const y = (i * 37) % h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); g.stroke(); } });
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 1.7), new THREE.MeshPhysicalMaterial({ map: grain, roughness: 0.55, clearcoat: 0.3 })); board.position.y = -0.045; board.receiveShadow = board.castShadow = true; scene.add(board);
  const top = new THREE.Mesh(new THREE.BoxGeometry(14, 0.1, 6), new THREE.MeshPhysicalMaterial({ color: '#F1ECE3', roughness: 0.3, clearcoat: 0.5 })); top.position.set(0, -0.14, -0.5); top.receiveShadow = true; scene.add(top);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 8), new THREE.MeshStandardMaterial({ color: '#7FAF9F', roughness: 0.9 })); wall.position.set(0, 2, -3.2); scene.add(wall);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(16, 1.6), new THREE.MeshStandardMaterial({ color: '#EFE6D6', roughness: 0.5 })); tiles.position.set(0, 0.7, -3.19); scene.add(tiles);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.8), new THREE.MeshBasicMaterial({ color: C3('#FFF1DA').multiplyScalar(1.5) })); win.position.set(2.6, 2.4, -3.15); scene.add(win);
  // a few soft props far behind (they stay out of focus): jars, a kettle, a plant
  const jar = (x, c, h) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, h, 24), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.3, clearcoat: 0.8 })); m.position.set(x, h / 2 - 0.09, -2.7); scene.add(m); };
  jar(-2.6, '#E2B04A', 0.7); jar(-2.0, '#D9534F', 0.5); jar(-1.4, '#F4EEE2', 0.9); jar(1.8, '#5E9A50', 0.6);
  const L = lightRig(scene, { key: '#FFE0B8', keyI: 2.4, keyPos: [3, 4.5, 2.5], target: [0, 0, 0], rimCol: '#CFE0FF', rimI: 1.4, sky: '#FFF4E6', ground: '#9C7A58', hemiI: 0.65, shadowBox: 1.8 });
  const fill = new THREE.DirectionalLight('#FFF1E2', 0.8); fill.position.set(-2, 2, 3); scene.add(fill);
  return { scene, lights: L, board };
}

/** inside the bread crumb: a cream spongy tunnel (pores as bubbles) with glowing threads running along it.
 *  update(t, camZ, toxic) */
export function crumbTunnel(E) {
  const VS = vessel(E, { bg: '#5A4022', fog: '#6B4C28', wall: '#EBD29C', wallEm: '#5A4020', bubble: '#FFF4D8', bubbleEm: '#B09060', light: '#FFE6B8', hemi: '#FFE2A8', hemiGround: '#4A3218' });
  const thrM = new THREE.MeshBasicMaterial({ color: '#8BFFAE' }), lines = [];
  for (let i = 0; i < 9; i++) {
    const a0 = rnd() * 6.283, r0 = 0.5 + rnd() * 0.9, pts = [];
    for (let k = 0; k <= 40; k++) { const z = 2 - k, a = a0 + Math.sin(k * 0.5 + i) * 0.35, r = r0 + Math.sin(k * 0.7 + i * 2) * 0.2; pts.push(V3(Math.cos(a) * r, Math.sin(a) * r, z)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.03 + rnd() * 0.02, 6, false), thrM); VS.scene.add(m); lines.push(m);
    for (let b = 0; b < 4; b++) { const k = 3 + Math.floor(rnd() * 34), p = pts[k], d = V3(rnd() - 0.5, rnd() - 0.5, -0.6).normalize(); const q = [p.clone()]; for (let s = 1; s < 5; s++) q.push(q[s - 1].clone().add(d.clone().multiplyScalar(0.35)).add(V3((rnd() - 0.5) * 0.2, (rnd() - 0.5) * 0.2, 0))); const bm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q), 30, 0.018, 5, false), thrM); VS.scene.add(bm); }
  }
  const GREEN = C3('#8BFFAE'), RED = C3('#FF4A4A');
  return { scene: VS.scene, light: VS.light, update(t, camZ, toxic = 0) { VS.update(t, camZ, 0.9, 0, 0); thrM.color.copy(GREEN).lerp(RED, toxic); } };
}

/** a soft white immune cell (blobby, wobbling); .update(t, k) k = how far it has wrapped around its target */
export function immuneCell() {
  const geo = mesh((p) => ellipsoid(p, [0, 0, 0], [0.5, 0.42, 0.46]) + 0.06 * noise3(p[0] * 4, p[1] * 4, p[2] * 4), [[-0.66, -0.58, -0.62], [0.66, 0.58, 0.62]], 0.03);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: '#F4F0FF', roughness: 0.35, clearcoat: 0.6, transparent: true, opacity: 0.78, emissive: '#B8A8FF', emissiveIntensity: 0.35, depthWrite: false }));
  const nuc = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 3), new THREE.MeshStandardMaterial({ color: '#8E7BEF', emissive: '#6A54D8', emissiveIntensity: 0.5 })); nuc.position.set(-0.18, 0.1, 0);
  const g = new THREE.Group(); g.add(nuc); g.add(m);
  return { group: g, update(t, k) { m.scale.set(1 + 0.05 * Math.sin(t * 3), 1 + 0.05 * Math.sin(t * 2.3 + 1), 1 + 0.04 * Math.sin(t * 2.7 + 2)); m.rotation.set(t * 0.3, t * 0.2, 0); } };
}
