// The Why Show studio: one page, six views, all data from /api/state (the repo's content files).
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const STYLE_NAME = { 'deep-dive': 'Deep Dive', 'night-file': 'Night File', 'tall-tale': 'Tall Tale', 'block-town': 'Block Town', 'inside-out': 'Inside Out', 'stick-story': 'Stick Story', 'paper-atlas': 'Paper Atlas' };
const sw = (style) => `--sw: var(--${style}, #B4BFCC)`;
const TZ = 'Asia/Saigon', SLOTS = [9, 18];
let S = null, view = 'home';

async function load() {
  const r = await fetch('/api/state'); S = await r.json();
  $('#handle').textContent = S.channel.tiktok_handle || '';
  const ready = S.videos.filter((v) => v.status === 'ready').length; $('#n-ready').textContent = ready || '';
  const working = Object.values(S.status || {}).some((x) => x.state === 'working' && x.updated && Date.now() - new Date(x.updated) < 3 * 3600e3); $('#livedot').hidden = !working;
  $('#sync-note').textContent = S.sync?.at ? `${S.sync.msg}, ${ago(S.sync.at)}` : S.sync?.msg || '';
  render();
}
async function post(name, body = {}) {
  const r = await fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error || 'Something went wrong.'); return j;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
const ago = (iso) => { const s = (Date.now() - new Date(iso)) / 1000; if (s < 90) return 'just now'; if (s < 3600) return `${Math.round(s / 60)} min ago`; if (s < 86400 * 2) return `${Math.round(s / 3600)} h ago`; return `${Math.round(s / 86400)} days ago`; };
const fmt = (n) => n == null ? '–' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1).replace('.0', '') + 'K' : String(n);
const cover = (v) => v.file ? '/' + v.file.replace(/\.mp4$/, '.jpg') : '';
const styleTag = (s) => `<span class="tag" style="${sw(s)}"><i></i>${esc(STYLE_NAME[s] || s)}</span>`;
const effStatus = (v) => (v.status === 'scheduled' && v.scheduled_for && new Date(v.scheduled_for) < Date.now() ? 'posted' : v.status);
const stateTag = (s) => `<span class="state ${esc(s)}">${esc({ ready: 'Ready to post', scheduled: 'Scheduled', posted: 'Posted', failed: 'Failed', queued: 'Queued', producing: 'Being made', done: 'Made', skipped: 'Skipped' }[s] || s)}</span>`;

// ── local time helpers (Asia/Saigon is UTC+7, no DST) ──
const local = (d) => new Date(d.getTime() + 7 * 3600e3);
function slotDate(dayOffset, hour) { const n = local(new Date()); const d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + dayOffset, hour - 7)); return d; }
const dayLabel = (d) => d.toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short' });
const dateLabel = (d) => d.toLocaleDateString('en-US', { timeZone: TZ, month: 'short', day: 'numeric' });

const approveLink = (ids) => { const d = local(new Date()).toISOString().slice(0, 10) + '-studio-' + Date.now().toString(36); const q = new URLSearchParams({ filename: `approvals/${d}.txt`, value: ids.join('\n') + '\n', message: `approve ${d}` }); return `https://github.com/zachcarino03/shorts-factory/new/main?${q.toString().replace(/\+/g, '%20')}`; };

