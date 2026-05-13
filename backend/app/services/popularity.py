import asyncio
from datetime import datetime, timedelta, date
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_, or_, desc, asc
from app.models.politician import Politician
from app.models.promise import Promise
from app.models.social import PoliticianReaction, Follow, PopularitySnapshot
from app.core.redis import get_redis

async def update_all_popularity_scores(db: AsyncSession):
    # Get all active politicians
    result = await db.execute(select(Politician).where(Politician.is_active == True))
    politicians = result.scalars().all()
    
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    today_date = date.today()
    
    redis = await get_redis()
    mapping_score = {}
    mapping_trending = {}
    mapping_falling = {}
    
    for p in politicians:
        # 1. Count promises
        kept_res = await db.execute(
            select(func.count(Promise.id))
            .where(Promise.politician_id == p.id)
            .where(or_(Promise.status == "COMPLETED", Promise.status == "KEPT"))
        )
        kept_count = kept_res.scalar() or 0
        
        broken_res = await db.execute(
            select(func.count(Promise.id))
            .where(Promise.politician_id == p.id)
            .where(or_(Promise.status == "FAILED", Promise.status == "BROKEN"))
        )
        broken_count = broken_res.scalar() or 0
        
        # 2. Activity Bonus (max 20)
        # Recent reactions
        react_res = await db.execute(
            select(func.count(PoliticianReaction.id))
            .where(PoliticianReaction.politician_id == p.id)
            .where(PoliticianReaction.created_at >= seven_days_ago)
        )
        # Recent follows
        follow_res = await db.execute(
            select(func.count(Follow.id))
            .where(Follow.politician_id == p.id)
            .where(Follow.created_at >= seven_days_ago)
        )
        
        bonus = (react_res.scalar() or 0) + (follow_res.scalar() or 0)
        recent_bonus = min(20.0, bonus * 0.1)
        
        # 3. Final Formula
        raw_score = (
            (p.like_count * 2)
            - (p.dislike_count * 1.5)
            + (p.follower_count * 1)
            + (kept_count * 5)
            - (broken_count * 3)
            + recent_bonus
        )
        
        # Normalization (example: scale 0-100)
        # Assuming a top active politician might have ~2000 raw points for max score
        normalized_score = max(0.0, min(100.0, raw_score / 20.0))
        
        p.popularity_score = normalized_score
        mapping_score[str(p.id)] = normalized_score
        db.add(p)
        
        # 4. Daily Snapshot
        # Check if snapshot for today exists
        snap_res = await db.execute(
            select(PopularitySnapshot)
            .where(PopularitySnapshot.politician_id == p.id)
            .where(PopularitySnapshot.snapshot_date == today_date)
        )
        snapshot = snap_res.scalars().first()
        
        if not snapshot:
            snapshot = PopularitySnapshot(
                politician_id=p.id,
                snapshot_date=today_date
            )
            db.add(snapshot)
            
        snapshot.popularity_score = p.popularity_score
        snapshot.like_count = p.like_count
        snapshot.dislike_count = p.dislike_count
        snapshot.follower_count = p.follower_count
        snapshot.promise_kept_count = kept_count
        snapshot.promise_broken_count = broken_count
        
        # 5. Calculate Momentum (Trending/Falling)
        yesterday_date = today_date - timedelta(days=1)
        prev_snap_res = await db.execute(
            select(PopularitySnapshot)
            .where(PopularitySnapshot.politician_id == p.id)
            .where(PopularitySnapshot.snapshot_date <= yesterday_date)
            .order_by(desc(PopularitySnapshot.snapshot_date))
            .limit(1)
        )
        prev_snapshot = prev_snap_res.scalars().first()
        
        momentum = 0.0
        if prev_snapshot:
            momentum = p.popularity_score - prev_snapshot.popularity_score
            
        mapping_trending[str(p.id)] = momentum
        mapping_falling[str(p.id)] = -momentum
        
    await db.commit()
    
    # 6. Update Redis Leaderboards
    if politicians:
        await redis.zadd("popularity:ranking", mapping_score)
        await redis.zadd("leaderboard:trending", mapping_trending)
        await redis.zadd("leaderboard:falling", mapping_falling)
        
        # Clear leaderboard cache keys
        keys = await redis.keys("leaderboard:*")
        # Filter out the ZSET keys themselves if they were returned by keys()
        # but keys() usually returns all keys. We want to delete the string-cached results like "leaderboard:most-popular:10"
        cache_keys = [k for k in keys if ":" in k and not (k.endswith("ranking") or k.endswith("trending") or k.endswith("falling"))]
        if cache_keys:
            await redis.delete(*cache_keys)
