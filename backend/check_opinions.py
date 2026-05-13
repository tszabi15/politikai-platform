import asyncio
from sqlalchemy import text
from app.core.database import engine

async def check_opinions():
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT * FROM opinions LIMIT 1"))
        print(f"Columns: {res.keys()}")

if __name__ == "__main__":
    asyncio.run(check_opinions())
