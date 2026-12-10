// Deep Dive sky kit (added 2026-12-10, earliest-sunset): outdoor + space sets for sun/sky/season topics.
//   duskStreet(E)  winter street at sunset/dawn, sun at the end of the street. .update({ sun, dusk, lamps, dawn })
//   space(E)       sun + tilted Earth (procedural continents, atmosphere, city pin) + oval orbit + stars.
//                  .earthAt(a) puts Earth on the orbit, .spin(deg) turns it, .tilt(k) 0..1 of 23.4 deg
//   clock3d()      chunky wall clock: .set(hours) moves the hands (12 h dial), .group
//   2D: dayBar(x, y, w, rise, set, o) a 24 h strip (night navy, daylight gold) · calendar(x, y, sc, marks, o)
import * as THREE from 'three';
import { noise3 } from './sdf.js';
import { lightRig } from './engine.js';
import { ctx, clamp } from './lib.js';

const std = (color, rough = 0.7, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
function canvasTex(w, h, draw, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; }
function glowSprite(col, size) {
  const t = canvasTex(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 0, 128, 128, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); return s;
}

// ═════════════════════════ DUSK STREET (sun sets at the far end of the street, -z) ═════════════════════════
export function duskStreet(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.2;
  // sky dome: gradient that warms toward the sun
  const skyU = { uSun: { value: new THREE.Vector3(0, 0.05, -1) }, uTop: { value: new THREE.Color('#3E63B8') }, uHor: { value: new THREE.Color('#FF9A5C') }, uGlow: { value: new THREE.Color('#FFC070') }, uGlowK: { value: 1 } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uSun, uTop, uHor, uGlow; uniform float uGlowK; varying vec3 vD;
      void main(){ float h = clamp(vD.y, 0.0, 1.0); vec3 c = mix(uHor, uTop, pow(h, 0.55));
        float s = max(dot(normalize(vD), normalize(uSun)), 0.0); c += uGlow * (pow(s, 8.0) * 0.35 + pow(s, 80.0) * 0.5) * uGlowK;
        gl_FragColor = vec4(c, 1.0); }` }));
  scene.add(sky); scene.fog = new THREE.Fog('#E08A68', 22, 70);
  // street + sidewalks + snowy lawns
  const asphalt = canvasTex(256, 1024, (g, w, h) => { g.fillStyle = '#4A4E58'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${200 * Math.random()},${200 * Math.random()},${210 * Math.random()},0.06)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } g.fillStyle = '#F2D27A'; for (let y = 0; y < h; y += 128) g.fillRect(w / 2 - 5, y, 10, 70); }, [1, 8]);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 80), std('#ffffff', 0.85, { map: asphalt })); road.rotation.x = -Math.PI / 2; road.position.z = -30; road.receiveShadow = true; scene.add(road);
  for (const s of [-1, 1]) {
    const walk = sh(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 80), std('#B9B3AA', 0.8))); walk.position.set(s * 3.3, 0.06, -30); scene.add(walk);
    const lawn = sh(new THREE.Mesh(new THREE.BoxGeometry(14, 0.1, 80), std('#CFD8E4', 0.95))); lawn.position.set(s * 11.1, 0.05, -30); scene.add(lawn);
  }
  // houses: rows on both sides with lit windows, pitched roofs, chimneys
  const bodyCols = ['#C8553D', '#E9C46A', '#6C9A8B', '#F4F1DE', '#8AA1C9', '#D98E6A', '#B5838D'], roofCols = ['#3D2C3E', '#5A3B2E', '#2E3A4A'];
  const winM = new THREE.MeshStandardMaterial({ color: '#2A1E12', emissive: new THREE.Color('#FFB85C'), emissiveIntensity: 1.6 });
  const houses = [];
  for (let side of [-1, 1]) for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(), k = i * 7 + (side > 0 ? 3 : 0), w = 3.4 + (k % 3) * 0.5, h = 2.6 + (k % 2) * 1.2, d = 3.2;
    const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(bodyCols[k % bodyCols.length], 0.8))); b.position.y = h / 2; g.add(b);
    const tri = new THREE.Shape([new THREE.Vector2(-d / 2 - 0.25, 0), new THREE.Vector2(d / 2 + 0.25, 0), new THREE.Vector2(0, 1.25 + (k % 2) * 0.2)]);
    const rg = new THREE.ExtrudeGeometry(tri, { depth: w + 0.3, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.3) / 2); rg.rotateY(Math.PI / 2);
    const gable = sh(new THREE.Mesh(rg, std(roofCols[k % 3], 0.7))); gable.position.y = h; g.add(gable);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.32, 0.08, 0.5), std('#FFFFFF', 0.9)); ridge.position.y = h + 1.22 + (k % 2) * 0.2; g.add(ridge);
    const ch = sh(new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.0, 0.4), std('#7A4A3A', 0.8))); ch.position.set(w * 0.25, h + 0.7, 0.3); g.add(ch);
    const snow = sh(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.46), std('#FFFFFF', 0.9))); snow.position.set(w * 0.25, h + 1.22, 0.3); g.add(snow);
    for (let wy = 0; wy < (h > 3 ? 2 : 1); wy++) for (let wx = -1; wx <= 1; wx += 2) {
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.05), winM); win.position.set(wx * w * 0.24, 0.95 + wy * 1.25, d / 2 + 0.02); g.add(win);
      const fr = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.08, 0.08), std('#FFFFFF', 0.5)); fr.position.set(wx * w * 0.24, 0.55 + wy * 1.25, d / 2 + 0.05); g.add(fr);
    }
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.06), std('#3B2A20', 0.6)); door.position.set(0, 0.55, d / 2 + 0.02); g.add(door);
    g.position.set(0, 0, -2 - i * 4.6); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; g.position.x = side * (5.9 + d / 2);
    scene.add(g); houses.push(g);
  }
  // snowy pine trees + bare-ish shrubs between houses
  const pineM = std('#2F5D50', 0.8), snowM = std('#FFFFFF', 0.85), trunkM = std('#5B3A29', 0.9);
  for (let side of [-1, 1]) for (let i = 0; i < 8; i++) {
    const g = new THREE.Group(), s = 0.8 + ((i * 3 + (side > 0 ? 1 : 0)) % 3) * 0.25;
    const tr = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 8), trunkM)); tr.position.y = 0.25; g.add(tr);
    for (let k = 0; k < 3; k++) { const c = sh(new THREE.Mesh(new THREE.ConeGeometry(0.75 - k * 0.18, 0.9, 10), pineM)); c.position.y = 0.75 + k * 0.5; g.add(c); const sc = new THREE.Mesh(new THREE.ConeGeometry(0.42 - k * 0.1, 0.32, 10), snowM); sc.position.y = 1.08 + k * 0.5; g.add(sc); }
    g.scale.setScalar(s); g.position.set(side * 4.5, 0.1, -4.3 - i * 4.6); scene.add(g);
  }
  // street lamps (bulbs glow when lamps > 0)
  const bulbM = new THREE.MeshStandardMaterial({ color: '#FFF2D0', emissive: new THREE.Color('#FFD27A'), emissiveIntensity: 0 }), poleM = std('#2B2F3A', 0.5, { metalness: 0.6 });
  const lampLights = [];
  for (let side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const z = -1 - i * 9.2 - (side > 0 ? 4.6 : 0), x = side * 2.75;
    const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.6, 10), poleM)); p.position.set(x, 1.8, z); scene.add(p);
    const arm = sh(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), poleM)); arm.position.set(x - side * 0.28, 3.55, z); scene.add(arm);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), bulbM); b.position.set(x - side * 0.55, 3.45, z); scene.add(b);
    if (i < 2) { const pl = new THREE.PointLight('#FFC27A', 0, 7, 1.5); pl.position.copy(b.position); scene.add(pl); lampLights.push(pl); }
  }
  // the sun: a disc + glow at the end of the street
  const sunM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF9A3C').multiplyScalar(1.5), fog: false });
  const sun = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 16), sunM); scene.add(sun);
  const halo = glowSprite('#FF9A50', 11); halo.material.fog = false; scene.add(halo);
  const L = lightRig(scene, { key: '#FFB27A', keyI: 2.6, keyPos: [0, 2, -12], target: [0, 0.8, 0], rimCol: '#9DB8FF', rimI: 1.0, sky: '#9DB4E8', ground: '#E6C3A0', hemiI: 0.8, shadowBox: 5 });
  const hemi = L.group.children.find((c) => c.isHemisphereLight);
  const fill = new THREE.DirectionalLight('#FFE4CC', 0.9); fill.position.set(2, 3, 6); scene.add(fill);
  const DUSK = { top: new THREE.Color('#3E63B8'), hor: new THREE.Color('#FF9A5C'), fog: new THREE.Color('#E08A68') };
  const DAWN = { top: new THREE.Color('#1A2A5E'), hor: new THREE.Color('#5E6FB0'), fog: new THREE.Color('#4E5C92') };
  const tmp = new THREE.Color();
  return { scene, lights: L, sun, houses,
    /** sun: altitude (-0.1 below .. 0.4 high) · dawn: 0 dusk colours .. 1 cold blue morning · lamps 0..1 */
    update({ sun: alt = 0.06, dawn = 0, lamps = 0, x = 0 } = {}) {
      const p = new THREE.Vector3(x, alt * 40 + 0.2, -45); sun.position.copy(p); halo.position.copy(p); sun.visible = halo.visible = dawn < 0.5;
      halo.material.opacity = 0.55 * clamp((alt + 0.06) * 8) * (1 - dawn);
      skyU.uSun.value.copy(p).normalize(); skyU.uGlowK.value = clamp((alt + 0.08) * 6) * (1 - dawn);
      skyU.uTop.value.copy(DUSK.top).lerp(DAWN.top, dawn); skyU.uHor.value.copy(DUSK.hor).lerp(DAWN.hor, dawn); scene.fog.color.copy(DUSK.fog).lerp(DAWN.fog, dawn);
      L.key.position.set(x * 0.3, Math.max(0.6, alt * 12 + 1.2), -12); L.key.intensity = 2.6 * (1 - dawn * 0.8); L.key.color.copy(tmp.set('#FFB27A')).lerp(new THREE.Color('#9FB4FF'), dawn);
      fill.intensity = 0.9 - dawn * 0.2; hemi.intensity = 0.8 - dawn * 0.15; hemi.color.set(dawn > 0.5 ? '#6E86D0' : '#9DB4E8'); fill.color.set(dawn > 0.5 ? '#B8C6FF' : '#FFE4CC');
      bulbM.emissiveIntensity = lamps * 3; lampLights.forEach((l) => (l.intensity = lamps * 6));
      winM.emissiveIntensity = 1.2 + lamps * 1.2;
    } };
}

// ═════════════════════════ SPACE (sun, tilted Earth, oval orbit) ═════════════════════════
export function space(E, o = {}) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#070B1C');
  // stars
  const N = 1400, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = 70, s = Math.sqrt(1 - u * u); pos.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#DDE6FF', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0.85 })));
  // sun
  const sunR = o.sunR ?? 2.2;
  const sgeo = new THREE.SphereGeometry(sunR, 96, 48), SPp = sgeo.attributes.position, scol = new Float32Array(SPp.count * 3), sc1 = new THREE.Color('#FFD36A'), sc2 = new THREE.Color('#F0641E'), scc = new THREE.Color();
  for (let i = 0; i < SPp.count; i++) { const x = SPp.getX(i) / sunR, y = SPp.getY(i) / sunR, z = SPp.getZ(i) / sunR; const n = noise3(x * 6, y * 6, z * 6) * 0.6 + noise3(x * 14 + 3, y * 14, z * 14) * 0.4; scc.copy(sc2).lerp(sc1, clamp(0.5 + n * 1.4)); scol.set([scc.r * 1.25, scc.g * 1.25, scc.b * 1.25], i * 3); }
  sgeo.setAttribute('color', new THREE.BufferAttribute(scol, 3));
  const sun = new THREE.Mesh(sgeo, new THREE.MeshBasicMaterial({ vertexColors: true })); scene.add(sun);
  // surface flicker: a slightly bigger noisy shell
  const halo = glowSprite('#FF8A30', sunR * 6); halo.material.opacity = 0.5; scene.add(halo); const halo2 = glowSprite('#FFC060', sunR * 2.8); halo2.material.opacity = 0.45; scene.add(halo2);
  const light = new THREE.PointLight('#FFF1DC', 3.2, 0, 0); scene.add(light);
  scene.add(new THREE.HemisphereLight('#6F86C8', '#1A1F33', 0.55));
  // earth: vertex-coloured continents from noise
  const geo = new THREE.SphereGeometry(1, 160, 96), P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  const ocean = new THREE.Color('#2585D6'), deep = new THREE.Color('#1666B4'), land = new THREE.Color('#5FA352'), dry = new THREE.Color('#C9B37A'), ice = new THREE.Color('#F4F8FF');
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const n = noise3(x * 1.6 + 3, y * 1.6, z * 1.6) * 0.65 + noise3(x * 4 + 9, y * 4, z * 4) * 0.25 + noise3(x * 9, y * 9 + 4, z * 9) * 0.1;
    if (Math.abs(y) > 0.88) c.copy(ice);
    else if (n > 0.04) c.copy(land).lerp(dry, clamp((n - 0.12) * 4) * (1 - Math.abs(y)));
    else c.copy(deep).lerp(ocean, clamp((n + 0.25) * 3));
    col.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const earthM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0 });
  const tiltG = new THREE.Group(), spinG = new THREE.Group(); scene.add(tiltG); tiltG.add(spinG);
  const earth = new THREE.Mesh(geo, earthM); spinG.add(earth);
  // clouds
  const cg = new THREE.SphereGeometry(1.015, 96, 48), CP = cg.attributes.position, ca = new Float32Array(CP.count * 4);
  for (let i = 0; i < CP.count; i++) { const x = CP.getX(i), y = CP.getY(i), z = CP.getZ(i); const n = noise3(x * 3 + 20, y * 5, z * 3); ca.set([1, 1, 1, clamp((n - 0.1) * 3) * 0.85], i * 4); }
  cg.setAttribute('color', new THREE.BufferAttribute(ca, 4));
  const clouds = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 1, depthWrite: false })); spinG.add(clouds);
  // atmosphere rim
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.06, 64, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.0); gl_FragColor = vec4(vec3(0.35,0.65,1.0) * f * 1.6, f); }' }));
  tiltG.add(atm);
  // axis rod
  const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.0, 8), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.9 })); tiltG.add(axis); axis.visible = false;
  // city pin (≈ New York, lat 40.7 N); sits on the spinning earth
  const pin = new THREE.Group(), lat = THREE.MathUtils.degToRad(40.7);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshStandardMaterial({ color: '#FF3B3B', emissive: '#FF2020', emissiveIntensity: 0.8 }));
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 8), std('#FFFFFF', 0.4)); stem.position.y = -0.09; head.position.y = 0.02; pin.add(stem, head);
  const pinHolder = new THREE.Group(); spinG.add(pinHolder); pin.position.set(0, 1.12, 0); pinHolder.add(pin); pinHolder.rotation.x = -(Math.PI / 2 - lat);
  // orbit ellipse (exaggerated)
  const ecc = o.ecc ?? 0.38, A = o.orbitA ?? 9, B = A * Math.sqrt(1 - ecc * ecc), F = A * ecc;
  const op = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * Math.PI * 2; op.push(new THREE.Vector3(Math.cos(a) * A - F, 0, Math.sin(a) * B)); }
  const orbit = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(op.slice(0, -1), true), 256, 0.07, 6, true), new THREE.MeshBasicMaterial({ color: '#BFD3FF', transparent: true, opacity: 0.7 })); scene.add(orbit); orbit.visible = false;
  const earthPos = new THREE.Vector3();
  const api = { scene, sun, earth: tiltG, spinG, pin, axis, orbit, clouds,
    /** a = orbit angle in radians (0 = closest to the sun, on +x... the sun is at the left focus) */
    earthAt(a) { earthPos.set(Math.cos(a) * A - F, 0, Math.sin(a) * B); tiltG.position.copy(earthPos); return earthPos; },
    placeEarth(v) { tiltG.position.copy(v); return v; },
    spin(deg) { spinG.rotation.y = THREE.MathUtils.degToRad(deg); },
    tilt(k) { tiltG.rotation.z = -THREE.MathUtils.degToRad(23.4) * k; },
    // the sun sits at a focus of the ellipse
    sunAt(v) { sun.position.copy(v); halo.position.copy(v); halo2.position.copy(v); light.position.copy(v); },
    update(t) { const s = 1 + 0.03 * Math.sin(t * 3.1); halo.scale.setScalar(sunR * 6 * s); sun.rotation.y = t * 0.05; clouds.rotation.y = t * 0.05; },
  };
  api.sunAt(new THREE.Vector3(0, 0, 0)); // the sun sits at the origin = a focus of the ellipse (centre at -F)
  return api;
}

// ═════════════════════════ CLOCK ═════════════════════════
export function clock3d() {
  const g = new THREE.Group();
  const face = canvasTex(1024, 1024, (c, w, h) => {
    c.fillStyle = '#FFF8EC'; c.beginPath(); c.arc(512, 512, 512, 0, 7); c.fill();
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0; c.save(); c.translate(512, 512); c.rotate(a); c.fillStyle = '#2A2A33'; c.fillRect(-(big ? 9 : 4), -470, big ? 18 : 8, big ? 62 : 28); c.restore(); }
    c.fillStyle = '#1E1F26'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 512 + Math.sin(a) * 335, 512 - Math.cos(a) * 335); }
  });
  face.wrapS = face.wrapT = THREE.ClampToEdgeWrapping;
  const body = sh(new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.3, 64), new THREE.MeshPhysicalMaterial({ color: '#D9433A', roughness: 0.3, clearcoat: 1 }))); body.rotation.x = Math.PI / 2; g.add(body);
  const rim = sh(new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.09, 20, 80), new THREE.MeshPhysicalMaterial({ color: '#E8584E', roughness: 0.25, clearcoat: 1 }))); rim.position.z = 0.16; g.add(rim);
  const dial = new THREE.Mesh(new THREE.CircleGeometry(1.02, 64), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6 })); dial.position.z = 0.152; g.add(dial);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(1.03, 64), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.08, roughness: 0.05, clearcoat: 1 })); glass.position.z = 0.22; g.add(glass);
  const handM = std('#1E1F26', 0.4, { metalness: 0.3 });
  const mk = (len, wid, z) => { const p = new THREE.Group(); const m = sh(new THREE.Mesh(new THREE.BoxGeometry(wid, len, 0.03), handM)); m.position.y = len / 2 - 0.08; p.add(m); p.position.z = z; g.add(p); return p; };
  const hourH = mk(0.62, 0.075, 0.17), minH = mk(0.88, 0.05, 0.185);
  const secH = new THREE.Group(); const sm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.95, 0.02), std('#E23B3B', 0.4)); sm.position.y = 0.38; secH.add(sm); secH.position.z = 0.2; g.add(secH);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 20), std('#E23B3B', 0.3)); cap.rotation.x = Math.PI / 2; cap.position.z = 0.21; g.add(cap);
  // little feet + bells on top for a friendly alarm-clock silhouette
  for (const s of [-1, 1]) { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#E8584E', roughness: 0.25, clearcoat: 1 }))); b.position.set(s * 0.62, 0.98, 0); b.rotation.z = -s * 0.6; g.add(b);
    const f = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.32, 10), std('#2A2A33', 0.4))); f.position.set(s * 0.6, -1.18, 0); f.rotation.z = s * 0.5; g.add(f); }
  return { group: g, set(hours) { hourH.rotation.z = -hours / 12 * Math.PI * 2; minH.rotation.z = -hours * Math.PI * 2; secH.rotation.z = -hours * 60 * Math.PI * 2; } };
}

// ═════════════════════════ 2D: day bar + calendar ═════════════════════════
const fmt = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); const ap = hh >= 12 ? 'PM' : 'AM'; return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${ap}`; };
/** a 24 h strip: night navy, daylight gold from rise to set (hours). o = { k (0..1 pop), label: true, h: height } */
export function dayBar(x, y, w, rise, set, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return; const h = o.h ?? 120; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#121A36'; ctx.beginPath(); ctx.roundRect(0, 0, w, h, h / 2); ctx.fill(); ctx.shadowBlur = 0;
  const x0 = (rise / 24) * w, x1 = (set / 24) * w, gr = ctx.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, '#FF9F45'); gr.addColorStop(0.5, '#FFE27A'); gr.addColorStop(1, '#FF8A3D');
  ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, w, h, h / 2); ctx.clip(); ctx.fillStyle = gr; ctx.fillRect(x0, 0, x1 - x0, h); ctx.restore();
  ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.roundRect(0, 0, w, h, h / 2); ctx.stroke();
  // sun icons at both ends
  for (const [px, c] of [[x0, o.riseCol || '#FFFFFF'], [x1, o.setCol || '#FFFFFF']]) { ctx.beginPath(); ctx.arc(px, h / 2, h * 0.36, 0, 7); ctx.fillStyle = '#FFC93C'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = c === '#FFFFFF' ? '#111' : c; ctx.stroke(); }
  if (o.label !== false) { ctx.font = '900 60px Inter'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (const [px, t, c] of [[x0, o.riseText ?? fmt(rise), o.riseCol], [x1, o.setText ?? fmt(set), o.setCol]]) { ctx.lineWidth = 12; ctx.strokeStyle = '#111'; ctx.strokeText(t, px, -44); ctx.fillStyle = c || '#FFFFFF'; ctx.fillText(t, px, -44); }
    if (o.sub) { ctx.font = '800 44px Inter'; for (const [px, t] of [[x0, 'SUNRISE'], [x1, 'SUNSET']]) { ctx.lineWidth = 8; ctx.strokeStyle = '#111'; ctx.strokeText(t, px, h + 52); ctx.fillStyle = '#E8ECF5'; ctx.fillText(t, px, h + 60); } } }
  ctx.restore();
}
/** a December calendar card. marks = { 8: { col, k }, 21: { col, k } } circles days; o = { title, arrow: 0..1 (draws "2 weeks" arrow from a to b), from, to } */
export function calendar(x, y, sc, marks = {}, o = {}) {
  if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const W = 820, H = 700, cw = W / 7, top = 190; ctx.translate(-W / 2, -H / 2);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; ctx.fillStyle = '#FFFDF8'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 46); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#D9433A'; ctx.beginPath(); ctx.roundRect(0, 0, W, 130, [46, 46, 0, 0]); ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 78px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.title || 'DECEMBER', W / 2, 68);
  ctx.lineWidth = 10; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 46); ctx.stroke();
  // Dec 2026 starts on a Tuesday (Sunday-first grid)
  const first = o.firstDow ?? 2, pos = (d) => { const i = d - 1 + first; return [cw * (i % 7) + cw / 2, top + Math.floor(i / 7) * 98]; };
  ctx.font = '800 50px Inter';
  for (let d = 1; d <= 31; d++) { const [px, py] = pos(d); ctx.fillStyle = marks[d] ? '#111' : '#8A8F9C'; ctx.fillText(String(d), px, py); }
  for (const [d, m] of Object.entries(marks)) { const k = clamp(m.k ?? 1); if (k <= 0) continue; const [px, py] = pos(+d); ctx.lineWidth = 11; ctx.strokeStyle = m.col || '#D9433A'; ctx.beginPath(); ctx.arc(px, py, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke(); }
  if ((o.arrow ?? 0) > 0 && o.from && o.to) { const [ax, ay] = pos(o.from), [bx, by] = pos(o.to), k = clamp(o.arrow); const ex = ax + (bx - ax) * k, ey = ay + (by - ay) * k;
    ctx.strokeStyle = '#2B6CC4'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.setLineDash([2, 22]); ctx.beginPath(); ctx.moveTo(ax, ay + 50); ctx.quadraticCurveTo((ax + ex) / 2 + 60, (ay + ey) / 2 + 40, ex, ey + 50); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}
