from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1.routes import (
    auth, parties, politicians, promises, vote_sessions, leaderboards, users, news, opinions, comments, admin, moderator, donations, ads, simulations
)
import asyncio
from contextlib import asynccontextmanager

from app.services.popularity import update_all_popularity_scores
from app.core.database import SessionLocal

async def recalc_popularity_loop():
    while True:
        try:
            async with SessionLocal() as db:
                await update_all_popularity_scores(db)
        except Exception as e:
            print(f"Popularity computation failed: {e}")
        await asyncio.sleep(settings.POPULARITY_RECALC_INTERVAL_MINUTES * 60)

@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(recalc_popularity_loop())
    yield
    task.cancel()

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])
app.include_router(parties.router, prefix=f"{settings.API_V1_STR}/parties", tags=["parties"])
app.include_router(politicians.router, prefix=f"{settings.API_V1_STR}/politicians", tags=["politicians"])
app.include_router(promises.router, prefix=f"{settings.API_V1_STR}/promises", tags=["promises"])
app.include_router(vote_sessions.router, prefix=f"{settings.API_V1_STR}/vote-sessions", tags=["vote sessions"])
app.include_router(leaderboards.router, prefix=f"{settings.API_V1_STR}/leaderboard", tags=["leaderboards"])
app.include_router(users.router, prefix=f"{settings.API_V1_STR}/users", tags=["users"])
app.include_router(news.router, prefix=f"{settings.API_V1_STR}/news", tags=["news"])
app.include_router(opinions.router, prefix=f"{settings.API_V1_STR}/opinions", tags=["opinions"])
app.include_router(comments.router, prefix=f"{settings.API_V1_STR}/comments", tags=["comments"])
app.include_router(admin.router, prefix=f"{settings.API_V1_STR}/admin", tags=["admin"])
app.include_router(moderator.router, prefix=f"{settings.API_V1_STR}/mod", tags=["moderator"])
app.include_router(donations.router, prefix=f"{settings.API_V1_STR}/donations", tags=["donations"])
app.include_router(ads.router, prefix=f"{settings.API_V1_STR}/ads", tags=["ads"])
app.include_router(simulations.router, prefix=f"{settings.API_V1_STR}/simulations", tags=["simulations"])

@app.get("/health")
async def health_check():
    return {"status": "ok"}
