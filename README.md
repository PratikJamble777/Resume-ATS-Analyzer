# AI Resume Analyzer

A full-stack SaaS application that scores resumes with transparent, deterministic ATS rules—no OpenAI, Gemini, Claude, or paid AI API. It parses PDF, DOCX, and TXT files, evaluates twelve weighted dimensions, cross-checks listed skills against project evidence, compares resumes with job descriptions, and exports a PDF report.

## What is included

- React + Vite dashboard with Tailwind CSS, Framer Motion, and Recharts
- Express REST API with rate limits and secure headers
- MySQL persistence through Prisma
- In-memory Multer uploads (resume files are not written to disk)
- PDF and DOCX text extraction with `pdf-parse` and `mammoth`
- Custom 100-point ATS engine with explicit evidence and recommendations
- Rule-based job-role suggestions ranked from detected resume skills
- Downloadable PDFKit report with no sign-in or resume retention
- Persistent Light, Dark, and System color themes
- Docker Compose for local MySQL, Render blueprint, and Vercel config

## Scoring model

| Dimension | Points |
|---|---:|
| Contact information | 5 |
| Resume structure | 10 |
| Professional summary | 10 |
| Skills | 10 |
| Education | 10 |
| Experience | 15 |
| Projects | 15 |
| Certifications | 5 |
| Action verbs | 5 |
| Readability | 5 |
| Skill/project alignment | 5 |
| Job description match | 5 |

Every category returns its score, evidence, and a plain-language explanation. Job matching extracts a curated technical vocabulary plus meaningful responsibility terms. Recommendations are generated from failed rules, never from a generative model.

## Local setup

Requirements: Node.js 20+, npm 10+, Docker Desktop (or an existing MySQL 8 database).

```bash
cp .env.example .env
docker compose up -d
npm install
npm run db:push -w apps/api
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` in place of `cp`. The web app runs at `http://localhost:5173`; the API runs at `http://localhost:4000`.

Keep the `npm run dev` terminal open: it starts both services. Starting only `apps/web` displays the interface, but uploads and account requests cannot reach the API.

The sample Docker database URL is:

```env
DATABASE_URL="mysql://root:local_password@localhost:3306/resume_analyzer"
```

Generate a long random `JWT_SECRET` before sharing or deploying the app.

## REST API

| Method | Route | Purpose |
|---|---|---|
| POST | `/api/analyses/guest` | Analyze without an account or persistence |
| POST | `/api/analyses/guest/report` | Export a guest analysis as PDF |

Analysis uploads use `multipart/form-data` with `resume` and optional `jobDescription` fields. Accepted resume types are PDF, DOCX, and TXT up to 5 MB.

Run `npm run verify:local -w apps/api` to verify API health, MySQL connectivity, guest upload analysis, and guest PDF export in one disposable smoke test.

## Testing and production build

```bash
npm test
npm run build
```

## Deployment

### Database

Provision a MySQL 8 database (Aiven, Railway, Clever Cloud, or another provider with a free allowance), copy its connection string into `DATABASE_URL`, then run:

```bash
npm run db:deploy -w apps/api
```

For the first production schema when no migration exists, run `npm run db:push -w apps/api`, or create and commit a migration locally with `npm run db:migrate -w apps/api`.

### Backend on Render

Create a Blueprint from `render.yaml`, then set `DATABASE_URL` and `CLIENT_URL` (the deployed Vercel origin). The blueprint generates `JWT_SECRET` automatically. Free-service availability and limits depend on Render's current offering.

### Frontend on Vercel

Import the repository, set the root directory to `apps/web`, and add:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

Deploy, then update the backend's `CLIENT_URL` to the exact Vercel origin. Multiple allowed origins may be comma-separated.

## Privacy and production notes

- Uploaded files stay in memory and are discarded after parsing; extracted text and results are saved so history and reports work.
- Add a retention/deletion policy and privacy notice before accepting real applicant data.
- For higher traffic, add email verification, password reset, refresh-token rotation, object storage only if original-file retention is required, structured logging, and a Redis-backed rate limiter.
- Scoring is an advisory quality audit. It does not reproduce any one employer's proprietary ATS and should not be used to make hiring decisions.
