from typing import Any, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from redis.asyncio import Redis
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db, get_current_active_user, RoleChecker, get_current_user_optional
from app.core.redis import get_redis
from app.crud.crud_politician import (
    crud_politician,
    get_politician_by_slug,
    get_politicians,
    create_politician,
    update_politician,
)
from app.crud.crud_social import crud_social
from app.models.social import Follow
from app.models.user import User
from app.schemas.politician import (
    PoliticianCreate,
    PoliticianUpdate,
    PoliticianAffiliationUpdate,
    PoliticianResponse,
    PoliticianListResponse,
)
from app.schemas.social import ReactionCreate

router = APIRouter()


# ---------------------------------------------------------------------------
# Public read-only endpoints
# ---------------------------------------------------------------------------

@router.get("", response_model=PoliticianListResponse)
async def read_politicians(
    skip: int = 0, 
    limit: int = 20, 
    q: str = None, 
    party_id: UUID = None,
    sort: str = None,
    lang: str = "hu", 
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
) -> Any:
    """Retrieve all active politicians. Optionally filter by search query or party."""
    politicians = await get_politicians(db, skip=skip, limit=limit, q=q, party_id=party_id, sort=sort)
    if current_user:
        for p in politicians:
            p.is_followed = await crud_social.is_following(db, user_id=current_user.id, politician_id=p.id)
    return {"data": politicians, "meta": {"total": len(politicians), "page": skip // limit + 1}}


@router.get("/{slug_or_id}", response_model=PoliticianResponse)
async def read_politician(
    slug_or_id: str, 
    lang: str = "hu", 
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
) -> Any:
    """Retrieve a specific politician by slug or ID."""
    politician = None
    try:
        # Try as UUID first
        pol_id = UUID(slug_or_id)
        from app.crud.crud_politician import get_politician
        politician = await get_politician(db, politician_id=pol_id)
    except ValueError:
        # Fallback to slug
        politician = await get_politician_by_slug(db, slug=slug_or_id)
        
    if not politician:
        raise HTTPException(status_code=404, detail="Politician not found")
    
    if current_user:
        politician.is_followed = await crud_social.is_following(db, user_id=current_user.id, politician_id=politician.id)
        
    return politician


# ---------------------------------------------------------------------------
# Protected mutations
# ---------------------------------------------------------------------------

@router.post("", response_model=PoliticianResponse, status_code=201, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def create_new_politician(
    politician_in: PoliticianCreate, db: AsyncSession = Depends(get_db)
) -> Any:
    """Create a new politician (Admin/Mod only)."""
    politician = await get_politician_by_slug(db, slug=politician_in.slug)
    if politician:
        raise HTTPException(status_code=400, detail="Politician with this slug already exists")
    if politician_in.affiliation_type == "INDEPENDENT" and politician_in.party_id is not None:
        raise HTTPException(status_code=400, detail="Independent politicians cannot have a party_id")
    if politician_in.affiliation_type == "PARTY_MEMBER" and politician_in.party_id is None:
        raise HTTPException(status_code=400, detail="Party members must have a party_id")
    return await create_politician(db, politician=politician_in)


@router.patch(
    "/{slug}/affiliation",
    response_model=PoliticianResponse,
    dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))],
)
async def change_affiliation(
    slug: str, affiliation_in: PoliticianAffiliationUpdate, db: AsyncSession = Depends(get_db)
) -> Any:
    """Change a politician's affiliation (Admin/Mod only)."""
    politician = await get_politician_by_slug(db, slug=slug)
    if not politician:
        raise HTTPException(status_code=404, detail="Politician not found")
    if affiliation_in.affiliation_type == "INDEPENDENT" and affiliation_in.party_id is not None:
        raise HTTPException(status_code=400, detail="Independent politicians cannot have a party_id")
    if affiliation_in.affiliation_type == "PARTY_MEMBER" and affiliation_in.party_id is None:
        raise HTTPException(status_code=400, detail="Party members must have a party_id")
    return await update_politician(
        db, db_politician=politician, politician_in=PoliticianUpdate(**affiliation_in.model_dump())
    )


