# Ship Offers

An app for managing commercial offers made for ships, where every offer keeps a
full history of revisions (status, date, validity, weight, project).

## Structure

- `server/` — Express + SQLite REST API
- `client/` — React (Vite) frontend

## Data model

- **Ship** — name, IMO number
- **Offer** — belongs to a ship, tagged with a **project**
- **Revision** — belongs to an offer; each edit creates a new, immutable
  revision recording `status` (draft/sent/accepted/rejected/expired), `date`,
  `validity`, and `weight`. The latest revision represents the offer's
  current state; older revisions stay visible in its history.

## Running locally

```bash
npm run install:all   # installs server + client dependencies
npm run dev            # runs the API (port 4000) and the frontend (port 5173)
```

Then open http://localhost:5173.

## API

- `GET/POST /api/ships`, `GET/DELETE /api/ships/:id`
- `GET/POST /api/offers` (optional `?ship_id=`), `GET/DELETE /api/offers/:id`
- `POST /api/offers/:id/revisions` — add a new revision
- `GET /api/statuses` — allowed offer statuses
