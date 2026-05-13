from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from uuid import UUID
from datetime import datetime
from decimal import Decimal

# Shared properties
class DonationBase(BaseModel):
    amount: Decimal = Field(..., gt=0, description="Donation amount")
    currency: str = Field(default="HUF", description="Currency code (e.g. HUF, EUR)")
    message: Optional[str] = Field(None, description="Optional message from the donor")

# Properties to validate on creation
class DonationCreate(DonationBase):
    pass

# Properties to validate on update (e.g. status updates from webhooks)
class DonationUpdate(BaseModel):
    status: Optional[str] = None
    stripe_payment_id: Optional[str] = None

# Properties visible to users
class DonationInDBBase(DonationBase):
    id: UUID
    user_id: Optional[UUID] = None
    status: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

class DonationResponse(DonationInDBBase):
    pass

# Internal properties (with stripe info)
class DonationInDB(DonationInDBBase):
    stripe_payment_id: Optional[str] = None
