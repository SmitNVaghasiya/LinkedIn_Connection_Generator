# LinkedIn Growth Dashboard — Backend

> Node.js + Express + SQLite backend for the LinkedIn Growth Dashboard. Zero external database setup required.

---

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js 18+ | Runtime |
| Express 4 | HTTP server |
| better-sqlite3 | SQLite database (single file, no setup) |
| TypeScript | Type safety |
| Multer | File upload handling |
| XLSX | Excel (.xlsx / .xls) parsing |
| PapaParse | CSV parsing |

---

## Project Structure

```
Backend/
├── src/
│   ├── database/
│   │   └── index.ts        # DB init, schema, table creation
│   ├── routes/
│   │   ├── profiles.ts     # Profile CRUD
│   │   ├── companies.ts    # Company CRUD
│   │   ├── progress.ts     # Progress tracking
│   │   └── upload.ts       # File upload (CSV/Excel)
│   └── server.ts           # Express app + middleware
├── data/
│   └── linkedin-growth.db  # SQLite file (auto-created on first run)
├── .env
├── package.json
└── tsconfig.json
```

---

## Setup

### 1. Install dependencies

```bash
cd Backend
npm install
```

### 2. Create `.env`

```env
PORT=5000
NODE_ENV=development
```

### 3. Run (development)

```bash
npm run dev
```

Output:
```
✅ SQLite database ready at: .../data/linkedin-growth.db
🚀 Server running on http://localhost:5000
```

### 4. Build for production

```bash
npm run build
npm start
```

---

## Database Schema

### `profiles`

Stores individuals found for LinkedIn connection batches.

| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER PK | Auto-increment |
| date | TEXT | Batch date (YYYY-MM-DD) |
| name | TEXT | Full name |
| role | TEXT | Job title |
| company | TEXT | Company name |
| category | TEXT | `Founder`, `Co-founder`, `HR`, `Leader`, `Engineer` |
| priority | TEXT | `High`, `Medium`, `Low` |
| linkedInUrl | TEXT | LinkedIn search URL |
| whyConnect | TEXT | One-line reason |
| status | TEXT | `Pending`, `Sent`, `Connected`, `Skipped`, `Not Found` |
| createdAt | DATETIME | Auto |
| updatedAt | DATETIME | Auto |

### `companies`

Target AI/ML companies to source people from.

| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER PK | Auto-increment |
| name | TEXT UNIQUE | Company name |
| linkedInUrl | TEXT | Company LinkedIn page |
| industry | TEXT | `NLP`, `Computer Vision`, `MLOps`, `GenAI`, `Other` |
| location | TEXT | `India`, `US`, `UK`, `Europe`, `Singapore`, `Other` |
| size | TEXT | `50-100`, `100-500`, `500+` |
| stage | TEXT | `Seed`, `Series A`, `Series B`, `Series C`, `Other` |
| founders | TEXT | JSON array of names |
| hrTeam | TEXT | JSON array of names |
| engineeringLeads | TEXT | JSON array of names |
| status | TEXT | `Active`, `Exhausted` |

### `progress`

Single-row table tracking overall campaign progress.

| Column | Type | Notes |
|--------|------|-------|
| id | INTEGER | Always 1 |
| startingConnections | INTEGER | Baseline (default 80) |
| currentConnections | INTEGER | Updated manually |
| goal | INTEGER | Target (default 500) |
| batchesGenerated | INTEGER | Auto-incremented on bulk import |
| totalSuggested | INTEGER | Auto-incremented on import |
| totalConnected | INTEGER | Updated manually |

---

## API Reference

### Profiles

#### `GET /api/profiles`
Returns all profiles. Supports query filters.

| Query Param | Type | Description |
|-------------|------|-------------|
| `date` | string | Filter by date (YYYY-MM-DD) |
| `category` | string | `Founder`, `Co-founder`, `HR`, `Leader`, `Engineer`, `Connected` |
| `company` | string | Partial match on company name |
| `status` | string | `Pending`, `Sent`, `Connected`, `Skipped`, `Not Found` |

```
GET /api/profiles?date=2025-04-01&category=Founder
```

#### `GET /api/profiles/dates/available`
Returns an array of all distinct dates that have profile data.

```json
["2025-04-03", "2025-04-02", "2025-04-01"]
```

#### `GET /api/profiles/date/:date`
Returns all profiles for a specific date.

```
GET /api/profiles/date/2025-04-01
```

#### `POST /api/profiles/bulk`
Create multiple profiles in one request.

Body: array of profile objects.

Required fields per object: `name`, `company`, `linkedInUrl`

Optional: `date`, `role`, `category`, `priority`, `whyConnect`, `status`

```json
[
  {
    "date": "2025-04-01",
    "name": "Rahul Sharma",
    "role": "CTO",
    "company": "Fractal Analytics",
    "category": "Founder",
    "priority": "High",
    "linkedInUrl": "https://www.linkedin.com/search/results/people/?keywords=Rahul+Sharma+Fractal",
    "whyConnect": "Leading NLP research in India"
  }
]
```