// ── views ──
function home() {
  const days = [...Array(7)].map((_, i) => SLOTS.map((h) => ({ at: slotDate(i + 1, h), h })));
  const flat = days.flat(), taken = new Set();
  const when = (v) => v.scheduled_for || v.slot;
  for (const s of flat) { const v = S.videos.find((v) => when(v) && Math.abs(new Date(when(v)) - s.at) < 60e3); if (v) { s.video = v; taken.add(v.id); } }
  const unplaced = S.videos.filter((v) => v.status === 'ready' && !taken.has(v.id));
  const coming = S.queue.filter((q) => q.status === 'queued' || q.status === 'producing').sort((a, b) => a.priority - b.priority || a.added.localeCompare(b.added));
  for (const s of flat) { if (s.video) continue; if (unplaced.length) { s.video = unplaced.shift(); s.suggested = true; } else if (coming.length) s.topic = coming.shift(); }
  const slotHtml = (s) => {
    const t = `<span class="time">${s.h}:00</span>`;
    if (s.video) return `<button class="slot filled" style="${sw(s.video.style)}" data-video="${esc(s.video.id)}" aria-label="${esc(s.video.title)}, ${s.suggested ? 'suggested slot' : esc(s.video.status)}">${t}${s.video.file ? `<img src="${esc(cover(s.video))}" alt="">` : ''}<span class="cap">${esc(s.video.title)}</span></button>`;
    if (s.topic) return `<div class="slot ghost" style="${sw(s.topic.style)}">${t}<span class="cap">${esc(s.topic.topic)}<br><small>${s.topic.status === 'producing' ? 'Being made now' : 'Not made yet'}</small></span></div>`;
    return `<div class="slot empty">${t}<span class="cap">Open</span></div>`;
  };
  const ready = S.videos.filter((v) => v.status === 'ready');
  return `<div class="head"><div><h1>This week</h1><p class="lede">Two videos a day, 9:00 and 18:00, posted to TikTok, Instagram and YouTube Shorts through Buffer. Filled slots are finished videos; tinted ones are topics the producer hasn't made yet.</p></div>
    <div class="row"><button class="btn yellow" data-ask="schedule-week">Schedule next week</button><button class="btn line" data-ask="status">Ask Claude how it's going</button></div></div>
    <div class="lineup">${days.map((d) => `<div class="day"><h3>${dayLabel(d[0].at)} <span>${dateLabel(d[0].at)}</span></h3>${d.map(slotHtml).join('')}</div>`).join('')}</div>
    <div class="legend">${S.styles.map(styleTag).join('')}</div>
    <h2>Ready to post (${ready.length})</h2>${ready.length ? `<p><a class="btn" target="_blank" href="${approveLink(ready.map((v) => v.id))}">Approve all ${ready.length} (opens GitHub, tap Commit)</a> <span class="muted">The approver schedules them at its next run (8:35, 12:35, 17:35).</span></p>` : ''}${videoList(ready, 'Nothing waiting. New videos land here as the producer finishes them.')}
    <h2>Agents</h2>${agentsHtml(true)}`;
}
function videoList(vs, emptyMsg) {
  if (!vs.length) return `<div class="list"><p class="empty-note">${esc(emptyMsg)}</p></div>`;
  return `<div class="list">${vs.map((v) => `<div class="item">${v.file ? `<img src="${esc(cover(v))}" alt="">` : '<div class="noimg"></div>'}
    <div><b>${esc(v.title)}</b><p>${styleTag(v.style)} &nbsp; ${stateTag(effStatus(v))} &nbsp; ${esc((v.created || '').slice(0, 10))}${v.duration_s ? ` &nbsp; ${Math.round(v.duration_s)} s` : ''}${v.error ? ` &nbsp; ${esc(v.error)}` : ''}</p></div>
    <div class="row"><button class="btn small" data-video="${esc(v.id)}">Open</button>${v.caption ? `<button class="btn small line" data-copy="${esc(v.id)}">Copy caption</button>` : ''}</div></div>`).join('')}</div>`;
}
function videos() {
  const order = { ready: 0, scheduled: 1, posted: 2, failed: 3 };
  const vs = [...S.videos].sort((a, b) => (order[effStatus(a)] ?? 9) - (order[effStatus(b)] ?? 9) || (b.created || '').localeCompare(a.created || ''));
  return `<h1>Videos</h1><p class="lede">Everything the factory has made. Open one to watch it, copy its caption, or mark it posted and paste its TikTok link so the strategist can track it.</p>${videoList(vs, 'No videos yet.')}`;
}
function topics() {
  const q = [...S.queue].sort((a, b) => ({ producing: 0, queued: 1, done: 2, skipped: 3 }[a.status] ?? 9) - ({ producing: 0, queued: 1, done: 2, skipped: 3 }[b.status] ?? 9) || a.priority - b.priority);
  return `<h1>Topics</h1><p class="lede">What the producer makes next, top first. Priority 1 goes before 2. The strategist adds topics every morning; add your own here any time.</p>
    <form class="qform" id="qform"><label class="f">Topic<input name="topic" required minlength="6" placeholder="Why do cats purr?"></label>
      <label class="f">Style<select name="style">${S.styles.map((s) => `<option value="${s}">${STYLE_NAME[s]}</option>`).join('')}</select></label>
      <label class="f">Priority<select name="priority"><option>1</option><option selected>2</option><option>3</option></select></label>
      <label class="f">The surprising part (optional)<textarea name="angle" placeholder="The fact or twist the video builds to."></textarea></label>
      <div><button class="btn yellow">Add topic</button></div></form>
    <h2>Queue</h2><div class="list">${q.length ? q.map((i) => `<div class="item"><div class="noimg" style="${sw(i.style)};background:var(--sw);height:64px"></div>
      <div><b>${esc(i.topic)}</b><p>${styleTag(i.style)} &nbsp; ${stateTag(i.status)} &nbsp; added by ${esc(i.by)} ${esc(i.added)}</p>${i.angle ? `<p>${esc(i.angle)}</p>` : ''}${i.replanned ? `<p class="muted">↻ Re-planned ${esc(i.replanned)}</p>` : ''}</div>
      <div class="row">${i.status === 'queued' ? `<span class="prio" aria-label="Priority ${i.priority}"><button data-prio="${esc(i.id)}" data-d="-1" aria-label="Make earlier">▲</button><b>${i.priority}</b><button data-prio="${esc(i.id)}" data-d="1" aria-label="Make later">▼</button></span><button class="btn small line" data-skip="${esc(i.id)}">Skip</button>` : i.status === 'skipped' ? `<button class="btn small line" data-unskip="${esc(i.id)}">Bring back</button>` : ''}</div></div>`).join('') : '<p class="empty-note">The queue is empty. Add a topic above.</p>'}</div>`;
}
function numbers() {
  const snaps = (S.stats.snapshots || []).filter((s) => !s.error), last = snaps[snaps.length - 1], errs = (S.stats.snapshots || []).filter((s) => s.error);
  if (!last) return `<h1>Numbers</h1><p class="lede">No views yet. Once videos are posted and their TikTok links are saved, the strategist reads your public profile every morning at 7:00 and the numbers show up here.</p>${errs.length ? `<p class="lede">Last attempt: ${esc(errs[errs.length - 1].error)}</p>` : ''}`;
  const byId = Object.fromEntries(S.videos.map((v) => [v.id, v])), rows = (last.videos || []).map((x) => ({ ...x, v: byId[x.id] })).filter((x) => x.v);
  const total = rows.reduce((a, x) => a + (x.views || 0), 0);
  const net = (n) => (last.videos || []).filter((x) => (x.network || '') === n).reduce((a, x) => a + (x.views || 0), 0);
  const fol = (n) => (last.followers && typeof last.followers === 'object') ? last.followers[n] : null;
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor((s.length - 1) / 2)] : 0; };
  const per = S.styles.map((s) => ({ s, n: rows.filter((x) => x.v.style === s).length, m: med(rows.filter((x) => x.v.style === s).map((x) => x.views || 0)) })).filter((x) => x.n);
  const max = Math.max(1, ...per.map((x) => x.m));
  const top = [...rows].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 8);
  return `<h1>Numbers</h1><p class="lede">From the strategist's last read of TikTok, Instagram and YouTube (via Metricool + Buffer), ${esc(last.date)}.</p>
    <div class="kpis"><div class="kpi"><b>${fmt(last.followers && typeof last.followers === 'object' ? Object.values(last.followers).reduce((a, x) => a + (x || 0), 0) : last.followers)}</b><span>followers on all platforms</span></div><div class="kpi"><b>${fmt(total)}</b><span>views across ${rows.length} videos</span></div><div class="kpi"><b>${fmt(med(rows.map((x) => x.views || 0)))}</b><span>views on a typical video</span></div></div>
    <h2>By platform</h2><div class="kpis">${[['tiktok', 'TikTok'], ['instagram', 'Instagram'], ['youtube', 'YouTube Shorts']].map(([k, l]) => `<div class="kpi"><b>${fmt(net(k))}</b><span>${l} views${fol(k) != null ? ` · ${fmt(fol(k))} followers` : ''}</span></div>`).join('')}</div>
    <h2>Typical views by style</h2><div class="bars">${per.map((x) => `<div class="bar" style="${sw(x.s)}"><span>${STYLE_NAME[x.s]} <small>(${x.n})</small></span><div class="track"><div class="fill" style="width:${(x.m / max * 100).toFixed(1)}%"></div></div><span class="v">${fmt(x.m)}</span></div>`).join('')}</div>
    <h2>Top videos</h2>${videoList(top.map((x) => ({ ...x.v, title: `${x.v.title}: ${fmt(x.views)} views` })), '')}
    <h2>What's working</h2><div class="prose">${md(S.insights.split(/\n(?=## )/).slice(0, 2).join('\n'))}</div>`;
}

