# AGENTS.md — Cross-Tool Agent Rules

> Shared rules for all AI agents (Antigravity, Claude Code, Cursor).
> GEMINI.md takes precedence for Antigravity-specific settings.

---

## Project Identity

- **Project:** Politikai Platform
- **Type:** Full-stack bilingual political transparency web app
- **Languages:** Hungarian (primary), English (secondary)
- **Stack:** Angular 17 + Tailwind CSS + FastAPI + PostgreSQL

---

## Universal Rules (All Agents)

### Before Starting Any Task
1. Read `GEMINI.md` for full project context
2. Check which feature area the task belongs to
3. If the task touches the database schema → check existing Alembic migrations first
4. If the task touches auth → re-read the JWT rules in GEMINI.md

### Code Generation Rules
- Generate complete, working code — no stubs or `# TODO: implement` placeholders
- Always include imports
- Always follow the existing file/folder structure
- Never create files outside the defined project structure without asking
- When creating a new API endpoint, also create the corresponding Angular service method

### Bilingual Rule
- Every piece of user-facing content needs both `_hu` and `_en` variants
- When adding a new translatable string, add it to BOTH `hu.json` AND `en.json`
- Never hardcode Hungarian or English text in components — always use translation keys

### Git Commit Rules
- Format: `type(scope): short description`
- Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `style`
- Scope: `frontend`, `backend`, `db`, `auth`, `votes`, `news`, `moderator`, `admin`
- Example: `feat(votes): add moderator vote session endpoint`
- Keep commits focused — one logical change per commit

### Testing Rules
- Backend: write at least one `pytest` test per new route
- Frontend: write at least one `jasmine` spec per new service method
- Never skip tests for auth-related code

---

## Workflow Phases

### Phase 1 — Foundation
- [ ] Docker Compose (PostgreSQL + pgAdmin + Redis + backend + frontend)
- [ ] FastAPI project scaffold with async SQLAlchemy + aioredis
- [ ] Angular project scaffold with Tailwind CSS + i18n setup
- [ ] User auth (register, login, JWT refresh, logout)
- [ ] Role system (ADMIN, MODERATOR, POLITICIAN, USER, GUEST)

### Phase 2 — Core Features
- [ ] Party CRUD (backend + frontend — MODERATOR/ADMIN only)
- [ ] Politician CRUD with mandatory affiliation field (backend + frontend)
- [ ] Politician affiliation change endpoint + audit log entry
- [ ] Promise CRUD (backend + frontend)
- [ ] VoteSession system (backend + frontend)
- [ ] Promise voting (backend + frontend)
- [ ] News articles (original newsletter style or linked from independent media)
- [ ] Comments (backend + frontend)
- [ ] Opinions (backend + frontend)

### Phase 3 — Social Layer
- [ ] Follow / Unfollow system (backend + frontend)
- [ ] Like / Dislike reactions (backend + frontend)
- [ ] Popularity score calculation (background job)
- [ ] PopularitySnapshot daily cron job
- [ ] Leaderboard endpoints with Redis caching
- [ ] Politician profile card with social stats
- [ ] Popularity trend graph (frontend)
- [ ] Verified politician account linking (admin)

### Phase 4 — Moderation
- [ ] Moderator dashboard
- [ ] Comment moderation (delete, hide)
- [ ] Moderator role voting system
- [ ] Audit log viewer (admin only)

### Phase 5 — Growth
- [ ] Donation integration (Stripe)
- [ ] Ad slot system
- [ ] Full-text search
- [ ] Email notifications
### Phase 6 — Account Management & UX Polish
- [ ] User settings page (profile, password change, language pref)
- [ ] Backend unified login (email or username)
- [ ] Navbar auth state synchronization
- [ ] Account deletion (soft delete)

---

## Agent Boundaries

| Action | Allowed? |
|---|---|
| Create new files in defined structure | ✅ Yes |
| Create new Alembic migration | ✅ Yes |
| Install new Python package (requirements.txt) | ✅ Yes |
| Install new npm package | ✅ Yes |
| Modify existing migration files | ❌ No — create new migration |
| Drop database tables | ❌ No — ask first |
| Hardcode secrets or API keys | ❌ No — use .env |
| Add permanent hard deletes | ❌ No — use soft delete |
| Change JWT config | ❌ No — ask first |
