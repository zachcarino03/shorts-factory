// THE MAN WHO SOLD THE EIFFEL TOWER: the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

// the cast (original characters)
const LOOK = {
  lustig: { body: '#4A4560', hat: 'tophat', hatCol: '#2A2638', neck: 'bowtie', neckCol: '#D8343F', pattern: 'vest', patCol: '#2A2638', extra: ['monocle', 'mustache'] },
  dealer: { body: '#C77A3A', hat: 'bowler', hatCol: '#3A2A22', neck: 'tie', neckCol: '#3C6FB6', extra: ['glasses'] },
  dealer2: { body: '#6FA35A', hat: 'cap', hatCol: '#5A4A3A', pattern: 'overalls', patCol: '#3E5FA8', extra: ['mustache'] },
  dealer3: { body: '#7FA3C8', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', neck: 'bowtie', neckCol: '#2E4E3F' },
  forger: { body: '#B98ACF', hat: 'visor', hatCol: '#2F8F5B', pattern: 'apron', patCol: '#F4EFE4', extra: ['glasses', 'pencil'] },
  cop: { body: '#2E3E6E', hat: 'mailcap', hatCol: '#1E2A50', neck: 'collar', pattern: 'plain', extra: [] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

// ── 2D overlays (in the style's palette, kept above the caption zone) ──
function card(cx, cy, w, h, rot, sc, bg = '#F4EBD6') {
  ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-w / 2 + 14, -h / 2 + 18, w, h);
  ctx.fillStyle = bg; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.strokeRect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
}
function redStamp(text, cx, cy, p, rot = -0.14, size = 96) {
  if (p <= 0) return; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); const s = lerp(2.4, 1, eo(p)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.6);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 70, h = size * 1.45;
  ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 13; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 20); ctx.stroke();
  ctx.fillStyle = '#C8283A'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6); ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0010, maxblur: 0.007 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 }, field: { bloom: 0.3, aperture: 0.0006, maxblur: 0.006 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };

  // ── sets ─────────────────────────────────────────────────────────────
  // Paris, 1925: a street of shops with the tower at the far end
  const SHOPS = [['CAFE DE PARIS', '#E58A6A', 'wood', '#D8343F'], ['BOULANGERIE', '#C9603F', 'brick', '#F2C230'], ['FLEURS', '#B98ACF', 'wood', '#2E4E3F'], ['LIBRAIRIE', '#6FA3B8', 'wood', null],
    ['CHAPEAUX', '#E3C16F', 'wood', '#3C6FB6'], ['GRAND HOTEL', '#9E4A3A', 'brick', '#D8343F'], ['IMPRIMERIE', '#7FA36A', 'brick', null], ['PATISSERIE', '#E8A0B4', 'wood', '#3C6FB6'],
    ['BANQUE', '#C7B79A', 'brick', null], ['PHARMACIE', '#5FA39A', 'wood', '#D8343F'], ['FROMAGERIE', '#D9A34A', 'wood', null], ['THEATRE', '#A3485A', 'brick', '#F2C230']];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  ST.sun.key.target.position.set(0, 0, -8); ST.sun.key.position.set(9, 14, 0);
  const tower = PR.eiffel(80); tower.position.set(0, 0, -140); ST.scene.add(tower);
  const HOTEL = ST.buildings.find((b) => b.name === 'GRAND HOTEL'), CAFE = ST.buildings.find((b) => b.name === 'CAFE DE PARIS');
  const stL = person('lustig'), stD = person('dealer'), stD2 = person('dealer2'), stD3 = person('dealer3'), stCop = person('cop');
  const stCast = [stL, stD, stD2, stD3, stCop]; stCast.forEach((p) => { ST.scene.add(p.group); p.group.visible = false; });
  const streetPeople = () => [...ST.people, ...stCast];
  const only = (list, ...on) => list.forEach((p) => (p.group.visible = on.includes(p)));

  const view = (scene, from, look, people = []) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); people.forEach((p) => p.face(c)); const t = WD.snapshot(E, scene, c); t.wrapS = THREE.RepeatWrapping; return t; };
  const towerView = view(ST.scene, V3(0, 14, -40), V3(0, 34, -140), ST.people);

  // the print shop: counter on the right, the forger behind it
  const PS = WD.interior(E, { wall: '#3E5F86', motif: '#4A6E98', ceiling: '#2A2638', floor: '#8A5A36', signText: 'PRINTING · STATIONERY', picture: false, litter: true, view: towerView });
  { const cb = PR.cubbies(2.6, 2.2); cb.position.set(-2.4, 0.95, -6.75); PS.scene.add(cb);
    [[-3.3, -1.8, 0], [-3.1, -1.3, 0.32], [-3.2, -2.6, 0]].forEach(([x, z, y], i) => { const p = PR.parcel(0.6, 0.4, 0.5); p.position.set(x, y, z); p.rotation.y = i; PS.scene.add(p); }); }
  const psF = person('forger'), psL = person('lustig'); psF.at(3.5, 0, -2.6); psL.at(1.75, 0, -2.2); [psF, psL].forEach((p) => PS.scene.add(p.group));

  // the hotel salon: a desk in front of the window (the tower outside)
  const HO = WD.interior(E, { w: 7, depth: 6, wall: '#8A2434', motif: '#A3364A', ceiling: '#3A2638', floor: '#7A3E24', signText: null, counterOn: false, litter: false, picture: true, view: towerView });
  const dk = PR.desk(2.2); dk.position.set(0, 0, -3.7); HO.scene.add(dk);
  { const p = PR.parcel(0.45, 0.06, 0.32, false); p.position.set(-0.5, 0.88, -3.6); HO.scene.add(p); }
  const hoL = person('lustig'), hoD = person('dealer'), hoD2 = person('dealer2'), hoD3 = person('dealer3');
  const hoCast = [hoL, hoD, hoD2, hoD3]; hoCast.forEach((p) => HO.scene.add(p.group));

  // the railway out of town
  const TR = WD.meadow(E, { fenceOn: false }); TR.sun.key.position.set(6, 12, 10); TR.sun.key.target.position.set(0, 0, -10);
  const rl = PR.rails(400); rl.position.set(0, 0, -12); TR.scene.add(rl); const tr = PR.train(); tr.position.set(0, 0, -12); TR.scene.add(tr);
  const post = PR.signpost([['AUSTRIA', 'r'], ['PARIS', 'l']]); post.position.set(2.2, 0, -7.0); TR.scene.add(post);
  { const p = WD.pole(6); for (let x = -60; x < 80; x += 14) { const q = p.clone(); q.position.set(x, 0, -15); TR.scene.add(q); } }

  // sunset: the tower, still standing
  const SU = WD.meadow(E, { sunset: true, fenceOn: false, treesOn: false });
  const tower2 = PR.eiffel(34); tower2.position.set(0, 0, -3); SU.scene.add(tower2);
  SU.sun.key.target.position.set(0, 0, 6);
  const suD = person('dealer'); suD.at(1.2, 0, 7.4); SU.scene.add(suD.group);

  // ── 1 · "In 1925," crane up the street to the tower ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'Paris street, crane up and push toward the Eiffel Tower at the end', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stCast);
      shoot(ST.scene, streetPeople(), V3(0.6, 1.6, 10), V3(0.2, 5.5, 0), V3(0, 3.5, -30), V3(0, 34, -140), k, { ...LOOKS.street, fov: 46 }, 60);
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6 }); cue(Wd('1925,', 0), 'ding', { gain: 0.7 }); }

  // ── 2 · "a man sold the Eiffel Tower," Lustig with a SOLD sign, tower behind ──
  { const st = Wd('a', 0) - 0.1, ws = Wd('sold', 0);
    add({ id: 'S02', at: st, note: 'Lustig in the street, tower behind him; his sign flips to SOLD on "sold"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stCast, stL); stL.at(0.3, 0, -6);
      const sold = t > ws;
      stL.set({ mood: sold ? 'smug' : 'happy', armR: [sold ? 140 : 100, -20], holdR: PROPS.sign(sold ? 'SOLD!' : 'FOR SALE', sold ? '#F2D37A' : '#F2EDE0'), v: sold ? 's1' : 's0', blink: blink(t), bob: sold ? (1 - clamp((t - ws) / 0.3)) * 10 : 0 });
      shoot(ST.scene, streetPeople(), V3(1.4, 1.3, -0.4), V3(1.1, 1.35, -1.4), V3(0.2, 2.2, -8), V3(0.1, 3.6, -12), k, { ...LOOKS.street, fov: 46, aperture: 0.0006 }, 5);
      blit();
      ctx.save(); redStamp('SOLD!', 540, 560, clamp((t - ws) / 0.2), -0.12, 130); ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws, 'stamp', { gain: 0.9 }); cue(ws + 0.05, 'boing', { gain: 0.5 }); }

  // ── 3 · "and he didn't own a single piece of it." Lustig shrugs, grinning ──
  { const st = cut(1), wp = Wd('piece', 1);
    add({ id: 'S03', at: st, note: 'close-up Lustig: shrugs and grins, the tower behind; NOT HIS stamp on "piece"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stCast, stL); stL.at(0.3, 0, -6);
      const shrug = eob(seg(lt, 0.3, 0.7));
      stL.set({ mood: lt > 0.5 ? 'sly' : 'smug', armL: [lerp(20, 70, shrug), lerp(0, -70, shrug)], armR: [lerp(20, 70, shrug), lerp(0, -70, shrug)], bob: -shrug * 8, blink: blink(t, 1), look: [0.3, -0.2] });
      shoot(ST.scene, streetPeople(), V3(-0.6, 1.6, -2.6), V3(-0.2, 1.55, -3.4), V3(0.3, 1.45, -6), V3(0.3, 1.5, -6), k, { ...LOOKS.street, aperture: 0.0016 }, 2.8);
      blit();
      ctx.save(); redStamp('NOT HIS', 540, 360, clamp((t - wp) / 0.2), -0.12, 110); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(wp, 'stamp', { gain: 0.9 }); }

  // ── 4 · "His name was Victor Lustig, a con man." strolls the boardwalk, name card ──
  { const st = cut(2), wn = Wd('Lustig,', 2), wc = Wd('con', 2);
    add({ id: 'S04', at: st, note: 'Lustig strolls past the shops tipping his hat; VICTOR LUSTIG card, CON MAN stamp on "con"', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stL); const z = CAFE.z + 3 - k * 3.2; stL.at(5.0, 0.18, z);
      const tip = clamp((t - wn + 0.2) / 0.3) * (1 - clamp((t - wn - 1.0) / 0.3));
      stL.set({ legs: 'walk', phase: t * 6, mood: t > wc ? 'sly' : 'smug', armR: [lerp(20, 150, eo(tip)), lerp(0, 20, tip)], armL: [25, 0], blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(1.6, 1.7, z + 3.4), V3(1.8, 1.6, z + 2.6), V3(5.0, 1.5, z), null, eio(k), LOOKS.street);
      blit();
      const p = clamp((t - Wd('Victor', 2) + 0.1) / 0.25);
      if (p > 0) { ctx.save(); card(540, 330, 760, 230, -0.04, lerp(0.6, 1, eob(p))); ctx.fillStyle = '#1F1C33'; ctx.font = '900 30px Inter'; ctx.fillText('MEET', 0, -58); ctx.font = '900 86px Inter'; ctx.fillText('VICTOR LUSTIG', 0, 20); ctx.restore(); }
      ctx.save(); redStamp('CON MAN', 640, 500, clamp((t - wc) / 0.2), -0.1, 84); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(Wd('Victor', 2), 'pop', { gain: 0.7 }); cue(wc, 'stamp', { gain: 0.9 }); }

  // ── 5 · "He read that the tower cost a fortune to repair," newspaper outside the café ──
  { const st = cut(3), wf = Wd('fortune', 3);
    add({ id: 'S05', at: st, note: 'Lustig reads the paper outside the CAFE DE PARIS; the headline slaps on screen on "fortune"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stCast, stL); stL.at(4.9, 0.18, CAFE.z);
      stL.set({ mood: t > wf ? 'sly' : 'neutral', armL: [60, -80], armR: [60, -80], holdR: PROPS.paper('NEWS'), look: [0, 0.6], v: 'p', blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(2.4, 1.8, CAFE.z + 3.0), V3(3.3, 1.7, CAFE.z + 1.7), V3(5.0, 1.6, CAFE.z), null, k, LOOKS.street);
      blit();
      const p = clamp((t - wf + 0.15) / 0.25);
      if (p > 0) { ctx.save(); card(540, 520, 820, 560, lerp(-0.3, -0.05, eo(p)), lerp(1.7, 1, eo(p)), '#F2EDE0');
        ctx.fillStyle = '#1F1C33'; ctx.font = '900 64px Caladea, Georgia, serif'; ctx.fillText('THE PARIS DAILY', 0, -190); ctx.fillRect(-340, -150, 680, 8);
        ctx.font = '900 84px Inter'; ctx.fillText('TOWER', 0, -80); ctx.fillText('REPAIRS COST', 0, 10); ctx.fillStyle = '#B5372E'; ctx.fillText('A FORTUNE', 0, 100);
        ctx.fillStyle = '#9B958A'; for (let i = 0; i < 3; i++) ctx.fillRect(-330, 165 + i * 26, i === 2 ? 380 : 660, 12); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 0.4, gain: 0.4 }); cue(wf - 0.1, 'thud', { gain: 0.8 }); }

  // ── 6 · "so he had fake government letterhead made," the print shop ──
  { const st = cut(4), wl = Wd('letterhead', 4), wm = Wd('made,', 4);
    add({ id: 'S06', at: st, note: 'print shop: the forger hands over official-looking letters; FAKE stamp on "made"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      psF.set({ mood: 'sly', armR: [70, -40], holdR: PROPS.letters, armL: [20, 10], v: 'l', blink: blink(t) });
      psL.set({ mood: 'smug', armL: [50, -30], look: [0.6, 0], blink: blink(t, 1) });
      shoot(PS.scene, [psF, psL], V3(2.3, 1.75, 2.6), V3(2.5, 1.7, 1.9), V3(2.6, 1.45, -2.5), null, k, { ...LOOKS.room, fov: 52 });
      blit();
      const p = clamp((t - wl + 0.2) / 0.25);
      if (p > 0) { ctx.save(); card(540, 470, 700, 600, lerp(0.25, 0.04, eo(p)), lerp(1.6, 1, eo(p)), '#FFFDF4');
        ctx.fillStyle = '#2E4E8A'; ctx.font = '900 40px Caladea, Georgia, serif'; ctx.fillText('REPUBLIQUE FRANCAISE', 0, -220);
        ctx.font = '800 34px Inter'; ctx.fillText('MINISTRY OF POSTS', 0, -160); ctx.fillText('AND TELEGRAPHS', 0, -118); ctx.fillRect(-260, -88, 520, 6);
        ctx.fillStyle = '#9B958A'; for (let i = 0; i < 6; i++) ctx.fillRect(-250, -50 + i * 34, i === 5 ? 260 : 500, 12);
        ctx.fillStyle = '#2E4E8A'; ctx.font = 'italic 700 40px Caladea, Georgia, serif'; ctx.fillText('~ Official ~', 120, 210); ctx.restore();
        ctx.save(); redStamp('FAKE', 560, 520, clamp((t - wm) / 0.2), -0.2, 130); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(wl - 0.15, 'slide', { dur: 0.3, gain: 0.5 }); cue(wm, 'stamp', { gain: 1 }); }

  // ── 7 · "invited scrap dealers to a fancy hotel," dealers walk up to the GRAND HOTEL ──
  { const st = cut(5), wh = Wd('hotel,', 5);
    add({ id: 'S07', at: st, note: 'three scrap dealers stroll along the boardwalk to the GRAND HOTEL', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stD, stD2, stD3); const z0 = HOTEL.z + 6 - k * 3.4;
      stD.at(-5.0, 0.18, z0); stD2.at(-4.5, 0.18, z0 + 1.0); stD3.at(-5.3, 0.18, z0 + 1.9);
      [stD, stD2, stD3].forEach((p, i) => p.set({ legs: 'walk', phase: t * 7 + i * 2, mood: 'happy', armL: [25, 0], blink: blink(t, i) }));
      shoot(ST.scene, streetPeople(), V3(-1.2, 1.8, z0 + 5.0), V3(-1.6, 2.0, z0 + 3.6), V3(-5.0, 1.4, z0 + 0.6), V3(-5.2, 1.8, HOTEL.z + 1.5), eio(k), { ...LOOKS.street, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wh, 'ding', { gain: 0.7 }); }

  // ── 8 · "and told them, in secret," the salon, Lustig leans in: shh ──
  const salon = (t, o = {}) => {
    hoL.at(o.lx ?? 0.2, 0, -4.4); hoD.at(-0.8, 0, -2.4); hoD2.at(0.9, 0, -2.6); hoD3.at(-1.5, 0, -2.0);
    hoD.group.visible = o.d ?? true; hoD2.group.visible = o.d2 ?? true; hoD3.group.visible = o.d3 ?? true; hoL.group.visible = o.l ?? true;
  };
  { const st = cut(6), ws = Wd('secret,', 6);
    add({ id: 'S08', at: st, note: 'hotel salon: Lustig behind the desk goes "shh", the dealers lean in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); salon(t, { d3: false });
      hoL.set({ mood: 'sly', armR: [150, -150], look: [0, 0.2], blink: blink(t) });
      [hoD, hoD2].forEach((p, i) => p.set({ mood: 'worried', lean: i ? -8 : 8, look: [i ? -0.6 : 0.6, -0.2], blink: blink(t, i + 1) }));
      shoot(HO.scene, hoCast, V3(0.1, 1.75, 1.6), V3(0.1, 1.7, 0.6), V3(0.1, 1.45, -3.6), null, k, { ...LOOKS.room, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(ws - 0.1, 'slide', { dur: 0.5, gain: 0.35 }); }

  // ── 9 · "that Paris was selling the tower for scrap." Lustig points at the tower in the window ──
  { const st = cut(7), wsc = Wd('scrap.', 7);
    add({ id: 'S09', at: st, note: 'Lustig points to the tower in the window; dealers gasp; FOR SCRAP tag on "scrap"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); salon(t, { lx: 0.1 });
      hoL.set({ mood: 'smug', armL: [130, 10], armR: [20, 0], talk: talk(t), blink: blink(t) });
      [hoD, hoD2, hoD3].forEach((p, i) => p.set({ mood: t > wsc ? 'shock' : 'happy', look: [0, -0.5], blink: blink(t, i), bob: t > wsc ? (1 - clamp((t - wsc) / 0.3)) * 8 : 0 }));
      shoot(HO.scene, hoCast, V3(0.2, 1.7, 1.9), V3(0.4, 1.9, 1.0), V3(0.4, 1.6, -4.5), V3(0.2, 1.9, -6), k, { ...LOOKS.room, fov: 46 });
      blit();
      ctx.save(); redStamp('FOR SCRAP', 540, 300, clamp((t - wsc) / 0.2), -0.1, 100); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(Wd('tower', 7), 'ding', { gain: 0.5 }); cue(wsc, 'stamp', { gain: 1 }); cue(wsc + 0.1, 'boing', { gain: 0.5 }); }

  // ── 10 · "One dealer even paid a bribe to win." cash changes hands ──
  { const st = cut(8), wb = Wd('bribe', 8), ww = Wd('win.', 8);
    add({ id: 'S10', at: st, note: 'close two-shot: the bowler-hat dealer slides cash to Lustig on "bribe"; Lustig grins', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); salon(t, { d2: false, d3: false }); hoD.at(-0.55, 0, -2.9);
      const given = t > wb + 0.1;
      hoD.set({ mood: 'sly', armR: [given ? 40 : 80, given ? -20 : -40], holdR: given ? null : PROPS.cash(3), v: given ? 'e' : 'c', look: [0.6, 0], blink: blink(t) });
      hoL.set({ mood: given ? 'laugh' : 'smug', armL: [given ? 120 : 30, given ? -30 : 0], holdL: given ? PROPS.cash(3) : null, v: given ? 'c' : 'e', look: [-0.5, 0] });
      shoot(HO.scene, hoCast, V3(-0.4, 1.65, 0.3), V3(-0.15, 1.6, -0.5), V3(-0.15, 1.45, -3.7), null, k, LOOKS.room, 3.2);
      blit();
    } });
    cue(st, 'whoosh'); cue(wb, 'zip', { gain: 0.6 }); cue(ww, 'ding', { gain: 0.7 }); }

  // ── 11 · "Lustig grabbed the money" runs off with the cash ──
  { const st = cut(9);
    add({ id: 'S11', at: st, note: 'Lustig dashes out of the hotel with a stack of cash, laughing', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stL); const z = HOTEL.z + 1 + k * 4.5; stL.at(-4.4, 0.18, z);
      stL.set({ legs: 'run', phase: t * 12, mood: 'laugh', armR: [120, -40], holdR: PROPS.stack, armL: [60, 0], v: 'm' });
      shoot(ST.scene, streetPeople(), V3(-1.0, 1.5, z + 3.6), V3(-1.2, 1.5, z + 3.0), V3(-4.4, 1.3, z), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh'); cue(Wd('money', 9), 'zip', { gain: 0.6 }); }

  // ── 12 · "and fled to Austria." the train races past the AUSTRIA sign ──
  { const st = Wd('and', 9) - 0.1;
    add({ id: 'S12', at: st, note: 'the train races past a signpost pointing to AUSTRIA', draw(lt, d, t, blit) {
      const k = clamp(lt / d); tr.position.x = -6 + lt * 12; tr.update(t);
      shoot(TR.scene, [], V3(-1.5, 1.4, -0.5), V3(0.2, 1.7, -1.5), V3(2.6, 2.0, -9), V3(5.0, 2.0, -10), eio(k), { ...LOOKS.field, aperture: 0.0005, fov: 50 }, 6);
      blit();
    } });
    cue(st, 'chug', { dur: 1.8, gain: 0.9 }); cue(Wd('Austria.', 9), 'whoosh', { gain: 0.6 }); }

  // ── 13 · "But the dealer was so embarrassed," alone in the salon, blushing ──
  { const st = cut(10), we = Wd('embarrassed,', 10);
    add({ id: 'S13', at: st, note: 'the dealer alone in the empty salon; on "embarrassed" he blushes and sweats', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); salon(t, { l: false, d2: false, d3: false }); hoD.at(0.0, 0, -2.8);
      const red = t > we; if (hoD.look.extra.includes('blush') !== red) hoD.restyle({ extra: red ? ['glasses', 'blush'] : ['glasses'] });
      hoD.set({ mood: red ? 'worried' : 'sad', sweat: red ? 1 : 0, armL: [40, -60], armR: [20, 10], holdL: PROPS.purse, look: [0, 0.6], v: 'pu', blink: blink(t) });
      shoot(HO.scene, hoCast, V3(0.3, 1.7, 1.2), V3(0.1, 1.6, 0.0), V3(0.0, 1.4, -2.8), null, k, LOOKS.room, 2.9);
      blit();
    } });
    cue(st, 'whoosh'); cue(we, 'boing', { gain: 0.5 }); }

  // ── 14 · "he never told the police." walks past a cop, looking away ──
  { const st = cut(11);
    add({ id: 'S14', at: st, note: 'street: the dealer tiptoes past a policeman, looking the other way', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stD, stCop); const z = CAFE.z - 3;
      stCop.at(4.9, 0.18, z); stCop.set({ mood: 'neutral', armL: [20, 10], armR: [20, 10], look: [-0.6, 0], blink: blink(t) });
      stD.at(lerp(3.2, 2.2, k), 0, z + 1.0 - k * 1.6); stD.set({ legs: 'walk', phase: t * 7, mood: 'worried', look: [-0.8, 0], sweat: 1, armL: [20, 0] });
      shoot(ST.scene, streetPeople(), V3(0.2, 1.6, z + 4.2), V3(0.6, 1.6, z + 3.4), V3(3.6, 1.4, z), null, eio(k), LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh'); cue(Wd('police.', 11), 'tock', { gain: 0.7 }); }

  // ── 15 · "So Lustig came back" strolls back into town, tower behind ──
  { const st = cut(12), wb = Wd('back', 12);
    add({ id: 'S15', at: st, note: 'Lustig strolls back down the middle of the street toward us, the tower behind', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stL); const z = -14 + k * 1.6; stL.at(0.4, 0, z);
      stL.set({ legs: 'walk', phase: t * 6, mood: 'smug', armR: t > wb ? [150, 20] : [25, 0], armL: [25, 0], blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(0.9, 0.9, z + 4.2), V3(0.8, 1.0, z + 3.6), V3(0.3, 2.6, z), V3(0.3, 3.6, z - 4), eio(k), { ...LOOKS.street, fov: 44 }, 4);
      blit();
    } });
    cue(st, 'whoosh'); cue(wb, 'boing', { gain: 0.6 }); }

  // ── 16 · "and tried to sell it again!" new dealers, FOR SALE sign, AGAIN?! ──
  { const st = cut(13), wa = Wd('again!', 13);
    add({ id: 'S16', at: st, note: 'salon: two new dealers; Lustig holds up FOR SALE; AGAIN?! stamp on "again"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); salon(t, { d: false });
      hoL.set({ mood: 'happy', armR: [130, -20], holdR: PROPS.sign('FOR SALE'), v: 'fs', talk: talk(t), blink: blink(t) });
      [hoD2, hoD3].forEach((p, i) => p.set({ mood: 'happy', look: [0, -0.4], blink: blink(t, i) }));
      shoot(HO.scene, hoCast, V3(0.5, 1.8, 0.6), V3(0.3, 1.8, -0.4), V3(0.2, 1.9, -4.4), null, k, { ...LOOKS.room, fov: 46 });
      blit();
      ctx.save(); redStamp('AGAIN?!', 540, 330, clamp((t - wa) / 0.2), -0.12, 110); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(wa, 'stamp', { gain: 0.9 }); }

  // ── 17 · "This time, the police heard," cop blows the whistle; Lustig in shock ──
  { const st = cut(14), wh = Wd('heard,', 14);
    add({ id: 'S17', at: st, note: 'outside the GRAND HOTEL: the policeman turns, points; Lustig at the door, shocked', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stCast, stL, stCop);
      stL.at(-5.3, 0.18, HOTEL.z + 0.3); stCop.at(-2.4, 0, HOTEL.z + 2.4);
      stCop.set({ mood: t > wh ? 'angry' : 'neutral', armR: t > wh ? [110, 0] : [20, 10], armL: [20, 10], look: [-0.7, 0] });
      stL.set({ mood: t > wh + 0.1 ? 'shock' : 'smug', sweat: t > wh + 0.1 ? 1 : 0, armL: [20, 10], armR: [20, 10], blink: blink(t) });
      shoot(ST.scene, streetPeople(), V3(1.2, 1.7, HOTEL.z + 6.5), V3(0.4, 1.7, HOTEL.z + 5.4), V3(-3.6, 1.5, HOTEL.z + 1.4), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh'); cue(wh, 'alarm', { dur: 0.6, gain: 0.35 }); }

  // ── 18 · "and he had to run for it." the chase toward the camera ──
  { const st = cut(15);
    add({ id: 'S18', at: st, note: 'Lustig runs toward us down the street, holding his hat, the policeman chasing', draw(lt, d, t, blit) {
      const k = clamp(lt / d); only(stCast, stL, stCop); const z = -16 + lt * 4.0;
      stL.at(-0.6, 0, z); stCop.at(0.6, 0, z - 3.2);
      stL.set({ legs: 'run', phase: t * 13, mood: 'shock', sweat: 1, armL: [150, 30], armR: [70, 20] });
      stCop.set({ legs: 'run', phase: t * 13 + 2, mood: 'angry', armR: [120, 0], armL: [60, 0] });
      shoot(ST.scene, streetPeople(), V3(0.2, 1.4, z + 5.0), V3(0.0, 1.5, z + 4.6), V3(-0.2, 1.4, z - 1), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'zip', { gain: 0.6 }); cue(st + 0.3, 'whoosh', { gain: 0.5 }); }

  // ── 19 · "And the tower? Still standing." sunset crane up the tower ──
  { const st = cut(16), ws = Wd('standing.', 16);
    add({ id: 'S19', at: st, note: 'pink sunset: crane up the Eiffel Tower, still standing', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); suD.group.visible = false;
      shoot(SU.scene, [suD], V3(2, 1.2, 22), V3(1, 4, 18), V3(0, 6, -3), V3(0, 22, -3), k, { ...LOOKS.field, fov: 48 }, 24);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws, 'sparkle', { gain: 0.6 }); }

  // ── 20 · "The dealer's money? Not so much." empty purse, a tear ──
  { const st = cut(17), wn = Wd('Not', 17);
    add({ id: 'S20', at: st, note: 'the dealer in front of the tower at sunset turns out his empty purse; sad on "Not so much"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 2.6))); suD.group.visible = true;
      const sad = t > wn;
      suD.set({ mood: sad ? 'sad' : 'worried', tears: sad ? 1 : 0, armR: [sad ? 110 : 60, -30], holdR: PROPS.purse, armL: [20, 10], look: [0, sad ? 0.4 : 0], v: 'pu', blink: blink(t) });
      shoot(SU.scene, [suD], V3(0.2, 1.6, 11.6), V3(0.8, 1.5, 10.0), V3(1.2, 1.35, 7.4), null, k, { ...LOOKS.field, aperture: 0.0012 }, 2.8);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wn, 'plop', { gain: 0.7 }); cue(wn + 0.4, 'plop', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
