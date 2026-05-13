import uuid
import enum
from datetime import datetime, date
from sqlalchemy import Column, String, Boolean, DateTime, Integer, Float, Date, ForeignKey, Enum, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class ReactionType(str, enum.Enum):
    LIKE = "LIKE"
    DISLIKE = "DISLIKE"

class PoliticianReaction(Base):
    __tablename__ = "politician_reaction"
    
    id = Column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    politician_id = Column(PG_UUID(as_uuid=True), ForeignKey("politicians.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reaction = Column(Enum(ReactionType, name="reaction_type"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('politician_id', 'user_id', name='idx_unique_user_reaction'),
    )

    politician = relationship("Politician", back_populates="reactions")
    user = relationship("User")

class Follow(Base):
    __tablename__ = "follow"
    
    id = Column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    follower_id = Column(PG_UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    politician_id = Column(PG_UUID(as_uuid=True), ForeignKey("politicians.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('follower_id', 'politician_id', name='idx_unique_user_follow'),
    )

    politician = relationship("Politician", back_populates="followers")
    follower = relationship("User")

class PopularitySnapshot(Base):
    __tablename__ = "popularity_snapshot"
    
    id = Column(PG_UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    politician_id = Column(PG_UUID(as_uuid=True), ForeignKey("politicians.id", ondelete="CASCADE"), nullable=False, index=True)
    popularity_score = Column(Float, default=0.0)
    like_count = Column(Integer, default=0)
    dislike_count = Column(Integer, default=0)
    follower_count = Column(Integer, default=0)
    promise_kept_count = Column(Integer, default=0)
    promise_broken_count = Column(Integer, default=0)
    snapshot_date = Column(Date, default=date.today, nullable=False)
    
    politician = relationship("Politician", back_populates="popularity_snapshots")
