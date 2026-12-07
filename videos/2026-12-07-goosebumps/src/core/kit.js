// Inside Out engine: the COMPONENT ZOO. Every reusable thing on screen lives here.
// All functions draw immediately with the shared ctx, in 1080x1920 canvas pixels unless a scale is given.
import { ctx, C, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line, fillAll } from './lib.js';

// ═════════════════════════ PROPS ═════════════════════════
/** a piece of gum (pill shape). s = scale (1 = 80x52 px) */
export function gum(x, y, s, rot = 0, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
  rr(-40, -26, 80, 52, 24); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  ell(-14, -11, 14, 6, C.white, -0.3);
  circle(14, 8, 4, '#E2DCD0'); circle(24, -4, 3, '#E2DCD0'); circle(-4, 10, 3, '#E2DCD0');
  ctx.restore();
}

/** the J-shaped stomach (flat, pink, highlight). s = scale; pulse 0..1 swells it */
function stomachPath() {
  ctx.beginPath(); ctx.moveTo(-30, -110);
  ctx.bezierCurveTo(-30, -40, -120, -20, -100, 50);
  ctx.bezierCurveTo(-80, 120, 40, 120, 90, 60);
  ctx.bezierCurveTo(120, 25, 110, -10, 95, -20);
}
export function stomach(x, y, s, pulse = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stomachPath(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92 + pulse * 14; ctx.stroke();
  stomachPath(); ctx.strokeStyle = C.pink; ctx.lineWidth = 80 + pulse * 14; ctx.stroke();
  ctx.save(); ctx.translate(-8, -8); stomachPath(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.7; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
  ctx.restore();
}
/** the stomach's top opening in local units (where the esophagus joins), for a stomach drawn at (x, y, s) */
export const stomachTop = (x, y, s) => [x - 30 * s, y - 110 * s];

/** flat heart icon. beat 0..1 scales it up */
export function heart(x, y, s, beat = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + beat * 0.12), s * (1 + beat * 0.12));
  const p = () => { ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70); };
  p(); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.save(); ctx.translate(-6, -6); ctx.scale(0.92, 0.92); p(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ell(-48, -52, 22, 12, C.pinkLight, -0.6);
  ctx.restore();
}

/** stopwatch. ang = hand angle in radians */
export function stopwatch(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -226, 12, i % 3 === 0 ? 44 : 26, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.rotate(ang); rr(-9, -200, 18, 220, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.watch);
  ctx.restore();
}

/** tear-off calendar card: big number + word under it. Card is 600x680 at s = 1 */
export function calendar(x, y, s, big, small, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-300, -340, 600, 680, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-300, -340, 600, 170, [46, 46, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.stroke();
  for (const bx of [-150, 150]) { rr(bx - 18, -390, 36, 100, 18); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 330px Inter'; ctx.fillText(big, 0, 170);
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(small, 0, 285); ctx.letterSpacing = '0px';
  ctx.restore();
}

// ═════════════════════════ GRAPHICS ═════════════════════════
/** dark rounded label ("GUM BASE"). sc animates the pop */
export function pill(text, x, y, size, bg = C.ink, fg = C.white, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}
/** label with a pointer line down to a target point */
export function tag(text, x, y, tx, ty, size = 60, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(sc); line([[x, y], [tx, ty]], C.ink, 8); ctx.restore();
  pill(text, x, y, size, C.ink, C.white, sc);
}
/** the danger X (red, ink outline). a = alpha */
export function redX(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [w, c] of [[96, C.ink], [72, C.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-230, -230); ctx.lineTo(230, 230); ctx.moveTo(230, -230); ctx.lineTo(-230, 230); ctx.stroke(); }
  ctx.restore();
}
/** flat red arrow pointing along ang (radians). len in px */
export function arrow(x, y, len, ang = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-len / 2, -28); ctx.lineTo(len / 2 - 110, -28); ctx.lineTo(len / 2 - 110, -80); ctx.lineTo(len / 2, 0);
  ctx.lineTo(len / 2 - 110, 80); ctx.lineTo(len / 2 - 110, 28); ctx.lineTo(-len / 2, 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}
/** red warning triangle with "!" */
export function warning(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(140, 110); ctx.lineTo(-140, 110); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 40; ctx.strokeStyle = C.red; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  rr(-14, -60, 28, 110, 14); ctx.fillStyle = C.white; ctx.fill(); circle(0, 82, 17, C.white);
  ctx.restore();
}
/** "enzyme" chomper: pink pac-man. open = mouth angle (rad), flip = face left */
export function chomper(x, y, r, open, flip) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, open, TAU - open); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.stroke(); circle(r * 0.15, -r * 0.5, r * 0.13, C.ink);
  ctx.restore();
}
/** impact burst (yellow rays) */
export function burst(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = 12;
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 30 * s, Math.sin(an) * 30 * s); ctx.lineTo(Math.cos(an) * 80 * s, Math.sin(an) * 80 * s); ctx.stroke(); }
  ctx.restore();
}
/** horizontal speed lines trailing left of (x, y) */
export function speedLines(x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 5; i++) line([[x - 80 - i * 20, y - 60 + i * 30], [x - 260 - i * 40, y - 60 + i * 30]], C.ink, 10); ctx.restore();
}
/** three "shock" strokes around a point (head reaction) */
export function shockLines(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const an of [-2.4, -Math.PI / 2, -0.75]) line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 70), y + Math.sin(an) * (r + 70)]], C.ink, 14);
  ctx.restore();
}