function research() {
  const R = S.research || {}, C = (S.competitors && S.competitors.accounts) || [], byH = Object.fromEntries((R.competitors || []).map((c) => [c.handle, c]));
  const snaps = (S.stats.snapshots || []).filter((x) => !x.error), last = snaps[snaps.length - 1];
  const views = {}; (last?.videos || []).forEach((x) => { views[x.id] = (views[x.id] || 0) + (x.views || 0); });
  const ours = S.videos.filter((v) => v.hook_score != null || views[v.id] != null).map((v) => ({ v, score: v.hook_score, views: views[v.id] }));
    const maxF = Math.max(1, ...(R.hook_formulas || []).map((f) => f.count || 0));
  const fmtX = (m) => (m == null ? '' : `${(+m).toFixed(1)}x`);
  return `<h1>Research</h1><p class="lede">What's working for channels like yours, and how your own hooks compare. The strategist updates this every morning from public pages, plus a wider niche scan on Mondays.${R.updated ? ` Last update: ${esc(R.updated)}.` : ''}</p>
    ${S.playbook ? (() => { const sec = S.playbook.split(/\n(?=## )/).find((x) => x.startsWith("## This week's upgrades")); return sec ? `<h2>Getting better this week</h2><div class="prose">${md(sec.split('\n').slice(1).join('\n'))}<p class="muted">Set every Monday by the strategist from your numbers and competitor research. The producer applies it to every video.</p></div>` : ''; })() : ''}
    <h2>Competitors</h2>
    <p class="lede">Benchmarks the strategist studies from their public pages (daily light check, full scan on Mondays).</p>
    <div class="list">${C.map((c) => { const d = byH[c.handle] || {}; return `<div class="item comp"><div class="avatar" aria-hidden="true">${esc(c.handle[0].toUpperCase())}</div>
      <div><b><a href="${esc(c.url)}" target="_blank" rel="noopener">@${esc(c.handle)}</a></b><p>${esc(c.why)}</p><p>${(c.styles || []).map(styleTag).join(' &nbsp; ')}</p></div>
      <div class="cstats"><span><b>${fmt(d.followers ?? c.followers_at_add)}</b> followers${d.followers_change_7d != null ? ` <small>(${d.followers_change_7d >= 0 ? '+' : ''}${fmt(d.followers_change_7d)} this week)</small>` : ''}</span>
      <span><b>${fmt(d.median_views)}</b> typical views</span><span><b>${d.posts_per_week ?? '–'}</b> posts/week</span>
      <span class="state ${d.median_views != null ? 'posted' : ''}">${d.median_views != null ? 'Tracking' : 'First scan pending'}</span></div></div>`; }).join('')}</div>
    <h2>Breakout videos</h2>
    ${(R.outliers || []).length ? `<div class="list">${R.outliers.map((o) => `<div class="item out"><div class="mult">${esc(fmtX(o.multiple))}</div>
      <div><b>“${esc(o.hook || '')}”</b><p>@${esc(o.account)} &nbsp; ${fmt(o.views)} views &nbsp; <span class="state">${esc(o.formula || 'formula?')}</span></p>${o.why_it_worked ? `<p>${esc(o.why_it_worked)}</p>` : ''}</div>
      <div>${o.url ? `<a class="btn small line" href="${esc(o.url)}" target="_blank" rel="noopener">Watch</a>` : ''}</div></div>`).join('')}</div>`
      : `<div class="list"><p class="empty-note">Videos that beat their own account's usual views by 3x or more show up here, with the hook that opened them. The first ones arrive after the strategist's next scan (daily at 7:00, full scan on Mondays).</p></div>`}
    <h2>Hook formulas that are winning</h2>
    ${(R.hook_formulas || []).length ? `<div class="bars">${R.hook_formulas.map((f) => `<div class="bar" style="--sw: var(--yellow)"><span>${esc(f.formula)}</span><div class="track"><div class="fill" style="width:${((f.count || 0) / maxF * 100).toFixed(1)}%"></div></div><span class="v">${f.count || 0}</span></div>${f.example ? `<p class="lede ex">“${esc(f.example)}”</p>` : ''}`).join('')}</div>`
      : `<div class="list"><p class="empty-note">Counts of the opening-line formulas behind the breakout videos, so the producer knows which hook shapes to use more.</p></div>`}
    <h2>Your hooks</h2>
    <div class="list">${ours.length ? ours.map(({ v, score, views: vw }) => `<div class="item"><img src="${esc(cover(v))}" alt="">
      <div><b>${esc(v.title)}</b><p>${styleTag(v.style)} &nbsp; ${stateTag(v.status)}</p></div>
      <div class="cstats"><span><b>${score != null ? Math.round(score) : '–'}</b> hook score <small>(50+ target)</small></span><span><b>${fmt(vw)}</b> views</span></div></div>`).join('') : '<p class="empty-note">Once videos are posted, each one shows its hook score next to its real views, so you can see whether higher-scoring hooks actually travel further.</p>'}</div>
    ${(R.takeaways || []).length ? `<h2>What to copy (the format, never the words)</h2><div class="prose"><ul>${R.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    ${S.swipe ? `<h2>Swipe file</h2><details class="prose"><summary>Open the full swipe file from the last niche scan</summary>${md(S.swipe)}</details>` : ''}`;
}
let reportSel = null;
function reports() {
  if (!S.reports.length) return `<h1>Reports</h1><p class="lede">The reporter writes one every morning at 8:00 and emails it to you. They'll collect here.</p>`;
  reportSel ||= S.reports[0];
  setTimeout(async () => { const r = await fetch('/reports/' + reportSel); $('#rep').innerHTML = md(await r.text()); });
  return `<h1>Reports</h1><div class="reports"><nav aria-label="Report dates">${S.reports.map((f) => `<button data-rep="${esc(f)}" aria-pressed="${f === reportSel}">${esc(f.replace('.md', ''))}</button>`).join('')}</nav><div class="prose" id="rep">Loading…</div></div>`;
}
const PERSONA = {
  producer: { name: 'Producer', icon: '🎬', bg: '#FFD43B' }, strategist: { name: 'Strategist', icon: '📈', bg: '#4FD1E8' },
  reporter: { name: 'Reporter', icon: '📬', bg: '#F07BA0' }, scheduler: { name: 'Scheduler', icon: '📅', bg: '#6DBE45' }, approver: { name: 'Approver', icon: '✅', bg: '#6DBE45' }, director: { name: 'Director', icon: '👑', bg: '#F5C542' },
  posted: { name: 'The Why Show', icon: '?', bg: '#16233A', fg: '#FFD43B' }, owner: { name: 'You', icon: '★', bg: '#CDB58A' }, setup: { name: 'Claude', icon: '✳', bg: '#E4E9EF' },
};
const av = (k) => { const p = PERSONA[k] || PERSONA.setup; return `<span class="ava" style="background:${p.bg};color:${p.fg || '#16233A'}" aria-hidden="true">${p.icon}</span>`; };
function nextRun(crons) {
  const now = Date.now(); let best = null;
  for (const c of crons || []) { const [m, h] = c.split(' ').map(Number); for (let d = 0; d < 2; d++) { const t = new Date(); t.setUTCHours(h, m, 0, 0); t.setUTCDate(t.getUTCDate() + d); if (t > now && (!best || t < best)) best = t; } }
  return best;
}
const until = (d) => { if (!d) return ''; const m = Math.round((d - Date.now()) / 60000); return m < 60 ? `in ${m} min` : `in ${Math.floor(m / 60)} h ${m % 60} min`; };
const clock = (d) => d ? d.toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }) : '';
function agentCards(compact) {
  return `<div class="agents">${['director', 'producer', 'strategist', 'reporter', 'approver'].filter((k) => S.agents[k]).map((k) => {
    const a = S.agents[k] || {}, st = (S.status || {})[k] || {}, last = S.lastRuns[k], nx = nextRun(a.cron_utc);
    const fresh = st.updated && Date.now() - new Date(st.updated) < 3 * 3600e3;
    const state = st.state === 'working' && fresh ? 'working' : st.state === 'failed' ? 'failed' : 'idle';
    const pct = st.steps ? Math.round((st.step || 0) / st.steps * 100) : 0;
    return `<div class="agent ${state}"><div class="ahead">${av(k)}<div><h3>${esc(a.name || k)}</h3><span class="pill ${state}">${state === 'working' ? '<i></i>Working now' : state === 'failed' ? 'Needs a look' : 'Idle'}</span></div></div>
      ${state === 'working' ? `<p class="now"><b>${esc(st.label || 'Working')}</b>${st.detail ? `<br>${esc(st.detail)}` : ''}</p><div class="prog" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div><p class="muted">Step ${st.step || 0} of ${st.steps || '?'} · started ${st.started ? ago(st.started) : 'just now'}</p>`
        : state === 'failed' ? `<p class="now"><b>${esc(st.label || 'Run failed')}</b><br>${esc(st.detail || '')}</p>`
        : `<p class="now">${esc(st.label || a.does || '')}${st.detail ? `<br><span class="muted">${esc(st.detail)}</span>` : ''}</p>`}
      <dl><dt>Next run</dt><dd>${a.active === false ? 'paused' : nx ? `${clock(nx)} (${until(nx)})` : '–'}</dd><dt>Last work</dt><dd>${last ? ago(last.at) : 'nothing yet'}</dd>${compact ? '' : `<dt>Model</dt><dd>${esc(a.model || '')}</dd>`}</dl>
      ${compact ? '' : `<p><a href="${esc(a.url)}" target="_blank" rel="noopener">Run history in Claude</a></p>`}</div>`; }).join('')}</div>`;
}
const agentsHtml = agentCards;

