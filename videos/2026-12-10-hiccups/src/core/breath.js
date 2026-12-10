// Deep Dive kit (added 2026-12-10, hiccups): breathing-reflex parts.
//  diaphragm()            glowing dome under the lungs; add to human.spine next to insides(). .set(k) 0 rest .. 1 contracted (flat + down)
//  glottis(E)             macro set looking down the throat at the two vocal folds; .update(t, open, flow) open 1..0, flow 0..1 air rushing in
//  tadpole(o)             sculpted tadpole with external gills and a swimming tail; .update(t, swim, gulp) ; .gills (meshes) ; faces +z
//  womb(E)                warm glowing sac with a curled baby inside; .update(t, hic) hic 0..1 jolt
//  sodaGlass(o)           a glass of fizzy drink with rising instanced bubbles; .update(t)
import * as THREE from 'three';
import { ellipsoid, capsule, sphere, smin, smax, ssub, mesh, rgb, noise3 } from './sdf.js';
import { lightRig } from './engine.js';

const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const shadowed = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function gradBg(top, bot) { const c = document.createElement('canvas'); c.width = 64; c.height = 512; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 64, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }

// ───────── diaphragm: a thin dome (spine-local coords, sits under insides() lungs) ─────────
export function diaphragm(color = '#FF9F5A') {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, emissive: color, emissiveIntensity: 0.35, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const geo = mesh((p) => {
    const shell = Math.abs(ellipsoid(p, [0, 0, 0], [0.165, 0.085, 0.12])) - 0.008;
    return smax(shell, -p[1] + 0.005, 0.01);                                   // keep the upper half: a dome
  }, [[-0.19, -0.03, -0.15], [0.19, 0.11, 0.15]], 0.005);
  const dome = new THREE.Mesh(geo, m), group = new THREE.Group(); group.add(dome); group.position.set(0, 0.215, 0.0);
  return { group, dome, mat: m, set(k, glow = 0) { dome.scale.set(1 + 0.04 * k, 1 - 0.55 * k, 1 + 0.03 * k); dome.position.y = -0.035 * k; m.emissiveIntensity = 0.35 + glow; } };
}

// ───────── glottis macro: looking down the windpipe at the vocal folds ─────────
export function glottis(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35;
  scene.background = gradBg('#5A1A2A', '#1E0610'); scene.fog = new THREE.Fog('#3A0F1C', 1.6, 4.5);
  const wallM = new THREE.MeshPhysicalMaterial({ color: '#D86A80', roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.35, side: THREE.BackSide, emissive: '#4A0E1E', emissiveIntensity: 0.3 });
  const wall = new THREE.Mesh(mesh((p) => { const r = Math.hypot(p[0], p[2] * 0.85); return 0.62 - r + 0.02 * noise3(p[0] * 6, p[1] * 6, p[2] * 6); }, [[-0.8, -1.8, -0.8], [0.8, 2.4, 0.8]], 0.03), wallM);
  scene.add(wall);
  // rings of the windpipe below the folds
  const ringM = new THREE.MeshPhysicalMaterial({ color: '#F2B7C2', roughness: 0.4, clearcoat: 0.5, emissive: '#5A1A28', emissiveIntensity: 0.25 });
  for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 12, 48), ringM); r.rotation.x = Math.PI / 2; r.position.y = -0.45 - i * 0.2; scene.add(r); }
  const foldM = new THREE.MeshPhysicalMaterial({ color: '#EEB8B0', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, emissive: '#3A1410', emissiveIntensity: 0.2 });
  const foldGeo = mesh((p) => ellipsoid(p, [0, 0, -0.27], [0.075, 0.06, 0.29]) + 0.004 * noise3(p[0] * 30, p[1] * 30, p[2] * 30), [[-0.1, -0.08, -0.6], [0.1, 0.08, 0.04]], 0.008);
  const folds = [-1, 1].map((s) => { const piv = new THREE.Group(); piv.position.set(0, 0, 0.3); const f = shadowed(new THREE.Mesh(foldGeo, foldM)); f.position.x = s * 0.06; piv.add(f); scene.add(piv); return { piv, s }; });
  const NP = 90, air = new THREE.InstancedMesh(new THREE.SphereGeometry(0.008, 8, 6), new THREE.MeshBasicMaterial({ color: '#DDF6FF', transparent: true, opacity: 0.6 }), NP); scene.add(air);
  const flash = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.4, 48), new THREE.MeshBasicMaterial({ color: '#FFE27A', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); flash.rotation.x = -Math.PI / 2; flash.position.y = 0.05; scene.add(flash);
  const L = lightRig(scene, { key: '#FFE8DA', keyI: 1.5, keyPos: [0.6, 2.5, 1.0], target: [0, 0, 0], rimCol: '#FF9FB0', rimI: 0.8, hemiI: 0.45, shadowBox: 1 });
  const lamp = new THREE.PointLight('#FFF0E4', 0.9, 3, 1.5); lamp.position.set(0.25, 0.7, 0.35); scene.add(lamp);
  const M = new THREE.Matrix4();
  return { scene, update(t, open = 1, flow = 0, burst = 0) {
    folds.forEach(({ piv, s }) => (piv.rotation.y = s * -0.34 * open));        // V-shape, hinged at the front
    for (let i = 0; i < NP; i++) { const a = i * 2.39996, r = 0.03 + 0.2 * ((i * 0.618) % 1), sp = 0.8 + 0.6 * ((i * 0.37) % 1);
      const y = 0.7 - ((t * sp * (0.3 + 1.5 * flow) + i * 0.071) % 1.9);
      const pinch = y > 0 ? 1 : 0.6 + 0.4 * open; const x = Math.cos(a) * r * pinch, z = Math.sin(a) * r * 0.6;
      const vis = flow > 0.05 && (open > 0.15 || y > 0.12) ? Math.min(1, flow * 1.5) : 0;
      M.makeScale(vis, vis * (1 + 2 * flow), vis).setPosition(x, y, z); air.setMatrixAt(i, M); }
    air.instanceMatrix.needsUpdate = true;
    flash.material.opacity = 0.7 * burst; flash.scale.setScalar(0.6 + 1.4 * (1 - burst));
  } };
}