// ═════════════════════════ BACKGROUNDS ═════════════════════════
/** (A) real world: a simple room with a window, framed picture, plant and floor */
export function room() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1560, W + 600, 700);
  rr(600, 230, 360, 440, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(720, 360, 70, 30, C.white); ell(770, 345, 50, 34, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
  rr(110, 330, 200, 150, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(124, 344, 172, 122, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(124, 466); ctx.lineTo(190, 390); ctx.lineTo(240, 440); ctx.lineTo(270, 410); ctx.lineTo(296, 466); ctx.fillStyle = '#E0956B'; ctx.fill();
  for (const [x, y, r] of [[130, 1170, -0.5], [170, 1140, 0], [210, 1170, 0.5], [150, 1110, -0.2], [195, 1105, 0.25]]) ell(x, y, 26, 62, C.leaf, r);
  rr(110, 1200, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}
/** (B) x-ray: navy film with a cyan grid and a sweeping scan line */
export function xray(t) {
  fillAll(C.navy);
  ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.07; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  const sy = ((t * 700) % (H + 400)) - 200;
  ctx.globalAlpha = 0.1; ctx.fillStyle = C.cyan; ctx.fillRect(-300, sy, W + 600, 70);
  ctx.globalAlpha = 0.25; ctx.fillRect(-300, sy + 66, W + 600, 6); ctx.globalAlpha = 1;
}
/** (C) inside the stomach: wobbling pink wall, folds, acid pool (acid = 0..1 strength), rising bubbles */
export function insideStomach(t, acid = 1) {
  fillAll(C.stomachBg);
  for (let i = 0; i < 7; i++) circle(rnd(i) * W + Math.sin(t + i) * 20, rnd(i + 9) * H + Math.cos(t * 0.8 + i) * 20, 120 + rnd(i + 3) * 140, C.stomachBgDark);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.05) {
    const r = 1 + 0.035 * Math.sin(3 * a + t * 2) + 0.02 * Math.sin(5 * a - t * 3);
    const x = 540 + 480 * r * Math.cos(a), y = 880 + 660 * r * Math.sin(a); a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = C.stomachFold; ctx.lineWidth = 20; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y0 = 360 + i * 120; ctx.beginPath(); for (let x = 80; x <= 1000; x += 20) { const y = y0 + Math.sin(x * 0.012 + t * 1.5 + i) * 26; x === 80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  if (acid > 0) {
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1180 + Math.sin(x * 0.015 + t * 3) * 18); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.55 * acid; ctx.fill(); ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) {
      const ph = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 0.85 * (1 - ph) * acid;
      ctx.beginPath(); ctx.arc(120 + rnd(i + 20) * 840 + Math.sin(t * 3 + i) * 12, 1400 - ph * 700, 10 + rnd(i + 5) * 18, 0, TAU);
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// ═════════════════════════ INTESTINE ═════════════════════════
/** serpentine gut path (5 rows) filling the upper screen; returns { pts, at(u) -> [x, y, angle], draw() } */
export function makeGut({ L = 210, R = 870, r = 100, y0 = 320, rows = 5 } = {}) {
  const pts = [];
  for (let y = y0 - 260; y < y0; y += 8) pts.push([L, y]);
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 2 * r, ltr = row % 2 === 0;
    for (let i = 0; i <= 60; i++) pts.push([ltr ? lerp(L, R, i / 60) : lerp(R, L, i / 60), y]);
    if (row < rows - 1) { const cy = y + r; for (let i = 1; i <= 24; i++) { const k = i / 24, a = ltr ? -Math.PI / 2 + k * Math.PI : -Math.PI / 2 - k * Math.PI; pts.push([(ltr ? R : L) + r * Math.cos(a), cy + r * Math.sin(a)]); } }
  }
  const last = pts[pts.length - 1]; for (let x = last[0]; x < 1250; x += 10) pts.push([x, last[1]]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const draw = () => {
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    path(); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.25; ctx.lineWidth = 112; ctx.stroke(); ctx.globalAlpha = 1;
    path(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92; ctx.stroke();
    path(); ctx.strokeStyle = C.pink; ctx.lineWidth = 76; ctx.stroke();
    path(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.6; ctx.lineWidth = 22; ctx.stroke(); ctx.globalAlpha = 1;
  };
  return { pts, at, draw };
}
/** a straight gut segment across the screen at y (close-up). Returns nothing; draw blockages on top */
export function gutTube(y, t = 0, width = 300) {
  const tube = () => { ctx.beginPath(); for (let x = -150; x <= 1230; x += 20) { const yy = y + Math.sin(x * 0.006 + t * 0.5) * 20; x === -150 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } };
  ctx.lineCap = 'round';
  tube(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = width + 30; ctx.stroke();
  tube(); ctx.strokeStyle = C.pink; ctx.lineWidth = width; ctx.stroke();
  tube(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.5; ctx.lineWidth = width * 0.2; ctx.stroke(); ctx.globalAlpha = 1;
}

// ═════════════════════════ CHARACTER ═════════════════════════
// One hero: flat man, blue tee, navy pants. Origin = chest centre; at s = 1 he is ~950 px tall (head top -480, feet +620).
// Arm poses are elbow/hand points for the RIGHT arm (the left mirrors). Blend them with armPose(a, b, t).
export const ARM = {
  down: { e: [172, 0], h: [176, 138] },
  mouth: { e: [220, -50], h: [58, -262] },     // hand at the mouth (eating, gasp)
  point: { e: [240, -90], h: [205, -300] },    // index finger up (pass finger: angle)
  wave: { e: [250, -120], h: [300, -330] },
  hip: { e: [250, 20], h: [150, 110] },
  head: { e: [262, -190], h: [118, -440] },    // hand on top of the head (scratching, confused)
  reach: { e: [300, -130], h: [440, -110] },   // arm out to the side (reaching a doorknob)
  hold: { e: [230, -20], h: [250, -230] },     // hand up in front, showing a prop to camera
};
export const armPose = (a, b, t) => ({ e: [lerp(a.e[0], b.e[0], t), lerp(a.e[1], b.e[1], t)], h: [lerp(a.h[0], b.h[0], t), lerp(a.h[1], b.h[1], t)] });
/** mouth position in the man's local coords (for things going in / out of the mouth) */
export const MOUTH = [0, -272];
/** points along the food path in local coords: mouth -> throat -> stomach top -> inside stomach */
export const FOOD_PATH = [[0, -262], [0, -200], [-4, -80], [-12, 58]];

function arm(side, pose, finger, xr) {
  const sx = side, sh = [140 * sx, -170], e = [pose.e[0] * sx, pose.e[1]], h = [pose.h[0] * sx, pose.h[1]];
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  if (xr) {
    line([sh, e], C.cyan, 58); line([e, h], C.cyan, 52);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 38, 32, C.cyan); ctx.restore();
    if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-15, -90, 30, 88, 15); ctx.fillStyle = C.cyan; ctx.fill(); rr(-10, -85, 20, 78, 10); ctx.fillStyle = C.xnavy; ctx.fill(); line([[0, -76], [0, -10]], C.cyan, 6); ctx.restore(); }
    line([sh, e], C.xnavy, 48); line([e, h], C.xnavy, 42);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 33, 27, C.xnavy); for (const k of [-12, 0, 12]) line([[-10, k * 0.8], [28, k]], C.cyan, 6); ctx.restore();
    line([sh, e], C.cyan, 13); circle(e[0], e[1], 11, C.cyan);
    const nx = -(h[1] - e[1]), ny = h[0] - e[0], nl = Math.hypot(nx, ny) || 1, ox = nx / nl * 7, oy = ny / nl * 7;
    line([[e[0] + ox, e[1] + oy], [h[0] + ox, h[1] + oy]], C.cyan, 7); line([[e[0] - ox, e[1] - oy], [h[0] - ox, h[1] - oy]], C.cyan, 7);
    return;
  }
  line([sh, e], C.skin, 50); line([e, h], C.skin, 44);
  line([sh, [lerp(sh[0], e[0], 0.55), lerp(sh[1], e[1], 0.55)]], C.shirt, 72);       // short sleeve
  if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-11, -86, 22, 80, 11); ctx.fillStyle = C.skin; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 34, 28, C.skin); ell(-2, -sx * 22, 15, 10, C.skin, -0.5 * sx); ctx.restore();
}
function torsoPath() {
  ctx.beginPath(); ctx.moveTo(-50, -214);
  ctx.bezierCurveTo(-130, -214, -162, -196, -164, -120); ctx.lineTo(-140, 192); ctx.quadraticCurveTo(-138, 210, -120, 210);
  ctx.lineTo(120, 210); ctx.quadraticCurveTo(138, 210, 140, 192); ctx.lineTo(164, -120); ctx.bezierCurveTo(162, -196, 130, -214, 50, -214); ctx.closePath();
}
function skeletonTorso(pulse) {
  ctx.save(); torsoPath(); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-170, -220, 340, 440);
  for (let y = -192; y < 200; y += 32) { rr(-14, y, 28, 24, 7); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.9; ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = C.cyan; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sd * 22, -186); ctx.quadraticCurveTo(sd * 80, -202, sd * 146, -180); ctx.stroke();
    for (let i = 0; i < 6; i++) { const y = -150 + i * 37; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sd * 18, y); ctx.quadraticCurveTo(sd * 152, y - 26, sd * 116, y + 56); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(sd * 72, 232, 74, 46, 0, Math.PI, TAU); ctx.stroke();
  }
  line([[0, -205], [-4, -80]], C.pink, 22);
  stomach(20, 10, 0.8, pulse);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.8; torsoPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
}
function head(o) {
  ctx.save(); ctx.translate(0, -350);
  // static hair: o.zap 0..1 makes spikes stand up from the scalp (charged-up hair)
  if (o.zap > 0) {
    ctx.fillStyle = C.hair;
    for (let i = 0; i < 13; i++) {
      const a = -Math.PI + 0.22 + i * (Math.PI - 0.44) / 12, len = (38 + rnd(i) * 36) * o.zap + Math.sin((o.zapT || 0) * 30 + i * 2) * 5 * o.zap;
      const bx = Math.cos(a) * 108, by = -34 + Math.sin(a) * 86, w = 0.13;
      ctx.beginPath(); ctx.moveTo(Math.cos(a - w) * 100, -34 + Math.sin(a - w) * 80); ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len); ctx.lineTo(Math.cos(a + w) * 100, -34 + Math.sin(a + w) * 80); ctx.closePath(); ctx.fill();
    }
  }
  ell(0, -34, 116, 94, C.hair);
  for (const sd of [-1, 1]) { ell(sd * 104, 14, 22, 28, C.skin); ell(sd * 106, 14, 10, 15, C.skinShade); }
  ell(0, 12, 102, 112, C.skin);
  // fringe with side part
  ctx.beginPath(); ctx.moveTo(-104, -6); ctx.quadraticCurveTo(-118, -112, -14, -124); ctx.quadraticCurveTo(96, -132, 112, -26);
  ctx.quadraticCurveTo(92, -70, 40, -74); ctx.quadraticCurveTo(-20, -76, -58, -50); ctx.quadraticCurveTo(-86, -34, -104, -6); ctx.closePath();
  ctx.fillStyle = C.hair; ctx.fill(); rr(-106, -40, 18, 46, 8); ctx.fill(); rr(88, -40, 18, 46, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.quadraticCurveTo(0, -118, 62, -96); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  // brows: brow 0..1 raises them; smirk tilts
  const br = (o.brow || 0) * 16, tl = o.smirk ? 1 : 0, fr = o.frown ? 1 : 0;
  ctx.strokeStyle = C.hair; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-66, -26 - br - fr * 6); ctx.quadraticCurveTo(-44, -40 - br - tl * 4, -20, -32 - br + tl * 6 + fr * 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -32 - br - tl * 8 + fr * 12); ctx.quadraticCurveTo(44, -42 - br - tl * 10, 66, -28 - br - tl * 6 - fr * 6); ctx.stroke();
  // eyes: 'n' | 'wide' | 'closed'
  if (o.eyes === 'wide') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, 6, 24, 27, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(sd * 40, 8, 12, C.ink); circle(sd * 40 + 4, 3, 4, C.white); }
  } else if (o.eyes === 'closed') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 40, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  } else {
    const look = o.look || 0;
    for (const sd of [-1, 1]) { ell(sd * 40 + look * 6, 6, 11, 14, C.ink); circle(sd * 40 + 4 + look * 6, 1, 4, C.white); }
  }
  ctx.beginPath(); ctx.moveTo(4, 26); ctx.quadraticCurveTo(16, 44, 0, 48); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * 62, 46, 20, 12, C.pink); ctx.globalAlpha = 1;
  // mouth: 'smile' | 'smirk' | 'chew' | 'o' | 'flat' | 'grin'
  const m = o.mouth || 'smile'; ctx.lineCap = 'round'; ctx.strokeStyle = C.mouth; ctx.lineWidth = 8;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-24, 70); ctx.quadraticCurveTo(0, 90, 24, 70); ctx.stroke(); }
  if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(-22, 74); ctx.quadraticCurveTo(8, 88, 32, 64); ctx.stroke(); }
  if (m === 'flat') { ctx.beginPath(); ctx.moveTo(-20, 76); ctx.lineTo(20, 76); ctx.stroke(); }
  if (m === 'chew') ell(0, 76, 18, 4 + 8 * (o.chew || 0), C.mouth);
  if (m === 'o') { ell(0, 80, 20, 27, C.mouth); ell(0, 96, 13, 8, C.pink); }
  if (m === 'grin') { ctx.beginPath(); ctx.moveTo(-34, 66); ctx.quadraticCurveTo(0, 112, 34, 66); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); rr(-26, 66, 52, 12, 4); ctx.fillStyle = C.white; ctx.fill(); }
  ctx.restore();
}
/**
 * The hero. o = { x, y, s, arm (pose), finger (rad or null), eyes, mouth, chew, brow, smirk, frown, look (-1..1),
 *   xray (bool: whole body becomes x-ray, head stays normal), pulse (stomach swell 0..1),
 *   holding: [drawFn(x, y)] drawn at the right hand, inside: [x, y, rot] a gum drawn inside the body (local coords) }
 */