Response:
```json
{ "message": "Imported 35 profiles" }
```

#### `PATCH /api/profiles/:id/status`
Update the status of a single profile.

Body:
```json
{ "status": "Connected" }
```

Valid values: `Pending`, `Sent`, `Connected`, `Skipped`, `Not Found`

Returns the updated profile object.

#### `DELETE /api/profiles/:id`
Delete a profile by ID.

---

### Companies

#### `GET /api/companies`
Returns all companies. Supports query filters.

| Query Param | Description |
|-------------|-------------|
| `industry` | Filter by industry |
| `location` | Filter by location |
| `status` | `Active` or `Exhausted` |
| `search` | Partial match on company name |

Note: `founders`, `hrTeam`, `engineeringLeads` are returned as parsed arrays (not raw JSON strings).

#### `POST /api/companies/bulk`
Create or replace multiple companies.

Body: array of company objects. Required: `name`

#### `POST /api/companies`
Create a single company.

Required: `name`

Returns: `{ "id": 42 }`

#### `PATCH /api/companies/:id`
Update a company by ID. Required: `name`

#### `DELETE /api/companies/:id`
Delete a company by ID.

---

### Progress

#### `GET /api/progress`
Returns the single progress record.

```json
{
  "id": 1,
  "startingConnections": 80,
  "currentConnections": 142,
  "goal": 500,
  "batchesGenerated": 5,
  "totalSuggested": 175,
  "totalConnected": 62,
  "updatedAt": "2025-04-01T10:00:00"
}
```

#### `PATCH /api/progress`
Update any progress fields. All fields are optional (uses COALESCE).

```json
{ "currentConnections": 150, "totalConnected": 70 }
```

---

### Upload

#### `POST /api/upload/profiles`
Upload a CSV or Excel file to bulk-import profiles.

- Content-Type: `multipart/form-data`
- Field name: `file`
- Accepted: `.csv`, `.xlsx`, `.xls`
- Max size: 10MB

Required columns in file: `Name`, `Company`, `LinkedIn_URL`

Optional columns: `Date`, `Role`, `Category`, `Priority`, `Why_Connect`

Example CSV:
```csv
Date,Name,Role,Company,Category,Priority,LinkedIn_URL,Why_Connect
2025-04-01,Rahul Sharma,CTO,Fractal Analytics,Founder,High,https://linkedin.com/search/...,Leading NLP in India
```

Response:
```json
{ "message": "Imported 32 profiles", "count": 32, "skipped": 3 }
```

#### `POST /api/upload/companies`
Upload a CSV or Excel file to bulk-import companies.

Required column: `Name`

Optional: `LinkedIn_URL`, `Industry`, `Location`, `Size`, `Stage`, `Founders`, `HR_Team`, `Engineering_Leads`, `Status`

`Founders`, `HR_Team`, `Engineering_Leads` should be comma-separated names in a single cell.

---

### Health

#### `GET /health`
```json
{ "status": "ok", "timestamp": "...", "database": "SQLite" }
```

---

## Error Responses

All errors return:
```json
{ "error": "Human-readable message" }
```

| Status | Meaning |
|--------|---------|
| 400 | Bad request / missing required fields / invalid values |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate company name) |
| 500 | Server error |

---

## Claude Workflow Integration

This backend supports the Claude + CSV workflow:

1. Use Perplexity to find companies → upload via `POST /api/upload/companies`
2. Ask Claude to generate a people batch in CSV format (use the prompt template in the frontend's Claude Integration page)
3. Upload the CSV via `POST /api/upload/profiles` or through the dashboard UI
4. Use the dashboard to open profiles, mark statuses
5. Click "Export Progress" in the dashboard to download a `progress.md` file
6. Feed `progress.md` back to Claude at the start of the next session to avoid duplicates

---

## Database Management

**Location:** `Backend/data/linkedin-growth.db`

**Backup:**
```bash
cp data/linkedin-growth.db backup-$(date +%Y-%m-%d).db
```

**Reset (wipe all data):**
```bash
rm data/linkedin-growth.db
# Restart server — it will recreate the file
```

---

## Security Notes

- File uploads validate by extension (not just MIME type, which is unreliable on Windows)
- All SQL queries use parameterized statements — no SQL injection risk
- CORS is open (`*`) in development; in production set `ALLOWED_ORIGIN` in `.env`
- No authentication — this is a local personal tool; do not expose publicly without adding auth
- File size capped at 10MB per upload

---

## Performance Notes

- WAL mode enabled for better concurrent read performance
- Indexes on `date`, `category`, `status`, `company`, `industry`, `location`
- All DB calls are synchronous (better-sqlite3 design) — no async overhead

---

*Last updated: April 2025*