// ───────── tadpole (faces +z, ~0.5 long at scale 1) ─────────
export function tadpole(o = {}) {
  const g = new THREE.Group(), body = rgb(o.color || '#6E6238'), belly = rgb('#C9B98A'), spot = rgb('#4A4128');
  const bodyM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.25 });
  const b = shadowed(new THREE.Mesh(mesh((p) => {
    let d = ellipsoid(p, [0, 0, 0.02], [0.1, 0.085, 0.13]);
    d = smin(d, ellipsoid(p, [0, -0.005, -0.08], [0.07, 0.065, 0.09]), 0.05);
    return d + 0.003 * noise3(p[0] * 25, p[1] * 25, p[2] * 25);
  }, [[-0.13, -0.11, -0.2], [0.13, 0.11, 0.17]], 0.006, (p) => (p[1] < -0.03 ? belly : noise3(p[0] * 30 + 4, p[1] * 30, p[2] * 30) > 0.45 ? spot : body)), bodyM));
  g.add(b);
  const white = new THREE.MeshPhysicalMaterial({ color: '#F4EED8', roughness: 0.15, clearcoat: 1 }), pupil = new THREE.MeshBasicMaterial({ color: '#0E0E0E' });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 20, 14), white); e.position.set(s * 0.06, 0.045, 0.09); g.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.014, 14, 10), pupil); pu.position.set(s * 0.07, 0.05, 0.11); g.add(pu); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.005, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: '#2A2216' })); mouth.position.set(0, -0.02, 0.148); mouth.rotation.z = Math.PI; g.add(mouth);
  // feathery external gills behind the head, both sides
  const gillM = new THREE.MeshPhysicalMaterial({ color: '#F08A9A', roughness: 0.4, emissive: '#FF6F8A', emissiveIntensity: 0.35 });
  const gills = [];
  for (const s of [-1, 1]) { const gg = new THREE.Group(); gg.position.set(s * 0.085, 0.01, -0.02); g.add(gg); gills.push(gg);
    for (let k = 0; k < 4; k++) { const br = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.06, 4, 8), gillM); br.position.set(s * 0.03, 0.02 - k * 0.018, -k * 0.012); br.rotation.set(0.3 * k, 0, s * (1.1 + 0.15 * k)); gg.add(br);
      for (let j = 0; j < 3; j++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 6), gillM); f.position.set(s * (0.045 + j * 0.012), 0.03 - k * 0.018 + j * 0.004, -k * 0.012); gg.add(f); } } }
  // tail: a flat fin, bent every frame
  const fin = new THREE.BufferGeometry(), NS = 30, pos = [], idx = [];
  for (let k = 0; k <= NS; k++) { const u = k / NS, z = -0.12 - u * 0.42, h = 0.075 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.95)) * (1 - 0.5 * u) + 0.01; pos.push(0, h, z, 0, -h * 0.85, z); }
  for (let k = 0; k < NS; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  fin.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fin.setIndex(idx); fin.computeVertexNormals();
  const finBase = pos.slice();
  const finM = new THREE.MeshPhysicalMaterial({ color: o.color || '#7A6C42', roughness: 0.35, clearcoat: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
  const tail = shadowed(new THREE.Mesh(fin, finM)); g.add(tail);
  const muscle = shadowed(new THREE.Mesh(new THREE.BufferGeometry(), std(o.color || '#6E6238', 0.4))); g.add(muscle);
  const update = (t, swim = 1, gulp = 0) => {
    const P = fin.attributes.position, pts = [];
    for (let k = 0; k <= NS; k++) { const u = k / NS, x = swim * 0.07 * u * u * Math.sin(t * 9 - u * 5) + 0.01 * Math.sin(t * 2) * u;
      P.setX(k * 2, x); P.setX(k * 2 + 1, x); if (k % 3 === 0) pts.push(new THREE.Vector3(x, 0, finBase[k * 6 + 2])); }
    P.needsUpdate = true; fin.computeVertexNormals();
    const curve = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(curve, 24, 0.022, 8, false), tpos = tg.attributes.position;
    for (let k = 0; k <= 24; k++) { const c = curve.getPointAt(k / 24), s = 1 - 0.85 * (k / 24); for (let j = 0; j <= 8; j++) { const id = k * 9 + j; tpos.setXYZ(id, c.x + (tpos.getX(id) - c.x) * s, c.y + (tpos.getY(id) - c.y) * s, c.z + (tpos.getZ(id) - c.z) * s); } }
    tg.computeVertexNormals(); muscle.geometry.dispose(); muscle.geometry = tg;
    b.scale.set(1 + 0.06 * gulp, 1 + 0.05 * gulp, 1 - 0.03 * gulp); gills.forEach((gg, i) => gg.scale.setScalar(1 + 0.25 * gulp));
    gillM.emissiveIntensity = 0.35 + 0.9 * gulp; mouth.scale.set(1, 1 - 0.8 * gulp, 1);
  };
  update(0); return { group: g, update, body: b, gills, gillM };
}

// ───────── womb: glowing sac with a curled baby ─────────
export function womb(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.25;
  scene.background = gradBg('#4A1622', '#160508'); scene.fog = new THREE.Fog('#2A0A12', 2.5, 7);
  const sacM = new THREE.MeshPhysicalMaterial({ color: '#FF9A7A', roughness: 0.2, transparent: true, opacity: 0.16, emissive: '#FF6F4A', emissiveIntensity: 0.25, side: THREE.DoubleSide, depthWrite: false, clearcoat: 1 });
  const sac = new THREE.Mesh(new THREE.SphereGeometry(0.62, 48, 32), sacM); scene.add(sac);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 24), new THREE.MeshBasicMaterial({ color: '#FF7A4A', transparent: true, opacity: 0.07, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(glow);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#F2B49A', roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color('#FFD2C0'), clearcoat: 0.3, emissive: '#7A2A1A', emissiveIntensity: 0.12 });
  const baby = new THREE.Group(), bodyG = new THREE.Group(); baby.add(bodyG);
  const geo = mesh((p) => {
    let d = sphere(p, [0, 0.17, 0.04], 0.16);                                                   // big head, tucked forward
    d = smin(d, ellipsoid(p, [0, -0.06, -0.04], [0.13, 0.17, 0.12]), 0.07);                      // curled body
    d = smin(d, capsule(p, [0.08, -0.16, 0.0], [0.07, -0.08, 0.14], 0.045, 0.038), 0.04);       // knees up
    d = smin(d, capsule(p, [-0.08, -0.16, 0.0], [-0.07, -0.08, 0.14], 0.045, 0.038), 0.04);
    d = smin(d, capsule(p, [0.07, -0.08, 0.14], [0.05, -0.2, 0.17], 0.035, 0.03), 0.03);         // shins down
    d = smin(d, capsule(p, [-0.07, -0.08, 0.14], [-0.05, -0.2, 0.17], 0.035, 0.03), 0.03);
    d = smin(d, capsule(p, [0.11, 0.03, 0.02], [0.05, 0.06, 0.15], 0.03, 0.026), 0.03);         // arms to the face
    d = smin(d, capsule(p, [-0.11, 0.03, 0.02], [-0.04, 0.08, 0.16], 0.03, 0.026), 0.03);
    d = smin(d, sphere(p, [0, 0.13, 0.2], 0.03), 0.03);                                          // nose bump
    return d;
  }, [[-0.22, -0.3, -0.22], [0.22, 0.36, 0.26]], 0.007);
  const body = shadowed(new THREE.Mesh(geo, skin)); bodyG.add(body);
  const lidM = new THREE.MeshBasicMaterial({ color: '#8A4A3A' });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.03, 4, 8), lidM); e.rotation.z = Math.PI / 2 + s * 0.15; e.position.set(s * 0.055, 0.19, 0.19); bodyG.add(e); }
  baby.rotation.set(0.15, -0.5, -0.25); scene.add(baby);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.06, 0.08), new THREE.Vector3(0.18, -0.25, 0.25), new THREE.Vector3(0.35, -0.2, 0.0), new THREE.Vector3(0.5, -0.35, -0.2)]), 40, 0.022, 8), std('#E89A9A', 0.4)); baby.add(cord);
  const L = lightRig(scene, { key: '#FFD8C0', keyI: 2.4, keyPos: [1.2, 2.0, 2.0], target: [0, 0, 0], rimCol: '#FF8A5A', rimI: 2.2, hemiI: 0.8, shadowBox: 1 });
  const back = new THREE.PointLight('#FF7A3A', 3, 4, 1.5); back.position.set(-0.4, 0.3, -1.0); scene.add(back);
  return { scene, baby, update(t, hic = 0) {
    bodyG.position.y = 0.015 * Math.sin(t * 1.1) + 0.05 * hic; bodyG.rotation.x = -0.18 * hic; bodyG.scale.set(1 + 0.04 * hic, 1 - 0.03 * hic, 1 + 0.04 * hic);
    sacM.emissiveIntensity = 0.25 + 0.4 * hic; glow.material.opacity = 0.07 + 0.1 * hic;
  } };
}

