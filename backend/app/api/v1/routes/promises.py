from typing import Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID

from app.api.v1.deps import get_db, RoleChecker
from app.crud.crud_promise import get_promise, get_promises_by_politician, create_promise, update_promise
from app.schemas.promise import PromiseCreate, PromiseUpdate, PromiseResponse, PromiseListResponse

router = APIRouter()

@router.get("/politician/{politician_id}", response_model=PromiseListResponse)
async def read_promises_by_politician(politician_id: UUID, skip: int = 0, limit: int = 20, lang: str = "hu", db: AsyncSession = Depends(get_db)) -> Any:
    """Retrieve all promises for a specific politician (Public)."""
    promises = await get_promises_by_politician(db, politician_id=politician_id, skip=skip, limit=limit)
    return {"data": promises, "meta": {"total": len(promises), "page": skip // limit + 1}}

@router.get("/{promise_id}", response_model=PromiseResponse)
async def read_promise(promise_id: UUID, lang: str = "hu", db: AsyncSession = Depends(get_db)) -> Any:
    """Retrieve a specific promise by ID."""
    promise = await get_promise(db, promise_id=promise_id)
    if not promise:
        raise HTTPException(status_code=404, detail="Promise not found")
    return promise

@router.post("", response_model=PromiseResponse, status_code=201, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def create_new_promise(promise_in: PromiseCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create a new promise (Admin/Mod only)."""
    return await create_promise(db, promise=promise_in)

@router.put("/{promise_id}", response_model=PromiseResponse, dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def update_existing_promise(promise_id: UUID, promise_in: PromiseUpdate, db: AsyncSession = Depends(get_db)) -> Any:
    """Update a promise (Admin/Mod only)."""
    promise = await get_promise(db, promise_id=promise_id)
    if not promise:
        raise HTTPException(status_code=404, detail="Promise not found")
    return await update_promise(db, db_promise=promise, promise_in=promise_in)

@router.delete("/{promise_id}", dependencies=[Depends(RoleChecker(["ADMIN", "MODERATOR"]))])
async def delete_promise(promise_id: UUID, db: AsyncSession = Depends(get_db)) -> Any:
    """Delete a promise (Admin/Mod only)."""
    from app.crud.crud_promise import crud_promise
    success = await crud_promise.delete(db, id=promise_id)
    if not success:
        raise HTTPException(status_code=404, detail="Promise not found")
    return {"status": "success", "message": "Promise deleted"}
