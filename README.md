# CareerPilot AI

CareerPilot AI is a resume-driven internship CRM. The project is split into a React client in `client/` and an Express API in `server/`.

## Run locally

1. Install dependencies in each application folder: `cd server && npm install`, then `cd ../client && npm install`.
2. Start the API with `cd server && npm run dev` (port 5000).
3. Start the UI with `cd client && npm run dev` (port 5173).
4. With no `MONGODB_URI`, the API uses seeded in-memory data. Demo login: `demo@careerpilot.ai` / `Password@123`.

Copy `server/.env.example` to `server/.env` to configure MongoDB, CORS, JWT, or Ollama settings. MongoDB demo seeding is available with `cd server && node scripts/seedDemoData.js`; it uses `demo@careerpilot.ai` / `Demo@12345`.

## Implemented phases

- Phase 1: storage abstraction, MongoDB schemas, JWT authentication, profile preferences, guarded PDF resume uploads, resume history, and pipeline reset.
- Phase 2: ranked catalog and best-effort Remotive discovery, matching, and skill-gap reports.
- Phase 3: honest skills-only resume tailoring and a dependency-free PDF writer.
- Phase 4: application progression, tracker CRUD, and milestone notifications.
- Phase 5: analytics, dashboard, workflow graph, and scheduled discovery/matching/reminder jobs.
- Phase 6: memory and Mongo demo seeds plus API and UI coverage for the requested workflow.

The app is designed to work without MongoDB, a Redis queue, or a reachable LLM service. External internship discovery is optional and falls back to the local catalog.
