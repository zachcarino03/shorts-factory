// Night File 3D sets: dark places with ONE light source. People are faceless Humans (human.js, face: false) in two looks:
// witness = near-black with a thin red rim light, subject = solid glowing red (blooms). Each set returns { scene, update(t) }.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';

const std = (color, rough = 0.8, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const box = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };

/** witness look: dark body, red fresnel rim */
export function witnessMat() {
  return new THREE.ShaderMaterial({
    uniforms: { uRim: { value: new THREE.Color('#E4322B') }, uBase: { value: new THREE.Color('#07080B') } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uRim, uBase; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(normalize(vN + vec3(1e-5, 2e-5, 3e-5)), normalize(vV)), 0.0), 3.0); gl_FragColor = vec4(uBase + uRim * f * 2.2, 1.0); }',
  });
}
/** subject look: glowing ember red */
export function subjectMat(i = 2.2) { return new THREE.MeshStandardMaterial({ color: '#2A0503', emissive: '#E4322B', emissiveIntensity: i, roughness: 0.6 }); }
/** a soft visible light cone (fake volumetric) from (x, y, z) pointing down */
export function lightCone(h = 2.6, r = 1.1, color = '#F1D9A6', a = 0.12) {
  const g = new THREE.ConeGeometry(r, h, 48, 1, true); g.translate(0, -h / 2, 0);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(color) }, uA: { value: a }, uH: { value: h } },
    vertexShader: 'varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 uC; uniform float uA, uH; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e = abs(dot(normalize(vN + vec3(1e-5, 2e-5, 3e-5)), normalize(vV))); float fade = 1.0 + vY / uH; gl_FragColor = vec4(uC * uA * e * e * fade, 1.0); }' });
  return new THREE.Mesh(g, m);
}
function lamp(scene, x, y, z, I = 18) {
  const s = new THREE.SpotLight('#F6DDAE', I, 10, 0.85, 0.6, 1.3); s.position.set(x, y, z); s.target.position.set(x, 0, z); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0003; s.shadow.radius = 4;
  scene.add(s, s.target); const fix = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 32), new THREE.MeshBasicMaterial({ color: '#FFF0CF' })); fix.position.set(x, y + 0.02, z); scene.add(fix);
  const c = lightCone(y, 1.35); c.position.set(x, y, z); scene.add(c); return s;
}

