from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel

class PromiseBase(BaseModel):
    title_hu: str
    title_en: str
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    category: Optional[str] = None
    status: str = "PENDING"

class PromiseCreate(PromiseBase):
    politician_id: UUID

class PromiseUpdate(BaseModel):
    title_hu: Optional[str] = None
    title_en: Optional[str] = None
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None

from app.schemas.vote_session import VoteSessionResponse

class PromiseResponse(PromiseBase):
    id: UUID
    politician_id: UUID
    created_at: datetime
    updated_at: datetime
    active_session: Optional[VoteSessionResponse] = None

    class Config:
        from_attributes = True

class PromiseListResponse(BaseModel):
    data: list[PromiseResponse]
    meta: dict
