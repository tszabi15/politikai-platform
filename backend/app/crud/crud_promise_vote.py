from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func
from app.models.promise_vote import PromiseVote
from app.schemas.promise_vote import PromiseVoteCreate

async def create_promise_vote(db: AsyncSession, vote_in: PromiseVoteCreate, user_id: UUID) -> PromiseVote:
    db_vote = PromiseVote(
        **vote_in.model_dump(),
        user_id=user_id
    )
    db.add(db_vote)
    await db.commit()
    await db.refresh(db_vote)
    return db_vote

async def get_user_vote_for_session(db: AsyncSession, session_id: UUID, user_id: UUID) -> PromiseVote | None:
    result = await db.execute(
        select(PromiseVote)
        .where(PromiseVote.vote_session_id == session_id)
        .where(PromiseVote.user_id == user_id)
    )
    return result.scalars().first()

async def get_vote_stats(db: AsyncSession, session_id: UUID) -> list:
    result = await db.execute(
        select(PromiseVote.vote, func.count(PromiseVote.id))
        .where(PromiseVote.vote_session_id == session_id)
        .group_by(PromiseVote.vote)
    )
    return result.all()
