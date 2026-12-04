// WHAT IF YOUR SHADOW QUIT? (Tall Tale 3D, fantasy what-if). One shot per line, camera always moving.
// The hero never casts a shadow (it quit) until the last two shots, where a tiny noon shadow is back.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import { Toon, PROPS, Dog } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

const LOOK = {
  hero: { body: '#E8734A', pattern: 'stripes', patCol: '#F2A65A', hat: 'cap', hatCol: '#3C6FB6', extra: ['freckles'] },
  shade: { body: '#2A2342', head: '#2A2342', shadow: true, hat: 'cap', hatCol: '#2A2342' },
  gran: { body: '#B98ACF', hat: 'bun', hatCol: '#D9D9E2', pattern: 'apron', patCol: '#FFF4E0', extra: ['glasses'] },
  pal1: { body: '#6FA35A', hat: 'beanie', hatCol: '#D8343F', neck: 'scarf', neckCol: '#F2C230' },
  pal2: { body: '#F2C230', hat: 'bow', hatCol: '#3C6FB6', pattern: 'check', patCol: '#D8343F', extra: ['blush'] },
  pal3: { body: '#4FB3A9', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', neck: 'bowtie', neckCol: '#D8343F' },
  walker: { body: '#9E4A3A', hat: 'bowler', hatCol: '#2A2638', neck: 'tie', neckCol: '#3C6FB6', extra: ['mustache'] },
};
const person = (k, opts = {}) => { const p = new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts); return p; };
const noShadow = (p) => { p.mesh.castShadow = false; p.blob.visible = false; return p; };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LOOKS = { street: { bloom: 0.15, aperture: 0.0012, maxblur: 0.008 }, room: { bloom: 0.3, aperture: 0.0015, maxblur: 0.01 }, field: { bloom: 0.25, aperture: 0.0012, maxblur: 0.008 }, dusk: { bloom: 0.4, aperture: 0.0012, maxblur: 0.008 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at); cam.updateMatrixWorld();
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };
  const scr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * 1080, (1 - p.y) / 2 * 1920]; };
  const only = (all, keep) => all.forEach((p) => (p.group.visible = keep.includes(p)));
  const sunAt = (sun, target, off) => { sun.key.target.position.copy(target); sun.key.position.copy(target).add(off); sun.key.target.updateMatrixWorld(); };

  // ── 2D overlays ──
  const outlined = (txt, x, y, size, fill = '#FFFFFF', rot = 0, sc = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.font = `900 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillText(txt, 4, 10); ctx.lineWidth = size * 0.17; ctx.strokeStyle = '#0B0B10'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = fill; ctx.fillText(txt, 0, 0); ctx.restore();
  };
  // a demand card (paper slip) that slaps in at the top: "1  WALKS IN FRONT"
  const demand = (n, text, t, t0) => {
    const a = clamp((t - t0) / 0.22); if (a <= 0) return;
    ctx.save(); ctx.translate(540, 300); ctx.rotate(lerp(-0.25, n % 2 ? -0.04 : 0.04, eo(a))); const s = lerp(1.6, 1, eob(a)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, a * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-392, -82, 800, 180);
    ctx.fillStyle = '#F4EBD6'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(-400, -96, 800, 180); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2A2342'; ctx.beginPath(); ctx.arc(-300, -6, 62, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFD43B'; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), -300, -2);
    ctx.fillStyle = '#1F1C33'; ctx.textAlign = 'left'; let fs = 64; ctx.font = `900 ${fs}px Inter`; while (ctx.measureText(text).width > 540) { fs -= 2; ctx.font = `900 ${fs}px Inter`; } ctx.fillText(text, -215, -4);
    ctx.restore();
  };
  const ring = (x, y, rx, ry, a, col = '#FFD43B') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5); ctx.strokeStyle = '#0B0B10'; ctx.lineWidth = 18; ctx.setLineDash([34, 20]); ctx.beginPath(); ctx.ellipse(x, y, rx * eob(a), ry * eob(a), 0, 0, 7); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); };

  // ── sets ─────────────────────────────────────────────────────────────
  const SHOPS = [['BAKERY', '#C9603F', 'brick', '#D8343F'], ['GENERAL STORE', '#6FA3B8', 'wood', null], ['BARBER', '#E3C16F', 'wood', '#3C6FB6'], ['GRAND HOTEL', '#9E4A3A', 'brick', null],
    ['TAILOR', '#B98ACF', 'wood', '#2E4E3F'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['HARDWARE', '#B5553C', 'brick', '#F2C230'], ['PHOTO STUDIO', '#7FA36A', 'brick', '#2E4E8A'],
    ['BANK', '#C7B79A', 'brick', null], ['PHARMACY', '#5FA39A', 'wood', '#D8343F'], ['SHOES', '#D9A34A', 'wood', null], ['THEATER', '#A3485A', 'brick', '#F2C230']];
  const ST = WD.mainStreet(E, { shops: SHOPS });
  const CAFE = ST.buildings.find((b) => b.name === 'CAFE'), PHOTO = ST.buildings.find((b) => b.name === 'PHOTO STUDIO');
  const stHero = noShadow(person('hero')), stShade = noShadow(person('shade')), stGran = person('gran'), stWalker = person('walker');
  const stPals = [person('pal1'), person('pal2'), person('pal3')];
  const dog = new Dog({ col: '#E9C27A', spot: '#8A5A36', height: 0.8 });
  const cafeShade = noShadow(person('shade'));
  const stAll = [stHero, stShade, stGran, stWalker, ...stPals, cafeShade];
  stAll.forEach((p) => ST.scene.add(p.group)); ST.scene.add(dog.group);
  // café terrace on the boardwalk in front of the CAFE (x side of the shop)
  const cs = CAFE.side, cx = cs * 5.15, cz = CAFE.z;
  const tbl = PR.cafeTable('#D8343F'); tbl.position.set(cx, 0.18, cz + 0.6); ST.scene.add(tbl);
  const chr = PR.chair('#2E8A5A'); chr.position.set(cx - cs * 0.05, 0.18, cz + 1.35); chr.rotation.y = Math.PI; ST.scene.add(chr);
  const tbl2 = PR.cafeTable('#3C6FB6'); tbl2.position.set(cx, 0.18, cz - 1.6); ST.scene.add(tbl2);
  const lunchSign = WD.signBoard('OUT TO LUNCH', { w: 1.0, h: 0.26, bg: '#2A2342', fg: '#FFD43B', font: 'Inter' }); lunchSign.position.set(cx - cs * 0.55, 1.45, cz + 0.6); lunchSign.rotation.y = -cs * Math.PI / 2; ST.scene.add(lunchSign);
  { const pl = PR.plant(1.1); pl.position.set(cx + cs * 0.55, 0.18, cz + 2.3); ST.scene.add(pl); const pl2 = PR.plant(0.9); pl2.position.set(cx + cs * 0.55, 0.18, cz - 2.7); ST.scene.add(pl2); }

  // bedroom: window looks out on the street
  const view = (scene, from, look, people = []) => { const c = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 800); c.position.copy(from); c.lookAt(look); people.forEach((p) => p.face(c)); const t = WD.snapshot(E, scene, c); return t; };
  stAll.forEach((p) => (p.group.visible = false)); dog.group.visible = false;
  const BR = WD.interior(E, { w: 6.4, depth: 5.2, h: 3.4, wall: '#7FB3C8', motif: '#9CC7E4', floor: '#B07A48', ceiling: '#F2E6CF', signText: null, picture: false, counterOn: false, litter: false,
    view: view(ST.scene, V3(2, 5.5, 6), V3(-1, 3.5, -30), ST.people) });
  const bed = PR.bed({ quilt: '#3C6FB6', quilt2: '#F2C230' }); bed.position.set(-1.35, 0, -4.1); BR.scene.add(bed);
  const ns = PR.nightstand(); ns.position.set(0.0, 0, -4.75); BR.scene.add(ns);
  const shelf = PR.bookshelf(1.3, 1.9); shelf.position.set(2.45, 0, -4.9); BR.scene.add(shelf);
  { const r = PR.rug(1.3, '#D8343F', '#F2C230'); r.position.set(0.6, 0.012, -2.4); BR.scene.add(r); }
  { const p = PR.plant(1.3); p.position.set(-2.75, 0, -1.6); BR.scene.add(p);
    const f1 = PR.frame('boat', 0.7, 0.55); f1.position.set(-3.08, 2.1, -3.2); f1.rotation.y = Math.PI / 2; BR.scene.add(f1);
    const f2 = PR.frame('dog', 0.5, 0.4, '#D8343F'); f2.position.set(-3.08, 1.9, -2.2); f2.rotation.y = Math.PI / 2; BR.scene.add(f2);
    const f3 = PR.frame('sun', 0.55, 0.42, '#2E8A5A'); f3.position.set(-1.35, 2.45, -5.08); BR.scene.add(f3);
    const ps = PR.poster(['BE YOURSELF', 'EVERYONE ELSE', 'IS TAKEN'], { w: 0.8, h: 1.0, bg: '#F2C230', accent: '#D8343F' }); ps.position.set(3.08, 2.0, -2.6); ps.rotation.y = -Math.PI / 2; BR.scene.add(ps);
    const s1 = PR.parcel(0.5, 0.3, 0.4, false); s1.position.set(2.6, 0, -1.2); BR.scene.add(s1); }
  const noteObj = PR.note('I QUIT.'); noteObj.position.copy(bed.localToWorld(bed.pillowTop.clone())).add(V3(0, 0.015, 0.08)); noteObj.rotation.y = 0.12; BR.scene.add(noteObj);
  const brHero = noShadow(person('hero')); BR.scene.add(brHero.group);

  // day meadow: the hero's house
  const HM = WD.meadow(E, { fenceOn: true }); sunAt(HM.sun, V3(0, 0, -3), V3(7, 12, 7));
  Object.assign(HM.sun.key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16 }); HM.sun.key.shadow.camera.updateProjectionMatrix();
  const home = PR.house({ wall: '#F2E6CF', roof: '#3C6FB6', door: '#D8343F' }); home.position.set(0, 0, -6); HM.scene.add(home);
  { const mb = new THREE.Group(); const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.1, 0.1), WD.mat({ color: '#8A5A36' })); post.position.y = 0.55; const bx = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.26, 0.5), WD.mat({ color: '#3C6FB6' })); bx.position.y = 1.2; [post, bx].forEach((m) => { m.castShadow = true; mb.add(m); }); mb.position.set(2.6, 0, 0.6); HM.scene.add(mb);
    const t = WD.tree(1.3); t.position.set(5.5, 0, -3); HM.scene.add(t); }
  const blanket = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), WD.mat({ map: WD.canvasTex('picnic', 128, 128, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#D8343F' : '#FFFDF4'; c.fillRect(i * 16, j * 16, 16, 16); } }) }));
  blanket.rotation.x = -Math.PI / 2; blanket.position.set(1.0, 0.03, 1.6); blanket.receiveShadow = true; HM.scene.add(blanket);
  const basket = PR.parcel(0.4, 0.28, 0.3, false); basket.position.set(1.55, 0.03, 1.35); HM.scene.add(basket);
  const hmHero = noShadow(person('hero')), hmShade = noShadow(person('shade'));
  [hmHero, hmShade].forEach((p) => HM.scene.add(p.group));

  // sunset meadow: same house, long shadows
  const DK = WD.meadow(E, { sunset: true, fenceOn: true }); sunAt(DK.sun, V3(0, 0, -2), V3(-14, 3.2, -16));
  Object.assign(DK.sun.key.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 80 }); DK.sun.key.shadow.camera.updateProjectionMatrix();
  const home2 = PR.house({ wall: '#F2E6CF', roof: '#3C6FB6', door: '#D8343F' }); home2.position.set(0, 0, -6); DK.scene.add(home2);
  { const t = WD.tree(1.3); t.position.set(5.5, 0, -3); DK.scene.add(t); const l = WD.lamp(); l.position.set(-2.2, 0, -1.2); DK.scene.add(l); }
  const porchLamp = new THREE.PointLight('#FFC27A', 5, 6, 1.6); porchLamp.position.set(0.9, 2.4, -2.9); DK.scene.add(porchLamp);
  const dkHero = noShadow(person('hero')), dkShade = noShadow(person('shade'));
  [dkHero, dkShade].forEach((p) => DK.scene.add(p.group));

  // ── 1 · "What if your shadow quit today," (title card: the shadow walks off down the street with a box of its things) ──
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'TITLE CARD. Main street: the hero gapes while his shadow walks away carrying a box of its stuff', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stHero, stShade]); dog.group.visible = false; sunAt(ST.sun, V3(0, 0, -8), V3(9, 13, 5));
      stHero.at(0.75, 0, -6.4); stHero.set({ mood: 'shock', armL: [70, -30], armR: [110, -10], look: [-0.7, 0], sweat: t > 1.0 ? 1 : 0 });
      stShade.at(-0.6, 0, -10.2 - lt * 0.9); stShade.set({ legs: 'walk', phase: t * 7, mood: 'smug', look: [0.6, 0], armL: [40, -110], armR: [40, -110], holdR: PROPS.boxOfStuff, v: 'box', blink: blink(t) });
      shoot(ST.scene, [...ST.people, stHero, stShade], V3(2.3, 1.55, -3.6), V3(2.05, 1.5, -4.2), V3(0.0, 1.35, -9.5), V3(-0.3, 1.3, -10.5), k, { ...LOOKS.street, fov: 40 }, 3.0);
      blit();
    } });
    cue(st + 0.6, 'boing', { gain: 0.6 }); cue(Wd('quit', 0), 'pop', { gain: 0.8 }); }

  // ── 2 · "after ten thousand days without a break?" (the shadow drags along behind, exhausted; day counter flies up) ──
  { const st = Wd('after', 1) - 0.1, w10 = Wd('ten', 1), wd = Wd('days', 1), wb = Wd('break', 1);
    add({ id: 'S02', at: st, note: 'meadow: hero jogs, his shadow drags behind sweating; DAY counter races 1 → 10,000', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([hmHero, hmShade], [hmHero, hmShade]);
      hmHero.at(-1.0 + k * 1.6, 0, 1.0); hmHero.set({ legs: 'run', phase: t * 12, mood: 'happy', armL: [50, -60], armR: [50, -60], blink: blink(t) });
      hmShade.at(-2.2 + k * 1.6, 0, 1.25); hmShade.set({ legs: 'walk', phase: t * 9, mood: t > wb ? 'tired' : 'worried', sweat: 1, lean: t > wb ? 8 : 4, armL: [10, 0], armR: [10, 0], look: [0, 0.5] });
      shoot(HM.scene, [hmHero, hmShade], V3(-2.6, 1.3, 6.6), V3(-0.4, 1.25, 6.1), V3(-1.6, 1.05, 1.1), V3(0.0, 1.05, 1.1), k, LOOKS.field);
      blit();
      const n = Math.round(lerp(1, 10000, Math.pow(clamp((t - w10 + 0.1) / (wd - w10 + 0.1)), 2.2)));
      const pop = eob(clamp((t - st) / 0.2));
      outlined('DAY', 540, 330, 90, '#FFFFFF', 0, pop); outlined(n.toLocaleString('en-US'), 540, 470, 190, t >= wd ? '#FFD43B' : '#FFFFFF', 0, pop * (t >= wd && t < wd + 0.15 ? 1.12 : 1));
    } });
    cue(st, 'whoosh'); cue(w10, 'slide', { dur: 0.9, gain: 0.6 }); cue(wd, 'ding', { gain: 0.8 }); cue(wb, 'thud', { gain: 0.5 }); }

  // ── 3 · "You'd wake up to a note on your pillow." ──
  { const st = cut(2), wn = Wd('note', 2);
    add({ id: 'S03', at: st, note: 'bedroom morning: hero stretches by the bed, camera cranes toward the note on the pillow', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      brHero.at(-0.35, 0, -2.9); brHero.set({ mood: t > wn ? 'shock' : 'tired', armL: t > wn ? [40, -20] : [160, 20], armR: t > wn ? [60, -40] : [160, 20], look: t > wn ? [-0.8, 0.6] : [0, -0.3], talk: t < wn ? 0.4 : 0 });
      shoot(BR.scene, [brHero], V3(1.9, 2.1, 0.6), V3(0.7, 1.75, -1.0), V3(-0.6, 1.1, -3.6), V3(-1.1, 0.95, -4.1), k, { ...LOOKS.room, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wn, 'sparkle', { gain: 0.7 }); }

  // ── 4 · "It just says, I quit." (macro on the note) ──
  { const st = cut(3), wq = Wd('quit', 3);
    add({ id: 'S04', at: st, note: 'macro: the note on the pillow fills the frame, I QUIT.', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const n = noteObj.position;
      brHero.group.visible = false;
      shoot(BR.scene, [], V3(n.x, n.y + 1.55, n.z + 0.9), V3(n.x, n.y + 1.12, n.z + 0.42), n.clone(), null, k, { ...LOOKS.room, aperture: 0.0006 }, undefined);
      blit();
      if (t > wq) { const a = clamp((t - wq) / 0.12); ctx.save(); ctx.globalAlpha = (1 - a) * 0.5; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wq, 'stamp', { gain: 0.8 }); }

  // ── 5 · "Then you step out into the sunshine," ──
  { const st = cut(4), ws = Wd('sunshine', 4);
    add({ id: 'S05', at: st, note: 'the house: the door swings open, hero steps onto the sunny porch (no shadow, the porch posts have one)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([hmHero, hmShade], [hmHero]); blanket.visible = basket.visible = false;
      home.door.rotation.y = -1.6 * eo(clamp(lt / 0.5));
      const w = eio(seg(lt, 0.25, 1.6)); hmHero.at(0.0, 0.25, -3.6 + w * 1.4); hmHero.set({ legs: w < 1 ? 'walk' : 'stand', phase: t * 8, mood: t > ws ? 'happy' : 'neutral', armL: t > ws ? [150, 10] : [10, 0], armR: t > ws ? [150, 10] : [10, 0], blink: blink(t) });
      shoot(HM.scene, [hmHero], V3(1.6, 0.7, 2.4), V3(1.0, 1.0, 1.4), V3(0.0, 1.5, -3.0), V3(0.0, 1.35, -2.4), k, { ...LOOKS.field, fov: 42 });
      blit();
    } });
    cue(st + 0.1, 'whoosh'); cue(ws, 'sparkle', { gain: 0.6 }); }

  // ── 6a · "and you're the only thing on the street" (high wide: everybody has a shadow but him) ──
  const ws6 = Wd('street', 5) - 0.1;
  { const st = cut(5), wo = Wd('only', 5);
    add({ id: 'S06', at: st, note: 'crane over main street at noon: every person, pole and barrel casts a shadow; the hero walks with none; ring on "only"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stHero, stWalker]); sunAt(ST.sun, V3(-1.5, 0, -9), V3(9, 13, 5));
      stHero.at(-1.6, 0, -9.5 + lt * 0.8); stHero.set({ legs: 'walk', phase: t * 7, mood: 'happy', blink: blink(t) });
      stWalker.at(-2.8, 0, -7.5 - lt * 0.6); stWalker.set({ legs: 'walk', phase: t * 7 + 1, mood: 'neutral' });
      shoot(ST.scene, [...ST.people, stHero, stWalker], V3(1.0, 9.0, -1.0), V3(0.2, 6.5, -3.0), V3(-1.8, 0, -9.0), V3(-1.6, 0.4, -9.2), k, { ...LOOKS.street, fov: 40 });
      blit();
      const [x, y] = scr(stHero.group.position.clone().add(V3(0, 0.9, 0)));
      ring(x, y, 120, 210, clamp((t - wo) / 0.25));
    } });
    cue(st, 'whoosh'); cue(wo, 'pop'); }

  // ── 6b · "with no shadow." (feet close-up) ──
  { const st = ws6, wn = Wd('no', 5);
    add({ id: 'S06b', at: st, note: 'low close-up on feet: a passer-by has a shadow, the hero has nothing; dashed "?" outline on "no"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stHero, stWalker]); sunAt(ST.sun, V3(0, 0, -8), V3(-5, 10, -9));
      stHero.at(0.2, 0, -8); stHero.set({ mood: 'worried', look: [0, 0.8], armL: [20, 0], armR: [20, 0] });
      stWalker.at(-0.55, 0, -8.3); stWalker.set({ mood: 'neutral', look: [0.6, 0.6] });
      shoot(ST.scene, [...ST.people, stHero, stWalker], V3(0.55, 1.15, -4.0), V3(0.5, 1.05, -4.6), V3(0.2, 0.0, -7.7), null, k, { ...LOOKS.street, fov: 44 });
      blit();
      const a = clamp((t - wn) / 0.2);
      if (a > 0) { const [x, y] = scr(V3(0.65, 0, -7.35)); ring(x, y, 150, 60, a, '#FFFFFF'); outlined('?', x + 10, y - 110, 150, '#FFD43B', 0.1, eob(a)); }
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wn, 'boing', { gain: 0.6 }); }

  // ── 7 · "Dogs bark at you." ──
  { const st = cut(6), wb = Wd('bark', 6);
    add({ id: 'S07', at: st, note: 'low angle: a dog barks right at the camera-side hero, WOOF! pops', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stHero]); dog.group.visible = true; sunAt(ST.sun, V3(0, 0, -9), V3(9, 13, 5));
      const bark = t > wb - 0.3 ? Math.max(0, Math.sin((t - wb + 0.3) * 14)) : 0;
      dog.at(-0.5, 0, -8.6); dog.set({ bark, phase: 0, wag: Math.sin(t * 20) * 0.3 });
      stHero.at(0.9, 0, -10.4); stHero.set({ mood: 'shock', sweat: 1, armL: [60, -40], armR: [60, -40], look: [-0.6, 0.3], lean: -6 });
      shoot(ST.scene, [...ST.people, stHero, dog], V3(-1.9, 0.55, -6.3), V3(-1.6, 0.6, -6.9), V3(-0.1, 0.65, -9.0), V3(0.2, 0.9, -9.4), k, { ...LOOKS.street, fov: 44 }, 2.3);
      blit();
      [[wb - 0.2, 300, 520, -0.2], [wb + 0.35, 760, 420, 0.15]].forEach(([tw, x, y, r]) => { const a = clamp((t - tw) / 0.15); if (a > 0) outlined('WOOF!', x, y, 130, '#FFFFFF', r, eob(a)); });
    } });
    cue(wb - 0.2, 'boing', { gain: 0.5 }); cue(wb + 0.35, 'boing', { gain: 0.5 }); cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 8 · "Your neighbor starts carrying garlic." ──
  { const st = cut(7), wg = Wd('garlic', 7);
    add({ id: 'S08', at: st, note: 'POV waist-up: the neighbour on the boardwalk eyes YOU, then thrusts a garlic braid at him', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stGran]); dog.group.visible = false; sunAt(ST.sun, V3(-4, 0, -27), V3(9, 13, 5));
      const gx = -5.0, gz = -27.2; stGran.at(gx, 0.18, gz);
      const up = eob(clamp((t - wg + 0.15) / 0.25));
      stGran.set({ mood: t > wg ? 'angry' : 'sly', look: [0.1, 0.1], armR: [lerp(40, 125, up), lerp(-80, -10, up)], holdR: PROPS.garlic, armL: [30, -40], v: 'g', blink: blink(t) });
      stHero.at(-2.1, 0, gz - 0.9); stHero.set({ mood: 'worried', look: [-0.7, 0], sweat: 1 });
      shoot(ST.scene, [...ST.people, stGran, stHero], V3(-3.3, 1.6, gz + 3.2), V3(-3.8, 1.55, gz + 2.3), V3(gx + 0.25, 1.45, gz), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh'); cue(wg, 'boing', { gain: 0.6 }); }

  // ── 9 · "In photos, you look pasted in." (group photo → polaroid, the hero is a sticker) ──
  { const st = cut(8), wf = Wd('photos', 8) + 0.15, wp = Wd('pasted', 8);
    const px = PHOTO.side * 4.9, pz = PHOTO.z;
    add({ id: 'S09', at: st, note: 'friends pose outside the PHOTO STUDIO, flash, it freezes into a polaroid where the hero has a white sticker edge', draw(lt, d, t, blit) {
      const frozen = t > wf, k = eio(clamp((frozen ? wf - st : lt) / (wf - st)));
      only(stAll, [stHero, ...stPals]);
      const xs = [-1.5, -0.5, 1.5]; stPals.forEach((p, i) => { p.at(px - PHOTO.side * 0.2, 0.18, pz + xs[i]); p.set({ mood: 'happy', armL: i === 1 ? [150, 20] : [20, 0], armR: i === 2 ? [150, 30] : [20, 0], blink: 0 }); });
      if (!!stHero.look.sticker !== (t > wp)) stHero.restyle({ sticker: t > wp });
      stHero.at(px - PHOTO.side * 0.2, 0.18, pz + 0.5); stHero.set({ mood: 'happy', armL: [130, 30], armR: [130, 30] });
      sunAt(ST.sun, V3(px, 0, pz), V3(9, 13, 5));
      const camX = px - PHOTO.side * 5.2;
      shoot(ST.scene, [...ST.people, stHero, ...stPals], V3(camX, 1.5, pz + 0.6), V3(camX + PHOTO.side * 0.8, 1.45, pz + 0.3), V3(px, 1.3, pz), null, k, { ...LOOKS.street, fov: 38 });
      if (!frozen) { blit(); return; }
      const a = eo(clamp((t - wf) / 0.3));
      ctx.fillStyle = '#5A3A2A'; ctx.fillRect(0, 0, 1080, 1920);
      ctx.save(); ctx.translate(540, 760); ctx.rotate(lerp(0, -0.05, a)); const s = lerp(1.0, 0.8, a); ctx.scale(s, s);
      const G = document.getElementById('gl');
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-480 + 16, -700 + 24, 960, 1280);
      ctx.fillStyle = '#FFFDF4'; ctx.fillRect(-480, -700, 960, 1280);
      ctx.drawImage(G, 0, G.height * 260 / 1920, G.width, G.height * 1240 / 1920, -440, -660, 880, 1010);
      ctx.fillStyle = '#3A3550'; ctx.font = 'italic 800 64px Inter'; ctx.textAlign = 'center'; ctx.fillText('best day ever!', 0, 470);
      ctx.restore();
      const fl = 1 - clamp((t - wf) / 0.25); if (fl > 0) { ctx.save(); ctx.globalAlpha = fl; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, 1080, 1920); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(wf, 'zip', { gain: 0.5 }); cue(wf + 0.02, 'pop', { gain: 0.8 }); cue(wp + 0.05, 'plop', { gain: 0.8 }); }

  // ── 10 · "That evening, there's a knock at the door." ──
  { const st = cut(9), wk = Wd('knock', 9);
    add({ id: 'S10', at: st, note: 'sunset: the house, long shadows; a shadow-figure on the porch knocks on the red door', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([dkHero, dkShade], [dkShade]); home2.door.rotation.y = 0;
      const kn = t > wk - 0.05 && t < wk + 0.6 ? Math.max(0, Math.sin((t - wk + 0.05) * 22)) : 0;
      dkShade.at(0.55, 0.25, -2.85); dkShade.set({ mood: 'smug', armR: [lerp(90, 120, kn), -60], armL: [30, -100], holdL: PROPS.scroll, v: 'sc', look: [-0.6, -0.2], blink: blink(t) });
      shoot(DK.scene, [dkShade], V3(4.2, 1.9, 4.4), V3(2.3, 1.6, 1.4), V3(0.3, 1.5, -3.2), null, k, LOOKS.dusk);
      blit();
    } });
    cue(st, 'whoosh'); cue(wk, 'thud', { gain: 0.9 }); cue(wk + 0.14, 'thud', { gain: 0.9 }); cue(wk + 0.28, 'thud', { gain: 0.9 }); }

  // ── 11a · "It's your shadow," (door opens, face to face) ──
  const wl = Wd('list', 10) - 0.1;
  { const st = cut(10), ws = Wd('shadow', 10);
    add({ id: 'S11', at: st, note: 'the door swings open: hero gasps in the doorway, his shadow stands on the porch with a scroll, smug', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([dkHero, dkShade], [dkHero, dkShade]);
      home2.door.rotation.y = -1.6 * eo(clamp(lt / 0.35));
      dkHero.at(0.0, 0.25, -3.55); dkHero.set({ mood: t > ws ? 'shock' : 'neutral', armL: [60, -30], armR: [60, -30], look: [0.5, 0] });
      dkShade.at(0.55, 0.25, -2.6); dkShade.set({ mood: 'smug', armL: [30, -100], holdL: PROPS.scroll, armR: [20, 0], v: 'sc', look: [-0.6, 0], blink: blink(t) });
      shoot(DK.scene, [dkHero, dkShade], V3(0.1, 1.6, 0.9), V3(0.15, 1.6, 0.1), V3(0.3, 1.55, -3.1), null, k, LOOKS.dusk, 3.0);
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(ws, 'boing', { gain: 0.6 }); }

  // ── 11b · "with a list of demands." (the scroll unrolls) ──
  { const st = wl, wdm = Wd('demands', 10);
    add({ id: 'S11b', at: st, note: 'the shadow unrolls a long scroll over the screen: DEMANDS, three lines', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([dkHero, dkShade], [dkHero, dkShade]); home2.door.rotation.y = -1.6;
      dkHero.at(0.0, 0.25, -3.55); dkHero.set({ mood: 'shock', armL: [60, -30], armR: [60, -30], look: [0.5, 0] });
      dkShade.at(0.9, 0.25, -2.7); dkShade.set({ mood: 'proud', armL: [150, 0], armR: [20, 0], look: [-0.3, -0.3], talk: talk(t) });
      shoot(DK.scene, [dkHero, dkShade], V3(1.4, 1.2, -0.4), V3(1.25, 1.3, -0.9), V3(0.6, 1.6, -2.9), null, k, LOOKS.dusk, 2.0);
      blit();
      const u = eo(clamp(lt / 0.5)), hgt = 760 * u;
      ctx.save(); ctx.translate(540, 220); ctx.rotate(0.03);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-300, 20, 620, hgt);
      ctx.fillStyle = '#F4EBD6'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(-310, 0, 620, hgt); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.rect(-310, 0, 620, hgt); ctx.clip();
      ctx.fillStyle = '#1F1C33'; ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DEMANDS', 0, 110);
      ctx.fillStyle = '#B5372E'; ctx.fillRect(-200, 170, 400, 10);
      [0, 1, 2].forEach((i) => { const y = 290 + i * 160; ctx.fillStyle = '#2A2342'; ctx.beginPath(); ctx.arc(-210, y, 46, 0, 7); ctx.fill(); ctx.fillStyle = '#FFD43B'; ctx.font = '900 64px Inter'; ctx.fillText(String(i + 1), -210, y + 2); ctx.fillStyle = '#9B958A'; ctx.fillRect(-140, y - 14, i === 1 ? 300 : 380, 26); });
      ctx.restore();
      ['#E9D7A5', '#E9D7A5'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-340, (i ? hgt : 0) - 26, 680, 52, 26); ctx.fill(); ctx.stroke(); });
      ctx.restore();
      const sa = clamp((t - wdm) / 0.18); if (sa > 0) { ctx.save(); ctx.translate(780, 900); ctx.rotate(-0.25); const s = lerp(2, 1, eo(sa)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, sa * 1.5); ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-150, -55, 300, 110, 16); ctx.stroke(); ctx.fillStyle = '#C8283A'; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SIGN IT', 0, 4); ctx.restore(); }
    } });
    cue(st, 'slide', { dur: 0.5, gain: 0.6 }); cue(wdm, 'stamp', { gain: 0.9 }); }

  // ── 12 · "One: it walks in front sometimes." ──
  { const st = cut(11), w1 = Wd('one', 11), wf = Wd('front', 11);
    add({ id: 'S12', at: st, note: 'meadow, sun behind them: the shadow struts in FRONT of the hero, chin up; card 1 WALKS IN FRONT', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([hmHero, hmShade], [hmHero, hmShade]); blanket.visible = basket.visible = false;
      const z = 3.2 - k * 1.5;
      hmShade.at(0.45, 0, z + 1.4); hmShade.set({ legs: 'walk', phase: t * 7, mood: 'proud', armL: [30, -20], armR: [30, -20], lean: -4, blink: blink(t) });
      hmHero.at(-0.75, 0, z - 0.2); hmHero.set({ legs: 'walk', phase: t * 7 + 2, mood: 'worried', look: [0.4, 0.4] });
      shoot(HM.scene, [hmHero, hmShade], V3(1.2, 0.9, z + 5.6), V3(0.9, 1.0, z + 4.9), V3(0.0, 1.15, z + 0.6), null, k, { ...LOOKS.field, fov: 40 });
      blit(); demand(1, 'WALKS IN FRONT', t, w1);
    } });
    cue(st, 'whoosh'); cue(w1, 'pop', { gain: 0.9 }); cue(wf, 'boing', { gain: 0.4 }); }

  // ── 13 · "Two: a lunch break, every day at noon." ──
  { const st = cut(12), w2 = Wd('two', 12), wl2 = Wd('lunch', 12), wn = Wd('noon', 12);
    add({ id: 'S13', at: st, note: 'picnic blanket at noon: the shadow sits munching a big sandwich while the hero waits; card 2 LUNCH AT NOON', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([hmHero, hmShade], [hmHero, hmShade]); blanket.visible = basket.visible = true;
      hmShade.at(0.9, 0.03, 1.7); hmShade.set({ legs: 'sit', mood: t > wl2 ? 'happy' : 'smug', armR: [110, -90], holdR: PROPS.sandwich, armL: [20, 0], v: 'sw', talk: t > wl2 ? talk(t) * 0.6 : 0, blink: blink(t) });
      hmHero.at(-0.4, 0, 1.3); hmHero.set({ mood: 'tired', armL: [20, 0], armR: [20, 0], look: [0.6, 0.4] });
      shoot(HM.scene, [hmHero, hmShade], V3(2.0, 2.4, 6.4), V3(1.5, 1.7, 5.4), V3(0.3, 0.75, 1.5), null, k, { ...LOOKS.field, fov: 40 });
      blit(); demand(2, 'LUNCH AT NOON', t, w2);
      const a = clamp((t - wn) / 0.2); if (a > 0) { ctx.save(); ctx.translate(560, 600); ctx.scale(eob(a) * 0.8, eob(a) * 0.8); ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(0, 0, 95, 0, 7); ctx.fill(); ctx.stroke(); ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -66); ctx.moveTo(0, 0); ctx.lineTo(0, -48); ctx.stroke(); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.arc(0, 0, 12, 0, 7); ctx.fill(); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(w2, 'pop', { gain: 0.9 }); cue(wl2 + 0.1, 'gulp', { gain: 0.6 }); cue(wn, 'ding', { gain: 0.8 }); }

  // ── 14 · "Three: at sunset, it gets to be the tall one." ──
  { const st = cut(13), w3 = Wd('three', 13), wt = Wd('tall', 13);
    add({ id: 'S14', at: st, note: 'sunset, low angle: the shadow stretches up three times taller than the hero on "tall"; card 3 TALL AT SUNSET', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only([dkHero, dkShade], [dkHero, dkShade]); home2.door.rotation.y = 0;
      const g = eob(clamp((t - wt + 0.25) / 0.45)); dkShade.group.scale.set(1, lerp(1, 2.7, g), 1);
      dkShade.at(1.3, 0, 1.0); dkShade.set({ mood: g > 0.5 ? 'smug' : 'happy', armL: [g > 0.5 ? 150 : 30, 10], armR: [30, -100], look: [-0.5, 0.4], blink: blink(t) });
      dkHero.at(-0.6, 0, 1.4); dkHero.set({ mood: g > 0.5 ? 'shock' : 'neutral', look: [0.5, -0.8], armL: [20, 0], armR: [20, 0] });
      shoot(DK.scene, [dkHero, dkShade], V3(0.2, 0.6, 6.4), V3(0.3, 0.7, 5.9), V3(0.3, 1.4, 1.0), V3(0.4, lerp(1.4, 2.6, g), 1.0), k, { ...LOOKS.dusk, fov: 46 });
      blit(); demand(3, 'TALL AT SUNSET', t, w3);
    } });
    cue(st, 'whoosh'); cue(w3, 'pop', { gain: 0.9 }); cue(wt - 0.2, 'slide', { dur: 0.45, gain: 0.7 }); }

  // ── 15 · "You sign." ──
  { const st = cut(14), wsg = Wd('sign', 14);
    add({ id: 'S15', at: st, note: 'close: the hero signs the scroll with a big pen, signature scribbles on', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); dkShade.group.scale.set(1, 1, 1); only([dkHero, dkShade], [dkHero, dkShade]);
      dkHero.at(-0.2, 0, 1.4); dkHero.set({ mood: 'tired', armR: [70, -70], holdR: PROPS.pen, v: 'pen', look: [0.2, 0.7] });
      dkShade.at(0.9, 0, 1.2); dkShade.set({ mood: 'happy', armL: [40, -60], look: [-0.5, 0.5] });
      shoot(DK.scene, [dkHero, dkShade], V3(0.2, 1.6, 4.6), V3(0.25, 1.5, 4.1), V3(0.3, 1.3, 1.3), null, k, { ...LOOKS.dusk, aperture: 0.003 });
      blit();
      ctx.save(); ctx.translate(540, 640); ctx.rotate(-0.04);
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-330, -230, 680, 500);
      ctx.fillStyle = '#F4EBD6'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(-340, -250, 680, 500); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1F1C33'; ctx.font = '900 60px Inter'; ctx.textAlign = 'center'; ctx.fillText('AGREED', 0, -150);
      ctx.fillStyle = '#9B958A'; [-70, -20].forEach((y) => ctx.fillRect(-260, y, 520, 18));
      ctx.fillStyle = '#1F1C33'; ctx.fillRect(-260, 150, 520, 6); ctx.font = '800 30px Inter'; ctx.fillText('SIGN HERE', 0, 200);
      const p = clamp((t - wsg + 0.15) / 0.5); if (p > 0) { ctx.strokeStyle = '#2E4E8A'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); const N = Math.floor(60 * p); for (let i = 0; i <= N; i++) { const x = -220 + i * 7.4, y = 110 + Math.sin(i * 0.55) * 34 * (1 - i / 80) + Math.cos(i * 1.3) * 8; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      ctx.restore();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(wsg - 0.1, 'zip', { gain: 0.6 }); }

  // ── 16 · "So if your shadow looks tiny at noon," (top-down: a tiny shadow puddle is back under him) ──
  { const st = cut(15), wt = Wd('tiny', 15);
    add({ id: 'S16', at: st, note: 'noon, high top-down on the street: the hero, sun straight overhead, a tiny shadow under his feet; ring on "tiny"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); only(stAll, [stHero]); dog.group.visible = false;
      stHero.mesh.castShadow = true; stHero.blob.visible = false; if (stHero.look.sticker) stHero.restyle({ sticker: false });
      stHero.at(-1.2, 0, -8); stHero.set({ mood: 'happy', look: [0, 0.8], armL: [20, 0], armR: [20, 0], blink: blink(t) });
      sunAt(ST.sun, V3(-1.2, 0, -8), V3(0.25, 20, 0.6));
      shoot(ST.scene, [...ST.people, stHero], V3(-1.2, 6.0, -4.6), V3(-1.2, 3.8, -6.0), V3(-1.2, 0.5, -8.0), null, k, { ...LOOKS.street, fov: 40 });
      blit();
      const [x, y] = scr(V3(-1.2, 0, -8)); ring(x, y + 10, 130, 70, clamp((t - wt) / 0.2));
    } });
    cue(st, 'whoosh'); cue(wt, 'pop', { gain: 0.8 }); }

  // ── 17 · "relax. It's just on its lunch break." (the shadow at the café, OUT TO LUNCH) ──
  { const st = cut(16), wl3 = Wd('lunch', 16);
    add({ id: 'S17', at: st, note: 'café terrace: the shadow lounges at a table with a sandwich and coffee under an OUT TO LUNCH sign, waves', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 3.0))); only(stAll, [cafeShade]); stHero.mesh.castShadow = false;
      sunAt(ST.sun, V3(cx, 0, cz), V3(4, 13, 5));
      cafeShade.at(cx - cs * 0.05, 0.18 + 0.05, cz + 1.3); cafeShade.set({ legs: 'sit', mood: t > wl3 ? 'laugh' : 'happy', armR: t > wl3 ? [150 + Math.sin(t * 10) * 15, 10] : [100, -90], holdL: PROPS.sandwich, armL: [100, -90], v: 'cafe', blink: blink(t) });
      const camX = cx - cs * 3.6;
      shoot(ST.scene, [...ST.people, cafeShade], V3(camX, 1.4, cz + 4.6), V3(camX + cs * 0.9, 1.35, cz + 3.7), V3(cx - cs * 0.2, 1.1, cz + 0.9), null, k, LOOKS.street);
      blit();
    } });
    cue(st, 'whoosh'); cue(wl3, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
