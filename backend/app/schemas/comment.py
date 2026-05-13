from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional
from enum import Enum

class TargetType(str, Enum):
    NEWS = "NEWS"
    OPINION = "OPINION"
    PROMISE = "PROMISE"
    POLITICIAN = "POLITICIAN"
    PARTY = "PARTY"

class CommentBase(BaseModel):
    content: str
    target_type: TargetType
    target_id: UUID
    parent_id: Optional[UUID] = None

class CommentCreate(CommentBase):
    pass

class CommentUpdate(BaseModel):
    content: Optional[str] = None
    is_deleted: Optional[bool] = None

class CommentResponse(CommentBase):
    id: UUID
    user_id: UUID
    username: Optional[str] = None
    author_first_name: Optional[str] = None
    author_last_name: Optional[str] = None
    likes_count: int
    dislikes_count: int
    is_deleted: bool
    deleted_by: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    
    # Optional field for UI to show current user's reaction
    user_reaction: Optional[str] = None # "LIKE", "DISLIKE", or None

    class Config:
        from_attributes = True
