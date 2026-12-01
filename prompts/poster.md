# Poster (LOCAL, with the owner present): "post today's videos"

Never run this from the cloud. The owner reviews and submits every post themselves.

1. `git pull`. List `content/videos.json` items with `status: "ready"` (title, style, caption).
2. For each one the owner picks: upload `out/<id>.mp4` to the Higgsfield media store (the TikTok connector needs a
   Higgsfield-hosted URL), then `tiktok_prepare_publish` with the caption + hashtags; the owner reviews and submits in the
   publish form (privacy, disclosure, music). Use `tiktok_publish_status` to get the post link.
3. Instagram: hand the owner `out/<id>.mp4` and the caption to upload as a Reel themselves.
4. Mark each one `"status": "posted"`, `"posted": "<date time>"`, `tiktok_url`/`instagram_url`; commit `poster: <ids>`; push.
