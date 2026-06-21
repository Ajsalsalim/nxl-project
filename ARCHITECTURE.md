# Architecture Decisions

## Why Express.js

Express is the right choice here: it's minimal, battle-tested, and its middleware model maps cleanly to the request pipeline (auth → validation → handler → error). Alternatives like Fastify would save some boilerplate but add friction for an interview-demo context where Express conventions are immediately familiar. NestJS would over-engineer a project this size with its decorator-heavy DI system. Express keeps the codebase readable without sacrificing anything meaningful at this scale.

## Database Schema Decisions

The schema is deliberately simple. `users` and `orders` are separate tables — no premature normalization (e.g., no customer table) since the spec treats `customer_name` as a string property of an order, not a first-class entity.

Three indexes cover the primary access patterns:
- `idx_orders_status` — status filter queries hit this in O(log n)
- `idx_orders_created_at DESC` — the default sort for listing orders
- `idx_orders_customer_name` — ILIKE search benefits from this (though ILIKE with leading wildcards still requires a seq scan; a trigram index would improve that at the cost of complexity)

`amount_usd` and `currency_rate` are nullable so a currency API failure never blocks order creation.

## WebSocket: Socket.IO vs raw `ws`

Socket.IO wins here for three reasons: automatic reconnection with backoff, namespace support (`/orders` isolates order events cleanly), and transparent CORS handling. The raw `ws` library would require manually implementing all of this. The tradeoff is a larger client bundle, which is acceptable given the app's scope. In a high-scale production system you'd evaluate moving to a dedicated pub/sub layer (Redis + ws) if horizontal scaling becomes a concern.

## External API Design

The currency service wraps `open.er-api.com` with an in-memory cache (10 min TTL). This avoids hammering the free-tier API and keeps order creation latency low. On cache miss, a fresh fetch blocks the request for ~200ms — acceptable. On API failure, `amount_usd` and `currency_rate` are stored as null and a warning is logged; order creation proceeds. This is the right tradeoff: currency display is informational, not transactional.

## Frontend State Management

TanStack Query v5 handles all server state. It provides caching, background refetching, and mutation lifecycle management without a custom reducer. Auth state lives in React Context (simple enough to not need Zustand) backed by `localStorage`. WebSocket events invalidate the relevant query cache keys, which triggers a background refetch and keeps the UI consistent without manual state merging.
