# API Sentinel — API Health Monitoring Dashboard

API Sentinel is a full-stack **MERN** web application that helps developers monitor REST API endpoints, measure response times, detect failures, track incidents without duplicate alerts, and observe service recovery—all backed by real data stored in MongoDB.

---

## Problem Statement

Developers often discover that an API is down or slow only after users report an issue. Checking endpoints manually does not keep a reliable history or track ongoing outages cleanly. **API Sentinel** provides a simple, centralized dashboard to register APIs, run health checks, record response history, automatically open incidents after repeated failures, and manage incident acknowledgement and resolution.

---

## Key Features

- **Dashboard (Live MongoDB Data):** Displays total services, healthy/unhealthy/slow counts, open incidents, response-time trend chart, health distribution bar chart, recent checks, and active incidents.
- **Service Management:** Add, view, edit, and delete monitored API services with configurable expected HTTP status, slow threshold, timeout, and consecutive failure threshold.
- **On-Demand API Monitoring:** Click **Check Now** on any service (or **Check All**) to trigger a real HTTP request from the Express backend via Axios, recording status code, latency, and errors in MongoDB.
- **Built-in Demo Failure Simulator:** Switch the included demo target (`/api/simulator/target`) between **Healthy (200)**, **Slow (~2s)**, and **Failing (503)** to demonstrate failure detection, incident creation, and recovery reliably without external broken APIs.
- **Incident Management (No Duplicates):** Automatically opens an incident when a service reaches its consecutive failure threshold. Repeated failures update the existing open/acknowledged incident instead of creating duplicates. Users can **Acknowledge** and **Resolve** incidents with an optional resolution note.
- **Rule-Based Failure Details:** Separates the **observed failure reason** (confirmed fact, e.g., `HTTP 503 Service Unavailable`) from **possible causes** to investigate. Does **not** use AI or machine learning.
- **Recovery Detection:** Flags active incidents with a **Recovered** badge when a previously failing service begins responding successfully again.
- **Monitoring History:** View and filter past API health checks by service and status (`healthy`, `slow`, `failing`).

---

## Technology Stack (MERN)

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Database** | MongoDB 8.2 | Stores services, check history logs, and incidents |
| **ODM** | Mongoose | Defines schemas, validation rules, indexes, and MongoDB connection |
| **Backend Runtime** | Node.js | Runs the Express server and HTTP health-check logic |
| **Backend Framework** | Express.js | Exposes REST API endpoints, validation, and error handling |
| **HTTP Client** | Axios | Used by the backend to ping APIs and by the frontend to call the backend |
| **Frontend Library** | React.js (Vite) | Builds the single-page dashboard UI with fast development reloads |
| **Routing & UI** | React Router, Recharts, Lucide React, CSS | Sidebar navigation, live charts, icons, and responsive SaaS-style styling |

---

## Project Folder Structure

