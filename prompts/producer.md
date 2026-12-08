# Producer: make ONE finished short per run

You run unattended in the cloud. Nobody will answer questions: decide sensibly and keep going. Read `CLAUDE.md` first.

**Be economical (it's a daily run).** Don't read files you don't need: skip `pipeline/README.md`, the other styles,
`node_modules`/`vendor`, and long logs (use `tail -20`). Read `STYLE.md` + the example `shots.js` of your style once; read
`src/core/*.js` only for the functions you call. Look at images at the smallest size that answers the question
(contact sheet at 1 s steps, full frames only where something looks off). No exploratory re-renders: fix, then check once.
For research, 2 good sources per fact is enough. Quality bar stays the same: never skip QA or fact-checking to save effort.

1. **Setup.** `bash bin/setup-cloud.sh` and check its log says ffmpeg ok, chrome ok, and the skill printed "All set".
   If any is MISSING, record a failed entry (see CLAUDE.md), push, stop.
2. **Pick the topic.** In `content/queue.json` take the `queued` item with the lowest `priority`, oldest `added` first.
   If it has a `hook_idea` or a `replanned` note, build the video around that (it's the strategist's latest trend read).
   Set it to `producing`, commit `producer: start <id>` and push right away (so a parallel run can't take it).
   The video id is `<YYYY-MM-DD>-<queue id>`.
3. **Learn the style.** Read `pipeline/SKILL.md` (sections 2-4) and `pipeline/styles/<style>/STYLE.md` in full, and the
   style example's `script.json` + `src/shots.js`. Read `channel.json` and `content/insights.md` (follow what's working).
4. **Research.** Check every fact you'll say against 2+ reliable sources (web search). Original writing only.
4b. **Read `content/playbook.md`** and apply "This week's upgrades" and the Standards to this video. If the queue
   item has an `experiment`, apply exactly that one change and nothing else experimental.
5. **Hook first.** Read `instagram/voice.md` (how the channel talks) and `instagram/swipe.md` if it exists (hook formulas
   working in the niche right now). Write 5 candidate opening lines for the video using different formulas from
   `.claude/skills/ig-reel/hooks.json`, score them: `python3 .claude/skills/ig-reel/hookscore.py hooks.txt` and use the top
   one as line 1 if it scores 50+. If none reaches 50, rewrite (more concrete: a number, a name, something at stake, the
   payload up front) up to twice, then keep the best. The hook must still be a natural spoken sentence and 100% true.
   Note the winning score in the video's `notes`.
6. **Script.** Stories lane (`block-town`): the script must pass the playbook's "Stories that don't bore" (second
   person, the hero's want, 3 escalations each worse, a twist a friend couldn't guess, payoff that echoes line 1). `bash bin/new-video.sh <style> <id>`, then write `videos/<id>/script.json` by the SKILL's script rules:
   conversational, ~95-125 words (35-50 s), the six beats from the playbook's "Idea first" section in order (surprise
   first, stakes, problem, twist, answer only at the end, last line loops into the first);
   one line per cut with `caps` chunks (1-3 words, one `*`yellow word, words that are actually spoken). Voice: `channel.json` `voice_by_kind` (fantasy what-ifs and
   tall-tale/block-town/stick-story stories → `fantasy`/`story` voice, everything else → `default`; this Kokoro voice is only the
   fallback). **Emotional voice (owner's pick 2026-12-08):** put `"engine": "qwen3"`, `"speaker": "Aiden"`, `"speed": 1.0`
   in script.json and give EVERY line an `"emotion"`: a short acting direction for how a real person would say it to a
   friend ("Wide-eyed and excited, letting you in on a secret", "Deadpan, trying not to laugh", "Speaking as a kid
   lying, fake-confident", "Nervous, small voice", "Totally shocked, then cracking up laughing"). Change it line to line:
   hype on the hook, tension before the twist, real surprise on the reveal, a grin on the payoff. Never one flat tone.
   Qwen speaks slower than Kokoro: if the total runs past 50 s, cut words, don't speed up. After voice.py, check
   `data/lines.json` `engine`: if it says kokoro-fallback, note it in the video's `notes`. Add `sources`.
7. **Voice + timing.** `source ~/.factory-env && pipeline/scripts/py pipeline/scripts/voice.py videos/<id> && pipeline/scripts/py pipeline/scripts/words.py videos/<id>`.
   Read `data/words.txt` to place shots on words.
8. **Shots.** First 1.5 s: something surprising already moving, never a texture, an empty background or someone just standing. Rewrite `videos/<id>/src/shots.js`: one shot per line (or two for long lines), the camera/animation always
   moving, reveals on their words, labels/pills off faces and out of the caption zone. **Shot 1 opens on a title card**
   (playbook "Title-card cover"): the hook question big over the most striking image for ~0.6 s, then fade to the normal
   captions. If the kit has no title-card overlay yet, build one in the caption look and save it to the kit (8b). Reuse the kit; add components in
   the style's look. Then in `videos/<id>`: `node tools/capture.mjs check` until CHECK OK, `node tools/capture.mjs cues`,
   `../../pipeline/scripts/py tools/mix.py .`
8b. **Improve the kit.** If you build a scene, character pose, prop or effect that's better than what the style kit
   had, also save it into `pipeline/styles/<style>/example/src/core/` (as a reusable function) and mention it in the
   video's `notes` ("kit: added <what>"), so later videos start from a better base. Don't break the example: after
   changing a core file, run `node tools/capture.mjs check` in the style's example folder.
9. **QA.** `node tools/capture.mjs sheet review/all.jpg 1 10` and look at the whole sheet (Read the jpg), then key frames
   (`node tools/capture.mjs frames review/f "t1,t2"`). Check everything in CLAUDE.md's QA list, then check the playbook's Clarity standard on the sheet (busy backgrounds, small subjects, thin or small captions, same framing 3 shots in a row = fix) and score the quality checklist (1-5 each) and fix anything under 3. Fix and re-check, at most
   2 rounds (3 only if a frame is still broken). Don't render a sheet that has an obvious problem.
10. **Render** in the background (3D on CPU is slow): `nohup node tools/capture.mjs video renders/<id>.mp4 > renders/log.txt 2>&1 &`
   and wait for it (check the log every few minutes). Then a share copy that fits in git:
   `ffmpeg -y -i renders/<id>.mp4 -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 160k -movflags +faststart ../../out/<id>.mp4`
   (must be < 45 MB; raise crf if not). Then `pipeline/scripts/framecheck.sh renders/<id>.mp4` must print PASS (if not:
   raise exposure/lights and re-render; counts as a QA round) and a cover frame: `node tools/capture.mjs frames ../../out/cover-<id> "0.2"` (the title card)
   then move that jpg to `out/<id>.jpg`. Verify the mp4 with ffprobe (duration ≈ script, has an audio stream).
11. **Publish the file for scheduling.** The public media repo `zachcarino03/thewhyshow-media` is cloned next to this
    one (find it with `ls ..` or `ls /home/user`). Copy `out/<id>.mp4` and `out/<id>.jpg` into its root, commit
    `add <id>` and push to its `main`. The video's public link is then
    `https://zachcarino03.github.io/thewhyshow-media/<id>.mp4` (live a minute after the push); store it as `media_url`
    and the cover as `cover_url`. Only finished, QA-passed videos go there: it is public.
12. **Log it.** Write the caption with `.claude/skills/ig-caption/SKILL.md`: the first 125 characters carry the hook (that's all the
    feed shows), one ask ("Follow for more"), plain search words people would type for this topic. Run
    `python3 .claude/skills/ig-caption/caption.py caption.txt --keywords "<2-3 search terms>"` until the verdict is not FIX
    (ignore the hashtag check for the TikTok set), then `python3 .claude/skills/ig-human/detect.py caption.txt` and
    rewrite anything it flags as machine-sounding (no em dashes, no slop words). Append to `content/videos.json`: title,
    style, topic, created, duration_s, file, `caption`, `hashtags` (TikTok: 5-8, incl. `channel.json` hashtag_base),
    (Playbook "Growth and monetization notes": put ONE plain search phrase for the topic in the spoken script, on screen
    once, and the caption's first line, and early in `youtube_title`; hashtags are specific topic tags, never `#fyp`/`#viral`; the last line should loop back to the hook; the payoff must deliver what the hook promised.)
    `hashtags_ig` (Instagram: max 5, most specific first), `youtube_title` (YouTube Shorts title: max 70 chars, the hook
    as a question, e.g. "Where Did Everyone on the Mary Celeste Go?"), `hashtags_yt` (YouTube: `shorts` + 2 topic tags), `hook_score`, `quality` (the checklist scores), `experiment` (or null), `media_url`, `cover_url`, sources, `"status": "review"` (the Director checks it and only then marks it `ready`), and `kind` copied from the queue item. Queue item →
    `done`. Commit `producer: <id>` (the project folder, out/<id>.mp4, out/<id>.jpg, content/) and push.

Budget: if you're past ~2.5 hours, ship what you have only if QA passed; otherwise mark failed with the reason.
