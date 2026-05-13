from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from typing import Any, List
from datetime import datetime
from uuid import UUID

from app.api.v1.deps import get_db, get_current_active_user, RoleChecker
from app.models.ad_slot import AdSlot
from app.schemas.ad_slot import AdSlotCreate, AdSlotUpdate, AdSlotResponse

router = APIRouter()
admin_required = RoleChecker(["ADMIN"])
mod_required = RoleChecker(["ADMIN", "MODERATOR"])

@router.get("/active/{position}", response_model=List[AdSlotResponse])
async def get_active_ads(
    position: str,
    limit: int = 1,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Get active ads for a specific position (e.g., SIDEBAR, INLINE).
    """
    now = datetime.utcnow()
    stmt = (
        select(AdSlot)
        .where(
            AdSlot.position == position,
            AdSlot.is_active == True,
            (AdSlot.start_date == None) | (AdSlot.start_date <= now),
            (AdSlot.end_date == None) | (AdSlot.end_date >= now)
        )
        .order_by(AdSlot.created_at.desc()) # Or random, depending on logic
        .limit(limit)
    )
    result = await db.execute(stmt)
    return result.scalars().all()

@router.post("/{ad_id}/view", status_code=204)
async def record_ad_view(
    ad_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """
    Record an ad impression (view). No auth required.
    """
    stmt = update(AdSlot).where(AdSlot.id == ad_id).values(views=AdSlot.views + 1)
    await db.execute(stmt)
    await db.commit()
    return None

@router.post("/{ad_id}/click", status_code=204)
async def record_ad_click(
    ad_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """
    Record an ad click. No auth required.
    """
    stmt = update(AdSlot).where(AdSlot.id == ad_id).values(clicks=AdSlot.clicks + 1)
    await db.execute(stmt)
    await db.commit()
    return None

# --- ADMIN ENDPOINTS ---

@router.post("/", response_model=AdSlotResponse, dependencies=[Depends(admin_required)])
async def create_ad_slot(
    ad_in: AdSlotCreate,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """
    Create a new ad campaign slot (Admin only).
    """
    # HttpUrl objects are output as strings from model_dump when mode="json" is used
    # or we can explicitly convert them for SQLAlchemy
    ad_data = ad_in.model_dump()
    ad_data["image_url"] = str(ad_data["image_url"])
    ad_data["target_url"] = str(ad_data["target_url"])
    
    db_ad = AdSlot(**ad_data)
    db.add(db_ad)
    await db.commit()
    await db.refresh(db_ad)
    return db_ad

@router.get("/all", response_model=List[AdSlotResponse], dependencies=[Depends(mod_required)])
async def get_all_ads(
    db: AsyncSession = Depends(get_db),
    skip: int = 0,
    limit: int = 20
) -> Any:
    """
    Get all ads for management (Mod/Admin).
    """
    stmt = select(AdSlot).offset(skip).limit(limit)
    result = await db.execute(stmt)
    return result.scalars().all()
