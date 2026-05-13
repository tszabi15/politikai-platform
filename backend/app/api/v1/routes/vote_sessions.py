from typing import Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.v1.deps import get_db, get_current_user, RoleChecker
from app.crud.crud_vote_session import get_vote_session, get_active_session_for_promise, create_vote_session, close_vote_session
from app.crud.crud_promise import get_promise, update_promise
from app.crud.crud_promise_vote import create_promise_vote, get_user_vote_for_session, get_vote_stats
from app.schemas.vote_session import VoteSessionCreate, VoteSessionResponse
from app.schemas.promise import PromiseUpdate
from app.schemas.promise_vote import PromiseVoteCreate, PromiseVoteResponse, VoteStatsResponse, VoteStat
from app.models.user import User

router = APIRouter()

@router.post("", response_model=VoteSessionResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def start_vote_session(session_in: VoteSessionCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Any:
    """Start a new vote session for a promise (Admin/Mod only)."""
    promise = await get_promise(db, promise_id=session_in.promise_id)
    if not promise:
        raise HTTPException(status_code=404, detail="Promise not found")
        
    active_session = await get_active_session_for_promise(db, promise_id=session_in.promise_id)
    if active_session:
        raise HTTPException(status_code=400, detail="An active vote session already exists for this promise")
        
    # Mark the promise as ACTIVE
    await update_promise(db, db_promise=promise, promise_in=PromiseUpdate(status="ACTIVE"))
    
    return await create_vote_session(db, session_in=session_in, user_id=current_user.id)

@router.post("/{session_id}/vote", response_model=PromiseVoteResponse)
async def cast_vote(session_id: UUID, vote_in: PromiseVoteCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Any:
    """Cast a vote in an active session (Authenticated users only)."""
    if session_id != vote_in.vote_session_id:
        raise HTTPException(status_code=400, detail="Session ID mismatch")

    session = await get_vote_session(db, session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Vote Session not found")
    if not session.is_active:
        raise HTTPException(status_code=400, detail="Vote Session is closed")

    existing_vote = await get_user_vote_for_session(db, session_id=session_id, user_id=current_user.id)
    if existing_vote:
        raise HTTPException(status_code=400, detail="User has already voted in this session")

    return await create_promise_vote(db, vote_in=vote_in, user_id=current_user.id)

@router.get("/{session_id}/stats", response_model=VoteStatsResponse)
async def get_session_stats(session_id: UUID, db: AsyncSession = Depends(get_db)) -> Any:
    """Get current voting statistics for a session."""
    session = await get_vote_session(db, session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Vote Session not found")
    
    stats_raw = await get_vote_stats(db, session_id=session_id)
    total = sum(count for _, count in stats_raw)
    
    return VoteStatsResponse(
        session_id=session_id,
        total_votes=total,
        stats=[VoteStat(vote=v, count=c) for v, c in stats_raw]
    )

@router.patch("/{session_id}/close", response_model=VoteSessionResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def modify_close_vote_session(session_id: UUID, result: Optional[str] = None, auto_calculate: bool = False, db: AsyncSession = Depends(get_db)) -> Any:
    """Close an active vote session and set the promise result (Admin/Mod only)."""
    session = await get_vote_session(db, session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Vote Session not found")
    if not session.is_active:
        raise HTTPException(status_code=400, detail="Vote Session is already closed")

    if not result and not auto_calculate:
        raise HTTPException(status_code=400, detail="Must provide result or set auto_calculate=True")

    final_result = result
    if auto_calculate:
        stats_raw = await get_vote_stats(db, session_id=session_id)
        if not stats_raw:
            final_result = "PARTIAL" # Default fallback if no votes
        else:
            # majority
            stats_raw.sort(key=lambda x: x[1], reverse=True)
            final_result = stats_raw[0][0]

    if final_result not in ["KEPT", "BROKEN", "PARTIAL"]:
        raise HTTPException(status_code=400, detail="Invalid result.")
        
    promise = await get_promise(db, promise_id=session.promise_id)
    if promise:
        await update_promise(db, db_promise=promise, promise_in=PromiseUpdate(status=final_result))
        
    return await close_vote_session(db, db_session=session, result_value=final_result)


@router.post("/{session_id}/restart", response_model=VoteSessionResponse, dependencies=[Depends(RoleChecker(["ADMIN"]))])
async def restart_vote_session(session_id: UUID, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)) -> Any:
    """Close current session (if active) and start a new one for the same promise (Admin only)."""
    session = await get_vote_session(db, session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Vote Session not found")
        
    if session.is_active:
        await close_vote_session(db, db_session=session, result_value="RESTARTED")
        
    # Start a new session for the same promise
    new_session_in = VoteSessionCreate(promise_id=session.promise_id)
    
    # Also reset promise status to ACTIVE
    promise = await get_promise(db, promise_id=session.promise_id)
    if promise:
        await update_promise(db, db_promise=promise, promise_in=PromiseUpdate(status="ACTIVE"))
        
    return await create_vote_session(db, session_in=new_session_in, user_id=current_user.id)


@router.patch("/{session_id}/result-override", response_model=VoteSessionResponse, dependencies=[Depends(RoleChecker(["ADMIN"]))])
async def override_vote_result(session_id: UUID, result: str, db: AsyncSession = Depends(get_db)) -> Any:
    """Manually override the result of a vote session (and its promise). Admin only."""
    if result not in ["KEPT", "BROKEN", "PARTIAL"]:
        raise HTTPException(status_code=400, detail="Invalid result.")
        
    session = await get_vote_session(db, session_id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Vote Session not found")
        
    # Update session result
    session.result = result
    session.is_active = False # Ensure it's closed
    if not session.ended_at:
        session.ended_at = datetime.utcnow()
    
    db.add(session)
    
    # Update promise status
    promise = await get_promise(db, promise_id=session.promise_id)
    if promise:
        await update_promise(db, db_promise=promise, promise_in=PromiseUpdate(status=result))
        
    await db.commit()
    await db.refresh(session)
    return session
