# NBA Play-by-Play API

Simplified, cloud-ready API for ingesting and serving NBA play-by-play data.

## Endpoints

- **POST /analyses** – Ingest play-by-play from a provider and store it
- **GET /analyses/:analysisId/table** – Return stored play-by-play as columns + rows (table format)

## Quick Start

```bash
npm install
cp .env.example .env
# Edit .env: set PBP_PROVIDER=mock for local dev (no API key needed)
npm run build
npm start
```

## Deploy

### Docker

```bash
npm run build
docker build -t nba-pbp-api .
docker run -p 3000:3000 \
  -e PBP_PROVIDER=sportradar \
  -e SPORTRADAR_API_KEY=xxx \
  -e DATABASE_URL=mongodb://host:27017 \
  nba-pbp-api
```

### Cloud (e.g. Cloud Run, Railway, Render)

- Set `PORT` (most platforms do this automatically)
- Set `PBP_PROVIDER`, `SPORTRADAR_*` if using Sportradar
- Set `DATABASE_URL` or `MONGODB_URI` for MongoDB
- Build: `npm run build`; Start: `node dist/server.js`

## Env Vars

| Variable | Description |
|----------|-------------|
| PORT | Bind port (default 3000) |
| PBP_PROVIDER | `sportradar` or `mock` |
| SPORTRADAR_API_KEY | Required for sportradar |
| SPORTRADAR_BASE_URL | Optional, default trial URL |
| SPORTRADAR_LANGUAGE_CODE | Optional, default en |
| DATABASE_URL / MONGODB_URI | MongoDB connection; omit for in-memory |
