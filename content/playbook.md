# Quality playbook (living document)

The producer reads this before every video and applies it. The strategist rewrites the "This week's upgrades" section
every Monday from our numbers + competitor research, and moves proven rules into "Standards". Goal: every week a little
better than the last, measured by views, average watch time and completion, not by opinion.

## This week's upgrades (2026-12-14, from our own numbers; the 2026-12-04 visual upgrades below are still in force)
Evidence: YouTube sits at ~1,000-1,300 views for almost every video regardless of topic (median 1,101), so it is a
seeding floor and cannot rank ideas yet. Instagram median is 141 and average watch time is the real signal:
fantasy buy-hours held 28.7 s of 46 s (62%, best we have), shadow quit 20.3 s (and 2,011 views), best fact video
20.9 s, worst: stomach-growl 11.6 s, goosebumps 12.6 s, shortest-war 12.9 s. Fantasy-kind median score 4.4x vs fact 1.05x.
1. **Hold past second 10.** Fact videos lose half the viewers by 12 s (goosebumps, growl, shortest-war ~12 s watch of ~42 s).
   Rule: every 3 s something changes in the frame AND in the script (new fact, number, or reversal); never spend more than
   one sentence on a definition before the first surprise. The second beat of the script must be the strange detail, not the setup.
2. **Open the loop in the last line.** The last sentence must set up the first one (so replays continue the video) instead of
   "Follow for more"; keep the follow line to the caption.
3. **Stories: want, 3 escalations, twist** (see "Stories that don't bore"): buy-hours' retention is proof the shape works; copy
   the structure (a visible want in frame 1, a price/number in the hook), not the content.
4. **One experiment live:** cold open on the payoff, on hedy-lamarr-torpedo (win rule in the queue item).
Growth notes check (judge on 3+ videos): "retention beats likes" CONFIRMED by our data (watch time separates videos, likes do not);
"one niche/one look per lane" still UNPROVEN (needs the 12-22 lane review); "shares are the top signal" still UNPROVEN
(only goosebumps, 10 shares, and shadow quit, 1).

### Earlier upgrades (2026-12-04, owner request: "up the quality of animation"; Zack D. Films study 4.5M-5.7M views, vs ours)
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
- **Length 35-50 s** (see "Idea first"). Longer only if the story needs it and holds tension.
- **Facts:** two reliable sources per claim; mysteries say "nobody knows" when nobody knows.

## Clarity standard (2026-12-05, owner reference: a top animated-explainer short with 83K likes; learn the principles, never copy shots or characters)
1. One subject per shot. Close-ups: subject fills ~50%+ of the frame, one clear emotion (eyebrows and mouth do the work).
2. Quiet backgrounds. Keep the background low-contrast and soft (depth blur, muted colors) so the subject pops. No busy props behind the subject.
3. Thick outlines, flat colors: about 3 colors per shot, heavy dark outline around every character and key prop.
4. Alternate camera: wide establishing shot, medium shot, face close-up. Never hold the same framing for 3 shots in a row.
5. Big captions: 1-2 words, white with a heavy dark outline, centered about 60% down the frame, readable at a glance on a phone. Bigger beats smaller.
6. Title is a "why/what" question that names the odd thing (e.g. "Why This Village Hangs Coffins on Cliffs"). Specific beats generic.

## Idea first (2026-12-08, owner asked us to apply "How to Actually Go Viral on YouTube Shorts" by mr miro; one
creator's study of 17 channels and ~800 Shorts: strong guidance, still verify with our numbers)
The idea matters more than the animation. Where these disagree with older notes, these win.

**Topic test (a queued item must pass all four):**
1. The viewer has seen it, used it or lived it. Winning families: the hidden reason behind an everyday thing; someone
   who outsmarted a system; what normal life was really like in the past; the secret trick behind a game or device;
   a world with one strange rule.
2. It opens a gap: something ordinary caused something huge, someone laughed at turned out right, or a clever loophole.
3. It isn't a famous story people already know, and a quick search doesn't show it already done many times.
4. "Did you know that...?" would get "Wait, what? How?", not "Oh, okay".
The title opens the gap too ("The Ancient Jar That Warned an Empire"), it never just names the topic.

**Script, six beats in order:** (1) the most surprising thing, in the first second, no intro; (2) who and what is at
stake, one sentence; (3) the problem: someone doubts it, laughs, or a rule makes it impossible; (4) a twist; (5) the
answer, at the END as the reward, never at the start; (6) the last line leads back into the first.
Optional: question → absurd funny answer → real answer. No "story, then lesson": the story does the explaining.
**Length 35-50 s.** Cut any sentence that doesn't move the story.
**Sound off:** the pictures alone must tell the story.
**"In this town / world" videos:** the rule is visible in the first second, gets bigger every beat, show what it does
to people, end on a twist. Our own rule each time, never someone else's.

