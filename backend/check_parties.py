import asyncio
from sqlalchemy import text
from app.core.database import engine

async def check_parties():
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT id, name_hu, slug FROM parties"))
        rows = res.fetchall()
        for row in rows:
            print(f"ID: {row[0]}, Name: {row[1]}, Slug: {row[2]}")

if __name__ == "__main__":
    asyncio.run(check_parties())
