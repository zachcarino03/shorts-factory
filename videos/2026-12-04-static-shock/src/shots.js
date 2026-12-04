// WHY DO DOORKNOBS ZAP YOU IN WINTER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const C2 = K.C2;
// door close-up layout shared by the doorknob shots
const KX = 700, KY = 960, KR = 105, HS = 1.55;
const PT = [242 * HS, -27 * HS];            // fingertip offset from the wrist (point mode)
const KT = [(150 + 0.95 * 250) * HS, -26 * HS]; // key-tip offset from the wrist (key mode)
const EDGE = KX - KR;                       // left edge of the knob

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const shake = (lt, at, amp = 16, len = 0.3) => (lt > at ? Math.sin(lt * 90) * amp * Math.max(0, 1 - (lt - at) / len) : 0);
  // electrons clustered round a point, jittering
  const swarm = (x, y, n, r, t, a = 1, size = 16) => { for (let i = 0; i < n; i++) { const an = rnd(i) * 6.283 + t * (1 + rnd(i + 4)), rr = r * (0.35 + rnd(i + 8) * 0.65); K.electron(x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.8, size, a); } };

  // ── 1 · TITLE CARD + the zap (frame 0 = cover): finger on the knob, spark, ZAP!; he yanks back; red X on "finger" ──
  {
    const st = cut(0), xat = Wd('finger', 0) - st - 0.05;
    add({ id: 'S01', at: st, cam: [560, 960], zoom: 0.08, note: 'cover: finger zapped by knob; hand yanks back; red X on "finger"',
      draw(lt, d, t) {
        const sh = shake(lt, 0, 14, 0.9);
        ctx.save(); ctx.translate(sh, 0);
        K.doorClose(KX, KY, KR);
        const back = eo(seg(lt, 0.8, 1.05)), wx = lerp(EDGE - 24 - PT[0], EDGE - 300 - PT[0], back), wy = KY - PT[1] + back * 40;
        const tip = K.hand(wx, wy, HS, back * 0.12, 'point');
        if (lt < 0.9) { K.spark(tip[0], tip[1], EDGE + 6, KY - 10, Math.floor(t * 24), 1, 18); K.burst(EDGE - 8, KY - 14, 1.3, 1); K.shockLines(EDGE - 8, KY - 14, 150, 1); }
        if (lt < 1.4) bigText('ZAP!', 850, 720, 130, C.yellow, -0.15, lt < 0.9 ? 1 : 1 - seg(lt, 0.9, 1.4));
        if (lt > xat) K.redX(tip[0] - 150, tip[1] + 30, lerp(1.6, 0.85, eo(seg(lt, xat, xat + 0.2))), clamp(seg(lt, xat, xat + 0.2) * 3));
        ctx.restore();
      } });
    cue(st + 0.02, 'zip', { gain: 0.5 }); cue(st + 0.85, 'boing', { gain: 0.45 }); cue(st + xat + 0.1, 'slam');
  }

  // ── 2 · use your key: the key reaches the knob, the spark hits the key, hand stays calm ──
  {
    const st = cut(1), arrive = Wd('key', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 960], zoom: 0.1, note: 'hand with key reaches knob, spark hits key tip on "key"',
      draw(lt, d, t) {
        K.doorClose(KX, KY, KR);
        const k = eio(seg(lt, 0, arrive)), wx = lerp(-700, EDGE - 10 - KT[0], k), wy = KY - KT[1];
        const tip = K.hand(wx, wy, HS, 0, 'key');
        if (lt > arrive && lt < arrive + 0.5) { K.spark(tip[0], tip[1], EDGE + 4, KY - 6, Math.floor(t * 24), 1, 12); K.burst(EDGE - 4, KY - 8, 0.8, 1 - seg(lt, arrive, arrive + 0.5)); }
        if (lt > arrive + 0.4) K.pill('NO OUCH', 540, 620, 64, C.ink, C.white, eob(seg(lt, arrive + 0.4, arrive + 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: arrive - 0.1, gain: 0.6 }); cue(st + arrive, 'zip', { gain: 0.35 }); cue(st + arrive + 0.45, 'pop');
  }

  // ── 3 · shoe shuffles on the carpet, electrons hop onto the shoe on "electrons" ──
  {
    const st = cut(2), ele = Wd('tiny', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.12, note: 'shoe shuffles on carpet; electrons hop up into the shoe from "tiny electrons"',
      draw(lt, d, t) {
        fillAll(C2.wall); K.carpet(1170, 0);
        const sx = 470 + Math.sin(lt * 4.2) * 150, lift = Math.max(0, Math.sin(lt * 8.4)) * 10;
        K.shoe(sx, 1190, 1.05, lift);
        for (let i = 0; i < 22; i++) {
          const s0 = ele + i * 0.09, p = seg(lt, s0, s0 + 0.55); if (p <= 0) continue;
          const x0 = 140 + rnd(i) * 800, y0 = 1200 + rnd(i + 3) * 40;
          const x1 = sx - 60 + rnd(i + 5) * 140, y1 = 560 + rnd(i + 9) * 520;
          K.electron(lerp(x0, x1, eio(p)), lerp(y0, y1, eio(p)) - Math.sin(p * Math.PI) * 120, 20);
        }
        K.tag('ELECTRONS', 540, 330, 470 + Math.sin(lt * 4.2) * 150, 560, 62, lt > ele + 0.3 ? eob(seg(lt, ele + 0.3, ele + 0.6)) : 0);
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + 0.2 + k * 0.75, 'slide', { dur: 0.5, gain: 0.35 }); cue(st + ele, 'sparkle', { dur: 1.6 }); cue(st + ele + 0.3, 'pop');
  }

  // ── 4 · the body stores the charge: electrons pile onto the hero, meter fills ──
  {
    const st = cut(3), body = Wd('body', 3) - st, chg = Wd('charge', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.08, note: 'electrons pile onto hero, charge meter fills, CHARGE pill',
      draw(lt, d, t) {
        fillAll(C.bg); K.carpet(1330, 0);
        const n = Math.floor(lerp(4, 26, eio(seg(lt, body, d))));
        K.man({ x: 470, y: 800, s: 0.88, mouth: lt > chg ? 'o' : 'smile', eyes: lt > chg ? 'wide' : 'n', brow: lt > chg ? 0.7 : 0, zap: 0.25 * seg(lt, body, d), zapT: t });
        for (let i = 0; i < n; i++) K.electron(470 + (rnd(i) - 0.5) * 260, 640 + rnd(i + 11) * 560, 17, clamp((lt - body) * 4 - i * 0.05 + 1));
        // meter
        const fill = eio(seg(lt, body - 0.2, d));
        K.pill('CHARGE', 880, 360, 46, C.ink, C.white, lt > chg - 0.1 ? eob(seg(lt, chg - 0.1, chg + 0.2)) : 0);
        ctx.fillStyle = C.white; ctx.beginPath(); ctx.roundRect(830, 440, 100, 700, 30); ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
        ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(844, 1126 - 672 * fill * 0.55, 72, 672 * fill * 0.55, 22); ctx.fill();
      } });
    cue(st, 'whoosh'); cue(st + body, 'sparkle', { dur: 2.2, gain: 0.6 }); cue(st + chg, 'pop');
  }

  // ── 5 · summer: water drops in the air carry the electrons away ──
  {
    const st = cut(4), car = Wd('carries', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 820], zoom: 0.08, note: 'summer window, drops drift, each drop takes an electron away on "carries"',
      draw(lt, d, t) {
        fillAll(C.bg); K.windowView(190, 250, 700, 520, 'summer', t);
        for (let i = 0; i < 9; i++) {
          const bx = 110 + i * 105, by = 930 + rnd(i) * 260, p = seg(lt, car + i * 0.06, car + 0.9 + i * 0.06);
          const dx = bx + Math.sin(t * 1.3 + i) * 18 + eio(p) * 900, dy = by + Math.cos(t * 1.1 + i) * 14 - eio(p) * 200;
          K.drop(dx, dy, 1.25);
          const ex = lerp(bx + 10 + (rnd(i + 2) - 0.5) * 80, dx + 26, eio(seg(p * 3, 0, 1))), ey = lerp(by - 70, dy - 34, eio(seg(p * 3, 0, 1)));
          K.electron(ex, ey, 15);
        }
        K.pill('DAMP AIR', 540, 860, 54, C.ink, C.white, eob(seg(lt, 0.4, 0.7)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.5 }); cue(st + car, 'slide', { dur: 1.0, gain: 0.6 }); cue(st + car + 0.2, 'bubbles', { dur: 0.8, gain: 0.4 });
  }

  // ── 6a · winter: snow outside, the drops dry up, humidity needle falls into red on "dry" ──
  {
    const st = cut(5), dry = Wd('dry', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.08, note: 'winter window, drops shrink away, humidity gauge drops to red on "dry"',
      draw(lt, d, t) {
        fillAll(C.bg); K.windowView(190, 250, 700, 520, 'winter', t);
        const gone = eio(seg(lt, 0.2, dry));
        for (let i = 0; i < 9; i++) K.drop(110 + i * 105 + Math.sin(t * 1.3 + i) * 18, 900 + rnd(i) * 120, 1.2 * (1 - gone), 1 - gone);
        K.gauge(540, 1140, 0.8, lerp(0.72, 0.12, eio(seg(lt, 0.3, dry + 0.2))) + Math.sin(lt * 20) * 0.01, 'HUMIDITY');
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: dry - 0.2, gain: 0.5 }); cue(st + dry, 'thud');
  }

  // ── 6b · the heating makes it even drier: radiator with heat waves on "heating" ──
  {
    const st = Wd('especially', 5) - 0.1, heat = Wd('heating', 5) - st;
    add({ id: 'S06b', at: st, cam: [540, 800], zoom: 0.1, note: 'radiator under the winter window; heat waves on "heating"',
      draw(lt, d, t) {
        fillAll(C.bg); K.windowView(230, 220, 620, 400, 'winter', t);
        K.radiator(310, 860, 460, t, eio(seg(lt, heat - 0.3, heat + 0.2)));
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1170, W + 600, 900);
      } });
    cue(st, 'whoosh'); cue(st + heat, 'sizzle', { dur: 0.9, gain: 0.4 });
  }

  // ── 7 · the charge builds: hair stands up, counter races to 10,000 V on "volts" ──
  {
    const st = cut(6), volts = Wd('volts', 6) - st, ten = Wd('ten', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.12, note: 'hero charges up, hair spikes, counter to 10,000 V (red) on "volts"',
      draw(lt, d, t) {
        fillAll(C.bg); K.carpet(1330, 0);
        const k = eio(seg(lt, 0, volts));
        K.man({ x: 540, y: 860, s: 0.88, eyes: lt > ten ? 'wide' : 'n', mouth: lt > ten ? 'o' : 'flat', brow: k, zap: lerp(0.3, 1, k), zapT: t, arm: K.armPose(K.ARM.down, K.ARM.hip, k * 0.5), armL: K.armPose(K.ARM.down, K.ARM.hip, k * 0.5) });
        for (let i = 0; i < 34; i++) K.electron(540 + (rnd(i) - 0.5) * 280 + Math.sin(t * 6 + i) * 4, 700 + rnd(i + 11) * 540, 16);
        const v = Math.round(10000 * k / 50) * 50, done = lt > volts;
        K.pill(v.toLocaleString('en-US') + ' V', 540, 300, 92, done ? C.red : C.ink, C.white, done ? 1 + 0.12 * (1 - eo(seg(lt, volts, volts + 0.3))) : eob(seg(lt, 0, 0.3)));
        if (done) K.burst(540, 300, 1.4, 1 - seg(lt, volts, volts + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: volts - 0.1 }); cue(st + volts, 'slam', { gain: 0.7 });
  }

  // ── 8 · the finger creeps toward the knob, electrons crowd the fingertip ──
  {
    const st = cut(7), near = Wd('near', 7) - st;
    add({ id: 'S08', at: st, cam: [EDGE, KY], zoom: 0.2, note: 'slow finger approach, electrons crowd fingertip, crackles after "near"',
      draw(lt, d, t) {
        K.doorClose(KX, KY, KR);
        const k = eio(seg(lt, 0, near + 0.3)), wx = lerp(-500, EDGE - 70 - PT[0], k), wy = KY - PT[1];
        const tip = K.hand(wx, wy, HS, 0, 'point');
        swarm(tip[0] - 30, tip[1], 12, 70, t, 1, 14);
        if (lt > near) for (let j = 0; j < 2; j++) if (rnd(Math.floor(t * 24) + j * 7) > 0.5) K.spark(tip[0] + 4, tip[1], tip[0] + 40, tip[1] + (rnd(Math.floor(t * 24) + j) - 0.5) * 50, Math.floor(t * 24) + j, 0.8, 6);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: near + 0.2, gain: 0.5 }); cue(st + near, 'sizzle', { dur: 0.8, gain: 0.35 });
  }

  // ── 9 · ZAP: it all jumps across in one spark ──
  {
    const st = cut(8), jump = Wd('jumps', 8) - st - 0.05;
    add({ id: 'S09', at: st, cam: [EDGE - 20, KY], zoom: 0.25, note: 'big spark finger→knob on "jumps", electrons stream across, ZAP!',
      draw(lt, d, t) {
        const sh = shake(lt, jump, 16, 0.5);
        ctx.save(); ctx.translate(sh, 0);
        K.doorClose(KX, KY, KR);
        const back = eo(seg(lt, jump + 0.8, jump + 1.1)), wx = EDGE - 60 - PT[0] - back * 200, wy = KY - PT[1] + back * 30;
        const tip = K.hand(wx, wy, HS, back * 0.1, 'point');
        if (lt < jump) swarm(tip[0] - 30, tip[1], 12, 70, t, 1, 14);
        const on = lt > jump && lt < jump + 0.8;
        if (on) {
          K.spark(tip[0], tip[1], EDGE + 6, KY - 8, Math.floor(t * 24), 1, 20);
          for (let i = 0; i < 12; i++) { const p = seg(lt, jump + i * 0.04, jump + 0.25 + i * 0.04); if (p > 0 && p < 1) K.electron(lerp(tip[0] - 30, EDGE + 30, p), lerp(tip[1], KY - 8, p) + Math.sin(p * 9 + i) * 10, 14); }
          K.burst(EDGE - 6, KY - 10, 1.4, 1 - seg(lt, jump, jump + 0.8)); K.shockLines(EDGE - 6, KY - 10, 170, 1 - seg(lt, jump, jump + 0.8));
        }
        if (lt > jump) bigText('ZAP!', 830, 700, 140, C.yellow, -0.15, eob(seg(lt, jump, jump + 0.2)) * (1 - seg(lt, d - 0.4, d)));
        ctx.restore();
      } });
    cue(st + jump, 'zip'); cue(st + jump + 0.02, 'slam', { gain: 0.6 }); cue(st + jump + 0.85, 'boing', { gain: 0.4 });
  }

  // ── 10 · sounds deadly: warning sign + 10,000 V pill, soft alarm ──
  {
    const st = cut(9);
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.1, note: 'warning sign drops, red 10,000 V pill, red pulse',
      draw(lt, d, t) {
        fillAll(C.bg);
        const pr = Math.sin(lt * 8) * 0.5 + 0.5;
        ctx.beginPath(); ctx.arc(540, 700, 260 + pr * 30, 0, 7); ctx.strokeStyle = C.red; ctx.globalAlpha = 0.3 + 0.4 * pr; ctx.lineWidth = 18; ctx.stroke(); ctx.globalAlpha = 1;
        K.warning(540, 680, eob(seg(lt, 0, 0.35)) * 1.3);
        if (lt > 0.3) K.pill('10,000 V', 540, 1080, 84, C.red, C.white, eob(seg(lt, 0.3, 0.6)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'thud'); cue(st + 0.35, 'alarm', { dur: 1.1, gain: 0.5 });
  }

  // ── 11a · but: volts huge, charge tiny, and over in a flash ──
  {
    const st = cut(10), lit = Wd('little', 10) - st, ovr = Wd('over', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.08, note: 'bar chart: VOLTS tall vs CHARGE tiny ("little"); stopwatch spins on "over"',
      draw(lt, d, t) {
        fillAll(C.bg);
        const base = 1120;
        const vh = 640 * eob(seg(lt, 0, 0.4)), chh = 26 * eob(seg(lt, lit, lit + 0.3));
        ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(150, base - vh, 200, vh, [24, 24, 0, 0]); ctx.fill();
        ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(430, base - chh, 200, chh, [12, 12, 0, 0]); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; if (chh > 1) ctx.stroke();
        ctx.fillStyle = C.ink; ctx.fillRect(100, base, 880, 12);
        K.pill('VOLTS', 250, 1185, 50, C.ink, C.white, eob(seg(lt, 0.2, 0.5)));
        K.pill('CHARGE', 530, 1185, 50, C.ink, C.white, lt > lit ? eob(seg(lt, lit, lit + 0.3)) : 0);
        if (lt > lit + 0.1) K.tag('TINY', 530, 860, 530, base - 40, 60, eob(seg(lt, lit + 0.1, lit + 0.4)));
        if (lt > ovr) { K.stopwatch(820, 700, 0.62 * eob(seg(lt, ovr, ovr + 0.3)), (lt - ovr) * 40); K.speedLines(700, 700, 1 - seg(lt, ovr, ovr + 0.8)); }
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + lit, 'pop'); cue(st + ovr, 'zip', { gain: 0.5 }); cue(st + ovr + 0.2, 'tock');
  }

  // ── 11b · it just stings: hero shakes his hand, red X slams the warning sign on "stings" ──
  {
    const st = Wd('that', 10) - 0.1, sting = Wd('stings', 10) - st - 0.05;
    add({ id: 'S11b', at: st, cam: [540, 760], zoom: 0.06, note: 'hero shakes the stung hand, shrugs; red X slams on small warning on "stings"',
      draw(lt, d, t) {
        K.room();
        const wig = Math.sin(lt * 26) * 0.25;
        K.man({ x: 430, y: 1180, s: 1.5, arm: K.armPose(K.ARM.wave, K.ARM.point, 0.5 + wig), mouth: lt > sting ? 'smirk' : 'flat', brow: 0.4, frown: lt < sting, smirk: lt > sting, eyes: lt < sting ? 'closed' : 'n' });
        K.warning(830, 380, 0.85);
        if (lt > sting) { const p = seg(lt, sting, sting + 0.2); K.redX(830, 380, lerp(1.0, 0.5, eo(p)), clamp(p * 3)); }
      } });
    cue(st, 'whoosh'); cue(st + sting + 0.05, 'slam');
  }

  // ── 12 · the weird part: hero scratches his head, question marks ──
  {
    const st = cut(11), w = Wd('weird', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'hero scratches head, ? marks pop on "weird"',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 540, y: 1200, s: 1.6, arm: K.armPose(K.ARM.down, K.ARM.head, eio(seg(lt, 0, 0.3))), mouth: 'flat', brow: 0.8, look: Math.sin(lt * 3), frown: true });
        if (lt > w) { bigText('?', 860, 430, 220, C.yellow, 0.15, eob(seg(lt, w, w + 0.25))); bigText('?', 230, 720, 160, C.white, -0.2, eob(seg(lt, w + 0.15, w + 0.4))); }
      } });
    cue(st, 'whoosh'); cue(st + w, 'boing', { gain: 0.5 });
  }

  // ── 13a · scientists can't fully explain it: chalkboard full of charges, big chalk ? on "explain" ──
  {
    const st = cut(12), ex = Wd('explain', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 650], zoom: 0.08, note: 'chalkboard of + and − scribbles, big chalk ? on "explain"',
      draw(lt, d, t) {
        fillAll(C.bg); K.board(120, 300, 840, 640);
        ctx.save(); ctx.fillStyle = C.white; ctx.strokeStyle = C.white; ctx.lineCap = 'round'; ctx.globalAlpha = 0.85; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const n = Math.floor(clamp(lt / 1.2) * 12);
        for (let i = 0; i < n; i++) ctx.fillText(i % 2 ? '+' : '−', 200 + rnd(i) * 300, 380 + rnd(i + 4) * 480);
        ctx.lineWidth = 6; for (let r = 0; r < 4; r++) { const p = seg(lt, 0.2 + r * 0.3, 0.6 + r * 0.3); if (p <= 0) continue; ctx.beginPath(); for (let x = 0; x <= 260 * p; x += 10) { const y = 420 + r * 120 + Math.sin(x * 0.07 + r) * 14; x ? ctx.lineTo(560 + x, y) : ctx.moveTo(560, y); } ctx.stroke(); }
        ctx.restore();
        if (lt > ex) bigText('?', 720, 640, 360, C.yellow, 0.1, eob(seg(lt, ex, ex + 0.3)));
      } });
    cue(st, 'whoosh'); for (let r = 0; r < 4; r++) cue(st + 0.2 + r * 0.3, 'tock', { gain: 0.3 }); cue(st + ex, 'pop');
  }

  // ── 13b · how rubbing moves charge: two blocks rub, electrons hop both ways, ? ──
  {
    const st = Wd('how', 12) - 0.1;
    add({ id: 'S13b', at: st, cam: [540, 760], zoom: 0.12, note: 'two blocks rub, electrons hop both ways, ? above',
      draw(lt, d, t) {
        fillAll(C.bg);
        const rx = 540 + Math.sin(lt * 7) * 110;
        ctx.fillStyle = C2.doorShade; ctx.beginPath(); ctx.roundRect(180, 840, 720, 200, 30); ctx.fill(); ctx.fillStyle = C2.door; ctx.beginPath(); ctx.roundRect(180, 840, 720, 160, 30); ctx.fill();
        ctx.fillStyle = C.shirtShade; ctx.beginPath(); ctx.roundRect(rx - 220, 650, 440, 200, 30); ctx.fill(); ctx.fillStyle = C.shirt; ctx.beginPath(); ctx.roundRect(rx - 220, 650, 440, 160, 30); ctx.fill();
        for (let i = 0; i < 10; i++) { const ph = (lt * 1.4 + rnd(i)) % 1, up = i % 2, x = rx - 180 + rnd(i + 3) * 360, y = up ? lerp(920, 700, ph) : lerp(720, 940, ph); K.electron(x + Math.sin(ph * 8) * 20, y, 16, Math.sin(ph * Math.PI)); }
        bigText('?', 540, 470, 200, C.yellow, Math.sin(lt * 3) * 0.1, eob(seg(lt, 0.2, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.5, gain: 0.4 }); cue(st + 0.3, 'boing', { gain: 0.4 });
  }

  // ── 14 · so tap the metal with your key: calm tap, the key takes the spark ──
  {
    const st = cut(13), tap = Wd('tap', 13) - st, kk = Wd('key', 13) - st;
    add({ id: 'S14', at: st, cam: [600, 960], zoom: 0.12, note: 'key taps the knob on "tap", small spark at the key, KEY tag on "key"',
      draw(lt, d, t) {
        K.doorClose(KX, KY, KR);
        const k = eio(seg(lt, 0, tap + 0.1)), wx = lerp(-700, EDGE - 8 - KT[0], k), wy = KY - KT[1];
        const tip = K.hand(wx, wy, HS, 0, 'key');
        if (lt > tap + 0.1 && lt < tap + 0.6) { K.spark(tip[0], tip[1], EDGE + 4, KY - 6, Math.floor(t * 24), 1, 12); K.burst(EDGE - 4, KY - 8, 0.8, 1 - seg(lt, tap + 0.1, tap + 0.6)); }
        if (lt > kk) K.tag('KEY', 420, 640, tip[0] - 120, tip[1] - 30, 70, eob(seg(lt, kk, kk + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: tap, gain: 0.5 }); cue(st + tap + 0.1, 'zip', { gain: 0.35 }); cue(st + kk, 'pop');
  }

  // ── 15 · let the key take the zap, not you: hero shows the key to camera, tiny spark, grin ──
  {
    const st = cut(14), zap = Wd('zap', 14) - st, you = Wd('you', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.08, note: 'hero holds key up to camera, spark off the key tip on "zap", grin on "you"',
      draw(lt, d, t) {
        K.room();
        const HX = 540, HY = 1200, HSc = 1.5, a = K.armPose(K.ARM.down, K.ARM.hold, eio(seg(lt, 0, 0.4))), rot = -1.4;
        K.man({ x: HX, y: HY, s: HSc, arm: a, mouth: lt > you ? 'grin' : 'smirk', smirk: true, brow: 0.3, holding: (x, y) => K.key(x, y, 0.8, rot) });
        const kx = HX + (a.h[0] - 34 + Math.cos(rot) * 250 * 0.8) * HSc, ky = HY + (a.h[1] - 14 + Math.sin(rot) * 250 * 0.8) * HSc;
        if (lt > zap && lt < zap + 0.5) { K.spark(kx, ky, kx + 60, ky - 110, Math.floor(t * 24), 1, 10); K.burst(kx, ky, 0.7, 1 - seg(lt, zap, zap + 0.5)); }
      } });
    cue(st, 'whoosh'); cue(st + zap, 'zip', { gain: 0.35 }); cue(st + you, 'pop', { gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
