import json
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from redis.asyncio import Redis
from sqlalchemy import select, desc, asc
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db
from app.core.redis import get_redis
from app.crud.crud_politician import crud_politician
from app.models.politician import Politician
from app.schemas.politician import PoliticianResponse

router = APIRouter()


async def _load_politicians_from_ids(db: AsyncSession, pol_ids: list[str]) -> list[Politician]:
    """Fetch a list of Politician objects from a list of UUID strings (preserving order)."""
    politicians = []
    for pid in pol_ids:
        import uuid as _uuid
        try:
            uid = _uuid.UUID(pid)
        except ValueError:
            continue
        pol = await crud_politician.get(db, id=uid)
        if pol:
            politicians.append(pol)
    return politicians


def _serialize(politicians: list[Politician]) -> list[dict]:
    return [PoliticianResponse.model_validate(p).model_dump(mode="json") for p in politicians]


async def _cached_or_db(
    redis: Redis,
    db: AsyncSession,
    cache_key: str,
    db_stmt,
    limit: int,
    redis_zset_key: str | None = None,
) -> list[dict]:
    """Helper: try Redis cache, then Redis sorted set, then fall back to DB."""
    cached = await redis.get(f"{cache_key}:{limit}")
    if cached:
        return json.loads(cached)

    politicians: list[Politician] = []
    if redis_zset_key:
        pol_ids = await redis.zrevrange(redis_zset_key, 0, limit - 1)
        if pol_ids:
            politicians = await _load_politicians_from_ids(db, pol_ids)

    if not politicians:
        result = await db.execute(db_stmt)
        politicians = list(result.scalars().all())

    res = _serialize(politicians)
    await redis.setex(f"{cache_key}:{limit}", 300, json.dumps(res))
    return res


# ---------------------------------------------------------------------------
# Leaderboard endpoints
# ---------------------------------------------------------------------------

@router.get("/most-popular")
async def get_most_popular(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Top politicians by computed popularity score (cached 5 min)."""
    stmt = select(Politician).order_by(desc(Politician.popularity_score)).limit(limit)
    return await _cached_or_db(redis, db, "leaderboard:most-popular", stmt, limit, "popularity:ranking")


@router.get("/least-popular")
async def get_least_popular(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Bottom politicians by computed popularity score (cached 5 min)."""
    stmt = select(Politician).order_by(asc(Politician.popularity_score)).limit(limit)
    return await _cached_or_db(redis, db, "leaderboard:least-popular", stmt, limit)


@router.get("/most-liked")
async def get_most_liked(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Top politicians by like count (cached 5 min)."""
    stmt = select(Politician).order_by(desc(Politician.like_count)).limit(limit)
    return await _cached_or_db(redis, db, "leaderboard:most-liked", stmt, limit)


@router.get("/most-disliked")
async def get_most_disliked(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Top politicians by dislike count (cached 5 min)."""
    stmt = select(Politician).order_by(desc(Politician.dislike_count)).limit(limit)
    return await _cached_or_db(redis, db, "leaderboard:most-disliked", stmt, limit)


@router.get("/most-followed")
async def get_most_followed(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Top politicians by follower count (cached 5 min)."""
    stmt = select(Politician).order_by(desc(Politician.follower_count)).limit(limit)
    return await _cached_or_db(redis, db, "leaderboard:most-followed", stmt, limit)


@router.get("/trending")
async def get_trending(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Politicians with biggest popularity score increase in last 24h.
    Uses Redis ZSET `leaderboard:trending` populated by the background worker.
    Falls back to most-popular if trending data is cold.
    """
    cached = await redis.get(f"leaderboard:trending:{limit}")
    if cached:
        return json.loads(cached)

    pol_ids = await redis.zrevrange("leaderboard:trending", 0, limit - 1)
    if pol_ids:
        politicians = await _load_politicians_from_ids(db, pol_ids)
    else:
        # Cold cache — fall back to most popular as approximation
        stmt = select(Politician).order_by(desc(Politician.popularity_score)).limit(limit)
        result = await db.execute(stmt)
        politicians = list(result.scalars().all())

    res = _serialize(politicians)
    await redis.setex(f"leaderboard:trending:{limit}", 300, json.dumps(res))
    return res


@router.get("/falling")
async def get_falling(
    limit: int = 10,
    redis: Redis = Depends(get_redis),
    db: AsyncSession = Depends(get_db),
) -> Any:
    """Politicians with biggest popularity score decrease in last 24h.
    Uses Redis ZSET `leaderboard:falling` populated by the background worker.
    Falls back to least-popular if falling data is cold.
    """
    cached = await redis.get(f"leaderboard:falling:{limit}")
    if cached:
        return json.loads(cached)

    pol_ids = await redis.zrevrange("leaderboard:falling", 0, limit - 1)
    if pol_ids:
        politicians = await _load_politicians_from_ids(db, pol_ids)
    else:
        stmt = select(Politician).order_by(asc(Politician.popularity_score)).limit(limit)
        result = await db.execute(stmt)
        politicians = list(result.scalars().all())

    res = _serialize(politicians)
    await redis.setex(f"leaderboard:falling:{limit}", 300, json.dumps(res))
    return res
