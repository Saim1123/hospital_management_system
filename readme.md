# Hospital Management System (Full-Stack OOP Project)

## Overview
The Hospital Management System is a **full‑stack** application built for a university course.
- **Frontend**: Vite + React (TypeScript) UI with modern styling, routing, and state management.
- **Backend**: FastAPI REST API using SQLAlchemy ORM, providing CRUD endpoints for patients, doctors, appointments, and authentication.
- **Database**: SQLite (`hospital.db`) storing all core entities.

The project demonstrates OOP concepts on both client and server sides, clean API design, and basic persistence.

---

## Frontend (client)

| Area | Description |
|------|-------------|
| **Framework** | Vite + React (TS) |
| **Entry point** | `src/index.tsx` – mounts `<App />` |
| **Main component** | `src/App.tsx` – defines layout and routes |
| **Routing** | `src/routes/` – React Router routes for Dashboard, Patients, Doctors, Appointments, Login, etc. |
| **State Management** | `src/stores/` – Pinia/Redux‑style stores handling auth token, user info, API calls |
| **UI Components** | `src/components/` – reusable components (Table, Form, Modal, Card, Navbar, Footer) |
| **Styling** | `src/styles/` – CSS modules + global variables (colors, fonts, layout) |
| **Utilities** | `src/lib/` – helper functions for API calls (`axios` wrapper), validation, date handling |
| **Assets** | `src/assets/` – icons, images, logos |
| **Types** | `src/types/` – TypeScript interfaces for API payloads (`Patient`, `Doctor`, `Appointment`, `User`) |
| **Build output** | `dist/` – static assets served by the backend (or separate static server) |

### Example API interaction (frontend)
```ts
// src/lib/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  timeout: 5000,
});

export const login = (email: string, password: string) =>
  api.post("/auth/login", { email, password });

export const getPatients = () => api.get("/patients");
export const createPatient = (data: Patient) => api.post("/patients", data);
```

---

## Backend (server)

| Area | Description |
|------|-------------|
| **Framework** | FastAPI |
| **Entry point** | `app/main.py` – creates FastAPI app, registers routers, sets CORS, and creates DB tables |
| **Database** | SQLite (`hospital.db`) with SQLAlchemy ORM (`app/core/database.py`) |
| **Models** | `app/models/*.py` – SQLAlchemy models for `User`, `Patient`, `Doctor`, `Appointment` |
| **Schemas** | `app/schemas/*.py` – Pydantic models for request/response validation |
| **CRUD routers** | `app/routers/*.py` – separate routers for auth, patients, doctors, appointments |
| **Dependencies** | `app/dependencies.py` – DB session, security utilities (OAuth2PasswordBearer) |
| **Security** | JWT‑based auth, password hashing (`passlib`) |
| **Migrations** | Alembic (`alembic/` directory) for schema versioning |
| **Testing** | `tests/` (pytest) – unit tests for each endpoint |

### Core snippet (backend)
```python
# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import Base, engine
from app.routers import auth_router, doctors_router, patients_router, appointments_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)  # create tables on startup
    yield

app = FastAPI(
    title="Hospital Management System API",
    description="Backend API for the Hospital Management System project.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(doctors_router)
app.include_router(patients_router)
app.include_router(appointments_router)
```

---

## Database (SQLite)
- File: **`hospital.db`** in `server/` directory.
- Tables auto‑created from SQLAlchemy models (`User`, `Patient`, `Doctor`, `Appointment`).
- Alembic migration scripts track schema changes.

---

## Project Structure Overview
```
hospital_management_system/
│
├─ client/                     # Frontend (Vite + React)
│   ├─ src/
│   │   ├─ App.tsx
│   │   ├─ index.tsx
│   │   ├─ components/
│   │   ├─ routes/
│   │   ├─ stores/
│   │   ├─ lib/
│   │   ├─ styles/
│   │   └─ types/
│   ├─ public/
│   ├─ dist/                   # Built static assets
│   ├─ package.json
│   └─ vite.config.ts
│
├─ server/                     # Backend (FastAPI)
│   ├─ app/
│   │   ├─ __init__.py
│   │   ├─ main.py
│   │   ├─ core/
│   │   │   └─ database.py
│   │   ├─ models/
│   │   │   ├─ patient.py
│   │   │   ├─ doctor.py
│   │   │   ├─ appointment.py
│   │   │   └─ user.py
│   │   ├─ schemas/
│   │   ├─ routers/
│   │   └─ dependencies.py
│   ├─ alembic/                # DB migrations
│   ├─ hospital.db           # SQLite DB
│   └─ requirements.txt
│
├─ .gitignore
├─ hospital_management_summary.md   # Updated summary (this artifact)
└─ README.md
```

---

## How to Run the Project

1. **Backend**
   ```bash
   cd server
   python -m venv venv
   .\\venv\\Scripts\\activate   # Windows
   pip install -r requirements.txt
   uvicorn app.main:app --reload   # http://localhost:8000
   ```

2. **Frontend**
   ```bash
   cd client
   pnpm install   # or npm install
   pnpm dev       # http://localhost:5173
   ```
   The frontend talks to the backend API (`http://localhost:8000/api`). CORS is already configured.

---

### Next Steps you might consider
- Add **unit & integration tests** for API endpoints.
- Implement **role‑based access** (admin vs. staff).
- Deploy the backend (e.g., Render, Fly.io) and serve the built frontend as static files.

Feel free to let me know if you need any part of this summary expanded, a diagram, or help wiring up a specific feature!
