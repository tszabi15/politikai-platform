import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class AdSlot(Base):
    __tablename__ = "ad_slots"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    company_name = Column(String, nullable=False)
    image_url = Column(String, nullable=False)
    target_url = Column(String, nullable=False)
    position = Column(String, nullable=False, index=True)  # e.g., 'SIDEBAR', 'FEED_INLINE'
    
    is_active = Column(Boolean, default=True, index=True)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    
    views = Column(Integer, default=0)
    clicks = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
