// WHY DO YOU GET GOOSEBUMPS?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const C3 = K.C3;
const WINTER = '#DCE6EE', DUSK = '#2B3550';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i) - 0.04;
  // goosebumps (and optional hairs) popping along a hero's forearm, elbow -> hand, in film coords
  const armBumps = (HX, HY, HS, pose, k, hairLen = 0, side = 1) => {
    const ex = HX + pose.e[0] * HS * side, ey = HY + pose.e[1] * HS, hx = HX + pose.h[0] * HS * side, hy = HY + pose.h[1] * HS;
    for (let i = 0; i < 12; i++) { const u = 0.12 + (i / 11) * 0.78, px = lerp(ex, hx, u) + (rnd(i) - 0.5) * 30 * HS, py = lerp(ey, hy, u) + (rnd(i + 4) - 0.5) * 26 * HS, b = clamp(k * 1.6 - (i / 11) * 0.6);
      if (b <= 0) continue; const R = 7 * HS * eob(clamp(b));
      ctx.beginPath(); ctx.arc(px + 2, py + 3, R * 1.1, 0, Math.PI * 2); ctx.fillStyle = C.skinShade; ctx.fill(); ctx.beginPath(); ctx.arc(px - R * 0.25, py - R * 0.3, R * 0.45, 0, Math.PI * 2); ctx.fillStyle = '#F3CDB6'; ctx.fill();
      if (hairLen > 0) { ctx.strokeStyle = C.hair; ctx.lineWidth = 5 * HS; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (rnd(i + 8) - 0.5) * 10 * HS, py - hairLen * HS * (0.7 + rnd(i + 2) * 0.6)); ctx.stroke(); } }
  };
  const winterRoom = (t, lt) => { fillAll(WINTER); K.windowView(60, 150, 380, 460, 'winter', t); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1640, W + 600, 700); for (let i = 0; i < 9; i++) { const x = ((rnd(i) * W + lt * (260 + rnd(i + 3) * 200)) % (W + 120)) - 60, y = 160 + rnd(i + 20) * 1000 + Math.sin(lt * 3 + i) * 40; K.snowflake(x, y, 18 + rnd(i + 7) * 14, lt * 2 + i, 0.85, '#9DBAD3'); } };
  const snow = (t, n = 40, a = 1, r0 = 10) => { for (let i = 0; i < n; i++) { const x = rnd(i) * W + Math.sin(t * 1.3 + i) * 30, y = ((rnd(i + 50) * H + t * (120 + rnd(i + 9) * 120)) % (H + 100)) - 50; K.snowflake(x, y, r0 + rnd(i + 3) * 12, t * 0.6 + i, a); } };

  // ── 1 · TITLE CARD (frame 0 = cover): giant close-up of a forearm in an icy wind; goosebumps POP up across it ──
  {
    const st = cut(0);
    add({ id: 'S01', at: st, cam: [540, 860], zoom: 0.1, note: 'cover: huge forearm close-up, bumps raised; then an icy gust, the hairs flatten and the bumps pop up in a wave wrist to elbow',
      draw(lt, d, t) {
        fillAll('#BFD7EA');
        for (let i = 0; i < 16; i++) { const x = ((rnd(i) * (W + 300) + lt * (900 + rnd(i + 2) * 500)) % (W + 300)) - 150, y = rnd(i + 30) * H; ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 120 - rnd(i) * 80, y); ctx.stroke(); ctx.restore(); }
        const shake = lt > 0.15 && lt < 1.6 ? Math.sin(lt * 70) * 7 : 0;
        const pop = (i) => { const c = i % 8, o = (7 - c) / 7 * 0.55 + rnd(i) * 0.12; return lt < 0.25 ? 1 : lt < 0.4 ? 1 - eo(seg(lt, 0.25, 0.4)) : eob(seg(lt, 0.48 + o, 0.7 + o)); };
        ctx.save(); ctx.translate(640 + shake, 900); ctx.rotate(-0.35);
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.beginPath(); ctx.roundRect(-640, -340, 1700, 720, 360); ctx.fill(); ctx.restore();
        K.skinMacro(-660, -380, 1700, 720, pop, { n: 36, len: 150, thick: 15, bumpR: 58, r: 360, t });
        ctx.fillStyle = C.shirt; ctx.beginPath(); ctx.roundRect(-1000, -420, 480, 800, 70); ctx.fill(); ctx.fillStyle = C.shirtShade; ctx.fillRect(-560, -420, 40, 800);
        ctx.restore();
        for (let i = 0; i < 5; i++) K.snowflake(150 + i * 200 + Math.sin(lt * 2 + i) * 30, 260 + rnd(i + 11) * 200 + ((lt * 160) % 120), 34, lt * 1.5 + i, 0.95);
        if (lt > 0.42) bigText('BRRR!', 760, 1180, 130, C.white, -0.08, eob(seg(lt, 0.42, 0.7)));
      } });
    cue(st + 0.15, 'whoosh', { gain: 0.6 }); for (let k = 0; k < 6; k++) cue(st + 0.45 + k * 0.11, 'pop', { gain: 0.35 });
  }

  // ── 2 · "Your skin still thinks you have fur": shivering hero in a cold room, bumps pop on his arms, then a fur coat BURSTS out on "fur" ──
  {
    const st = cut(1), f = at('fur', 1) - st, th = at('thinks', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.1, note: 'cold room, snow at the window; hero big, shivering, bumps popping on both arms; fur coat bursts out on "fur"',
      draw(lt, d, t) {
        winterRoom(t, lt);
        const HX = 600, HY = 1240, HS = 1.85, on = lt > f;
        const g = on ? eob(seg(lt, f, f + 0.35)) : lt > th ? 0.22 * eo(seg(lt, th, th + 0.4)) : 0;
        const shv = !on ? Math.sin(lt * 55) * 9 : 0, mx = HX + shv;
        K.furCoat(mx, HY, HS, g, t);
        const aR = K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0.1, 0.45)));
        K.man({ x: mx, y: HY, s: HS, arm: aR, armL: K.ARM.hip, eyes: on ? 'wide' : 'closed', mouth: on ? 'o' : 'flat', frown: !on, brow: lt > th ? 0.7 : 0.3 });
        if (!on) { armBumps(mx, HY, HS, aR, seg(lt, 0.3, 1.0)); armBumps(mx, HY, HS, K.ARM.hip, seg(lt, 0.5, 1.2), 0, -1); bigText('BRRR', 250, 760, 120, C.white, 0.1, eob(seg(lt, 0.1, 0.4))); }
        if (on) { K.shockLines(mx, HY - 560, 330, 1 - seg(lt, f + 0.3, f + 0.8)); bigText('FLUFF!', 270, 740, 140, C.yellow, -0.12, eob(seg(lt, f, f + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'pop', { gain: 0.35 }); cue(st + 0.6, 'pop', { gain: 0.3 }); cue(st + f, 'boing', { gain: 0.55 });
  }

  // ── 3 · "Every hair has a tiny muscle at its root": skin cross-section, camera dives down the hair; MUSCLE tag ──
  {
    const st = cut(2), m = at('muscle', 2) - st, r = at('root', 2) - st;
    add({ id: 'S03', at: st, cam: [480, 980], zoom: 0.16, note: 'skin cross-section; push down along the hair; MUSCLE tag on "muscle", ROOT on "root"',
      draw(lt, d, t) {
        fillAll(C.sky);
        const P = K.skinCut(600, 640, 1.05, { pull: 0, t });
        if (lt > m) K.tag('MUSCLE', 720, 1010, P.muscle[0], P.muscle[1], 104, eob(seg(lt, m, m + 0.3)));
        if (lt > r) K.tag('ROOT', 230, 1110, P.root[0], P.root[1], 104, eob(seg(lt, r, r + 0.3)));
        if (lt < m) K.tag('HAIR', 840, 330, P.tip[0] - 40, P.tip[1] + 50, 104, eob(seg(lt, 0.15, 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + m + 0.05, 'pop'); cue(st + r + 0.05, 'pop');
  }

  // ── 4a · "when you're cold or scared": hero shivers by a winter window, then jumps (scared) ──
  {
    const st = cut(3), sc = at('scared', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.08, note: 'hero shivers by a snowy window; on "scared" the room goes dark and he jumps, eyes wide',
      draw(lt, d, t) {
        const dark = lt > sc;
        fillAll(dark ? DUSK : WINTER);
        K.windowView(120, 230, 360, 420, 'winter', t);
        if (dark) { ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = DUSK; ctx.fillRect(100, 210, 400, 460); ctx.restore(); }
        const jump = dark ? -60 * Math.sin(Math.PI * seg(lt, sc, sc + 0.35)) : 0;
        const shiv = dark ? 0 : Math.sin(lt * 60) * 7;
        K.man({ x: 640 + shiv, y: 1150 + jump, s: 1.3, eyes: dark ? 'wide' : 'closed', mouth: dark ? 'o' : 'flat', frown: !dark, brow: dark ? 1 : 0,
          arm: dark ? K.ARM.wave : K.ARM.hip, armL: dark ? K.ARM.wave : K.ARM.hip });
        if (!dark) { for (let i = 0; i < 6; i++) K.snowflake(560 + i * 90 - 200, 300 + ((lt * 140 + i * 90) % 500), 22, lt + i, 0.9); bigText('BRRR', 900, 420, 90, C.white, 0.1, eob(seg(lt, 0.2, 0.5))); }
        else { K.shockLines(640, 640 + jump, 260, 1 - seg(lt, sc + 0.3, sc + 0.7)); bigText('!', 900, 450, 160, C.yellow, 0.1, eob(seg(lt, sc, sc + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.8, gain: 0.35 }); cue(st + sc, 'boing', { gain: 0.5 });
  }

  // ── 4b · "a nerve makes it squeeze": macro on muscle; yellow signal runs down the nerve, muscle squeezes ──
  {
    const st = at('nerve', 3) - 0.12, sq = at('squeeze', 3) - st;
    add({ id: 'S05', at: st, cam: [560, 760], zoom: 0.12, note: 'close-up: signal pulse travels down the nerve to the muscle; muscle tightens on "squeeze"',
      draw(lt, d, t) {
        fillAll(C.sky);
        const sig = clamp(lt / Math.max(0.3, sq));
        const P = K.skinCut(440, 420, 1.55, { pull: lt > sq ? 0.25 * eo(seg(lt, sq, sq + 0.4)) : 0, signal: sig < 1 ? sig : 0, t });
        K.tag('NERVE', 780, 1120, P.nerveEnd[0] + 140, P.nerveEnd[1] + 100, 104, eob(seg(lt, 0.05, 0.35)));
        if (lt > sq) { K.burst(P.muscle[0], P.muscle[1], 0.9, 1 - seg(lt, sq + 0.2, sq + 0.6)); bigText('SQUEEZE!', 540, 240, 100, C.yellow, -0.06, eob(seg(lt, sq, sq + 0.3))); }
      } });
    cue(st, 'whoosh', { gain: 0.6 }); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + sq, 'thud', { gain: 0.6 });
  }

  // ── 5 · "It yanks the hair straight up": the whole hair swings upright ──
  {
    const st = cut(4), y = at('yanks', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.1, note: 'mid cross-section: the muscle pulls, the hair swings upright on "yanks"',
      draw(lt, d, t) {
        fillAll(C.sky);
        const p = lerp(0.25, 1, eob(seg(lt, y, y + 0.45)));
        const P = K.skinCut(520, 820, 1.1, { pull: p, t });
        if (lt > y && lt < y + 0.7) K.speedLines(P.tip[0] + 60, P.tip[1] + 40, 1 - seg(lt, y + 0.3, y + 0.7));
        if (lt > y + 0.3) K.arrow(P.tip[0] + 110, P.tip[1] + 140, 140, -Math.PI / 2, eo(seg(lt, y + 0.3, y + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + y, 'zip', { gain: 0.5 });
  }

  // ── 6 · "and the skin around it bumps up": top-down macro, bumps pop one by one ──
  {
    const st = cut(5), b = at('bumps', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 820], zoom: 0.16, note: 'top-down skin macro; hairs stand and bumps pop one by one from "bumps"; GOOSEBUMP tag',
      draw(lt, d, t) {
        const order = (i) => rnd(i + 33) * 0.6;
        K.skinMacro(-60, -60, W + 120, H + 120, (i) => eo(seg(lt, b - 0.5 + order(i), b - 0.2 + order(i))), { n: 24, len: 140, thick: 14, bumpR: 56, t });
        if (lt > b - 0.45) K.pill('GOOSEBUMPS!', 540, 330, 118, C.ink, C.white, eob(seg(lt, b - 0.45, b - 0.15)));
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 5; k++) cue(st + Wd('bumps', 5) - st - 0.3 + k * 0.12, 'pop', { gain: 0.35 });
  }

  // ── 7 · "On furry animals, raised fur traps warm air": fur close-up, warm-air pockets fill in, cold arrows bounce ──
  {
    const st = cut(6), r = at('raised', 6) - st, w = at('warm', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.12, note: 'orange fur macro; fur rises on "raised"; warm air pockets appear between the hairs on "warm"; cold arrows bounce off',
      draw(lt, d, t) {
        fillAll(WINTER);
        const up = eo(seg(lt, r, r + 0.5));
        K.skinMacro(-60, 420, W + 120, 800, up, { n: 28, len: 220, thick: 18, color: C3.catShade, base: C3.cat, shade: C3.catShade, t });
        if (lt > w) for (let i = 0; i < 12; i++) { const a = eob(seg(lt, w + i * 0.05, w + i * 0.05 + 0.3)); if (a > 0) { ctx.save(); ctx.globalAlpha = 0.75; K.burst(80 + (i % 4) * 300 + rnd(i) * 80, 560 + Math.floor(i / 4) * 230 + rnd(i + 2) * 60, 0.35 * a, 1); ctx.restore(); } }
        for (let i = 0; i < 3; i++) { const u = (lt * 0.9 + i * 0.33) % 1, bounce = up > 0.5 ? (u < 0.5 ? u : 1 - u) : u; K.snowflake(200 + i * 330, lerp(120, 460, bounce * 2), 30, t, 0.95, '#7FA7C9'); }
        if (lt > w) K.pill('WARM AIR', 540, 300, 104, C.red, C.white, eob(seg(lt, w, w + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + r, 'slide', { dur: 0.5, gain: 0.5 }); cue(st + w, 'sparkle', { dur: 0.6, gain: 0.4 });
  }

  // ── 8 · "a scared cat puffs up to look bigger": cat puffs, dashed outline of its old size ──
  {
    const st = cut(7), p = at('puffs', 7) - st, bg = at('bigger', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 900], zoom: 0.1, note: 'cat side view; puffs up on "puffs"; BIGGER pill on "bigger"',
      draw(lt, d, t) {
        fillAll(C.bg); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1120, W + 600, 900);
        const pf = lt > p ? eob(seg(lt, p, p + 0.4)) : 0, sh = lt > p && lt < p + 0.5 ? Math.sin(lt * 80) * 6 : 0;
        K.cat(560 + sh, 970 - pf * 30, lerp(1.05, 1.2, pf), pf, t);
        if (lt > bg) { ctx.save(); ctx.setLineDash([20, 16]); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.globalAlpha = 0.5 * eo(seg(lt, bg, bg + 0.3)); ctx.beginPath(); ctx.ellipse(560, 900, 290, 150, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        if (lt > p + 0.25) K.pill('BIGGER!', 540, 300, 150, C.ink, C.white, eob(seg(lt, p + 0.25, p + 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + p, 'boing', { gain: 0.6 }); cue(st + bg, 'pop');
  }

  // ── 9 · "But we lost most of our fur": hero full body, fur coat shrinks away, tufts fall ──
  {
    const st = cut(8), l = at('lost', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 900], zoom: 0.06, note: 'wide: hero in a fur coat; it shrinks and tufts fall on "lost"',
      draw(lt, d, t) {
        fillAll(C.bg); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1700, W + 600, 700);
        const g = 1 - eo(seg(lt, l, l + 0.6));
        K.furCoat(540, 960, 1.2, g, t);
        K.man({ x: 540, y: 960, s: 1.2, eyes: lt > l + 0.3 ? 'wide' : 'n', mouth: lt > l + 0.3 ? 'o' : 'smile', armL: K.ARM.down, arm: lt > l + 0.3 ? K.armPose(K.ARM.down, K.ARM.hip, eo(seg(lt, l + 0.3, l + 0.6))) : K.ARM.down });
        if (lt > l) for (let i = 0; i < 10; i++) { const u = seg(lt, l + i * 0.04, l + i * 0.04 + 0.9); if (u > 0 && u < 1) { const fx = 220 + rnd(i) * 640, fy = lerp(450 + rnd(i + 1) * 500, 1700, u * u); ctx.save(); ctx.translate(fx, fy); ctx.rotate(u * 4 + i); ctx.fillStyle = C.hair; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, rr = k % 2 ? 34 : 18; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.restore(); } }
      } });
    cue(st, 'whoosh'); cue(st + l, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + l + 0.8, 'thud', { gain: 0.4 });
  }

  // ── 10 · "so we just get bumps": hero close-up looks down at his bumpy arm, unimpressed ──
  {
    const st = cut(9), b = at('bumps', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.1, note: 'close-up: hero holds up his forearm, bumps pop on it on "bumps", flat unimpressed face',
      draw(lt, d, t) {
        fillAll(C.bg);
        const HX = 470, HY = 1260, HS = 1.75, a = K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0, 0.35)));
        K.man({ x: HX, y: HY, s: HS, arm: a, mouth: 'flat', look: 1, brow: lt > b ? 0.5 : 0.2 });
        const ex = HX + 140 * HS, ey = HY - 170 * HS, hx = HX + (a.h[0]) * HS, hy = HY + a.h[1] * HS;
        for (let i = 0; i < 9; i++) { const u = 0.3 + (i / 8) * 0.65, px = lerp(ex, hx, u) + (rnd(i) - 0.5) * 34, py = lerp(ey, hy, u) + (rnd(i + 4) - 0.5) * 30, k = eob(seg(lt, b + i * 0.04, b + i * 0.04 + 0.25)); if (k > 0) { ctx.beginPath(); ctx.arc(px, py, 9 * k, 0, Math.PI * 2); ctx.fillStyle = C.skinShade; ctx.fill(); ctx.beginPath(); ctx.arc(px - 2, py - 3, 4 * k, 0, Math.PI * 2); ctx.fillStyle = '#F3CDB6'; ctx.fill(); } }
        if (lt > b + 0.2) K.pill('JUST BUMPS', 540, 300, 92, C.ink, C.white, eob(seg(lt, b + 0.2, b + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + b, 'pop', { gain: 0.4 }); cue(st + b + 0.15, 'pop', { gain: 0.3 });
  }

  // ── 11 · "from cold, fear, even a great song": three icons pop on their words, then the hero with headphones ──
  {
    const st = cut(10), c1 = at('cold', 10) - st, c2 = at('fear', 10) - st, c3 = at('song', 10) - st, g = at('great', 10) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.08, note: 'snowflake / scared face / music note pop on their words; on "great" the hero (headphones, eyes closed) and notes',
      draw(lt, d, t) {
        fillAll(C.bg);
        if (lt < g) {
          const ic = (i, at0) => eob(seg(lt, at0, at0 + 0.25));
          const s1 = ic(0, c1), s2 = ic(1, c2);
          if (s1 > 0) { ctx.save(); ctx.translate(270, 760); ctx.scale(s1, s1); ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.fillStyle = '#7FA7C9'; ctx.fill(); K.snowflake(0, 0, 110, 0, 1); ctx.restore(); }
          if (s2 > 0) { ctx.save(); ctx.translate(810, 760); ctx.scale(s2, s2); ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.fillStyle = DUSK; ctx.fill(); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.arc(810, 760, 170 * s2, 0, Math.PI * 2); ctx.clip(); K.man({ x: 810, y: 760 + 400 * 0.7 * s2, s: 0.7 * s2, eyes: 'wide', mouth: 'o', brow: 1 }); ctx.restore(); }
        } else {
          const k = eo(seg(lt, g, g + 0.3));
          K.man({ x: 540, y: 1250, s: 1.55, eyes: 'closed', mouth: 'smile', brow: 0.3, arm: K.ARM.down });
          K.headphones(540, 1250, 1.55);
          for (let i = 0; i < 4; i++) { const u = (lt - g) * 0.7 + i * 0.25; K.note(220 + (i % 2) * 640 + Math.sin(u * 5) * 30, 680 - ((u * 300) % 420), 0.8, Math.sin(u * 4) * 0.3, k * (1 - ((u * 300) % 420) / 420)); }
          if (lt > c3) bigText('CHILLS!', 540, 260, 110, C.yellow, -0.08, eob(seg(lt, c3 + 0.1, c3 + 0.4)));
        }
      } });
    cue(st, 'whoosh'); cue(st + c1, 'pop'); cue(st + c2, 'pop'); cue(st + g, 'whoosh', { gain: 0.5 }); cue(st + c3, 'sparkle', { dur: 0.7, gain: 0.4 });
  }

  // ── 12 · "Useless, right? Wait.": USELESS? pill + shrug; on "Wait" finger up, eyes wide ──
  {
    const st = cut(11), w = at('wait', 11) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.14, note: 'hero shrugs under a USELESS? stamp; on "wait" finger up, wide eyes, stamp gets a red X',
      draw(lt, d, t) {
        fillAll(C.bg);
        const wt = lt > w;
        K.man({ x: 540, y: 1220, s: 1.6, eyes: wt ? 'wide' : 'n', mouth: wt ? 'o' : 'smirk', smirk: !wt, brow: wt ? 1 : 0.3, arm: wt ? K.ARM.point : K.ARM.hip, armL: wt ? K.ARM.down : K.ARM.hip, finger: wt ? 0 : null });
        K.pill('USELESS?', 540, 290, 104, C.ink, C.white, eob(seg(lt, 0.05, 0.35)));
        if (wt) { K.redX(540, 290, lerp(0.9, 0.5, eo(seg(lt, w, w + 0.2))), clamp(seg(lt, w, w + 0.15) * 3)); K.shockLines(540, 560, 230, 1 - seg(lt, w + 0.3, w + 0.8)); }
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + w, 'slam', { gain: 0.6 });
  }

  // ── 13 · "In twenty twenty, Harvard scientists found, in mice": full lab: big 2020 board, flasks, mouse scurries to centre on "mice" ──
  {
    const st = cut(12), m = at('mice', 12) - st, h = at('harvard', 12) - st;
    const flask = (x, y, s, col, lt) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.moveTo(-30, -200); ctx.lineTo(30, -200); ctx.lineTo(30, -110); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.lineTo(-30, -110); ctx.closePath(); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-72, -55); ctx.lineTo(72, -55); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.closePath(); ctx.fill(); for (let i = 0; i < 3; i++) { const u = (lt * 0.8 + i / 3) % 1; ctx.beginPath(); ctx.arc(Math.sin(i * 2 + lt * 3) * 12, -60 - u * 220, 12 * (1 - u) + 4, 0, Math.PI * 2); ctx.fillStyle = col; ctx.globalAlpha = 1 - u; ctx.fill(); ctx.globalAlpha = 1; } ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-30, -200); ctx.lineTo(30, -200); ctx.lineTo(30, -110); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.lineTo(-30, -110); ctx.closePath(); ctx.stroke(); ctx.restore(); };
    add({ id: 'S14', at: st, cam: [540, 800], zoom: 0.08, note: 'lab: big chalkboard "2020 · CELL STUDY"; HARVARD pill; bubbling flasks; mouse scurries to the middle of the bench on "mice"',
      draw(lt, d, t) {
        fillAll(K.C2.wall);
        K.board(50, 130, 980, 560);
        ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.font = '900 330px Inter'; ctx.globalAlpha = eo(seg(lt, 0, 0.25)); ctx.fillText('2020', 540, 480); ctx.font = '900 104px Inter'; ctx.fillText('CELL STUDY', 540, 630); ctx.globalAlpha = 1;
        if (lt > h) K.pill('HARVARD', 540, 770, 100, C.red, C.white, eob(seg(lt, h, h + 0.3)));
        ctx.fillStyle = C.pot; ctx.fillRect(-300, 1120, W + 600, 60); ctx.fillStyle = K.C2.doorShade; ctx.fillRect(-300, 1180, W + 600, 900);
        flask(150, 1120, 1.15, '#6BCB77', lt); flask(950, 1120, 0.9, '#4FD1E8', lt + 0.5);
        const mx = lerp(1500, 580, eo(seg(lt, m - 0.35, m + 0.15)));
        K.mouse(mx, 1030, 1.0, t);
        if (lt > m + 0.15) K.shockLines(mx - 180, 960, 150, 1 - seg(lt, m + 0.4, m + 0.9));
      } });
    cue(st, 'whoosh'); cue(st + h, 'pop'); cue(st + m - 0.35, 'zip', { gain: 0.45 });
  }

  // ── 14 · "the same nerve wakes up stem cells": cross-section, signal runs to the stem cells, they light up on "wakes" ──
  {
    const st = cut(13), wk = at('wakes', 13) - st, sc = at('stem', 13) - st;
    add({ id: 'S15', at: st, cam: [460, 900], zoom: 0.16, note: 'cross-section close on the follicle: the signal runs to the stem cells, they light up green on "wakes"; STEM CELLS tag',
      draw(lt, d, t) {
        fillAll(C.sky);
        const sig = 1 + clamp(lt / Math.max(0.3, wk));
        const P = K.skinCut(760, 160, 1.9, { pull: 0.6, signal: sig < 2 ? sig : 0, stem: lt > wk ? eo(seg(lt, wk, wk + 0.3)) : 0, t });
        void P;
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + wk, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + sc, 'pop');
  }

  // ── 15 · "and if the cold sticks around, they grow new hair": mouse in the snow grows a fluffy coat on "grow" ──
  {
    const st = cut(14), c = at('cold', 14) - st, g = at('grow', 14) - st;
    add({ id: 'S16', at: st, cam: [540, 860], zoom: 0.14, note: 'mouse in falling snow shivers; calendar pages flip; it grows a fluffy coat on "grow"; NEW HAIR pill',
      draw(lt, d, t) {
        fillAll(WINTER);
        ctx.fillStyle = C.white; ctx.fillRect(-300, 1120, W + 600, 900);
        snow(t, 30, lt > c ? 1 : 0.5);
        const fur = eo(seg(lt, g, g + 0.6));
        K.mouse(520, 1000, 1.45, t, fur, fur < 0.5 ? 1 : 0);
        const days = Math.min(30, Math.floor(clamp(seg(lt, c, g)) * 30) + 1);
        K.calendar(820, 360, 0.38, String(days), 'DAYS');
        if (lt > g + 0.2) K.pill('NEW HAIR', 380, 380, 96, C.ink, C.white, eob(seg(lt, g + 0.2, g + 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + c, 'tock', { gain: 0.4 }); cue(st + c + 0.3, 'tock', { gain: 0.35 }); cue(st + g, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  // ── 16 · payoff: "So your skin might still be trying to grow fur." Cold room again; bumps pop on his arm, hairs sprout on "trying", coat bursts on "fur" (loops to shot 2) ──
  {
    const st = cut(15), tr = at('trying', 15) - st, gr = at('grow', 15) - st, f = at('fur', 15) - st;
    add({ id: 'S17', at: st, cam: [540, 800], zoom: 0.12, note: 'cold room; hero holds up his forearm, bumps pop; hairs sprout on "trying/grow"; fur coat bursts out on "fur", FLUFF!',
      draw(lt, d, t) {
        winterRoom(t, lt);
        const HX = 560, HY = 1240, HS = 1.85, on = lt > f;
        const g = on ? eob(seg(lt, f, f + 0.35)) : 0;
        K.furCoat(HX, HY, HS, g, t);
        const aR = K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0.05, 0.4)));
        K.man({ x: HX, y: HY, s: HS, arm: aR, armL: K.ARM.hip, eyes: on ? 'wide' : 'n', mouth: on ? 'o' : lt > tr ? 'smirk' : 'smile', smirk: !on && lt > tr, brow: lt > tr ? 0.6 : 0.2, look: on ? 0 : 1 });
        if (!on) armBumps(HX, HY, HS, aR, seg(lt, 0.3, 0.9), lt > tr ? 34 * eo(seg(lt, tr, gr + 0.4)) : 0);
        if (on) { K.shockLines(HX, HY - 560, 330, 1 - seg(lt, f + 0.3, f + 0.8)); bigText('FLUFF!', 270, 740, 140, C.yellow, -0.12, eob(seg(lt, f, f + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.35 }); cue(st + tr, 'sparkle', { dur: 0.6, gain: 0.35 }); cue(st + f, 'boing', { gain: 0.55 });
  }

  return { shots: S, cues: CUES };
}
