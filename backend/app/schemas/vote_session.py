from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel

class VoteSessionBase(BaseModel):
    promise_id: UUID
    is_active: bool = True
    result: Optional[str] = None

class VoteSessionCreate(VoteSessionBase):
    pass

class VoteSessionUpdate(BaseModel):
    is_active: Optional[bool] = None
    result: Optional[str] = None
    ended_at: Optional[datetime] = None

class VoteSessionResponse(VoteSessionBase):
    id: UUID
    started_by: UUID
    started_at: datetime
    ended_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class VoteSessionListResponse(BaseModel):
    data: list[VoteSessionResponse]
    meta: dict
