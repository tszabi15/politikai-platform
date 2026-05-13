import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Column, Integer, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from app.core.database import Base


class Constituency(Base):
    """Static table of Hungarian electoral constituencies (OEVK + EU + Municipal)."""
    __tablename__ = "constituencies"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    name_hu = Column(String(300), nullable=False)
    name_en = Column(String(300), nullable=False)
    # e.g. "OEVK-001", "EP-HU", "MUN-BUDAPEST-01"
    code = Column(String(50), nullable=False, unique=True, index=True)
    # PARLIAMENTARY | EU | MUNICIPAL
    type = Column(String(30), nullable=False, index=True)
    region = Column(String(100), nullable=True)   # nagyrégió
    county = Column(String(100), nullable=True)   # megye / city
    description = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)
    order_index = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class SimulationCandidate(Base):
    """A candidate for a specific constituency within a simulation."""
    __tablename__ = "simulation_candidates"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4, index=True)
    simulation_id = Column(
        UUID(as_uuid=True),
        ForeignKey("election_simulations.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )
    constituency_id = Column(
        UUID(as_uuid=True),
        ForeignKey("constituencies.id", ondelete="CASCADE"),
        nullable=True,   # null = national candidate (party list)
        index=True
    )
    name = Column(String(200), nullable=False)
    party_name = Column(String(200), nullable=True)
    party_color = Column(String(10), nullable=True)   # #hex
    party_id = Column(UUID(as_uuid=True), ForeignKey("parties.id"), nullable=True)
    politician_id = Column(UUID(as_uuid=True), ForeignKey("politicians.id"), nullable=True)
    bio = Column(Text, nullable=True)
    photo_url = Column(String(500), nullable=True)
    order_index = Column(Integer, nullable=False, default=0)
    # PARTY_LIST | CONSTITUENCY | MAYOR | COUNCIL
    ballot_type = Column(String(30), nullable=False, default="CONSTITUENCY")
    created_at = Column(DateTime, default=datetime.utcnow)
