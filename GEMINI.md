# GEMINI.md — Politikai Platform Agent Configuration

## Project Overview

**Name:** Politikai Platform (Political Platform)
**Purpose:** A bilingual (Hungarian/English) political transparency web application for Hungarian citizens.
Users can follow politicians, track their promises, vote on whether promises were kept,
share opinions on news, and participate in community moderation.

**Stage:** Greenfield — full-stack scaffold required. (Baseline year: 2026)

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Frontend | Angular | 17+ |
| UI Library | Tailwind CSS | latest |
| Backend | FastAPI | 0.110+ |
| ORM | SQLAlchemy | 2.0+ (async) |
| Database | PostgreSQL | 16+ |
| Auth | JWT (python-jose) + bcrypt | — |
| Migrations | Alembic | — |
| Cache & Rankings | Redis | 7+ |
| Payments (future) | Stripe | — |

---

## Project Structure

```
politikai-platform/
├── frontend/                        # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/                # Auth, interceptors, guards
│   │   │   ├── shared/              # Reusable components, pipes, directives
│   │   │   ├── features/
│   │   │   │   ├── politicians/     # Politician profiles, promises & social stats
│   │   │   │   ├── parties/         # Party profiles & member lists
│   │   │   │   ├── votes/           # Voting on promises
│   │   │   │   ├── news/            # News articles & comments
│   │   │   │   ├── opinions/        # User opinion posts
│   │   │   │   ├── social/          # Follow system, like/dislike, popularity feeds
│   │   │   │   ├── leaderboard/     # Most/least popular politicians
│   │   │   │   ├── moderator/       # Moderator dashboard
│   │   │   │   ├── admin/           # Admin panel
│   │   │   │   └── settings/        # Account/Profile settings
│   │   │   ├── i18n/                # Translation files (hu, en)
│   │   │   └── app.routes.ts
│   │   ├── assets/
│   │   └── environments/
│   └── package.json
│
├── backend/                         # FastAPI application
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── routes/          # One file per domain
│   │   │       └── deps.py          # Shared dependencies (auth, db)
│   │   ├── core/
│   │   │   ├── config.py            # Settings (pydantic-settings)
│   │   │   ├── security.py          # JWT, password hashing
│   │   │   └── database.py          # Async SQLAlchemy engine
│   │   ├── models/                  # SQLAlchemy ORM models
│   │   ├── schemas/                 # Pydantic request/response schemas
│   │   ├── services/                # Business logic layer
│   │   ├── crud/                    # DB operations
│   │   └── main.py
│   ├── alembic/                     # DB migrations
│   ├── tests/
│   └── requirements.txt
│
├── docker-compose.yml               # PostgreSQL + pgAdmin + backend + frontend
├── .env.example
├── GEMINI.md
└── AGENTS.md
```

---

## Domain Model

### User Roles
```
ADMIN         → Full access, manages moderators globally, can CRUD all content (news, opinions, promises, politicians, parties)
MODERATOR     → Can manage promises, start votes, delete comments, write/edit news, manage opinions, link users to politicians
POLITICIAN    → Verified political actor account (can post, reply, view own stats)
USER          → Can vote, comment, share opinions, follow, like/dislike (requires registration)
GUEST         → Public access (no registration or login required). Can view all pages, politicians, promises, and news. CANNOT write comments, vote, react, follow, or share opinions.
```

### Core Entities
```
User              id, username, email, password_hash, role, is_active, language_pref,
                  avatar_url, bio, created_at
Politician        id, name, photo_url, bio_hu, bio_en, is_active,
                  affiliation_type(INDEPENDENT/PARTY_MEMBER),
                  party_id (FK → Party, nullable — null when INDEPENDENT),
                  verified_user_id (FK → User, nullable — for when politician joins platform),
                  popularity_score, follower_count, like_count, dislike_count,
                  slug, created_at, updated_at
Party             id, name_hu, name_en, abbreviation, logo_url, color_hex,
                  description_hu, description_en, founded_year, is_active,
                  website_url, slug, created_at, updated_at
Promise           id, politician_id, title_hu, title_en, description_hu, description_en,
                  category, status(PENDING/COMPLETED/FAILED/ACTIVE), created_at, updated_at
PromiseVote       id, promise_id, user_id, vote(KEPT/BROKEN/PARTIAL), created_at
VoteSession       id, promise_id, started_by, is_active, result, started_at, ended_at
NewsArticle       id, title_hu, title_en, content_hu, content_en, author_id,
                  external_url (nullable), type(ORIGINAL/LINKED),
                  is_published, views, created_at, updated_at
Comment           id, user_id, target_type(NEWS/OPINION/PROMISE), target_id,
                  content, is_deleted, deleted_by, created_at
Opinion           id, user_id, title, content, likes, created_at
ModeratorVote     id, target_moderator_id, initiated_by, status, votes_for,
                  votes_against, resolved_at
Donation          id, user_id, amount, currency, stripe_payment_id, status, created_at

# ── Social Layer ─────────────────────────────────────────────────────────────

PoliticianReaction  id, politician_id, user_id, reaction(LIKE/DISLIKE),
                    created_at, updated_at
                    UNIQUE(politician_id, user_id) — one reaction per user per politician
                    User can change reaction at any time (UPDATE, not new INSERT)

Follow              id, follower_id (FK → User), politician_id (FK → Politician),
                    created_at
                    UNIQUE(follower_id, politician_id) — one follow relationship per pair

PopularitySnapshot  id, politician_id, popularity_score, like_count, dislike_count,
                    follower_count, promise_kept_count, promise_broken_count,
                    snapshot_date (DATE)
                    — Daily historical snapshot for trend graphs
```

