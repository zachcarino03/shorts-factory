// Deep Dive sets: each returns { scene, update(t) } built around the origin; people stand on y = 0, facing +z.
import * as THREE from 'three';
import { rbox, ellipsoid, capsule, smin, ssub, sphere, mesh, rgb, noise3 } from './sdf.js';
import { lightRig } from './engine.js';

const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function sdfMesh(f, b, step, mat) { return shadowed(new THREE.Mesh(mesh(f, b, step), mat)); }

// ═════════════════════════ KITCHEN (warm low sun through a window) ═════════════════════════
export function kitchen(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.3;
  scene.background = new THREE.Color('#E8DCCB'); scene.fog = new THREE.Fog('#E8DCCB', 8, 20);
  const planks = canvasTex(1024, 1024, (g, w, h) => { for (let i = 0; i < 8; i++) { const l = 150 + (i * 37) % 30; g.fillStyle = `rgb(${l + 20},${l - 18},${l - 60})`; g.fillRect(0, i * h / 8, w, h / 8); g.fillStyle = 'rgba(60,35,15,0.35)'; g.fillRect(0, i * h / 8, w, 3); for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(80,50,25,0.08)'; g.fillRect(Math.random() * w, i * h / 8 + Math.random() * h / 8, 120 + Math.random() * 200, 2); } } }, [6, 6]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), std('#ffffff', 0.55, { map: planks })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallM = std('#EFE3D0', 0.9), back = shadowed(new THREE.Mesh(new THREE.BoxGeometry(14, 4, 0.2), wallM)); back.position.set(0, 2, -2.2); scene.add(back);
  const side = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.2, 4, 8), wallM)); side.position.set(-3, 2, 1.5); scene.add(side);
  // window in the back wall: bright sky panel + frame
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#DDEEFF').multiplyScalar(1.6) })); sky.position.set(1.3, 2.05, -2.09); scene.add(sky);
  const frM = std('#FFFFFF', 0.4); for (const [w, h, x, y] of [[1.75, 0.08, 1.3, 2.74], [1.75, 0.08, 1.3, 1.36], [0.08, 1.4, 0.42, 2.05], [0.08, 1.4, 2.18, 2.05], [0.05, 1.3, 1.3, 2.05]]) { const b = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), frM)); b.position.set(x, y, -2.05); scene.add(b); }
  // counter run with rounded doors, worktop, sink, kettle, plant
  const cab = std('#5F8F7E', 0.55), top = new THREE.MeshPhysicalMaterial({ color: '#F2EEE6', roughness: 0.25, clearcoat: 0.6 });
  const run = sdfMesh((p) => rbox(p, [0, 0.45, 0], [1.6, 0.45, 0.32], 0.03), [[-1.7, -0.02, -0.4], [1.7, 0.94, 0.4]], 0.02, cab); run.position.set(0.2, 0, -1.75); scene.add(run);
  for (let i = 0; i < 5; i++) { const d = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.7, 0.02), std('#6FA08E', 0.5))); d.position.set(-1.05 + i * 0.63, 0.47, -1.42); scene.add(d); const k = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), std('#E2C27A', 0.3, { metalness: 0.8 })); k.position.set(-0.83 + i * 0.63, 0.72, -1.4); scene.add(k); }
  const wt = shadowed(new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.05, 0.72), top)); wt.position.set(0.2, 0.93, -1.75); scene.add(wt);
  const kettle = sdfMesh((p) => smin(ellipsoid(p, [0, 0.12, 0], [0.11, 0.12, 0.11]), capsule(p, [0.09, 0.12, 0], [0.17, 0.2, 0], 0.018), 0.03), [[-0.15, -0.02, -0.15], [0.22, 0.28, 0.15]], 0.008, new THREE.MeshPhysicalMaterial({ color: '#D9534F', roughness: 0.3, clearcoat: 1 })); kettle.position.set(-0.9, 0.95, -1.7); scene.add(kettle);
  const pot = sdfMesh((p) => capsule(p, [0, 0, 0], [0, 0.16, 0], 0.09, 0.11), [[-0.13, -0.1, -0.13], [0.13, 0.28, 0.13]], 0.01, std('#C8734A', 0.6)); pot.position.set(1.5, 1.04, -1.7); scene.add(pot);
  for (let i = 0; i < 9; i++) { const l = shadowed(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), std('#5E9A50', 0.6))); l.scale.set(0.6, 1.6, 0.4); l.position.set(1.5 + Math.sin(i * 2.4) * 0.08, 1.33 + (i % 3) * 0.04, -1.7 + Math.cos(i * 2.4) * 0.08); l.rotation.z = Math.sin(i * 2.4) * 0.7; scene.add(l); }
  const L = lightRig(scene, { key: '#FFD9AE', keyI: 4.2, keyPos: [2.6, 3.2, -4], target: [0.3, 0.8, 0], rimCol: '#CFE0FF', rimI: 1.2, hemiI: 0.75, shadowBox: 3.2 });
  const fill = new THREE.DirectionalLight('#FFF1E2', 1.1); fill.position.set(-1, 2.5, 4); scene.add(fill);
  return { scene, lights: L, update() {} };
}

