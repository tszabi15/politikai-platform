import asyncio
from sqlalchemy import text
from app.core.database import engine

async def check_enum():
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT enumlabel FROM pg_enum JOIN pg_type ON pg_enum.enumtypid = pg_type.oid WHERE pg_type.typname = 'target_type'"))
        print('Enum values:', [row[0] for row in res])

if __name__ == "__main__":
    asyncio.run(check_enum())
