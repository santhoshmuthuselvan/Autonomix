# Contributing to Autonomix

Thank you for your interest in contributing to **Autonomix**! This guide covers how to set up the repository, make changes, and submit pull requests.

## Ways to Contribute

- **Report bugs** using the Bug Report issue template.
- **Suggest features or improvements** using the Feature Request issue template.
- **Improve documentation** (setup guides, API notes, inline comments).
- **Submit code changes** via pull requests for existing issues or agreed-upon improvements.

## Local Setup

1. Fork the repository on GitHub and clone your fork:
   ```bash
   git clone https://github.com/<your-username>/Autonomix.git
   cd Autonomix
   ```
2. Ensure you have **Node.js >= 18.0.0** and **npm** installed.
3. Install dependencies across the root workspace, frontend, and backend:
   ```bash
   npm run install:all
   ```
4. Copy the example environment files and fill in your local Supabase credentials if working on Supabase-backed features:
   ```bash
   cp frontend/.env.example frontend/.env
   cp backend/.env.example backend/.env
   ```
   Never commit `.env` files or real credentials.
5. Start the development servers:
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:8525`
   - Backend API: `http://localhost:4359`

## Development Workflow

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feat/short-description
   ```
2. Keep changes focused and minimal. Follow the existing TypeScript, React, and Next.js conventions in the repository.
3. Before opening a pull request, run the available checks:
   ```bash
   cd frontend && npm run lint && npm run build
   cd ../backend && npm run build
   cd .. && npm test
   ```
4. Write clear commit messages describing **what** changed and **why**.
5. Push your branch and open a pull request against `main` using the PR template.

## Code Style & Guidelines

- **TypeScript**: Keep strict mode passing in both `frontend/` and `backend/`.
- **Secrets**: Never commit API keys, tokens, `.env` files, or private URLs.
- **Shared types**: Put interfaces and constants shared between frontend and backend in `shared/`.
- **Minimal dependencies**: Prefer standard library and existing dependencies before adding new packages.

## Code of Conduct

All contributors are expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