export function man(o) {
  const s = o.s || 1, XR = !!o.xray;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  if (XR) {
    for (const x of [-128, 6]) {
      rr(x, 180, 122, 440, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
      const cx = x + 61; line([[cx, 200], [cx, 380]], C.cyan, 16); circle(cx, 400, 20, C.cyan); line([[cx - 9, 420], [cx - 9, 600]], C.cyan, 8); line([[cx + 9, 420], [cx + 9, 600]], C.cyan, 8);
    }
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.xnavy; ctx.fill();
    for (let y = -246; y < -200; y += 22) { rr(-13, y, 26, 16, 6); ctx.fillStyle = C.cyan; ctx.fill(); }
  } else {
    rr(-128, 180, 122, 440, 40); ctx.fillStyle = C.pants; ctx.fill(); rr(6, 180, 122, 440, 40); ctx.fill();
    rr(6, 180, 40, 440, [0, 0, 0, 30]); ctx.fillStyle = C.pantsShade; ctx.fill();
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.skin; ctx.fill();
  }
  arm(-1, o.armL || ARM.down, null, XR);
  if (XR) skeletonTorso(o.pulse || 0);
  else {
    torsoPath(); ctx.fillStyle = C.shirt; ctx.fill();
    ctx.save(); torsoPath(); ctx.clip(); ctx.beginPath(); ctx.moveTo(95, -220); ctx.quadraticCurveTo(70, 0, 100, 220); ctx.lineTo(200, 220); ctx.lineTo(200, -220); ctx.closePath(); ctx.fillStyle = C.shirtShade; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
  }
  head(o);
  const ra = o.arm || ARM.down;
  arm(1, ra, o.finger ?? null, XR);
  if (o.holding) o.holding(ra.h[0] - 34, ra.h[1] - 14);
  if (o.inside) gum(o.inside[0], o.inside[1], 0.5, o.inside[2] || 0);
  ctx.restore();
}
/** follow FOOD_PATH: u 0..1 → [x, y] in the man's local coords */
export function foodAt(u) {
  const P = FOOD_PATH, n = P.length - 1, k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
}

// ═════════════════════════ STATIC ELECTRICITY (added 2026-12-04, static-shock) ═════════════════════════
// Extra flat tones for these props (metal, wood door, water, winter sky). Same flat rules: one darker shade, one highlight.
export const C2 = { metal: '#B9C2CC', metalShade: '#8E99A6', metalHi: '#E6EBF0', door: '#C8734A', doorShade: '#AE5F3B', doorHi: '#D88A60',
  water: '#6CB8E6', waterShade: '#4F9FD0', winterSky: '#A9B8C8', carpet: '#C9566E', carpetHi: '#D4637C', wall: '#EDE6D8' };
/** one electron: yellow dot with an ink outline and a minus sign */
export function electron(x, y, r = 22, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = Math.max(3, r * 0.18); ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.fillRect(x - r * 0.5, y - r * 0.13, r, r * 0.26); ctx.restore();
}
/** a spark between two points: yellow zig-zag with a white core (seed changes the zig-zag, flicker it per frame) */
export function spark(x1, y1, x2, y2, seed = 0, a = 1, w = 16) {
  if (a <= 0) return; const n = 7, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, pts = [[x1, y1]];
  for (let i = 1; i < n; i++) { const k = i / n, o = (rnd(seed * 13 + i) - 0.5) * Math.min(90, L * 0.35); pts.push([x1 + dx * k + nx * o, y1 + dy * k + ny * o]); }
  pts.push([x2, y2]);
  ctx.save(); ctx.globalAlpha *= a; line(pts, C.ink, w + 10); line(pts, C.yellow, w); line(pts, C.white, w * 0.35); ctx.restore();
}
/** a flat hand seen from the side, pointing right (origin = wrist). mode 'point' (index out) | 'key' (pinching a key) | 'fist'.
 *  Sleeve runs off to the left. Returns the tip [x, y] in world coords (fingertip or key tip). */
export function hand(x, y, s = 1, rot = 0, mode = 'point') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-700, -78, 690, 156, 30); ctx.fillStyle = C.shirt; ctx.fill(); rr(-700, 28, 690, 50, [0, 0, 30, 30]); ctx.fillStyle = C.shirtShade; ctx.fill();
  rr(-40, -50, 70, 100, 20); ctx.fillStyle = C.skin; ctx.fill();
  let tip = [0, 0];
  if (mode === 'key') { key(150, -26, 0.95, 0); tip = [150 + 0.95 * 250, -26]; }
  ell(60, 0, 82, 64, C.skin);
  for (let i = 0; i < (mode === 'point' ? 3 : 4); i++) { const fy = (mode === 'point' ? 2 : -30) + i * 24; rr(78, fy, 78, 30, 15); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 4; ctx.stroke(); }
  if (mode === 'point') { rr(90, -46, 150, 38, 19); ctx.fillStyle = C.skin; ctx.fill(); ell(222, -36, 12, 8, C.white); ctx.globalAlpha = 0.5; ell(222, -36, 12, 8, C.skin); ctx.globalAlpha = 1; tip = [242, -27]; }
  ctx.save(); ctx.translate(80, -50); ctx.rotate(-0.35); rr(-10, -24, 92, 40, 20); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  ctx.restore();
  const c = Math.cos(rot), sn = Math.sin(rot);
  return [x + (tip[0] * c - tip[1] * sn) * s, y + (tip[0] * sn + tip[1] * c) * s];
}
/** a flat metal key: round bow at (x, y), shaft and teeth to the right (length ~250*s) */
export function key(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(40, -13, 210, 26, 8); ctx.fillStyle = C2.metal; ctx.fill(); ctx.fillStyle = C2.metalShade; ctx.fillRect(40, 4, 210, 9);
  ctx.beginPath(); ctx.moveTo(150, 12); for (const [px, py] of [[160, 40], [178, 30], [190, 46], [206, 32], [222, 44], [236, 12]]) ctx.lineTo(px, py); ctx.closePath(); ctx.fillStyle = C2.metal; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 52, 0, TAU); ctx.fillStyle = C2.metal; ctx.fill(); ctx.beginPath(); ctx.arc(-14, -8, 16, 0, TAU); ctx.fillStyle = C.bg; ctx.fill();
  ctx.beginPath(); ctx.arc(8, 6, 40, 0.1, 1.6); ctx.strokeStyle = C2.metalShade; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
}
/** close-up of a wooden door with a round metal knob at (kx, ky); wall to the left. r = knob radius */
export function doorClose(kx = 660, ky = 880, r = 100) {
  fillAll(C2.wall);
  ctx.fillStyle = C2.door; ctx.fillRect(kx - 250, -300, 1400, H + 600);
  ctx.fillStyle = C2.doorShade; ctx.fillRect(kx - 250, -300, 26, H + 600);
  rr(kx + 40, 120, 520, 560, 18); ctx.lineWidth = 16; ctx.strokeStyle = C2.doorShade; ctx.stroke();
  rr(kx + 40, 1120, 520, 700, 18); ctx.stroke();
  ctx.strokeStyle = C2.doorHi; ctx.lineWidth = 6; rr(kx + 52, 132, 496, 536, 12); ctx.stroke();
  knob(kx, ky, r);
}
export function knob(x, y, r = 100) {
  ell(x + 10, y + 8, r * 0.78, r * 0.78, C2.doorShade);
  circle(x, y, r * 0.72, C2.metalShade); circle(x, y, r, C2.metal);
  ctx.beginPath(); ctx.arc(x, y, r, 0.3, 1.9); ctx.lineWidth = r * 0.2; ctx.strokeStyle = C2.metalShade; ctx.stroke();
  ell(x - r * 0.35, y - r * 0.38, r * 0.32, r * 0.2, C2.metalHi, -0.6);
}
/** carpet floor from y down, with fibre ticks that drift with offset (scroll) */
export function carpet(y, off = 0) {
  ctx.fillStyle = C2.carpet; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.strokeStyle = C2.carpetHi; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 0; i < 160; i++) { const fx = ((rnd(i) * 1700 + off) % 1700) - 300, fy = y + 20 + rnd(i + 50) * 700; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + (rnd(i + 9) - 0.5) * 14, fy - 24); ctx.stroke(); }
}
/** side-view sneaker with the pant leg above it; (x, y) = sole bottom centre */
export function shoe(x, y, s = 1, lift = 0) {
  ctx.save(); ctx.translate(x, y - lift); ctx.scale(s, s);
  rr(-120, -760, 200, 640, 50); ctx.fillStyle = C.pants; ctx.fill(); rr(20, -760, 60, 640, [0, 50, 50, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-130, -40); ctx.lineTo(-130, -170); ctx.quadraticCurveTo(-60, -190, 20, -160); ctx.quadraticCurveTo(80, -110, 190, -90); ctx.quadraticCurveTo(250, -75, 250, -40); ctx.closePath();
  ctx.fillStyle = C.shirt; ctx.fill(); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 10; ctx.beginPath(); for (const k of [0, 1, 2]) { ctx.moveTo(-10 + k * 40, -150 + k * 18); ctx.lineTo(30 + k * 40, -140 + k * 18); } ctx.stroke();
  rr(-140, -46, 400, 46, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.fillStyle = C.gumEdge; ctx.fillRect(-130, -12, 380, 8);
  ctx.restore();
}
/** a window at (x, y) size w x h: mode 'summer' (sun, blue sky) | 'winter' (grey sky, falling snow, snow on the sill) */
export function windowView(x, y, w, h, mode, t) {
  rr(x - 24, y - 24, w + 48, h + 48, 22); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(x, y, w, h, 10); ctx.clip();
  ctx.fillStyle = mode === 'winter' ? C2.winterSky : C.sky; ctx.fillRect(x, y, w, h);
  if (mode === 'summer') { circle(x + w * 0.7, y + h * 0.3, 70, C.yellow); ell(x + w * 0.3, y + h * 0.55, 80, 34, C.white); ell(x + w * 0.38, y + h * 0.5, 56, 38, C.white); ctx.fillStyle = C.leaf; ctx.fillRect(x, y + h * 0.85, w, h); }
  else { ctx.fillStyle = C.white; ctx.fillRect(x, y + h * 0.84, w, h); for (let i = 0; i < 40; i++) { const sx = x + rnd(i) * w + Math.sin(t * 1.5 + i) * 14, sy = y + ((rnd(i + 30) * h + t * (60 + rnd(i + 3) * 60)) % h); circle(sx, sy, 5 + rnd(i + 7) * 6, C.white); } }
  ctx.restore();
  ctx.fillStyle = C.white; ctx.fillRect(x + w / 2 - 8, y, 16, h); ctx.fillRect(x, y + h / 2 - 8, w, 16);
  if (mode === 'winter') ell(x + w / 2, y + h + 22, w / 2 + 20, 16, C.white);
}
/** a water droplet (for humid air) */
export function drop(x, y, s = 1, a = 1) {
  if (a <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(26, -4, 24, 10); ctx.arc(0, 10, 24, 0, Math.PI); ctx.quadraticCurveTo(-26, -4, 0, -34); ctx.fillStyle = C2.water; ctx.fill();
  ell(-8, 8, 6, 10, C2.metalHi, 0.3); ctx.restore();
}
/** a radiator (top at y) with rising heat waves (heat 0..1) */
export function radiator(x, y, w, t, heat = 1) {
  const n = Math.round(w / 56);
  for (let i = 0; i < n; i++) { rr(x + i * 56, y, 46, 300, 18); ctx.fillStyle = C.white; ctx.fill(); rr(x + i * 56 + 30, y, 16, 300, [0, 18, 18, 0]); ctx.fillStyle = C.gumEdge; ctx.fill(); }
  rr(x - 10, y + 250, n * 56 + 10, 26, 10); ctx.fillStyle = C.gumEdge; ctx.fill();
  if (heat > 0) { ctx.save(); ctx.globalAlpha = heat * 0.85; ctx.strokeStyle = C.pot; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k * 0.25) % 1, bx = x + (k + 0.5) * (n * 56) / 4; ctx.globalAlpha = heat * 0.85 * Math.sin(ph * Math.PI); ctx.beginPath();
      for (let j = 0; j <= 20; j++) { const yy = y - 30 - ph * 240 - j * 8; const xx = bx + Math.sin(j * 0.6 + t * 5 + k) * 18; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore(); }
}
/** a dial gauge: v 0..1 (left = low), red zone on the left third; label under it */
export function gauge(x, y, s, v, label) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 200, Math.PI, TAU); ctx.lineTo(200, 40); ctx.lineTo(-200, 40); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 34; ctx.beginPath(); ctx.arc(0, 0, 150, Math.PI, Math.PI * 1.33); ctx.strokeStyle = C.red; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 150, Math.PI * 1.36, TAU); ctx.strokeStyle = C2.water; ctx.stroke();
  const a = Math.PI + clamp(v) * Math.PI; line([[0, 0], [Math.cos(a) * 160, Math.sin(a) * 160]], C.ink, 14); circle(0, 0, 22, C.ink);
  if (label) { ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(label, 0, 90); }
  ctx.restore();
}
/** a chalkboard (navy board, white frame) */
export function board(x, y, w, h) { rr(x - 20, y - 20, w + 40, h + 40, 20); ctx.fillStyle = C2.door; ctx.fill(); rr(x, y, w, h, 10); ctx.fillStyle = C.navy; ctx.fill(); }

