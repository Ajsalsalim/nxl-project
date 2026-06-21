# Order Management Dashboard

A real-time order management system built with Node.js, Next.js, PostgreSQL, and WebSockets.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js, Express.js |
| Auth | JWT, bcrypt |
| Validation | Zod |
| Database | PostgreSQL 15 + node-postgres |
| Migrations | node-pg-migrate |
| WebSocket | Socket.IO |
| Frontend | React, Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| State | TanStack Query v5 |
| Container | Docker + Docker Compose |

## Prerequisites

- Node.js 20+
- PostgreSQL 15+ (local setup) or Docker (recommended)
- npm

## Quick Start with Docker

```bash
# 1. Clone and copy env
cp .env.example .env

# 2. Start all services
docker-compose up --build

# App:     http://localhost:3000
# API:     http://localhost:4000
# Docs:    http://localhost:4000/api/docs
```

Default credentials: `admin@example.com` / `admin123`

## Local Setup (without Docker)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL to your local Postgres

npm install
npm run migrate       # Run migrations
npm run seed          # Seed admin user + sample orders
npm run dev           # Start on port 4000
```

### Frontend

```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local if needed

npm install
npm run dev           # Start on port 3000
```

## Migrations and Seed

```bash
# Run pending migrations
cd backend && npm run migrate

# Rollback one migration
cd backend && npm run migrate:down

# Seed database (idempotent — safe to re-run)
cd backend && npm run seed
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/login | No | Login, returns JWT |
| GET | /api/orders | Yes | List orders (filter, search, paginate) |
| POST | /api/orders | Yes | Create order |
| GET | /api/orders/stats | Yes | Dashboard counts by status |
| GET | /api/orders/:id | Yes | Get order detail |
| PATCH | /api/orders/:id/status | Yes | Update order status |
| GET | /api/docs | No | Swagger UI |
| GET | /health | No | Health check |

**Query params for GET /api/orders:**
- `status` — filter: Pending | Processing | Completed | Cancelled
- `search` — customer name substring match
- `page` — page number (default: 1)
- `limit` — results per page (default: 10, max: 100)

## WebSocket Events

Connect to: `ws://localhost:4000/orders` (Socket.IO namespace)

| Event | Direction | Payload |
|-------|-----------|---------|
| `order:status_updated` | Server → Client | `{ orderId, newStatus, updatedAt }` |

Example payload:
```json
{
  "orderId": 1,
  "newStatus": "Processing",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 4000 | Server port |
| DATABASE_URL | — | PostgreSQL connection string |
| JWT_SECRET | — | Secret key for JWT signing |
| JWT_EXPIRES_IN | 24h | Token expiry |
| NODE_ENV | development | Environment |
| FRONTEND_URL | http://localhost:3000 | CORS origin |

### Frontend (`frontend/.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| NEXT_PUBLIC_API_URL | http://localhost:4000 | Backend API URL |
| NEXT_PUBLIC_WS_URL | http://localhost:4000 | WebSocket server URL |

## Folder Structure

```
root/
├── backend/
│   ├── src/
│   │   ├── config/         # DB, logger, swagger, seed
│   │   ├── middleware/      # auth, errorHandler, asyncHandler
│   │   ├── modules/
│   │   │   ├── auth/       # login route, controller, service
│   │   │   └── orders/     # routes, controller, service, repository
│   │   ├── websocket/      # Socket.IO setup
│   │   ├── external/       # ExchangeRate-API integration
│   │   └── app.js
│   ├── migrations/
│   └── Dockerfile
├── frontend/
│   ├── app/                # Next.js App Router pages
│   ├── components/         # Reusable UI components
│   ├── hooks/              # useAuth, useOrders, useWebSocket
│   ├── lib/                # api client, types, auth helpers
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```
