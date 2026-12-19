# Autonomix — Open-Source Readiness Report

**Audit Date:** 2026-12-19  
**Repository URL:** `https://github.com/santhoshmuthuselvan/Autonomix.git`  
**Current Version:** `0.1.0` (recommended next version once licensed and approved: **`0.2.0`** — minor release for the new MVP features)

---

## A. Project Overview

- **Project Name:** Autonomix
- **Status:** Working **MVP implemented locally** (database schema + RLS migrations, auth & protected CRUD APIs, responsive React UI, automated tests, CI workflow, security hardening, and OSS docs).
- **License Status:** **MIT License** (`Copyright (c) 2026 Santhosh Muthuselvan`, personal project).
- **Git History:** 1 commit (`b4d175b`, dated 2026-01-04) on `main`. No new commits, tags, pushes, or releases have been created yet.

---

## B. MVP Summary

### 1. Database & Security (`supabase/`)
- `supabase/migrations/20261219000000_init_mvp.sql`: Creates `profiles`, `projects`, and `tasks` with foreign-key and status/priority indexes, `set_updated_at` triggers, `handle_new_user` trigger, and strict **Row-Level Security (RLS)** on all 3 tables using `(select auth.uid())`.
- `supabase/README.md`: Migration setup and rollback instructions.

### 2. Backend API (`backend/`)
- `backend/lib/supabase/client.ts`: Lazy `createAnonClient()`, `createUserClient(accessToken)` (enforces RLS with caller's JWT), and `createAdminClient()`.
- `backend/src/lib/validation.ts`: Pure validation helpers for email/password, UUIDs, ISO `YYYY-MM-DD` dates, project CRUD, and task CRUD.
- `backend/src/lib/http.ts`: CORS headers (`NEXT_PUBLIC_FRONTEND_URL`), `OPTIONS` preflight, JSON parsing, and `requireAuth()`.
- Routes:
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
  - `GET/POST /api/projects`, `GET/PATCH/DELETE /api/projects/[id]`
  - `GET/POST /api/tasks`, `GET/PATCH/DELETE /api/tasks/[id]`
  - Existing `GET /`, `GET /api/health`, `GET /[slug]` preserved.

### 3. Frontend UI (`frontend/`)
- Auth context (`frontend/src/lib/auth.tsx`), Axios Bearer interceptor (`frontend/src/lib/api.ts`), and `ProtectedRoute`.
- `AuthPage` (`/login`, `/register`): Sign in / create account with validation, loading, and error states.
- `ProjectsPage` (`/projects`): List, status filter, create, inline edit, and delete with confirmation.
- `ProjectDetailPage` (`/projects/:id`): Task list, status & priority filters, create/edit/delete tasks with due dates and quick status selector.
- Original Autonomix SVG mark (`frontend/public/autonomix.svg`), WCAG 2.2 AA contrast, semantic HTML, responsive layout, light/dark support, and `prefers-reduced-motion`.

---

## C. Security Findings

- **Secrets scan:** **0 exposed credentials, tokens, or private keys** in tracked files or commit `b4d175b`.
- **`.gitignore`:** Updated to ignore `.env` and `.env.*` while preserving `!.env.example`.
- **Dependency vulnerabilities (`npm audit --audit-level=low`):**
  - Root: 2 critical → **0 vulnerabilities**
  - `frontend/`: 24 (2 critical, 16 high) → **0 vulnerabilities**
  - `backend/`: 19 (2 critical, 12 high) → **0 vulnerabilities** (`next` upgraded `16.1.1` → `16.5.3`)
- **Authorization & RLS:** Every project and task endpoint requires a verified Bearer JWT (`requireAuth()`) and executes queries with the caller's JWT client so PostgreSQL RLS prevents cross-user data access. All 11 protected endpoints returned `401` when called without a token.

---

## D. Verification & Test Results

**Environment:** Node.js `v26.14.0`, npm `11.21.3` (macOS)

| Command | Result | Details |
| --- | --- | --- |
| `cd frontend && npm run lint` | **PASS** | `eslint .` exited 0 |
| `cd frontend && npm run build` | **PASS** | `tsc -b && vite build` (Vite 7.3.8, 335ms) |
| `cd backend && npx tsc --noEmit` | **PASS** | Strict TypeScript check exited 0 |
| `cd backend && npm run build` | **PASS** | `next build` (Next.js 16.5.3 Turbopack, 10 routes) |
| `npm test` (`node --test tests/*.test.mjs`) | **PASS** | **10/10 tests passed** in 318ms |
| `npm audit --audit-level=low` (root, `frontend/`, `backend/`) | **PASS** | `found 0 vulnerabilities` in all 3 packages |

### Limitations (Not Yet Tested Live)
- No live Supabase project or `.env` was configured in this workspace, so live user registration, login, project/task persistence, and cross-user RLS isolation queries against PostgreSQL have **not** been executed here.
- Interactive browser screenshots were not captured against a live backend+Supabase stack.
- GitHub Actions CI (`.github/workflows/ci.yml`) has not yet run on GitHub because changes have not been pushed.

---

## E. Release-Readiness Checklist

- [x] Security audit completed; 0 exposed secrets and 0 npm vulnerabilities
- [x] Supabase PostgreSQL migration & RLS policies authored
- [x] Auth, protected routes, Projects CRUD, and Tasks CRUD implemented
- [x] Original Autonomix branding applied; Vite/React scaffold icons removed
- [x] Linting, typecheck, production builds, and 10/10 automated tests passing
- [x] `README.md` and `CHANGELOG.md` updated accurately
- [x] **MIT `LICENSE` added** (`Copyright (c) 2026 Santhosh Muthuselvan`)
- [ ] **Push to `main`, verify CI, tag `v0.2.0`, and publish GitHub Release** *(when ready)*

---

## F. Codex for OSS Readiness Review

| Factor | Status | Evidence |
| --- | --- | --- |
| 1. Public repository accessibility | **Not Verified** | Live GitHub settings cannot be checked offline |
| 2. Primary or core maintainer status | **Verified** | Sole author (`santhoshmuthuselvan`) of commit `b4d175b` |
| 3. Genuine open-source licensing | **Verified** | MIT `LICENSE` (`Copyright (c) 2026 Santhosh Muthuselvan`) |
| 4. Ongoing development & maintenance | **Needs Improvement** | Still only 1 pushed commit (`b4d175b`); MVP changes are local and uncommitted |
| 5. Useful software functionality | **Verified (local)** | Full-stack auth, RLS schema, projects CRUD, tasks CRUD, and responsive UI implemented |
| 6. Documentation quality | **Verified** | Accurate `README.md`, `supabase/README.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md` |
| 7. Community usage & ecosystem relevance | **Not Verified** | No verified public users, stars, forks, or downloads |
| 8. Security & release readiness | **Verified** | 0 secrets, 0 npm vulnerabilities, 10/10 automated tests, CI configured |

### Recommended Next Steps
1. Push to `main`, verify GitHub Actions CI passes on Node 20 and 22, and tag `v0.2.0` when ready.
