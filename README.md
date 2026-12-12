# CluedUp

**Demystifying College, Tech & Careers for First-Generation Students**

CluedUp is a full-stack web platform built to bridge the guidance gap for first-generation college students. It delivers year-specific semester roadmaps, personalized goal action plans, curated scholarships and internships, verified first-gen mentor connections, a plain-English college & tech dictionary, and a safe community Q&A space.

---

## Tech Stack

### Frontend (`client/`)
- **React 18** + **Vite 6** (`http://localhost:5173`, proxying `/api` → `http://localhost:5000`)
- **Tailwind CSS 3** (with light & dark mode support)
- **Lucide React** icons, **GSAP**, and **canvas-confetti**

### Backend (`server/`)
- **Node.js** + **Express 4** REST API (`http://localhost:5000`)
- **MongoDB** + **Mongoose** (`cluedup` database — works with MongoDB Atlas or local MongoDB)
- **AI Integrations (Optional):** Google **Gemini API** or **Groq API** for custom goal roadmap generation and live plain-English word lookups, with built-in deterministic fallbacks

---

## Core Features

- **Year-Specific Roadmaps & Task Tracking:** Students log in and see only the roadmap tailored to their current academic year (Year 1–4), complete with milestones, estimated times, plain-English explanations, and progress tracking.
- **Personalized Starting Point Dashboard:** Generates tailored semester focus areas, skills to prioritize, things to ignore, and custom step-by-step action plans for user-defined goals.
- **Scholarships, Internships & Opportunities:** Filterable directory of scholarships, exploratory internships, hackathons, and open-source programs with bookmarking.
- **First-Gen Mentors & Session Booking:** Browse verified first-gen mentors, request coffee chats/resume reviews, and receive mentor replies directly synced to your student profile (plus a dedicated Mentor Dashboard view).
- **Plain-English College & Tech Dictionary:** Curated glossary of academic/tech jargon alongside live word/phrase lookup powered by the backend dictionary service and cached in MongoDB.
- **Safe Q&A:** Ask questions without judgment, upvote helpful posts, and read answers from peers and verified mentors.
- **1-Click Demo Accounts:** Quick-login profiles for Year 1–4 students and verified mentors, plus full student/mentor onboarding.

---

## Project Structure

```text
.
├── package.json                  # Root dev/build/start scripts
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
    ├── server.js                 # App entry point, MongoDB startup & /api/health
    ├── .env.example              # Environment variable template
    ├── config/database.js        # Mongoose connection & health helper
    ├── models/index.js           # Mongoose schemas (User, AppState, Roadmap, Opportunity, Mentor, GlossaryTerm, Question)
    ├── routes/api.js             # REST API endpoints
    ├── data/                     # Seed catalogs (roadmaps, opportunities, mentors, glossary, questions)
    └── services/
        ├── db.js                 # MongoDB persistence & automatic startup seeding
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

## Demo Accounts

All built-in demo accounts use the password `password123` (or 1-click login from the **Demo Profiles** tab in the Login modal):

| Role | Name | Email |
| :--- | :--- | :--- |
| Year 1 (Freshman) | Alex Rivera | `alex@firstgen.edu` |
| Year 2 (Sophomore) | Marcus Chen | `marcus@firstgen.edu` |
| Year 3 (Junior) | Ananya Sharma | `ananya@firstgen.edu` |
| Year 4 (Senior) | Diego Rodriguez | `diego@firstgen.edu` |
| Verified Mentor | Arjun Mehta | `arjun.mentor@firstgen.edu` |
| Verified Mentor | Ananya Sharma | `ananya.mentor@firstgen.edu` |
| Verified Mentor | Rohan Kulkarni | `rohan.mentor@firstgen.edu` |
| Verified Mentor | Maya Patel | `maya@firstgen.edu` |

---

## API Overview

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `GET /api/auth/me`, `GET /api/auth/demo-users`, `POST /api/auth/login`, `POST /api/auth/check-email`, `POST /api/auth/register`, `POST /api/auth/logout` |
| **Profile & Goals** | `GET /api/profile`, `POST /api/profile`, `POST /api/profile/reset`, `POST /api/goals/regenerate`, `GET /api/recommendations` |
| **Roadmaps & Tasks** | `GET /api/roadmaps`, `GET /api/roadmaps/:id`, `POST /api/tasks/toggle` |
| **Opportunities** | `GET /api/opportunities`, `POST /api/opportunities/:id/bookmark` |
| **Mentors** | `GET /api/mentors`, `POST /api/mentors/book`, `POST /api/mentors/sessions/:id/reply` |
| **Dictionary & Q&A** | `GET /api/glossary`, `POST /api/glossary/lookup`, `GET /api/questions`, `POST /api/questions`, `POST /api/questions/:id/upvote`, `POST /api/questions/:id/answer` |

**Demystifying College, Tech & Careers for First-Generation Students**

CluedUp is a full-stack web platform built to bridge the guidance gap for first-generation college students. It delivers year-specific semester roadmaps, personalized goal action plans, curated scholarships and internships, verified first-gen mentor connections, a plain-English college & tech dictionary, and a safe community Q&A space.

---

## Tech Stack

### Frontend (`client/`)
- **React 18** + **Vite 6** (`http://localhost:5173`, proxying `/api` → `http://localhost:5000`)
- **Tailwind CSS 3** (with light & dark mode support)
- **Lucide React** icons, **GSAP**, and **canvas-confetti**

