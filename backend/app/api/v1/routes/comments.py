from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any, Optional
from uuid import UUID
from app.api.v1 import deps
from app.crud import crud_comment
from app.schemas.comment import CommentCreate, CommentUpdate, CommentResponse, TargetType
from app.schemas.social import ReactionCreate
from app.models.user import User
from app.models.news import CommentReaction

router = APIRouter()

@router.get("/{target_type}/{target_id}", response_model=List[CommentResponse])
async def read_comments(
    target_type: TargetType,
    target_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    parent_id: Optional[UUID] = Query(None),
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
) -> Any:
    """Retrieve comments for a target."""
    return await crud_comment.get_comments_by_target(
        db, 
        target_type=target_type, 
        target_id=target_id, 
        skip=skip, 
        limit=limit,
        parent_id=parent_id,
        current_user_id=current_user.id if current_user else None
    )

@router.post("/{id}/react", response_model=CommentResponse)
async def react_to_comment(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: UUID,
    reaction_in: ReactionCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Like or Dislike a comment."""
    comment = await crud_comment.react_to_comment(
        db, comment_id=id, user_id=current_user.id, reaction=reaction_in.reaction
    )
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    # Manually set user_reaction for the response
    comment.user_reaction = reaction_in.reaction
    return comment

@router.post("/", response_model=CommentResponse)
async def create_comment(
    *,
    db: AsyncSession = Depends(deps.get_db),
    obj_in: CommentCreate,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Create a comment."""
    return await crud_comment.create_comment(db, obj_in=obj_in, user_id=current_user.id)

@router.delete("/{id}")
async def delete_comment(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: UUID,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Soft delete comment (author or moderator)."""
    comment = await crud_comment.get_comment(db, id=id)
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    if current_user.role not in ["ADMIN", "MODERATOR"] and comment.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
        
    comment.is_deleted = True
    comment.deleted_by = current_user.id
    db.add(comment)
    await db.commit()
    return {"status": "success"}