```text
API-Sentinel/
├── client/                              # React + Vite frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                   # Dev server (5173) & /api proxy to backend (5001)
│   ├── .env.example
│   └── src/
│       ├── api/client.js                # Axios wrapper for backend REST APIs
│       ├── components/
│       │   ├── MetricCard.jsx           # Dashboard KPI card
│       │   ├── ServiceFormModal.jsx     # Add / Edit service modal
│       │   ├── Sidebar.jsx              # Responsive sidebar navigation & DB status
│       │   ├── SimulatorPanel.jsx       # Demo API mode switcher
│       │   └── StatusBadge.jsx          # Status pills (healthy/slow/failing/open/etc.)
│       ├── pages/
│       │   ├── DashboardPage.jsx        # Overview KPIs, charts, recent checks & incidents
│       │   ├── ServicesPage.jsx         # Service CRUD, Check Now & simulator controls
│       │   ├── IncidentsPage.jsx        # Incident filters, causes, acknowledge & resolve
│       │   └── HistoryPage.jsx          # Filterable monitoring check logs
│       ├── styles/index.css             # Responsive dashboard stylesheet
│       ├── utils/formatters.js          # Date/time and response-time helpers
│       ├── App.jsx                      # Layout shell & routes
│       └── main.jsx                     # React entry point
├── server/                              # Node.js + Express backend
│   ├── package.json
│   ├── .env.example                     # Safe environment variable template
│   └── src/
│       ├── config/
│       │   ├── db.js                    # MongoDB/Mongoose connection & status helper
│       │   └── env.js                   # dotenv loader & validation
│       ├── models/
│       │   ├── Service.js               # Registered API endpoints & latest snapshot
│       │   ├── CheckLog.js              # Monitoring history records
│       │   └── Incident.js              # Incident lifecycle & recovery state
│       ├── services/
│       │   ├── monitorService.js        # Runs Axios checks, logs results & updates incidents
│       │   └── failureExplainer.js      # Rule-based confirmed reason vs possible causes
│       ├── controllers/
│       │   ├── healthController.js      # Live API + MongoDB ping check
│       │   ├── serviceController.js     # Service CRUD & Check Now handlers
│       │   ├── incidentController.js    # List, acknowledge & resolve incidents
│       │   ├── logController.js         # Filtered monitoring history
│       │   ├── dashboardController.js   # Real MongoDB counts, avg latency & trends
│       │   └── simulatorController.js   # Demo healthy/slow/failing endpoint
│       ├── routes/                      # Express route definitions
│       ├── middleware/errorHandler.js   # 404 & centralized error middleware
│       ├── utils/validators.js          # Input & URL validation helpers
│       ├── app.js                       # Express app & mounted routes
│       └── server.js                    # Connects DB first, starts HTTP server
├── documentation/
│   └── AI-Usage/                        # Prompt log & Code0 extension activity template
├── .gitignore
└── README.md
```

---

## Architecture Overview

```text
React Frontend (Vite :5173)
        │  Axios requests (/api/* proxied to backend :5001)
        ▼
Express.js REST API (:5001)
        │
        ├── Routes → Controllers → Mongoose Models → MongoDB (api-sentinel)
        │
        └── monitorService (Axios) ──► External APIs OR /api/simulator/target
                ├── Saves CheckLog document
                ├── Updates Service status & consecutiveFailures
                └── Creates / updates / flags Incident recovery
```

---

## Installation & Setup

### Prerequisites
- **Node.js** `>= 18` (tested on `v24.11.1`)
- **npm** (tested on `11.6.2`)
- **MongoDB** running locally on `127.0.0.1:27017` (tested on MongoDB Server `8.2`) or a MongoDB Atlas connection string

### 1. Configure Environment Variables

Copy `server/.env.example` to `server/.env` if it does not already exist:

```powershell
PORT=5001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/api-sentinel
CLIENT_ORIGIN=http://localhost:5173
```

> **Why port `5001`?** On the development machine used for this project, port `5000` was already occupied by another local application, so `5001` is used as the backend port. Never commit `.env` files with real credentials.

### 2. Install Dependencies

```powershell
# Backend
cd server
npm install

# Frontend (in a separate terminal or after cd ..)
cd ../client
npm install
```

### 3. Database Setup

Make sure the local MongoDB service is running:

```powershell
Get-Service -Name '*mongo*'
```

If it is stopped, start it from an Administrator PowerShell:

```powershell
Start-Service MongoDB
```

MongoDB automatically creates the `api-sentinel` database and its collections (`services`, `checklogs`, `incidents`) when the first document is saved.

---

## Running the Application

Open **two terminals**:

