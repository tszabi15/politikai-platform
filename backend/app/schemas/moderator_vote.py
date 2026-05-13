from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional
from enum import Enum

class ModeratorVoteStatus(str, Enum):
    PENDING = "PENDING"
    RESOLVED = "RESOLVED"
    CANCELLED = "CANCELLED"

class ModeratorVoteBase(BaseModel):
    target_moderator_id: UUID

class ModeratorVoteCreate(ModeratorVoteBase):
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None

class ModeratorVoteResponse(ModeratorVoteBase):
    id: UUID
    initiated_by: UUID
    status: ModeratorVoteStatus
    votes_for: int
    votes_against: int
    starts_at: Optional[datetime] = None
    expires_at: Optional[datetime] = None
    created_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ModeratorVoteCast(BaseModel):
    approve: bool
