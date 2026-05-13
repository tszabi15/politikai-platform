from uuid import UUID
from datetime import datetime
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.vote_session import VoteSession
from app.schemas.vote_session import VoteSessionCreate, VoteSessionUpdate

async def get_vote_session(db: AsyncSession, session_id: UUID) -> VoteSession | None:
    result = await db.execute(select(VoteSession).where(VoteSession.id == session_id))
    return result.scalars().first()

async def get_active_session_for_promise(db: AsyncSession, promise_id: UUID) -> VoteSession | None:
    result = await db.execute(
        select(VoteSession)
        .where(VoteSession.promise_id == promise_id)
        .where(VoteSession.is_active == True)
    )
    return result.scalars().first()

async def create_vote_session(db: AsyncSession, session_in: VoteSessionCreate, user_id: UUID) -> VoteSession:
    db_session = VoteSession(**session_in.model_dump(), started_by=user_id)
    db.add(db_session)
    await db.commit()
    await db.refresh(db_session)
    return db_session

async def close_vote_session(db: AsyncSession, db_session: VoteSession, result_value: str) -> VoteSession:
    db_session.is_active = False
    db_session.result = result_value
    db_session.ended_at = datetime.utcnow()
    db.add(db_session)
    await db.commit()
    await db.refresh(db_session)
    return db_session
