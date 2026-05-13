from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional

class OpinionBase(BaseModel):
    title: str
    content: str

class OpinionCreate(OpinionBase):
    pass

class OpinionUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    likes: Optional[int] = None
    is_deleted: Optional[bool] = None

class OpinionResponse(OpinionBase):
    id: UUID
    user_id: UUID
    username: Optional[str] = None
    author_first_name: Optional[str] = None
    author_last_name: Optional[str] = None
    likes: int
    dislikes: int
    user_reaction: Optional[str] = None
    is_deleted: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ReactionRequest(BaseModel):
    reaction: str # LIKE or DISLIKE
