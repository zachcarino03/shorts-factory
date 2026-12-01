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
