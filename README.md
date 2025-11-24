## Agentic Tech Intelligence Hub

End-to-end system for aggregating, analysing, and delivering intelligence briefings covering AI, computer science, UI/UX, and emerging technology signals. Built with a Next.js control center, Python-powered scraping pipeline, Prisma/PostgreSQL storage, and BullMQ-based orchestration for summarisation and delivery.

### Stack Overview
- **Frontend / Control Center:** Next.js 14 (App Router) with server actions for configuring sources, delivery preferences, and monitoring pipeline health.
- **Data Layer:** PostgreSQL accessed through Prisma ORM.
- **Task Orchestration:** BullMQ backed by Redis queues for scraping, summarisation, and delivery jobs.
- **Scraping & NLP:** Python worker using `requests`, `BeautifulSoup4`, and `nltk` for content extraction, keyword/entity detection, sentiment scoring, and abstractive summaries.
- **Notification Channels:** Email via Nodemailer (SMTP) and Telegram via Bot API.

### Key Features
- Register and manage high-signal sources (blogs, feeds, community threads) tagged across AI/CS/UIUX domains.
- On-demand ingestion plus scheduled crawls with NLP-driven summarisation (topic clustering, keyword extraction, sentiment).
- Digest assembly grouped by topical categories (AI advancements, CS research, UI/UX, emerging tech, cybersecurity) with source attribution.
- Delivery scheduling per preference (email or Telegram) with cron-like cadence and timezone awareness.
- Operational dashboard exposing source health, upcoming digests, and latest extracted insights.

### Prerequisites
| Service | Purpose | Notes |
| --- | --- | --- |
| Node.js 18+ | Next.js app & BullMQ worker | `npm` v9+ recommended |
| Python 3.10+ | Scraping & NLP pipeline | Install requirements via `python -m pip install -r python/requirements.txt` |
| PostgreSQL | Persistent store | Provide `DATABASE_URL` |
| Redis | Job queue backend | Provide `REDIS_URL` |
| Optional SMTP | Email delivery | Provide `SMTP_*` env vars |
| Optional Telegram bot | Chat delivery | Provide bot token & chat ID |

### Environment Variables
Create a `.env.local` (Next.js) and `.env` (worker/scheduler) with:
```
DATABASE_URL=postgresql://user:pass@host:5432/dbname
REDIS_URL=redis://:password@host:6379/0
SUMMARY_LOOKBACK_HOURS=24
SCHEDULER_WINDOW_MIN=5

# Email (optional)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=secret
EMAIL_FROM=insights@example.com

# Telegram (optional)
TELEGRAM_BOT_TOKEN=123456:abcdef
```

### Installation & Local Run
```bash
# Install Node deps
npm install

# Generate Prisma client
npx prisma generate

# (Optional) Apply migrations & seed starter data
npx prisma migrate deploy
npm run seed

# Install Python dependencies
python -m pip install -r python/requirements.txt
```

Start services in separate terminals:
```bash
# Next.js control center
npm run dev

# BullMQ worker (processes scrape/summarise/deliver jobs)
npm run worker

# Scheduler (enqueue due digests; run on cron or manually)
npm run scheduler
```

### Usage Workflow
1. **Configure Sources:** Use the web UI to register feeds/social threads. Tags guide classification during summarisation.
2. **Set Delivery Preferences:** Define email/Telegram endpoints, cron cadence, and timezone.
3. **Ingest Content:** Trigger immediate fetches from the dashboard or rely on external cron hitting `npm run scheduler`.
4. **Pipeline:**  
   - `scrape-source` job invokes the Python pipeline to consolidate articles and extract summaries with entities, keywords, and sentiment.  
   - `generate-summaries` groups latest insights into topical digests and persists batch metadata.  
   - `deliver-summaries` sends formatted briefings via the configured channel.
5. **Monitor:** Dashboard cards expose recent summaries and digest state (pending, processing, sent, failed).

### Testing & Build
```bash
npm run lint      # ESLint (Next.js config)
npm run build     # Production build (requires env vars or falls back to empty dashboards)
```

### Deployment Notes
- Provide the same environment variables (including Postgres, Redis, SMTP/Telegram) in your hosting platform.
- Ensure the worker (`npm run worker`) and scheduler (`npm run scheduler`) run continuously alongside the Next.js app (e.g., background worker dynos, separate processes).
- Python runtime must be available wherever jobs execute.

### Project Structure
```
├─ app/                # Next.js App Router (UI, server actions)
├─ components/         # Reusable UI blocks
├─ lib/                # Prisma client singleton
├─ prisma/             # Prisma schema
├─ python/             # Scraping + NLP pipeline
├─ tasks/              # BullMQ queue, processors, scheduler
├─ scripts/            # Seed utility
└─ public/             # Static assets placeholder
```

### Operational Tips
- Run the scheduler via system cron (`*/5 * * * * cd /path && npm run scheduler`) to respect user-defined cadences.
- Extend `python/fetch_and_summarize.py` to support source-specific parsing rules or richer summarisation.
- Add authentication/authorization around server actions before exposing the dashboard publicly.
- Consider persisting job metrics in observability tooling for production deployments.

### Limitations & Next Steps
- No automated retry for failed scraping besides BullMQ’s per-job attempts; add source-level backoff logic if needed.
- Telegram delivery expects chat IDs; integrate chat lookup UI for a friendlier setup.
- Summarisation uses NLTK heuristics—swap in transformer models or external APIs for deeper analysis.
---
Crafted automatically by Codex agent to satisfy the intelligence aggregation brief. Adjust configurations and pipeline logic to match your production needs.
