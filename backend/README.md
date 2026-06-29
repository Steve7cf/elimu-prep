# Elimu Prep 📚

> AI-powered exam preparation platform for East African university students.

Upload past papers → get AI-generated quizzes → track your weak areas → ace your exams.

Built with the MERN stack. Designed first for KIUT, scalable across East Africa.

---

## The problem

Students at universities across Tanzania (and East Africa broadly) struggle with three things:

1. **Past papers are scattered** — no central, organized repository by course or topic
2. **No structured self-testing** — reading notes ≠ exam readiness
3. **No feedback loop** — students don't know which topics they're weak on until the exam

Elimu Prep solves all three.

---

## Features

### For students

- Upload or browse past papers (PDF)
- Take AI-generated, timed quizzes per course/topic
- See analytics: score trends, weak topics, time-per-question
- Leaderboards and streaks for motivation
- Review incorrect answers with AI explanations

### For instructors

- Create and manage question banks manually
- Approve AI-generated questions before they go live
- Assign quizzes to student groups
- View per-student and per-cohort analytics

### For admins

- User management (students, instructors)
- Institution-level analytics
- Audit logs
- Subscription/tier management

---

## Tech stack

| Layer        | Technology                                                |
| ------------ | --------------------------------------------------------- |
| Frontend     | React 18 + Vite, React Router, Tailwind CSS, Recharts     |
| Backend      | Node.js, Express, TypeScript                              |
| Database     | MongoDB Atlas (Mongoose)                                  |
| Cache        | Redis (sessions, rate limiting)                           |
| AI           | Claude API (question generation from PDF)                 |
| File storage | Cloudinary (PDFs, images)                                 |
| Auth         | JWT + refresh tokens, RBAC (student / instructor / admin) |
| Email        | Nodemailer                                                |
| Deployment   | Render (backend), Vercel (frontend)                       |
| CI/CD        | GitHub Actions                                            |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                    Client layer                      │
│   Student dashboard │ Instructor panel │ Admin panel │
│              React + Vite (per role)                 │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS / REST
┌────────────────────▼────────────────────────────────┐
│                   API gateway                        │
│          Express · Auth · Rate limit · CORS          │
├──────────┬──────────┬───────────┬──────────┬────────┤
│   Auth   │   Quiz   │ AI gen.  │Analytics │ Notif. │
│ service  │ service  │ service  │ service  │service │
└──────────┴──────────┴──────────┴──────────┴────────┘
                     │
┌────────────────────▼────────────────────────────────┐
│                   Data & infra                       │
│  MongoDB Atlas │ Redis │ Claude API │ Cloudinary     │
│                     Nodemailer                       │
└─────────────────────────────────────────────────────┘
```

---

## Project structure

```
elimu-prep/
├── backend/
│   ├── src/
│   │   ├── config/          # DB, Redis, env
│   │   ├── controllers/     # Route handlers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── middleware/       # Auth, error, rate-limit
│   │   ├── utils/           # Helpers, AI client
│   │   └── index.ts         # Entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared UI components
│   │   ├── pages/           # Route-level pages
│   │   ├── hooks/           # Custom hooks
│   │   ├── context/         # Auth context
│   │   ├── services/        # API calls (axios)
│   │   └── main.tsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.ts
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
└── README.md
```

---

## MongoDB schemas (core)

**User** — `role: student | instructor | admin`, `institution`, `enrolledCourses[]`

**Course** — `name`, `institution`, `instructors[]`, `questionBank[]`

**Question** — `course`, `topic`, `text`, `options[4]`, `correctIndex`, `explanation`, `source: ai | manual`, `approved: boolean`

**QuizSession** — `student`, `course`, `questions[]`, `answers[]`, `score`, `duration`, `completedAt`

**PastPaper** — `course`, `year`, `uploadedBy`, `cloudinaryUrl`, `processingStatus`

---

## Getting started

### Prerequisites

- Node.js 20+
- pnpm
- MongoDB Atlas account (free tier works)
- Redis (local or Upstash free tier)
- Cloudinary account (free tier)
- Anthropic API key

### 1. Clone

```bash
git clone git@github.com-ice7cf:ice7cf/elimu-prep.git
cd elimu-prep
```

### 2. Backend setup

```bash
cd backend
pnpm install
cp .env.example .env
# Fill in your .env values (see below)
pnpm dev
```

### 3. Frontend setup

```bash
cd frontend
pnpm install
cp .env.example .env
pnpm dev
```

### Environment variables

**backend/.env**

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb+srv://...
REDIS_URL=redis://localhost:6379

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

ANTHROPIC_API_KEY=sk-ant-...

CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=...
EMAIL_PASS=...

CLIENT_URL=http://localhost:5173
```

**frontend/.env**

```env
VITE_API_URL=http://localhost:5000/api
```

---

## API overview

| Method | Endpoint                   | Description                           |
| ------ | -------------------------- | ------------------------------------- |
| POST   | `/api/auth/register`       | Register new user                     |
| POST   | `/api/auth/login`          | Login, returns JWT pair               |
| POST   | `/api/auth/refresh`        | Refresh access token                  |
| GET    | `/api/courses`             | List courses                          |
| POST   | `/api/papers/upload`       | Upload past paper (PDF)               |
| POST   | `/api/papers/:id/generate` | Trigger AI question generation        |
| GET    | `/api/questions`           | Browse question bank                  |
| POST   | `/api/quiz/start`          | Start a timed quiz session            |
| POST   | `/api/quiz/:id/submit`     | Submit answers, get score             |
| GET    | `/api/analytics/me`        | Student's score history + weak topics |
| GET    | `/api/analytics/cohort`    | Instructor cohort view                |

---

## AI question generation flow

```
Student/instructor uploads PDF (past paper)
        ↓
Cloudinary stores the file
        ↓
Backend extracts text (pdf-parse)
        ↓
Chunked text sent to Claude API
        ↓
Claude returns structured JSON:
  { question, options[4], correctIndex, explanation, topic }
        ↓
Questions stored with approved: false
        ↓
Instructor reviews and approves
        ↓
Questions enter the live question bank
```

---

## Roadmap

**v1 — MVP**

- [ ] Auth (register / login / roles)
- [ ] PDF upload + AI question generation
- [ ] Quiz sessions (timed, scored)
- [ ] Basic analytics dashboard
- [ ] Instructor question approval flow

**v2**

- [ ] Leaderboards and streaks
- [ ] Course enrollment system
- [ ] Email notifications (quiz reminders, score reports)
- [ ] Admin panel

**v3**

- [ ] Mobile-responsive PWA
- [ ] Offline quiz mode
- [ ] M-Pesa / Tigo Pesa payment integration (premium tier)
- [ ] Multi-institution support

---

## License

MIT © 2025 Stephano Mwita Chacha

---

## Author

**Steve Chacha** — Computer Lab Technician & BCS final year student at Kampala International University Tanzania (KIUT), Dar es Salaam.

GitHub: [@ice7cf](https://github.com/ice7cf)
