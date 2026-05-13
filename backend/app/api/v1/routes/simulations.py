from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any, Optional
from uuid import UUID

from app.api.v1 import deps
from app.crud import crud_simulation, crud_constituency
from app.schemas.simulation import (
    SimulationCreate, SimulationUpdate, SimulationResponse,
    SimulationResults, VoteSubmit, SimulationStatusUpdate, QuestionCreate, QuestionResponse
)
from app.schemas.constituency import ConstituencyResponse, CandidateCreate, CandidateResponse
from app.models.user import User

router = APIRouter()


def _check_admin(current_user: User) -> None:
    if current_user.role != "ADMIN":
        raise HTTPException(status_code=403, detail="Admin only")


def _sim_to_response(sim, questions=None, total_votes=0) -> dict:
    """Helper to build response dict from ORM object."""
    return {
        "id": sim.id,
        "title_hu": sim.title_hu,
        "title_en": sim.title_en,
        "description_hu": sim.description_hu,
        "description_en": sim.description_en,
        "type": sim.type,
        "status": sim.status,
        "created_by": sim.created_by,
        "starts_at": sim.starts_at,
        "ends_at": sim.ends_at,
        "allow_anonymous": sim.allow_anonymous,
        "show_results_before_close": sim.show_results_before_close,
        "use_constituencies": getattr(sim, "use_constituencies", False),
        "election_year": getattr(sim, "election_year", None),
        "constituency_type": getattr(sim, "constituency_type", None),
        "created_at": sim.created_at,
        "updated_at": sim.updated_at,
        "questions": questions or [],
        "total_votes": total_votes,
    }


# ── Constituency endpoints (public) ────────────────────────────────────────────