// ═════════════════════════ X-RAY STAGE ═════════════════════════
/** glass x-ray body material: cyan fresnel edges, transparent middle */
export function xrayMaterial(color = '#4FD1E8', strength = 1) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(color) }, uS: { value: strength } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uCol; uniform float uS; varying vec3 vN; varying vec3 vV; void main(){ vec3 n = vN + vec3(1e-5, 2e-5, 3e-5); float c = clamp(abs(dot(normalize(n), normalize(vV))), 0.0, 1.0); float f = pow(1.0 - c, 2.2); vec3 col = uCol * (0.06 + f * 1.6) * uS; gl_FragColor = vec4(clamp(col, 0.0, 8.0), 1.0); }',
  });
}
export function xrayStage(E) {
  const scene = new THREE.Scene();
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1A30'); gr.addColorStop(1, '#03070F'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.add(new THREE.HemisphereLight('#9FD9FF', '#05080F', 0.6));
  const k = new THREE.DirectionalLight('#DDF4FF', 2.2); k.position.set(2, 3, 3); scene.add(k);
  const grid = new THREE.GridHelper(20, 40, '#1F6F88', '#123A4A'); grid.material.transparent = true; grid.material.opacity = 0.35; scene.add(grid);
  return { scene, update() {} };
}
/** bones + organs to put inside a Human's torso (add to human.spine). Returns { group, stomach, heart } */
export function insides() {
  const g = new THREE.Group();
  const bone = new THREE.MeshStandardMaterial({ color: '#E6F7FF', emissive: '#7FDDF2', emissiveIntensity: 0.28, roughness: 0.4 });
  const spineGeo = new THREE.CylinderGeometry(0.018, 0.02, 0.03, 16);
  for (let i = 0; i < 17; i++) { const v = new THREE.Mesh(spineGeo, bone); v.position.set(0, -0.05 + i * 0.034, -0.085 + Math.sin(i / 16 * Math.PI) * 0.015); g.add(v); }
  for (let i = 0; i < 9; i++) { const r = 0.12 + Math.sin(Math.min(1, i / 4) * 1.4) * 0.05 - (i > 5 ? (i - 5) * 0.012 : 0); const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0085, 8, 48, Math.PI * 1.55), bone); rib.rotation.set(Math.PI / 2 + 0.3, 0, Math.PI * 0.725); rib.scale.set(1.2, 0.85, 1); rib.position.set(0, 0.47 - i * 0.04, -0.02); g.add(rib); }
  const sternum = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.18, 6, 12), bone); sternum.position.set(0, 0.33, 0.1); g.add(sternum);
  for (const s of [-1, 1]) { const cl = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.14, 6, 12), bone); cl.rotation.z = Math.PI / 2 + s * 0.15; cl.position.set(s * 0.09, 0.47, 0.06); g.add(cl); }
  const pelvis = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.02, 10, 40, Math.PI), bone); pelvis.rotation.x = Math.PI / 2 + 0.6; pelvis.position.set(0, -0.06, 0); g.add(pelvis);
  const organ = (col) => new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: col, emissiveIntensity: 0.18 });
  const stomach = new THREE.Mesh(mesh((p) => { let d = capsule(p, [-0.02, 0.1, 0], [-0.07, 0.02, 0.01], 0.045, 0.06); d = smin(d, capsule(p, [-0.07, 0.02, 0.01], [0.03, -0.03, 0.02], 0.06, 0.045), 0.04); d = smin(d, capsule(p, [0.03, -0.03, 0.02], [0.07, 0.02, 0.02], 0.045, 0.028), 0.03); return smin(d, capsule(p, [-0.02, 0.1, 0], [-0.01, 0.2, -0.02], 0.016), 0.02); }, [[-0.15, -0.11, -0.09], [0.13, 0.24, 0.1]], 0.005), organ('#E87A8C'));
  stomach.position.set(0.03, 0.14, 0.02); g.add(stomach);
  const heart = new THREE.Mesh(mesh((p) => smin(smin(sphere(p, [-0.018, 0.02, 0], 0.035), sphere(p, [0.018, 0.02, 0], 0.035), 0.02), ellipsoid(p, [0, -0.02, 0], [0.04, 0.05, 0.035]), 0.03), [[-0.07, -0.08, -0.06], [0.07, 0.07, 0.06]], 0.004), organ('#D62839'));
  heart.position.set(0.025, 0.36, 0.03); heart.rotation.z = -0.4; g.add(heart);
  const lungs = [];
  for (const s of [-1, 1]) { const lung = new THREE.Mesh(mesh((p) => ellipsoid(p, [0, 0, 0], [0.06, 0.11, 0.07]), [[-0.08, -0.13, -0.09], [0.08, 0.13, 0.09]], 0.008), new THREE.MeshPhysicalMaterial({ color: '#F2A3AE', roughness: 0.6, transparent: true, opacity: 0.45, emissive: '#F2A3AE', emissiveIntensity: 0.1 })); lung.position.set(s * 0.085, 0.36, 0); g.add(lung); lungs.push(lung); }
  g.position.y = 0.04; return { group: g, stomach, heart, lungs };
}

