from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict
from datetime import datetime
from uuid import UUID


class SimulationOption(BaseModel):
    id: str
    label_hu: str
    label_en: str
    party_id: Optional[str] = None
    politician_id: Optional[str] = None
    color: Optional[str] = "#3B82F6"


class QuestionCreate(BaseModel):
    question_hu: str
    question_en: str
    type: str = "SINGLE_CHOICE"  # PARTY_CHOICE, CANDIDATE_CHOICE, YES_NO, SINGLE_CHOICE, MULTI_CHOICE
    options: List[SimulationOption]
    order_index: int = 0
    is_required: bool = True
    allow_multiple: bool = False


class QuestionResponse(BaseModel):
    id: UUID
    simulation_id: UUID
    question_hu: str
    question_en: str
    type: str
    options: List[Dict[str, Any]]
    order_index: int
    is_required: bool
    allow_multiple: bool

    model_config = {"from_attributes": True}


class SimulationCreate(BaseModel):
    title_hu: str = Field(..., max_length=500)
    title_en: str = Field(..., max_length=500)
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    type: str = "CUSTOM"  # PARLIAMENTARY, EU, LOCAL, REFERENDUM, CUSTOM
    starts_at: Optional[datetime] = None
    ends_at: Optional[datetime] = None
    allow_anonymous: bool = False
    show_results_before_close: bool = True
    use_constituencies: bool = False
    election_year: Optional[int] = None
    constituency_type: Optional[str] = None  # PARLIAMENTARY | EU | MUNICIPAL_LARGE | MUNICIPAL_SMALL
    questions: List[QuestionCreate] = []


class SimulationUpdate(BaseModel):
    title_hu: Optional[str] = None
    title_en: Optional[str] = None
    description_hu: Optional[str] = None
    description_en: Optional[str] = None
    type: Optional[str] = None
    starts_at: Optional[datetime] = None
    ends_at: Optional[datetime] = None
    allow_anonymous: Optional[bool] = None
    show_results_before_close: Optional[bool] = None
    use_constituencies: Optional[bool] = None
    election_year: Optional[int] = None
    constituency_type: Optional[str] = None


class SimulationStatusUpdate(BaseModel):
    status: str  # DRAFT, ACTIVE, CLOSED


class SimulationResponse(BaseModel):
    id: UUID
    title_hu: str
    title_en: str
    description_hu: Optional[str]
    description_en: Optional[str]
    type: str
    status: str
    created_by: UUID
    starts_at: Optional[datetime]
    ends_at: Optional[datetime]
    allow_anonymous: bool
    show_results_before_close: bool
    use_constituencies: bool = False
    election_year: Optional[int] = None
    constituency_type: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    questions: List[QuestionResponse] = []
    total_votes: int = 0

    model_config = {"from_attributes": True}


class VoteAnswer(BaseModel):
    question_id: str
    selected_options: List[str]  # list of option IDs


class VoteSubmit(BaseModel):
    constituency_id: Optional[str] = None  # Required for PARLIAMENTARY simulations
    answers: List[VoteAnswer]


class OptionResult(BaseModel):
    option_id: str
    label_hu: str
    label_en: str
    vote_count: int
    percentage: float
    color: Optional[str] = "#3B82F6"


class QuestionResult(BaseModel):
    question_id: str
    question_hu: str
    question_en: str
    type: str
    total_responses: int
    options: List[OptionResult]


class SimulationResults(BaseModel):
    simulation_id: UUID
    title_hu: str
    title_en: str
    status: str
    total_votes: int
    questions: List[QuestionResult]
