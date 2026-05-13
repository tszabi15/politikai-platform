import asyncio
from sqlalchemy import text
from app.core.database import engine

async def check_table():
    async with engine.connect() as conn:
        res = await conn.execute(text("SELECT column_name, data_type, udt_name FROM information_schema.columns WHERE table_name = 'comments' AND column_name = 'target_type'"))
        row = res.fetchone()
        if row:
            print(f"Column: {row[0]}, DataType: {row[1]}, UDTName: {row[2]}")
        else:
            print("Column not found")

if __name__ == "__main__":
    asyncio.run(check_table())
