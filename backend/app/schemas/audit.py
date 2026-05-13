from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import Optional

class AuditLogBase(BaseModel):
    action: str
    target_type: str
    target_id: Optional[UUID] = None
    details: Optional[str] = None

class AuditLogCreate(AuditLogBase):
    user_id: UUID

class AuditLogResponse(AuditLogBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    class Config:
        from_attributes = True