// ═════════════════════════ GOOSEBUMPS SET (added 2026-12-07, goosebumps) ═════════════════════════
// Skin cross-section with a hair, its arrector pili muscle and nerve; a goosebump skin macro; a flat cat; a mouse.
export const C3 = { dermis: '#F2B3A6', dermisShade: '#E79B8E', fat: '#F7D98A', fatEdge: '#E8C46A', epi: '#E8B89A', epiShade: '#D49C7E',
  muscle: '#C9566E', muscleHi: '#E57A8A', nerve: '#FFF4D6', nerveEdge: '#D9C79A', stem: '#7FD67F', stemDark: '#3E9E54',
  cat: '#E8A04A', catShade: '#C9822F', catHi: '#F6C27A', mouse: '#A9A4B0', mouseShade: '#8C8794', mouseHi: '#C9C5CF', snow: '#FFFFFF' };
const gauss = (x) => Math.exp(-x * x);
/**
 * Skin cross-section macro. (x, y) = where the hair leaves the skin; s = scale (1 = ~1000 px wide section).
 * o = { pull 0..1 (muscle squeezes, hair stands up, bump rises), signal 0..1 (yellow pulse runs down the nerve to the
 *   muscle; > 1 also runs on to the stem cells), stem 0..1 (stem cells light up), grow 0..1 (a new hair grows from the
 *   bulb), t (time, for wobble), labels: false }
 * Returns { tip, root, muscle, nerveEnd, stem } points in canvas px for tags.
 */
