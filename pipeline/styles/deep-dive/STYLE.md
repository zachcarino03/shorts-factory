# Deep Dive 3D: stylized 3D "What happens if…?" explainers, 9:16 (the flagship)

Real 3D, rendered in the browser with three.js: sculpted stylized people in warm sunlit sets, glowing x-ray cutaways,
camera journeys through blood vessels, shallow focus, a camera that never stops moving. Curious, shocking, satisfying.
Example: `example/` = **WHAT HAPPENS IF YOU HOLD YOUR BREATH?** (37 s, 11 shots). Style sheet: `style-sheet.png`
(regenerate it by opening `example/sheet.html` through `node tools/capture.mjs preview`).

## 1. The look (rules)
- **Three worlds, and every video moves between them:** (A) the real world: a person in a warm, sunlit set (kitchen),
  (B) the x-ray: the same body as cyan glass with a glowing skeleton and organs, (C) inside the body: macro shots
  (blood vessel, organs) in deep red with bloom. Real world → x-ray → inside → back out for the ending.
- **Warm low sun outside, cyan inside the body.** X-ray cyan `#4FD1E8` only for x-ray glass; red `#B8283A` for blood.
- **Shallow focus always:** focus on the subject, soft background (`aperture` 0.003-0.006 in the real world).
- **The camera always moves:** every shot pushes in, orbits or drifts (lerp the camera between two points over the shot).
- **No gore.** Injury or danger is shown as x-ray, glow, red alarm colour or a warning sign, never wounds.
- People: one sculpted body, many looks (`new Human({ skin, shirt, pants, shoes, hair, iris })`). Faces are calm and
  readable; avoid hand close-ups (hands are simple mittens).
- Captions: sentence case, 1-3 words, white with a dark outline, one yellow word (`src/core/captions.js`, y 1480).
  Labels: small dark pills with a leader line (`label()`), counters/facts as pills (`pill()`), `warning()` for danger.

## 2. Format
- 1080x1920, 24 fps (cinematic, and faster to render), 30-45 s. Narration `am_michael` x1.0, conversational.
- One line = one shot (cut just before the line: `cut(i)`), and a long line can hold a second shot starting on a word
  (`Wd('blood', 2)`), e.g. x-ray lungs → cut on "blood" → inside the vessel.
- Music: `"tension"` (low drone + slow pulse) for body/danger topics, `"bed"` for light ones.