## Stories that don't bore (2026-12-08, owner: "stories are kinda boring")
Our first Block Town story ("every lie becomes a bird") was a narrator listing events: Bob lied, sparrow; Pat lied,
sparrow. Nobody wanted anything, nothing was at risk, and the twist (the mayor lies) was easy to see coming. Every Stories-lane
script now passes all five, and the Director fails a story that misses any:
1. **Put the viewer in it.** Second person and present tense: "You tell one tiny lie on a first date…", not "Max
   told a lie". For true stories, open from the hero's eyes at the crazy moment: "You're 21, and you just bought
   12,000 cups of pudding."
2. **A want and a cost.** By line 3 the hero wants something specific (the date to go well, a free trip, to not get
   caught), and the rule or system is what stands in the way.
3. **Escalate three times, each worse.** Every beat raises the price: a sparrow → the boss sees it → the whole
   wedding is full of birds. No list of same-size examples; if two beats could swap places, cut one.
4. **A twist the viewer didn't see coming,** but fair once you hear it: the rule backfires on the person who made it,
   the "loser" was playing a different game, the cost turns out to be the prize. Test: could a friend guess the
   ending from line 2? Then it's not a twist; rewrite.
5. **Payoff + loop.** The last line lands the twist in under 6 words and echoes line 1, so a rewatch feels earned.
Prefer **true outsmart-the-system stories** (the pudding guy, the kid who sued Pepsi for a jet) about 1 in 2: real
events beat invented towns. Fantasy rules must hit something everyone does every day (lying, waiting, scrolling,
being late), not a random magic idea.
Show it in Block Town: dialogue in speech bubbles, faces react on every beat, the hero's face on the twist.

## Quality checklist (producer scores 1-5 each before rendering; log `quality` in videos.json)
hook_first_second · voice_energy · frame_fill (close-ups fill >= 60%) · brightness (framecheck PASS) · angle_variety · title_card (frame 0 reads as a cover) · visual_change_rate · subject_clear (nothing blocking, no placeholders) · story_payoff ·
caption_readability (big, outlined, 1-2 words) · background_calm (soft, low-contrast behind the subject) · sound_design · style_polish (lighting, materials, motion feel finished) · fact_confidence
Anything under 3: fix before rendering (counts toward the QA rounds).

## Growth and monetization notes (from Social Media Skills, 2026-12-05)
Our own short notes distilled from the "Social Media Skills" plugin (MIT licence, text not copied). **All of this is
guidance, verify with our own numbers.** Nobody outside the platforms knows the real algorithm; a rule here is only
kept once our stats back it. It never overrides the rules above. Ignore the plugin's paid AI video/image/voice tools.
- **What the platforms reward (guidance).** Watch-through and replays come first, then shares/sends (Instagram DM
  shares are said to beat likes for reaching strangers), then likes. Follower count is not what gets a video shown:
  each video is tried on a small cold audience first. On YouTube Shorts there is no thumbnail click: the signal is
  "viewed vs swiped away" in the first seconds, so the first frame and first line carry everything.
- **Hook (first 3 s).** The title card (frame 0) plus the first spoken line must work with sound off. Make the hook a
  specific, true gap (a number, a name, something at stake), pulled from the strongest fact in the script. Write 5
  hooks using different mechanisms (curiosity gap, stakes, specific number, myth-bust, mistake). The payoff must
  deliver exactly what the hook promised: a hook the video doesn't pay off causes a mid-video drop-off.
- **Retention (guidance).** Aim for ~70%+ average watched; loop the ending so the last line flows back to the first
  frame (replays count). Cut any line that doesn't grab, teach or set up the payoff. This matches the 1.5-2.5 s
  visual-change rule above.
- **Search words ("triple mention").** People search TikTok, Instagram and YouTube like Google. Put ONE plain search
  phrase for the topic (what a person would type, e.g. "what happens if you swallow gum") in the spoken script, on
  screen once, and the caption's first line. Don't stuff keywords; one topic phrase per video. Find phrases with the
  platform's search autocomplete (via Firecrawl on public pages); never invent search-volume numbers.
- **YouTube title/description.** Put the search phrase early in `youtube_title` (it must still read as a hook,
  max 70 chars) and write a 1-2 line description that repeats it plainly.
- **Hashtags are a small signal, not a reach hack.** 3-5 specific niche/topic tags (our 5-8 TikTok limit stays a
  ceiling, not a target); Instagram max 5. Never `#fyp`, `#viral`, `#explore` or generic mega-tags; keep
  `channel.json` hashtag_base plus topic tags, and vary the set by topic instead of pasting one block.
