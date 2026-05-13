from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, and_
from typing import List, Optional
from uuid import UUID

from app.models.simulation import ElectionSimulation, SimulationQuestion, SimulationVote
from app.schemas.simulation import SimulationCreate, SimulationUpdate, QuestionCreate


# ── Simulation CRUD ──────────────────────────────────────────────────────────

async def create_simulation(
    db: AsyncSession,
    obj_in: SimulationCreate,
    created_by: UUID
) -> ElectionSimulation:
    """Create a new simulation with its questions."""
    sim = ElectionSimulation(
        title_hu=obj_in.title_hu,
        title_en=obj_in.title_en,
        description_hu=obj_in.description_hu,
        description_en=obj_in.description_en,
        type=obj_in.type,
        status="DRAFT",
        created_by=created_by,
        starts_at=obj_in.starts_at,
        ends_at=obj_in.ends_at,
        allow_anonymous=obj_in.allow_anonymous,
        show_results_before_close=obj_in.show_results_before_close,
        use_constituencies=obj_in.use_constituencies,
        election_year=obj_in.election_year,
        constituency_type=obj_in.constituency_type,
    )
    db.add(sim)
    await db.flush()  # get sim.id before adding questions

    for q in obj_in.questions:
        question = SimulationQuestion(
            simulation_id=sim.id,
            question_hu=q.question_hu,
            question_en=q.question_en,
            type=q.type,
            options=[opt.model_dump() for opt in q.options],
            order_index=q.order_index,
            is_required=q.is_required,
            allow_multiple=q.allow_multiple,
        )
        db.add(question)

    await db.commit()
    await db.refresh(sim)
    return sim


async def get_simulation(db: AsyncSession, simulation_id: UUID) -> Optional[ElectionSimulation]:
    """Get a single simulation by ID."""
    result = await db.execute(select(ElectionSimulation).where(ElectionSimulation.id == simulation_id))
    return result.scalars().first()


async def get_simulations(
    db: AsyncSession,
    skip: int = 0,
    limit: int = 50,
    status: Optional[str] = None
) -> List[ElectionSimulation]:
    """List simulations, optionally filtered by status."""
    query = select(ElectionSimulation).order_by(ElectionSimulation.created_at.desc())
    if status:
        query = query.where(ElectionSimulation.status == status)
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return list(result.scalars().all())


async def update_simulation(
    db: AsyncSession,
    simulation: ElectionSimulation,
    obj_in: SimulationUpdate
) -> ElectionSimulation:
    data = obj_in.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(simulation, field, value)
    db.add(simulation)
    await db.commit()
    await db.refresh(simulation)
    return simulation


async def update_simulation_status(
    db: AsyncSession,
    simulation: ElectionSimulation,
    status: str
) -> ElectionSimulation:
    simulation.status = status
    db.add(simulation)
    await db.commit()
    await db.refresh(simulation)
    return simulation


async def delete_simulation(db: AsyncSession, simulation: ElectionSimulation) -> None:
    await db.delete(simulation)
    await db.commit()


# ── Questions CRUD ────────────────────────────────────────────────────────────

async def get_questions(db: AsyncSession, simulation_id: UUID) -> List[SimulationQuestion]:
    result = await db.execute(
        select(SimulationQuestion)
        .where(SimulationQuestion.simulation_id == simulation_id)
        .order_by(SimulationQuestion.order_index)
    )
    return list(result.scalars().all())


async def add_question(
    db: AsyncSession,
    simulation_id: UUID,
    q: QuestionCreate
) -> SimulationQuestion:
    question = SimulationQuestion(
        simulation_id=simulation_id,
        question_hu=q.question_hu,
        question_en=q.question_en,
        type=q.type,
        options=[opt.model_dump() for opt in q.options],
        order_index=q.order_index,
        is_required=q.is_required,
        allow_multiple=q.allow_multiple,
    )
    db.add(question)
    await db.commit()
    await db.refresh(question)
    return question


async def delete_question(db: AsyncSession, question_id: UUID) -> None:
    result = await db.execute(select(SimulationQuestion).where(SimulationQuestion.id == question_id))
    q = result.scalars().first()
    if q:
        await db.delete(q)
        await db.commit()


# ── Voting ────────────────────────────────────────────────────────────────────

async def get_user_vote(
    db: AsyncSession,
    simulation_id: UUID,
    user_id: UUID
) -> Optional[SimulationVote]:
    result = await db.execute(
        select(SimulationVote).where(
            and_(
                SimulationVote.simulation_id == simulation_id,
                SimulationVote.user_id == user_id
            )
        )
    )
    return result.scalars().first()


async def submit_vote(
    db: AsyncSession,
    simulation_id: UUID,
    user_id: Optional[UUID],
    answers: list,
    constituency_id: Optional[UUID] = None,
) -> SimulationVote:
    vote = SimulationVote(
        simulation_id=simulation_id,
        user_id=user_id,
        constituency_id=constituency_id,
        answers=answers
    )
    db.add(vote)
    await db.commit()
    await db.refresh(vote)
    return vote


async def get_total_votes(db: AsyncSession, simulation_id: UUID) -> int:
    result = await db.execute(
        select(func.count(SimulationVote.id)).where(SimulationVote.simulation_id == simulation_id)
    )
    return result.scalar() or 0


# ── Results ───────────────────────────────────────────────────────────────────

async def compute_results(db: AsyncSession, simulation_id: UUID) -> dict:
    """Compute aggregated results for a simulation."""
    questions = await get_questions(db, simulation_id)
    total_votes = await get_total_votes(db, simulation_id)

    # Fetch all votes for this simulation
    votes_result = await db.execute(
        select(SimulationVote).where(SimulationVote.simulation_id == simulation_id)
    )
    votes = list(votes_result.scalars().all())

    question_results = []
    for question in questions:
        # Tally votes per option
        tally: dict = {opt["id"]: 0 for opt in question.options}
        responders = 0

        for vote in votes:
            for answer in vote.answers:
                if answer.get("question_id") == str(question.id):
                    responders += 1
                    for opt_id in answer.get("selected_options", []):
                        if opt_id in tally:
                            tally[opt_id] += 1

        options_out = []
        for opt in question.options:
            count = tally.get(opt["id"], 0)
            pct = round((count / responders * 100) if responders > 0 else 0, 1)
            options_out.append({
                "option_id": opt["id"],
                "label_hu": opt.get("label_hu", ""),
                "label_en": opt.get("label_en", ""),
                "vote_count": count,
                "percentage": pct,
                "color": opt.get("color", "#3B82F6"),
            })

        question_results.append({
            "question_id": str(question.id),
            "question_hu": question.question_hu,
            "question_en": question.question_en,
            "type": question.type,
            "total_responses": responders,
            "options": options_out,
        })

    return {
        "simulation_id": simulation_id,
        "total_votes": total_votes,
        "questions": question_results,
    }
