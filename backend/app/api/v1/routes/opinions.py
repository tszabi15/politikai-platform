from fastapi import APIRouter, Depends, HTTPException, Query, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any, Optional
from uuid import UUID
from app.api.v1 import deps
from app.crud import crud_opinion
from app.crud.crud_opinion import get_opinion_detail
from app.schemas.opinion import OpinionCreate, OpinionUpdate, OpinionResponse, ReactionRequest
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=List[OpinionResponse])
async def read_opinions(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
) -> Any:
    """Retrieve user opinions."""
    return await crud_opinion.get_opinions(
        db, 
        skip=skip, 
        limit=limit, 
        current_user_id=current_user.id if current_user else None
    )

@router.post("/", response_model=OpinionResponse, status_code=201)
async def create_opinion(
    *,
    db: AsyncSession = Depends(deps.get_db),
    obj_in: OpinionCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Create user opinion."""
    return await crud_opinion.create_opinion(db, obj_in=obj_in, user_id=current_user.id)

@router.delete("/{id}")
async def delete_opinion(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: UUID,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Soft delete opinion (author or moderator)."""
    opinion = await crud_opinion.get_opinion(db, id=id)
    if not opinion:
        raise HTTPException(status_code=404, detail="Opinion not found")
    
    if current_user.role not in ["ADMIN", "MODERATOR"] and opinion.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    opinion.is_deleted = True
    db.add(opinion)
    await db.commit()
    return {"status": "success"}

@router.get("/{id}", response_model=OpinionResponse)
async def read_opinion(
    id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
) -> Any:
    """Retrieve a single opinion/post by ID."""
    opinion = await get_opinion_detail(
        db,
        id=id,
        current_user_id=current_user.id if current_user else None
    )
    if not opinion:
        raise HTTPException(status_code=404, detail="Opinion not found")
    return opinion

@router.post("/{id}/react", response_model=OpinionResponse)
async def react_to_opinion(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: UUID,
    reaction_data: ReactionRequest,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """React to an opinion (LIKE or DISLIKE)."""
    reaction_type = reaction_data.reaction
    result = await crud_opinion.react_to_opinion(
        db, 
        opinion_id=id, 
        user_id=current_user.id, 
        reaction_type=reaction_type
    )
    if not result:
        raise HTTPException(status_code=404, detail="Opinion not found")
    return result
