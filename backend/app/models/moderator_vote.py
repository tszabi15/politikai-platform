import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Integer, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
import enum
from app.core.database import Base

class ModeratorVoteStatus(str, enum.Enum):
    PENDING = "PENDING"
    RESOLVED = "RESOLVED"
    CANCELLED = "CANCELLED"

class ModeratorVote(Base):
    __tablename__ = "moderator_votes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    target_moderator_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    initiated_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    status = Column(Enum(ModeratorVoteStatus, name="moderator_vote_status"), default=ModeratorVoteStatus.PENDING)
    votes_for = Column(Integer, default=0)
    votes_against = Column(Integer, default=0)
    
    starts_at = Column(DateTime, nullable=True) # If null, starts immediately
    expires_at = Column(DateTime, nullable=True) # If null, never expires (manual resolve)
    created_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    target_moderator = relationship("User", foreign_keys=[target_moderator_id])
    initiator = relationship("User", foreign_keys=[initiated_by])

class ModeratorVoteParticipation(Base):
    __tablename__ = "moderator_vote_participation"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    vote_id = Column(UUID(as_uuid=True), ForeignKey("moderator_votes.id"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    vote_type = Column(Integer, nullable=False) # 1 for FOR, -1 for AGAINST (or similar)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationship to vote if needed
    vote = relationship("ModeratorVote", backref="participations")
