# Cloud capability test (producer test run, 2026-12-01)

## Step 0: machine
- OS: Ubuntu 24.04.5 LTS (kernel 6.18.44-fc-v1045)
- CPUs: 4
- RAM: 15 GiB total (~15 GiB available)
- `id`: uid=0(root) gid=0(root) groups=0(root)
- Passwordless sudo (`sudo -n true`): works (already root)
- `gh auth status`: FAILS - "Failed to log in to github.com using token (GH_TOKEN) / The token in GH_TOKEN is invalid." (per harness notes, `gh auth status` can misreport; `gh api` REST is the supported path; git push goes through the proxy)
- Git: repo cloned at HEAD detached from main (3407dc8)

## MCP / connector tools available
- claude-code-remote: add_repo, subscribe_pr_activity, unsubscribe_pr_activity
- fire_crawler (Firecrawl): firecrawl_search, firecrawl_scrape, alexandria_library_search, alexandria_library_read (+ deferred: crawl, map, agent, research_*, monitor_*, gov_search, developer_search, ...)
- Connectors needing auth (unusable now): data:amplitude, data:amplitude-eu, data:atlassian, data:hex, vercel
- Failed to connect: data:bigquery (auth server incompatible), data:definite (endpoint not found)
- Built-in: Bash, Read/Write/Edit, Glob/Grep, Agent, Artifact, PushNotification, SendUserFile, WebSearch/WebFetch (deferred)

## Step 1: bin/setup-cloud.sh (took 3m09s wall clock; 2m30s of that was apt-get update timing out)
```
[setup] apt-get update failed or timed out: skipping apt
[setup] ffmpeg ok: ffmpeg version 6.1.1-3ubuntu5 Copyright 
[setup] chrome ok: /usr/bin/google-chrome
[setup] uv ok
[skill] node         ok (v22.23.5)
[skill] ffmpeg       ok
[skill] chrome       ok
[skill] building the Python env in /root/.faceless-shorts/venv (a few minutes)...
[skill] python-env   ok (/root/.faceless-shorts/venv)
[skill] voice        ok (Kokoro, /root/.faceless-shorts/kokoro)
[skill] whisper      ok (small.en)
[skill] All set
[setup] wrote ~/.factory-env
```
Notes: apt is blocked/slow here, but ffmpeg 6.1.1 and google-chrome were already installed on the image, so nothing needed apt. Downloads of uv, Python packages, Kokoro and Whisper models all worked through the proxy.

## Producer run: 2026-12-01-brain-freeze (deep-dive)
- Voice (Kokoro) + word timing (Whisper small.en, CPU): 35 s total. Narration 40.94 s, 117/117 words aligned.
- `capture.mjs check`: 80 s (first Chrome boot). QA sheet (41 frames @ 1 s): 24 s. 3 issues fixed in 1 round (eyelids, pain glow, pill overlap).
- **Final render**: 983 frames at 24 fps, 1080x1920, SOFTWARE_GL=1, QS `&res=0.6&aa=0&shadow=1024`: **448 s (7.5 min) ≈ 2.2 frames/s (0.46 s/frame)**, about 4x faster than the ~2 s/frame budget in CLAUDE.md.
- Share copy: out/2026-12-01-brain-freeze.mp4, 11.4 MB, 40.94 s, video + aac audio (ffprobe ok). Cover: out/2026-12-01-brain-freeze.jpg.
- Whole producer run (setup to push): ~25 min.
