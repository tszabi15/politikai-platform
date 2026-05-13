from pydantic import BaseModel, UUID4, ConfigDict
from datetime import datetime
from typing import Optional
from app.models.social import ReactionType

class ReactionCreate(BaseModel):
    reaction: ReactionType

    model_config = ConfigDict(from_attributes=True)

class FollowResponse(BaseModel):
    id: UUID4
    follower_id: UUID4
    politician_id: UUID4
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class ReactionResponse(BaseModel):
    id: UUID4
    politician_id: UUID4
    user_id: UUID4
    reaction: ReactionType
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
