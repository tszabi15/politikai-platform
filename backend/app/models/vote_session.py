import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class VoteSession(Base):
    __tablename__ = "vote_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    promise_id = Column(UUID(as_uuid=True), ForeignKey("promises.id"), nullable=False, index=True)
    started_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    is_active = Column(Boolean, default=True, index=True)
    result = Column(String, nullable=True) # KEPT, BROKEN, PARTIAL, or null while active
    
    started_at = Column(DateTime, default=datetime.utcnow)
    ended_at = Column(DateTime, nullable=True)

    promise = relationship("Promise", back_populates="vote_sessions")
    starter = relationship("User", backref="started_vote_sessions")
