from typing import Any
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.v1.deps import get_db, RoleChecker
from app.crud.crud_party import get_party, get_party_by_slug, get_parties, create_party, update_party
from app.schemas.party import PartyCreate, PartyUpdate, PartyResponse, PartyListResponse

router = APIRouter()

# Read operations are PUBLIC - no get_current_user dependency!
@router.get("", response_model=PartyListResponse)
async def read_parties(skip: int = 0, limit: int = 20, q: str = None, sort: str = None, lang: str = "hu", db: AsyncSession = Depends(get_db)) -> Any:
    """Retrieve all active parties."""
    parties = await get_parties(db, skip=skip, limit=limit, q=q, sort=sort)
    return {"data": parties, "meta": {"total": len(parties), "page": skip // limit + 1}}

@router.get("/{slug_or_id}", response_model=PartyResponse)
async def read_party(slug_or_id: str, lang: str = "hu", db: AsyncSession = Depends(get_db)) -> Any:
    """Retrieve a specific party by slug or ID."""
    party = None
    try:
        # Try as UUID first
        party_id = UUID(slug_or_id)
        party = await get_party(db, party_id=party_id)
    except ValueError:
        # Fallback to slug
        party = await get_party_by_slug(db, slug=slug_or_id)
        
    if not party:
        raise HTTPException(status_code=404, detail="Party not found")
    return party

# Write operations are PROTECTED
@router.post("", response_model=PartyResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def create_new_party(party_in: PartyCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create a new party (Admin/Mod only)."""
    party = await get_party_by_slug(db, slug=party_in.slug)
    if party:
        raise HTTPException(status_code=400, detail="Party with this slug already exists")
    return await create_party(db, party=party_in)

@router.put("/{slug}", response_model=PartyResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def update_existing_party(slug: str, party_in: PartyUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    """Update a party (Admin/Mod only)."""
    party = await get_party_by_slug(db, slug=slug)
    if not party:
        raise HTTPException(status_code=404, detail="Party not found")
    return await update_party(db, db_party=party, party_in=party_in)

@router.delete("/{slug}", dependencies=[Depends(RoleChecker(["ADMIN"]))])
async def deactivate_party(slug: str, db: AsyncSession = Depends(get_db)) -> Any:
    """Deactivate a party (Admin only)."""
    party = await get_party_by_slug(db, slug=slug)
    if not party:
        raise HTTPException(status_code=404, detail="Party not found")
    await update_party(db, db_party=party, party_in=PartyUpdate(is_active=False))
    return {"message": "Party deactivated successfully"}