// ═════════════════════════ BLOOD VESSEL (macro) ═════════════════════════
export function vessel(E, o = {}) {
  // o (optional recolour, e.g. the stomach): { bg, fog, wall, wallEm, cell, cellDark, cellEm, bubble, bubbleEm, light, hemi, hemiGround }
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg || '#2A0508'); scene.fog = new THREE.FogExp2(o.fog || '#3A070C', 0.11);
  const tubeGeo = new THREE.CylinderGeometry(1.6, 1.6, 40, 96, 200, true); const pos = tubeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), a = Math.atan2(z, x), n = 1 + 0.08 * noise3(Math.cos(a) * 3, y * 0.6, Math.sin(a) * 3) + 0.03 * Math.sin(y * 3 + a * 5); pos.setXYZ(i, x * n, y, z * n); }
  tubeGeo.computeVertexNormals();
  const wall = new THREE.Mesh(tubeGeo, new THREE.MeshPhysicalMaterial({ color: o.wall || '#B8283A', roughness: 0.35, clearcoat: 1, side: THREE.BackSide, emissive: o.wallEm || '#5A0A14', emissiveIntensity: 0.5 }));
  wall.rotation.x = Math.PI / 2; scene.add(wall);
  const prof = []; for (let i = 0; i <= 24; i++) { const r = i / 24 * 0.32; const t = r / 0.32; prof.push(new THREE.Vector2(r, 0.05 * (0.35 + 0.65 * Math.sqrt(1 - t * t)) * (0.6 + 0.8 * t * t))); }
  const half = new THREE.LatheGeometry(prof, 48), cellGeo = half.clone(); { const p2 = half.clone(); p2.scale(1, -1, 1); }
  const rbc = new THREE.MeshPhysicalMaterial({ color: o.cell || '#D8243A', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, emissive: o.cellEm || '#5C0610', emissiveIntensity: 0.4, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color('#ff8090') });
  const N = 46, inst = new THREE.InstancedMesh(cellGeo, rbc, N * 2), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.random() * Math.PI * 2, 0.55 + Math.random() * 0.75, Math.random() * 26, Math.random() * 6, Math.random() * 6]);
  scene.add(inst);
  const NB = 60, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 20, 14), new THREE.MeshPhysicalMaterial({ color: o.bubble || '#CFE3EA', roughness: 0.1, transparent: true, opacity: 0.55, emissive: o.bubbleEm || '#7FA6B4', emissiveIntensity: 0.35 }), NB); bub.count = 0; scene.add(bub);
  const bseeds = []; for (let i = 0; i < NB; i++) bseeds.push([Math.random() * Math.PI * 2, 0.3 + Math.random() * 1.0, Math.random() * 24, 0.4 + Math.random() * 1.2]);
  const RED = new THREE.Color(o.cell || '#D8243A'), DARK = new THREE.Color(o.cellDark || '#5E0E1C');
  const l1 = new THREE.PointLight(o.light || '#FFB0A0', 60, 14, 1.4); scene.add(l1); scene.add(new THREE.HemisphereLight(o.hemi || '#FF6B6B', o.hemiGround || '#300308', 0.9));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(0.5, 0.5, 0.5);
  return {
    scene, light: l1,
    /** co2 0..1 fills the vessel with grey CO2 bubbles; dark 0..1 turns the cells from bright to dark red (less oxygen) */
    update(t, camZ = 0, co2 = 0, dark = 0, cells = 1) {
      rbc.color.copy(RED).lerp(DARK, dark); inst.count = 2 * Math.round(N * cells);
      bub.count = Math.floor(NB * co2);
      for (let i = 0; i < bub.count; i++) { const [a, r, z0, sz] = bseeds[i]; v.set(Math.cos(a + t * 0.2) * r, Math.sin(a + t * 0.2) * r + Math.sin(t * 2 + i) * 0.05, camZ - 1.5 - ((z0 + t * 1.8) % 24)); q.identity(); sc.setScalar(sz); m.compose(v, q, sc); bub.setMatrixAt(i, m); }
      bub.instanceMatrix.needsUpdate = true; sc.setScalar(0.5);
      l1.position.set(0.2, 0.3, camZ - 3.5);
      seeds.forEach(([a, r, z0, rx, ry], i) => {
        const z = camZ - 2.2 - ((z0 + t * 2.2) % 26); e.set(rx + t * 0.6, ry + t * 0.4, 0); q.setFromEuler(e); v.set(Math.cos(a + t * 0.1) * r, Math.sin(a + t * 0.1) * r, z);
        m.compose(v, q, sc); inst.setMatrixAt(i * 2, m); e.set(rx + t * 0.6 + Math.PI, ry + t * 0.4, 0); q.setFromEuler(e); m.compose(v, q, sc); inst.setMatrixAt(i * 2 + 1, m);
      });
      inst.instanceMatrix.needsUpdate = true;
    },
  };
}