export function skinCut(x, y, s, o = {}) {
  const pull = o.pull || 0, t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bump = (px) => -pull * 46 * gauss(px / 95);           // the goosebump: surface raised round the hair
  const X0 = -760, X1 = 760;
  // layers: fat (bottom), dermis, epidermis; each surface follows the bump
  ctx.fillStyle = C3.fat; ctx.fillRect(X0, 560, X1 - X0, 700);
  for (let i = 0; i < 9; i++) { const cx = X0 + 60 + i * 175 + (i % 2) * 60; ell(cx, 640 + (i % 2) * 70, 80, 52, C3.fatEdge); ell(cx - 6, 632 + (i % 2) * 70, 66, 40, C3.fat); }
  ctx.beginPath(); ctx.moveTo(X0, 580);
  for (let px = X0; px <= X1; px += 20) ctx.lineTo(px, 560 + Math.sin(px * 0.012) * 18);
  ctx.lineTo(X1, -10); ctx.lineTo(X0, -10); ctx.closePath(); ctx.fillStyle = C3.dermis; ctx.fill();
  // dermis fibres (flat, darker tone)
  ctx.strokeStyle = C3.dermisShade; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const fx = X0 + 40 + rnd(i) * 1400, fy = 160 + rnd(i + 20) * 360; if (Math.abs(fx + 120) < 170 && fy < 470) continue; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.quadraticCurveTo(fx + 50, fy - 20, fx + 110, fy + 4); ctx.stroke(); }
  // epidermis band (top 70 px) following the bump
  ctx.beginPath(); ctx.moveTo(X0, bump(X0));
  for (let px = X0; px <= X1; px += 10) ctx.lineTo(px, bump(px));
  for (let px = X1; px >= X0; px -= 10) ctx.lineTo(px, 72 + bump(px) * 0.55);
  ctx.closePath(); ctx.fillStyle = C3.epi; ctx.fill();
  ctx.beginPath(); for (let px = X0; px <= X1; px += 10) ctx[px === X0 ? 'moveTo' : 'lineTo'](px, 58 + bump(px) * 0.6);
  ctx.strokeStyle = C3.epiShade; ctx.lineWidth = 10; ctx.stroke();
  // hair + follicle: one straight axis through the exit point, tilting upright as the muscle pulls
  const a = lerp(-0.78, -0.12, pull) + Math.sin(t * 3) * 0.01;   // angle from vertical (negative: hair leans right above the skin)
  const dx = -Math.sin(a), dy = -Math.cos(a);                    // unit vector pointing out of the skin (up-right)
  const ex = 0, ey = bump(0);
  const root = [ex - dx * 470, ey - dy * 470];
  // follicle sheath
  ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.atan2(dy, dx) + Math.PI / 2);
  rr(-40, -10, 80, 470, 36); ctx.fillStyle = C3.epiShade; ctx.fill(); rr(-26, 0, 52, 455, 26); ctx.fillStyle = C3.epi; ctx.fill();
  ell(0, 470, 62, 52, C3.epiShade); ell(0, 466, 46, 38, C.pinkDark);           // the bulb
  ctx.restore();
  // stem cells: a cluster on the follicle's bulge, below the muscle attachment
  const bulge = [ex - dx * 290, ey - dy * 290], nx = -dy, ny = dx;            // nx,ny = normal pointing right-ish
  const stem = [bulge[0] + nx * 52, bulge[1] + ny * 52];
  const sOn = o.stem || 0;
  for (let i = 0; i < 6; i++) {
    const u = (i - 2.5) * 34, px = bulge[0] + nx * 46 - dx * u, py = bulge[1] + ny * 46 - dy * u, r = 19 + 5 * sOn + Math.sin(t * 8 + i) * 2 * sOn;
    if (sOn > 0) { ctx.save(); ctx.globalAlpha = 0.35 * sOn; circle(px, py, r + 16, C3.stem); ctx.restore(); }
    circle(px, py, r, sOn > 0.05 ? C3.stem : C3.dermisShade); circle(px, py, r * 0.45, sOn > 0.05 ? C3.stemDark : C3.epiShade);
  }
  // growing new hair inside the follicle (from the bulb up)
  if (o.grow > 0) { const g = clamp(o.grow), gx = root[0] + dx * 470 * g, gy = root[1] + dy * 470 * g + (g > 0.98 ? 0 : 0); line([root, [lerp(root[0], ex + dx * 260, g), lerp(root[1], ey + dy * 260, g)]], C3.stemDark, 14); circle(gx, gy, 0, C.ink); }
  // the hair shaft: through the follicle and out above the skin
  const tip = [ex + dx * 430, ey + dy * 430];
  line([[root[0] + dx * 30, root[1] + dy * 30], tip], C.hair, 22); line([[root[0] + dx * 60, root[1] + dy * 60], [ex + dx * 300, ey + dy * 300]], C.hairHi, 6);
  // arrector pili muscle: from the follicle (just above the bulge) to under the epidermis on the right
  const mA = [ex - dx * 250 + nx * 26, ey - dy * 250 + ny * 26], mB = [210, 70 + bump(210) * 0.5];
  const mw = lerp(30, 50, pull), mid = [(mA[0] + mB[0]) / 2 + 8, (mA[1] + mB[1]) / 2 + 30 - pull * 22];
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mA[0], mA[1]); ctx.quadraticCurveTo(mid[0], mid[1], mB[0], mB[1]); ctx.strokeStyle = C3.muscle; ctx.lineWidth = mw; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lerp(mA[0], mB[0], 0.15), lerp(mA[1], mB[1], 0.15) - 6); ctx.quadraticCurveTo(mid[0] - 6, mid[1] - 10, lerp(mA[0], mB[0], 0.85), lerp(mA[1], mB[1], 0.85) - 6); ctx.strokeStyle = C3.muscleHi; ctx.lineWidth = mw * 0.28; ctx.stroke();
  const muscle = [lerp(mA[0], mB[0], 0.5) + 8, lerp(mA[1], mB[1], 0.5) + 12];
  // nerve: comes in from the lower right, branches to the muscle (and to the stem cells)
  const N0 = [760, 470], N1 = [430, 330], nEnd = [muscle[0] + 10, muscle[1] + 14];
  const nerveTo = (P, w) => { ctx.beginPath(); ctx.moveTo(N0[0], N0[1]); ctx.quadraticCurveTo(N1[0], N1[1], P[0], P[1]); ctx.strokeStyle = C3.nerveEdge; ctx.lineWidth = w + 8; ctx.stroke(); ctx.strokeStyle = C3.nerve; ctx.lineWidth = w; ctx.stroke(); };
  nerveTo(nEnd, 16); nerveTo(stem, 11);
  const qpt = (P, u) => [(1 - u) * (1 - u) * N0[0] + 2 * (1 - u) * u * N1[0] + u * u * P[0], (1 - u) * (1 - u) * N0[1] + 2 * (1 - u) * u * N1[1] + u * u * P[1]];
  const sg = o.signal || 0;
  if (sg > 0 && sg < 1) for (let k = 0; k < 3; k++) { const u = clamp(sg * 1.2 - k * 0.1); if (u > 0 && u < 1) { const p = qpt(nEnd, u); circle(p[0], p[1], 20 - k * 4, C.yellow); } }
  if (sg > 1 && sg < 2) for (let k = 0; k < 3; k++) { const u = clamp((sg - 1) * 1.2 - k * 0.1); if (u > 0 && u < 1) { const p = qpt(stem, u); circle(p[0], p[1], 18 - k * 4, C.yellow); } }
  ctx.restore();
  const P = (p) => [x + p[0] * s, y + p[1] * s];
  return { tip: P(tip), root: P(root), muscle: P(muscle), nerveEnd: P(nEnd), stem: P(stem), exit: P([ex, ey]) };
}
/**
 * Goosebump skin macro filling a box: flat skin, n hairs lying flat that stand up and get a bump round their base.
 * bump 0..1 (or a function i => 0..1 to pop them one by one). len = hair length, color = hair colour, base = skin colour.
 */
