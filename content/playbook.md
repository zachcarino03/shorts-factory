# Quality playbook (living document)

The producer reads this before every video and applies it. The strategist rewrites the "This week's upgrades" section
every Monday from our numbers + competitor research, and moves proven rules into "Standards". Goal: every week a little
better than the last, measured by views, average watch time and completion, not by opinion.

## This week's upgrades (2026-12-04, owner request: "up the quality of animation", from a frame-by-frame study of
Zack D. Films' top Shorts, 4.5M-5.7M views, vs ours)
1. **Fill the frame (biggest gap).** Theirs: the subject fills 60-90% of the frame (macro shots of tongue spines, a
   door bolt, a hand on a button). Ours: wide shots with small subjects (tiny ship, small stick figure). Rule: at least
   half the shots are close-ups or macros where the subject fills >= 60% of the frame; open wide only to set the scene,
   then push in. Use the kits' BokehPass (focus on the subject, background soft) on every close-up.
2. **Never reuse an angle.** Theirs: a new camera position every ~2.5 s (low angle, over-the-shoulder, POV, top-down,
   inside-the-object). Ours repeated the same barrels/ship set 4-5 times. Rule: no two shots share camera position +
   framing; each shot moves (push-in, orbit, tilt, track) and the move has easing.
3. **Bright, readable light.** Run `pipeline/scripts/framecheck.sh` on the draft and final render: average luma >= 75,
   dark frames <= 10% (competitors: 88-128 and 0-1%; Mary Celeste: 45 and 70% = fail). Mysteries stay moody through
   colour (blue/teal key, warm practicals, rim light) not by being black: key light + rim light on the subject always,
   background lifted off pure black.
4. **Surface detail on whatever is in close-up.** Theirs: hundreds of instanced spines, fur strands, panel seams,
   glossy clearcoat. Rule: the close-up subject gets real detail: InstancedMesh for repeated bits (hairs, spines,
   rivets, cells, grass), bevelled edges, a noise bump/normal, roughness variation; no plain single-colour primitives
   in a close-up. Add each new detail helper to the kit (step 8b) so it compounds.
5. **Show hands and interaction.** Theirs repeatedly shows a hand doing the thing (pressing, pulling, touching).
   When the script describes an action, show a hand or character performing it in close-up.
7. **The "AI cartoon" look that's trending (owner's examples, 2026-12-04: a 1920s street with round-head detectives,
   9.7K-26K likes; a workshop with a pegboard of tools).** What makes it pretty to watch: (a) **dense set dressing**:
   every wall has things on it (shop signs with lettering, posters, awnings, plants, tools on a pegboard, jars, drawers
   with labels), nothing empty or flat; (b) **soft warm light** with gentle shadows and a slightly painted texture;
   (c) **characters big in frame** (waist-up or closer) with **exaggerated faces**: wide eyes, gritted teeth, one raised
   brow, smug half-lidded looks; (d) **thick clean outlines** on characters and props, saturated but not neon colours;
   (e) **one bold white caption word with a black edge**, centre-low. Tall Tale already has (c)-(e): give it (a) and (b)
   on every set (minimum 12 distinct dressed props visible in a wide shot, labels/signs with real words) and use it for
   most story and fantasy videos. Build props in code (no AI generators); add each new prop to the kit (step 8b).
8. **Voice with energy** (see Standards → Voice).

## Standards (proven or near-universal for short-form explainers)
- **Visual change every 1.5-2.5 s** (cut, camera move, reveal or new label). A static shot over 3 s is a retention leak.
- **One idea, one payoff.** Setup → escalation → twist → a last line that makes viewers want to rewatch or share.
- **Payoff in the last 3 s, then end fast.** No outro, no "follow for more" in the voice (it's in the caption).
- **Title-card cover (added 2026-12-03, owner request).** The first ~0.6 s (frames 0-14 at 24 fps) is the most
  striking image of the story with the hook question written big on it: 2-6 words, channel caption font, white with
  one yellow word, dark outline, centred in the top half (y 300-900, clear of the caption zone and the subject's face).
  E.g. "SWALLOWED *GUM?*", "WHO SOLD THE *EIFFEL TOWER?*". It is also the cover jpg (`out/<id>.jpg` = frame 0), so
  whatever frame YouTube, TikTok or Instagram picks early looks like a real cover. Then the title fades out fast and the
  normal captions start. Why: YouTube auto-picked a blank face (gum) and a mid-sentence "much." (Eiffel) as covers.
- **Captions:** 1-3 words, one yellow word, never covering the subject's face or the key prop.
- **Voice (2026-12-04, owner: "sounds kinda bland"):** excited storyteller, not a reader. Script for the ear: short
  punchy lines, real questions, "wait", "here's the crazy part", exclamation where it's earned; vary line length. Use the
  expressive voice settings in `channel.json` (`voice_engine`, `exaggeration`); never flat, never shouting.
- **Sound:** every cut and reveal has a soft effect; music ducked under the voice; no harsh peaks.
- **Length 30-45 s.** Longer only if the story needs it and holds tension.
- **Facts:** two reliable sources per claim; mysteries say "nobody knows" when nobody knows.

## Quality checklist (producer scores 1-5 each before rendering; log `quality` in videos.json)
hook_first_second · voice_energy · frame_fill (close-ups fill >= 60%) · brightness (framecheck PASS) · angle_variety · title_card (frame 0 reads as a cover) · visual_change_rate · subject_clear (nothing blocking, no placeholders) · story_payoff ·
caption_readability · sound_design · style_polish (lighting, materials, motion feel finished) · fact_confidence
Anything under 3: fix before rendering (counts toward the QA rounds).

## Experiments (max 1 in every ~7 videos, one variable at a time; log `experiment` in videos.json)
Ideas queue: voice bm_george vs am_michael on a history topic · 30 s vs 45 s cut of a similar story · question hook vs
shocking-statement hook · cold open on the payoff image. The strategist reads results after 72 h and promotes winners.

## Known issues log (newest first)
- 2026-12-04 mary-celeste: avg luma 45, 70% near-black frames; same barrel set reused 4x; ship always tiny in frame. Owner: voice bland, animation below competitors.
- 2026-12-03 all YouTube Shorts: auto-picked covers were weak (blank face; mid-sentence "much."). Fixed going forward by the title-card standard.
- 2026-12-02 eiffel-tower-sold: pole occluding subject ~0:09; flat placeholder-like building at street end 0:00-0:05.
- 2026-12-01 swallow-gum: hook score 38 (too generic: "What happens if you swallow your gum?").
