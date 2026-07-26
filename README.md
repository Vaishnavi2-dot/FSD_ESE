# AI Complaint Manager 🤖📋

A full-stack MERN application for filing and managing municipal-style complaints (water supply, electricity, sanitation, roads, garbage), with an AI layer that automatically triages every complaint on submission — assigning a priority, suggesting the responsible department, and generating a summary plus an auto-response for the citizen.

## Overview

Instead of every complaint sitting in an unsorted queue until an admin manually reads and categorizes it, this system calls an LLM (via OpenRouter) the moment a complaint is submitted. The AI's analysis is persisted with the complaint — not just shown once and discarded — so the priority queue and admin dashboard reflect real triage from the start.

## Features

**Citizen (role: `citizen`)**
- Register / login (JWT-based auth)
- Submit a complaint (name, title, description, category, location)
- Optionally run an on-demand "AI Analyze" preview before submitting, to see the likely priority/department/summary
- View their own submitted complaints and current status

**Admin (role: `admin`)**
- View all complaints across all citizens
- Open any complaint and re-run AI analysis on demand
- Update complaint status (`Pending` → `In Progress` → `Resolved` / `Rejected`)
- Search complaints by location
- Delete complaints

**AI layer**
- Runs automatically on every complaint submission (`addComplaint`), not just when a user clicks a button
- Assigns `priority` (`Low` / `Medium` / `High` / `Urgent`) validated against the schema before saving — an unexpected or malformed AI response falls back to a safe default instead of crashing the save
- Suggests the responsible department, a one-line summary, and a ready-to-send auto-response for the citizen
- Gracefully degrades: if the AI provider is unavailable or misconfigured, complaint submission still succeeds with sensible defaults (`aiEnabled: false` in the response)

## Tech Stack

**Frontend:** React (Vite), React Router, Axios
**Backend:** Node.js, Express, MongoDB with Mongoose
**Auth:** JWT (`jsonwebtoken`), password hashing with `bcrypt`
**AI:** OpenRouter API (Gemini model) for complaint analysis and summarization

## Architecture

```
AI_COMPLAINT_MANAGER/
├── Frontend/                 # React (Vite) frontend
│   └── src/
│       ├── services/api.js   # Axios instance + API calls
│       └── components/       # Navbar, PrivateRoute, Login, Register,
│                              # Dashboard, ComplaintForm, ComplaintList,
│                              # AdminComplaintList, AdminComplaintDetail
└── Backend/                   # Express backend
    ├── controllers/           # auth, complaint, ai
    ├── middleware/            # auth (JWT verification)
    ├── models/                 # User, Complaint
    └── routes/                 # auth, complaints, ai
```

Two roles (`citizen`, `admin`) are enforced via `authMiddleware` (verifies the JWT and attaches the decoded user to the request) plus role checks inside controllers — e.g. `getAllComplaints` returns every complaint for an admin but only the requester's own complaints for a citizen.

## Key implementation detail: AI triage on submission

The core AI logic lives in one reusable function, `getComplaintAnalysis()`, used by both the on-demand `/api/ai/analyze` endpoint and automatically inside `addComplaint`:

```js
const { aiEnabled, analysis } = await getComplaintAnalysis({ title, description, category });

const priority = VALID_PRIORITIES.includes(analysis.priority)
  ? analysis.priority
  : 'Low';

const complaint = new Complaint({
  ...,
  priority,
  aiAnalysis: {
    priority: analysis.priority,
    department: analysis.department,
    summary: analysis.summary,
    autoResponse: analysis.autoResponse,
    analyzedAt: new Date()
  }
});
```

Every complaint is triaged the moment it's filed, and that triage is saved as part of the record — not re-computed or lost. If the AI call fails or times out, `getComplaintAnalysis()` catches the error internally and returns a safe default, so complaint submission never breaks because of the AI provider.

**Trade-off worth knowing:** submission currently waits on the AI call before saving, so a slow AI provider means a slower submit. A background-job approach (save immediately, analyze async, update after) would trade that immediate consistency for a faster response.

## API Endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user (default role: `citizen`) |
| POST | `/api/auth/login` | Public | Login, returns JWT |
| GET | `/api/auth/me` | Authenticated | Get current user info |
| POST | `/api/complaints` | Authenticated | Submit a complaint (AI analysis runs automatically) |
| GET | `/api/complaints` | Authenticated | All complaints (admin) or own complaints (citizen) |
| GET | `/api/complaints/my` | Authenticated | Get the logged-in user's own complaints |
| GET | `/api/complaints/search?location=` | Authenticated | Search complaints by location |
| GET | `/api/complaints/:id` | Authenticated | Get a single complaint (owner or admin only) |
| PUT | `/api/complaints/:id/status` | Authenticated | Update complaint status |
| DELETE | `/api/complaints/:id` | Authenticated | Delete a complaint |
| POST | `/api/ai/analyze` | Authenticated | On-demand AI analysis preview (used by the "AI Analyze" button) |
| POST | `/api/ai/summary` | Authenticated | Generate a one-line summary of a description |

## Getting Started

### Prerequisites
- Node.js
- MongoDB (local or Atlas)
- An OpenRouter API key (optional — the app runs without one, using safe fallback analysis)

### Backend setup

```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/`:

```
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_jwt_secret
OPENROUTER_API_KEY=your_openrouter_api_key
```

```bash
npm run dev
```

### Frontend setup

```bash
cd Frontend
npm install
npm run dev
```

## Roadmap / Possible Improvements
- Move AI analysis to a background job so submission isn't blocked on the AI call
- Restrict CORS to the actual frontend origin instead of allowing all origins
- Add automated tests around the AI fallback path and priority validation
- File attachments / photo uploads for complaints
