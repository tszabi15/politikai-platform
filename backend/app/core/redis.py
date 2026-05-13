import redis.asyncio as aioredis
from app.core.config import settings

# Global async redis connection pool
redis_client = aioredis.from_url(
    settings.REDIS_URL,
    encoding="utf-8",
    decode_responses=True,
    max_connections=10
)

async def get_redis() -> aioredis.Redis:
    """Dependency injection shortcut for FastAPI"""
    return redis_client
