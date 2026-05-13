from pydantic import BaseModel, HttpUrl
from uuid import UUID
from datetime import datetime
from typing import Optional
from enum import Enum

class NewsType(str, Enum):
    ORIGINAL = "ORIGINAL"
    LINKED = "LINKED"

class NewsArticleBase(BaseModel):
    title_hu: str
    title_en: str
    content_hu: str
    content_en: str
    external_url: Optional[str] = None
    type: NewsType = NewsType.ORIGINAL
    is_published: bool = True

class NewsArticleCreate(NewsArticleBase):
    pass

class NewsArticleUpdate(BaseModel):
    title_hu: Optional[str] = None
    title_en: Optional[str] = None
    content_hu: Optional[str] = None
    content_en: Optional[str] = None
    external_url: Optional[str] = None
    type: Optional[NewsType] = None
    is_published: Optional[bool] = None

class NewsArticleResponse(NewsArticleBase):
    id: UUID
    author_id: UUID
    username: Optional[str] = None
    author_first_name: Optional[str] = None
    author_last_name: Optional[str] = None
    views: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
