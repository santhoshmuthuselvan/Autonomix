# Autonomix

**Enterprise-grade Autonomous Project Management Platform**

## Tech Stack

- **Frontend**: React + Vite + TypeScript
- **Backend**: Next.js + TypeScript (API Routes)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth

## Project Structure

```
autonomix/
├── frontend/          # React + Vite frontend (port 8525)
├── backend/           # Next.js API backend (port 4359)
├── shared/            # Shared types and constants
└── package.json       # Root monorepo scripts
```

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd autonomix
   ```

2. **Install dependencies**
   ```bash
   npm run install:all
   ```

3. **Set up environment variables**

   Frontend (`frontend/.env`):
   ```bash
   cp frontend/.env.example frontend/.env
   ```

   Backend (`backend/.env`):
   ```bash
   cp backend/.env.example backend/.env
   ```

   Update the `.env` files with your Supabase credentials.

4. **Run development servers**
   ```bash
   npm run dev
   ```

   This will start:
   - Frontend: http://localhost:8525
   - Backend: http://localhost:4359

### Individual Commands

```bash
# Run frontend only
npm run dev:frontend

# Run backend only
npm run dev:backend

# Build all
npm run build
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |

## Environment Variables

### Frontend
| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `VITE_API_BASE_URL` | Backend API base URL |

### Backend
| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key |
| `NEXT_PUBLIC_FRONTEND_URL` | Frontend URL for CORS |

## License

Private - All rights reserved
