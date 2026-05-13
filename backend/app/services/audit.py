from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from typing import Optional, List
from sqlalchemy.future import select
from app.models.audit import AuditLog

async def log_action(
    db: AsyncSession,
    user_id: UUID,
    action: str,
    target_type: str,
    target_id: Optional[UUID] = None,
    details: Optional[str] = None
) -> AuditLog:
    """Centralized logging for administrative and moderator actions."""
    db_obj = AuditLog(
        user_id=user_id,
        action=action,
        target_type=target_type,
        target_id=target_id,
        details=details
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def get_audit_logs(
    db: AsyncSession, 
    skip: int = 0, 
    limit: int = 100
) -> List[AuditLog]:
    """Retrieve audit logs for review."""
    result = await db.execute(
        select(AuditLog)
        .order_by(AuditLog.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())
