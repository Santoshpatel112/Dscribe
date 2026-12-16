# DScribe Care — Patient Admission Management System

A production-quality, full-stack **Hospital Patient Admission Management System** built with **React + TypeScript + Tailwind CSS** on the frontend and **Python FastAPI + MongoDB** on the backend. Designed with a restrained, minimalist clinical SaaS aesthetic inspired by [dscribe.in](https://dscribe.in/).

> **Tech Stack Compliance:** Built with a pure **Python 3.12+ / FastAPI** backend (zero Node.js backend frameworks). Node.js/npm is used strictly for frontend Vite tooling and component testing.

---

## 1. Project Overview

DScribe Care enables hospital admissions staff to register incoming patients, monitor ward and department occupancy in real time, search and filter records across multiple dimensions, update clinical assignments, safely discharge patients without deleting medical records, and permanently delete erroneous entries with explicit confirmation.

All mutable application data—both **patient admission records** (`patients` collection) and **workspace UI preferences** (`settings` collection)—is persisted in MongoDB and synchronized in real time across clients via **Server-Sent Events (SSE)**, `BroadcastChannel`, and TanStack Query cache invalidation.

---

## 2. Key Features

- **Real-Time Clinical Dashboard**:
  - Live MongoDB-derived KPIs: **Total Patients**, **Currently Admitted**, **Discharged Patients**, and **Today's Admissions**.
  - Interactive **Ward-wise** and **Department-wise** distribution breakdowns (click any ward or department to jump straight to filtered records).
  - **Recent Patients** table and **Recent Admissions** feed with quick View Details and Discharge actions.
- **Patient Management Directory**:
  - Debounced patient name search with one-click clear.
  - Combined multi-criteria filtering (**Ward**, **Department**, **Doctor**, **Status**) + Quick Status tabs (`All`, `Admitted`, `Discharged`) + URL query parameter sync.
  - Responsive layout: sticky-header data table on desktop/tablet (`PatientTable`) and mobile patient cards (`PatientCard`) below `768px` with zero horizontal overflow.
  - Server-side pagination, loading skeletons, informative empty states, and retryable error states.
- **Add & Edit Patient Workflows**:
  - Shared accessible `PatientForm` built with **React Hook Form + Zod**.
  - Selecting a **Department** dynamically filters the **Attending Doctor** dropdown.
  - Unsaved-changes guard, duplicate-submission prevention, and inline validation feedback.
- **Patient Details Drawer & Profile Page**:
  - Accessible slide-over drawer (`PatientDetailsDrawer`) and dedicated `/patients/:id` route displaying full demographics, MongoDB ObjectId, clinical placement, timestamps, and Edit/Discharge/Delete actions.
- **Safe Discharge & Delete Safeguards**:
  - Discharging updates `status` from `Admitted` to `Discharged` without deleting the record; the discharge endpoint rejects re-admitting an already discharged patient (`400 Bad Request`).
  - Destructive actions require explicit confirmation via native modal dialogs (`ConfirmDeleteDialog`, `ConfirmDischargeDialog`).
- **Real-Time Multi-Client Sync (`SSE` + `BroadcastChannel`)**:
  - FastAPI streams database mutation events over `GET /api/events` (`text/event-stream`), keeping dashboards and tables updated in real time across open tabs and browsers.
- **Light / Dark Theme & Collapsible Sidebar**:
  - System-aware Light/Dark mode toggle in the top navbar + 3-state selector (`Light`, `Dark`, `System`) in Settings.
  - Collapsible left sidebar with open/close controls in both the top navbar and sidebar, plus a native modal mobile navigation drawer.
- **Settings & System Diagnostics**:
  - Configure default rows per page (`10`, `20`, `50`), table row density (`comfortable` / `compact`), sidebar collapse state, and color theme—all persisted in MongoDB.
  - Live backend API & MongoDB connection diagnostics card (`GET /api/health`).

---

## 3. Tech Stack

### Frontend (`client/`)
- **Core**: React 19, TypeScript, Vite 8
- **Styling & UI**: Tailwind CSS, `class-variance-authority`, Lucide React icons, Google Fonts (`Manrope` + `Inter`)
- **Routing & State**: React Router DOM v7, TanStack Query v5, Axios
- **Forms & Validation**: React Hook Form, Zod (`@hookform/resolvers`)
- **Testing**: Vitest, React Testing Library, `jsdom`

### Backend (`server/`)
- **Core**: Python 3.12+ (verified on 3.14), FastAPI, Uvicorn
- **Validation & Config**: Pydantic v2, `python-dotenv`
- **Database**: PyMongo (`pymongo[srv]`), MongoDB / MongoDB Atlas
- **Testing**: Pytest, HTTPX

---

## 4. Application Screenshots

Add screenshots from your running deployment here:
- `docs/screenshots/dashboard.png` — Admissions Dashboard (Light & Dark Mode)
- `docs/screenshots/patients.png` — Patient Management Directory & Details Drawer
- `docs/screenshots/add-patient.png` — Add / Edit Patient Registration Form

---

## 5. Architecture

```text
React + Vite + TypeScript (Client)
  ├── TanStack Query (Live cache + SSE / BroadcastChannel invalidation)
  ├── Axios HTTP Client (VITE_API_BASE_URL)
  └── React Hook Form + Zod (Independent client-side UX validation)
            │
            ▼  REST / JSON + SSE (/api/events)
Python FastAPI (Server)
  ├── Routes (/api/patients, /api/dashboard/stats, /api/settings, /api/events, /api/health)
  ├── Pydantic Schemas + Independent Validators
  ├── Service Layer (MongoDB queries, aggregations & realtime broker)
  └── PyMongo Client + Startup Index Creation
            │
            ▼  MongoDB Wire Protocol (TLS / SRV)
MongoDB / MongoDB Atlas (patient_admission_db)
  ├── patients (indexed on name, ward, department, doctor, status, dates)
  └── settings (workspace UI preferences)
```

---

## 6. Folder Structure

```text
Dscribe/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/       # DashboardStatsCard
│   │   │   ├── layout/          # AppSidebar, TopNavbar
│   │   │   ├── patients/        # PatientTable, PatientCard, PatientForm, Filters, Modals, Drawer
│   │   │   └── ui/              # Button, Card, FormField, SearchInput, StatusBadge, Pagination, Toasts
│   │   ├── config/              # Wards, departments, and department-mapped doctors
│   │   ├── context/             # PreferencesContext (MongoDB-backed), ToastContext
│   │   ├── hooks/               # usePatients (TanStack Query + SSE sync), useDebounce
│   │   ├── layouts/             # DashboardLayout
│   │   ├── pages/               # Dashboard, Patients, AddPatient, EditPatient, PatientDetails, Settings
│   │   ├── routes/              # Code-split React Router configuration
│   │   ├── services/            # Axios client & API methods
│   │   ├── tests/               # Vitest integration tests
│   │   ├── types/               # TypeScript interfaces
│   │   ├── utils/               # Formatters & Tailwind class merge helper
│   │   └── validations/         # Zod validation schema
│   ├── .env.example
│   ├── package.json
│   ├── tailwind.config.js
│   └── vercel.json              # Vercel SPA rewrites & asset caching headers
├── server/
│   ├── app/
│   │   ├── database/            # MongoDB connection & startup indexes
│   │   ├── models/              # Document serializers & UTC timestamps
│   │   ├── routes/              # patients, dashboard, settings, events (SSE)
│   │   ├── schemas/             # Pydantic v2 request/response models
│   │   ├── services/            # Patient & workspace settings business logic
│   │   ├── utils/               # Structured error handlers & SSE RealtimeBroker
│   │   ├── validators/          # Independent backend field & ObjectId validators
│   │   ├── config.py            # Env settings, CORS normalization & domain options
│   │   └── main.py              # FastAPI app, lifespan, CORS & /api/health
│   ├── scripts/
│   │   └── seed.py              # Idempotent 18-patient demo data seeder (--reset optional)
│   ├── tests/
│   │   ├── conftest.py          # Isolated patient_admission_test_db fixture
│   │   └── test_patients.py     # 13 comprehensive API, validation & persistence tests
│   ├── .env.example
│   ├── .python-version          # Python 3.12.8 pin for Render
│   ├── Procfile
│   └── requirements.txt
├── render.yaml                  # Render Blueprint configuration
├── .gitignore
└── README.md
```

---

## 7. Environment Setup

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority
DATABASE_NAME=patient_admission_db
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
CORS_ORIGIN_REGEX=
APP_ENV=development
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000
```

---

## 8. Frontend Installation

```bash
cd client
npm install
```

---

## 9. Backend Installation

```bash
cd server
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

---

## 10. MongoDB Atlas Setup

1. Create a cluster in [MongoDB Atlas](https://www.mongodb.com/atlas) (M0 Free Tier works great).
2. Under **Database Access**, create a database user with read/write privileges (`readWriteAnyDatabase` or `atlasAdmin`).
3. Under **Network Access**, add your current IP (or `0.0.0.0/0` for Render cloud deployment).
4. Copy the SRV connection string into `MONGODB_URI` in `server/.env` (URL-encode special password characters if any).
5. Database indexes on `name`, `ward`, `department`, `doctor`, `status`, and `(admission_date, created_at)` are created automatically when FastAPI starts or when running `seed.py`.

---

## 11. How to Run Locally

1. **Seed Demo Data** (18 realistic fictional patients; safe to run multiple times without duplicates):
   ```bash
   cd server
   .venv/bin/python -m scripts.seed
   ```
   To explicitly clear and re-seed demo records:
   ```bash
   .venv/bin/python -m scripts.seed --reset
   ```
2. **Start Backend (FastAPI)**:
   ```bash
   cd server
   .venv/bin/uvicorn app.main:app --reload --port 8000
   ```
   Interactive Swagger API docs: `http://localhost:8000/docs`
3. **Start Frontend (React + Vite)** in a second terminal:
   ```bash
   cd client
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

### Running Automated Tests
```bash
# Backend API, validation, settings & SSE tests (13 tests, isolated test DB)
cd server && .venv/bin/pytest -v

# Frontend TypeScript check, Vitest integration tests (5 tests), and production build
cd client && npm run typecheck && npm run test:run && npm run build
```

---

## 12. API Endpoint Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service and MongoDB connection health status |
| `GET` | `/api/metadata/options` | Configured genders, wards, departments, and doctors |
| `GET` | `/api/dashboard/stats` | Live KPIs, ward/department distributions, and recent lists |
| `GET` | `/api/settings` | Fetch workspace UI preferences stored in MongoDB |
| `PUT` | `/api/settings` | Persist workspace UI preferences in MongoDB |
| `GET` | `/api/events` | Server-Sent Events (SSE) stream for real-time UI sync |
| `POST` | `/api/patients` | Create a new patient admission (`201 Created`) |
| `GET` | `/api/patients` | Paginated list (`name`, `ward`, `department`, `doctor`, `status`, `page`, `limit`) |
| `GET` | `/api/patients/{patient_id}` | Fetch single patient record by ObjectId |
| `PUT` | `/api/patients/{patient_id}` | Update patient details |
| `PATCH` | `/api/patients/{patient_id}/discharge` | Mark an `Admitted` patient as `Discharged` (`400` if already discharged) |
| `DELETE` | `/api/patients/{patient_id}` | Permanently delete patient record |

---

## 13. Validation Rules

Validated independently on both **Frontend (Zod)** and **Backend (Pydantic + custom validators)**:

| Field | Rule |
| :--- | :--- |
| **Full Name** | Required, 2–100 chars, alphabetic characters and spaces only (`^[A-Za-z]+(?: [A-Za-z]+)*$`) |
| **Age** | Required whole integer between `0` and `120` inclusive |
| **Gender** | Required; one of `Male`, `Female`, `Other` |
| **Ward** | Required; one of `General Ward`, `ICU`, `Emergency`, `Private Ward`, `Pediatric Ward`, `Maternity Ward` |
| **Department** | Required; one of `Cardiology`, `Neurology`, `Orthopedics`, `General Medicine`, `Pediatrics`, `Surgery`, `Emergency Medicine` |
| **Doctor** | Required; must be a configured physician assigned to the selected department |
| **Admission Date** | Required; valid `YYYY-MM-DD` date, not in the future |
| **Status** | `Admitted` (default) or `Discharged` |

Error responses return structured JSON (`400`, `404`, `422`, `500`) without exposing raw stack traces.

---

## 14. Deployment Instructions

### Backend (Render)
1. Import this repository on [Render](https://render.com/) using `render.yaml` (or create a Web Service with Root Directory `server`).
2. Build Command: `pip install -r requirements.txt`
3. Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Health Check Path: `/api/health`
5. Set Environment Variables:
   - `MONGODB_URI` (Atlas SRV URI)
   - `DATABASE_NAME=patient_admission_db`
   - `CORS_ORIGINS=https://<your-vercel-domain>`
   - `CORS_ORIGIN_REGEX=https://.*\.vercel\.app`
   - `APP_ENV=production`
6. Seed Atlas once from Render Shell (or locally against Atlas): `python -m scripts.seed`.

### Frontend (Vercel)
1. Import this repository on [Vercel](https://vercel.com/) with Root Directory set to `client`.
2. Framework Preset: `Vite` · Build Command: `npm run build` · Output Directory: `dist`.
3. Set Environment Variable: `VITE_API_BASE_URL=https://<your-render-backend-url>`.
4. `client/vercel.json` handles React Router SPA rewrites and immutable asset caching.

---

## 15. Live Application URL

- **Repository**: https://github.com/Santoshpatel112/Dscribe
- **Frontend (Vercel)**: _Add live URL after Vercel deployment_
- **Backend API (Render)**: _Add live URL after Render deployment_

---

## 16. Known Limitations

- User authentication/login is intentionally omitted per task specification.
- All patient records (`patients` collection) and workspace UI preferences (`settings` collection) are stored in MongoDB; only a lightweight `color-scheme` hint is mirrored in `localStorage` for flash-free initial theme rendering.