export function skinMacro(x, y, w, h, bump, o = {}) {
  const len = o.len || 90, col = o.color || C.hair, base = o.base || C.skin, shade = o.shade || C.skinShade, n = o.n || 34, t = o.t || 0;
  ctx.save(); rr(x, y, w, h, o.r ?? 0); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  // pore lines (flat darker tone) for skin texture
  ctx.strokeStyle = shade; ctx.globalAlpha = 0.35; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) { const px = x + rnd(i + 90) * w, py = y + rnd(i + 140) * h; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 40, py + 14); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const cols = Math.round(Math.sqrt(n * w / h)), rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const c = i % cols, r = Math.floor(i / cols);
    const px = x + (c + 0.5 + (r % 2) * 0.5 + (rnd(i) - 0.5) * 0.5) * w / cols, py = y + (r + 0.5 + (rnd(i + 7) - 0.5) * 0.5) * h / rows;
    const b = clamp(typeof bump === 'function' ? bump(i) : bump);
    // the bump: shade ring + raised highlight
    if (b > 0) { const R = (o.bumpR || 34) * eoK(b); ell(px + 4, py + 6, R * 1.05, R * 0.9, shade); ell(px, py, R, R * 0.85, base); ell(px - R * 0.3, py - R * 0.3, R * 0.38, R * 0.3, '#F3CDB6'); }
    // the hair: lies flat (pointing right-down) then stands up toward the viewer (drawn shorter as it points at us)
    const ang = 0.35 + rnd(i + 3) * 0.3 - b * 1.9, L2 = len * (1 - b * 0.55) * (0.8 + rnd(i + 5) * 0.4);
    const sway = Math.sin(t * 2 + i) * 0.04;
    line([[px, py], [px + Math.cos(ang + sway) * L2, py + Math.sin(ang + sway) * L2]], col, o.thick || 9);
    circle(px, py, (o.thick || 9) * 0.7, col);
  }
  ctx.restore();
}
const eoK = (t) => 1 - Math.pow(1 - t, 3) * (1 - t * 0.4) + Math.sin(t * Math.PI) * 0.18;
/** flat side-view cat facing left. puff 0..1 (fur bristles, back arches, tail bottlebrushes up), eyes 'n' | 'wide' */
export function cat(x, y, s, puff = 0, t = 0, eyes) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const arch = puff * 70, P = puff;
  const fur = (cx, cy, rx, ry, n, spike, from = 0, to = TAU, col = C3.cat) => {   // spiky ellipse
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n, sp = (i % 2 ? spike * (0.7 + rnd(i) * 0.6) : 0); ctx.lineTo(cx + Math.cos(a) * (rx + sp), cy + Math.sin(a) * (ry + sp)); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  // tail: from the rump, curving up; puffed = thick bristly
  const tw = lerp(26, 70, P);
  ctx.lineCap = 'round'; ctx.strokeStyle = C3.catShade; ctx.lineWidth = tw;
  ctx.beginPath(); ctx.moveTo(190, -40 - arch * 0.5); ctx.quadraticCurveTo(lerp(330, 260, P), lerp(-20, -200, P), lerp(300, 250, P), lerp(-170, -360, P)); ctx.stroke();
  if (P > 0.05) { ctx.strokeStyle = C3.catShade; ctx.lineWidth = 6; for (let i = 0; i < 18; i++) { const u = i / 17, bx = lerp(200, 250, u), by = lerp(-60, -350, u) - arch * 0.2; const a = (i % 2 ? 1 : -1) * 1.2 + Math.sin(t * 20 + i) * 0.1; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * 40 * P, by + Math.sin(a) * 20 * P - 10); ctx.stroke(); } }
  // legs (stiff and tall when puffed)
  for (const lx of [-120, -60, 110, 160]) { rr(lx - 20, 0, 40, 150 + arch * 0.4, 20); ctx.fillStyle = lx > 0 ? C3.catShade : C3.cat; ctx.fill(); ell(lx, 150 + arch * 0.4, 28, 14, C3.catHi); }
  // body (arched up when puffed)
  ctx.save(); ctx.translate(20, -40 - arch * 0.3);
  if (P > 0.02) fur(0, -arch * 0.25, 220 + 30 * P, 95 + arch * 0.5, 60, 46 * P, 0, TAU, C3.cat);
  ell(0, -arch * 0.25, 220, 95 + arch * 0.4, C3.cat);
  ell(10, 20 - arch * 0.1, 170, 50, C3.catHi);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-60 + i * 70, -80 - arch * 0.55); ctx.quadraticCurveTo(-40 + i * 70, -40 - arch * 0.4, -70 + i * 70, -10); ctx.strokeStyle = C3.catShade; ctx.lineWidth = 16; ctx.stroke(); }
  ctx.restore();
  // head
  ctx.save(); ctx.translate(-230, -150 - arch * 0.2);
  if (P > 0.02) fur(0, 10, 110, 100, 40, 30 * P, 0.3, Math.PI - 0.3, C3.cat);
  for (const ex of [-60, 50]) { ctx.beginPath(); ctx.moveTo(ex - 40, -50); ctx.lineTo(ex + 6 - P * 10, -150 - P * 6); ctx.lineTo(ex + 50, -60); ctx.closePath(); ctx.fillStyle = C3.cat; ctx.fill(); ctx.beginPath(); ctx.moveTo(ex - 20, -60); ctx.lineTo(ex + 4 - P * 10, -125); ctx.lineTo(ex + 30, -64); ctx.closePath(); ctx.fillStyle = C.pinkLight; ctx.fill(); }
  ell(0, 0, 112, 100, C3.cat);
  ell(-50, 50, 50, 36, C3.catHi);
  const wide = eyes === 'wide' || (eyes == null && P > 0.5);
  for (const ex of [-56, 30]) { if (wide) { ell(ex, -10, 26, 28, C.white); circle(ex, -8, 14, C.ink); circle(ex + 5, -14, 5, C.white); } else { ell(ex, -6, 13, 18, C.ink); circle(ex + 4, -12, 5, C.white); } }
  ell(-82, 36, 12, 8, C.pinkDark);
  if (P > 0.5) { ell(-70, 70, 22, 18 * P, C.mouth); rr(-80, 58, 8, 16, 3); ctx.fillStyle = C.white; ctx.fill(); rr(-62, 58, 8, 16, 3); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-100, 60); ctx.quadraticCurveTo(-82, 74, -70, 58); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.globalAlpha = 0.6;
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-100, 40 + k * 10); ctx.lineTo(-190, 30 + k * 26 - P * 10 * k); ctx.stroke(); }
  ctx.restore();
  ctx.restore();
}
/** flat side-view mouse facing left. fur 0..1 grows a fluffy winter coat (spiky outline), shiver = jitter amount */
export function mouse(x, y, s, t = 0, fur = 0, shiver = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 70) * shiver * 6, y); ctx.scale(s, s);
  ctx.strokeStyle = C3.mouseShade; ctx.lineCap = 'round'; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(150, 30); ctx.bezierCurveTo(300, 60, 300, -60, 380, -30 + Math.sin(t * 3) * 10); ctx.stroke();   // tail
  for (const fx of [-60, 70]) ell(fx, 82, 34, 16, C.pinkLight);
  if (fur > 0) { ctx.beginPath(); for (let i = 0; i <= 70; i++) { const a = i / 70 * TAU, sp = i % 2 ? 26 * fur * (0.7 + rnd(i) * 0.6) : 0; ctx.lineTo(10 + Math.cos(a) * (170 + sp), Math.sin(a) * (90 + sp)); } ctx.closePath(); ctx.fillStyle = C3.mouseShade; ctx.fill(); }
  ell(10, 0, 170, 90, C3.mouse); ell(30, 40, 120, 38, C3.mouseHi);
  circle(-90, -90, 62, C3.mouseShade); circle(-90, -90, 40, C.pinkLight);                       // ear
  ctx.beginPath(); ctx.moveTo(-120, -60); ctx.quadraticCurveTo(-260, -20, -250, 10); ctx.quadraticCurveTo(-180, 50, -80, 40); ctx.closePath(); ctx.fillStyle = C3.mouse; ctx.fill();
  circle(-250, 6, 14, C.pinkDark); ell(-150, -18, 12, 15, C.ink); circle(-146, -23, 5, C.white);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.globalAlpha = 0.6; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(-230, 14 + k * 8); ctx.lineTo(-310, 4 + k * 22); ctx.stroke(); }
  ctx.restore();
}
/** a flat snowflake (six spokes), r = radius */
export function snowflake(x, y, r, rot = 0, a = 1, col = C.white) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(4, r * 0.16);
  for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r); ctx.moveTo(0, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.8); ctx.moveTo(0, -r * 0.55); ctx.lineTo(-r * 0.25, -r * 0.8); ctx.stroke(); }
  ctx.restore();
}
/** a music note (ink, yellow-free), s = scale (1 = ~120 px tall) */
export function note(x, y, s = 1, rot = 0, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(-26, 40, 30, 22, C.ink, -0.4); ell(44, 24, 30, 22, C.ink, -0.4);
  ctx.fillStyle = C.ink; ctx.fillRect(-4, -70, 12, 110); ctx.fillRect(66, -86, 12, 110);
  ctx.beginPath(); ctx.moveTo(-4, -70); ctx.lineTo(78, -86); ctx.lineTo(78, -56); ctx.lineTo(-4, -40); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/** headphones over the hero's head, in the hero's local coords (call inside man's transform: x, y, s of the man) */
export function headphones(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -350, 132, Math.PI * 1.05, Math.PI * 1.95); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke();
  for (const sd of [-1, 1]) { rr(sd * 128 - 30, -380, 60, 96, 26); ctx.fillStyle = C.red; ctx.fill(); rr(sd * 128 - 30 + (sd > 0 ? 34 : 0), -372, 26, 80, 12); ctx.fillStyle = C.pinkDark; ctx.fill(); }
  ctx.restore();
}
/** fur coat spikes round the hero's silhouette (drawn BEFORE man() so it sits behind). grow 0..1 */
export function furCoat(x, y, s, grow, t = 0) {
  if (grow <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const blob = (cx, cy, rx, ry, n, sp) => { ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = i % 2 ? sp * (0.6 + rnd(i + cx) * 0.8) : 0, w = Math.sin(t * 6 + i) * 3; ctx.lineTo(cx + Math.cos(a) * (rx + k + w), cy + Math.sin(a) * (ry + k + w)); } ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = C.hair; const g = grow;
  blob(0, -330, 150 * g + 20, 150 * g + 20, 44, 46 * g);           // head mane
  blob(0, 0, 220 * g + 30, 260 * g + 30, 60, 52 * g);              // body
  for (const sd of [-1, 1]) blob(sd * 230, -30, 70 * g + 10, 210 * g + 10, 30, 40 * g);
  ctx.restore();
}
