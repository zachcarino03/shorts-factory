# Shorts Factory: an autonomous AI content studio

**Five scheduled AI agents that run a real faceless short-video channel by themselves. They plan topics, write and fact-check scripts, animate in 3D, review each other's work, track views and email me a report. My only job is to tap "approve".**

> **Status: paused (Dec 16, 2026).** I shut the cloud agents down after a 16-day run to review what worked. The code, the videos and every decision are here to read. To restart it, I'd put my email back in `bin/approval.py` and the two prompt files, then turn the five routines back on.

📺 **The channel:** The Why Show ([TikTok](https://www.tiktok.com/@thewhyshow.tv) · [YouTube](https://www.youtube.com/@thewhyshow_tv) · [Instagram](https://www.instagram.com/thewhyshow.tv/)) · **25 videos made, 20 posted** in 16 days

![Videos the agents made](docs/screenshots/covers.jpg)

Every frame is **code**: three.js and canvas scenes rendered in headless Chrome. The voice is a local TTS model and the word timing comes from local Whisper. **No AI image or video generators and no paid APIs.** The agents run as scheduled Claude Code sessions in the cloud, each starting from a fresh clone of this repo.

---

## The agents

| Agent | Runs | What it does on its own |
|---|---|---|
| 🎬 **Producer** | 9:00 and 15:00 daily | Takes the next topic from the queue, writes the script, **fact-checks it against sources**, generates the voice and word timings, animates the shots, QA's every frame from a contact sheet, renders the MP4, and writes captions for each platform. |
| 🧐 **Director** | 12:00 and 18:00 | The team lead. Watches each new video "as a bored stranger scrolling", checks it against hard fails (dead opening, 3+ s of nothing happening, picture not matching the voice, unreadable text, loudness), **fixes the problems itself**, then passes or rejects it. It adds every new lesson to the playbook. |
| 📈 **Strategist** | Daily (rewrites the playbook on Mondays) | Collects public view counts, studies competitors, decides which styles and hooks work, and refills the topic queue. |
| 📬 **Reporter** | Daily | Emails me what's ready to post (with captions), the numbers, and what's coming next. |
| ✅ **Approver** | 8:35, 12:35, 17:35 | Emails me one-tap approval links, verifies my approval, and only then schedules the videos to TikTok, Instagram and YouTube through Buffer. |

## How it works

```mermaid
flowchart LR
    Q[(queue.json<br/>topics)] --> P[🎬 Producer<br/>script → fact-check → voice<br/>→ animate → QA → render]
    P -->|status: review| D[🧐 Director<br/>review · fix · pass/reject]
    D -->|rejected + note| Q
    D -->|ready| A[✅ Approver]
    A -->|approval email| Me((Me))
    Me -->|1 tap = a commit<br/>on github.com| A
    A -->|verified| B[Buffer] --> TT[TikTok · Reels · Shorts]
    TT -->|public views| S[📈 Strategist]
    S -->|insights + new topics| Q
    S -->|weekly upgrades| PB[(playbook.md)]
    D -->|known-issues log| PB
    PB --> P
    R[📬 Reporter] -->|daily email| Me
```

**The repo is the shared brain.** The agents never talk to each other directly. They coordinate through files in git:
- `content/queue.json`: what to make next (the Strategist adds, the Producer takes, the Director re-queues rejects)
- `content/videos.json`: each video's status: `review → ready → scheduled → posted`
- `content/playbook.md`: the living quality standard, which gets better every week
- `content/status.json`: a live "what is each agent doing right now" feed for the dashboard

Each agent commits and pushes at the end of every run (`producer: <id>`, `director: <id>` …). If someone else pushed first, it pulls with rebase and tries again. The repo has **299 commits**, almost all made by the agents.

## The control dashboard

A local web app (`dashboard/`) to see the week, approve videos, read reports and watch the agents work live.

![Dashboard](docs/screenshots/shorts-dashboard.jpg)

## What I changed after the first two weeks

I read the numbers and a creator's study of ~800 viral Shorts, then changed the system itself:
- **Six styles to two lanes** ("Why" explainers and "Stories"), so each lane's audience can learn what it is.
- **A topic test and a six-beat script** (surprise first, answer last, last line loops to the first) written into the Producer's and Director's prompts.
- **Story rules** after my own verdict that the first stories were boring: viewer in the story, a want, three escalations, a twist you can't guess.
- **A more human voice:** swapped the TTS for Qwen3-TTS, where every line gets its own acting direction ("deadpan, trying not to laugh").

## Hardest problems I solved

### 1. Letting agents run unattended without letting them post
Nothing should go public without me, but I didn't want to log into anything to approve. The approval link in the email opens GitHub's "new file" page with `approvals/<date>.txt` pre-filled, so **one tap creates a commit**. `bin/approval.py verify` then checks that the commit was made **by my account, through github.com's web UI**, and not by an agent's git client. The agents are forbidden from writing to `approvals/`, and even if one did, it couldn't fake a web commit from my account. The Approver only schedules what passes that check.

### 2. Quality without a human in the loop
Early videos had dead openings and pictures that didn't match the narration. My fix was to separate making from judging:
- The **Director** didn't make the video and is told to assume it's "not good enough yet". It reviews contact sheets frame by frame against a written list of hard fails, then fixes, re-renders and re-checks (one fix round per video).
- Every problem it finds becomes a line in the playbook's known-issues log, so the **Producer stops making it**.
- The Strategist rewrites the playbook weekly from **real view data**.

### 3. Rendering 3D video on a CPU-only cloud machine
There's no GPU in the cloud sessions. I tuned software WebGL (lower internal resolution, no anti-aliasing, smaller shadow maps, 24 fps) down to about **7.5 minutes per 40-second video**, and the agents run the render in the background so a run fits its time budget. One nasty bug: random **black boxes** in x-ray shots turned out to be a NaN in a shader's normal math, now guarded and documented so the Director recognises it.

### 4. Five agents, one git repo
The agents run on overlapping schedules and all push to `main`. Rules that keep it sane: each agent read-modify-writes **only its own key** in shared JSON files, status updates are tiny single-file commits, every push is `pull --rebase` and retry, **never force-push**, and a run that fails twice records the error and stops instead of looping.

## Stack

Claude Code (scheduled cloud agents) · three.js / canvas · headless Chrome · ffmpeg · Kokoro and Qwen3-TTS (emotion-directed voice) · Whisper · Python · Node.js · Buffer API · Gmail · GitHub as the coordination layer

## Repo layout

```
prompts/      one playbook per agent (producer, director, strategist, reporter, approver)
pipeline/     the video pipeline: SKILL.md manual, scripts (voice, words, mix), 7 visual styles (the last one, Block Town, is a Roblox-style blocky look I built in a day)
videos/<id>/  one project per video: script.json, shots.js, renders
content/      queue, videos, stats, insights, playbook, status, reports
bin/          setup, new-video, review sheets, scoreboard, approval verification
dashboard/    local control dashboard
```

## Owner's workflow (all I do)

- **Every morning:** open the approval email → tap **Approve** → GitHub opens → tap **Commit**. Done.
- **Sunday:** the email lists next week's videos. Open Claude Code here and say **"schedule next week"**.
- **Change the plan:** edit `content/queue.json`, or just tell Claude ("more mystery videos", "skip the emu one").

---

Built by [Zach Cariño](https://github.com/zachcarino03).