// ═════════════════════════ GUM + INTESTINE (swallow-gum) ═════════════════════════
/** a chewed gum wad: lumpy pink clay, radius ~1 (scale it). glow = emissive strength (x-ray shots want ~0.9) */
let GUMGEO = null;
export function gum(glow = 0.15) {
  GUMGEO ||= mesh((p) => ellipsoid(p, [0, 0, 0], [1, 0.78, 0.88]) + 0.09 * noise3(p[0] * 3.2 + 7, p[1] * 3.2, p[2] * 3.2) + 0.035 * noise3(p[0] * 9, p[1] * 9 + 3, p[2] * 9), [[-1.35, -1.15, -1.25], [1.35, 1.15, 1.25]], 0.05);
  const m = new THREE.Mesh(GUMGEO, new THREE.MeshPhysicalMaterial({ color: '#FF8FC0', roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.5, sheenColor: new THREE.Color('#FFD0E6'), emissive: '#FF4F9A', emissiveIntensity: glow }));
  m.castShadow = true; return m;
}
/** coiled small intestine for an x-ray body, in a Human's SPINE-local space (add .mesh to human.spine).
 *  Returns { mesh, path } : path runs throat → stomach → pylorus → every coil → out the bottom (getPointAt(u), u 0..1),
 *  and marks { stomachU, pylorusU, gutStartU } so shots can time the gum's trip. */
export function gut() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const pts = [V(0.1, 0.2, 0.045), V(0.135, 0.14, 0.055)];
  const rows = [0.105, 0.072, 0.039, 0.006];
  rows.forEach((y, i) => { const s = i % 2 ? 1 : -1; pts.push(V(-s * 0.1, y, 0.065), V(0, y - 0.004, 0.075), V(s * 0.1, y, 0.065), V(s * 0.125, y - 0.017, 0.06)); });
  pts.push(V(-0.02, -0.035, 0.05), V(0, -0.07, 0.02));
  const coil = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const mat = new THREE.MeshPhysicalMaterial({ color: '#F0A0B4', roughness: 0.45, clearcoat: 0.6, transparent: true, opacity: 0.55, emissive: '#E87A9C', emissiveIntensity: 0.22, depthWrite: false });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(coil, 420, 0.0145, 14, false), mat);
  const head = [V(0, 0.64, 0.0), V(0, 0.54, -0.02), V(0, 0.45, -0.035), V(0.005, 0.37, -0.01), V(0.01, 0.3, 0.03), V(0.02, 0.22, 0.05)];
  const all = new THREE.CatmullRomCurve3([...head, V(0.07, 0.205, 0.05), ...pts], false, 'centripetal');
  const L = (a) => { let s = 0; for (let i = 1; i < a.length; i++) s += a[i].distanceTo(a[i - 1]); return s; };
  const lens = all.getLengths(2000), tot = lens[lens.length - 1];
  const uOf = (p) => { let best = 0, bd = 1e9; for (let i = 0; i <= 400; i++) { const d = all.getPointAt(i / 400).distanceTo(p); if (d < bd) { bd = d; best = i / 400; } } return best; };
  return { mesh, path: all, stomachU: uOf(head[5]), pylorusU: uOf(pts[0]), gutStartU: uOf(pts[2]), length: tot, L };
}

// ═════════════════════════ GLASS HEAD + BRAIN (added 2026-12-05, no-sleep) ═════════════════════════
/** turn a Human's head into clean x-ray glass (hair, eyes, lids off) and put a folded brain inside.
 *  Returns { brain, brainM, center } (center = head-local brain centre). Add props to h.head in head-local coords. */
export function glassHead(h, xmat, o = {}) {
  h.parts.forEach((p) => { if (p.parent === h.head) p.material = xmat; });
  const hp = h.parts.filter((p) => p.parent === h.head); if (hp[1]) hp[1].visible = false;   // hair
  h.head.children.forEach((c) => { if (!h.parts.includes(c)) c.visible = false; });         // eyes + lids
  const col = o.color || '#F2A3B8';
  const brainM = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.3, emissive: col, emissiveIntensity: 0.22, transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false });
  const brain = new THREE.Mesh(mesh((p) => {
    let d = ellipsoid(p, [0, 0.182, -0.015], [0.086, 0.07, 0.096]);
    d = ssub(d, capsule(p, [0, 0.27, -0.12], [0, 0.27, 0.1], 0.006), 0.01);                       // the split between the halves
    return d + 0.0045 * Math.abs(noise3(p[0] * 70, p[1] * 70, p[2] * 70));                          // folds
  }, [[-0.1, 0.1, -0.12], [0.1, 0.26, 0.1]], o.step || 0.0028), brainM);
  h.head.add(brain);
  return { brain, brainM, center: new THREE.Vector3(0, 0.182, -0.015) };
}
/** n small instanced specks scattered just above an ellipsoid surface (brain waste, cells, dust). Returns
 *  { mesh, base: [{ p, n }], set(i, pos, s) }; parent it where the ellipsoid lives (e.g. h.head). */
export function specks(n, c, r, size, color, emissive = 0.4, seed = 1) {
  const g = new THREE.IcosahedronGeometry(size, 1), m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: emissive });
  const im = new THREE.InstancedMesh(g, m, n), base = [], M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Sv = new THREE.Vector3();
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, q = Math.sqrt(1 - u * u), nn = new THREE.Vector3(q * Math.cos(a), u, q * Math.sin(a));
    const p = new THREE.Vector3(c.x + nn.x * r.x, c.y + nn.y * r.y, c.z + nn.z * r.z); base.push({ p, n: nn, k: rnd() });
  }
  const set = (i, pos, sc) => { M.compose(pos, Q, Sv.setScalar(Math.max(1e-4, sc))); im.setMatrixAt(i, M); };
  base.forEach((b, i) => set(i, b.p, 1)); im.instanceMatrix.needsUpdate = true;
  return { mesh: im, base, set, done: () => (im.instanceMatrix.needsUpdate = true) };
}

