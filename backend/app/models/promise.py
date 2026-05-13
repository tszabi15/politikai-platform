import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class Promise(Base):
    __tablename__ = "promises"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    politician_id = Column(UUID(as_uuid=True), ForeignKey("politicians.id"), nullable=False, index=True)
    title_hu = Column(String, nullable=False)
    title_en = Column(String, nullable=False)
    description_hu = Column(String, nullable=True)
    description_en = Column(String, nullable=True)
    category = Column(String, nullable=True)
    status = Column(String, default="PENDING") # PENDING, COMPLETED, FAILED, ACTIVE
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    politician = relationship("Politician", back_populates="promises")
    vote_sessions = relationship("VoteSession", back_populates="promise")
