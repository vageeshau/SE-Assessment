## Event Management Mini Project

A small full stack Event Management application implementing:

- **Backend**: Node.js + Express + MySQL (no ORM, direct SQL, parameterized queries)
- **Frontend**: Minimal vanilla JS + HTML/CSS
- **Algorithmic feature**: Event time-range processing endpoint
- **Tests**: Jest unit tests + one Supertest integration test

The app lets you create, list, update, delete events and see an aggregated time-range summary.

---

### 1. Prerequisites

- **Node.js** (v18+ recommended)
- **npm**
- **MySQL** server running locally or accessible from your machine

---

### 2. Database Setup

1. Create a database (example: `events_db`):

```sql
CREATE DATABASE events_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Configure database connection via environment variables in `backend/.env` (copy from the example file):

```bash
cd backend
cp .env.example .env   # on Windows PowerShell: copy .env.example .env
```

Then edit `.env` if needed:

- `MYSQL_HOST`
- `MYSQL_PORT`
- `MYSQL_USER`
- `MYSQL_PASSWORD`
- `MYSQL_DATABASE`

The backend automatically creates the `events` table on startup if it does not exist.

---

### 3. Backend: Install & Run

From the `backend` folder:

```bash
cd backend
npm install
npm start
```

This will:

- Initialize the database schema (`events` table)
- Start the HTTP server on port `3001` (configurable via `PORT` in `.env`)

Key REST endpoints:

- **Health**: `GET /health`
- **Create event**: `POST /events`
- **List events**: `GET /events`
- **Get one event**: `GET /events/:id`
- **Update event**: `PUT /events/:id`
- **Delete event**: `DELETE /events/:id`
- **Algorithmic summary**: `GET /events/summary`

Example event payload (for create/update):

```json
{
  "name": "Team Meeting",
  "description": "Weekly sync",
  "startTime": "2024-01-01T09:00:00.000Z",
  "endTime": "2024-01-01T10:00:00.000Z"
}
```

Validation rules:

- `name` is required, non-empty string
- `startTime` and `endTime` must be valid date strings
- `startTime` must be strictly before `endTime`

---

### 4. Algorithmic Endpoint

Endpoint: `GET /events/summary`

- Loads all events from the database
- Converts their time ranges to intervals
- **Merges overlapping intervals** and computes:
  - `mergedIntervals`: consolidated list of time blocks
  - `totalDurationMs` / `totalDurationMinutes`: total covered time across all events (after merging overlaps)
  - `maxConcurrent`: maximum number of events overlapping at any point in time
  - `totalEvents`: number of events considered

The algorithm:

- Runs in \(O(n \log n)\) time due to sorting
- Correctly handles both overlapping and non-overlapping time ranges
- Uses a sweep-line technique for `maxConcurrent`

---

### 5. Frontend: Run

The frontend is a small static site in `frontend/` using vanilla JS.

You can open it directly in a browser (after starting the backend):

- Start backend on `http://localhost:3001`
- Open `frontend/index.html` in your browser

The UI provides:

- **Event list** table
- **Create / Edit form**:
  - Name
  - Description
  - Start time (`datetime-local`)
  - End time (`datetime-local`)
- **Delete** button per event
- **Algorithm summary viewer**: shows JSON from `GET /events/summary`

Note: The frontend is intentionally minimal; styling is lightweight and focused on clarity, not visuals.

---

### 6. Tests

From the `backend` folder:

```bash
cd backend
npm test
```

This runs:

- **Unit tests**:
  - Algorithm logic in `src/algorithms/eventSummary.js`
  - Validation logic in `src/validation.js`
- **Integration test** (end-to-end API):
  - Uses Supertest against the Express app
  - Hits `/events` (create, get, list) and `/events/summary`

Make sure your test database configuration in `.env` points to a reachable MySQL instance (the tests use the same connection but clean the `events` table between runs).

---

### 7. Notes & Trade-offs

- **No ORM**: All database access uses parameterized SQL via `mysql2/promise`.
- **Simple schema**: Single `events` table with `name`, `description`, `start_time`, `end_time`.
- **Error handling**: Basic but explicit, with appropriate HTTP status codes (400, 404, 500, etc.).
- **Environment configuration**: Connection details are read from environment variables; no secrets are hard coded.
- **Scope**: Kept deliberately small to fit within the time-boxed nature of the assignment while meeting all functional and testing requirements.