// ═════════════════════════ BED (added 2026-12-05, no-sleep) ═════════════════════════
/** a simple bed: frame, mattress, pillow, blanket. Origin = floor under the head end's centre, length runs toward +z.
 *  Lay a Human on it: h.group.rotation.x = -PI/2; h.group.position.set(x, bed.top + 0.12, z0 + 1.95) (feet toward +z). */
export function bed(o = {}) {
  const g = new THREE.Group(), L = 2.1, Wd = 1.1, top = 0.52;
  const frame = sdfMesh((p) => rbox(p, [0, 0.17, L / 2], [Wd / 2 + 0.04, 0.12, L / 2 + 0.04], 0.03), [[-0.7, -0.02, -0.15], [0.7, 0.35, L + 0.15]], 0.025, std(o.frame || '#8A5A3B', 0.6)); g.add(frame);
  const head = sdfMesh((p) => rbox(p, [0, 0.5, -0.02], [Wd / 2 + 0.06, 0.5, 0.05], 0.04), [[-0.7, -0.02, -0.12], [0.7, 1.06, 0.08]], 0.02, std(o.frame || '#8A5A3B', 0.6)); g.add(head);
  const matt = sdfMesh((p) => rbox(p, [0, 0.4, L / 2], [Wd / 2, 0.11, L / 2 - 0.02], 0.06), [[-0.62, 0.26, -0.05], [0.62, 0.55, L + 0.05]], 0.02, std('#F4F1EA', 0.8)); g.add(matt);
  const pillow = sdfMesh((p) => rbox(p, [0, top + 0.05, 0.25], [0.34, 0.05, 0.16], 0.05) + 0.004 * noise3(p[0] * 20, p[1] * 20, p[2] * 20), [[-0.42, top - 0.04, 0.05], [0.42, top + 0.14, 0.45]], 0.012, std(o.pillow || '#FFFFFF', 0.85)); g.add(pillow);
  const blanketM = std(o.blanket || '#4F7CB8', 0.85, { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.10)'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, w, 14); }, [3, 4]) });
  const blanket = sdfMesh((p) => rbox(p, [0, top + 0.1, 1.35], [Wd / 2 + 0.03, 0.13, 0.72], 0.08) + 0.008 * noise3(p[0] * 6, p[1] * 6, p[2] * 6), [[-0.66, top - 0.06, 0.55], [0.66, top + 0.3, 2.15]], 0.02, blanketM); g.add(blanket);
  return { group: g, top, blanket };
}

// ═════════════════════════ BLOOD KIT (added 2026-12-05, blood-color) ═════════════════════════
/** blue-grey veins under the skin of a Human's forearm (side 'L' | 'R'). Returns the meshes (toggle .visible). */
export function forearmVeins(h, side = 'R', o = {}) {
  const el = h.arm[side].el, mat = new THREE.MeshStandardMaterial({ color: o.color || '#5E80C8', roughness: 0.6, transparent: true, opacity: o.opacity ?? 0.85 });
  const out = [], rAt = (y) => 0.039 + (0.031 - 0.039) * Math.min(1, -y / 0.23);
  for (const [a0, a1, w] of [[0.15, -0.25, 0.0062], [0.9, 0.55, 0.0052], [-0.75, -0.35, 0.005], [2.2, 1.8, 0.005], [-2.0, -1.6, 0.005]]) {
    const pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12, y = -0.02 - u * 0.22, a = a0 + (a1 - a0) * u + 0.08 * Math.sin(u * 9 + a0 * 5), r = rAt(y) - 0.0012;
      pts.push(new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r + 0.004 * u)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, w, 8, false), mat); el.add(m); out.push(m);
  }
  return out;
}
/** test-tube rack: rows x cols vials of blood. Origin = rack centre on its base. Returns { group, n, pos(i), setVial(i, fill, color), done() } */
export function vialRack(rows = 4, cols = 12, o = {}) {
  const g = new THREE.Group(), sp = o.spacing || 0.052, r = 0.0135, hgt = 0.11, n = rows * cols;
  const W = cols * sp + 0.04, D = rows * sp + 0.04;
  const wood = std(o.wood || '#E9E4DA', 0.5);
  const base = shadowed(new THREE.Mesh(new THREE.BoxGeometry(W, 0.015, D), wood)); base.position.y = 0.0075; g.add(base);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(W, 0.012, D), wood); shelf.position.y = 0.07; shelf.castShadow = true; g.add(shelf);
  for (const sx of [-1, 1]) { const s = shadowed(new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.08, D), wood)); s.position.set(sx * (W / 2 - 0.006), 0.04, 0); g.add(s); }
  const glass = new THREE.InstancedMesh(new THREE.CapsuleGeometry(r, hgt - 2 * r, 6, 20), new THREE.MeshPhysicalMaterial({ color: '#EAF4FF', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.12, depthWrite: false }), n);
  const liq = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 1, 20).translate(0, 0.5, 0), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.25, clearcoat: 0.8, emissive: '#2A0006', emissiveIntensity: 0.25 }), n);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(r * 1.15, r * 1.15, 0.022, 20), std('#ffffff', 0.4), n);
  const CAPC = ['#E04848', '#3F7FD9', '#F2C14E', '#5BAE6A', '#9A6ADB', '#F28C38'];
  const M = new THREE.Matrix4(), P = [], C = new THREE.Color();
  for (let i = 0; i < n; i++) { const rr = Math.floor(i / cols), cc = i % cols; P.push(new THREE.Vector3((cc - (cols - 1) / 2) * sp, 0.015, (rr - (rows - 1) / 2) * sp));
    M.makeTranslation(P[i].x, 0.015 + hgt / 2, P[i].z); glass.setMatrixAt(i, M); M.makeTranslation(P[i].x, 0.015 + hgt + 0.005, P[i].z); caps.setMatrixAt(i, M); caps.setColorAt(i, C.set(CAPC[(rr * 5 + cc * 7) % 6])); }
  for (const im of [liq, caps]) { im.castShadow = true; g.add(im); } g.add(glass);
  const setVial = (i, fill, color) => { M.makeScale(1, Math.max(1e-4, fill * (hgt - 0.02)), 1).setPosition(P[i].x, 0.017, P[i].z); liq.setMatrixAt(i, M); liq.setColorAt(i, C.set(color)); };
  for (let i = 0; i < n; i++) setVial(i, 1, '#B3121F');
  const done = () => { liq.instanceMatrix.needsUpdate = true; liq.instanceColor.needsUpdate = true; };
  done(); return { group: g, n, pos: (i) => P[i].clone(), setVial, done, height: hgt };
}
/** one red blood cell (biconcave disc), radius ~0.32 x scale. Returns the mesh; recolour via .material.color */
let RBCGEO = null;
export function bloodCell(color = '#D8243A') {
  if (!RBCGEO) { const prof = []; for (let i = 0; i <= 32; i++) { const t = i / 32, rr = t * 0.32; prof.push(new THREE.Vector2(rr, 0.05 * (0.35 + 0.65 * Math.sqrt(Math.max(0, 1 - t * t))) * (0.6 + 0.8 * t * t))); }
    const top = new THREE.LatheGeometry(prof, 64), bot = top.clone(); bot.scale(1, -1, 1); bot.index && bot.index.array.reverse();
    RBCGEO = mergeGeo(top, bot); }
  return new THREE.Mesh(RBCGEO, new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, emissive: '#5C0610', emissiveIntensity: 0.35, side: THREE.DoubleSide, sheen: 0.6, sheenColor: new THREE.Color('#ff8090') }));
}
function mergeGeo(a, b) { const pa = a.toNonIndexed(), pb = b.toNonIndexed(), n = pa.attributes.position.count + pb.attributes.position.count, pos = new Float32Array(n * 3);
  pos.set(pa.attributes.position.array, 0); pos.set(pb.attributes.position.array, pa.attributes.position.count * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; }
/** skin cross-section block: epidermis / dermis / fat with a vein running along x. Top surface at y = 0, size w x d,
 *  vein centre at y = -veinDepth. Returns { group, vein, veinM, tint (plane over the vein on the top surface: .material.opacity) } */
export function skinSlab(o = {}) {
  const g = new THREE.Group(), w = o.w || 1.4, d = o.d || 0.7, vd = o.veinDepth || 0.2;
  const layer = (h, y, col, rough = 0.7) => { const m = shadowed(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(col, rough))); m.position.y = y - h / 2; g.add(m); return m; };
  layer(0.035, 0, o.skin || '#E9B596', 0.55); layer(0.17, -0.035, '#D97272', 0.75); layer(0.25, -0.205, '#E2B95A', 0.8);
  // little bumps on the skin surface (pores/texture) so the close-up isn't a flat box
  const bump = new THREE.InstancedMesh(new THREE.SphereGeometry(0.006, 8, 6), std(o.skin || '#E9B596', 0.6), 260), M = new THREE.Matrix4();
  for (let i = 0; i < 260; i++) { const x = (Math.sin(i * 12.9898) * 43758.5453 % 1) * w * 0.98, z = (Math.sin(i * 78.233) * 12345.678 % 1) * d * 0.98; M.makeScale(1, 0.4, 1).setPosition(x / 2, 0, z / 2); bump.setMatrixAt(i, M); }
  g.add(bump);
  // fat lobules on the cut face
  const lob = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 14, 10), std('#EBC870', 0.7), 40);
  for (let i = 0; i < 40; i++) { M.makeScale(1, 0.8, 0.35).setPosition(-w / 2 + 0.04 + (i % 20) * (w - 0.08) / 19, -0.25 - Math.floor(i / 20) * 0.09 - 0.02 * Math.sin(i), d / 2); lob.setMatrixAt(i, M); }
  g.add(lob);
  const veinM = new THREE.MeshPhysicalMaterial({ color: '#7A0E1C', roughness: 0.3, clearcoat: 1, emissive: '#3A0008', emissiveIntensity: 0.5 });
  const vein = shadowed(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w + 0.002, 40), veinM)); vein.rotation.z = Math.PI / 2; vein.position.y = -vd; g.add(vein);
  const wallM = std('#B3485A', 0.5), ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.007, 10, 40), wallM); ring.position.set(0, -vd, d / 2); g.add(ring);
  const tint = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.16), new THREE.MeshBasicMaterial({ color: '#5577CC', transparent: true, opacity: 0, depthWrite: false })); tint.rotation.x = -Math.PI / 2; tint.position.y = 0.002; g.add(tint);
  return { group: g, vein, veinM, tint, w, d, veinDepth: vd };
}
/** glowing light beam from a to b (a thin emissive cylinder + soft halo). .set(a, b, k) draws k (0..1) of it. */
export function beam(color, r = 0.012) {
  const g = new THREE.Group(), core = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(2.2) }));
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(r * 3, r * 3, 1, 12).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(core, halo); const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  return { group: g, set(a, b, k = 1) { dir.subVectors(b, a); const L = dir.length() * k; g.visible = L > 1e-4; g.position.copy(a); g.quaternion.setFromUnitVectors(up, dir.normalize()); g.scale.set(1, Math.max(1e-4, L), 1); } };
}
/** stylised octopus: mantle + eyes (SDF) and 8 tapered tentacles rebuilt every frame by .update(t, swim).
 *  Origin = centre under the mantle; faces +z. Returns { group, update, body } */