// ── command deck: original sprite drones that fly to their stations while working ──
const DECK = {
  director: { station: [720, -18], work: [610, -18], dock: [500, 28], label: 'REVIEW DESK', sub: 'the team lead', col: '#FFE066' },
  producer: { station: [165, 125], work: [262, 125], dock: [372, 128], label: 'RENDER BAY', sub: 'video production', col: '#FFB547' },
  approver: { station: [165, 340], work: [262, 340], dock: [372, 300], label: 'POST GATE', sub: 'your approvals', col: '#6DBE45' },
  strategist: { station: [838, 118], work: [742, 112], dock: [632, 102], label: 'INTEL LAB', sub: 'stats + research', col: '#4FD1E8' },
  reporter: { station: [838, 318], work: [742, 312], dock: [632, 330], label: 'COMMS', sub: 'daily report', col: '#F07BA0' },
};
const C0 = [500, 215];
function botSVG(k) {
  const c = DECK[k].col;
  const tag = `<g transform="translate(0,46)"><rect class="tagbg" x="-62" y="-11" width="124" height="20" rx="4"/><text class="tag" text-anchor="middle" y="3" data-tag>STANDBY</text></g>`;
  const zz = `<text class="zz" x="20" y="-26">z</text>`;
  if (k === 'director') return `<g class="body">
      <path d="M-14 -24 L-14 -38 L-6 -30 L0 -41 L6 -30 L14 -38 L14 -24 Z" fill="${c}"/>
      <rect x="-25" y="-24" width="50" height="42" rx="16" fill="#0E2236" stroke="${c}" stroke-width="2.5"/>
      <g class="eye"><circle cx="-8" cy="-5" r="7" fill="#06121E" stroke="${c}" stroke-width="2"/><circle cx="8" cy="-5" r="7" fill="#06121E" stroke="${c}" stroke-width="2"/><circle cx="-8" cy="-5" r="2.5" fill="${c}"/><circle cx="8" cy="-5" r="2.5" fill="${c}"/></g>
      <rect x="-8" y="8" width="16" height="3" rx="1.5" fill="${c}" opacity=".7"/>
      <ellipse cx="0" cy="27" rx="15" ry="3" fill="${c}" opacity=".35"/>${zz}</g>${tag}`;
  if (k === 'producer') return `<g class="body">
      <polygon class="beam" points="-24,-4 -92,-34 -92,26" fill="url(#beamY)"/>
      <circle class="spark" cx="-96" cy="-4" r="2" fill="#FFE08A"/>
      <rect x="-9" y="-36" width="18" height="5" rx="2" fill="${c}" opacity=".7"/><line x1="0" y1="-31" x2="0" y2="-24" stroke="${c}" stroke-width="2"/>
      <rect x="-24" y="-24" width="48" height="40" rx="12" fill="#0E2236" stroke="${c}" stroke-width="2.5"/>
      <circle cx="0" cy="-4" r="12" fill="#06121E" stroke="${c}" stroke-width="2"/><g class="eye"><circle cx="0" cy="-4" r="6" fill="#4FD1E8"/><circle cx="2" cy="-6" r="2" fill="#fff"/></g>
      <rect x="-30" y="-6" width="6" height="14" rx="3" fill="${c}"/><rect x="24" y="-6" width="6" height="14" rx="3" fill="${c}"/>
      <ellipse cx="0" cy="26" rx="14" ry="3" fill="${c}" opacity=".35"/>${zz}</g>${tag}`;
  if (k === 'strategist') return `<g class="body">
      <g transform="translate(0,-30)"><path d="M-12 0 A12 12 0 0 1 12 0 Z" fill="#0E2236" stroke="${c}" stroke-width="2"/><g class="radar"><line x1="0" y1="0" x2="0" y2="-16" stroke="${c}" stroke-width="2"/><circle cx="0" cy="-16" r="2.5" fill="${c}"/></g></g>
      <circle cx="0" cy="0" r="22" fill="#0E2236" stroke="${c}" stroke-width="2.5"/>
      <g class="eye"><rect x="-12" y="-5" width="24" height="9" rx="4.5" fill="#06121E"/><circle cx="-5" cy="-0.5" r="3" fill="${c}"/><circle cx="5" cy="-0.5" r="3" fill="${c}"/></g>
      <path class="beam" d="M22 -2 L92 -30 L92 24 Z" fill="url(#beamC)"/>
      <ellipse cx="0" cy="28" rx="13" ry="3" fill="${c}" opacity=".35"/>${zz}</g>${tag}`;
  if (k === 'approver') return `<g class="body">
      <rect x="-3" y="-34" width="6" height="10" rx="2" fill="${c}"/>
      <path d="M0 -26 L22 -18 L20 6 Q14 20 0 26 Q-14 20 -20 6 L-22 -18 Z" fill="#0E2236" stroke="${c}" stroke-width="2.5"/>
      <g class="eye"><rect x="-11" y="-12" width="22" height="9" rx="4.5" fill="#06121E"/><circle cx="-5" cy="-7.5" r="3" fill="${c}"/><circle cx="5" cy="-7.5" r="3" fill="${c}"/></g>
      <path d="M-7 5 L-2 10 L8 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="env"><rect x="22" y="-12" width="18" height="18" rx="3" fill="${c}"/><path d="M26 -3 L30 1 L36 -6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>
      <ellipse cx="0" cy="32" rx="13" ry="3" fill="${c}" opacity=".35"/>${zz}</g>${tag}`;
  return `<g class="body">
      <line x1="10" y1="-22" x2="18" y2="-40" stroke="${c}" stroke-width="2"/><circle cx="18" cy="-41" r="3.5" fill="${c}"/>
      <polygon points="-22,-10 -12,-24 12,-24 22,-10 22,12 12,20 -12,20 -22,12" fill="#0E2236" stroke="${c}" stroke-width="2.5"/>
      <g class="eye"><circle cx="-7" cy="-4" r="4" fill="${c}"/><circle cx="7" cy="-4" r="4" fill="${c}"/></g><rect x="-8" y="7" width="16" height="3" rx="1.5" fill="${c}" opacity=".7"/>
      <g class="env"><rect x="20" y="-14" width="18" height="12" rx="2" fill="#E6F3FF"/><path d="M20 -14 L29 -7 L38 -14" fill="none" stroke="#F07BA0" stroke-width="1.5"/></g>
      <ellipse cx="0" cy="28" rx="13" ry="3" fill="${c}" opacity=".35"/>${zz}</g>${tag}`;
}
function deckSVG() {
  const st = (k) => { const d = DECK[k], [x, y] = d.station, R = 50, L = 2 * Math.PI * R;
    const icon = k === 'director' ? `<circle cx="-3" cy="-3" r="11" fill="none" stroke="${d.col}" stroke-width="2.5"/><line x1="5" y1="5" x2="15" y2="15" stroke="${d.col}" stroke-width="3" stroke-linecap="round"/>`
      : k === 'producer' ? `<rect x="-16" y="-12" width="32" height="24" rx="3" fill="none" stroke="${d.col}" stroke-width="2"/><path d="M-5 -6 L7 0 L-5 6 Z" fill="${d.col}"/>`
      : k === 'approver' ? `<rect x="-15" y="-13" width="30" height="27" rx="4" fill="none" stroke="${d.col}" stroke-width="2"/><line x1="-15" y1="-5" x2="15" y2="-5" stroke="${d.col}" stroke-width="1.5"/><path d="M-6 4 L-1 9 L8 0" fill="none" stroke="${d.col}" stroke-width="2.5" stroke-linecap="round"/>`
      : k === 'strategist' ? `<circle r="15" fill="none" stroke="${d.col}" stroke-width="2"/><ellipse rx="7" ry="15" fill="none" stroke="${d.col}" stroke-width="1.5"/><line x1="-15" x2="15" stroke="${d.col}" stroke-width="1.5"/>`
      : `<path d="M-14 6 A16 16 0 0 1 14 -10" fill="none" stroke="${d.col}" stroke-width="2"/><path d="M-8 6 A9 9 0 0 1 8 -4" fill="none" stroke="${d.col}" stroke-width="2"/><circle cx="-12" cy="8" r="3" fill="${d.col}"/>`;
    return `<g class="station" data-st="${k}" transform="translate(${x},${y})"><circle class="pad" r="40" stroke-width="1.5"/>
      <circle class="arc" r="${R}" stroke-dasharray="${L}" stroke-dashoffset="${L}" transform="rotate(-90)" data-arc data-len="${L}"/>${icon}
      <text class="stlabel" text-anchor="middle" y="${k === 'producer' ? 72 : -62}">${d.label}</text><text class="stsub" text-anchor="middle" y="${k === 'producer' ? 88 : -48}">${d.sub}</text></g>`; };
  const stream = (k) => { const [x, y] = DECK[k].station, mx = (x + C0[0]) / 2, my = (y + C0[1]) / 2 + (k === 'producer' ? -30 : k === 'approver' ? 30 : k === 'strategist' ? -30 : 30);
    return `<path class="stream" data-stream="${k}" d="M${x} ${y} Q${mx} ${my} ${C0[0]} ${C0[1]}"/>`; };
  return `<svg viewBox="0 -112 1000 542" role="img" aria-label="Agent command deck: where each agent is and what it is doing">
    <defs><linearGradient id="beamY" x1="1" x2="0"><stop offset="0" stop-color="#FFB547" stop-opacity=".9"/><stop offset="1" stop-color="#FFB547" stop-opacity="0"/></linearGradient>
      <linearGradient id="beamC" x1="0" x2="1"><stop offset="0" stop-color="#4FD1E8" stop-opacity=".9"/><stop offset="1" stop-color="#4FD1E8" stop-opacity="0"/></linearGradient>
      <radialGradient id="coreG"><stop offset="0" stop-color="#4FD1E8" stop-opacity=".55"/><stop offset=".6" stop-color="#0FA3C4" stop-opacity=".12"/><stop offset="1" stop-color="#0FA3C4" stop-opacity="0"/></radialGradient></defs>
    <text class="hudtxt" x="22" y="-84">THE WHY SHOW // AGENT COMMAND DECK</text><text class="hudtxt" x="978" y="-84" text-anchor="end" data-clock>--:--:--</text>
    <text class="hudtxt" x="22" y="412" data-sys>SYSTEMS NOMINAL</text><text class="hudtxt" x="978" y="412" text-anchor="end">TIKTOK · INSTAGRAM · YOUTUBE · 09:00 + 18:00 ICT</text>
    ${['director', 'producer', 'approver', 'strategist', 'reporter'].map(stream).join('')}
    <g transform="translate(${C0[0]},${C0[1]})">
      <circle class="corehalo" r="118" fill="url(#coreG)"/>
      <circle class="ring r3" r="112" fill="none" stroke="#4FD1E8" stroke-opacity=".25" stroke-dasharray="2 6"/>
      <circle class="ring r2" r="92" fill="none" stroke="#4FD1E8" stroke-opacity=".55" stroke-width="2" stroke-dasharray="60 14 6 14"/>
      <circle class="ring r1" r="72" fill="none" stroke="#FFB547" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="120 30"/>
      <circle r="54" fill="rgba(3,10,20,.9)" stroke="#4FD1E8" stroke-opacity=".7"/>
      <text class="hudbig" text-anchor="middle" y="-4" style="fill:#FFD43B">?</text>
      <text class="hudtxt" text-anchor="middle" y="16" data-core>ALL IDLE</text></g>
    ${['director', 'producer', 'approver', 'strategist', 'reporter'].map(st).join('')}
    ${['director', 'producer', 'approver', 'strategist', 'reporter'].map((k) => `<g class="bot" data-bot="${k}" style="transform: translate(${DECK[k].dock[0]}px, ${DECK[k].dock[1]}px)">${botSVG(k)}</g>`).join('')}
  </svg>`;
}
let deckEl = null, deckClock = null;
function agentState(k) {
  const st = (S.status || {})[k] || {}, fresh = st.updated && Date.now() - new Date(st.updated) < 3 * 3600e3;
  return { st, state: st.state === 'working' && fresh ? 'working' : st.state === 'failed' ? 'failed' : 'idle', pct: st.steps ? Math.round((st.step || 0) / st.steps * 100) : 0 };
}
function mountDeck() {
  const ph = document.getElementById('deck-ph'); if (!ph) return;
  if (!deckEl) { deckEl = document.createElement('div'); deckEl.className = 'deck'; deckEl.innerHTML = deckSVG(); }
  ph.replaceWith(deckEl);
  requestAnimationFrame(updateDeck);
  if (!deckClock) deckClock = setInterval(() => { const c = deckEl && deckEl.querySelector('[data-clock]'); if (c) c.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: TZ }) + ' ICT'; }, 1000);
}
function updateDeck() {
  if (!deckEl) return; let working = 0, failed = 0;
  for (const k of Object.keys(DECK)) {
    const { st, state, pct } = agentState(k), a = S.agents[k] || {}, bot = deckEl.querySelector(`[data-bot="${k}"]`), sta = deckEl.querySelector(`[data-st="${k}"]`);
    const pos = state === 'working' ? DECK[k].work : DECK[k].dock;
    bot.setAttribute('class', `bot ${state}`); bot.style.transform = `translate(${pos[0]}px, ${pos[1]}px)`;
    const nx = nextRun(a.cron_utc), verb = { producer: 'RENDERING', strategist: 'ANALYZING', reporter: 'SENDING', approver: 'SCHEDULING', director: 'REVIEWING' }[k];
    const word = ((st.label || verb).match(/[A-Za-z]+/) || [verb])[0].toUpperCase().slice(0, 12);
    bot.querySelector('[data-tag]').textContent = state === 'working' ? `${word} ${pct}%` : state === 'failed' ? 'NEEDS A LOOK' : `STANDBY · ${nx ? clock(nx) : '--'}`;
    sta.setAttribute('class', `station ${state === 'working' ? 'on' : state === 'failed' ? 'fail' : ''}`);
    const arc = sta.querySelector('[data-arc]'), L = +arc.dataset.len; arc.style.strokeDashoffset = state === 'working' ? L * (1 - pct / 100) : L;
    deckEl.querySelector(`[data-stream="${k}"]`).setAttribute('class', `stream ${state === 'working' ? 'live' : ''}`);
    if (state === 'working') working++; if (state === 'failed') failed++;
  }
  deckEl.querySelector('[data-core]').textContent = failed ? 'CHECK' : working ? `${working} ACTIVE` : 'IDLE';
  deckEl.querySelector('[data-sys]').textContent = failed ? 'ATTENTION REQUIRED' : 'SYSTEMS NOMINAL';
}
let feedFilter = 'all';
function feedItems() {
  const V = Object.fromEntries(S.videos.map((v) => [v.id, v])), Q = Object.fromEntries(S.queue.map((q) => [q.id, q])), items = [];
  for (const c of S.activity || []) {
    const m = /^(\w+):\s*(.*)$/.exec(c.s) || [], kind = (m[1] || '').toLowerCase(), rest = m[2] || c.s;
    if (kind === 'status') continue;
    let who = 'setup', text = esc(c.s.split('\n')[0]), media = '', tag = 'other';
    if (kind === 'producer') {
      who = 'producer'; tag = 'videos';
      const st = /^start (\S+)/.exec(rest), id = st ? st[1] : rest.trim(), v = V[id], q = Q[id.replace(/^\d{4}-\d\d-\d\d-/, '')];
      if (st) text = `Started a new video: <b>${esc(q?.topic || id)}</b> ${q ? styleTag(q.style) : ''}`;
      else if (/test|setup|notes/.test(rest)) text = esc(rest);
      else if (v) { text = v.status === 'failed' ? `Couldn't finish <b>${esc(v.title)}</b>: ${esc(v.error || '')}` : `Finished a new video: <b>${esc(v.title)}</b> ${styleTag(v.style)}`; if (v.file && v.status !== 'failed') media = `<button class="fmedia" data-video="${esc(v.id)}"><img src="${esc(cover(v))}" alt=""><span>${esc(v.caption ? v.caption.split('\n')[0] : '')}${v.hook_score != null ? `<br><small>Hook score ${Math.round(v.hook_score)}</small>` : ''}</span></button>`; }
    } else if (kind === 'director') { who = 'director'; tag = 'videos'; text = `Reviewed: ${esc(rest)}`; }
    else if (kind === 'strategist') { who = 'strategist'; tag = 'planning'; text = `Checked the numbers and planned what's next.`; const sec = (S.insights || '').split(/\n(?=## )/).find((x) => x.includes(rest.trim())); if (sec) media = `<div class="fquote">${md(sec.split('\n').slice(1, 5).join('\n'))}</div>`; }
    else if (kind === 'reporter') { who = 'reporter'; tag = 'reports'; text = `Sent your daily report by email.`; media = `<button class="btn small line" data-rep="${esc(rest.trim())}.md" data-goto="reports">Read it</button>`; }
    else if (kind === 'scheduler') { who = 'scheduler'; tag = 'videos'; text = `Scheduled posts: ${esc(rest)}`; }
    else if (kind === 'posted') { who = 'posted'; tag = 'videos'; text = `Went live: ${esc(rest)}`; const v = S.videos.find((x) => rest.includes(x.id.replace(/^\d{4}-\d\d-\d\d-/, '')) || rest.includes(x.id)); if (v) media = `<div class="row">${v.tiktok_url ? `<a class="btn small" href="${esc(v.tiktok_url)}" target="_blank" rel="noopener">Open on TikTok</a>` : ''}${v.instagram_url ? `<a class="btn small line" href="${esc(v.instagram_url)}" target="_blank" rel="noopener">Open on Instagram</a>` : ''}${v.youtube_url ? `<a class="btn small line" href="${esc(v.youtube_url)}" target="_blank" rel="noopener">Open on YouTube</a>` : ''}</div>`; }
    else if (kind === 'dashboard' && /^(add topic|update topic|update video)/.test(rest)) { who = 'owner'; tag = 'planning'; text = `You ${esc(rest.replace(/^update/, 'updated').replace(/^add/, 'added'))}`; }
    else { tag = 'setup'; }
    items.push({ who, tag, at: c.at, text, media, h: c.h });
  }
  return items;
}
function agents() {
  const all = feedItems(), F = { all: 'Everything', videos: 'Videos', planning: 'Planning', reports: 'Reports', setup: 'Setup' };
  const items = all.filter((x) => (feedFilter === 'all' ? x.tag !== 'setup' : x.tag === feedFilter)).slice(0, 60);
  return `<div class="head"><div><h1>Command deck</h1><p class="lede">Your agents work in the cloud on their own. Working drones fly to their station; idle ones wait by the core. Refreshes every 30 seconds.</p></div>
    <div class="row"><button class="btn yellow" data-ask="status">Ask Claude how it's going</button></div></div>
    <div id="deck-ph"></div>
    ${agentCards(false)}
    <h2>Activity</h2><div class="row filters" role="group" aria-label="Filter activity">${Object.entries(F).map(([k, l]) => `<button class="chip" data-filter="${k}" aria-pressed="${feedFilter === k}">${l}</button>`).join('')}</div>
    <div class="feed">${items.length ? items.map((x) => `<article class="post">${av(x.who)}<div class="pbody"><p class="phead"><b>${esc((PERSONA[x.who] || PERSONA.setup).name)}</b> <span class="muted">· ${ago(x.at)}</span></p><p>${x.text}</p>${x.media}</div></article>`).join('') : '<p class="empty-note">Nothing here yet.</p>'}</div>`;
}

// ── video dialog ──
function openVideo(id) {
  const v = S.videos.find((x) => x.id === id); if (!v) return;
  const d = $('#dlg'), cap = [v.caption, (v.hashtags || []).map((h) => '#' + h).join(' ')].filter(Boolean).join('\n\n');
  d.innerHTML = `<button class="close" aria-label="Close" data-close>×</button><div class="vd">${v.file ? `<video src="/${esc(v.file)}" controls playsinline poster="${esc(cover(v))}"></video>` : '<div></div>'}
    <div class="info"><h2>${esc(v.title)}</h2><div class="row">${styleTag(v.style)} ${stateTag(effStatus(v))}</div>
      <label class="f">Caption and TikTok hashtags<textarea rows="6" readonly id="capbox">${esc(cap)}</textarea></label>${v.hook_score != null ? `<p class="lede" style="margin:0">Hook score ${esc(v.hook_score)} / 100 (50+ is the target)</p>` : ''}
      <div class="row"><button class="btn small" data-copy="${esc(v.id)}">Copy for TikTok</button><button class="btn small line" data-copy="${esc(v.id)}" data-ig="1">Copy for Instagram</button><button class="btn small line" data-copy="${esc(v.id)}" data-yt="1">Copy for YouTube</button>${v.file ? `<a class="btn small line" href="/${esc(v.file)}" download>Download video</a>` : ''}</div>
      <label class="f">TikTok link (after it's live)<input id="tt" value="${esc(v.tiktok_url || '')}" placeholder="https://www.tiktok.com/@thewhyshow.tv/video/…"></label>
      <label class="f">Instagram link<input id="ig" value="${esc(v.instagram_url || '')}" placeholder="https://www.instagram.com/reel/…"></label>
      <label class="f">YouTube link<input id="yt" value="${esc(v.youtube_url || '')}" placeholder="https://www.youtube.com/shorts/…"></label>
      <div class="row">${v.status !== 'scheduled' ? `<button class="btn small line" data-mark="scheduled">Mark scheduled</button>` : ''}${v.status !== 'posted' ? `<button class="btn small yellow" data-mark="posted">Mark posted</button>` : ''}<button class="btn small" data-mark="links">Save links</button></div>
      ${v.sources?.length ? `<p class="lede" style="margin:0">Sources: ${v.sources.map(esc).join('; ')}</p>` : ''}</div></div>`;
  d.dataset.id = id; d.showModal();
}

// ── markdown (headings, lists, bold, links, paragraphs) ──
function md(src) {
  const inl = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  let out = '', inList = false;
  for (const line of String(src).split('\n')) {
    const h = /^(#{1,3})\s+(.*)/.exec(line), li = /^\s*[-*]\s+(.*)/.exec(line);
    if (li) { if (!inList) { out += '<ul>'; inList = true; } out += `<li>${inl(li[1])}</li>`; continue; }
    if (inList) { out += '</ul>'; inList = false; }
    if (h) out += `<h${h[1].length + 1}>${inl(h[2])}</h${h[1].length + 1}>`; else if (line.trim()) out += `<p>${inl(line)}</p>`;
  }
  return out + (inList ? '</ul>' : '');
}

// ── routing + events ──
const VIEWS = { home, videos, topics, numbers, research, reports, agents };
function render() {
  document.querySelectorAll('.side a').forEach((a) => (a.dataset.view === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#main').innerHTML = (VIEWS[view] || home)();
  mountDeck();
}
function go() { view = (location.hash.slice(1) || 'home'); if (S) render(); }
window.addEventListener('hashchange', () => { go(); $('#main').focus(); });

document.addEventListener('click', async (e) => {
  const t = e.target.closest('button, a'); if (!t) return;
  try {
    if (t.dataset.video) return openVideo(t.dataset.video);
    if (t.dataset.close != null) return $('#dlg').close();
    if (t.dataset.copy) { const v = S.videos.find((x) => x.id === t.dataset.copy), ig = !!t.dataset.ig, yt = !!t.dataset.yt; const tags = yt ? (v.hashtags_yt || ['shorts']) : ig ? (v.hashtags_ig || (v.hashtags || []).slice(0, 5)) : (v.hashtags || []); await navigator.clipboard.writeText([yt && v.youtube_title ? v.youtube_title : null, v.caption, tags.map((h) => '#' + h).join(' ')].filter(Boolean).join('\n\n')); return toast(yt ? 'YouTube title + description copied' : ig ? 'Instagram caption copied (5 hashtags)' : 'TikTok caption copied'); }
    if (t.dataset.ask) { t.disabled = true; const r = await post('ask-claude', { preset: t.dataset.ask }); t.disabled = false; return toast(r.ok ? 'Opened Claude in Terminal' : 'Could not open Terminal. Run: ' + r.command); }
    if (t.dataset.filter) { feedFilter = t.dataset.filter; return render(); }
    if (t.dataset.rep) { reportSel = t.dataset.rep; if (t.dataset.goto) { location.hash = t.dataset.goto; return; } return render(); }
    if (t.dataset.prio) { const it = S.queue.find((i) => i.id === t.dataset.prio); await post('queue-update', { id: it.id, priority: it.priority + +t.dataset.d }); await load(); return toast('Priority saved'); }
    if (t.dataset.skip) { await post('queue-update', { id: t.dataset.skip, status: 'skipped' }); await load(); return toast('Topic skipped'); }
    if (t.dataset.unskip) { await post('queue-update', { id: t.dataset.unskip, status: 'queued' }); await load(); return toast('Topic is back in the queue'); }
    if (t.dataset.mark) { const id = $('#dlg').dataset.id, body = { id, tiktok_url: $('#tt').value, instagram_url: $('#ig').value, youtube_url: $('#yt').value }; if (t.dataset.mark !== 'links') body.status = t.dataset.mark; await post('video-update', body); await load(); $('#dlg').close(); return toast(t.dataset.mark === 'links' ? 'Links saved' : t.dataset.mark === 'posted' ? 'Marked posted' : 'Marked scheduled'); }
    if (t.id === 'sync') { t.disabled = true; await post('sync'); await load(); t.disabled = false; return toast('Synced with GitHub'); }
  } catch (err) { toast(err.message); t.disabled = false; }
});
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'qform') return; e.preventDefault();
  const f = new FormData(e.target), b = e.target.querySelector('button'); b.disabled = true;
  try { await post('queue-add', Object.fromEntries(f)); await load(); toast('Topic added'); } catch (err) { toast(err.message); b.disabled = false; }
});
$('#dlg').addEventListener('click', (e) => { if (e.target === $('#dlg')) $('#dlg').close(); });

go(); load(); setInterval(() => { if (!$('#dlg').open && !document.activeElement?.closest('form')) load(); }, 120000);
setInterval(() => { if (view === 'agents' && !$('#dlg').open) load(); }, 30000);
