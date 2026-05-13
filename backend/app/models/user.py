import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="USER", nullable=False)  # ADMIN, MODERATOR, JOURNALIST, POLITICIAN, USER, GUEST
    is_active = Column(Boolean, default=True)
    language_pref = Column(String, default="hu")
    first_name = Column(String, nullable=True)
    last_name = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True)
    bio = Column(String, nullable=True)
    email_newsletter = Column(Boolean, default=True)
    email_promise_updates = Column(Boolean, default=True)
    email_moderation_alerts = Column(Boolean, default=True)
    is_deleted = Column(Boolean, default=False)

    # Inhabitancy / Residence for electoral simulations
    constituency_id = Column(UUID(as_uuid=True), ForeignKey("constituencies.id", ondelete="SET NULL"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
