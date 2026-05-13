from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.promise import Promise
from app.schemas.promise import PromiseCreate, PromiseUpdate

from sqlalchemy.orm import selectinload
from app.models.vote_session import VoteSession

async def get_promise(db: AsyncSession, promise_id: UUID) -> Promise | None:
    result = await db.execute(
        select(Promise)
        .options(selectinload(Promise.vote_sessions))
        .where(Promise.id == promise_id)
    )
    db_promise = result.scalars().first()
    if db_promise:
        db_promise.active_session = next((s for s in db_promise.vote_sessions if s.is_active), None)
    return db_promise

async def get_promises_by_politician(db: AsyncSession, politician_id: UUID, skip: int = 0, limit: int = 100) -> list[Promise]:
    result = await db.execute(
        select(Promise)
        .options(selectinload(Promise.vote_sessions))
        .where(Promise.politician_id == politician_id)
        .offset(skip)
        .limit(limit)
    )
    promises = list(result.scalars().all())
    for p in promises:
        p.active_session = next((s for s in p.vote_sessions if s.is_active), None)
    return promises

async def create_promise(db: AsyncSession, promise: PromiseCreate) -> Promise:
    db_promise = Promise(**promise.model_dump())
    db.add(db_promise)
    await db.commit()
    await db.refresh(db_promise)
    return db_promise

async def update_promise(db: AsyncSession, db_promise: Promise, promise_in: PromiseUpdate) -> Promise:
    update_data = promise_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_promise, field, value)
    db.add(db_promise)
    await db.commit()
    await db.refresh(db_promise)
    return db_promise