export function octopus(o = {}) {
  const g = new THREE.Group(), col = rgb(o.color || '#E8734F'), spot = rgb('#C2493A');
  const bodyM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.4, sheen: 0.4, sheenColor: new THREE.Color('#FFC0A8') });
  const body = shadowed(new THREE.Mesh(mesh((p) => {
    let d = ellipsoid(p, [0, 0.28, -0.08], [0.2, 0.25, 0.22]);
    d = smin(d, ellipsoid(p, [0, 0.07, 0.02], [0.17, 0.11, 0.17]), 0.08);
    for (const s of [-1, 1]) d = smin(d, sphere(p, [s * 0.085, 0.13, 0.13], 0.05), 0.03);
    return d + 0.006 * noise3(p[0] * 18, p[1] * 18, p[2] * 18);
  }, [[-0.26, -0.06, -0.33], [0.26, 0.56, 0.24]], 0.008, (p) => { const n = noise3(p[0] * 14 + 3, p[1] * 14, p[2] * 14); return n > 0.35 ? spot : col; }), bodyM));
  g.add(body);
  const white = new THREE.MeshPhysicalMaterial({ color: '#FFF6E8', roughness: 0.2, clearcoat: 1 }), pupil = new THREE.MeshBasicMaterial({ color: '#111' });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.038, 24, 16), white); e.position.set(s * 0.09, 0.15, 0.165); g.add(e);
    const pu = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.025, 4, 12), pupil); pu.rotation.z = Math.PI / 2; pu.position.set(s * 0.093, 0.15, 0.2); g.add(pu); }
  const armM = new THREE.MeshPhysicalMaterial({ color: o.color || '#E8734F', roughness: 0.45, clearcoat: 0.5, sheen: 0.4, sheenColor: new THREE.Color('#FFC0A8') });
  const suckM = std('#F6C9B0', 0.5), arms = [];
  for (let i = 0; i < 8; i++) { const m = shadowed(new THREE.Mesh(new THREE.BufferGeometry(), armM)); g.add(m);
    const s = new THREE.InstancedMesh(new THREE.SphereGeometry(0.012, 10, 8), suckM, 10); g.add(s); arms.push({ m, s, a: (i + 0.5) / 8 * Math.PI * 2 }); }
  const M = new THREE.Matrix4(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const update = (t, swim = 0.5) => {
    arms.forEach(({ m, s, a }, i) => {
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8, curl = 0.9 * u * u + swim * 0.35 * Math.sin(t * 3 + i * 0.8 - u * 4) * u;
        const r = 0.1 + 0.42 * u, y = 0.04 - 0.12 * u + 0.18 * curl * u, aa = a + 0.25 * Math.sin(t * 1.7 + i + u * 3) * u;
        pts.push(V(Math.cos(aa) * r, y, Math.sin(aa) * r)); }
      const curve = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(curve, 40, 0.05, 10, false), pos = geo.attributes.position;
      for (let k = 0; k <= 40; k++) { const c = curve.getPointAt(k / 40), tp = 1 - 0.85 * (k / 40); for (let j = 0; j <= 10; j++) { const idx = k * 11 + j; pos.setXYZ(idx, c.x + (pos.getX(idx) - c.x) * tp, c.y + (pos.getY(idx) - c.y) * tp, c.z + (pos.getZ(idx) - c.z) * tp); } }
      geo.computeVertexNormals(); m.geometry.dispose(); m.geometry = geo;
      for (let k = 0; k < 10; k++) { const u = 0.1 + k * 0.08, c = curve.getPointAt(u); M.makeScale(1 - 0.7 * u, 0.6 * (1 - 0.7 * u), 1 - 0.7 * u).setPosition(c.x, c.y - 0.045 * (1 - 0.85 * u), c.z); s.setMatrixAt(k, M); }
      s.instanceMatrix.needsUpdate = true;
    });
  };
  update(0); return { group: g, update, body };
}
/** underwater stage: deep blue gradient, fog, god-ray planes, drifting particles. .update(t) */
export function underwater(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.25;
  scene.background = canvasTex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3FA7C9'); gr.addColorStop(0.5, '#1A5F8A'); gr.addColorStop(1, '#0A2A4A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  scene.fog = new THREE.Fog('#1D5E86', 2.5, 9);
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(30, 30, 80, 80), std('#C9B48A', 0.9)); const sp = sand.geometry.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.06 * noise3(sp.getX(i) * 0.8, sp.getY(i) * 0.8, 0)); sand.geometry.computeVertexNormals(); sand.rotation.x = -Math.PI / 2; sand.receiveShadow = true; scene.add(sand);
  const rockM = std('#5E6E78', 0.85);
  for (let i = 0; i < 9; i++) { const r = shadowed(new THREE.Mesh(new THREE.DodecahedronGeometry(0.2 + 0.25 * ((i * 37) % 10) / 10, 1), rockM)); r.position.set(-2.4 + i * 0.62, 0.05, -1.6 - (i % 3) * 0.7); r.scale.y = 0.6; scene.add(r); }
  const weedM = std('#3E8A5A', 0.7), weeds = [];
  for (let i = 0; i < 14; i++) { const w = shadowed(new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.6 + (i % 4) * 0.15, 4, 8), weedM)); w.position.set(-2 + (i * 0.33) % 4.2, 0.35, -1.2 - (i % 4) * 0.45); scene.add(w); weeds.push(w); }
  const rays = []; for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 7), new THREE.MeshBasicMaterial({ color: '#BFF0FF', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); r.position.set(-1.6 + i * 0.8, 3, -2.2); r.rotation.z = 0.25; scene.add(r); rays.push(r); }
  const NP = 160, parts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 6, 4), new THREE.MeshBasicMaterial({ color: '#D8F4FF', transparent: true, opacity: 0.6 }), NP); scene.add(parts);
  const L = lightRig(scene, { key: '#DDF3FF', keyI: 3.2, keyPos: [1.5, 5, 2], target: [0, 0.3, 0], rimCol: '#7FD6FF', rimI: 1.4, hemiI: 0.9, shadowBox: 2.5 });
  const M = new THREE.Matrix4();
  return { scene, update(t) {
    weeds.forEach((w, i) => (w.rotation.z = 0.12 * Math.sin(t * 1.3 + i)));
    rays.forEach((r, i) => (r.material.opacity = 0.05 + 0.03 * Math.sin(t * 0.9 + i * 1.7)));
    for (let i = 0; i < NP; i++) { const x = ((Math.sin(i * 91.7) * 1e4) % 1) * 3, y = (((Math.sin(i * 13.1) * 1e4) % 1 + 1) % 1) * 2.4 + 0.05, z = ((Math.sin(i * 47.3) * 1e4) % 1) * 2 - 0.3;
      M.makeTranslation(x + 0.05 * Math.sin(t + i), (y + t * 0.05) % 2.5, z); parts.setMatrixAt(i, M); }
    parts.instanceMatrix.needsUpdate = true; } };
}

