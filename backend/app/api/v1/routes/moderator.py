from fastapi import APIRouter, Depends, HTTPException, status, Body
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any, Optional
from uuid import UUID
from datetime import datetime, timedelta
from app.api.v1 import deps
from app.models.user import User
from app.models.moderator_vote import ModeratorVote, ModeratorVoteStatus
from app.schemas.moderator_vote import ModeratorVoteCreate, ModeratorVoteResponse, ModeratorVoteCast
from app.services import audit
from sqlalchemy.future import select
from app.core.config import settings

router = APIRouter()

@router.post("/removal-vote", response_model=ModeratorVoteResponse)
async def initiate_removal_vote(
    *,
    db: AsyncSession = Depends(deps.get_db),
    obj_in: ModeratorVoteCreate,
    current_user: User = Depends(deps.RoleChecker(["MODERATOR", "ADMIN"]))
) -> Any:
    """Initiate a vote to remove a moderator (Mod/Admin only)."""
    # Check if target is a moderator
    result = await db.execute(select(User).where(User.id == obj_in.target_moderator_id))
    target = result.scalars().first()
    if not target or target.role != "MODERATOR":
        raise HTTPException(status_code=400, detail="Target is not an active moderator")
    
    # Cannot target yourself
    if target.id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot initiate a vote against yourself")

    db_obj = ModeratorVote(
        target_moderator_id=obj_in.target_moderator_id,
        initiated_by=current_user.id,
        status=ModeratorVoteStatus.PENDING,
        starts_at=obj_in.starts_at or datetime.utcnow(),
        expires_at=obj_in.expires_at
    )
    db.add(db_obj)
    
    await audit.log_action(
        db,
        user_id=current_user.id,
        action="INITIATE_MODERATOR_REMOVAL",
        target_type="USER",
        target_id=obj_in.target_moderator_id,
        details=f"Removal vote started against {target.username} (Initiated by {current_user.username})"
    )
    
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

@router.patch("/removal-vote/{vote_id}/cast", response_model=ModeratorVoteResponse)
async def cast_moderator_vote(
    *,
    db: AsyncSession = Depends(deps.get_db),
    vote_id: UUID,
    obj_in: ModeratorVoteCast,
    current_user: User = Depends(deps.get_current_active_user)
) -> Any:
    """Cast a vote in an active moderator removal session (Any user)."""
    result = await db.execute(select(ModeratorVote).where(ModeratorVote.id == vote_id))
    vote_session = result.scalars().first()
    if not vote_session or vote_session.status != ModeratorVoteStatus.PENDING:
        raise HTTPException(status_code=404, detail="Active vote session not found")
    
    # Check if started
    if vote_session.starts_at and vote_session.starts_at > datetime.utcnow():
        raise HTTPException(status_code=400, detail="This vote session has not started yet")

    # Check participation
    from app.models.moderator_vote import ModeratorVoteParticipation
    part_stmt = select(ModeratorVoteParticipation).where(
        ModeratorVoteParticipation.vote_id == vote_id,
        ModeratorVoteParticipation.user_id == current_user.id
    )
    part_res = await db.execute(part_stmt)
    if part_res.scalars().first():
        raise HTTPException(status_code=400, detail="You have already voted in this session")

    # Record participation
    participation = ModeratorVoteParticipation(
        vote_id=vote_id,
        user_id=current_user.id,
        vote_type=1 if obj_in.approve else -1
    )
    db.add(participation)

    if obj_in.approve:
        vote_session.votes_for += 1
    else:
        vote_session.votes_against += 1
    
    db.add(vote_session)
    await db.commit()
    await db.refresh(vote_session)
    return vote_session

