from pydantic import BaseModel, Field
from typing import List, Optional, Any
from datetime import datetime
from uuid import UUID


class ConstituencyResponse(BaseModel):
    id: UUID
    name_hu: str
    name_en: str
    code: str
    type: str
    region: Optional[str]
    county: Optional[str]
    description: Optional[str]
    is_active: bool
    order_index: int

    model_config = {"from_attributes": True}


class CandidateCreate(BaseModel):
    constituency_id: Optional[str] = None   # null = national party-list candidate
    name: str = Field(..., max_length=200)
    party_name: Optional[str] = None
    party_color: Optional[str] = None
    party_id: Optional[str] = None
    politician_id: Optional[str] = None
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    order_index: int = 0
    # PARTY_LIST | CONSTITUENCY | MAYOR | COUNCIL
    ballot_type: str = "CONSTITUENCY"


class CandidateResponse(BaseModel):
    id: UUID
    simulation_id: UUID
    constituency_id: Optional[UUID]
    name: str
    party_name: Optional[str]
    party_color: Optional[str]
    party_id: Optional[UUID]
    politician_id: Optional[UUID]
    bio: Optional[str]
    photo_url: Optional[str]
    order_index: int
    ballot_type: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ConstituencyResultEntry(BaseModel):
    constituency_id: str
    constituency_name_hu: str
    constituency_name_en: str
    county: Optional[str]
    region: Optional[str]
    total_voters: int
    candidates: List[Any]  # name, vote_count, percentage, party_name, party_color


class ConstituencyResults(BaseModel):
    simulation_id: UUID
    title_hu: str
    title_en: str
    total_votes: int
    by_constituency: List[ConstituencyResultEntry]
