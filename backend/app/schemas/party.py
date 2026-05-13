from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel

class PartyBase(BaseModel):
    name_hu: str
    name_en: str
    abbreviation: str
    logo_url: Optional[str] = None
    color_hex: Optional[str] = "#000000"
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    founded_year: Optional[int] = None
    is_active: bool = True
    website_url: Optional[str] = None
    slug: str

class PartyCreate(PartyBase):
    pass

class PartyUpdate(BaseModel):
    name_hu: Optional[str] = None
    name_en: Optional[str] = None
    abbreviation: Optional[str] = None
    logo_url: Optional[str] = None
    color_hex: Optional[str] = None
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    founded_year: Optional[int] = None
    is_active: Optional[bool] = None
    website_url: Optional[str] = None
    slug: Optional[str] = None

class PartyResponse(PartyBase):
    id: UUID
    member_count: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class PartyListResponse(BaseModel):
    data: list[PartyResponse]
    meta: dict