---

## API Design Rules

- All endpoints are prefixed with `/api/v1/`
- Use plural nouns: `/politicians`, `/promises`, `/votes`
- Auth endpoints: `/auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`
- Admin endpoints: `/admin/users`, `/admin/moderators`
- Moderator endpoints: `/mod/votes`, `/mod/comments`, `/mod/news`
- User endpoints: `/users/me`, `/users/me/settings`, `/users/me/avatar`
- HTTP verbs: GET (read), POST (create), PUT (full update), PATCH (partial update), DELETE
- All list endpoints support pagination: `?page=1&limit=20`
- All list endpoints support language filter: `?lang=hu` or `?lang=en`
- Return consistent JSON: `{ "data": ..., "meta": { "total": 0, "page": 1 }, "message": "" }`
- Error responses: `{ "detail": "Error message", "code": "ERROR_CODE" }`
- HTTP status codes must be semantically correct (200, 201, 204, 400, 401, 403, 404, 422, 500)

---

## Social System Rules

### Follow System
- One-directional follow (User → Politician), like Twitter/Instagram
- A user can follow or unfollow a politician at any time
- `Politician.follower_count` is a **denormalized counter** — increment/decrement on follow/unfollow
- Also cache in Redis: `follows:{politician_id}` → set of user_ids (for fast membership checks)
- Endpoints:
  - `POST /politicians/{id}/follow` — follow
  - `DELETE /politicians/{id}/follow` — unfollow
  - `GET /politicians/{id}/followers?page=1&limit=20` — list followers
  - `GET /users/me/following` — list politicians the current user follows

### Like / Dislike System
- One reaction per user per politician (LIKE or DISLIKE), changeable at any time
- Changing from LIKE → DISLIKE: decrements like_count, increments dislike_count in one transaction
- Removing a reaction: decrements the appropriate counter
- `Politician.like_count` and `Politician.dislike_count` are denormalized counters
- Also cache current user's reaction in Redis: `reaction:{user_id}:{politician_id}` → `LIKE|DISLIKE|null`
- Endpoints:
  - `POST /politicians/{id}/react` — body: `{ "reaction": "LIKE" | "DISLIKE" }`
  - `DELETE /politicians/{id}/react` — remove reaction
  - `GET /politicians/{id}/reaction` — get current user's reaction (authenticated)

### Popularity Score Formula
The `popularity_score` is a **computed float** recalculated every hour by a background task.

```
popularity_score = (
    (like_count * 2)
  - (dislike_count * 1.5)
  + (follower_count * 1)
  + (promise_kept_count * 5)
  - (promise_broken_count * 3)
  + (recent_activity_bonus)   # +0.1 per interaction in last 7 days, max 20
) / normalization_factor
```

- Score range: normalized to 0–100
- Stored on `Politician.popularity_score` (float)
- Recalculated by a FastAPI `BackgroundTask` or APScheduler job every hour
- Daily snapshot saved to `PopularitySnapshot` for trend graphs
- Redis key: `popularity:ranking` → sorted set (ZSET) of politician_ids by score

### Popularity Feeds & Leaderboards
- `GET /leaderboard/most-popular?limit=10` — top politicians by popularity_score
- `GET /leaderboard/least-popular?limit=10` — bottom politicians by popularity_score
- `GET /leaderboard/most-liked?limit=10` — top by like_count
- `GET /leaderboard/most-disliked?limit=10` — top by dislike_count
- `GET /leaderboard/most-followed?limit=10` — top by follower_count
- `GET /leaderboard/trending?limit=10` — biggest score increase in last 24 hours
- `GET /leaderboard/falling?limit=10` — biggest score decrease in last 24 hours
- `GET /politicians/{id}/popularity-history?days=30` — trend graph data from PopularitySnapshot
- All leaderboard endpoints are cached in Redis with 5-minute TTL
- Cache keys: `leaderboard:most-popular`, `leaderboard:trending`, etc.