### Backend (`server/`)
- **Node.js** + **Express 4** REST API (`http://localhost:5000`)
- **MongoDB** + **Mongoose** (`cluedup` database — works with MongoDB Atlas or local MongoDB)
- **AI Integrations (Optional):** Google **Gemini API** or **Groq API** for custom goal roadmap generation and live plain-English word lookups, with built-in deterministic fallbacks

---

## Core Features

- **Year-Specific Roadmaps & Task Tracking:** Students log in and see only the roadmap tailored to their current academic year (Year 1–4), complete with milestones, estimated times, plain-English explanations, and progress tracking.
- **Personalized Starting Point Dashboard:** Generates tailored semester focus areas, skills to prioritize, things to ignore, and custom step-by-step action plans for user-defined goals.
- **Scholarships, Internships & Opportunities:** Filterable directory of scholarships, exploratory internships, hackathons, and open-source programs with bookmarking.
- **First-Gen Mentors & Session Booking:** Browse verified first-gen mentors, request coffee chats/resume reviews, and receive mentor replies directly synced to your student profile (plus a dedicated Mentor Dashboard view).
- **Plain-English College & Tech Dictionary:** Curated glossary of academic/tech jargon alongside live word/phrase lookup powered by the backend dictionary service and cached in MongoDB.
- **Safe Q&A:** Ask questions without judgment, upvote helpful posts, and read answers from peers and verified mentors.
- **1-Click Demo Accounts:** Quick-login profiles for Year 1–4 students and verified mentors, plus full student/mentor onboarding.

---

## Project Structure

```text
.
├── package.json                  # Root dev/build/start scripts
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
    ├── server.js                 # App entry point, MongoDB startup & /api/health
    ├── .env.example              # Environment variable template
    ├── config/database.js        # Mongoose connection & health helper
    ├── models/index.js           # Mongoose schemas (User, AppState, Roadmap, Opportunity, Mentor, GlossaryTerm, Question)
    ├── routes/api.js             # REST API endpoints
    ├── data/                     # Seed catalogs (roadmaps, opportunities, mentors, glossary, questions)
    └── services/
        ├── db.js                 # MongoDB persistence & automatic startup seeding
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

## Demo Accounts

All built-in demo accounts use the password `password123` (or 1-click login from the **Demo Profiles** tab in the Login modal):

| Role | Name | Email |
| :--- | :--- | :--- |
| Year 1 (Freshman) | Alex Rivera | `alex@firstgen.edu` |
| Year 2 (Sophomore) | Marcus Chen | `marcus@firstgen.edu` |
| Year 3 (Junior) | Ananya Sharma | `ananya@firstgen.edu` |
| Year 4 (Senior) | Diego Rodriguez | `diego@firstgen.edu` |
| Verified Mentor | Arjun Mehta | `arjun.mentor@firstgen.edu` |
| Verified Mentor | Ananya Sharma | `ananya.mentor@firstgen.edu` |
| Verified Mentor | Rohan Kulkarni | `rohan.mentor@firstgen.edu` |
| Verified Mentor | Maya Patel | `maya@firstgen.edu` |

---

## API Overview

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `GET /api/auth/me`, `GET /api/auth/demo-users`, `POST /api/auth/login`, `POST /api/auth/check-email`, `POST /api/auth/register`, `POST /api/auth/logout` |
| **Profile & Goals** | `GET /api/profile`, `POST /api/profile`, `POST /api/profile/reset`, `POST /api/goals/regenerate`, `GET /api/recommendations` |
| **Roadmaps & Tasks** | `GET /api/roadmaps`, `GET /api/roadmaps/:id`, `POST /api/tasks/toggle` |
| **Opportunities** | `GET /api/opportunities`, `POST /api/opportunities/:id/bookmark` |
| **Mentors** | `GET /api/mentors`, `POST /api/mentors/book`, `POST /api/mentors/sessions/:id/reply` |
| **Dictionary & Q&A** | `GET /api/glossary`, `POST /api/glossary/lookup`, `GET /api/questions`, `POST /api/questions`, `POST /api/questions/:id/upvote`, `POST /api/questions/:id/answer` |
