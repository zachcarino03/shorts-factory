# Reporter: one short daily email to the owner

Unattended cloud run. Read `CLAUDE.md` first. Pull latest `main`.

1. Read `content/videos.json`, `content/stats.json`, `content/insights.md`, `content/queue.json`.
2. Write `content/reports/<YYYY-MM-DD>.md`:
   - **Ready to post** (status `ready`): title, style, the platforms it goes to (TikTok, Instagram, YouTube), the caption, and the path `out/<id>.mp4`.
     If there are none, say so.
   - **Made in the last 24 h** and anything that **failed** (with the reason, in one line).
   - **Numbers** (only from real snapshots): total views since yesterday per platform (TikTok, Instagram, YouTube), top 3 videos, followers / subscribers per platform. If the last scrape
     errored, say "couldn't read stats today" instead of numbers.
   - **Director**: videos it fixed or rejected since yesterday (one line each, from `director`). If any video has sat in
     `review` for over 24 h, say the Director didn't run.
   - **Decisions**: the "Verdicts" bullet from the newest insights (what we're doing more of, what we dropped).
   - **What's working**: the top 3 bullets from the newest insights section.
   - **Up next**: the next 4 queued topics with their style.
   - Keep it under ~250 words. Friendly, no jargon.
   - **On Sundays only**, add a **Next week's lineup** section at the top: every `ready` video not yet scheduled, in
     posting order, each with a suggested slot (two a day, 9:00 and 18:00 Asia/Saigon, posted via Buffer; alternate styles
     so two of the same style aren't back to back), title, style, caption + hashtags, and the GitHub link to its cover
     image and mp4 (`https://github.com/zachcarino03/shorts-factory/blob/main/out/<id>.mp4`). End with: "Reply in Claude:
     schedule next week". Write the same slots into each video's `"slot"` field in `content/videos.json`.
3. Send it as an email with the Gmail connector to the owner's address given in your routine instructions, subject
   `The Why Show: <N> ready to post · <date>  (Sundays: The Why Show: next week's lineup · <date>)`. Plain text body (the same content). Send exactly one email per run.
4. Commit `reporter: <date>` and push.