/** long apartment corridor, doors both sides, one working ceiling light. o.flicker(t) optional */
export function corridor() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050608'); scene.fog = new THREE.Fog('#050608', 4, 16);
  const wall = std('#3A4258', 0.85), floorM = std('#262B36', 0.55), doorM = std('#3A3330', 0.6), frameM = std('#1B1E26', 0.7);
  const fl = box(3, 0.1, 22, floorM, 0, -0.05, -8); scene.add(fl);
  scene.add(box(0.1, 3, 22, wall, -1.5, 1.5, -8), box(0.1, 3, 22, wall, 1.5, 1.5, -8), box(3, 0.1, 22, std('#1A1E28'), 0, 3, -8), box(3, 3, 0.1, wall, 0, 1.5, -19));
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const z = -1 - i * 3.4 - (s > 0 ? 1.7 : 0); scene.add(box(0.06, 2.1, 0.95, doorM, s * 1.44, 1.05, z), box(0.08, 2.25, 1.1, frameM, s * 1.47, 1.1, z)); const k = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), std('#B89A5E', 0.3, { metalness: 0.8 })); k.position.set(s * 1.39, 1.0, z + 0.35); scene.add(k); }
  const end = box(0.95, 2.1, 0.06, doorM, 0, 1.05, -18.94); scene.add(end);
  const L1 = lamp(scene, 0, 2.95, -4.5, 22); const L2 = lamp(scene, 0, 2.95, -11.5, 9);
  scene.add(new THREE.HemisphereLight('#4A5A80', '#0A0C12', 0.7));
  return { scene, lights: [L1, L2], update(t) { L2.intensity = (Math.sin(t * 37) > 0.6 || Math.sin(t * 11.3) > 0.9) ? 1 : 9; } };
}
/** a house at night: one lit window, a streetlight, moonlight */
export function houseNight() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070B14'); scene.fog = new THREE.Fog('#070B14', 8, 30);
  const g = box(40, 0.1, 40, std('#0F141C', 0.95), 0, -0.05, -5); scene.add(g);
  const houseM = std('#2E3850', 0.85); scene.add(box(5, 3, 4, houseM, 0, 1.5, -6));
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.4, 1.8, 4, 1), std('#151A25', 0.8)); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, 0.85); roof.position.set(0, 3.9, -6); scene.add(roof);
  const lit = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#F4C67A').multiplyScalar(0.85) })); lit.position.set(1.3, 1.7, -3.98); scene.add(lit);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), std('#0A0D14')); dark.position.set(-1.3, 1.7, -3.98); scene.add(dark);
  scene.add(box(0.9, 1.9, 0.05, std('#120F0E'), -0.1, 0.95, -3.98));
  const wl = new THREE.PointLight('#F4C67A', 6, 6, 1.6); wl.position.set(1.3, 1.7, -3.4); scene.add(wl);
  const pole = box(0.08, 4, 0.08, std('#1C2230'), 3.6, 2, -1.5); scene.add(pole); lamp(scene, 3.1, 3.9, -1.5, 14);
  const moon = new THREE.DirectionalLight('#8FA8E0', 1.4); moon.position.set(-5, 8, 3); scene.add(moon); scene.add(new THREE.HemisphereLight('#2A3A60', '#05070C', 0.7));
  for (let i = 0; i < 7; i++) { const tr = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3 + (i % 3), 8), std('#080B12', 0.9)); tr.position.set(-9 + i * 3 + (i > 2 ? 5 : 0), 1.6 + (i % 3) / 2, -9 - (i % 2) * 2); scene.add(tr); }
  return { scene, update() {} };
}
/** a cork case wall with pinned photos (canvas textures) and red string */
export function caseWall(photos) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0A0806');
  const cork = document.createElement('canvas'); cork.width = cork.height = 512; const c = cork.getContext('2d'); c.fillStyle = '#5A3F2A'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${Math.random() > 0.5 ? '20,10,5' : '140,100,60'},${Math.random() * 0.25})`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  const ct = new THREE.CanvasTexture(cork); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(3, 4);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(4, 5.2), std('#ffffff', 0.95, { map: ct })); board.receiveShadow = true; scene.add(board);
  const pins = [[-1.0, 1.4], [0.9, 1.6], [0.0, 0.2], [-1.1, -1.2], [1.0, -1.0]];
  pins.forEach(([x, y], i) => { const tex = new THREE.CanvasTexture(photos[i % photos.length]); tex.colorSpace = THREE.SRGBColorSpace; const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.05), std('#ffffff', 0.6, { map: tex })); ph.position.set(x, y - 0.42, 0.02 + i * 0.002); ph.rotation.z = (i % 2 ? 1 : -1) * 0.06; ph.castShadow = true; scene.add(ph); const pin = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), std('#D62828', 0.3)); pin.position.set(x, y, 0.06); scene.add(pin); });
  const strM = new THREE.MeshStandardMaterial({ color: '#C21F1F', roughness: 0.6, emissive: '#5A0A0A', emissiveIntensity: 0.6 });
  [[0, 2], [1, 2], [2, 3], [2, 4], [0, 1]].forEach(([a, b]) => { const A = new THREE.Vector3(pins[a][0], pins[a][1], 0.07), Bv = new THREE.Vector3(pins[b][0], pins[b][1], 0.07), mid = A.clone().lerp(Bv, 0.5); mid.z = 0.1; mid.y -= 0.08; scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(A, mid, Bv), 20, 0.012, 6), strM)); });
  const s = new THREE.SpotLight('#F6DDAE', 30, 10, 0.45, 0.6, 1.3); s.position.set(0.6, 1.4, 4); s.target.position.set(0, 0.2, 0); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); scene.add(s, s.target);
  scene.add(new THREE.HemisphereLight('#3A2A20', '#000000', 0.25));
  return { scene, update() {} };
}

/** 1970s airliner cabin at night: rows of seats, dim window glow, overhead reading lights, a rear door that can open
 * onto a storm. Aisle runs along -z (rear door at z = -14). update(t, { door: 0..1, rain: 0..1, flash }) */
export function planeCabin() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05060A'); scene.fog = new THREE.Fog('#05060A', 5, 18);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 18, 48, 1, true, 0, Math.PI * 2), std('#2B3142', 0.85, { side: THREE.BackSide }));
  shell.rotation.x = Math.PI / 2; shell.position.set(0, 1.05, -6); shell.receiveShadow = true; scene.add(shell);
  scene.add(box(3.4, 0.1, 18, std('#3A2E34', 0.7), 0, -0.05, -6));
  const seatM = std('#3E4A6A', 0.75), headM = std('#D8D2C4', 0.8);
  for (let r = 0; r < 9; r++) for (const s of [-1, 1]) for (const c of [0, 1]) {
    const x = s * (0.55 + c * 0.52), z = -0.4 - r * 1.25; scene.add(box(0.48, 0.45, 0.5, seatM, x, 0.42, z), box(0.48, 0.75, 0.1, seatM, x, 0.95, z - 0.22), box(0.36, 0.14, 0.03, headM, x, 1.25, z - 0.17));
  }
  const winM = new THREE.MeshBasicMaterial({ color: '#1B2A44' });
  for (let r = 0; r < 9; r++) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.32), winM); w.position.set(s * 1.62, 1.35, -0.4 - r * 1.25); w.rotation.y = -s * Math.PI / 2 + s * 0.35; scene.add(w); }
  scene.add(box(2.6, 0.12, 18, std('#20252F', 0.8), 0, 2.45, -6));
  const doorFrame = box(1.0, 2.0, 0.08, std('#4A4F5E', 0.6), 0, 1.0, -14.2); scene.add(doorFrame);
  const door = box(0.9, 1.9, 0.06, std('#3A3F4C', 0.6), 0, 0.95, -14.15); scene.add(door);
  const storm = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 1.86), new THREE.MeshBasicMaterial({ color: '#1A2440' })); storm.position.set(0, 0.95, -14.17); scene.add(storm);
  const rainG = new THREE.BufferGeometry(), RN = 220, rp = new Float32Array(RN * 6); rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: '#C9D8F2', transparent: true, opacity: 0.85 })); scene.add(rain);
  const L1 = lamp(scene, 0, 2.38, -2.0, 12), L2 = lamp(scene, 0, 2.38, -5.4, 8), L3 = lamp(scene, 0, 2.38, -8.9, 5);
  scene.add(new THREE.HemisphereLight('#4A5A80', '#0A0C12', 0.55));
  const flashL = new THREE.PointLight('#BFD3FF', 0, 12, 1.2); flashL.position.set(0, 1.2, -14.8); scene.add(flashL);
  const exitL = new THREE.SpotLight('#9FB4E0', 6, 8, 0.7, 0.6, 1.2); exitL.position.set(0, 2.3, -12.2); exitL.target.position.set(0, 0, -14); scene.add(exitL, exitL.target);   // dim cold light by the rear door
  return {
    scene, update(t, o = {}) {
      const dk = o.door || 0; door.position.x = dk * 0.95; door.position.z = -14.15 + dk * 0.3; storm.material.color.set(dk > 0.3 ? '#4A5C8E' : '#1A2440');
      const ra = o.rain || 0; rain.visible = ra > 0;
      for (let i = 0; i < RN; i++) { const x = (Math.sin(i * 12.9) * 0.5) * 0.8, y = ((i * 0.37 + t * 9) % 2.2) - 0.1, z = -14.3 - (i % 7) * 0.4; rp.set([x, 2 - y, z, x - 0.06, 2 - y - 0.25, z], i * 6); }
      rainG.attributes.position.needsUpdate = true; flashL.intensity = o.flash ? 40 * o.flash : 0;
    },
  };
}

// ═════════════════════════ AT SEA (Mary Celeste) ═════════════════════════
/** wave height of the night sea at (x, z, t); ships float on it */
export const waveH = (x, z, t) => 0.32 * Math.sin(0.17 * x + 0.55 * t) + 0.22 * Math.sin(0.21 * z - 0.75 * t + 1.3) + 0.1 * Math.sin(0.45 * (x + z) + 1.3 * t) + 0.05 * Math.sin(1.05 * x - 0.85 * z + 1.9 * t);
function hullGeo(L = 13, B = 3.3, Hh = 2.7) {
  const g = new THREE.BoxGeometry(1, 1, 1, 10, 6, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), u = z + 0.5, v = y + 0.5;
    const bow = Math.pow(Math.min(1, u / 0.38), 0.6), stern = 1 - 0.22 * Math.max(0, (u - 0.82) / 0.18), beam = 0.3 + 0.7 * Math.sqrt(v);
    p.setXYZ(i, x * B * bow * stern * beam, v * Hh - 1.45 + Math.pow(1 - u, 2) * 0.7 * v, z * L);
  }
  g.computeVertexNormals(); return g;
}
function sailGeo(w, h, belly, tri = 0) {
  const g = new THREE.PlaneGeometry(w, h, 12, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w + 0.5, y = p.getY(i) / h + 0.5; let px = p.getX(i); if (tri) px = (x - 0.5) * w * (tri > 0 ? y : 1 - y) + (tri > 0 ? 0 : 0); p.setXYZ(i, px, p.getY(i), -belly * Math.sin(Math.PI * x) * Math.sin(Math.PI * Math.min(1, y * 1.1))); }
  g.computeVertexNormals(); return g;
}
function nameTex(txt) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#17110D'; g.fillRect(0, 0, 1024, 160);
  g.font = '700 96px FreeMono'; g.fillStyle = '#D9CDB0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 512, 84);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** a small open boat; o.people = number of glowing red figures in it */
export function rowBoat(people = 0) {
  const grp = new THREE.Group(), hullM = std('#3A2C22', 0.8, { side: THREE.DoubleSide });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), hullM); shell.scale.set(0.62, 0.42, 1.65); shell.castShadow = true; grp.add(shell);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 40), std('#8A6A48', 0.6, { emissive: '#3A2A1A', emissiveIntensity: 0.6 })); rim.rotation.x = Math.PI / 2; rim.scale.set(0.62, 1.65, 1); grp.add(rim);
  const red = subjectMat(2.0);
  for (let i = 0; i < people; i++) {
    const r = Math.floor(i / 2), s = i % 2 ? 1 : -1, child = i === 2, k = child ? 0.6 : 1;
    const f = new THREE.Group(); f.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.13 * k, 0.32 * k, 4, 10), red)); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11 * k, 14, 10), red); hd.position.y = 0.33 * k; f.add(hd);
    f.position.set(s * 0.24, 0.12 * k, -1.15 + r * 0.55); grp.add(f);
  }
  return grp;
}
/** the night sea with a two-masted brigantine. Ship faces -z (bow), stern at +z, deck at y ≈ 1.25.
 * update(t, { lantern, lifeboat: true (stowed on the hatch), boat: {x, z} or null, shipZ, moon }) */
export function seaNight() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#05070D'); scene.fog = new THREE.Fog('#05070D', 22, 105);
  const SEG = 150, seaG = new THREE.PlaneGeometry(220, 220, SEG, SEG); seaG.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaG, std('#0B1422', 0.55)); sea.receiveShadow = true; scene.add(sea);
  const base = Float32Array.from(seaG.attributes.position.array);
  const moonL = new THREE.DirectionalLight('#A9BDEB', 1.3); moonL.position.set(-22, 26, -60); moonL.castShadow = true; moonL.shadow.mapSize.set(1024, 1024);
  Object.assign(moonL.shadow.camera, { left: -12, right: 12, top: 14, bottom: -4, near: 1, far: 140 }); moonL.shadow.camera.updateProjectionMatrix(); scene.add(moonL);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 16), new THREE.MeshBasicMaterial({ color: '#F2E8CF', fog: false })); moon.position.set(-38, 34, -95); scene.add(moon);
  scene.add(new THREE.HemisphereLight('#3A4C78', '#05070C', 0.55));
  const sg = new THREE.BufferGeometry(), sp = []; for (let i = 0; i < 260; i++) { const a = Math.sin(i * 91.7) * Math.PI, e = 0.15 + Math.abs(Math.sin(i * 13.3)) * 1.2; sp.push(Math.cos(a) * 150 * Math.cos(e), Math.sin(e) * 150, -Math.abs(Math.sin(a)) * 150 * Math.cos(e) - 10); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#CFD8F0', size: 1.6, sizeAttenuation: false, fog: false })));
  // the ship
  const ship = new THREE.Group(); scene.add(ship);
  const hullM = std('#2C211A', 0.8), deckM = std('#5B4A38', 0.85), wood = std('#3B2E24', 0.75), sailM = std('#C9BFA6', 0.95, { side: THREE.DoubleSide });
  const hull = new THREE.Mesh(hullGeo(), [hullM, hullM, deckM, hullM, hullM, hullM]); hull.castShadow = hull.receiveShadow = true; ship.add(hull);
  const stripe = new THREE.Mesh(hullGeo(13.04, 3.36, 2.71), new THREE.MeshStandardMaterial({ color: '#7A2420', roughness: 0.8 })); stripe.scale.set(1, 0.08, 1); stripe.position.y = 0.6; ship.add(stripe);
  const cyl = (r0, r1, h, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 12), m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; ship.add(o); return o; };
  const DECK = 1.25;
  cyl(0.1, 0.14, 12, wood, 0, DECK + 6, -3.0); cyl(0.1, 0.14, 12.5, wood, 0, DECK + 6.25, 1.8);
  cyl(0.06, 0.1, 5, wood, 0, DECK + 1.6, -8.4, -1.15);   // bowsprit
  [[4.2, 6.2], [6.6, 5.2], [8.8, 4.2], [10.6, 3.2]].forEach(([y, w]) => cyl(0.05, 0.05, w, wood, 0, DECK + y, -3.0, 0, Math.PI / 2));
  const sails = [];
  const addSail = (geo, x, y, z, ry = 0) => { const s = new THREE.Mesh(geo, sailM); s.position.set(x, y, z); s.rotation.y = ry; s.castShadow = true; ship.add(s); sails.push(s); return s; };
  addSail(sailGeo(5.0, 2.2, 0.5), 0, DECK + 7.6, -3.08);            // fore topsail (set)
  addSail(sailGeo(4.0, 1.6, 0.35), 0, DECK + 9.7, -3.08);           // topgallant (set)
  const torn = addSail(sailGeo(5.6, 1.0, 0.2), 0, DECK + 4.6, -3.08); torn.rotation.z = 0.12;   // lower sail half-furled, hanging loose
  addSail(sailGeo(3.8, 7.2, 0.45), 0.05, DECK + 5.2, 3.7, Math.PI / 2 - 0.25);   // main fore-and-aft sail
  const jib = addSail(sailGeo(3.4, 5.2, 0.3, 1), 0.02, DECK + 4.2, -6.9, Math.PI / 2 - 0.1); jib.rotation.z = -0.32;
  // rigging lines
  const rig = []; [[0, 12.9, -3, 0, 2.8, -10.6], [0, 13.2, 1.8, 0, 12.9, -3], [0, 13.2, 1.8, 0, 1.3, 6.3], [1.5, 1.3, -3.2, 0, 12.6, -3.0], [-1.5, 1.3, -3.2, 0, 12.6, -3.0], [1.6, 1.3, 1.6, 0, 13, 1.8], [-1.6, 1.3, 1.6, 0, 13, 1.8]].forEach((a) => rig.push(...a));
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rig, 3)); ship.add(new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#5E5446' })));
  // deck things: main hatch, the stowed lifeboat, the wheel, a cabin, rails
  const hatch = box(1.5, 0.22, 1.7, wood, 0, DECK + 0.1, -0.6); ship.add(hatch);
  const chocks = [box(0.18, 0.2, 0.3, std('#4A3828'), -0.9, DECK + 0.3, -0.6), box(0.18, 0.2, 0.3, std('#4A3828'), 0.9, DECK + 0.3, -0.6)]; chocks.forEach((c) => ship.add(c));
  const yawl = rowBoat(0); yawl.rotation.set(Math.PI, Math.PI / 2, 0); yawl.position.set(0, DECK + 0.62, -0.6); ship.add(yawl);
  ship.add(box(2.0, 1.0, 2.2, std('#41342A', 0.8), 0, DECK + 0.5, 4.2));   // after cabin
  const wheel = new THREE.Group(); wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 28), wood));
  for (let i = 0; i < 4; i++) { const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), wood); sk.rotation.z = i * Math.PI / 4; wheel.add(sk); }
  wheel.position.set(0, DECK + 1.15, 5.8); ship.add(wheel); ship.add(box(0.12, 0.8, 0.12, wood, 0, DECK + 0.4, 5.86));
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const z = -4.8 + i * 1.3, w = 1.55 * Math.min(1, Math.pow(Math.min(1, (z / 13 + 0.5) / 0.38), 0.6)); ship.add(box(0.07, 0.55, 0.07, wood, s * w, DECK + 0.27, z)); }
  for (const s of [-1, 1]) ship.add(box(0.08, 0.06, 11.4, wood, s * 1.55, DECK + 0.55, 0.9));
  const name = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.38), (() => { const tx = nameTex('MARY CELESTE'); return new THREE.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.8 }); })()); name.position.set(0, DECK - 0.35, 6.52); ship.add(name);
  // lantern (hangs on the mainmast; the deck shots' one warm light)
  const lantern = new THREE.Group(); const lb = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), new THREE.MeshBasicMaterial({ color: '#FFD58A' })); lantern.add(lb);
  const ll = new THREE.PointLight('#F4C67A', 7, 9, 1.6); lantern.add(ll); lantern.position.set(0.2, DECK + 2.2, 1.6); ship.add(lantern);
  // the lifeboat out on the water
  const boat = rowBoat(10); boat.visible = false; scene.add(boat);
  const pos = seaG.attributes.position;
  return {
    scene, ship, yawl, sails, boat, DECK,
    update(t, o = {}) {
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; pos.setY(i, waveH(x, z, t)); }
      pos.needsUpdate = true; seaG.computeVertexNormals();
      const sz = o.shipZ || 0; ship.position.set(0, waveH(0, sz, t) * 0.7 - 0.05, sz); ship.rotation.set(Math.sin(t * 0.55) * 0.025, 0, Math.sin(t * 0.7 + 0.4) * 0.05);
      sails.forEach((s, i) => (s.scale.z = 1 + 0.25 * Math.sin(t * 1.6 + i)));
      yawl.visible = !!o.lifeboat; lantern.visible = !!o.lantern; ll.intensity = o.lantern ? 7 * (0.9 + 0.1 * Math.sin(t * 9)) : 0;
      lantern.rotation.z = Math.sin(t * 1.3) * 0.12; moonL.intensity = o.moon ?? 1.3;
      boat.visible = !!o.boat; if (o.boat) { boat.position.set(o.boat.x, waveH(o.boat.x, o.boat.z, t) * 0.8 + 0.05, o.boat.z); boat.rotation.set(Math.sin(t * 1.1) * 0.05, o.boat.ry || 0, Math.sin(t * 0.9) * 0.08); }
    },
  };
}
/** the cargo hold: rows of barrels standing in dark water, one hanging lantern, a hand pump in pieces.
 * update(t, { water }) */
export function shipHold() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#040405'); scene.fog = new THREE.Fog('#040405', 3, 13);
  const wall = std('#2E241C', 0.9, { side: THREE.BackSide }); const room = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.6, 14), wall); room.position.set(0, 1.3, -5); room.receiveShadow = true; scene.add(room);
  for (let i = 0; i < 8; i++) scene.add(box(4.6, 0.16, 0.18, std('#20180F'), 0, 2.5, 1 - i * 1.6));
  const bc = document.createElement('canvas'); bc.width = 8; bc.height = 128; const g = bc.getContext('2d'); g.fillStyle = '#6A4A2C'; g.fillRect(0, 0, 8, 128);
  g.fillStyle = '#1E1A16'; [10, 34, 90, 114].forEach((y) => g.fillRect(0, y, 8, 7)); const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const prof = []; for (let i = 0; i <= 12; i++) { const v = i / 12; prof.push(new THREE.Vector2(0.27 + 0.06 * Math.sin(Math.PI * v), v * 0.82)); }
  const bG = new THREE.LatheGeometry(prof, 20); const lid = new THREE.CircleGeometry(0.27, 20); lid.rotateX(-Math.PI / 2); lid.translate(0, 0.82, 0);
  const bM = std('#ffffff', 0.85, { map: bt }), lidM = std('#4E3722', 0.9);
  const spots = []; for (let r = 0; r < 14; r++) for (let c = 0; c < 6; c++) for (let l = 0; l < 2; l++) { if (Math.abs(c - 2.5) < 1 && r < 3) continue; spots.push([-1.9 + c * 0.66 + (l ? 0.33 : 0), l * 0.84, -0.8 - r * 0.62 - (l ? 0.31 : 0)]); }
  const IM = new THREE.InstancedMesh(bG, bM, spots.length), IL = new THREE.InstancedMesh(lid, lidM, spots.length), mm = new THREE.Matrix4();
  spots.forEach((s, i) => { mm.makeRotationY(i * 1.7).setPosition(...s); IM.setMatrixAt(i, mm); IL.setMatrixAt(i, mm); }); IM.castShadow = IM.receiveShadow = true; IL.receiveShadow = true; scene.add(IM, IL);
  const waterG = new THREE.PlaneGeometry(4.6, 14, 40, 60); waterG.rotateX(-Math.PI / 2); const water = new THREE.Mesh(waterG, std('#0A1620', 0.08, { metalness: 0.2, transparent: true, opacity: 0.88 })); water.position.set(0, 0.3, -5); scene.add(water);
  const wb = Float32Array.from(waterG.attributes.position.array);
  // the pump: an upright barrel pipe with its parts lying beside it
  const pm = std('#4C4F55', 0.5, { metalness: 0.6 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.0, 16), pm); pipe.position.set(-0.25, 1.0, -1.3); pipe.castShadow = true; scene.add(pipe);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), pm); handle.rotation.z = 1.2; handle.position.set(-0.55, 0.4, -0.7); scene.add(handle);
  const plunger = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.4, 14), pm); plunger.rotation.x = Math.PI / 2; plunger.rotation.z = 0.6; plunger.position.set(0.15, 0.38, -0.75); scene.add(plunger);
  const s = new THREE.SpotLight('#F6DDAE', 22, 9, 0.9, 0.55, 1.3); s.position.set(0, 2.35, -1.8); s.target.position.set(0, 0, -2.6); s.castShadow = true; s.shadow.mapSize.set(1024, 1024); s.shadow.bias = -0.0004; scene.add(s, s.target);
  const lampM = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.16), new THREE.MeshBasicMaterial({ color: '#FFD58A' })); lampM.position.set(0, 2.3, -1.8); scene.add(lampM);
  const cone = lightCone(2.0, 1.0, '#F1D9A6', 0.09); cone.position.set(0, 2.3, -1.8); scene.add(cone);
  scene.add(new THREE.HemisphereLight('#3A3026', '#000000', 0.35));
  const wp = waterG.attributes.position;
  return {
    scene, update(t, o = {}) {
      for (let i = 0; i < wp.count; i++) { const x = wb[i * 3], z = wb[i * 3 + 2]; wp.setY(i, 0.03 * Math.sin(1.4 * x + 1.7 * t) + 0.025 * Math.sin(1.1 * z - 1.3 * t)); }
      wp.needsUpdate = true; waterG.computeVertexNormals(); water.position.y = o.water ?? 0.3; water.rotation.z = Math.sin(t * 0.8) * 0.02;
      const sw = Math.sin(t * 1.2) * 0.12; s.position.x = lampM.position.x = cone.position.x = Math.sin(sw) * 0.3;
    },
  };
}
