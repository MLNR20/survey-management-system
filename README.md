# Survey Management System

PERN stack: PostgreSQL, Express, React, Node.js, with Prisma as the ORM.

- `client/` — React + TypeScript (Vite), dev server on http://localhost:5173, proxies `/api` to the server
- `server/` — Express + TypeScript, Prisma 7 (`@prisma/adapter-pg`), API on http://localhost:4000

## Server architecture

Dependencies point inward: `presentation → application → domain`, and `infrastructure` implements domain interfaces.

```
server/src/
  domain/          entities, repository interfaces (ports), domain errors — no framework imports
  application/     use cases (one class per action), depend only on domain
  infrastructure/  Prisma client, repository implementations, env config
  presentation/    Express app, routes, controllers, zod request schemas, error handler
  container.ts     composition root: wires implementations into use cases and controllers
  index.ts         entry point
```

To add a feature: define the entity and repository port in `domain/`, write use cases in `application/`, implement the port in `infrastructure/repositories/`, then add a controller and routes in `presentation/http/` and wire it in `container.ts`.

## Pagination and search

`GET /api/pages/:model` returns one page of `customers`, `questions`, `surveys` or `roles`:

```
GET /api/pages/customers?search=ada&sort=lastName&order=desc&page=2&pageSize=25
-> { "items": [...], "page": 2, "pageSize": 25, "total": 40, "totalPages": 2 }
```

`page` defaults to 1, `pageSize` to 10 (at most 100). A search ignores case, and every word must match one of the model's text columns. `sort` names one of the model's sortable columns and `order` is `asc` (default) or `desc`. The tables in the client use this endpoint. To page another model, register a `PrismaPageRepository` for it in `server/src/container.ts`.

## Audit log

Every `POST`, `PUT`, `PATCH` and `DELETE` under `/api` adds a row to the `AuditLog` table: the method, path and body as JSON, the response status code, the user id and the date. Values under keys such as `password` or `refreshToken` are stored as `[redacted]`. Reads are not recorded, nor are requests turned away by the overall rate limit.

The user id comes from the request's access token, so it is empty when nobody is signed in.

The access token lasts `ACCESS_TOKEN_TTL_SECONDS` (15 minutes by default). The client refreshes it shortly before then, on the next request. Once the refresh token is no longer accepted (`REFRESH_TOKEN_TTL_DAYS` without use, 7 by default), the client returns to the sign-in page.

## Rate limiting

Limits are per client IP and answer `429` with `{ "error": "..." }`. They are set in `server/src/presentation/http/middleware/rate-limit.ts`.

| Scope | Limit |
| --- | --- |
| All `/api` routes except `/api/health` | 100 requests per minute |
| `POST /api/auth/login` | 5 failed attempts per 15 minutes |
| `POST /api/auth/register` | 5 attempts per hour |

Counters are held in memory: they reset on restart and are not shared between server instances. Behind a reverse proxy, set `TRUST_PROXY_HOPS` in `server/.env`, otherwise all clients share the proxy's limit.

## Setup

1. Have a PostgreSQL database available and set `DATABASE_URL` in `server/.env` (see `server/.env.example`).
2. Install and migrate:

   ```powershell
   cd server
   npm install
   npx prisma migrate dev --name init
   cd ../client
   npm install
   ```

3. Run both (separate terminals):

   ```powershell
   cd server; npm run dev
   cd client; npm run dev
   ```

The home page shows the API/database health from `GET /api/health`.