// ═════════════════════════ GUT WAVE (added 2026-12-09, stomach-growl) ═════════════════════════
/** a glowing squeeze ring that travels along a gut() path (the gut's "housekeeping" wave), pushing glowing gas
 *  bubbles ahead of it. Add .group to the same parent as the gut mesh (human.spine).
 *  .set(u, on, t): ring at path position u (0..1), on 0..1 fades it, t animates the bubbles. */
export function gutWave(G, color = '#FFE27A') {
  const group = new THREE.Group();
  const ringM = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.1, roughness: 0.4, transparent: true });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.0055, 12, 40), ringM); group.add(ring);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending })); group.add(glow);
  const NB = 9, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0075, 14, 10), new THREE.MeshStandardMaterial({ color: '#CFF6FF', emissive: '#8FE8FF', emissiveIntensity: 1.4, transparent: true, opacity: 0.9 }), NB); group.add(bub);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  return { group, ring, set(u, on = 1, t = 0) {
    group.visible = on > 0.01; if (!group.visible) return;
    const p = G.path.getPointAt(Math.min(0.999, Math.max(0, u))), tan = G.path.getTangentAt(Math.min(0.999, Math.max(0, u)));
    ring.position.copy(p); ring.quaternion.setFromUnitVectors(Z, tan); glow.position.copy(p);
    const pulse = 1 + 0.18 * Math.sin(t * 14); ring.scale.setScalar(on * pulse); glow.scale.setScalar(on * pulse); ringM.opacity = on;
    for (let i = 0; i < NB; i++) { const uu = Math.min(0.999, u + 0.006 + i * 0.0045 + 0.002 * Math.sin(t * 6 + i)); const bp = G.path.getPointAt(uu); bp.x += 0.004 * Math.sin(i * 2.1 + t * 5); bp.y += 0.004 * Math.cos(i * 1.7 + t * 4);
      s.setScalar(on * (0.6 + 0.5 * ((i * 0.37) % 1))); m.compose(bp, q.identity(), s); bub.setMatrixAt(i, m); }
    bub.instanceMatrix.needsUpdate = true;
  } };
}
