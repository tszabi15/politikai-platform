from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel

class PoliticianBase(BaseModel):
    name: str
    photo_url: Optional[str] = None
    bio_hu: Optional[str] = None
    bio_en: Optional[str] = None
    is_active: bool = True
    affiliation_type: str
    party_id: Optional[UUID] = None
    slug: str

class PoliticianCreate(PoliticianBase):
    pass

class PoliticianUpdate(BaseModel):
    name: Optional[str] = None
    photo_url: Optional[str] = None
    bio_hu: Optional[str] = None
    bio_en: Optional[str] = None
    is_active: Optional[bool] = None
    slug: Optional[str] = None

class PoliticianAffiliationUpdate(BaseModel):
    affiliation_type: str
    party_id: Optional[UUID] = None

class PoliticianResponse(PoliticianBase):
    id: UUID
    verified_user_id: Optional[UUID] = None
    popularity_score: float
    follower_count: int
    like_count: int
    dislike_count: int
    is_followed: bool = False
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class PoliticianListResponse(BaseModel):
    data: list[PoliticianResponse]
    meta: dict
