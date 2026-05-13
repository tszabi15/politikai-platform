import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.core.database import Base

class PromiseVote(Base):
    __tablename__ = "promise_votes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    promise_id = Column(UUID(as_uuid=True), ForeignKey("promises.id", ondelete="CASCADE"), nullable=False, index=True)
    vote_session_id = Column(UUID(as_uuid=True), ForeignKey("vote_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Vote options: KEPT, BROKEN, PARTIAL
    vote = Column(String, nullable=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('vote_session_id', 'user_id', name='idx_unique_user_vote_session'),
    )

    promise = relationship("Promise")
    vote_session = relationship("VoteSession", backref="votes")
    user = relationship("User")
