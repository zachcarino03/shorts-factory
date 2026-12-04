# Weekly scheduler (LOCAL, with the owner present): "schedule next week"

Never run this from the cloud. Nothing is scheduled until the owner says yes to the exact list in chat.

## Tools
- **Buffer** (posting). Organization "My organization" id `6b0ed6c6ffedeb842761cdef`, timezone Asia/Ho_Chi_Minh.
  Channels: TikTok `6b0ed74e8541f09ecb09b3f8`, Instagram (business) `6b0ed70e8541f09ecb09b0c6`, YouTube (Shorts, @thewhyshow_tv)
  `6b101ae18541f09ecb1c5e6e`.
  Free plan: 3 channels, **10 scheduled posts waiting** (the API reports it at organization level; Buffer's site says per
  channel). Each video = 2 posts (one per channel). Count what is already waiting (`list_posts` status scheduled) and
  never try to exceed 10 per channel; if a create fails on the limit, stop and schedule the rest at the next session
  (or say "top up" mid-week). Don't retry the same call.
- **Metricool** stays connected for analytics only (and holds any posts scheduled there before the switch). Do not
  schedule new posts in Metricool.
- Videos come from public links `https://zachcarino03.github.io/thewhyshow-media/<id>.mp4` (check 200 + video/mp4).

## Rhythm (daily approval)
Two videos a day, made at 9:00 and 15:00, posted at **18:00 the same day and 9:00 the next day** (Asia/Ho_Chi_Minh).
**Approval (since 2026-12-04): the cloud approver (`prompts/approver.md`)** emails the owner at 16:00 with
one-tap approve links (GitHub, works on phone). When the owner taps and commits, the approver schedules those videos
into the next open slots (18:00 today, 9:00 tomorrow, ...) on its next half-hourly run. The owner can still approve in
a local Claude session (say yes in chat), which follows the steps below. Buffer Free holds 10 scheduled posts per channel; the daily flow keeps 1-3 waiting.
The owner can also say "schedule next week" anytime to approve a bigger batch.

## Steps
1. `git pull`. Build the lineup: `ready` videos (oldest first, styles alternating) into the next open 9:00/18:00 slots. Show title,
   style, slot and the caption's first line. Ask for one yes (owner may drop or swap items). Nothing public before it.
2. For each video to schedule now, one `create_post` call per connected channel (TikTok, Instagram, YouTube), `mode: customScheduled`, `schedulingType: automatic`,
   `dueAt: <slot with +07:00>`, assets `[{video: {url: media_url, metadata: {thumbnailOffset: <ms of the cover frame or 0>}}}]`:
   - TikTok channel: text = caption + `hashtags` (TikTok set), metadata `{tiktok: {title: <title>, isAiGenerated: true}}`
   - Instagram channel: text = caption + `hashtags_ig` (max 5), metadata
     `{instagram: {type: "reel", shouldShareToFeed: true, isAiGenerated: true}}`
   - YouTube channel (if connected): text = caption + `hashtags_yt` (fallback: ` #shorts` + 2 topic tags), metadata
     `{youtube: {type: "short", title: <`youtube_title`, or the hook as a question, max 100 chars>, categoryId: "27",
     madeForKids: false, privacy: "public", isAiGenerated: true}}` (27 = Education).
   Stop at 10 waiting per channel; if a create fails on the limit, leave the rest `approved` for the next pass.
3. Confirm with `list_posts` (status scheduled), then set scheduled videos `"status": "scheduled"`, `"scheduled_for"`,
   `buffer_post_ids` (and `youtube_buffer_id`). Commit `scheduler: <date>`; push. Tell the owner what's scheduled.
4. Never change account or channel settings, never post outside the approved list, never use shareNow unless the
   owner asks for an immediate post. If no video is ready for a slot, leave it open and say so.

**YouTube daily limit (learned 2026-12-03):** Buffer refuses YouTube posts once the channel hits its daily cap
("daily posting limit for this channel has been reached"). Never schedule more than 2 YouTube Shorts within
24 hours. If a YouTube post errors with that message, reschedule only the YouTube copy to a time 24 h after the
earlier posts (the approval still covers it) and note it in videos.json.
**One-off, 2026-12-03 only:** the YouTube copy of today's 18:00 video goes at 22:30 (not 18:00), because the three
back-catalog Shorts from 2026-12-02 20:45-21:45 still count toward YouTube's limit until ~21:45. TikTok and
Instagram stay at 18:00. Mary Celeste's YouTube copy is already at 22:00. From 2026-12-04 the normal 9:00 + 18:00 resumes on all three.
