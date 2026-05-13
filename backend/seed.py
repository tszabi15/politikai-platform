import asyncio
import uuid
import sys
import os

# Add parent directory to path so we can import from app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.core.security import get_password_hash
from app.models import User, Party, Politician, Promise, VoteSession

async def seed_data():
    async with SessionLocal() as session:
        print("Seeding database...")
        # 1. Create Admin and Moderator
        admin = User(
            id=uuid.uuid4(),
            email="admin@example.com",
            username="admin",
            password_hash=get_password_hash("admin123"),
            role="ADMIN",
            is_active=True
        )
        mod = User(
            id=uuid.uuid4(),
            email="mod@example.com",
            username="moderator",
            password_hash=get_password_hash("mod123"),
            role="MODERATOR",
            is_active=True
        )
        session.add_all([admin, mod])
        
        # 3. Create Parties
        party1 = Party(
            id=uuid.uuid4(),
            name_hu="Magyar Kétfarkú Kutya Párt",
            name_en="Hungarian Two-Tailed Dog Party",
            abbreviation="MKKP",
            color_hex="#00FF00",
            founded_year=2006,
            description_hu="Vicc párt, ami komolyan gondolja a viccet.",
            description_en="A joke party that takes jokes seriously.",
            slug="mkkp"
        )
        party2 = Party(
            id=uuid.uuid4(),
            name_hu="Fidesz - Magyar Polgári Szövetség",
            name_en="Fidesz - Hungarian Civic Alliance",
            abbreviation="FIDESZ",
            color_hex="#FF8C00",
            founded_year=1988,
            slug="fidesz"
        )
        session.add_all([party1, party2])
        await session.commit()
        
        # 4. Create Politicians
        pol1 = Politician(
            id=uuid.uuid4(),
            name="Kovács Gergely",
            bio_hu="Az MKKP társelnöke.",
            bio_en="Co-chair of MKKP.",
            affiliation_type="PARTY_MEMBER",
            party_id=party1.id,
            slug="kovacs-gergely",
            popularity_score=85.0,
            follower_count=12000,
            like_count=5000,
            dislike_count=200
        )
        pol2 = Politician(
            id=uuid.uuid4(),
            name="Orbán Viktor",
            bio_hu="Magyarország miniszterelnöke.",
            bio_en="Prime Minister of Hungary.",
            affiliation_type="PARTY_MEMBER",
            party_id=party2.id,
            slug="orban-viktor",
            popularity_score=60.0,
            follower_count=250000,
            like_count=150000,
            dislike_count=100000
        )
        pol3 = Politician(
            id=uuid.uuid4(),
            name="Hadházy Ákos",
            bio_hu="Egy független politikus.",
            bio_en="An independent politician.",
            affiliation_type="INDEPENDENT",
            party_id=None,
            slug="hadhazy-akos",
            popularity_score=75.0,
            follower_count=85000,
            like_count=60000,
            dislike_count=5000
        )
        session.add_all([pol1, pol2, pol3])
        await session.commit()
        
        # 5. Create Promises
        prom1 = Promise(
            id=uuid.uuid4(),
            politician_id=pol1.id,
            title_hu="Ingyen sör mindenkinek!",
            title_en="Free beer for everyone!",
            status="PENDING"
        )
        prom2 = Promise(
            id=uuid.uuid4(),
            politician_id=pol2.id,
            title_hu="Megvédjük a rezsicsökkentést.",
            title_en="We will protect the utility cost reduction.",
            status="COMPLETED"
        )
        session.add_all([prom1, prom2])
        await session.commit()
        
        print("Database seeding completed successfully.")
        print(f"Admin login: admin@example.com / admin123")
        print(f"Mod login: mod@example.com / mod123")

if __name__ == "__main__":
    asyncio.run(seed_data())
