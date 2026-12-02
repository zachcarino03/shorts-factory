# Weekly scheduler (LOCAL, with the owner present): "schedule next week"

Never run this from the cloud. Nothing is scheduled until the owner says yes to the exact list in chat.

## Tools
- **Buffer** (posting). Organization "My organization" id `6b0ed6c6ffedeb842761cdef`, timezone Asia/Ho_Chi_Minh.
  Channels: TikTok `6b0ed74e8541f09ecb09b3f8`, Instagram (business) `6b0ed70e8541f09ecb09b0c6`.
  Free plan: 3 channels, **10 scheduled posts waiting** (the API reports it at organization level; Buffer's site says per
  channel). Each video = 2 posts (one per channel). Count what is already waiting (`list_posts` status scheduled) and
  never try to exceed 10 per channel; if a create fails on the limit, stop and schedule the rest at the next session
  (or say "top up" mid-week). Don't retry the same call.
- **Metricool** stays connected for analytics only (and holds any posts scheduled there before the switch). Do not
  schedule new posts in Metricool.
- Videos come from public links `https://zachcarino03.github.io/thewhyshow-media/<id>.mp4` (check 200 + video/mp4).

## Rhythm
Two videos a day: **9:00 and 18:00 Asia/Ho_Chi_Minh**, styles alternating, strongest hooks early in the week.
Buffer Free holds 10 scheduled posts per channel (confirmed on buffer.com/pricing), so a week (14 per channel) goes in
two passes:
- **Sunday pass:** the owner approves the WHOLE week (Mon-Sun, 14 videos) with one yes. Schedule Mon-Wed slots (as many
  as fit under 10 per channel, counting what is already waiting); mark the rest `"status": "approved"` with their `slot`.
- **Wednesday pass ("top up"):** schedule the `approved` videos for Thu-Sun. They were approved on Sunday; show the
  list and get a quick yes anyway before scheduling.
A reminder task (Sunday + Wednesday 19:00, see `prompts/reminder.md`) starts these sessions, emails the owner and asks.

## Steps
1. `git pull`. Build the lineup (Sunday: next Mon-Sun, 2 a day; Wednesday: remaining `approved` items). Show title,
   style, slot and the caption's first line. Ask for one yes (owner may drop or swap items). Nothing public before it.
2. For each video to schedule now, two `create_post` calls, `mode: customScheduled`, `schedulingType: automatic`,
   `dueAt: <slot with +07:00>`, assets `[{video: {url: media_url, metadata: {thumbnailOffset: <ms of the cover frame or 0>}}}]`:
   - TikTok channel: text = caption + `hashtags` (TikTok set), metadata `{tiktok: {title: <title>, isAiGenerated: true}}`
   - Instagram channel: text = caption + `hashtags_ig` (max 5), metadata
     `{instagram: {type: "reel", shouldShareToFeed: true, isAiGenerated: true}}`
   Stop at 10 waiting per channel; if a create fails on the limit, leave the rest `approved` for the next pass.
3. Confirm with `list_posts` (status scheduled), then set scheduled videos `"status": "scheduled"`, `"scheduled_for"`,
   `buffer_post_ids`. Commit `scheduler: <date>`; push. Tell the owner what's scheduled and what waits for Wednesday.
4. Never change account or channel settings, never post outside the approved list, never use shareNow unless the
   owner asks for an immediate post. If fewer than 14 videos are ready, schedule what exists and say how many slots are
   open (the producer makes 2 a day, so it catches up).
