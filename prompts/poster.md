# Weekly scheduler (LOCAL, with the owner present): "schedule next week"

Never run this from the cloud. Nothing is scheduled until the owner says yes to the exact list in chat.

1. `git pull`. Show the `ready` videos with their `slot` (from the Sunday lineup; propose slots if missing: 2 a day,
   9:00 and 18:00 Asia/Saigon, styles alternating), title, style and caption. Ask for one yes for the list (they can drop
   or move items). Do nothing public before that yes.
2. TikTok: in the browser, TikTok Studio (tiktok.com/tiktokstudio/upload), logged in as @thewhyshow.tv by the owner.
   For each approved video: upload `out/<id>.mp4`, paste caption + hashtags, set "Schedule" to its slot, choose the cover,
   leave "AI-generated content" on if TikTok asks (the visuals are computer-made), and schedule. TikTok allows up to
   ~10 days ahead.
3. Instagram: Meta Business Suite (business.facebook.com → Planner / Create reel), same video, caption and slot.
4. After each one, check it shows as Scheduled. Mark it `"status": "scheduled"`, `"scheduled_for": "<slot>"`; once it's
   live, the strategist records the URL. Commit `scheduler: week of <date>`; push.
5. Never change account settings, never post anything outside the approved list, never enter passwords: if a login is
   needed, the owner logs in themselves.
