# LeadSense AI

> Turn messy lead data into CRM-ready intelligence using AI.

LeadSense AI lets sales teams, marketers, and agencies upload a CSV from *any*
source — Facebook Ads, Google Ads, a CRM export, a plain Excel sheet — and get
back clean, structured, CRM-ready leads. It reads whatever column names the
file happens to use and maps them into a single standard schema.

This repo contains the **core MVP**: authentication, the CSV upload → preview
→ AI mapping → results flow, and a leads dashboard/table. It's built to the
full tech spec (Next.js 15 + Express/Mongoose + Gemini) so you can extend it
into the rest of the product roadmap (analytics, WhatsApp/telephony sources,
batch retries, etc.) from a real foundation instead of a prototype.

## Monorepo layout

```
leadsense-ai/
├── backend/     Express + TypeScript API, Mongoose models, AI extraction engine
├── frontend/    Next.js 15 App Router dashboard
└── docker-compose.yml
```

## 1. Prerequisites

- Node.js 20+
- A MongoDB connection string (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works)
- Optional: a [Gemini API key](https://ai.google.dev/) if you want real AI mapping instead of the built-in mock engine

## 2. Run the backend

```bash
cd backend
cp .env.example .env
# edit .env: set MONGODB_URI and JWT_SECRET at minimum
npm install
npm run dev
```

The API starts on `http://localhost:5000`. Check `GET /health` to confirm it's
up — the response tells you whether it's running in `mock` or `gemini` AI
mode.

### AI modes

- **`AI_MOCK_MODE=true`** (default): a deterministic, dependency-free heuristic
  engine maps columns by header similarity (`"Full Name"`, `"Customer"`,
  `"Contact Name"` all resolve to `name`, etc.) and extracts emails/phones with
  regex. No external calls, no API key needed — this is what's running until
  you're ready to wire up Gemini.
- **`AI_MOCK_MODE=false`** + `GEMINI_API_KEY=...`: rows are sent to Gemini with
  a prompt that enforces the same schema, enum values, and skip rules as the
  mock engine, so switching modes doesn't change anything else in the
  pipeline. If the Gemini call fails, it automatically falls back to the mock
  engine for that request rather than failing the import.

## 3. Run the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:3000`. Register an account, then head to **AI Import**
to upload a CSV.

## 4. The AI Import rules

Every row is mapped into:

```
created_at, name, email, country_code, mobile_without_country_code,
company, city, state, country, lead_owner, crm_status, crm_note,
data_source, possession_time, description
```

- Missing fields become `""` — nothing is invented.
- `crm_status` is only ever one of `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`,
  `BAD_LEAD`, `SALE_DONE`, or `""`.
- `data_source` is only ever one of `leads_on_demand`, `meridian_tower`,
  `eden_park`, `varah_swamy`, `sarjapur_plots`, or `""`.
- If a row has multiple emails, the first becomes `email`; the rest are
  appended to `crm_note`. Same rule for multiple phone numbers.
- A row is **skipped** (not imported) if it has neither an email nor a phone
  number. Skipped rows are recorded on the `Import` document with a reason.

## 5. Tests

```bash
cd backend
npm test
```

Covers the email/phone extraction, country-code splitting, and the
skip-if-no-contact rule end to end through the AI service.

## 6. Docker

```bash
MONGODB_URI="..." JWT_SECRET="..." docker compose up --build
```

Builds and runs both services. Set `AI_MOCK_MODE=false` and `GEMINI_API_KEY`
as env vars if you want the real Gemini path in the container.

## 7. Deploying

- **Frontend → Vercel**: import the `frontend/` directory as the project root,
  set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
- **Backend → Render**: create a Web Service pointed at `backend/`, build
  command `npm run build`, start command `npm start`, and add the env vars
  from `backend/.env.example`.
- **Database → MongoDB Atlas**: create a free cluster, allow network access
  from Render's IPs (or `0.0.0.0/0` for quick setup), and use the connection
  string as `MONGODB_URI`.

## What's implemented vs. what's next

**Implemented:** register/login (JWT), protected dashboard shell, 3-step CSV
import wizard (upload → local preview → AI mapping) with a mock AI engine and
a drop-in real Gemini path, leads table with search/filter/pagination/export,
import history, dashboard stats, dark-mode toggle UI, error boundary, unit
tests, Dockerfiles for both services.

**Natural next steps:** wiring a real Gemini key in production, batch
retry-on-failure for partial imports, per-row confidence display in the leads
table, WhatsApp/telephony lead sources from the reference screenshots, and a
richer analytics view (charts by source/owner/time).
