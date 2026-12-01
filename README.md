# Shorts Factory

Cloud agents that make 2 faceless explainer shorts a day, track their views and email you a daily report.
You only do one thing: post the finished videos (one tap each).

- **Producer** (2x/day): picks the next topic, writes + fact-checks the script, builds the animation, QA's it, renders → `out/`.
- **Strategist** (daily): reads your public TikTok views, figures out what works, plans the next topics → `content/insights.md`.
- **Reporter** (daily): emails you what's ready to post (with captions), the numbers, and what's next.

To post: open Claude Code in this folder and say **"post today's videos"**.
Change the plan anytime: edit `content/queue.json`, or just tell Claude ("more mystery videos", "skip the emu one").
