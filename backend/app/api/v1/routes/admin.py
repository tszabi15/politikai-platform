from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any
from uuid import UUID
from app.api.v1 import deps
from app.models.user import User
from app.services import audit
from app.schemas.audit import AuditLogResponse
from sqlalchemy.future import select

router = APIRouter()

@router.patch("/users/{user_id}/role", response_model=Any)
async def update_user_role(
    user_id: UUID,
    role: str,
    db: AsyncSession = Depends(deps.get_db),
    current_user: User = Depends(deps.RoleChecker(["ADMIN"]))
) -> Any:
    """Admin-only: Update a user's role."""
    if role not in ["ADMIN", "MODERATOR", "POLITICIAN", "USER"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalars().first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    old_role = user.role
    user.role = role
    db.add(user)
    
    await audit.log_action(
        db,
        user_id=current_user.id,
        action="UPDATE_USER_ROLE",
        target_type="USER",
        target_id=user_id,
        details=f"Changed role from {old_role} to {role}"
    )
    
    await db.commit()
    return {"status": "success", "new_role": role}

@router.get("/audit-logs", response_model=List[AuditLogResponse])
async def read_audit_logs(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.RoleChecker(["ADMIN"]))
) -> Any:
    """Retrieve system audit logs."""
    return await audit.get_audit_logs(db, skip=skip, limit=limit)
