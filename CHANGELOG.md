# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- MIT `LICENSE` file (`Copyright (c) 2026 Santhosh Muthuselvan`).
- Supabase PostgreSQL initial MVP migration (`supabase/migrations/20261219000000_init_mvp.sql`) creating `profiles`, `projects`, and `tasks` tables with indexes, `updated_at` triggers, new-user profile trigger, and strict Row-Level Security (RLS) policies.
- `supabase/README.md` with migration application instructions and rollback notes.
- Backend auth API routes (`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`) and protected REST CRUD routes for projects (`/api/projects`, `/api/projects/[id]`) and tasks (`/api/tasks`, `/api/tasks/[id]`).
- Backend request-scoped Supabase client (`createUserClient(accessToken)`) so every authenticated query executes under PostgreSQL RLS, plus input validation (`backend/src/lib/validation.ts`) and CORS/auth helpers (`backend/src/lib/http.ts`).
- Frontend authentication pages (`/login`, `/register`), protected routing, `ProjectsPage` (`/projects`), and `ProjectDetailPage` (`/projects/:id`) with status/priority filters, due dates, inline edit/delete, loading/empty/error states, and light/dark responsive CSS.
- Original Autonomix SVG logo mark (`frontend/public/autonomix.svg`).
- Automated `node:test` suite (`tests/smoke.test.mjs`) verifying structure, branding, RLS migration policies, CORS preflight, auth validation, and `401` enforcement across all protected routes.
- Community and governance documentation (`CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, `CHANGELOG.md`, `OSS_READINESS_REPORT.md`), GitHub templates, and GitHub Actions CI workflow (`.github/workflows/ci.yml`).

### Changed
- Rewrote `README.md` to document the implemented MVP, API endpoints, database setup, testing scope/limitations, and MIT license.
- Updated root `.gitignore` to ignore all `.env.*` variants except `.env.example`.

### Removed
- Unused Vite and React scaffold icons (`frontend/public/vite.svg`, `frontend/src/assets/react.svg`).

### Security
- Patched vulnerable transitive dependencies via `npm audit fix` across root, `frontend/`, and `backend/` (0 remaining vulnerabilities).
- Upgraded `next` and `eslint-config-next` in `backend/` from `16.1.1` to `16.5.3` and updated `typescript-eslint` in `frontend/`.
- Enforced JWT verification and RLS-scoped database clients on all project and task API endpoints.

## [0.1.0] - 2026-01-04

### Added
- Initial monorepo setup with `frontend/`, `backend/`, `shared/`, Supabase client stubs, `/api/health` route, and `.env.example` templates.
