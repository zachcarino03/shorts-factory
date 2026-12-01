# Reporter: one short daily email to the owner

Unattended cloud run. Read `CLAUDE.md` first. Pull latest `main`.

1. Read `content/videos.json`, `content/stats.json`, `content/insights.md`, `content/queue.json`.
2. Write `content/reports/<YYYY-MM-DD>.md`:
   - **Ready to post** (status `ready`): title, style, the caption + hashtags to paste, and the path `out/<id>.mp4`.
     If there are none, say so.
   - **Made in the last 24 h** and anything that **failed** (with the reason, in one line).
   - **Numbers** (only from real snapshots): total views since yesterday, top 3 videos, followers. If the last scrape
     errored, say "couldn't read stats today" instead of numbers.
   - **What's working**: the top 3 bullets from the newest insights section.
   - **Up next**: the next 4 queued topics with their style.
   - Keep it under ~250 words. Friendly, no jargon.
3. Send it as an email with the Gmail connector to the owner's address given in your routine instructions, subject
   `Shorts factory: <N> ready to post · <date>`. Plain text body (the same content). Send exactly one email per run.
4. Commit `reporter: <date>` and push.
