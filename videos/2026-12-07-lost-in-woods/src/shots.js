// LOST IN THE WOODS? the shot list (Stick Story, forest set).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }. cut(i) = just before line i, Wd('word', i) = when it's said.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, circle, rr, ell } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';
import * as Fo from './core/forest.js';
import { pathArrow } from './core/beach.js';
const { P, GROUND } = K;
const { F } = Fo;

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);
  const hikerCap = '#E2574C';
  const pop = (lt, a) => (lt > a ? eob(seg(lt, a, a + 0.25)) : 0);
  const MAP_PATH = Fo.circlePath(480, 760);

  // 1 · HOOK (title card): a hiker alone among identical pines, looking left and right, worried
  { const st = 0;
    add({ id: 'S01', at: st, cam: [540, 1000], zoom: 0.10, note: 'cover: worried hiker centre among pines, dusk; title card on top', draw(lt, d, t) {
      Fo.forest({ t, mood: 'dusk', pan: lt * 30 });
      const lk = Math.sin(lt * 3.2) > 0 ? [-1, -0.2] : [1, -0.2];
      K.person({ x: 540, y: GROUND, h: 860, mood: 'worried', look: lk, cap: hikerCap, glow: true, arms: { L: [-10, 20], R: [30, 70] } });
    } });
    cue(0.05, 'heartbeat', { gain: 0.45 }); }

  // 2 · the worst thing: keep wandering (walking, pines scroll), red cross on "wandering"
  { const st = cut(1), wo = Wd('worst', 1) - st, wa = Wd('wandering', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1100], zoom: 0.08, note: 'hiker walks right while trees slide past; red X on "wandering"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'dusk', pan: 200 + lt * 260 });
      K.person({ x: 470, y: GROUND, h: 820, walk: t * 7, mood: lt > wo ? 'worried' : 'calm', look: [1, 0], cap: hikerCap, glow: true });
      if (lt > wa) K.cross(800, 640, pop(lt, wa) * 1.6);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'boing', { gain: 0.5 }); }

  // 3 · here's why: in one experiment (top-down map, start pin + EXPERIMENT pill)
  { const st = cut(2), ex = Wd('experiment', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.12, note: 'top-down forest map; START pin; pill "2009 EXPERIMENT" on "experiment"', draw(lt, d, t) {
      Fo.forestMap({ t, clear: [480, 1120, 120] });
      circle(480, 1120, 46, P.navy); circle(480, 1120, 24, P.gold);
      K.counterPill('2009 FOREST EXPERIMENT', 540, 420, pop(lt, ex) * 1.25);
      K.person({ x: 480, y: 1070, h: 440, mood: 'determined', look: [0, -1], cap: hikerCap });
    } });
    cue(st, 'whoosh'); cue(st + ex, 'pop'); }

  // 4 · tried to walk straight, under clouds: side view, determined walker; clouds slide over the sun on "clouds"
  { const st = cut(3), str = Wd('straight', 3) - st, cl = Wd('clouds', 3) - st;
    add({ id: 'S04', at: st, cam: [560, 900], zoom: 0.07, note: 'walker determined; green "straight" arrow; clouds cover the sun on "clouds", light dims', draw(lt, d, t) {
      const cv = eio(seg(lt, cl - 0.5, cl + 0.4));
      Fo.forest({ t, mood: 'day', pan: lt * 240, sun: 1, cover: cv });
      if (cv > 0) { ctx.save(); ctx.globalAlpha = 0.22 * cv; ctx.fillStyle = '#5A6878'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
      pathArrow([[260, 1000], [lerp(260, 900, eo(seg(lt, str - 0.1, str + 0.6))), 1000]], P.green, 30, lt > str - 0.1 ? 1 : 0);
      K.person({ x: 400, y: GROUND, h: 840, walk: t * 7, mood: 'determined', look: [1, 0], cap: hikerCap });
    } });
    cue(st, 'whoosh'); cue(st + str, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + cl - 0.4, 'slide', { dur: 1.0, gain: 0.4 }); }

  // 5 · without the sun, they walked in circles: top-down map, the dashed path curls round on "circles"
  { const st = cut(4), ci = Wd('circles', 4) - st;
    add({ id: 'S05', at: st, cam: [520, 880], zoom: 0.05, note: 'map greyed by cloud; dashed trail drawn, bending into a loop on "circles"', draw(lt, d, t) {
      Fo.forestMap({ t, cloud: 1, clear: [480, 1120, 120] });
      const pr = lerp(0.05, 0.78, eio(seg(lt, 0, d)));
      const tip = Fo.dashedPath(MAP_PATH, pr);
      if (tip) { circle(tip[0], tip[1], 40, P.ink); circle(tip[0], tip[1] - 2, 30, hikerCap); }
      K.counterPill('NO SUN', 540, 300, pop(lt, 0.1) * 1.6);
      if (lt > ci) pathArrow([[860, 560], [920, 700], [860, 840]], P.red, 22, eo(seg(lt, ci, ci + 0.4)));
    } });
    cue(st, 'whoosh'); cue(st + ci, 'slide', { dur: 0.8, gain: 0.5 }); }

  // 6 · crossing their own tracks (map: loop closes, red ring at the crossing) → without noticing (close-up, oblivious)
  { const st = cut(5), tr = Wd('tracks', 5) - st, no = Wd('noticing', 5) - st, sw = no - 0.35;
    add({ id: 'S06', at: st, cam: [480, 760], zoom: 0.10, note: 'loop crosses itself on "tracks": red ring at the crossing', draw(lt, d, t) {
      Fo.forestMap({ t, cloud: 1, clear: [480, 1120, 120] });
      const pr = lerp(0.78, 1, eio(seg(lt, 0, tr + 0.2)));
      const tip = Fo.dashedPath(MAP_PATH, pr);
      if (tip) { circle(tip[0], tip[1], 40, P.ink); circle(tip[0], tip[1] - 2, 30, hikerCap); }
      if (lt > tr) { const k = pop(lt, tr); ctx.save(); ctx.lineWidth = 16; ctx.strokeStyle = P.red; ctx.beginPath(); ctx.arc(MAP_PATH[MAP_PATH.length - 1][0], MAP_PATH[MAP_PATH.length - 1][1], 110 * k, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    } });
    add({ id: 'S06b', at: st + sw, cam: [540, 820], zoom: 0.08, note: 'close-up: hiker happily walking, totally unaware, on "noticing"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'cloudy', pan: 900 + lt * 200, near: false });
      K.bigHead(540, 820, 330, { mood: 'happy', dir: 1 });
      ctx.save(); ctx.beginPath(); ctx.arc(540, 820 - 30, 345, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 60; ctx.strokeStyle = hikerCap; ctx.stroke(); ctx.restore();
      Fo.soundArcs(900, 520, 0.8, -0.5, seg(lt, 0.1, 0.8), P.white);
    } });
    cue(st + tr, 'pop'); cue(st + sw, 'whoosh'); cue(st + no, 'sparkle', { dur: 0.6, gain: 0.5 }); }

  // 7 · remember one word: STOP (stop sign rises out of the forest floor)
  { const st = cut(6), sp = Wd('stop', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.10, note: 'stop sign springs up on "STOP"; hiker beside it, eyes on the sign', draw(lt, d, t) {
      Fo.forest({ t, mood: 'day', pan: 1500, sun: 1 });
      K.person({ x: 280, y: GROUND, h: 760, mood: lt > sp ? 'determined' : 'worried', look: [1, -0.6], cap: hikerCap });
      Fo.stopSign(680, lerp(2400, 640, eob(seg(lt, sp - 0.15, sp + 0.2))), 1.15);
    } });
    cue(st, 'whoosh'); cue(st + sp - 0.1, 'boing', { gain: 0.55 }); }

  // 8 · Step one: Stop. Stay calm, stay put (sits on a log, breathes)
  { const st = cut(7), on = Wd('one', 7) - st, ca = Wd('calm', 7) - st, pu = Wd('put', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 1150], zoom: 0.08, note: 'card 1 STOP; hiker sits on a log on "calm", green check on "put"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'day', pan: 2100, sun: 1 });
      Fo.log(540, GROUND - 10, 1.0);
      const sit = eio(seg(lt, ca - 0.3, ca + 0.3)), br = Math.sin(t * 2.4) * 4 * sit;
      K.person({ x: 540, y: lerp(GROUND, GROUND + 250, sit) + br, h: 800, mood: sit > 0.5 ? 'calm' : 'worried', blink: blink(t), look: [0, 0], cap: hikerCap,
        legs: sit > 0.01 ? { L: [lerp(6, 90, sit), lerp(4, 95, sit)], R: [lerp(-6, 80, sit), lerp(4, 90, sit)] } : undefined, arms: { L: [lerp(-8, 25, sit), 40], R: [lerp(10, 30, sit), 45] } });
      K.stepCard(1, 'STOP', 540, 330, pop(lt, on));
      if (lt > pu) K.check(860, 820, pop(lt, pu) * 1.2);
    } });
    cue(st + on, 'pop'); cue(st + pu, 'sparkle', { dur: 0.5, gain: 0.5 }); }

  // 9 · Step two: Think. How'd you get here? (close-up, thought bubble with the trail back)
  { const st = cut(8), tw = Wd('two', 8) - st, he = Wd('here', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 1000], zoom: 0.08, note: 'card 2 THINK; big head close-up, thought bubble draws the trail back to the car', draw(lt, d, t) {
      Fo.forest({ t, mood: 'day', pan: 2600, sun: 1, near: false });
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = F.floor; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      K.bigHead(380, 1150, 300, { mood: 'determined', look: [0.6, -0.9], blink: blink(t) });
      ctx.save(); ctx.beginPath(); ctx.arc(380, 1150 - 25, 314, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = 56; ctx.strokeStyle = hikerCap; ctx.stroke(); ctx.restore();
      const b = eob(seg(lt, tw + 0.2, tw + 0.5));
      if (b > 0) K.thought(720, 640, 1.5 * b, b > 0.9 ? () => {
        const p = eo(seg(lt, he - 0.5, he + 0.3));
        Fo.pine(600, 700, 120, F.mid); Fo.pine(830, 640, 110, F.mid);
        Fo.dashedPath([[640, 720], [720, 660], [760, 560], [840, 540]], p, F.trunk, 12);
        rr(800, 560, 80, 44, 12); ctx.fillStyle = '#4A90E2'; ctx.fill();
      } : null, 560, 900);
      K.stepCard(2, 'THINK', 540, 290, pop(lt, tw));
    } });
    cue(st + tw, 'pop'); cue(st + tw + 0.25, 'plop', { gain: 0.5 }); }

  // 10 · Step three: Observe. Any trail? sign? sound? (three things pop around the hiker)
  { const st = cut(9), th = Wd('three', 9) - st, tr = Wd('trail', 9) - st, si = Wd('sign', 9) - st, so = Wd('sound', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 1000], zoom: 0.07, note: 'card 3 OBSERVE; eyes scan; blaze on "trail", sign on "sign", sound arcs on "sound"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'day', pan: 3200, sun: 1 });
      const lk = lt > so ? [1, -0.5] : lt > si ? [-1, 0] : lt > tr ? [-1, -0.4] : [0, 0];
      Fo.trunk(130, 130, GROUND + 60, 7);
      if (lt > tr) { Fo.blaze(130, 900, 2.2 * pop(lt, tr)); K.check(260, 760, pop(lt, tr + 0.1) * 0.7); }
      if (lt > si) Fo.trailSign(820, GROUND + 20, pop(lt, si) * 1.05, 'TRAIL');
      K.person({ x: 470, y: GROUND, h: 820, mood: 'determined', look: lk, cap: hikerCap, arms: { L: [-8, 20], R: [lt > so ? 150 : 10, lt > so ? 40 : 16] } });
      if (lt > so) Fo.soundArcs(560, 660, 1.1, -0.3, seg(lt, so, so + 0.6), P.white);
      K.stepCard(3, 'OBSERVE', 540, 330, pop(lt, th));
    } });
    cue(st + th, 'pop'); cue(st + tr, 'plop'); cue(st + si, 'plop'); cue(st + so, 'plop'); }

  // 11 · Step four: Plan. Unless you know the way out (two paths with "?"), stay put (check)
  { const st = cut(10), fo = Wd('four', 10) - st, kn = Wd('know', 10) - st, pu = Wd('put', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.06, note: 'card 4 PLAN; map: two dashed routes with ? marks on "know"; both crossed + hiker pin gets a check on "put"', draw(lt, d, t) {
      Fo.forestMap({ t, clear: [540, 1080, 140] });
      Fo.dashedPath([[540, 1080], [380, 900], [250, 640]], eo(seg(lt, kn - 0.3, kn + 0.3)), F.path, 16);
      Fo.dashedPath([[540, 1080], [720, 880], [850, 660]], eo(seg(lt, kn - 0.2, kn + 0.4)), F.path, 16);
      for (const [x, y, k] of [[250, 600, 0], [850, 620, 0.1]]) if (lt > kn + k) { K.counterPill('?', x, y, pop(lt, kn + k) * 2); if (lt > pu) K.cross(x, y + 110, pop(lt, pu) * 0.7); }
      circle(540, 1080, 52, P.ink); circle(540, 1078, 40, hikerCap);
      if (lt > pu) K.check(540, 940, pop(lt, pu + 0.1));
      K.stepCard(4, 'PLAN', 540, 330, pop(lt, fo));
    } });
    cue(st + fo, 'pop'); cue(st + kn, 'plop'); cue(st + pu, 'sparkle', { dur: 0.5, gain: 0.5 }); }

  // 12 · staying put makes you easier to find: searchers with flashlights close in on the seated hiker
  { const st = cut(11), ea = Wd('easier', 11) - st, fi = Wd('find', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 1150], zoom: 0.08, note: 'dusk: two orange-cap searchers with flashlights walk in from both sides; hiker by the tree waves; check on "find"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'dusk', pan: 4000 });
      const p = eio(seg(lt, 0, fi + 0.2));
      Fo.log(540, GROUND - 10, 0.9);
      K.person({ x: 540, y: GROUND + 225, h: 700, mood: lt > fi ? 'happy' : 'calm', look: [0, -0.3], cap: hikerCap, glow: true,
        legs: { L: [90, 95], R: [80, 90] }, arms: { L: [-8, 20], R: [lt > ea ? 160 + Math.sin(t * 12) * 12 : 30, 20] } });
      K.person({ x: lerp(-120, 200, p), y: GROUND + 40, h: 760, dir: 1, walk: p < 1 ? t * 7 : null, mood: 'determined', look: [1, 0], cap: '#F08A24', glow: true, hold: (x, y) => K.flashlight(x, y, 1, true, -0.25) });
      K.person({ x: lerp(1200, 880, p), y: GROUND + 40, h: 760, dir: -1, walk: p < 1 ? t * 7 : null, mood: 'determined', look: [-1, 0], cap: '#F08A24', glow: true });
      if (lt > fi) K.check(540, 520, pop(lt, fi) * 1.3);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'sparkle', { dur: 0.6, gain: 0.55 }); }

  // 13 · make noise in threes: whistle close-up, three blasts (arcs + x3 pill on each "three")
  { const st = cut(12), no = Wd('noise', 12) - st, th = Wd('threes', 12) - st, wh = Wd('whistle', 12) - st, sh = Wd('shouts', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 960], zoom: 0.08, note: 'medium close: hiker blows an orange whistle; 3 arc bursts on "whistle"; mouth open + arcs on "shouts"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'dusk', pan: 4600, near: false });
      ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = F.skyDuskTop; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      K.person({ x: 420, y: GROUND + 520, h: 1500, mood: lt > sh ? 'scared' : 'determined', look: [1, -0.2], cap: hikerCap, glow: true, arms: { L: [-8, 20], R: [lt > no - 0.2 ? 150 : 20, lt > no - 0.2 ? 115 : 16] } });
      if (lt > no - 0.2 && lt < sh) Fo.whistle(560, 835, 1.3, 0.05);
      for (let k = 0; k < 3; k++) { const a = wh + k * 0.28; if (lt > a && lt < sh) Fo.soundArcs(660, 835, 1.3 + k * 0.25, 0, seg(lt, a, a + 0.25), k === 1 ? P.gold : P.white); }
      if (lt > sh) for (let k = 0; k < 3; k++) Fo.soundArcs(540, 840, 1.2 + k * 0.3, -0.1, seg(lt, sh + k * 0.15, sh + k * 0.15 + 0.3), P.white);
      K.counterPill('× 3', 830, 330, pop(lt, th) * 1.4);
    } });
    cue(st + wh, 'pop', { gain: 0.4 }); cue(st + wh + 0.28, 'pop', { gain: 0.4 }); cue(st + wh + 0.56, 'pop', { gain: 0.4 }); cue(st + sh, 'whoosh'); }

  // 14 · three of anything means help: three whistles / three flashes / three fires, then HELP
  { const st = cut(13), th = Wd('three', 13) - st, an = Wd('anything', 13) - st, he = Wd('help', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 900], zoom: 0.06, note: 'night clearing: three campfires light up one by one ("three", "anything"), gold HELP pill on "help"', draw(lt, d, t) {
      Fo.forest({ t, mood: 'dusk', pan: 5300, near: false });
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#2C3348'; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      const xs = [[270, 1430], [540, 1250], [810, 1430]];
      xs.forEach(([x, y], k) => { const a = lerp(th, an + 0.2, k / 2); const s = lt > a ? eob(seg(lt, a, a + 0.3)) : 0; if (s > 0) { ctx.save(); ctx.globalAlpha = 0.3 * s; circle(x, y - 80, 200, '#FFD98A'); ctx.restore(); Fo.campfire(x, y, 0.95 * s, t + k); } });
      K.counterPill('3 = HELP', 540, 520, pop(lt, he) * 1.7);
    } });
    cue(st + th, 'plop'); cue(st + lerp(th, an + 0.2, 0.5), 'plop'); cue(st + an + 0.2, 'plop'); cue(st + he, 'boing', { gain: 0.5 }); }

  // 15 · PAYOFF / loop: back to the opening forest, hiker stops dead, stop sign slams in on "Stop."
  { const st = cut(14), sp = Wd('stop', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 1000], zoom: 0.10, note: 'same dusk forest as the cover; hiker walking, freezes on "Stop." as the sign drops in; loops to frame 0', draw(lt, d, t) {
      const stop = lt > sp;
      Fo.forest({ t, mood: 'dusk', pan: stop ? 140 + sp * 200 : 140 + lt * 200 });
      K.person({ x: 420, y: GROUND, h: 860, walk: stop ? null : t * 7, mood: stop ? 'determined' : 'worried', look: stop ? [1, -0.5] : [1, 0], cap: hikerCap, glow: true });
      if (stop) Fo.stopSign(780, lerp(-500, 560, eob(seg(lt, sp, sp + 0.25))), 1.0);
    } });
    cue(st, 'whoosh'); cue(st + sp, 'boing', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