- **Only judge on patterns.** One video's numbers are noise (and ours are tiny: 5-10 videos so far). Compare groups of
  3+ videos by style, hook type or length. Per platform watch: average % viewed / watch time, shares + saves per view,
  and where viewers came from (feed vs search). Ignore follower count and likes as goals.
- **One test at a time.** Change one thing (hook type, length, voice, ending), keep topic style similar, decide in
  advance what counts as a win (about +20% on average watch or shares, repeated), and repeat 3 times before it becomes
  a rule. This is the same "max 1 experiment per ~7 videos" budget as below, not extra.
- **Recycle later, refreshed.** After ~90 days, a clear winner can be re-made with a new hook and new visuals (never
  an identical re-post). Skip news-tied topics.
- **Trends.** Ride a trend only if (1) it fits the channel, (2) it is safe (no tragedies, no politics, nothing
  divisive), (3) it is still rising. Use the trend's format or timing hook with our own facts, never someone's script.
- **Money facts (verified, keep exactly).** TikTok Creator Rewards pays only on videos OVER 1 minute and needs 10,000
  followers, 100,000 views in 30 days and age 18+. YouTube Shorts monetization (Partner Programme) needs 1,000
  subscribers plus 10 million Shorts views in 90 days, and Shorts of any length count. Instagram has no regular
  per-view pay. Income is never promised; sponsors and products come after an audience exists. Our 30-45 s videos earn
  nothing on TikTok today: a 60+ s story cut is a possible later experiment, only if the story truly holds tension.
- **Never:** buy followers/views, trade follows, mass-post near-identical videos, or fake engagement. Hard rules in
  CLAUDE.md (no paid generators, owner approves every post) apply to everything above.

## Experiments (max 1 in every ~7 videos, one variable at a time; log `experiment` in videos.json)
Ideas queue: voice bm_george vs am_michael on a history topic · 30 s vs 45 s cut of a similar story · question hook vs
shocking-statement hook · cold open on the payoff image. The strategist reads results after 72 h and promotes winners.

