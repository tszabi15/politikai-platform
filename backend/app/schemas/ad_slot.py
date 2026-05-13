from pydantic import BaseModel, ConfigDict, Field, HttpUrl
from typing import Optional
from uuid import UUID
from datetime import datetime

# Shared properties
class AdSlotBase(BaseModel):
    company_name: str = Field(..., description="Name of the company or advertiser")
    image_url: HttpUrl = Field(..., description="URL of the ad banner/image")
    target_url: HttpUrl = Field(..., description="URL to redirect to when clicked")
    position: str = Field(..., description="Position ID e.g., 'SIDEBAR', 'FEED_INLINE'")
    is_active: bool = True
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

# Properties to validate on creation
class AdSlotCreate(AdSlotBase):
    pass

# Properties to validate on update
class AdSlotUpdate(BaseModel):
    company_name: Optional[str] = None
    image_url: Optional[HttpUrl] = None
    target_url: Optional[HttpUrl] = None
    position: Optional[str] = None
    is_active: Optional[bool] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

# Properties visible to users
class AdSlotInDBBase(AdSlotBase):
    id: UUID
    views: int
    clicks: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class AdSlotResponse(AdSlotInDBBase):
    pass
