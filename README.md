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

## Authentication

Every `/api` route needs `Authorization: Bearer <access token>` and answers `401` without it, except `/api/health`, the answer-link routes under `/api/public`, and the routes under `/api/auth` used to register, sign in, refresh and sign out. Anyone who can reach the server can still register, and every signed-in user can do everything: roles are not enforced.

## Answering surveys

Each survey has an answer link, `/?survey=<publicId>`, shown as **Open** and **Copy link** on the Surveys page. Anyone with the link can answer without signing in while the survey is active. The link uses these routes, the only survey routes that need no sign-in:

- `GET /api/public/surveys/:publicId` returns the title, subheader and active questions.
- `POST /api/public/surveys/:publicId/responses` takes `{ "answers": [{ "questionId": 7, "value": "Yes" }] }` and answers `201`. A value is `1` to `5`, `Yes` or `No`, the text of a choice, or free text, depending on the question's category.

Responses are anonymous: they are not linked to a patient, and the audit log records that one was sent but not the answers.

## Exporting responses

**Export CSV** on the Surveys page downloads a survey's responses: one row per response and one column per question that has not been deleted. It uses `GET /api/surveys/:id/export`, which needs sign-in. An answer that a spreadsheet would run as a formula (starting with `=`, `+`, `-` or `@`) is prefixed with `'`.

## Email

When a response is submitted, every active user gets an email naming the survey, with a link to the app (`CLIENT_ORIGIN`). Answers are not included. It is sent after the person answering has had their reply, and a failure is only reported to the server console.

Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `EMAIL_FROM` in `server/.env` (see `server/.env.example`). While `SMTP_HOST` is blank, emails are printed to the server console instead of sent.

## Question analytics

`GET /api/analytics/questions` breaks down the answers to every question that has not been deleted, with totals per category:

```
GET /api/analytics/questions
-> { "questionCount": 1, "answerCount": 4,
     "categories": [{ "category": "YES_NO", "questionCount": 1, "answerCount": 4 }, ...],
     "questions": [{ "id": 7, "surveyId": 2, "surveyTitle": "Onboarding", "title": "Was it clear?",
                     "category": "YES_NO", "required": true, "isActive": true, "answerCount": 4,
                     "breakdown": [{ "value": "Yes", "count": 3, "percentage": 75 },
                                   { "value": "No", "count": 1, "percentage": 25 }],
                     "unmatchedCount": 0, "average": null }] }
```

`breakdown` lists every possible answer: `1` to `5` for a Likert scale (which also gets an `average`), `Yes` and `No`, or the question's choices. Free-text answers are only counted, never returned. A yes/no answer may be stored as `yes`, `no`, `true` or `false` in any case. Answers that match nothing, such as a choice that was edited afterwards, are counted in `unmatchedCount`.

The **Analytics** page in the client draws these figures with [Chart.js](https://www.chartjs.org/): one card per question, grouped by survey.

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
| `POST /api/public/surveys/:publicId/responses` | 30 per 10 minutes |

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
