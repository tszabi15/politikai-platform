from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import Optional
from app.models.user import User
from app.schemas.user import UserCreate
from app.core.security import get_password_hash

async def get_user_by_email(db: AsyncSession, email: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.email == email))
    return result.scalars().first()

async def get_user_by_username(db: AsyncSession, username: str) -> Optional[User]:
    result = await db.execute(select(User).where(User.username == username))
    return result.scalars().first()

async def get_user_by_username_or_email(db: AsyncSession, identifier: str) -> Optional[User]:
    result = await db.execute(
        select(User).where((User.username == identifier) | (User.email == identifier))
    )
    return result.scalars().first()

async def create_user(db: AsyncSession, user_in: UserCreate) -> User:
    db_obj = User(
        email=user_in.email,
        username=user_in.username,
        password_hash=get_password_hash(user_in.password),
        language_pref=user_in.language_pref,
        first_name=user_in.first_name,
        last_name=user_in.last_name,
        role="USER"
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj
