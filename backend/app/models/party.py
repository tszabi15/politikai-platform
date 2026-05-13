import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Integer
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class Party(Base):
    __tablename__ = "parties"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name_hu = Column(String, nullable=False)
    name_en = Column(String, nullable=False)
    abbreviation = Column(String, nullable=False, index=True)
    logo_url = Column(String, nullable=True)
    color_hex = Column(String, nullable=True)
    description_hu = Column(String, nullable=True)
    description_en = Column(String, nullable=True)
    founded_year = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True, index=True)
    website_url = Column(String, nullable=True)
    slug = Column(String, unique=True, index=True, nullable=False)
    member_count = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    politicians = relationship("Politician", back_populates="party")
