from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from typing import Literal

class PromiseVoteBase(BaseModel):
    promise_id: UUID
    vote_session_id: UUID
    vote: Literal["KEPT", "BROKEN", "PARTIAL"]

class PromiseVoteCreate(PromiseVoteBase):
    pass

class PromiseVoteResponse(PromiseVoteBase):
    id: UUID
    user_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class VoteStat(BaseModel):
    vote: str
    count: int

class VoteStatsResponse(BaseModel):
    session_id: UUID
    total_votes: int
    stats: list[VoteStat]
