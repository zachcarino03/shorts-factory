// THE MAN WITH A SECRET POCKET (Somerton Man, Adelaide 1948): the shot list (Night File 3D).
// 3D: a dawn beach with a long seawall; the man (the subject) glows red, sitting against the wall. Evidence inserts in 2D
// on a lamp-lit wooden desk (bright, readable): the trouser pocket, the "Tamam Shud" scrap, the book, the code, the DNA.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr, rnd, circle } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as SETS from './core/sets3d.js';
import * as K from './core/kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z), lerpV = (a, b, k) => a.clone().lerp(b, k);
const DAWN = { exposure: 1.15, bloom: 0.45, bloomThreshold: 0.82, vignette: 0.3, grain: 0.03, warm: 0.02 };
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';

// ─────────────── 2D helpers (desk, paper, stamps) ───────────────
/** warm wooden desk under a lamp; (cx, cy) = centre of the light pool */
function desk(cx = 540, cy = 820) {
  for (let i = 0; i < 10; i++) {
    const y = i * 210 - 60; ctx.fillStyle = i % 2 ? '#A07B53' : '#98744D'; ctx.fillRect(0, y, W, 206); ctx.fillStyle = 'rgba(60,40,25,0.4)'; ctx.fillRect(0, y + 204, W, 6);
    ctx.strokeStyle = 'rgba(80,55,32,0.22)'; ctx.lineWidth = 3;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); const yy = y + 28 + k * 38; ctx.moveTo(0, yy); for (let x = 0; x <= W; x += 60) ctx.lineTo(x, yy + Math.sin(x * 0.008 + i * 3 + k) * 9); ctx.stroke(); }
  }
  const g = ctx.createRadialGradient(cx, cy, 60, cx, cy, 1150); g.addColorStop(0, 'rgba(255,230,180,0.42)'); g.addColorStop(0.55, 'rgba(255,214,150,0.08)'); g.addColorStop(1, 'rgba(12,9,6,0.5)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
/** slow 2D camera: zoom from z0 to z1 around (cx, cy) with a small drift; call fn inside */
function cam2(lt, d, z0, z1, cx, cy, fn, rot = 0.012) {
  const k = eio(clamp(lt / d)), z = lerp(z0, z1, k);
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(lerp(-rot, rot, k)); ctx.scale(z, z); ctx.translate(-cx, -cy); fn(); ctx.restore();
}
/** a torn paper scrap (cream, jagged ends) with printed text; roll 0 = rolled tight, 1 = flat */
function scrap(x, y, s, rot, roll, text = 'Tamám Shud', glow = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const w = lerp(36, 640, eo(clamp(roll))), h = 190;
  ctx.shadowColor = glow ? 'rgba(255,230,170,0.9)' : 'rgba(0,0,0,0.55)'; ctx.shadowBlur = glow ? 60 * glow : 30; ctx.shadowOffsetY = glow ? 0 : 10;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2);
  for (let i = 0; i <= 14; i++) ctx.lineTo(-w / 2 + (w * i) / 14, -h / 2 + (rnd(i + 3) - 0.5) * 12);
  for (let i = 0; i <= 8; i++) ctx.lineTo(w / 2 + (rnd(i + 30) - 0.5) * 22 * clamp(roll), -h / 2 + (h * i) / 8);
  for (let i = 14; i >= 0; i--) ctx.lineTo(-w / 2 + (w * i) / 14, h / 2 + (rnd(i + 60) - 0.5) * 12);
  for (let i = 8; i >= 0; i--) ctx.lineTo(-w / 2 + (rnd(i + 90) - 0.5) * 22 * clamp(roll), -h / 2 + (h * i) / 8);
  ctx.closePath(); ctx.fillStyle = '#EFE6CC'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  if (roll < 0.98) { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, 'rgba(90,70,40,0.35)'); g.addColorStop(0.5, 'rgba(255,255,255,0.15)'); g.addColorStop(1, 'rgba(90,70,40,0.35)'); ctx.fillStyle = g; ctx.fill(); }
  if (roll > 0.85) { ctx.globalAlpha = seg(roll, 0.85, 1); ctx.font = `italic 700 86px ${SERIF}`; ctx.fillStyle = '#1C1712'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); }
  ctx.restore();
}
/** typed label line (FreeMono, dark shadow) */
const label = (txt, x, y, a = 1, size = 46, col = K.P.cream, align = 'center') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.font = `700 ${size}px FreeMono`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 14; ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore(); };
/** red rubber stamp: slams down from big to 1 on p 0..1 */
function stamp(txt, x, y, p, rot = -0.14, size = 84) {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(lerp(1.9, 1, k), lerp(1.9, 1, k)); ctx.globalAlpha = clamp(p * 2) * 0.92;
  ctx.font = `700 ${size}px FreeMono`; const w = ctx.measureText(txt).width + 70; rr(-w / 2, -size * 0.75, w, size * 1.5, 10); ctx.fillStyle = 'rgba(234,227,210,0.92)'; ctx.fill(); ctx.strokeStyle = K.P.red; ctx.lineWidth = 11; ctx.stroke();
  ctx.fillStyle = K.P.red; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore();
}
/** darken the top of a 3D frame so typed labels read */
function topShade(h = 700, a = 0.55) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, `rgba(8,8,12,${a})`); g.addColorStop(1, 'rgba(8,8,12,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, h); }
/** paper card with a shadow */
function card(x, y, w, h, rot, col = K.P.paper) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 12; rr(-w / 2, -h / 2, w, h, 6); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
/** luggage-style evidence tag with a string hole and typed text */
function tag(x, y, rot, l1, l2, p) {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(x, lerp(y - 140, y, k)); ctx.rotate(rot); ctx.globalAlpha = clamp(p * 3);
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  ctx.beginPath(); ctx.moveTo(-260, -110); ctx.lineTo(200, -110); ctx.lineTo(270, -40); ctx.lineTo(270, 40); ctx.lineTo(200, 110); ctx.lineTo(-260, 110); ctx.closePath(); ctx.fillStyle = '#E9DDBF'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  circle(205, 0, 18, '#8A6A48'); ctx.strokeStyle = '#B23A2E'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(205, 0); ctx.bezierCurveTo(300, 20, 330, -60, 420, -30); ctx.stroke();
  ctx.font = '700 44px FreeMono'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6A5A40'; ctx.fillText(l1, -225, -42); ctx.font = '700 66px FreeMono'; ctx.fillStyle = K.P.red; ctx.fillText(l2, -225, 34);
  ctx.restore();
}
/** tweezers coming in from the top right; tip at (x, y) */
function tweezers(x, y, open = 0.2) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.75); ctx.lineCap = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, s * 4); ctx.lineTo(560, s * (20 + open * 40)); ctx.lineWidth = 22; ctx.strokeStyle = '#7D8794'; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = '#C9D2DC'; ctx.stroke(); }
  ctx.restore();
}
/** a hand-drawn magnifier ring over (x, y) */
function magnifier(x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,250,235,0.12)'; ctx.fill(); ctx.lineWidth = 26; ctx.strokeStyle = '#2E2A26'; ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = '#8B857A'; ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineWidth = 46; ctx.strokeStyle = '#3A2A20'; ctx.beginPath(); ctx.moveTo(x + r * 0.72, y + r * 0.72); ctx.lineTo(x + r * 1.45, y + r * 1.45); ctx.stroke(); ctx.restore();
}
/** wool trouser fabric (twill), a pocket opening and the small hidden fob pocket sewn inside it at (px, py) */
function trousers(px, py, reveal) {
  ctx.fillStyle = '#8B7F6E'; ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.strokeStyle = 'rgba(60,52,42,0.28)'; ctx.lineWidth = 4; for (let i = -60; i < 80; i++) { ctx.beginPath(); ctx.moveTo(i * 30, -200); ctx.lineTo(i * 30 + 900, H + 200); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,245,225,0.08)'; ctx.lineWidth = 2; for (let i = -60; i < 80; i++) { ctx.beginPath(); ctx.moveTo(i * 30 + 12, -200); ctx.lineTo(i * 30 + 912, H + 200); ctx.stroke(); }
  // waistband + belt loop
  ctx.fillStyle = '#7A6F60'; ctx.fillRect(-200, 120, W + 400, 150); ctx.setLineDash([16, 12]); ctx.strokeStyle = '#C9BFA9'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-200, 262); ctx.lineTo(W + 200, 262); ctx.stroke(); ctx.setLineDash([]);
  rr(700, 90, 70, 210, 10); ctx.fillStyle = '#6E6456'; ctx.fill();
  // main pocket opening (curved, dark lining inside)
  ctx.beginPath(); ctx.moveTo(-100, 330); ctx.quadraticCurveTo(420, 380, 820, 1150); ctx.lineTo(1300, 1150); ctx.lineTo(1300, 330); ctx.closePath(); ctx.fillStyle = '#5E5447'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-100, 330); ctx.quadraticCurveTo(420, 380, 820, 1150); ctx.lineWidth = 14; ctx.strokeStyle = '#A39683'; ctx.stroke();
  // the fob pocket: a small welted slit inside, stitched
  const k = eo(clamp(reveal));
  ctx.save(); ctx.translate(px, py); ctx.rotate(-0.25);
  rr(-130, -26, 260, 52, 10); ctx.fillStyle = '#4A4136'; ctx.fill(); rr(-140, -36, 280, 20, 8); ctx.fillStyle = '#9C8F7C'; ctx.fill();
  ctx.setLineDash([12, 9]); ctx.strokeStyle = '#D8CDB5'; ctx.lineWidth = 4; rr(-160, -52, 320, 104, 14); ctx.stroke(); ctx.setLineDash([]);
  if (k > 0) { ctx.globalAlpha = k; ctx.fillStyle = '#F2E8CE'; ctx.shadowColor = 'rgba(255,230,160,0.9)'; ctx.shadowBlur = 30 * k; rr(-18, -40 - 30 * k, 36, 60, 6); ctx.fill(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; }
  ctx.restore();
}
/** an old book: open spread with lines of print; the last page has a torn-out strip (hole) at the bottom */
function bookSpread(x, y, s, hole = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; rr(-470, -330, 940, 660, 14); ctx.fillStyle = '#5B3B2A'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  for (const sd of [-1, 1]) { rr(sd < 0 ? -450 : 6, -310, 444, 620, 6); ctx.fillStyle = '#EDE3C6'; ctx.fill(); }
  const gg = ctx.createLinearGradient(-60, 0, 60, 0); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(0.5, 'rgba(60,40,20,0.35)'); gg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gg; ctx.fillRect(-60, -310, 120, 620);
  ctx.font = `italic 700 30px ${SERIF}`; ctx.fillStyle = '#5A4A36'; ctx.textAlign = 'center'; ctx.fillText('RUBÁIYÁT', -228, -262); ctx.fillText('OMAR KHAYYÁM', 228, -262);
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const lw = 300 - rnd(i * 7 + j + (sd > 0 ? 40 : 0)) * 110; ctx.fillStyle = 'rgba(40,32,24,0.42)'; ctx.fillRect((sd < 0 ? -410 : 46) + (j % 2) * 30, -205 + i * 120 + j * 24, lw, 11); }
  if (hole) { ctx.beginPath(); ctx.moveTo(46, 190); for (let i = 0; i <= 10; i++) ctx.lineTo(46 + i * 37, 190 + (rnd(i + 5) - 0.5) * 16); ctx.lineTo(416, 300); ctx.lineTo(46, 300); ctx.closePath(); ctx.fillStyle = '#7A5A3E'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.restore();
}
const CODE = ['WRGOABABD', 'MLIAOI', 'WTBIMPANETP', 'MLIABOAIAQC', 'ITTMTSAMSTGAB'];
/** the inside back page with the pencilled code; p 0..1 writes it on; scramble 0..1 flickers letters red */
function codePage(x, y, s, p, scramble = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; rr(-400, -470, 800, 940, 8); ctx.fillStyle = '#EAE0C3'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(120,95,60,${0.05 + rnd(i) * 0.06})`; ctx.beginPath(); ctx.arc((rnd(i + 1) - 0.5) * 760, (rnd(i + 2) - 0.5) * 900, 8 + rnd(i + 3) * 30, 0, Math.PI * 2); ctx.fill(); }
  ctx.font = '700 66px FreeMono'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const total = CODE.join('').length; let n = Math.floor(clamp(p) * total);
  CODE.forEach((ln, i) => {
    const show = ln.slice(0, Math.max(0, Math.min(ln.length, n))); n -= ln.length;
    for (let j = 0; j < show.length; j++) {
      let ch = show[j], col = '#4B4A4F';
      if (scramble > 0 && rnd(j * 13 + i * 7 + Math.floor(t * 12)) < scramble * 0.6) { ch = String.fromCharCode(65 + Math.floor(rnd(j + i * 31 + Math.floor(t * 12) * 3) * 26)); col = K.P.red; }
      ctx.fillStyle = col; ctx.fillText(ch, -330 + j * 40 + Math.sin(i * 3 + j) * 2, -300 + i * 140 + Math.sin(j * 1.7 + i) * 4);
    }
    if (i === 1 && n >= 0) { ctx.strokeStyle = '#4B4A4F'; ctx.lineWidth = 5; }
  });
  ctx.restore();
}
/** DNA double helix (2D), turning with phase ph; grow 0..1 draws it from the left */
function helix(cx, cy, len, amp, ph, grow) {
  const n = 26, x0 = cx - len / 2;
  for (let i = 0; i < n * grow; i++) {
    const u = i / (n - 1), x = x0 + u * len, a = u * Math.PI * 4 + ph, y1 = cy + Math.sin(a) * amp, y2 = cy - Math.sin(a) * amp, front = Math.cos(a);
    ctx.strokeStyle = i % 2 ? '#E4322B' : '#E9C46A'; ctx.lineWidth = 10; ctx.globalAlpha = 0.55 + 0.45 * Math.abs(front); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); ctx.globalAlpha = 1;
    circle(x, y1, 15 + 5 * front, '#2C6E8F'); circle(x, y2, 15 - 5 * front, '#3F8FB5');
  }
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.1);
  const cam = camera(40);
  const B = SETS.beachDawn(Human, SETS.subjectMat), MAN = V3(0, 0.55, B.WALL - 0.5);
  const render = (focusP, extra = {}) => { const f = extra.fov || 40; if (cam.fov !== f) { cam.fov = f; cam.updateProjectionMatrix(); } E.render(B.scene, cam, { ...DAWN, focus: cam.position.distanceTo(focusP), aperture: 0.0012, maxblur: 0.008, ...extra }); };
  const look = (p, at) => { cam.position.copy(p); cam.lookAt(at); };
  const toScreen = (v) => { cam.updateMatrixWorld(); const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const filmTop = (t) => K.filmLook(t, 0.35);

  // 0 · cover + hook: the man glowing red against the seawall at dawn, push-in (title card on top for 0.75 s)
  const openShot = (lt, d, t, blit, o = {}) => {
    B.update(t, { note: o.note ?? 0.6 });
    const k = o.loop ? eio(clamp(lt / (o.dur || d))) : eo(clamp(lt / 3.2));
    look(lerpV(o.loop ? V3(-1.25, 0.95, -1.25) : V3(-2.1, 1.35, -2.3), V3(-0.95, 0.85, -0.8), k), V3(0, 0.66, B.WALL - 0.45)); render(MAN, { fov: 44 }); blit(); filmTop(t);
    if (o.halo) halo(o.halo, t);
  };
  const halo = (a, t) => { { const [x, y] = toScreen(B.pocket()), r = 95 + 30 * Math.sin(t * 7), o = { halo: a }; ctx.save(); ctx.globalAlpha = o.halo; const g = ctx.createRadialGradient(x, y, 4, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,240,190,0.95)'); g.addColorStop(0.35, 'rgba(255,214,120,0.45)'); g.addColorStop(1, 'rgba(255,200,100,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  };
  { const nt = Wd('note', 0);
    add({ id: 'S01', at: 0, note: 'medium: the red man against the seawall at dawn, push-in; title card; the note glows in his pocket on "note"', draw(lt, d, t, blit) {
      openShot(lt, d, t, blit, { note: 1, halo: 0.55 + 0.45 * seg(lt, nt - 0.2, nt + 0.3) });
    } });
    cue(0.15, 'slide', { dur: 1.6, gain: 0.3 }); cue(nt, 'tock', { gain: 0.35 }); }

  // 1 · macro on the pocket: the scrap glowing inside; red circle on "spot"
  { const st = cut(1), sp = Wd('spot', 1) - st;
    add({ id: 'S02', at: st, note: 'macro on the trouser pocket, the glowing scrap; red circle on "spot"', draw(lt, d, t, blit) {
      B.update(t, { note: 1 }); const P = B.pocket();
      look(lerpV(P.clone().add(V3(-1.7, 0.75, -0.6)), P.clone().add(V3(-1.15, 0.55, -0.4)), eio(lt / d)), P.clone().add(V3(0, 0.08, 0))); render(P, { fov: 38, aperture: 0.002, maxblur: 0.008 }); blit(); filmTop(t); halo(1, t);
      if (lt > sp - 0.15) { const [x, y] = toScreen(P); K.redCircle(x, y, 150, 120, seg(lt, sp - 0.15, sp + 0.35)); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sp, 'slide', { dur: 0.5, gain: 0.35 }); }

  // 2 · wide establishing: the beach, the wall, the sea; date types on
  { const st = cut(2), su = Wd('suit', 2) - st;
    add({ id: 'S03', at: st, note: 'high wide over the beach and seawall, tiny red figure; date stamp; slow crane down', draw(lt, d, t, blit) {
      B.update(t, { note: 0 }); look(lerpV(V3(5.6, 2.7, -9.0), V3(4.4, 2.2, -7.2), eio(lt / d)), V3(0.3, 1.5, 2)); render(V3(0, 0.5, 1.5), { fov: 52, aperture: 0 }); blit(); filmTop(t); topShade(560, 0.6);
      K.dateStamp('DEC 1, 1948', 'SOMERTON BEACH', clamp(lt / 1.5), 80, 300);
      if (lt > su - 0.1) { const [x, y] = toScreen(MAN); K.redCircle(x, y, 110, 120, seg(lt, su - 0.1, su + 0.4)); }
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.2, 'tock', { gain: 0.35 }); cue(st + su, 'slide', { dur: 0.4, gain: 0.3 }); }

  // 3 · evidence tags drop on the desk: no wallet, no name; then the collar where the label was cut out
  { const st = cut(3), wl = Wd('wallet', 3) - st, nm = Wd('name', 3) - st, tg = Wd('tags', 3) - st;
    add({ id: 'S04', at: st, note: 'desk: tag WALLET NONE, tag NAME UNKNOWN, then the jacket collar with a cut-off label, circled', draw(lt, d, t, blit) {
      cam2(lt, d, 1.0, 1.07, 540, 760, () => {
        desk(540, 760);
        // jacket collar fabric (comes in on "tags")
        const k = eo(seg(lt, tg - 0.25, tg + 0.2));
        if (k > 0) { ctx.save(); ctx.translate(lerp(1400, 560, k), 900); ctx.rotate(-0.06); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 40; rr(-430, -330, 860, 660, 30); ctx.fillStyle = '#6D6A72'; ctx.fill(); ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(40,38,46,0.35)'; ctx.lineWidth = 3; for (let i = -20; i < 20; i++) { ctx.beginPath(); ctx.moveTo(-430, i * 34); ctx.lineTo(430, i * 34 + 20); ctx.stroke(); }
          rr(-430, -330, 860, 150, 30); ctx.fillStyle = '#5C5962'; ctx.fill(); rr(-250, -90, 500, 240, 8); ctx.fillStyle = '#7A7781'; ctx.fill();
          ctx.setLineDash([14, 10]); ctx.strokeStyle = '#E9E2D0'; ctx.lineWidth = 5; rr(-210, -60, 420, 180, 6); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 9; i++) { const x = -200 + i * 50; ctx.strokeStyle = '#E9E2D0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, -60); ctx.lineTo(x + 8, -60 - 18 - rnd(i) * 16); ctx.stroke(); }
          ctx.restore();
          K.redCircle(560, 930, 300, 150, seg(lt, tg + 0.25, tg + 0.75));
          label('LABEL CUT OFF', 560, 1110, seg(lt, tg + 0.35, tg + 0.6), 66, K.P.cream);
        }
        tag(380, 470 - k * 120, -0.08, 'WALLET:', 'NONE', seg(lt, Math.min(0.05, wl - 0.15), wl + 0.1));
        tag(640, 760 - k * 520, 0.06, 'NAME:', 'UNKNOWN', seg(lt, nm - 0.15, nm + 0.25));
      });
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + wl, 'thud', { gain: 0.35 }); cue(st + nm, 'thud', { gain: 0.35 }); cue(st + tg, 'slide', { dur: 0.5, gain: 0.35 }); }

  // 4 · months later: macro of the trousers; a magnifier finds the tiny hidden pocket
  { const st = cut(4), lt0 = Wd('later', 4) - st, pk = Wd('pocket', 4) - st, fd = Wd('find', 4) - st;
    add({ id: 'S05', at: st, note: 'macro trouser fabric; magnifier sweeps and stops on the hidden fob pocket on "pocket"', draw(lt, d, t, blit) {
      cam2(lt, d, 1.0, 1.12, 520, 760, () => {
        trousers(520, 760, seg(lt, pk, pk + 0.5));
        const m = eio(seg(lt, 0.2, fd + 0.4)), mx = lerp(220, 520, m), my = lerp(1050, 760, m);
        magnifier(mx, my, 230);
        if (lt > pk) K.redCircle(520, 760, 230, 110, seg(lt, pk, pk + 0.45));
      });
      label('MONTHS LATER', 540, 420, seg(lt, lt0 - 0.4, lt0), 80, K.P.cream);
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + fd, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + pk, 'tock', { gain: 0.4 }); }

  // 5 · tweezers pull the rolled scrap out; it unrolls big: "Tamám Shud"
  { const st = cut(5), sc = Wd('scrap', 5) - st, tm = Wd('tamam', 5) - st;
    add({ id: 'S06', at: st, note: 'tweezers pull the rolled scrap from the pocket, it flies up and unrolls on "Tamam"', draw(lt, d, t, blit) {
      const pull = eio(seg(lt, 0, sc)), up = eio(seg(lt, sc, tm - 0.15)), un = seg(lt, tm - 0.35, tm + 0.15);
      cam2(lt, d, 1.0, 1.06, 540, 760, () => {
        if (up < 1) { ctx.save(); ctx.globalAlpha = 1 - up; trousers(520, 900, 1); ctx.restore(); }
        if (up > 0) { ctx.save(); ctx.globalAlpha = up; desk(540, 760); ctx.restore(); }
        const sx = lerp(520, 540, up), sy = lerp(lerp(880, 700, pull), 760, up), s = lerp(1.1, 1.3, up);
        scrap(sx, sy, s, lerp(-1.3, -0.05, up), un, 'Tamám Shud', up < 1 ? 0.6 : 0);
        if (up < 0.6) tweezers(sx + 10, sy - 60, 0.15);
      });
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sc, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + tm - 0.1, 'whoosh', { gain: 0.45 }); cue(st + tm, 'tock', { gain: 0.4 }); }

  // 6 · "Persian for: it is finished" — the scrap close, the translation types under it
  { const st = cut(6), fi = Wd('finished', 6) - st, pe = Wd('persian', 6) - st;
    add({ id: 'S07', at: st, note: 'macro on the scrap (tilted, closer); PERSIAN tag, IT IS FINISHED types in red on "finished"', draw(lt, d, t, blit) {
      cam2(lt, d, 1.12, 1.25, 540, 700, () => {
        desk(540, 700); scrap(540, 640, 1.15, 0.05, 1, 'Tamám Shud');
        const n = Math.floor(clamp((lt - fi + 0.1) / 0.45) * 16), tx = '"IT IS FINISHED"';
        ctx.save(); ctx.font = '700 70px FreeMono'; ctx.textAlign = 'center'; ctx.fillStyle = K.P.red; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 8; if (n > 0) ctx.fillText(tx.slice(0, n), 540, 940); ctx.restore();
      });
      label('PERSIAN', 540, 420, seg(lt, pe, pe + 0.3), 84, K.P.cream);
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + fi, 'thud', { gain: 0.5 }); }

  // 7 · the poetry book: the scrap flies into the hole torn from the last page
  { const st = cut(7), bk = Wd('book', 7) - st, tn = Wd('torn', 7) - st;
    add({ id: 'S08', at: st, note: 'open book (Rubaiyat); the scrap flies into the torn strip of the last page on "book"', draw(lt, d, t, blit) {
      cam2(lt, d, 1.04, 1.0, 540, 800, () => {
        desk(540, 800); bookSpread(540, 800, 1.0, true);
        const f = eio(seg(lt, tn, bk + 0.2)); scrap(lerp(540, 770, f), lerp(380, 1045, f), lerp(1.3, 0.56, f), lerp(0.2, 0, f), 1, 'Tamám Shud');
        if (f >= 1) K.redCircle(770, 1045, 240, 90, seg(lt, bk + 0.2, bk + 0.6));
      });
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + bk + 0.15, 'tock', { gain: 0.4 }); }

  // 8 · the back of the book: pencilled letters write on (the code)
  { const st = cut(8), cd = Wd('code', 8) - st;
    add({ id: 'S09', at: st, note: 'inside back page; the pencil code writes on, finishing on "code"', draw(lt, d, t, blit) {
      cam2(lt, d, 0.98, 1.05, 540, 760, () => { desk(540, 760); codePage(540, 760, 0.95, seg(lt, 0.2, cd + 0.1)); });
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.3, 'slide', { dur: 1.6, gain: 0.25 }); cue(st + cd, 'tock', { gain: 0.4 }); }

  // 9 · nobody has ever cracked it: close on the code, letters flicker, stamp
  { const st = cut(9), ck = Wd('cracked', 9) - st;
    add({ id: 'S10', at: st, note: 'close on the code, letters flicker red (decoding attempts); NEVER CRACKED stamp on "cracked"', draw(lt, d, t, blit) {
      cam2(lt, d, 1.45, 1.6, 560, 620, () => { desk(540, 760); codePage(540, 760, 0.95, 1, lt < ck ? 0.8 : 0, t); });
      stamp('NEVER CRACKED', 540, 1060, seg(lt, ck, ck + 0.25), -0.12, 80);
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.35 }); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.25 }); cue(st + ck, 'slam'); }

  // 10 · seventy years with no name: low side angle along the wall; THE SOMERTON MAN types on
  { const st = cut(10), sm = Wd('somerton', 10) - st, kn = Wd('knew', 10) - st;
    add({ id: 'S11', at: st, note: 'low angle along the seawall toward the red figure, slow track; THE SOMERTON MAN / NAME: UNKNOWN', draw(lt, d, t, blit) {
      B.update(t, { note: 0 }); look(lerpV(V3(3.6, 0.32, 0.5), V3(2.5, 0.42, 0.2), eio(lt / d)), V3(-0.2, 0.75, B.WALL - 0.3)); render(MAN, { fov: 46 }); blit(); filmTop(t); topShade(760, 0.65);
      K.dateStamp('70+ YEARS', 'NO NAME', clamp(lt / 1.4), 80, 300);
      if (lt > sm - 0.1) label('"THE SOMERTON MAN"', 540, 580, seg(lt, sm - 0.1, sm + 0.2), 76, K.P.cream);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sm, 'tock', { gain: 0.35 }); }

  // 11 · 2022: a hair under the lens becomes a DNA helix
  { const st = cut(11), dn = Wd('dna', 11) - st, hr = Wd('hair', 11) - st, nmd = Wd('named', 11) - st;
    add({ id: 'S12', at: st, note: 'microscope circle: a single hair, zoom, it becomes a turning DNA helix on "named"', draw(lt, d, t, blit) {
      desk(540, 800);
      const z = eio(seg(lt, hr - 0.3, nmd)), hx = seg(lt, dn - 0.2, dn + 0.4);
      ctx.save(); ctx.beginPath(); ctx.arc(540, 800, 430, 0, Math.PI * 2); ctx.fillStyle = '#EEF3F2'; ctx.fill(); ctx.clip();
      const g = ctx.createRadialGradient(540, 800, 100, 540, 800, 430); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(150,170,175,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 300, W, 1000);
      ctx.save(); ctx.globalAlpha = 1 - seg(lt, nmd - 0.5, nmd); ctx.translate(540, 800); ctx.scale(lerp(1, 3.2, z), lerp(1, 3.2, z)); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-460, 120); ctx.bezierCurveTo(-200, -40, 120, 140, 460, -90); ctx.lineWidth = 18; ctx.strokeStyle = '#4A3326'; ctx.stroke(); ctx.lineWidth = 5; ctx.strokeStyle = '#8A6A50'; ctx.stroke(); ctx.restore();
      if (lt > nmd - 0.5) { ctx.globalAlpha = seg(lt, nmd - 0.5, nmd); helix(540, 800, 760, 150, t * 2.4, seg(lt, nmd - 0.5, nmd + 0.4)); ctx.globalAlpha = 1; }
      ctx.restore();
      ctx.lineWidth = 34; ctx.strokeStyle = '#2E2A26'; ctx.beginPath(); ctx.arc(540, 800, 445, 0, Math.PI * 2); ctx.stroke();
      K.dateStamp('2022', 'DNA FROM HIS HAIR', clamp(lt / 1.2), 80, 220);
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + dn, 'tock', { gain: 0.35 }); cue(st + nmd - 0.4, 'sparkle', { dur: 0.8, gain: 0.25 }); }

  // 12 · the name: an ID card with a glowing faceless polaroid; lines type on their words
  { const st = cut(12), wb = Wd('webb', 12) - st, en = Wd('engineer', 12) - st, mb = Wd('melbourne', 12) - st;
    add({ id: 'S13', at: st, note: 'ID card: CARL "CHARLES" WEBB on "Webb", ENGINEER, MELBOURNE type on their words; circle the name', draw(lt, d, t, blit) {
      cam2(lt, d, 1.0, 1.08, 540, 800, () => {
        desk(540, 800); const k = eob(clamp(lt / 0.4));
        ctx.save(); ctx.translate(540, lerp(1300, 800, k)); card(0, 0, 940, 700, -0.02); ctx.restore();
        ctx.save(); ctx.translate(0, lerp(500, 0, k));
        K.polaroid(280, 760, 1.25, -0.06, 'glow');
        const ty = (txt, x, y, s, size, col) => { const n = Math.floor(clamp((lt - s) / 0.35) * txt.length); if (n <= 0) return; ctx.font = `700 ${size}px FreeMono`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(txt.slice(0, n), x, y); };
        ty('CARL WEBB', 470, 600, wb - 0.35, 66, K.P.ink); ty('"CHARLES"', 470, 675, wb, 46, '#6A5A40');
        ty('ENGINEER', 470, 800, en - 0.1, 56, K.P.ink); ty('MELBOURNE', 470, 900, mb - 0.1, 56, K.P.ink);
        ty('BORN 1905', 470, 1000, mb + 0.3, 40, '#6A5A40');
        if (lt > wb + 0.2) K.redCircle(640, 598, 220, 52, seg(lt, wb + 0.2, wb + 0.6));
        ctx.restore();
      });
      filmTop(t);
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + wb, 'thud', { gain: 0.45 }); cue(st + en, 'tock', { gain: 0.3 }); cue(st + mb, 'tock', { gain: 0.3 }); }

  // 13 · but how he died: high angle from behind-left, the man dims
  { const st = cut(13), wh = Wd('what', 13) - 0.1;
    add({ id: 'S14', at: st, note: 'high three-quarter angle over the man; he dims on "died"', draw(lt, d, t, blit) {
      const dd = Wd('died', 13) - st;
      B.update(t, { man: lerp(1, 0.45, eio(seg(lt, dd - 0.2, dd + 0.6))), note: 0 }); look(lerpV(V3(-2.6, 2.4, -1.6), V3(-2.0, 2.0, -1.0), eio(lt / d)), V3(0, 0.45, B.WALL - 0.4)); render(MAN, { fov: 44 }); blit(); filmTop(t); topShade(700, 0.6);
      label('CAUSE OF DEATH: ?', 540, 400, seg(lt, dd, dd + 0.3), 74, K.P.cream);
    } });
    cue(st, 'whoosh', { gain: 0.4 });
    // 14 · what that note meant: the scrap once more, on the desk, a red question mark
    const st2 = wh, nb = Wd('nobody', 13) - 0.12;
    add({ id: 'S15', at: st2, note: 'the scrap on the desk, push-in, big red question mark on "meant"', draw(lt, d, t, blit) {
      const me = Wd('meant', 13) - st2;
      cam2(lt, d, 1.0, 1.15, 540, 760, () => { desk(540, 760); scrap(540, 760, 1.3, -0.04, 1, 'Tamám Shud'); });
      if (lt > me - 0.1) { ctx.save(); ctx.globalAlpha = seg(lt, me - 0.1, me + 0.15); ctx.font = '900 300px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = K.P.red; ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 20; ctx.fillText('?', 540, 420); ctx.restore(); }
      filmTop(t);
    } });
    cue(st2, 'whoosh', { gain: 0.35 });
    // 15 · nobody knows: back to the opening frame (loops to the cover), STILL UNKNOWN stamp
    add({ id: 'S16', at: nb, note: 'back on the opening framing (loop): the red man at the seawall; STILL A MYSTERY stamp on "knows"', draw(lt, d, t, blit) {
      const kw = Wd('knows', 13) - nb;
      openShot(lt, d, t, blit, { note: 0.6, dur: d + 3, loop: true });
      stamp('STILL A MYSTERY', 540, 300, seg(lt, kw, kw + 0.25), -0.08, 76);
    } });
    cue(nb, 'whoosh', { gain: 0.35 }); cue(Wd('knows', 13), 'slam'); }

  return { shots: S, cues: CUES };
}