@router.patch("/removal-vote/{vote_id}/resolve", response_model=Any)
async def resolve_moderator_vote(
    *,
    db: AsyncSession = Depends(deps.get_db),
    vote_id: UUID,
    current_user: User = Depends(deps.RoleChecker(["ADMIN"]))
) -> Any:
    """Resolve a moderator removal vote with the 70% threshold logic."""
    result = await db.execute(select(ModeratorVote).where(ModeratorVote.id == vote_id))
    vote_session = result.scalars().first()
    if not vote_session or vote_session.status != ModeratorVoteStatus.PENDING:
        raise HTTPException(status_code=404, detail="Active vote session not found")
    
    total_votes = vote_session.votes_for + vote_session.votes_against
    
    # Quorum check: Minimum 3 participants required
    if total_votes < 3:
        vote_session.status = ModeratorVoteStatus.CANCELLED
        vote_session.resolved_at = datetime.utcnow()
        db.add(vote_session)
        await db.commit()
        raise HTTPException(status_code=400, detail="Insufficient participation (minimum 3 votes required)")

    threshold = settings.MODERATOR_REMOVAL_THRESHOLD  # 0.70
    success = (vote_session.votes_for / total_votes) > threshold
    
    vote_session.status = ModeratorVoteStatus.RESOLVED
    vote_session.resolved_at = datetime.utcnow()
    
    if success:
        # Demote the moderator
        res = await db.execute(select(User).where(User.id == vote_session.target_moderator_id))
        target = res.scalars().first()
        if target:
            old_role = target.role
            target.role = "USER"
            db.add(target)
            
            await audit.log_action(
                db,
                user_id=current_user.id,
                action="MODERATOR_REMOVED",
                target_type="USER",
                target_id=target.id,
                details=f"Moderator removed after vote ({vote_session.votes_for}/{total_votes})"
            )
            
    db.add(vote_session)
    await db.commit()
    return {"status": "resolved", "removed": success, "votes_for": vote_session.votes_for, "total": total_votes}

@router.delete("/removal-vote/{vote_id}", status_code=204)
async def cancel_moderator_vote(
    *,
    db: AsyncSession = Depends(deps.get_db),
    vote_id: UUID,
    current_user: User = Depends(deps.RoleChecker(["ADMIN"]))
) -> None:
    """Cancel a moderator removal vote session without results (Admin only)."""
    print(f"[DEBUG] cancel_moderator_vote called for vote_id: {vote_id} by user: {current_user.username}")
    result = await db.execute(select(ModeratorVote).where(ModeratorVote.id == vote_id))
    vote_session = result.scalars().first()
    if not vote_session or vote_session.status != ModeratorVoteStatus.PENDING:
        raise HTTPException(status_code=404, detail="Active vote session not found")
    
    vote_session.status = ModeratorVoteStatus.CANCELLED
    vote_session.resolved_at = datetime.utcnow()
    
    db.add(vote_session)
    await db.commit()
    return None

@router.get("/active-votes", response_model=List[ModeratorVoteResponse])
async def read_active_moderator_votes(
    db: AsyncSession = Depends(deps.get_db),
    current_user: Optional[User] = Depends(deps.get_current_user_optional)
) -> Any:
    """
    Retrieve all pending moderator removal votes.
    Open to all users (including guests) to ensure the voting widget is visible.
    """
    stmt = select(ModeratorVote).where(ModeratorVote.status == "PENDING")
    result = await db.execute(stmt)
    votes = result.scalars().all()
    
    # Scheduled votes are visible to all so the widget can show "starting soon".
    return votes

@router.post("/link-politician", response_model=Any)
async def link_registered_user_to_politician(
    *,
    db: AsyncSession = Depends(deps.get_db),
    link_data: Any = Body(...),
    current_user: User = Depends(deps.RoleChecker(["MODERATOR", "ADMIN"]))
) -> Any:
    """Link a registered User to a Politician record (Admin/Mod only)."""
    from app.models.politician import Politician
    from app.models.user import User as UserModel
    
    # link_data is expected to have user_id and politician_id
    user_id = link_data.get("user_id")
    politician_id = link_data.get("politician_id")
    
    if not user_id or not politician_id:
        raise HTTPException(status_code=400, detail="user_id and politician_id are required")

    # Verify user exists
    user_res = await db.execute(select(UserModel).where(UserModel.id == user_id))
    user = user_res.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Verify politician exists
    pol_res = await db.execute(select(Politician).where(Politician.id == politician_id))
    politician = pol_res.scalars().first()
    if not politician:
        raise HTTPException(status_code=404, detail="Politician not found")
        
    # Perform link
    politician.verified_user_id = user_id
    # Upgrade user role to POLITICIAN if they are a regular USER
    if user.role == "USER":
        user.role = "POLITICIAN"
        
    db.add(politician)
    db.add(user)
    
    await audit.log_action(
        db,
        user_id=current_user.id,
        action="LINK_POLITICIAN",
        target_type="POLITICIAN",
        target_id=politician_id,
        details=f"Linked user {user.username} (ID: {user_id}) as verified actor for politician {politician.name}"
    )
    
    await db.commit()
    return {"status": "success", "message": f"User {user.username} linked to {politician.name}"}
