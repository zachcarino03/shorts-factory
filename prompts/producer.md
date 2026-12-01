# Producer: make ONE finished short per run

You run unattended in the cloud. Nobody will answer questions: decide sensibly and keep going. Read `CLAUDE.md` first.

1. **Setup.** `bash bin/setup-cloud.sh` and check its log says ffmpeg ok, chrome ok, and the skill printed "All set".
   If any is MISSING, record a failed entry (see CLAUDE.md), push, stop.
2. **Pick the topic.** In `content/queue.json` take the `queued` item with the lowest `priority`, oldest `added` first.
   Set it to `producing`, commit `producer: start <id>` and push right away (so a parallel run can't take it).
   The video id is `<YYYY-MM-DD>-<queue id>`.
3. **Learn the style.** Read `pipeline/SKILL.md` (sections 2-4) and `pipeline/styles/<style>/STYLE.md` in full, and the
   style example's `script.json` + `src/shots.js`. Read `channel.json` and `content/insights.md` (follow what's working).
4. **Research.** Check every fact you'll say against 2+ reliable sources (web search). Original writing only.
5. **Script.** `bash bin/new-video.sh <style> <id>`, then write `videos/<id>/script.json` by the SKILL's script rules:
   conversational, ~90-110 words (30-40 s), a hook question, a surprise/myth, a twist, a punchy last line that loops;
   one line per cut with `caps` chunks (1-3 words, one `*`yellow word, words that are actually spoken). Voice and
   speed from `channel.json`. Add `sources`.
6. **Voice + timing.** `source ~/.factory-env && pipeline/scripts/py pipeline/scripts/voice.py videos/<id> && pipeline/scripts/py pipeline/scripts/words.py videos/<id>`.
   Read `data/words.txt` to place shots on words.
7. **Shots.** Rewrite `videos/<id>/src/shots.js`: one shot per line (or two for long lines), the camera/animation always
   moving, reveals on their words, labels/pills off faces and out of the caption zone. Reuse the kit; add components in
   the style's look. Then in `videos/<id>`: `node tools/capture.mjs check` until CHECK OK, `node tools/capture.mjs cues`,
   `../../pipeline/scripts/py tools/mix.py .`
8. **QA.** `node tools/capture.mjs sheet review/all.jpg 1 10` and look at the whole sheet (Read the jpg), then key frames
   (`node tools/capture.mjs frames review/f "t1,t2"`). Check everything in CLAUDE.md's QA list. Fix and re-check, at most
   3 rounds. Don't render a sheet that has an obvious problem.
9. **Render** in the background (3D on CPU is slow): `nohup node tools/capture.mjs video renders/<id>.mp4 > renders/log.txt 2>&1 &`
   and wait for it (check the log every few minutes). Then a share copy that fits in git:
   `ffmpeg -y -i renders/<id>.mp4 -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 160k -movflags +faststart ../../out/<id>.mp4`
   (must be < 45 MB; raise crf if not) and a cover frame: `node tools/capture.mjs frames ../../out/cover-<id> "<t of the most striking frame>"`
   then move that jpg to `out/<id>.jpg`. Verify the mp4 with ffprobe (duration ≈ script, has an audio stream).
10. **Log it.** Append to `content/videos.json` (title, style, topic, created, duration_s, file, a caption with a curiosity
    hook + "Follow for more", 5-8 hashtags incl. `channel.json` hashtag_base, sources, `"status": "ready"`). Queue item →
    `done`. Commit `producer: <id>` (the project folder, out/<id>.mp4, out/<id>.jpg, content/) and push.

Budget: if you're past ~2.5 hours, ship what you have only if QA passed; otherwise mark failed with the reason.
