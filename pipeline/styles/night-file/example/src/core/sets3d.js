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

// ═════════════════════════ BEACH AT DAWN (Somerton Man, 2026-12-08) ═════════════════════════
/** gentle wave height for a calm morning sea */
export const calmWave = (x, z, t) => 0.06 * Math.sin(0.5 * x + 0.9 * t) + 0.05 * Math.sin(0.37 * z - 1.1 * t + 1.3) + 0.025 * Math.sin(1.3 * (x + z) + 1.7 * t);
/** big sky dome: a vertical gradient (horizon → zenith), no fog. cols = [horizon, mid, zenith] */
export function skyDome(cols = ['#F6C49A', '#D9A6B4', '#5F8DBA'], r = 100) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: new THREE.Color(cols[0]) }, b: { value: new THREE.Color(cols[1]) }, c: { value: new THREE.Color(cols[2]) } },
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 a, b, c; varying vec3 vP; void main(){ float y = max(vP.y, 0.0); vec3 col = mix(a, b, smoothstep(0.0, 0.18, y)); col = mix(col, c, smoothstep(0.18, 0.6, y)); gl_FragColor = vec4(col, 1.0); }' });
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), m); s.renderOrder = -1; return s;
}
/** a dawn beach with a long concrete seawall (along x at z = WALL, land side +z) and a calm sea toward -z.
 * The man (subject, glowing red) sits on the sand with his back to the wall at x = 0. Returns { scene, man, WALL, update(t, o) }
 * o = { man: 0..1 visible (fade), note: 0..1 the glowing scrap peeking from his pocket, sun } */
