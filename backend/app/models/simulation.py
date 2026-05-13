import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Column, Integer, Float, ForeignKey, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID, JSONB
from app.core.database import Base


class ElectionSimulation(Base):
    __tablename__ = "election_simulations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    title_hu = Column(String(500), nullable=False)
    title_en = Column(String(500), nullable=False)
    description_hu = Column(Text, nullable=True)
    description_en = Column(Text, nullable=True)
    # PARLIAMENTARY, EU, LOCAL, REFERENDUM, CUSTOM
    type = Column(String(50), nullable=False, default="CUSTOM")
    # DRAFT, ACTIVE, CLOSED
    status = Column(String(20), nullable=False, default="DRAFT")
    created_by = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    starts_at = Column(DateTime, nullable=True)
    ends_at = Column(DateTime, nullable=True)
    allow_anonymous = Column(Boolean, default=False)  # False = only logged-in users
    show_results_before_close = Column(Boolean, default=True)
    # Constituency support
    use_constituencies = Column(Boolean, default=False)  # True → dual-ballot system
    election_year = Column(Integer, nullable=True)
    # PARLIAMENTARY | EU | MUNICIPAL_LARGE | MUNICIPAL_SMALL
    constituency_type = Column(String(30), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class SimulationQuestion(Base):
    __tablename__ = "simulation_questions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    simulation_id = Column(UUID(as_uuid=True), ForeignKey("election_simulations.id", ondelete="CASCADE"), nullable=False)
    question_hu = Column(Text, nullable=False)
    question_en = Column(Text, nullable=False)
    # PARTY_CHOICE, CANDIDATE_CHOICE, YES_NO, SINGLE_CHOICE, MULTI_CHOICE
    type = Column(String(50), nullable=False, default="SINGLE_CHOICE")
    # JSON: [{"id": "opt1", "label_hu": "...", "label_en": "...", "party_id": null, "politician_id": null, "color": "#hex"}]
    options = Column(JSONB, nullable=False, default=list)
    order_index = Column(Integer, nullable=False, default=0)
    is_required = Column(Boolean, default=True)
    allow_multiple = Column(Boolean, default=False)  # for MULTI_CHOICE
    created_at = Column(DateTime, default=datetime.utcnow)


class SimulationVote(Base):
    __tablename__ = "simulation_votes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    simulation_id = Column(UUID(as_uuid=True), ForeignKey("election_simulations.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    # Records which constituency the voter selected (for PARLIAMENTARY simulations)
    constituency_id = Column(UUID(as_uuid=True), ForeignKey("constituencies.id"), nullable=True)
    # JSON: [{"question_id": "uuid", "selected_options": ["opt1", "opt2"]}]
    answers = Column(JSONB, nullable=False, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (UniqueConstraint("simulation_id", "user_id", name="uq_simulation_user_vote"),)
