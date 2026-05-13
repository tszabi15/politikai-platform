from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update, delete, func
from typing import List, Optional, Any
from uuid import UUID
from app.models.news import Comment, TargetType, CommentReaction
from app.models.user import User
from app.schemas.comment import CommentCreate, CommentUpdate

async def get_comment(db: AsyncSession, id: UUID) -> Optional[Comment]:
    result = await db.execute(select(Comment).where(Comment.id == id))
    return result.scalars().first()

async def get_comments_by_target(
    db: AsyncSession, 
    target_type: TargetType, 
    target_id: UUID, 
    skip: int = 0, 
    limit: int = 100,
    parent_id: Optional[UUID] = None,
    current_user_id: Optional[UUID] = None
) -> List[Any]:
    query = (
        select(
            Comment, 
            User.username.label("username"),
            User.first_name.label("author_first_name"),
            User.last_name.label("author_last_name")
        )
        .join(User, Comment.user_id == User.id)
        .where(
            Comment.target_type == target_type,
            Comment.target_id == target_id,
            Comment.parent_id == parent_id,
            Comment.is_deleted == False
        )
        .order_by(Comment.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    
    result = await db.execute(query)
    rows = result.all()
    
    comments = []
    for comment, username, first_name, last_name in rows:
        comment.username = username
        comment.author_first_name = first_name
        comment.author_last_name = last_name
        comments.append(comment)
    
    # If current_user_id is provided, fetch their reaction for each comment
    if current_user_id:
        for comment in comments:
            reaction_result = await db.execute(
                select(CommentReaction.reaction)
                .where(CommentReaction.comment_id == comment.id, CommentReaction.user_id == current_user_id)
            )
            comment.user_reaction = reaction_result.scalars().first()
            
    return list(comments)

async def create_comment(db: AsyncSession, obj_in: CommentCreate, user_id: UUID) -> Comment:
    db_obj = Comment(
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

async def react_to_comment(db: AsyncSession, comment_id: UUID, user_id: UUID, reaction: str) -> Comment:
    # Check for existing reaction
    result = await db.execute(
        select(CommentReaction).where(CommentReaction.comment_id == comment_id, CommentReaction.user_id == user_id)
    )
    existing_reaction = result.scalars().first()
    
    comment_result = await db.execute(select(Comment).where(Comment.id == comment_id))
    comment = comment_result.scalars().first()
    
    if not comment:
        return None

    if existing_reaction:
        if existing_reaction.reaction == reaction:
            # Remove reaction if same
            await db.delete(existing_reaction)
            if reaction == "LIKE":
                comment.likes_count -= 1
            elif reaction == "DISLIKE":
                comment.dislikes_count -= 1
        else:
            # Change reaction
            old_reaction = existing_reaction.reaction
            existing_reaction.reaction = reaction
            db.add(existing_reaction)
            if old_reaction != "LIKE" and reaction == "LIKE":
                comment.likes_count += 1
                if old_reaction == "DISLIKE":
                    comment.dislikes_count -= 1
            elif old_reaction == "LIKE" and reaction != "LIKE":
                comment.likes_count -= 1
                if reaction == "DISLIKE":
                    comment.dislikes_count += 1
            elif old_reaction != "DISLIKE" and reaction == "DISLIKE":
                comment.dislikes_count += 1
                if old_reaction == "LIKE":
                    comment.likes_count -= 1
    else:
        # New reaction
        new_reaction = CommentReaction(comment_id=comment_id, user_id=user_id, reaction=reaction)
        db.add(new_reaction)
        if reaction == "LIKE":
            comment.likes_count += 1
        elif reaction == "DISLIKE":
            comment.dislikes_count += 1
            
    db.add(comment)
    await db.commit()
    await db.refresh(comment)
    return comment

async def update_comment(db: AsyncSession, db_obj: Comment, obj_in: CommentUpdate) -> Comment:
    update_data = obj_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_obj, field, value)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj
