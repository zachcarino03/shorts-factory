// STOP FIGHTING A RIP CURRENT: the shot list (Stick Story, beach set).
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }. cut(i) = just before line i, Wd('word', i) = when it's said.
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';
import * as Bc from './core/beach.js';
const { P, GROUND } = K;
const { B } = Bc;

export function buildShots() {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const blink = (t) => ((t % 3.1) < 0.12 ? 1 : 0);
  const up = -Math.PI / 2, down = Math.PI / 2;

  // 1 · HOOK: top-down, swimmer fights straight toward the beach inside a rip and goes nowhere
  { const st = 0, cu = Wd('current', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 950], zoom: 0.08, note: 'map: swimmer swims at the shore, rip pushes back; red X on "current"', draw(lt, d, t) {
      Bc.beachMap({ t, rip: 1, flow: 1 });
      for (const x of [430, 650]) Bc.pathArrow([[x, 1160], [x, 560]], 'rgba(255,255,255,0.75)', 18, eo(seg((lt * 0.8) % 1, 0, 0.7)));
      Bc.pathArrow([[540, 920], [540, 1170]], P.red, 26, 1);
      Bc.swimTop(540, 800 - lt * 40, 1.25, { ph: t * 10, fwd: down, mood: 'scared', look: [0, 1] });
      if (lt > cu) K.cross(540, 1080, eob(seg(lt, cu, cu + 0.25)));
    } });
    cue(0.05, 'slide', { dur: 1.2, gain: 0.5 }); cue(cu, 'boing', { gain: 0.5 }); }

  // 2 · swim sideways instead: green arrow to the side, swimmer slides out of the channel
  { const st = cut(1), sw = Wd('sideways', 1) - st;
    add({ id: 'S02', at: st, cam: [640, 900], zoom: 0.06, note: 'map: green arrow sideways on "sideways", swimmer follows, check', draw(lt, d, t) {
      Bc.beachMap({ t, rip: 1, flow: 1 });
      const p = eio(seg(lt, sw, d));
      Bc.pathArrow([[600, 760], [900, 760]], P.green, 28, eo(seg(lt, sw - 0.15, sw + 0.3)));
      Bc.swimTop(lerp(540, 860, p), 760, 1.25, { ph: t * 8, fwd: 0, mood: lt > sw ? 'determined' : 'worried', look: [1, 0] });
      if (lt > sw + 0.4) K.check(880, 560, eob(seg(lt, sw + 0.4, sw + 0.65)));
    } });
    cue(st, 'whoosh'); cue(st + sw, 'slide', { dur: 0.6, gain: 0.6 }); cue(st + sw + 0.4, 'sparkle', { dur: 0.6 }); }

  // 3 · you're swimming at the beach (eye level, happy)
  { const st = cut(2);
    add({ id: 'S03', at: st, cam: [600, 900], zoom: 0.08, note: 'in the water, sunny, beach behind, happy', draw(lt, d, t) {
      Bc.seaSide({ t, shore: 1, shoreX: 300 });
      Bc.treader({ x: 700, wl: 980, mood: 'happy', look: [0.3, 0], arms: { L: [90 + Math.sin(t * 5) * 20, 20], R: [90 - Math.sin(t * 5) * 20, 20] } });
      Bc.seaFront(980, t);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.2, gain: 0.35 }); }

  // 4 · suddenly the shore drifts away
  { const st = cut(3), su = Wd('suddenly', 3) - st, aw = Wd('away', 3) - st;
    add({ id: 'S04', at: st, cam: [420, 760], zoom: 0.14, note: 'shore shrinks on the horizon; eyes worried on "suddenly", scared + bars on "away"', draw(lt, d, t) {
      const sh = lerp(1, 0.22, eio(seg(lt, su, d)));
      Bc.seaSide({ t, shore: sh, shoreX: lerp(300, 380, seg(lt, su, d)), drift: lt > su ? 120 : 30 });
      const m = lt > aw ? 'scared' : lt > su ? 'worried' : 'calm';
      Bc.treader({ x: 720, wl: 980, mood: m, look: [-1, -0.4], blink: lt > su ? 0 : blink(t), arms: lt > aw ? { L: [140 + Math.sin(t * 14) * 15, 30], R: [140 - Math.sin(t * 14) * 15, 30] } : { L: [80, 20], R: [80, 20] } });
      Bc.seaFront(980, t);
      K.cinemaBars(lt > aw ? eo(seg(lt, aw, aw + 0.3)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + su, 'slide', { dur: 1.4, gain: 0.5 }); cue(st + aw, 'heartbeat', { gain: 0.6 }); }

  // 5 · that's a rip current: a narrow river rushing out to sea
  { const st = cut(4), rp = Wd('rip', 4) - st, rv = Wd('river', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 800], zoom: 0.07, note: 'map: rip channel darkens on "rip", RIP CURRENT pill; big arrow out on "river"; swimmer carried out', draw(lt, d, t) {
      const r = eo(seg(lt, rp - 0.2, rp + 0.5));
      Bc.beachMap({ t, rip: r, flow: r });
      Bc.pathArrow([[540, 1150], [540, 420]], 'rgba(255,255,255,0.85)', 34, eo(seg(lt, rv, rv + 0.6)));
      Bc.swimTop(lerp(560, 520, seg(lt, 0, d)), lerp(1050, 600, eio(seg(lt, 0.3, d))), 0.75, { ph: t * 9, fwd: down, mood: 'scared', look: [0, 1] });
      K.counterPill('RIP CURRENT', 540, 300, lt > rp ? eob(seg(lt, rp, rp + 0.25)) * 1.2 : 0);
    } });
    cue(st, 'whoosh'); cue(st + rp, 'pop'); cue(st + rv, 'slide', { dur: 1.2, gain: 0.55 }); }

  // 6 · faster than an Olympic swimmer: the current overtakes him
  { const st = cut(5), fa = Wd('faster', 5) - st, ol = Wd('olympic', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 950], zoom: 0.06, note: 'race: capped Olympic swimmer vs a current arrow that overtakes him on "faster"', draw(lt, d, t) {
      Bc.seaSide({ t, shore: 0, hz: 520, drift: 60 });
      const sx = lerp(150, 560, seg(lt, 0, d));
      Bc.swimmerSide({ x: sx, wl: 880, h: 600, dir: 1, ph: t * 7, cap: P.red, mood: 'determined', look: [1, 0] });
      Bc.seaFront(880, t);
      K.counterPill('OLYMPIC SWIMMER', 540, 560, lt > ol ? eob(seg(lt, ol, ol + 0.25)) : 0);
      const a = eio(seg(lt, fa - 0.4, fa + 0.9));
      Bc.pathArrow([[-60, 1250], [lerp(-40, 1000, a), 1250]], B.rip, 70, a > 0 ? 1 : 0);
      K.counterPill('RIP: UP TO 8 FT/SEC', 520, 1250, a > 0.55 ? eob(seg(a, 0.55, 0.85)) : 0);
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.5, gain: 0.3 }); cue(st + fa - 0.3, 'whoosh', { dur: 0.7 }); cue(st + ol, 'pop'); }

  // 7 · swim straight back and you wear yourself out (treadmill)
  { const st = cut(6), we = Wd('wear', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 900], zoom: 0.06, note: 'treadmill: swims at the shore, water rushes past, energy drains, tired on "wear"', draw(lt, d, t) {
      Bc.seaSide({ t, shore: 0.4, shoreX: 160, hz: 600, drift: 260 });
      const tired = seg(lt, we, d);
      Bc.swimmerSide({ x: 620 + Math.sin(t * 3) * 10 + lt * 12, wl: 960, h: 620, dir: -1, ph: t * lerp(8, 3, tired), mood: lt > we + 0.5 ? 'sleepy' : lt > we ? 'worried' : 'determined', look: [-1, 0] });
      Bc.seaFront(960, t);
      for (let i = 0; i < 5; i++) { const p = (t * 1.3 + i / 5) % 1; Bc.pathArrow([[lerp(200, 800, p) - 60, 1180 + i * 70], [lerp(200, 800, p) + 60, 1180 + i * 70]], 'rgba(255,255,255,0.6)', 12, 1); }
      Bc.energyBar(540, 300, lerp(1, 0.1, seg(lt, 0.3, d - 0.2)), eob(seg(lt, 0, 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: 2.5, gain: 0.3 }); cue(st + we, 'boing', { gain: 0.4 }); }

  // 8 · step one: relax. It pulls you out, not under.
  { const st = cut(7), ou = Wd('out', 7) - st, un = Wd('under', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.08, note: 'RELAX card; arrow OUT (white) on "out", arrow DOWN crossed red on "under"', draw(lt, d, t) {
      Bc.seaSide({ t, shore: 0, hz: 600, drift: 40 });
      Bc.treader({ x: 540, wl: 960, mood: 'calm', look: [0, 0], blink: blink(t), arms: { L: [70 + Math.sin(t * 2) * 6, 10], R: [70 - Math.sin(t * 2) * 6, 10] } });
      Bc.seaFront(960, t);
      K.stepCard(1, 'RELAX', 540, 300, eob(seg(lt, 0.05, 0.3)));
      Bc.pathArrow([[680, 1130], [980, 1130]], P.white, 26, eo(seg(lt, ou, ou + 0.35)));
      if (lt > un) { Bc.pathArrow([[400, 1080], [400, 1420]], P.red, 26, eo(seg(lt, un, un + 0.3))); K.cross(400, 1260, eob(seg(lt, un + 0.2, un + 0.45)) * 0.85); }
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + ou, 'slide', { dur: 0.4, gain: 0.5 }); cue(st + un + 0.2, 'boing', { gain: 0.5 }); }

  // 9 · step two: swim parallel to the shore
  { const st = cut(8), pa = Wd('parallel', 8) - st;
    add({ id: 'S09', at: st, cam: [640, 800], zoom: 0.06, note: 'map: card 2; green arrow along the shore on "parallel", swimmer follows out of the rip', draw(lt, d, t) {
      Bc.beachMap({ t, rip: 1, flow: 1 });
      const p = eio(seg(lt, pa, d + 0.2));
      Bc.pathArrow([[600, 760], [900, 760]], P.green, 28, eo(seg(lt, pa - 0.1, pa + 0.5)));
      Bc.swimTop(lerp(540, 880, p), 760, 1.1, { ph: t * 8, fwd: 0, mood: 'determined', look: [1, 0] });
      K.stepCard(2, 'SWIM PARALLEL', 540, 300, eob(seg(lt, 0.05, 0.3)));
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + pa, 'slide', { dur: 0.7, gain: 0.5 }); }

  // 10 · then angle back to the beach
  { const st = cut(9), an = Wd('angle', 9) - st, be = Wd('beach', 9) - st;
    const path = [[860, 760], [900, 1170]];
    add({ id: 'S10', at: st, cam: [800, 950], zoom: 0.08, note: 'map: diagonal green arrow back to the sand, swimmer arrives, check on "beach"', draw(lt, d, t) {
      Bc.beachMap({ t, rip: 1, flow: 1 });
      Bc.pathArrow([[600, 760], [900, 760]], P.green, 28, 1);
      Bc.pathArrow([[860, 790], [900, 1170]], P.green, 28, eo(seg(lt, an - 0.1, an + 0.4)));
      const p = eio(seg(lt, an, be + 0.2));
      Bc.swimTop(lerp(path[0][0], path[1][0] - 10, p), lerp(path[0][1], path[1][1] - 60, p), 1.1, { ph: t * 8, fwd: Math.atan2(410, 40), mood: lt > be ? 'happy' : 'determined', look: [0.2, 1] });
      if (lt > be) K.check(720, 1100, eob(seg(lt, be, be + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + an, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + be, 'sparkle', { dur: 0.8 }); }

  // 11 · step three: if you're stuck, float, wave and yell for help
  { const st = cut(10), fl = Wd('float', 10) - st, wv = Wd('wave', 10) - st, ye = Wd('yell', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 900], zoom: 0.08, note: 'card 3; floats calmly, waves an arm on "wave", HELP! bubble on "yell"', draw(lt, d, t) {
      Bc.seaSide({ t, shore: 0.35, shoreX: 260, hz: 620, drift: 40 });
      const waving = lt > wv;
      Bc.treader({ x: 640, wl: 990, mood: lt > fl ? 'determined' : 'worried', look: [-1, -0.5], blink: blink(t), arms: waving ? { L: [70, 10], R: [165 + Math.sin(t * 12) * 16, 25] } : { L: [72, 10], R: [72, 10] } });
      Bc.seaFront(990, t);
      K.stepCard(3, 'FLOAT + WAVE', 540, 300, eob(seg(lt, 0.05, 0.3)));
      Bc.speech('HELP!', 300, 640, lt > ye ? eob(seg(lt, ye, ye + 0.25)) : 0, 520, 760);
    } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop'); cue(st + fl, 'bubbles', { dur: 0.8, gain: 0.3 }); cue(st + ye, 'pop', { gain: 0.7 }); }

  // 12 · here's the trick: before you go in
  { const st = cut(11), gi = Wd('go', 11) - st;
    add({ id: 'S12', at: st, cam: [400, 1050], zoom: 0.07, note: 'on the sand, hero walks toward the water, stops on "go"', draw(lt, d, t) {
      Bc.beachView({ t, rip: 1 });
      Bc.umbrellaSide(930, 1540, 1, P.red);
      const stop = lt > gi, x = lerp(230, 360, eio(seg(lt, 0, gi)));
      K.person({ x, y: GROUND, h: 760, dir: 1, walk: stop ? null : lt * 9, mood: stop ? 'determined' : 'happy', look: [0.6, -0.4], blink: blink(t), arms: stop ? { L: [-8, 12], R: [120, 30] } : undefined });
      K.counterPill('THE TRICK', 540, 300, eob(seg(lt, 0.1, 0.35)));
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop'); cue(st + gi, 'tock'); }

  // 13 · look for a calm, dark gap between the breaking waves
  { const st = cut(12), ca = Wd('calm', 12) - st, da = Wd('dark', 12) - st, br = Wd('breaking', 12) - st;
    add({ id: 'S13', at: st, cam: [640, 900], zoom: 0.12, note: 'beach view: red ring on the gap ("calm"), RIP CURRENT pill on "dark", WAVES pills on "breaking"', draw(lt, d, t) {
      Bc.beachView({ t, rip: 1 });
      Bc.ring(640, 900, 170, 300, eo(seg(lt, ca, ca + 0.3)), P.red, t);
      K.counterPill('CALM + DARK = RIP', 540, 300, lt > da ? eob(seg(lt, da, da + 0.25)) : 0);
      K.counterPill('WAVES', 360, 640, lt > br ? eob(seg(lt, br, br + 0.25)) * 0.8 : 0);
      K.counterPill('WAVES', 900, 640, lt > br + 0.1 ? eob(seg(lt, br + 0.1, br + 0.35)) * 0.8 : 0);
      K.person({ x: 170, y: GROUND, h: 760, dir: 1, mood: lt > ca ? 'worried' : 'calm', look: [1, -0.5], blink: blink(t), arms: { L: [-8, 12], R: [120, 30] } });
    } });
    cue(st, 'whoosh'); cue(st + ca, 'pop'); cue(st + da, 'pop'); cue(st + br, 'pop', { gain: 0.6 }); }

  // 14 · that calm-looking spot? that's the one to stay out of.
  { const st = cut(13), on = Wd('one', 13) - st, ou = Wd('out', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 950], zoom: 0.07, note: 'red X on the gap on "one"; hero stays on the sand, check on "out"', draw(lt, d, t) {
      Bc.beachView({ t, rip: 1 });
      Bc.ring(640, 900, 170, 300, 1, P.red, t);
      if (lt > on) K.cross(640, 900, eob(seg(lt, on, on + 0.25)) * 1.2);
      Bc.umbrellaSide(930, 1540, 1, P.red);
      K.person({ x: 300, y: GROUND, h: 780, dir: 1, mood: lt > ou ? 'happy' : 'determined', look: [0.6, -0.4], blink: blink(t), arms: lt > ou ? { L: [-20, 30], R: [130, 60] } : undefined });
      if (lt > ou + 0.2) K.check(300, 600, eob(seg(lt, ou + 0.2, ou + 0.45)));
    } });
    cue(st, 'whoosh'); cue(st + on, 'boing', { gain: 0.5 }); cue(st + ou + 0.2, 'sparkle', { dur: 1 }); }

  return { shots: S, cues: CUES };
}