## 3. Engine map (`example/src/`)
| file | gives you |
|---|---|
| `core/engine.js` | `makeEngine(canvas, { w, h, samples })` → `E.render(scene, cam, look)`: ACES tone, soft shadows, room environment light, depth of field, bloom, vignette + grain. `look = { focus, aperture, maxblur, bloom, bloomThreshold, exposure, vignette, grain, warm }`. `lightRig(scene, {...})`, `camera(fov)` |
| `core/sdf.js` | sculpting: `sphere, ellipsoid, capsule, rbox, torus, smin/smax/ssub, noise3`, `mesh(sdf, bounds, step, colorFn)` (surface nets → smooth BufferGeometry with vertex colours). Use it for any new organ, prop or set piece so everything shares the soft clay look |
| `core/human.js` | `new Human(look)`: `.group` (feet at y 0, faces +z), `.pose({ spine, head, shL, elL, shR, elR, hipL, knL, hipR, knR, lid, look })` (degrees; lid -0.4 wide … 1 closed), `.walk(phase, amt)`, `.setBodyMaterial(m)` (x-ray), `.parts[0]` = torso (scale it to breathe), `.spine` (attach insides), `.hips.position.y` (sit: 0.66 + hips 88°, knees 88°) |
| `core/sets.js` | `kitchen(E)`, `xrayStage(E)`, `vessel(E)` (`.update(t, camZ, co2, dark)`), `xrayMaterial(color)`, `insides()` → `{ group, stomach, heart, lungs }` |
| `core/sets.js` (2026-12-05) | `glassHead(h, xmat)` → `{ brain, brainM, center }` (x-ray glass head with a folded brain), `specks(n, centre, radii, size, colour)` (instanced specks on an ellipsoid: brain waste, cells, fluid; `.set(i, pos, scale)`, `.done()`), `bed()` (frame, mattress, pillow, blanket; lay a Human on it with `rotation.x = -PI/2`) |
| `core/sets.js` (2026-12-05, blood) | `forearmVeins(h, 'R')` (blue veins under the forearm skin), `vialRack(rows, cols)` (`.setVial(i, fill, colour)`, `.done()`; a rack of blood tubes), `bloodCell(colour)` (one hero red cell for macros), `skinSlab()` (skin/dermis/fat cross-section with a vein, `.tint` on the surface), `beam(colour)` (`.set(a, b, k)` glowing light ray), `octopus()` (`.update(t, swim)`, tapered animated arms with suckers), `underwater(E)` (sand, weed, god rays, particles). Tip: light colours under the default rig wash out; use keyI ~1.7, hemiI ~0.45, bloomThreshold 0.9 for bright clay sets |
| `core/sky.js` (2026-12-10, sunset) | outdoor + space sets for sun/sky/season topics: `duskStreet(E)` (snowy street, sun at the far end, `.update({ sun, dawn, lamps })`), `space(E)` (granular sun, tilted Earth with continents/clouds/atmosphere + city pin, oval orbit tube; `.earthAt(a)`, `.spin(deg)`, `.tilt(k)`), `clock3d()` (`.set(hours)`), 2D `dayBar(x, y, w, rise, set, o)` and `calendar(x, y, sc, marks, o)`. Tips: keep street bloom ~0.18 / threshold 0.95 (snow + bloom = milky veil); Earth close-ups at aperture 0, camera on the sun side, 6-8 m away; to show the tilt, rotate the Earth around the camera's view direction |
| `core/nose.js` (2026-12-14, runny nose) | cold-weather + nose parts: `snowfall(n, min, max, size)` (`.update(t)`), `breathPuff(n)` (`.set(origin, dir, k, t)` soft breath cloud), `drip()` (glossy teardrop; add to `human.head`, `.set(grow, fall)`), `noseCavity(head)` (glowing airway with turbinates inside a `glassHead`; `.heat(k)` blue→orange, `.alarm(k)` red), `airFlow(head, n)` (`.set(t, amt)` cold specks in that turn warm, `.setOut(t, amt, toTip)` breathe out), `foggyPane(o)` (window that fogs and beads; set `.cx/.cy`, `.update(t, fog, drops)`), `NOSTRIL`, `NOSE_TIP`. Tips: x-ray head shots need the camera ~0.8-1.0 m away or the airway fills the frame; keep the fog patch small (it whites out a close camera); additive glows vanish on bright skin, use normal blending |
| `core/breath.js` (2026-12-10, hiccups) | breathing-reflex parts: `diaphragm()` (glowing dome under the lungs, add to `human.spine` with `insides()`; `.set(k, glow)` flattens/pulls down on a twitch), `glottis(E)` (macro set looking down the windpipe at two vocal folds; `.update(t, open, flow, burst)`: air specks rush in, folds snap shut, flash ring; camera above with `cam.up = (0,0,-1)`), `tadpole(o)` (clay tadpole with feathery external gills and a swimming fin tail, faces +z; `.update(t, swim, gulp)`), `womb(E)` (glowing sac with a curled baby + cord; `.update(t, hic)`), `sodaGlass(o)` (glass of fizzy drink with rising bubbles; `{ color, r, h }`, `.update(t)`) |
| `core/mold.js` (2026-12-16, moldy food) | food + mold parts at tabletop scale (a slice is ~1 unit; scale 0.13 for a hand): `tabletop(E)` (cutting board, worktop, soft kitchen backdrop; board top y 0), `breadSlice(o)` (fuzzy mold spots of instanced stalks + spore heads; `.setXray(k)` cyan glass, `.grow(k)` glowing root threads (hyphae) spread inside, `.toxic(k)` threads turn red, `.spores(t, k)` spores drift up; `{ moldy:false }` for a clean slice), `knife()`, `loaf({ moldy })`, `blueCheese()` (veined wedge), `bin()` (pedal bin), `crumbTunnel(E)` (fly through spongy crumb with threads; `.update(t, camZ, toxic)`), `immuneCell()`. Tips: x-ray glass is additive, so render x-ray props on `xrayStage` (re-parent the group per shot), never on the bright tabletop (washes to white); portrait frames are narrow (~0.6 x distance wide at fov 30), so pull back further than you think for a whole prop |
| `core/captions.js` (2026-12-05) | title card: script.json `"title_card": "WHAT IF YOU | NEVER *SLEPT?"` draws the hook big for the first 0.6 s (frame 0 = cover) |
| `core/look2d.js` | 2D layer over the 3D: `caption`, `label(text, x, y, tx, ty, scale)`, `pill(text, x, y, scale, colour)`, `warning(x, y, s)`, `blackout(k)` |
| `src/shots.js` | the per-video file. `screen(vec3, cam)` gives the 2D point of a 3D spot (aim labels at organs) |
| `src/main.js` | renders the 3D frame into the hidden `#gl` canvas, copies it to `#cv`, then 2D + captions |

## 4. A shot
```js
add({ id: 'S03', at: cut(2), note: 'x-ray chest, lungs full', draw(lt, d, t, blit) {
  reset(); lungs(1);                                                     // pose everything as a pure function of time
  cam.position.copy(lerpV(V3(0.55, 1.5, 1.6), V3(0.3, 1.42, 1.1), eio(lt / d))); cam.lookAt(0, 1.33, 0);
  E.render(X.scene, cam, { ...XLOOK, focus: cam.position.distanceTo(V3(0, 1.33, 0)) }); blit();
  label('LUNGS: FULL', 760, 520, ...screen(V3(0.1, 1.42, 0.05), cam), eob(seg(lt, 0.2, 0.45)));
} });
```
Keep 2D pills and labels off faces (y 1150-1250 over the torso, or top y 300 when the head is low in frame).

## 5. Rendering speed
3D frames are heavy without a graphics card. On a normal computer with a GPU it renders at full quality. On a machine
without one (or a cloud sandbox) render with `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24` (≈2 s per frame,
~30 min for a 37 s short) and check with `sheet ... 1` (one frame per second) before the full render.

## 6. QA pitfalls we've hit
- A camera inside a light's glow cone washes the frame flat (cones are volumetric meshes): keep cameras out of them.
- Seat backs / props between camera and subject: keep the camera in clear space (centre of an aisle).
- Overlays on faces: check every frame where a pill or warning appears.
- The x-ray body must be x-ray everywhere except the head (`setBodyMaterial`).
