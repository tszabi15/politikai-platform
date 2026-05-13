import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Integer, Float, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class Politician(Base):
    __tablename__ = "politicians"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name = Column(String, nullable=False, index=True)
    photo_url = Column(String, nullable=True)
    bio_hu = Column(String, nullable=True)
    bio_en = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, index=True)
    
    affiliation_type = Column(String, nullable=False) # INDEPENDENT or PARTY_MEMBER
    party_id = Column(UUID(as_uuid=True), ForeignKey("parties.id"), nullable=True)
    verified_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    popularity_score = Column(Float, default=0.0, index=True)
    follower_count = Column(Integer, default=0)
    like_count = Column(Integer, default=0)
    dislike_count = Column(Integer, default=0)
    
    slug = Column(String, unique=True, index=True, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    party = relationship("Party", back_populates="politicians")
    promises = relationship("Promise", back_populates="politician", cascade="all, delete-orphan")
    verified_user = relationship("User")
    reactions = relationship("PoliticianReaction", back_populates="politician", cascade="all, delete-orphan")
    followers = relationship("Follow", back_populates="politician", cascade="all, delete-orphan")
    popularity_snapshots = relationship("PopularitySnapshot", back_populates="politician", cascade="all, delete-orphan")
