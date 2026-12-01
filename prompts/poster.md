# Weekly scheduler (LOCAL, with the owner present): "schedule next week"

Never run this from the cloud. Nothing is scheduled until the owner says yes to the exact list in chat.

Tool: the **Metricool** connector (brand "thewhyshow.tv", blogId 8488448, timezone Asia/Saigon), connected to the
Instagram and TikTok accounts @thewhyshow.tv. Metricool fetches videos from public links:
`https://zachcarino03.github.io/thewhyshow-media/<id>.mp4` (the producer pushes them; check each link returns 200 with
content-type video/mp4 before scheduling; if one is missing, copy `out/<id>.mp4` + `.jpg` into the media repo and push).

1. `git pull`. Show the `ready` videos with their `slot` (Sunday lineup; propose if missing: 2 a day, 9:00 and 18:00
   Asia/Saigon, styles alternating), title, style, caption. Check `getScheduledPosts` so nothing is double-booked.
   Ask for one yes for the list (owner can drop or move items). Do nothing public before that yes.
2. **Metricool Free plan: 20 posts a month, counted by calendar month; posts past 20 do not publish.** Before
   scheduling, count this month's scheduled + published posts (`getScheduledPosts` for the month) and never go past 20.
   Default rhythm on Free: 5 videos a week, one a day at 18:00, Mon-Fri. One COMBINED post per video (tiktok +
   instagram in the same post, the 5 Instagram hashtags as the shared set) to save quota. On a paid plan: 2 a day.
   For each approved video, one `createScheduledPost` with both networks:
   providers tiktok + instagram; text = caption + `hashtags_ig` (max 5, shared by both networks); media = [media_url]; videoThumbnailUrl = cover_url if the
   account type allows it (else omit); instagramData {type: "REEL", showReelOnFeed: true, isAiGenerated: true};
   tiktokData {privacyOption: "PUBLIC_TO_EVERYONE", isAigc: true, title: <video title>}; autoPublish true;
   publicationDate {dateTime: slot, timezone: "Asia/Saigon"}.
3. Confirm with `getScheduledPosts`, then mark each video `"status": "scheduled"`, `"scheduled_for"`,
   `metricool_url` (plannerUrl). Commit `scheduler: week of <date>`; push.
4. Never change account settings, never post anything outside the approved list, never boost/pay.