@router.get("/constituencies/list", response_model=List[ConstituencyResponse])
async def list_constituencies(
    type: Optional[str] = Query(None, description="PARLIAMENTARY | EU | MUNICIPAL"),
    county: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """List all electoral constituencies (public, static data)."""
    return await crud_constituency.get_constituencies(db, type=type, county=county, region=region)


@router.post("/constituencies/seed")
async def seed_constituencies_endpoint(
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Seed all 106 OEVKs + EU + Municipal constituencies (ADMIN only)."""
    _check_admin(current_user)
    count = await crud_constituency.seed_constituencies(db)
    return {"seeded": count, "message": f"{count} new constituencies added."}



# ── Public endpoints ──────────────────────────────────────────────────────────

@router.get("/", response_model=List[SimulationResponse])
async def list_simulations(
    db: AsyncSession = Depends(deps.get_db),
    status: Optional[str] = Query(None, description="Filter by status: DRAFT, ACTIVE, CLOSED"),
    skip: int = 0,
    limit: int = 50,
) -> Any:
    """List all simulations (public)."""
    sims = await crud_simulation.get_simulations(db, skip=skip, limit=limit, status=status)
    result = []
    for sim in sims:
        questions = await crud_simulation.get_questions(db, sim.id)
        total = await crud_simulation.get_total_votes(db, sim.id)
        result.append(_sim_to_response(sim, questions, total))
    return result


@router.get("/{simulation_id}", response_model=SimulationResponse)
async def get_simulation(
    simulation_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """Get simulation detail with all questions (public)."""
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    questions = await crud_simulation.get_questions(db, sim.id)
    total = await crud_simulation.get_total_votes(db, sim.id)
    return _sim_to_response(sim, questions, total)


@router.get("/{simulation_id}/results", response_model=SimulationResults)
async def get_results(
    simulation_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_current_user_optional),
) -> Any:
    """Get live results statistics (public if show_results_before_close, else after close)."""
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")

    # Allow viewing results if: simulation closed, OR show_results_before_close is True
    if sim.status != "CLOSED" and not sim.show_results_before_close:
        # Only admins can see results before close when restricted
        if not current_user or current_user.role != "ADMIN":
            raise HTTPException(status_code=403, detail="Results not available until simulation closes")

    results = await crud_simulation.compute_results(db, simulation_id)
    return {
        "simulation_id": simulation_id,
        "title_hu": sim.title_hu,
        "title_en": sim.title_en,
        "status": sim.status,
        **results,
    }


@router.get("/{simulation_id}/my-vote")
async def get_my_vote(
    simulation_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Check if the current user has already voted."""
    vote = await crud_simulation.get_user_vote(db, simulation_id, current_user.id)
    return {"voted": vote is not None, "answers": vote.answers if vote else None}


# ── Voting ────────────────────────────────────────────────────────────────────

@router.post("/{simulation_id}/vote")
async def submit_vote(
    simulation_id: UUID,
    vote_data: VoteSubmit,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Submit a vote for a simulation (one per user)."""
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    if sim.status != "ACTIVE":
        raise HTTPException(status_code=400, detail="Simulation is not active")

    existing = await crud_simulation.get_user_vote(db, simulation_id, current_user.id)
    if existing:
        raise HTTPException(status_code=409, detail="You have already voted in this simulation")

    # Validate constituency for PARLIAMENTARY simulations
    constituency_id = None
    if getattr(sim, "use_constituencies", False) and vote_data.constituency_id:
        from uuid import UUID as _UUID
        try:
            constituency_id = _UUID(vote_data.constituency_id)
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid constituency_id")

    answers = [{"question_id": str(a.question_id), "selected_options": a.selected_options} for a in vote_data.answers]
    await crud_simulation.submit_vote(db, simulation_id, current_user.id, answers, constituency_id=constituency_id)
    return {"status": "success", "message": "Szavazat r\u00f6gz\u00edtve!"}


# ── Admin endpoints ───────────────────────────────────────────────────────────

@router.post("/", response_model=SimulationResponse, status_code=201)
async def create_simulation(
    obj_in: SimulationCreate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Create a new election simulation (ADMIN only)."""
    _check_admin(current_user)
    sim = await crud_simulation.create_simulation(db, obj_in, current_user.id)
    questions = await crud_simulation.get_questions(db, sim.id)
    total = await crud_simulation.get_total_votes(db, sim.id)
    return _sim_to_response(sim, questions, total)


@router.put("/{simulation_id}", response_model=SimulationResponse)
async def update_simulation(
    simulation_id: UUID,
    obj_in: SimulationUpdate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Update simulation metadata (ADMIN only)."""
    _check_admin(current_user)
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    sim = await crud_simulation.update_simulation(db, sim, obj_in)
    questions = await crud_simulation.get_questions(db, sim.id)
    total = await crud_simulation.get_total_votes(db, sim.id)
    return _sim_to_response(sim, questions, total)


@router.patch("/{simulation_id}/status")
async def update_status(
    simulation_id: UUID,
    body: SimulationStatusUpdate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Activate or close a simulation (ADMIN only)."""
    _check_admin(current_user)
    if body.status not in ("DRAFT", "ACTIVE", "CLOSED"):
        raise HTTPException(status_code=422, detail="Invalid status")
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    sim = await crud_simulation.update_simulation_status(db, sim, body.status)
    return {"id": str(sim.id), "status": sim.status}


@router.delete("/{simulation_id}", status_code=204)
async def delete_simulation(
    simulation_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> None:
    """Delete a simulation (ADMIN only)."""
    _check_admin(current_user)
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    await crud_simulation.delete_simulation(db, sim)


@router.post("/{simulation_id}/questions", response_model=QuestionResponse, status_code=201)
async def add_question(
    simulation_id: UUID,
    q: QuestionCreate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Add a question to an existing simulation (ADMIN only)."""
    _check_admin(current_user)
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    question = await crud_simulation.add_question(db, simulation_id, q)
    return question


@router.delete("/{simulation_id}/questions/{question_id}", status_code=204)
async def delete_question(
    simulation_id: UUID,
    question_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> None:
    """Delete a question (ADMIN only)."""
    _check_admin(current_user)
    await crud_simulation.delete_question(db, question_id)


# ── Candidate management ───────────────────────────────────────────────────────

@router.get("/{simulation_id}/candidates", response_model=List[CandidateResponse])
async def list_candidates(
    simulation_id: UUID,
    constituency_id: Optional[UUID] = Query(None, description="Filter by constituency"),
    ballot_type: Optional[str] = Query(None),
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """List candidates for a simulation (optionally filtered by constituency). Public."""
    return await crud_constituency.get_candidates(db, simulation_id, constituency_id, ballot_type)


@router.post("/{simulation_id}/candidates", response_model=CandidateResponse, status_code=201)
async def add_candidate(
    simulation_id: UUID,
    data: CandidateCreate,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> Any:
    """Add a candidate to a simulation (ADMIN only)."""
    _check_admin(current_user)
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    return await crud_constituency.create_candidate(db, simulation_id, data)


@router.delete("/{simulation_id}/candidates/{candidate_id}", status_code=204)
async def delete_candidate(
    simulation_id: UUID,
    candidate_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_active_user),
) -> None:
    """Delete a candidate from a simulation (ADMIN only)."""
    _check_admin(current_user)
    await crud_constituency.delete_candidate(db, candidate_id)


@router.get("/{simulation_id}/results/by-constituency")
async def get_constituency_results(
    simulation_id: UUID,
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """Get results broken down by constituency (public)."""
    sim = await crud_simulation.get_simulation(db, simulation_id)
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")
    results = await crud_constituency.compute_constituency_results(db, simulation_id)
    return {
        "simulation_id": str(simulation_id),
        "title_hu": sim.title_hu,
        "title_en": sim.title_en,
        "total_votes": await crud_simulation.get_total_votes(db, simulation_id),
        "by_constituency": results,
    }
