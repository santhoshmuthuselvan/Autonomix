# Autonomix

Autonomix is an open-source project and task management platform built as a full-stack monorepo with a React + Vite frontend, a Next.js API backend, PostgreSQL schema migrations, and Supabase authentication with Row-Level Security (RLS).

## Features (MVP)

- **Authentication**: Register, sign in, and sign out via Supabase Auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/logout`) with protected frontend routes (`/projects`, `/projects/:id`).
- **Row-Level Security (RLS)**: PostgreSQL policies on `profiles`, `projects`, and `tasks` restrict reads and writes to the authenticated owner. All backend CRUD routes execute with the caller's JWT rather than a service-role key.
- **Projects CRUD**: Create, view, filter by status (`active`, `archived`, `completed`), edit, and delete projects.
- **Tasks CRUD**: Create, view, filter by status (`todo`, `in_progress`, `review`, `done`) and priority (`low`, `medium`, `high`, `urgent`), edit, quick-update status, set due dates, and delete tasks scoped to a project.
- **Accessible Responsive UI**: Semantic HTML, light/dark color-scheme support, keyboard focus indicators, inline validation, loading/empty/error states, and original Autonomix SVG branding.
- **Automated Tests & CI**: Zero-dependency `node:test` suite verifying structure, branding, RLS migration policies, CORS preflight, auth validation, and `401` enforcement across all protected routes. GitHub Actions CI runs on Node.js 20 and 22.

## Tech Stack

- **Frontend**: React 19, Vite 7, TypeScript 5.9, React Router 7, Axios, ESLint 9
- **Backend**: Next.js 16.5.3 (App Router, Turbopack), TypeScript 5
- **Database & Auth**: Supabase PostgreSQL + Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`)
- **Testing & Tooling**: Node.js built-in test runner (`node:test`), `concurrently`, npm lockfiles, GitHub Actions

## System Requirements

- **Node.js**: `>= 18.0.0` (CI tests on Node.js 20 and 22)
- **npm**: Included with Node.js
- **Supabase project**: Required to run authentication, projects, and tasks end-to-end. Builds and the current automated test suite run without live Supabase credentials.

## Getting Started

1. **Clone the repository**
   ```bash
   git clone https://github.com/santhoshmuthuselvan/Autonomix.git
   cd Autonomix
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```
   (Or run `npm ci` in root, `frontend/`, and `backend/` for reproducible lockfile installs.)

3. **Apply the Supabase database migration**
   See [supabase/README.md](supabase/README.md) for full instructions. In short, run `supabase/migrations/20261219000000_init_mvp.sql` against your Supabase project via the Supabase CLI (`supabase db push`) or the SQL Editor.

4. **Configure environment variables**
   ```bash
   cp frontend/.env.example frontend/.env
   cp backend/.env.example backend/.env
   ```

   ### Frontend (`frontend/.env`)
   | Variable | Description |
   | --- | --- |
   | `VITE_SUPABASE_URL` | Supabase project URL |
   | `VITE_SUPABASE_ANON_KEY` | Supabase anonymous (public) key |
   | `VITE_API_BASE_URL` | Backend API base URL (default: `http://localhost:4359/api`) |

   ### Backend (`backend/.env`)
   | Variable | Description |
   | --- | --- |
   | `SUPABASE_URL` | Supabase project URL |
   | `SUPABASE_ANON_KEY` | Supabase anonymous key (used for auth and RLS-scoped queries) |
   | `SUPABASE_SERVICE_ROLE_KEY` | Server-side admin key (keep strictly in `backend/`, never expose to clients) |
   | `NEXT_PUBLIC_FRONTEND_URL` | Allowed frontend origin for CORS (default: `http://localhost:8525`) |

5. **Run development servers**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:8525`
   - Backend API: `http://localhost:4359`

## API Endpoints

| Endpoint | Methods | Auth | Description |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Public | Health check (`status`, `service`, `timestamp`, `version`) |
| `/api/auth/register` | `POST` | Public | Register a new account (validates email & password length) |
| `/api/auth/login` | `POST` | Public | Sign in and receive a session token |
| `/api/auth/logout` | `POST` | Bearer token | Sign out current session |
| `/api/projects` | `GET`, `POST` | Bearer token | List (optional `?status=`) or create projects |
| `/api/projects/:id` | `GET`, `PATCH`, `DELETE` | Bearer token | Read, update, or delete an owned project |
| `/api/tasks` | `GET`, `POST` | Bearer token | List (optional `?project_id=&status=&priority=`) or create tasks |
| `/api/tasks/:id` | `GET`, `PATCH`, `DELETE` | Bearer token | Read, update, or delete a task in an owned project |

All new API endpoints respond to `OPTIONS` preflight requests using `NEXT_PUBLIC_FRONTEND_URL`.

## Build & Testing

```bash
# Lint frontend
cd frontend && npm run lint

# Typecheck backend
cd backend && npx tsc --noEmit

# Build frontend and backend
npm run build

# Run automated tests (requires builds above)
npm test
```

### Verification Scope & Limitations
- **Verified automatically (`npm test`)**: Required repository structure, removal of unused scaffold icons, Autonomix branding in `frontend/dist/index.html`, RLS policy presence in SQL migrations, CORS preflight headers, `400` validation on malformed auth payloads, and `401` rejection on all 11 unauthenticated protected routes.
- **Requires live Supabase instance**: End-to-end user sign-up/sign-in, cross-user RLS isolation tests against a live PostgreSQL database, and React interactive browser flows have not yet been executed in CI because no live Supabase credentials are configured in this workspace.

## Project Structure

```text
Autonomix/
├── .github/
│   ├── ISSUE_TEMPLATE/        # Bug report & feature request templates
│   ├── workflows/ci.yml       # GitHub Actions CI (lint, build, smoke tests)
│   └── PULL_REQUEST_TEMPLATE.md
├── backend/                   # Next.js 16 API backend (port 4359)
│   ├── lib/supabase/          # Anon, user-JWT (RLS), and admin client helpers
│   └── src/
│       ├── app/api/           # Auth, health, projects, and tasks route handlers
│       └── lib/               # HTTP/CORS helpers, auth guard, input validation
├── frontend/                  # React 19 + Vite 7 frontend (port 8525)
│   ├── public/autonomix.svg   # Autonomix logo mark
│   └── src/
│       ├── components/        # Layout and ProtectedRoute
│       ├── lib/               # Axios API client, Auth context, Supabase client
│       └── pages/             # AuthPage, ProjectsPage, ProjectDetailPage
├── shared/
│   ├── constants/index.ts     # Shared API path and enum constants
│   └── types/index.ts         # Shared TypeScript interfaces
├── supabase/
│   ├── migrations/            # PostgreSQL schema & RLS migration
│   └── README.md              # Migration and rollback guide
├── tests/
│   └── smoke.test.mjs         # Automated structure, RLS, CORS & API auth tests
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── SECURITY.md
└── package.json               # Root scripts (dev, build, test, install:all)
```

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md).

To report a security vulnerability privately, see [SECURITY.md](SECURITY.md).

## License

This project is licensed under the [MIT License](LICENSE) — Copyright (c) 2026 Santhosh Muthuselvan.