## Known issues log (newest first)
- 2026-12-15 clouds-rent (Director): kit `sign()` had a black back face, so every cloud price tag seen from behind (opening shot, 'rent a cloud') read as a floating black rectangle; the 'rent a cloud' counter shot had the camera ~2 units behind the hero, so his orange shoulder filled a third of the frame; 'every garden is dying' was a low macro across flower blocks (brown and pink cubes filling the frame, no garden, no person). Fix: kit sign back face is now the plain sign colour; two-shots at a counter sit 5+ units out, above head height; a 'whole place is X' line gets a wide raised shot of the place with a reacting person, never a macro of the props (same lesson as lies-birds: check the key word's frame at full size).
- 2026-12-15 gravity-sundays (Director): opening held a close 3/4 shot of the bed with the blue roof filling the bottom, so a FLOATING bed read as a bed parked on a roof (nothing moved but the Zzz); 'didn't tie down your bed' was shot from under the bed leg (a brown post and a thin rope, no bed); 'nothing to grab' put the camera ~1.5 units from a kid whose arms flailed toward it, so one yellow arm block filled the frame; 'sipping tea on a cloud' was a teacup macro on white with no cloud or person. Fix: when the surprise is WHERE something is (floating, on a roof, in the sky), frame it wide enough to see the gap and the ground under it, and make it visibly move (rise, sway) from frame 0; a 'didn't do X' line shows the whole object plus a pill naming what's missing; for flailing-arm poses keep the camera 3+ units out (bed-local, like the wide sitting shot); never cut a 'who's up there' setup down to a prop macro: show the place and the silhouette, then punch in on the reveal word.
- 2026-12-14 lies-birds (Director): on 'Tiny.' the sparrow was shot as a macro from ~1.6 units at scale 0.28, so a 'tiny' bird filled the frame as an unreadable brown block (the producer's own fix only moved it); on 'her spaghetti' the punch-in sat behind the pigeon so its grey back hid the bowl and noodles. Fix: when a line says small, show it small next to something of known size (a bird on the bread basket beside a head), never as a macro; a 'lands in X' payoff shot must see X: frame from above/the side with the object between camera and nothing, and check the key word's frame at full size.
- 2026-12-13 pudding-miles (Director): every block-town room() floor sat exactly at y 0 on the town grass, so floors flickered red/green frame to frame (z-fighting) in the living room and charity hall; the '12,000 labels to peel' shot was a high crane looking down on the hero's hair (face hidden) with no peeling shown, just a counter; the 'call the Salvation Army' handset was on the far ear, hidden behind the head. Fix: kit room() floor now sits 0.015 above the grass (never put a flat surface exactly on another); show the verb (hands peeling, labels flying off) with the face in frame, never a top-down on a head; put a held prop on the camera-side of the body.
- 2026-12-10 hiccups (Director): `data/words.json` had collapsed word times (25.5-30 s: 'you were even born, in the womb, before you'd ever' all at ~0 s length), so the captions skipped 'in the womb' and the womb shots timed to them were off; then 7.7 s of two near-identical womb shots (same baby, same orbit). Opening was a face staring at camera with tiny jolts and a 72 px 'HIC!' that slid under the title card. Fix: after words.py, scan words.txt for zero-length words or stacked identical times and re-run Whisper on that stretch; two shots of one subject must differ in framing AND carry a new beat (pill on the key word, jolt + camera kick on each hic); hiccup/sneeze-type jolts need head >= 20 deg + shoulders + a camera kick to read on a phone, and no pill under the title card (show it after ~0.7 s).
- 2026-12-10 earliest-sunset (Director): opening was an over-the-shoulder back of the hero's head filling half the frame with the sun small behind (a person just standing = fail; 3rd opening fail this week); the space 'sun close-up' (camera ~8 units from a 2.2-radius sun, bloom 1.1) filled the frame with a washed-out orange mottle, no edge, no subject. Fix: open on the subject itself already moving (low road-centre view, big sun visibly sinking, stamp on the key word); keep a sphere's whole rim in frame (sky kit sun: camera 20+ units, bloom <= 0.6). Rule: never open on the back of a head.
- 2026-12-09 buy-hours (Director): two lines were a still subject under a moving caption: the 'sneak into the back' shot used a camera that tracked the hero at a fixed distance (he looked parked against a wall for 3 s), and 'bored kids, selling every hour' held a wide static line for 3.5 s with no selling shown. Rule: a tracking cam that moves with the subject reads as no motion, so fix the camera and let the subject cross or approach it; show the verb of the line (selling = the hour leaving the kid into the jar), not just the noun. Also: `data/narration.wav` is gitignored, so a later fix round has no voice; reuse the finished mp4's soundtrack when timing is unchanged.
- 2026-12-09 stomach-growl (Director): the 'NOT HUNGER' pill at y 330 sat on the hero's forehead in a medium shot; Human `lid` above ~0.25 (sleepy/satisfied looks) renders the eyes as blank grey in warm kitchen light; one x-ray shot held ~3.8 s of slow drift after its only reveal. Fix: in medium/face shots put pills on the chest (y ~820) or beside the head, never at y 330 over the face; keep `lid` <= 0.15 and get the mood from head tilt and brows; give every 3+ s shot a second beat (punch-in + new pill on a later word).
- 2026-12-08 somerton-man (Director): opening was ~3 s of a figure sitting still (only captions changed); the glowing note sat at the mannequin's crotch and the 'secret pocket' macro framed the crotch (reads as a crude joke); dateStamp red sub-lines (56 px red on dark sky) were unreadable. Fix: open with a real push-in + pulsing glow from frame 0; put props on the outer hip/side, never the groin, and frame body close-ups from the side; kit dateStamp sub-line is now cream on a red pill.
- 2026-12-08 goosebumps 2nd pass (Director): owner sent it back because the first fix only enlarged stickers on the same weak shots. Rule: when a shot fails, change the SHOT (subject, framing, action), not the sticker size. Pills must stay >= 1.2 s on screen (show them when the thing starts, not on the last word). Hero shots: >= 1.8x scale with a real setting (room/window/props) and an action every beat, never a man standing on the plain bg. Props sized so their full extent (tails!) stays inside x 40-1040. Also: data/narration.wav is not committed; a re-mix without it is silent (mix.py prints 'voice: NO'): regenerate with voice.py + words.py.
- 2026-12-08 goosebumps (Director): opening was ~2.5 s of still texture, tags/pills were 64-80 px, hero idle before the first beat, 2020 board small. Fix: open on motion (wave + big ?!), pills/tags >= 92 px, keep tags out of the caption zone and inside the frame, shiver/foreshadow before a reveal, fill the board.
- 2026-12-04 mary-celeste: avg luma 45, 70% near-black frames; same barrel set reused 4x; ship always tiny in frame. Owner: voice bland, animation below competitors.
- 2026-12-03 all YouTube Shorts: auto-picked covers were weak (blank face; mid-sentence "much."). Fixed going forward by the title-card standard.
- 2026-12-02 eiffel-tower-sold: pole occluding subject ~0:09; flat placeholder-like building at street end 0:00-0:05.
- 2026-12-01 swallow-gum: hook score 38 (too generic: "What happens if you swallow your gum?").