### Politician Verified Account
- A politician can claim their profile by requesting verification through ADMIN
- ADMIN links a `User` account to a `Politician` record via `Politician.verified_user_id`
- Verified politicians get a `POLITICIAN` role on their User account
- Verified politicians can: post replies to opinions about them, view their own stats dashboard
- A verified badge is displayed on their profile and in all leaderboards
- Verified politicians CANNOT: delete comments, start votes, or perform moderator actions
- MODERATOR/ADMIN can link a REGISTERED USER to a POLITICIAN via the Moderator/Admin Panel

### What to Show on a Politician Profile Card
```
[Photo] [Verified Badge?]
Name
[Party Logo] Party Name  — or —  Független (Independent)
Popularity Score: 78.4 / 100   ▲ +2.1 (24h)
👍 12,400   👎 3,200   👥 45,600 followers
[Follow Button]  [👍 Like]  [👎 Dislike]
Promises: 12 kept / 5 broken / 3 pending
```

- If `affiliation_type` is `PARTY_MEMBER`: show party logo + party name, clickable → party profile
- If `affiliation_type` is `INDEPENDENT`: show "Független" (hu) / "Independent" (en) label
- Party color (`color_hex`) is used as an accent color on the politician card border/badge

---

## Frontend Rules

- Angular standalone components (no NgModules unless absolutely needed)
- Use Angular Signals for state management (no NgRx unless complexity demands it)
- **Use Tailwind CSS for all styling, layout, and responsive design**. Apply modern design patterns (dynamic micro-animations, smooth hover states, rich aesthetics, modern typography).
- PrimeNG can be used strictly for complex structural components (like data tables), but Tailwind handles all visual aesthetics.
- All user-facing text must use Angular i18n (`@ngx-translate/core`)
  - Translation keys: `feature.component.element` e.g. `promises.list.title`
  - Always provide both `hu.json` and `en.json` translation files
- Language switcher must be always visible in the navbar
- Default language is Hungarian (`hu`)
- Lazy load all feature modules via `loadComponent` or `loadChildren`
- Use Angular HTTP Client with interceptors for:
  - Attaching JWT Bearer token
  - Global error handling
  - Loading state
- Route guards: `AuthGuard`, `RoleGuard(role: string[])`
- Forms: Always use Reactive Forms, never Template-driven. Form elements should be styled beautifully with Tailwind.
- All API calls go through a dedicated service (e.g. `PoliticianService`, `PromiseService`)
- Never call `HttpClient` directly from a component

---

## Backend Rules

- Use `async/await` throughout — all database calls must be async (SQLAlchemy 2.0 async)
- Separate concerns strictly: route → service → crud → model
- Never put business logic in routes (route handlers call services only)
- All DB operations go through CRUD layer, never raw SQL unless unavoidable
- Use Pydantic v2 for all schemas
- Schemas: separate `Create`, `Update`, `Response` schemas per entity
- All sensitive config via `.env` using `pydantic-settings`
- Use `Depends()` for: db session, current user, role checking
- Password hashing: bcrypt (never store plaintext)
- JWT: access token (15 min), refresh token (7 days, stored in HttpOnly cookie)
- CORS: allow frontend origin only, not `*` in production
- Add docstrings to all route handlers (used in auto-generated OpenAPI docs)
- All endpoints must have response_model defined

---

## Voting System Rules

- A **VoteSession** is created by a moderator to open voting on a promise
- Each authenticated user can cast exactly ONE vote per VoteSession
- Vote options: `KEPT`, `BROKEN`, `PARTIAL`
- A VoteSession closes when:
  - A moderator manually closes it, OR
  - A configurable time period passes (default: 7 days)
- On close, the result is calculated by majority and stored in `Promise.status`
- A moderator can re-open voting on an already-decided promise (creates a new VoteSession)
- Vote counts are always publicly visible (no secret ballots)

---

## Party Management Rules

- Only **MODERATOR** and **ADMIN** roles can create, edit, or deactivate parties
- Guests and regular users can browse parties and see their members but cannot modify them
- **Affiliation is always required** when adding a politician — either `INDEPENDENT` or a specific party
- Affiliation can be changed by any moderator or admin at any time (e.g. when a politician leaves a party)
- Affiliation change is **logged in the audit log** with: who changed it, from what, to what, and when
- A politician can only be a member of **one party at a time**
- When a party is deactivated (`is_active=False`), its member politicians are NOT automatically changed —
  moderators must handle affiliations individually
- When `affiliation_type` is set to `INDEPENDENT`, `party_id` must be `null` (enforced at API + DB level)
- When `affiliation_type` is set to `PARTY_MEMBER`, `party_id` must reference a valid active party