@router.put("/{slug}", response_model=PoliticianResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def update_politician_full(
    slug: str, politician_in: PoliticianUpdate, db: AsyncSession = Depends(get_db)
) -> Any:
    """Complete update of a politician profile (Admin/Mod only)."""
    politician = await get_politician_by_slug(db, slug=slug)
    if not politician:
        raise HTTPException(status_code=404, detail="Politician not found")
    return await update_politician(db, db_politician=politician, politician_in=politician_in)


@router.delete("/{slug}", dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def delete_politician(slug: str, db: AsyncSession = Depends(get_db)):
    """Delete a politician (MODERATOR/ADMIN)."""
    success = await crud_politician.delete(db, slug=slug)
    if not success:
        raise HTTPException(status_code=404, detail="Politician not found")
    return {"message": "Politician deleted successfully"}


# ---------------------------------------------------------------------------
# Social: Reactions
# ---------------------------------------------------------------------------

@router.post("/{id}/react")
async def react_to_politician(
    id: UUID,
    reaction_data: ReactionCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    redis: Redis = Depends(get_redis),
):
    """Like or dislike a politician. Authenticated users only."""
    try:
        await crud_social.react(
            db, user_id=current_user.id, politician_id=id, reaction=reaction_data.reaction
        )
        await db.commit()
        await redis.setex(
            f"reaction:{current_user.id}:{id}", 1800, reaction_data.reaction.value
        )
        return {"message": "Reaction saved successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/{id}/reaction")
async def get_my_reaction(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    redis: Redis = Depends(get_redis),
):
    """Get the current user's reaction to a politician."""
    cache_key = f"reaction:{current_user.id}:{id}"
    cached_val = await redis.get(cache_key)
    if cached_val:
        return {"reaction": cached_val}

    reaction_obj = await crud_social.get_reaction(db, user_id=current_user.id, politician_id=id)
    if reaction_obj:
        await redis.setex(cache_key, 1800, reaction_obj.reaction.value)
        return {"reaction": reaction_obj.reaction.value}
    return {"reaction": None}


@router.delete("/{id}/react")
async def delete_reaction(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    redis: Redis = Depends(get_redis),
):
    """Remove a reaction from a politician."""
    await crud_social.unreact(db, user_id=current_user.id, politician_id=id)
    await db.commit()
    await redis.delete(f"reaction:{current_user.id}:{id}")
    return {"message": "Reaction removed successfully"}


# ---------------------------------------------------------------------------
# Social: Follow
# ---------------------------------------------------------------------------

@router.post("/{id}/follow")
async def follow_politician(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    redis: Redis = Depends(get_redis),
):
    """Follow a politician. Authenticated users only."""
    try:
        if await crud_social.follow(db, user_id=current_user.id, politician_id=id):
            await db.commit()
            await redis.sadd(f"follows:{id}", str(current_user.id))
            await redis.expire(f"follows:{id}", 600)
        return {"message": "Followed successfully"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.delete("/{id}/follow")
async def unfollow_politician(
    id: UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    redis: Redis = Depends(get_redis),
):
    """Unfollow a politician."""
    if await crud_social.unfollow(db, user_id=current_user.id, politician_id=id):
        await db.commit()
        await redis.srem(f"follows:{id}", str(current_user.id))
    return {"message": "Unfollowed successfully"}


@router.get("/{id}/followers")
async def get_followers(
    id: UUID,
    page: int = 1,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
):
    """List followers of a politician (paginated)."""
    offset = (page - 1) * limit
    stmt = select(Follow).where(Follow.politician_id == id).offset(offset).limit(limit)
    result = await db.execute(stmt)
    follows = result.scalars().all()

    count_stmt = select(func.count()).select_from(Follow).where(Follow.politician_id == id)
    total = await db.scalar(count_stmt) or 0

    data = [{"user_id": str(f.follower_id), "created_at": f.created_at.isoformat()} for f in follows]
    return {"data": data, "meta": {"total": total, "page": page}}


# ---------------------------------------------------------------------------
# Popularity history
# ---------------------------------------------------------------------------

@router.get("/{id}/popularity-history")
async def get_popularity_history(
    id: UUID,
    days: int = 30,
    db: AsyncSession = Depends(get_db),
):
    """Return daily popularity snapshot data for trend graphs."""
    from app.models.social import PopularitySnapshot
    from sqlalchemy import desc
    from datetime import date, timedelta

    cutoff = date.today() - timedelta(days=days)
    stmt = (
        select(PopularitySnapshot)
        .where(PopularitySnapshot.politician_id == id, PopularitySnapshot.snapshot_date >= cutoff)
        .order_by(desc(PopularitySnapshot.snapshot_date))
    )
    result = await db.execute(stmt)
    snapshots = result.scalars().all()
    data = [
        {
            "date": s.snapshot_date.isoformat(),
            "popularity_score": s.popularity_score,
            "like_count": s.like_count,
            "dislike_count": s.dislike_count,
            "follower_count": s.follower_count,
        }
        for s in snapshots
    ]
    return {"data": data, "meta": {"total": len(data), "days": days}}
