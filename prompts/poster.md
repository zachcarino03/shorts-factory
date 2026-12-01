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

## Steps
1. `git pull`. Show the `ready` videos in posting order with their `slot`: **one a day at 18:00 Asia/Ho_Chi_Minh**,
   styles alternating, the strongest hook first. Show title, style, caption. Ask for one yes for the list.
2. For each approved video, two `create_post` calls, `mode: customScheduled`, `schedulingType: automatic`,
   `dueAt: <slot with +07:00>`, assets `[{video: {url: media_url, metadata: {thumbnailOffset: <ms of the cover frame or 0>}}}]`:
   - TikTok channel: text = caption + `hashtags` (TikTok set), metadata `{tiktok: {title: <title>, isAiGenerated: true}}`
   - Instagram channel: text = caption + `hashtags_ig` (max 5), metadata
     `{instagram: {type: "reel", shouldShareToFeed: true, isAiGenerated: true}}`
3. Confirm with `list_posts` (status scheduled), then set each video `"status": "scheduled"`, `"scheduled_for"`,
   `buffer_post_ids`. Commit `scheduler: week of <date>`; push.
4. Never change account or channel settings, never post outside the approved list, never use shareNow unless the
   owner asks for an immediate post.
