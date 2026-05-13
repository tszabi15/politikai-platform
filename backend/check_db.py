import asyncio
import os
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+asyncpg://postgres:postgres@localhost:5432/politikai_platform")

async def main():
    engine = create_async_engine(DATABASE_URL)
    async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    async with async_session() as session:
        count = await session.scalar(text("SELECT count(*) FROM constituencies"))
        print(f"Constituencies count: {count}")
    await engine.dispose()

if __name__ == "__main__":
    asyncio.run(main())
