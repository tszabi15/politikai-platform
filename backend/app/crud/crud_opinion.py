from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from uuid import UUID
from app.models.news import Opinion, OpinionReaction
from app.models.user import User
from app.schemas.opinion import OpinionCreate, OpinionUpdate
from sqlalchemy import func

async def get_opinion(db: AsyncSession, id: UUID) -> Optional[Opinion]:
    result = await db.execute(select(Opinion).where(Opinion.id == id, Opinion.is_deleted == False))
    return result.scalars().first()

async def get_opinion_detail(db: AsyncSession, id: UUID, current_user_id: Optional[UUID] = None) -> Optional[dict]:
    """Get a single opinion with user reaction data for the detail page."""
    query = (
        select(
            Opinion,
            User.username,
            User.first_name,
            User.last_name,
            OpinionReaction.reaction.label("user_reaction")
        )
        .join(User, Opinion.user_id == User.id)
        .outerjoin(
            OpinionReaction,
            (Opinion.id == OpinionReaction.opinion_id) & (OpinionReaction.user_id == current_user_id)
        )
        .where(Opinion.id == id, Opinion.is_deleted == False)
    )
    result = await db.execute(query)
    row = result.first()
    if not row:
        return None
    opinion, username, first_name, last_name, reaction = row
    return {
        "id": opinion.id,
        "user_id": opinion.user_id,
        "username": username,
        "author_first_name": first_name,
        "author_last_name": last_name,
        "title": opinion.title,
        "content": opinion.content,
        "likes": opinion.likes,
        "dislikes": getattr(opinion, "dislikes", 0) or 0,
        "user_reaction": reaction,
        "is_deleted": opinion.is_deleted,
        "created_at": opinion.created_at,
        "updated_at": opinion.updated_at
    }

async def get_opinions(db: AsyncSession, skip: int = 0, limit: int = 100, current_user_id: Optional[UUID] = None) -> List[dict]:
    query = (
        select(
            Opinion,
            User.username,
            User.first_name,
            User.last_name,
            OpinionReaction.reaction.label("user_reaction")
        )
        .join(User, Opinion.user_id == User.id)
        .outerjoin(
            OpinionReaction,
            (Opinion.id == OpinionReaction.opinion_id) & (OpinionReaction.user_id == current_user_id)
        )
        .where(Opinion.is_deleted == False)
        .offset(skip).limit(limit)
        .order_by(Opinion.desc() if hasattr(Opinion, 'desc') else Opinion.created_at.desc())
    )
    
    result = await db.execute(query)
    rows = result.all()
    
    opinions = []
    for opinion, username, first_name, last_name, reaction in rows:
        data = {
            "id": opinion.id,
            "user_id": opinion.user_id,
            "username": username,
            "author_first_name": first_name,
            "author_last_name": last_name,
            "title": opinion.title,
            "content": opinion.content,
            "likes": opinion.likes,
            "dislikes": getattr(opinion, "dislikes", 0) or 0,
            "user_reaction": reaction,
            "is_deleted": opinion.is_deleted,
            "created_at": opinion.created_at,
            "updated_at": opinion.updated_at
        }
        opinions.append(data)
    return opinions

async def create_opinion(db: AsyncSession, obj_in: OpinionCreate, user_id: UUID) -> Opinion:
    db_obj = Opinion(
        **obj_in.model_dump(),
        user_id=user_id
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    
    # Attach author info for the response
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalars().first()
    if user:
        db_obj.username = user.username
        db_obj.author_first_name = user.first_name
        db_obj.author_last_name = user.last_name
        
    return db_obj

async def update_opinion(db: AsyncSession, db_obj: Opinion, obj_in: OpinionUpdate) -> Opinion:
    update_data = obj_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_obj, field, value)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def react_to_opinion(db: AsyncSession, opinion_id: UUID, user_id: UUID, reaction_type: str) -> Optional[dict]:
    # Check current reaction
    result = await db.execute(
        select(OpinionReaction).where(
            (OpinionReaction.opinion_id == opinion_id) & (OpinionReaction.user_id == user_id)
        )
    )
    db_reaction = result.scalars().first()
    
    opinion = await get_opinion(db, opinion_id)
    if not opinion:
        return None

    if db_reaction:
        if db_reaction.reaction == reaction_type:
            # Remove reaction
            if reaction_type == "LIKE":
                opinion.likes -= 1
            else:
                opinion.dislikes -= 1
            await db.delete(db_reaction)
        else:
            # Change reaction
            if reaction_type == "LIKE":
                opinion.likes += 1
                opinion.dislikes -= 1
            else:
                opinion.likes -= 1
                opinion.dislikes += 1
            db_reaction.reaction = reaction_type
            db.add(db_reaction)
    else:
        # New reaction
        if reaction_type == "LIKE":
            opinion.likes += 1
        else:
            opinion.dislikes += 1
        new_reaction = OpinionReaction(opinion_id=opinion_id, user_id=user_id, reaction=reaction_type)
        db.add(new_reaction)
        
    db.add(opinion)
    await db.commit()
    await db.refresh(opinion)
    
    # Return full object for response
    return {
        "id": opinion.id,
        "user_id": opinion.user_id,
        "title": opinion.title,
        "content": opinion.content,
        "likes": opinion.likes,
        "dislikes": opinion.dislikes or 0,
        "user_reaction": reaction_type if not db_reaction or db_reaction.reaction == reaction_type else reaction_type,
        "is_deleted": opinion.is_deleted,
        "created_at": opinion.created_at,
        "updated_at": opinion.updated_at
    }