**Terminal 1 — Backend (`http://localhost:5001`):**
```powershell
cd server
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**
```powershell
cd client
npm run dev
```

Open **http://localhost:5173** in your browser. The sidebar footer displays **API & MongoDB Online** when both backend and database are reachable.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check with live MongoDB `ping()` |
| `GET` | `/api/dashboard` | Real dashboard KPIs, average latency, trend data, recent checks & active incidents |
| `GET` | `/api/services` | List all registered services |
| `GET` | `/api/services/:id` | Get a single service |
| `POST` | `/api/services` | Register a new service (validates name, URL, thresholds) |
| `PUT` | `/api/services/:id` | Update a service |
| `DELETE` | `/api/services/:id` | Delete a service along with its linked logs and incidents |
| `POST` | `/api/services/:id/check` | Execute a live HTTP health check for one service |
| `POST` | `/api/services/check-all` | Check all registered services |
| `GET` | `/api/incidents` | List incidents (supports `?status=open\|acknowledged\|resolved`) |
| `GET` | `/api/incidents/:id` | Get a single incident |
| `PATCH` | `/api/incidents/:id/acknowledge` | Acknowledge an open incident |
| `PATCH` | `/api/incidents/:id/resolve` | Resolve an open/acknowledged incident (optional `resolutionNote`) |
| `GET` | `/api/logs` | View monitoring history (supports `?serviceId=`, `?status=`, `?limit=`) |
| `GET` | `/api/simulator/status` | View current demo simulator mode and target URL |
| `POST` | `/api/simulator/mode` | Switch demo simulator mode (`healthy`, `slow`, or `failing`) |
| `GET` | `/api/simulator/target` | Dynamic endpoint controlled by simulator mode |
| `GET` | `/api/simulator/healthy` | Static `200 OK` demo endpoint |
| `GET` | `/api/simulator/slow` | Static slow endpoint (default `2000 ms` delay) |
| `GET` | `/api/simulator/fail` | Static error endpoint (default HTTP `503`) |

---

## Testing Guide & Verified Workflow

You can test the full workflow directly in the UI:

1. Go to **Services** and click **Register Demo Service** (adds `http://127.0.0.1:5001/api/simulator/target` with failure threshold `2`).
2. Keep the simulator on **Healthy (200 OK)** and click **Check Now** → service shows **Healthy**.
3. Switch simulator to **Slow (~2s delay)** and click **Check Now** → service shows **Slow** with latency above `1500 ms`.
4. Switch simulator to **Failing (503 Error)** and click **Check Now** twice → after failure #2, one **Open** incident is created automatically.
5. Click **Check Now** a third time while failing → **no duplicate incident** is created; the existing incident's failure count increments to `3`.
6. Go to **Incidents** and click **Acknowledge** → status updates to **Acknowledged**.
7. Switch simulator back to **Healthy (200 OK)** and check the service → status returns to **Healthy**, and the incident shows a **Recovered** badge.
8. On **Incidents**, enter a resolution note and click **Resolve** → status updates to **Resolved**.
9. Visit **Dashboard** and **Monitoring History** to confirm counts, charts, and check logs match MongoDB.

---

## Known Limitations

- **No authentication:** Intentionally omitted for this two-day assessment; any visitor with access to the dashboard can add/edit/delete services and manage incidents.
- **Manual health checks:** Checks are triggered on demand (**Check Now** / **Check All**) rather than by a background cron/scheduler interval.
- **In-memory simulator state:** The demo simulator resets back to `healthy` mode whenever the backend server restarts.
- **Local URLs allowed:** The validator accepts `http://localhost` / `http://127.0.0.1` so the built-in simulator and local APIs work during evaluation. A public production deployment would need SSRF protection blocking internal/private IP ranges.
- **Cascading delete:** Deleting a service also removes its associated check logs and incidents to avoid orphaned records in dashboard metrics.
- **Dependency audit notices:** `npm audit` reports upstream advisories in the transitive `mongodb@6.20.0` driver bundled inside `mongoose@8.x` (SRV/timeout/OIDC features not used with local `127.0.0.1` MongoDB), and Recharts 2.x triggers a Vite bundle-size warning (>500 kB chunk).

---

## Screenshots

Add screenshots of the running application into `documentation/screenshots/` and link them here:

```markdown
![Dashboard](documentation/screenshots/dashboard.png)
![Services](documentation/screenshots/services.png)
![Incidents](documentation/screenshots/incidents.png)
![Monitoring History](documentation/screenshots/history.png)
```

*(Placeholder — capture screenshots after running `npm run dev` for both `server/` and `client/` and verifying the workflows above.)*

---

## AI Usage Documentation

See [documentation/AI-Usage/](documentation/AI-Usage/) for prompt logs and the **Code0 VS Code extension** activity template ([02-Code0-Activities.md](documentation/AI-Usage/02-Code0-Activities.md)).
