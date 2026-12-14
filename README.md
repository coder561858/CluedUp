# CluedUp
CluedUp is a full-stack web platform built to bridge the guidance gap for students navigating college, tech, and careers. It delivers year-specific semester roadmaps, personalized goal action plans, curated scholarships and internships, verified mentor connections, a plain-English college & tech dictionary, and a safe community Q&A space.

---

## Tech Stack

### Frontend (`client/`)
- **React 18** + **Vite 6** (`http://localhost:5173`, proxying `/api` → `http://localhost:5000`)
- **Tailwind CSS 3** (with light & dark mode support)
- **Lucide React** icons, **GSAP**, and **canvas-confetti**

### Backend (`server/`)
- **Node.js** + **Express 4** REST API (`http://localhost:5000`)
- **MongoDB** + **Mongoose** (`cluedup` database — works with MongoDB Atlas or local MongoDB)
- **Google Identity Services** + `google-auth-library` for Google Sign-In ID token verification
- **AI Integrations (Optional):** Google **Gemini API** or **Groq API** for custom goal roadmap generation and live plain-English word lookups, with built-in deterministic fallbacks

---

## Core Features

- **Year-Specific Roadmaps & Task Tracking:** Students log in and see only the roadmap tailored to their current academic year (Year 1–4), complete with milestones, estimated times, plain-English explanations, and progress tracking.
- **Personalized Starting Point Dashboard:** Generates tailored semester focus areas, skills to prioritize, things to ignore, and custom step-by-step action plans for user-defined goals.
- **Scholarships, Internships & Opportunities:** Filterable directory of scholarships, exploratory internships, hackathons, and open-source programs with bookmarking.
- **Verified Mentors & Session Booking:** Browse verified mentors who have been in your shoes, request coffee chats/resume reviews, and receive mentor replies directly synced to your student profile (plus a dedicated Mentor Dashboard view).
- **Plain-English College & Tech Dictionary:** Curated glossary of academic/tech jargon alongside live word/phrase lookup powered by the backend dictionary service and cached in MongoDB.
- **Safe Q&A:** Ask questions without judgment, upvote helpful posts, and read answers from peers and verified mentors.
- **Google Sign-In & Mentor Demo Account:** Authenticate with Google (automatically routing new students through Year/Major/Goal setup before saving), email/password, or a 1-click Verified Mentor demo profile, plus full student/mentor onboarding.

---

## Project Structure

```text
.
├── package.json                  # Root dev/build/start scripts
├── vercel.json                   # Vercel Services (client Vite + server Express) & rewrite config
├── scripts/dev.mjs               # Runs Express server + Vite client concurrently
├── client/                       # React + Vite frontend
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── lib/utils.js
│       └── components/           # Dashboard, Roadmap, Opportunities, Mentors, Dictionary, Q&A, Auth UI
└── server/                       # Express + MongoDB backend
    ├── app.js                    # Shared Express application (routes, health, sessions)
    ├── server.js                 # Local server entrypoint (db.init + app.listen)
    ├── .env.example              # Environment variable template
    ├── config/database.js        # Mongoose connection pooling & DNS SRV fallback
    ├── models/index.js           # Mongoose schemas (User, AppState, Roadmap, Opportunity, Mentor, GlossaryTerm, Question)
    ├── routes/api.js             # REST API endpoints
    ├── data/                     # Seed catalogs (roadmaps, opportunities, mentors, glossary, questions)
    └── services/
        ├── db.js                 # MongoDB persistence & automatic startup seeding
        ├── sessionContext.js     # Signed HttpOnly cookie session isolation
        ├── googleAuth.js         # Google ID token verification & onboarding tokens
        ├── recommendationEngine.js
        ├── aiClient.js
        ├── aiGoalPlanner.js
        └── aiDictionary.js
```

---

## Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** (either a free **MongoDB Atlas** cluster URI or local **MongoDB** running on `127.0.0.1:27017`)

### 1. Install Dependencies

