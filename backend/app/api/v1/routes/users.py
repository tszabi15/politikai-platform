from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Any, Optional, List
from uuid import UUID
from pydantic import BaseModel
from app.api.v1.deps import get_db, get_current_active_user, RoleChecker
from app.models.user import User
from app.schemas.user import UserPasswordUpdate, UserResponse, UserUpdate

class UserRoleUpdate(BaseModel):
    role: str

class UserStatusUpdate(BaseModel):
    is_active: bool

router = APIRouter()

@router.get("/me", response_model=UserResponse)
async def read_user_me(
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """Get current user."""
    return current_user

@router.patch("/me", response_model=UserResponse)
async def update_my_profile(
    *,
    db: AsyncSession = Depends(get_db),
    obj_in: UserUpdate,
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """Update current user's profile."""
    if obj_in.email:
        stmt = select(User).where(User.email == obj_in.email).where(User.id != current_user.id)
        res = await db.execute(stmt)
        if res.scalars().first():
             raise HTTPException(status_code=400, detail="Email already registered")
    
    update_data = obj_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(current_user, field, value)
        
    db.add(current_user)
    await db.commit()
    await db.refresh(current_user)
    return current_user

@router.patch("/me/password", response_model=Any)
async def change_password(
    *,
    db: AsyncSession = Depends(get_db),
    password_in: UserPasswordUpdate,
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """Change current user's password."""
    from app.core.security import verify_password, get_password_hash
    if not verify_password(password_in.old_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Incorrect old password")
    
    current_user.password_hash = get_password_hash(password_in.new_password)
    db.add(current_user)
    await db.commit()
    return {"message": "Password updated successfully"}

@router.delete("/me", response_model=Any)
async def delete_my_account(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    """Soft-delete current user's account."""
    current_user.is_active = False
    current_user.is_deleted = True
    db.add(current_user)
    await db.commit()
    return {"message": "Account deactivated successfully"}

@router.get("/me/following")
async def get_my_following(
    page: int = 1,
    limit: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
) -> Any:
    from sqlalchemy import select, func
    from app.models.social import Follow
    
    offset = (page - 1) * limit
    stmt = select(Follow).where(Follow.follower_id == current_user.id).offset(offset).limit(limit)
    result = await db.execute(stmt)
    follows = result.scalars().all()
    
    count_stmt = select(func.count()).select_from(Follow).where(Follow.follower_id == current_user.id)
    total = await db.scalar(count_stmt) or 0
    
    data = [{"politician_id": str(f.politician_id), "created_at": f.created_at.isoformat()} for f in follows]
    return {
        "data": data,
        "meta": {"total": total, "page": page}
    }
@router.get("/moderators", response_model=List[UserResponse])
async def list_moderators(
    db: AsyncSession = Depends(get_db)
) -> Any:
    """List all users with MODERATOR role (Public)."""
    result = await db.execute(
        select(User)
        .where(User.role == "MODERATOR")
        .where(User.is_active == True)
        .where(User.is_deleted == False)
    )
    return result.scalars().all()


# ---------------------------------------------------------------------------
# Admin: User Management
# ---------------------------------------------------------------------------

VALID_ROLES = {"USER", "MODERATOR", "JOURNALIST", "POLITICIAN", "ADMIN"}

@router.get("/admin/all", response_model=List[UserResponse])
async def admin_list_users(
    q: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"])),
) -> Any:
    """List all users (ADMIN only). Supports search by username or email."""
    query = select(User).where(User.is_deleted == False)
    if q:
        search = f"%{q}%"
        query = query.where(or_(User.username.ilike(search), User.email.ilike(search)))
    query = query.offset(skip).limit(limit)
    result = await db.execute(query)
    return result.scalars().all()


@router.patch("/admin/{user_id}/role", response_model=UserResponse)
async def admin_update_user_role(
    user_id: UUID,
    role_in: UserRoleUpdate,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"])),
) -> Any:
    """Update a user's role (ADMIN only)."""
    if role_in.role not in VALID_ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Valid roles: {VALID_ROLES}")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = role_in.role
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@router.patch("/admin/{user_id}/status", response_model=UserResponse)
async def admin_update_user_status(
    user_id: UUID,
    status_in: UserStatusUpdate,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"])),
) -> Any:
    """Activate or deactivate a user account (ADMIN only)."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = status_in.is_active
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user


@router.delete("/admin/{user_id}", status_code=204)
async def admin_delete_user(
    user_id: UUID,
    db: AsyncSession = Depends(get_db),
    current_admin: User = Depends(RoleChecker(["ADMIN"])),
) -> None:
    """Soft-delete a user account (ADMIN only). Cannot delete own account."""
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = False
    user.is_deleted = True
    db.add(user)
    await db.commit()