// ───────── a glass of fizzy drink ─────────
export function sodaGlass(o = {}) {
  const g = new THREE.Group(), h = o.h || 0.16, r = o.r || 0.045;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.88, h, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.05, transparent: true, opacity: 0.22, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  glass.position.y = h / 2; g.add(glass);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.84, h * 0.8, 40), new THREE.MeshPhysicalMaterial({ color: o.color || '#B8501E', roughness: 0.1, transparent: true, opacity: o.opacity ?? 0.82, emissive: o.color || '#B8501E', emissiveIntensity: 0.25, clearcoat: 1 }));
  liq.position.y = h * 0.41; g.add(liq);
  const foam = o.foam === false ? new THREE.Group() : new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.008, 40), std('#F6E6CC', 0.6)); foam.position.y = h * 0.81; g.add(foam);
  const NB = o.bubbles ?? 40, bub = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0035, 8, 6), new THREE.MeshStandardMaterial({ color: '#FFF4DE', emissive: '#FFE8C0', emissiveIntensity: 0.6 }), NB); g.add(bub);
  const M = new THREE.Matrix4();
  return { group: g, update(t) {
    const hs = (k) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    for (let i = 0; i < NB; i++) { const a = hs(i) * 6.283, rr = r * 0.8 * Math.sqrt(hs(i + 50)), y = 0.01 + ((t * (0.06 + 0.07 * hs(i + 90)) + hs(i + 130)) % 1) * h * 0.78;
      M.makeTranslation(Math.cos(a) * rr, y, Math.sin(a) * rr); bub.setMatrixAt(i, M); }
    bub.instanceMatrix.needsUpdate = true;
  } };
}
