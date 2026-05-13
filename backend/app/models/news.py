import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, Integer, ForeignKey, Enum, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, backref
import enum
from app.core.database import Base

class NewsType(str, enum.Enum):
    ORIGINAL = "ORIGINAL"
    LINKED = "LINKED"

class TargetType(str, enum.Enum):
    NEWS = "NEWS"
    OPINION = "OPINION"
    PROMISE = "PROMISE"
    POLITICIAN = "POLITICIAN"
    PARTY = "PARTY"

class NewsArticle(Base):
    __tablename__ = "news_articles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    title_hu = Column(String, nullable=False)
    title_en = Column(String, nullable=False)
    content_hu = Column(String, nullable=False)
    content_en = Column(String, nullable=False)
    author_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    external_url = Column(String, nullable=True)
    type = Column(Enum(NewsType, name="news_type"), default=NewsType.ORIGINAL)
    is_published = Column(Boolean, default=True, index=True)
    views = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    author = relationship("User")

class Opinion(Base):
    __tablename__ = "opinions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    content = Column(String, nullable=False)
    likes = Column(Integer, default=0)
    dislikes = Column(Integer, default=0)
    is_deleted = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    target_type = Column(Enum(TargetType, name="target_type"), nullable=False, index=True)
    target_id = Column(UUID(as_uuid=True), nullable=False, index=True)
    parent_id = Column(UUID(as_uuid=True), ForeignKey("comments.id", ondelete="CASCADE"), nullable=True)
    content = Column(String, nullable=False)
    likes_count = Column(Integer, default=0)
    dislikes_count = Column(Integer, default=0)
    is_deleted = Column(Boolean, default=False)
    deleted_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", foreign_keys=[user_id])
    deleted_by_user = relationship("User", foreign_keys=[deleted_by])
    replies = relationship("Comment", backref=backref("parent", remote_side=[id]), cascade="all, delete-orphan")

class CommentReaction(Base):
    __tablename__ = "comment_reactions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    comment_id = Column(UUID(as_uuid=True), ForeignKey("comments.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reaction = Column(String, nullable=False) # LIKE, DISLIKE

    __table_args__ = (
        UniqueConstraint('comment_id', 'user_id', name='idx_unique_comment_reaction'),
    )

    comment = relationship("Comment", backref=backref("reactions", cascade="all, delete-orphan"))
    user = relationship("User")

class OpinionReaction(Base):
    __tablename__ = "opinion_reactions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    opinion_id = Column(UUID(as_uuid=True), ForeignKey("opinions.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    reaction = Column(String, nullable=False) # LIKE, DISLIKE

    __table_args__ = (
        UniqueConstraint('opinion_id', 'user_id', name='idx_unique_opinion_reaction'),
    )

    opinion = relationship("Opinion", backref=backref("reactions", cascade="all, delete-orphan"))
    user = relationship("User")
