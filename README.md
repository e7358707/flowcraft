# FlowCraft

Visual workflow automation platform. Build, connect, and run automated workflows through a node-based editor — no code required.

![FlowCraft](https://img.shields.io/badge/version-0.2.0-blue) ![License](https://img.shields.io/badge/license-MIT-green) ![Python](https://img.shields.io/badge/python-3.11%2B-blue) ![React](https://img.shields.io/badge/react-18-61dafb)

## What is FlowCraft?

FlowCraft lets you visually connect nodes to automate tasks:

- **Triggers** — schedule (cron), webhook, manual
- **AI nodes** — Claude, GPT-4, Gemini, Grok, DeepSeek
- **HTTP** — GET, POST, PUT requests
- **Conditions** — if/else branching, switch
- **Storage** — SQLite read/write
- **Connectors** — Slack, Discord, Telegram, Notion, Airtable, X/Twitter, TikTok, Google (Drive, Sheets, Calendar, Gmail)

All flows run server-side with real-time progress via WebSocket.

## Tech stack

| Layer | Technology |
|---|---|
| Backend | Python 3.11, FastAPI, SQLite |
| Frontend | React 18, Vite |
| Auth | JWT (HS256, custom implementation) |
| Deploy | Nginx, systemd, Certbot (HTTPS) |

## Local development

**Requirements:** Python 3.11+, Node.js 20+

```bash
# 1. Clone
git clone https://github.com/YOUR_USERNAME/flowcraft.git
cd flowcraft

# 2. Backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt

# 3. Environment
cp .env.example .env              # edit with your values

# 4. Start backend
uvicorn main:app --reload --port 8000

# 5. Frontend (new terminal)
npm install
npm run dev
```

Open http://localhost:5173 — default dev credentials: `admin` / `changeme`

## Environment variables

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | Yes | Min 32 chars. Generate: `python3 -c "import secrets; print(secrets.token_hex(32))"` |
| `FLOWCRAFT_DB` | No | SQLite path (default: `flowcraft.db`) |
| `FLOWCRAFT_BASE_URL` | No | Public URL (default: `http://localhost:8000`) |
| `CORS_ORIGINS` | No | Allowed origins, comma-separated |
| `INVITE_CODE` | No | Restrict registration to users with this code |
| `ANTHROPIC_API_KEY` | No | For Claude AI nodes |
| `GOOGLE_CLIENT_ID` | No | Google OAuth login |
| `GOOGLE_CLIENT_SECRET` | No | Google OAuth login |
| `FLOWCRAFT_ADMIN_EMAILS` | No | Comma-separated admin emails |

## Production deploy

```bash
# On your Ubuntu 24.04 VPS (as root):
chmod +x deploy.sh
sudo ./deploy.sh yourdomain.com your@email.com
```

`deploy.sh` handles: Python venv, npm build, Nginx config, SSL via Certbot, systemd service, daily DB backup.

After deploy, edit `/var/www/flowcraft/backend/.env` with your API keys, then:
```bash
systemctl restart flowcraft
```

## Project structure

```
├── main.py              # FastAPI entry point, WebSocket, flow runner
├── auth.py              # JWT auth, user management, Google OAuth
├── db.py                # SQLite operations
├── executor.py          # Flow execution engine
├── scheduler.py         # Cron-based trigger scheduler
├── settings.py          # All env vars in one place
├── security.py          # SSRF protection, safe expression evaluator
├── ai_providers.py      # Multi-provider AI (Claude, GPT, Gemini, etc.)
├── connectors/          # External service connectors
├── routes/              # Additional API routes
├── frontend/            # React app (main.jsx)
├── nginx.conf           # Nginx template (yourdomain.com placeholder)
├── deploy.sh            # Full VPS deploy script
├── update.sh            # Fast code update script
└── backup.sh            # Daily SQLite backup script
```

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "Add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

Please open an issue first for major changes.

## License

MIT
