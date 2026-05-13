from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from uuid import UUID
from datetime import datetime

class UserBase(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    language_pref: str = "hu"

class UserCreate(UserBase):
    password: str = Field(..., min_length=8)
    first_name: Optional[str] = None
    last_name: Optional[str] = None

class UserUpdate(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=50)
    email: Optional[EmailStr] = None
    language_pref: Optional[str] = None
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email_newsletter: Optional[bool] = None
    email_promise_updates: Optional[bool] = None
    email_moderation_alerts: Optional[bool] = None
    constituency_id: Optional[UUID] = None

class UserInDBBase(UserBase):
    id: UUID
    role: str
    is_active: bool
    is_deleted: bool
    email_newsletter: Optional[bool] = True
    email_promise_updates: Optional[bool] = True
    email_moderation_alerts: Optional[bool] = True
    constituency_id: Optional[UUID] = None
    created_at: datetime
    updated_at: datetime
    avatar_url: Optional[str] = None
    bio: Optional[str] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None

    class Config:
        from_attributes = True

class UserPasswordUpdate(BaseModel):
    old_password: str = Field(..., min_length=8)
    new_password: str = Field(..., min_length=8)

class UserResponse(UserInDBBase):
    pass
