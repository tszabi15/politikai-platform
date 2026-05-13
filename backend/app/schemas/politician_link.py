from pydantic import BaseModel
from uuid import UUID

class PoliticianLink(BaseModel):
    user_id: UUID
    politician_id: UUID