export function beachDawn(Human, subjectMat) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#E9C3A8', 18, 70); scene.add(skyDome());
  const WALL = 2.2;
  // sand: soft dunes + ripples (vertex noise), warm
  const sg = new THREE.PlaneGeometry(80, 40, 160, 80); sg.rotateX(-Math.PI / 2); const sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), z = sp.getZ(i); sp.setY(i, 0.04 * Math.sin(x * 1.7 + z * 0.6) + 0.025 * Math.sin(x * 4.1 - z * 3.3) + Math.max(0, z - 1) * 0.04 - Math.max(0, -8 - z) * 0.08); }
  sg.computeVertexNormals(); const sand = new THREE.Mesh(sg, std('#D8BE95', 1.0)); sand.position.z = 0; sand.receiveShadow = true; scene.add(sand);
  // wet sand strip + sea
  const wet = new THREE.Mesh(new THREE.PlaneGeometry(80, 3), std('#A98F6C', 0.45)); wet.rotation.x = -Math.PI / 2; wet.position.set(0, 0.005, -7.5); wet.receiveShadow = true; scene.add(wet);
  const seaG = new THREE.PlaneGeometry(200, 120, 120, 60); seaG.rotateX(-Math.PI / 2); const base = Float32Array.from(seaG.attributes.position.array);
  const sea = new THREE.Mesh(seaG, std('#4C8098', 0.28, { metalness: 0.1 })); sea.position.set(0, -0.05, -71); scene.add(sea);
  const foam = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.5), new THREE.MeshStandardMaterial({ color: '#F4EFE6', roughness: 0.9, transparent: true, opacity: 0.85 })); foam.rotation.x = -Math.PI / 2; foam.position.set(0, -0.02, -9.6); scene.add(foam);
  // pebbles + shells (instanced detail on the sand)
  const pg = new THREE.SphereGeometry(1, 8, 6), pm = std('#9C8B74', 0.9), N = 900, peb = new THREE.InstancedMesh(pg, pm, N), dm = new THREE.Object3D();
  for (let i = 0; i < N; i++) { const r = (k) => Math.abs(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1; dm.position.set((r(1) - 0.5) * 30, 0.02, WALL - 0.4 - r(2) * 10); const s = 0.015 + r(3) * 0.03; dm.scale.set(s * (1 + r(4)), s * 0.5, s); dm.rotation.y = r(5) * 6; dm.updateMatrix(); peb.setMatrixAt(i, dm.matrix); peb.setColorAt(i, new THREE.Color().setHSL(0.08, 0.15 + r(6) * 0.2, 0.45 + r(7) * 0.35)); }
  peb.castShadow = true; peb.receiveShadow = true; scene.add(peb);
  // the seawall: concrete panels with seams, a cap, steps, a rail
  const conc = std('#BDB4A3', 0.95), seam = std('#8E8676', 0.9), capM = std('#CFC7B6', 0.85);
  scene.add(box(60, 2.0, 0.7, conc, 0, 1.0, WALL + 0.35), box(60, 0.18, 0.95, capM, 0, 2.08, WALL + 0.3));
  for (let i = -30; i <= 30; i += 1.6) scene.add(box(0.05, 1.95, 0.04, seam, i, 0.98, WALL - 0.01));
  for (let k = 0; k < 6; k++) scene.add(box(1.4, 0.33 * (k + 1), 0.35, capM, 5.2, 0.165 * (k + 1), WALL - 0.17 - (5 - k) * 0.35 + 0.0));
  const rail = std('#5C6470', 0.5, { metalness: 0.6 }); scene.add(box(60, 0.05, 0.05, rail, 0, 2.95, WALL + 0.5)); for (let i = -30; i <= 30; i += 2) scene.add(box(0.05, 0.9, 0.05, rail, i, 2.55, WALL + 0.5));
  // a few things on the promenade behind the wall (lamp posts, a bench) for depth
  for (const x of [-9, -1.5, 7]) { scene.add(box(0.1, 3.2, 0.1, rail, x, 3.7, WALL + 1.6)); const lb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshStandardMaterial({ color: '#FFE7B8', emissive: '#FFD98C', emissiveIntensity: 1.2 })); lb.position.set(x, 5.35, WALL + 1.6); scene.add(lb); }
  const land = new THREE.Mesh(new THREE.PlaneGeometry(80, 30), std('#9FA37F', 1)); land.rotation.x = -Math.PI / 2; land.position.set(0, 2.1, WALL + 15.6); scene.add(land);
  // light: low warm morning key from behind the land side, cool sky fill, soft bounce
  const sun = new THREE.DirectionalLight('#FFD2A1', 3.4); sun.position.set(-6, 7, 9); sun.target.position.set(0, 0, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 }); sun.shadow.camera.updateProjectionMatrix(); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#BFD3F0', '#C9A57E', 1.25));
  const fill = new THREE.DirectionalLight('#AFC6FF', 0.9); fill.position.set(5, 3, -8); scene.add(fill);
  // the man: sitting on the sand, back against the wall, legs out toward the sea, head tipped
  const man = new Human({ face: false }); const red = new THREE.MeshStandardMaterial({ color: '#C42A20', emissive: '#E4322B', emissiveIntensity: 0.5, roughness: 0.45 }); man.setAllMaterial(red); scene.add(man.group);
  man.group.position.set(0, 0.16 - 0.93, WALL - 0.42); man.group.rotation.y = Math.PI;
  man.pose({ spine: [-14, 0, 0], head: [16, 0, 9], hipL: [86, 0, 6], hipR: [84, 0, 4], knL: 8, knR: 18, shL: [8, 0, 14], shR: [6, 0, 12], elL: 22, elR: 18 });
  // the note: a tiny glowing cream scrap peeking from his right trouser pocket
  const note = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.07, 12), new THREE.MeshStandardMaterial({ color: '#FFF4D6', emissive: '#FFE9B0', emissiveIntensity: 2.4 }));
  scene.add(note);
  const nAt = new THREE.Vector3();
  const pos = seaG.attributes.position;
  return {
    scene, man, WALL, note,
    /** world position of the trouser pocket (for cameras and 2D marks) */
    pocket() { man.leg.R.hip.updateMatrixWorld(true); return man.leg.R.hip.localToWorld(nAt.set(0.088, -0.13, 0.02)).clone(); },
    update(t, o = {}) {
      for (let i = 0; i < pos.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; pos.setY(i, calmWave(x, z, t)); }
      pos.needsUpdate = true; seaG.computeVertexNormals();
      foam.position.z = -9.6 + 0.4 * Math.sin(t * 0.8); foam.material.opacity = 0.55 + 0.3 * Math.sin(t * 0.8 + 1);
      man.group.visible = (o.man ?? 1) > 0.01; red.emissiveIntensity = 0.5 * (o.man ?? 1) * (1 + 0.1 * Math.sin(t * 2.2)); red.opacity = o.man ?? 1; red.transparent = (o.man ?? 1) < 0.99;
      man.pose({ spine: [-14 + Math.sin(t * 0.6) * 0.6, 0, 0], head: [16, 0, 9], hipL: [86, 0, 6], hipR: [84, 0, 4], knL: 8, knR: 18, shL: [8, 0, 14], shR: [6, 0, 12], elL: 22, elR: 18 });
      note.visible = (o.note ?? 0) > 0.01; if (note.visible) { note.position.copy(this.pocket()); note.rotation.set(0.4, 0, 1.2); note.material.emissiveIntensity = 2.4 * o.note; }
      sun.intensity = 3.4 * (o.sun ?? 1);
    },
  };
}