### Party Endpoints
- `GET /parties` — list all active parties (public)
- `GET /parties/{slug}` — party profile with member politicians (public)
- `POST /parties` — create party (MODERATOR/ADMIN only)
- `PUT /parties/{slug}` — update party details (MODERATOR/ADMIN only)
- `DELETE /parties/{slug}` — soft-deactivate party (ADMIN only)
- `GET /parties/{slug}/politicians` — list all politicians affiliated with this party

### Politician Affiliation Endpoints
- `PATCH /politicians/{slug}/affiliation` — change affiliation (MODERATOR/ADMIN only)
  - Body: `{ "affiliation_type": "INDEPENDENT" }` or `{ "affiliation_type": "PARTY_MEMBER", "party_id": "uuid" }`

### Party Profile Card (Frontend)
```
[Logo]  Party Name (Abbreviation)
Color badge  •  Founded: 2010  •  Active members: 42
[Description]
[View Members →]
```

---

## Moderator Role Voting Rules

- Any moderator can initiate a vote to remove another moderator
- Requires minimum 3 moderators to participate
- **Removal threshold: strictly more than 70% of participating votes must be FOR removal**
- If the threshold is not reached, the moderator keeps their role regardless of the raw vote count
- A removed moderator cannot be re-promoted for 30 days
- An ADMIN cannot be removed this way (only another ADMIN can demote an ADMIN)
- All moderator vote history is logged and visible to ADMINs
- The 70% threshold is a configurable constant (`MODERATOR_REMOVAL_THRESHOLD = 0.70`) in `core/config.py`

---

## Bilingual Content Rules

- All user-facing content fields have `_hu` and `_en` suffix in the database
- Frontend requests content with `?lang=hu` or `?lang=en`
- If a translation is missing, fall back to Hungarian
- System messages, error messages, and emails must also be bilingual
- Translation files are at `frontend/src/assets/i18n/hu.json` and `en.json`

---

## Security Rules

- Never expose password_hash in any API response
- Never expose internal IDs in URLs where possible (use slugs)
- Rate limit sensitive endpoints: `/auth/login` (5 req/min), `/votes` (10 req/min)
- Validate all inputs — use Pydantic validators on the backend
- Sanitize all HTML content (opinions, comments) — strip dangerous tags
- Log all moderator actions to an audit log table

---

## Database Rules

- Use Alembic for all schema changes — never modify tables manually
- All tables have: `id` (UUID), `created_at`, `updated_at`
- Soft-delete pattern for: Comments, Opinions, Users (set `is_deleted=True`)
- Add indexes on: foreign keys, `created_at` (for sorting), `is_published`, `is_active`
- Use PostgreSQL full-text search for news/politician search
- **Social indexes (critical for performance):**
  - `CREATE INDEX idx_politician_reaction_politician_id ON politician_reaction(politician_id)`
  - `CREATE INDEX idx_politician_reaction_user_id ON politician_reaction(user_id)`
  - `CREATE INDEX idx_follow_politician_id ON follow(politician_id)`
  - `CREATE INDEX idx_follow_follower_id ON follow(follower_id)`
  - `CREATE INDEX idx_politician_popularity ON politician(popularity_score DESC)`
  - `CREATE INDEX idx_popularity_snapshot_date ON popularity_snapshot(politician_id, snapshot_date DESC)`

## Redis Rules

- Redis is required for: popularity leaderboards, reaction cache, follow membership checks
- Key naming convention: `{feature}:{identifier}` e.g. `leaderboard:most-popular`
- All Redis keys must have TTL set — never store without expiry
- TTL standards:
  - Leaderboard keys: 5 minutes
  - User reaction cache: 30 minutes
  - Follow membership: 10 minutes
  - Popularity score: 1 hour
- Redis sorted set for rankings: `popularity:ranking` → `ZADD popularity:ranking {score} {politician_id}`
- On follow/unfollow/react: invalidate relevant leaderboard cache keys
- Redis connection via `aioredis` (async)

---

## Code Style

- Python: follow PEP8, use type hints everywhere, max line length 100
- TypeScript: strict mode enabled, no `any` types, use interfaces over classes for DTOs
- Naming: `snake_case` in Python, `camelCase` in TypeScript, `kebab-case` for Angular files
- Comments: write comments in **English** in code, but keep user-facing strings in both languages
- Every new feature needs at minimum a happy-path test

---

## What the Agent Should NOT Do Autonomously

- Never drop or truncate database tables
- Never change JWT secret keys
- Never modify existing Alembic migration files (create new ones instead)
- Never expose `.env` values in any response or log
- Never delete user data permanently (use soft delete)
- Ask before adding new third-party dependencies