```bash
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Create `server/.env` based on `server/.env.example`:

```env
PORT=5000

# MongoDB Connection URI (local MongoDB or MongoDB Atlas)
MONGODB_URI=mongodb://127.0.0.1:27017/cluedup
# Optional database name override (defaults to cluedup if omitted from URI)
# MONGODB_DB_NAME=cluedup

# Optional Google Sign-In (Google Cloud OAuth 2.0 Web Client ID)
# Add http://localhost and http://localhost:5173 under Authorized JavaScript origins
GOOGLE_CLIENT_ID=
# AUTH_SECRET=

# Optional AI API Keys (for custom goal roadmaps & live dictionary lookup)
GEMINI_API_KEY=
# GEMINI_MODEL=gemini-3.8-flash
# GROQ_API_KEY=
# GROQ_MODEL=llama-3.3-70b-versatile
```

> **Note:** On startup, the backend automatically connects to MongoDB and seeds empty collections (`users`, `roadmaps`, `opportunities`, `mentors`, `glossaryterms`, `questions`, `appstates`) from `server/data/`.

### 3. Run in Development

From the project root:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`

### Individual Scripts

```bash
npm run server   # Start backend with file watching
npm run client   # Start Vite frontend dev server
npm run build    # Build production frontend bundle to client/dist/
npm start        # Start Express server (serves client/dist/ if built)
```

---

## Demo Account

A built-in verified mentor demo account is available using password `password123` (or 1-click login from the **Demo Profiles** tab in the Login modal); students can register via Google Sign-In or Email:

| Role | Name | Email |
| :--- | :--- | :--- |
| Verified Mentor | Maya Patel | `maya@firstgen.edu` |

---

## API Overview

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `GET /api/auth/me`, `GET /api/auth/demo-users`, `GET /api/auth/google/config`, `POST /api/auth/google`, `POST /api/auth/login`, `POST /api/auth/check-email`, `POST /api/auth/register`, `POST /api/auth/logout` |
| **Profile & Goals** | `GET /api/profile`, `POST /api/profile`, `POST /api/profile/reset`, `POST /api/goals/regenerate`, `GET /api/recommendations` |
| **Roadmaps & Tasks** | `GET /api/roadmaps`, `GET /api/roadmaps/:id`, `POST /api/tasks/toggle` |
| **Opportunities** | `GET /api/opportunities`, `POST /api/opportunities/:id/bookmark` |
| **Mentors** | `GET /api/mentors`, `POST /api/mentors/book`, `POST /api/mentors/sessions/:id/reply` |
| **Dictionary & Q&A** | `GET /api/glossary`, `POST /api/glossary/lookup`, `GET /api/questions`, `POST /api/questions`, `POST /api/questions/:id/upvote`, `POST /api/questions/:id/answer` |

---

## Deploying on Vercel

CluedUp is preconfigured for **Vercel Services** (`client` Vite frontend + `server` Express API) via [vercel.json](vercel.json), [server/server.js](server/server.js), and [server/app.js](server/app.js).

1. **Push your repository to GitHub** and import it into Vercel (`https://vercel.com/new`).
2. **Add Environment Variables** in Vercel (**Project → Settings → Environment Variables**):
   - `MONGODB_URI` — your MongoDB Atlas connection string
   - `GOOGLE_CLIENT_ID` — your Google Cloud OAuth 2.0 Web Client ID (optional, for Google Sign-In)
   - `GEMINI_API_KEY` — your Gemini API key (optional, for custom goal roadmaps & live word lookups)
   - `AUTH_SECRET` — any random long secret string used to sign session & onboarding cookies
3. **MongoDB Atlas Network Access:** Ensure `0.0.0.0/0` (*Allow Access From Anywhere*) is enabled in Atlas so Vercel serverless functions can connect.
4. **Google Cloud Authorized Origins:** After Vercel deploys your site (e.g. `https://cluedup.vercel.app`), add that `https://...vercel.app` URL under **Authorized JavaScript origins** in Google Cloud Console.
