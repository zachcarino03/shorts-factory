# Block Town 3D: "Stories" lane, 9:16 (added 2026-12-08, owner's pick)

A Roblox-*style* blocky world built in our own code (not Roblox, no Roblox assets, logos or names): square-headed
characters with thick black outlines and expressive printed faces, chunky studded grass, bright toy colours, white
speech bubbles over heads, one-word captions. Funny, fast, a little absurd.
Example: `example/` = **IN THIS TOWN, EVERY LIE TURNS INTO A BIRD** (49 s, 18 shots, Qwen3 "Aiden" with per-line
emotion). Sheet: `style-sheet.jpg`.

Used for the whole Stories lane: "In this town / What if" fantasies AND true outsmart-the-system stories (re-enacted
with blocky people). Story rules: `content/playbook.md` "Stories that don't bore".

## 1. Rules
- **Everyone is a `Blocky`**, the world is boxes (`bx`). Faces do the acting: change `mood` on the beat
  (`smug` when clever, `shock` on the reveal, `laugh` on the payoff, `worried`/`sad` in trouble). `talk` while their
  line plays, `blink` now and then.
- **Dialogue goes in a speech bubble** (`bubble(text, who, k)`) above the speaker's head, never only in the caption.
- One outfit per character all video (shirt colour + hair or hat). Hero gets the brightest shirt.
- Camera always moving; new shot every 1.5-3 s; punch-in on the reveal word.
- Music `"bounce"`; small sounds on every beat: `pop`, `chirp`, `boing`, `whoosh`, `slam`, `ding`, `sparkle`.
- Voice: `"engine": "qwen3"`, `"speaker": "Aiden"`, an `"emotion"` on every line (see `prompts/producer.md`).

## 2. Engine map (`example/src/`)
Same engine, captions, timing and tools as Tall Tale (`core/engine.js`, `captions.js`, `timing.js`, `lib.js`), plus:
| file | gives you |
|---|---|
| `core/blocky.js` | `bx(w,h,d,color,x,y,z,parent,line)` outlined box; `new Blocky(look, { u })` (`.at(x,y,z)`, `.yaw(a)`, `.face2(x,z)`, `.set(st)`, `.mouth()`, `.headPos()`, `.hand` prop slot); `new Bird('sparrow'│'pigeon'│'giant', s)` (`.set({ phase, amp, peck, tilt })`); `puffs(scene, n).draw(list, k)` poof cloud; `sign(text,w,h,bg,fg)`; `house({ wall, roof, door })`; `tree, lampPost, fence, flowerBed, bench, cloud`; `town(E)` = street, houses at x ±9 every 9 m, town hall at (13,0,-17) + podium |
| `core/blocky.js` (2026-12-09) | `hourJar(s, glow)` glowing glass jar with a clock face (`.set({ glow, spin, lid })`, lid pops); `streetClock(h)` (`.set(H, M)` moves the hands; `streetClock(0)` = wall clock); `paperStack(n, seed, w)`; `lollipop(col, s)`; `room({ w, d, h, wall, floor })` open-front interior set (place it far off the street, e.g. x -40); `shopFront({ name, price })` a house with a sign, awning, price board, jars in the window and a hidden `userData.sold` SOLD OUT sign |
| `core/blocky.js` (2026-12-14) | `sitDown(b)` toy-game sit (call after `.set()`); `restaurant({ name, menu })` dressed date-night interior (checked floor, sign, string lights, window, menu board, plants, 2 background tables; returns `{ g, light, tables }`); `dinerTable({ cloth })`, `blockChair(col)`, `spaghetti(s)`, `candle()` (`.flame`), `heart(col, s)` pixel heart; `new Ostrich(s)` (`.set({ phase, walk, bob, look, flap, blink })`, `.neck/.neck2` to bend) |
| `core/blocky.js` (2026-12-15) | mood `wink` (left eye open, right shut, grin); `ropeLine(parent)` (`.span(a, b)` each frame: a rope between two points); `ropeWrap(parent, w,h,d, x,y,z)` tied-down bands; `bed({ blanket })` (headboard -z, mattress top 0.55, `.blanket` group, `.pillow`); `couch(col)`; `new BlockCat(s)` (`.set({ tail, blink, annoyed, look })`); `cookieJar(s)`; `teacup(s)` (`.puff(t)` steam); `toyCar`, `trashCan`, `mailbox`; `wallWindow(night, w, h)` night (moon, stars) or day window for room walls. Lying in bed: `b.group.rotation.set(-PI/2,0,0)`, y = mattress + u/2. A prop held in a hand: place it in world space from `hand.localToWorld(V3(0,-0.06,0))` each frame; parented to `hand` it hides inside the fist |
| `core/blocky.js` (2026-12-15b) | `rentCloud(s, tag)` kit cloud + swinging price tag (`.tag`, `.hook()` = rope point under it); `bike(col)` front +z (`.wheels` spin `.rotation.x`, `.pedal`); `pool({ w, d })` above-ground pool (`.water`); `floatRing(col, s)`; `balloon(col, len)`; `banner(text)` on two poles; `piggyBank(s)` (turn it over with `rotateZ(PI)`); `cashBill(s, text)`; `wateringCan(col)`; `wiltBed(n, seed)` (`.set(k)`: 0 fresh, 1 brown and drooping, animate back for a revive); `rain(scene, n).draw(t, centre, w, d, fall, on)`. Riding: `sitDown(b, 0.86)` on the bike, then swing `legL/legR.rotation.x` around -1.0 |

**Blocky look**: `{ shirt, pants, skin, hair: short│long│bun, hairCol, hat: cap│tophat, hatCol, tie, sash, belt, glasses }`.
**Blocky state**: `{ mood: happy│grin│smug│shock│worried│sad│determined│angry│laugh, talk 0..1, blink, walk 0..1, phase,
armL / armR: [forward°, side°], hop, lean, tilt, nod }`. Default size `u: 0.34` (adult), `0.28` for kids, `0.32` crowds.
Helpers in `example/src/shots.js` worth copying: `shoot(from, to, at, at2, k, { fov }, focusAt)`, `flyOut(...)`
(something leaves a mouth and flies up into frame), `bubble`, `pill` (name/day tag), `crowdAt`.

## 3. QA pitfalls (all hit while building the example)
- **9:16 is narrow**: at fov 38 you see only ~22° side to side. Wide street shots need fov 44-56 and people near the
  centre line, or the frame looks empty.
- **Camera inside geometry** = a flat-colour or black frame. Check every shot's start AND end camera position against
  houses, the hall portico and big props (the giant bird ate the camera twice).
- Things flying out of a mouth must stay in frame: slow them (`dist * 0.6`) and aim them up/sideways, not at the lens.
- Over-the-shoulder shots: keep the listener's back under a third of the frame.
- Lamp posts and trees on the near side can block a house: skip ones within ±12 m of the action.
- Big creatures: scale ≤ ~4 and keep them in front of the building, or you only see a belly.
- **Close-ups at ~1.7 m, two-shots at ~4.5 m (fov 48-50).** 9:16 at fov 40 shows only ~0.4 m across per metre of distance: a camera 1 m from a seated pair shows giant arm blocks, not people. Keep seated arms low (`[22, 4]`); forward arms point at the lens.
- Rendering speed: like Tall Tale (`SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24`, ≈2-3 s/frame on CPU).
