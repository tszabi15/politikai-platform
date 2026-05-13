import asyncio
import sys
import os
from sqlalchemy import select, func

# Add current directory to path so we can import from app
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal
from app.models.politician import Politician
from app.models.party import Party
from app.models.social import Follow, PoliticianReaction, ReactionType

async def sync_counters():
    async with SessionLocal() as session:
        print("Synchronizing counters...")
        
        # 1. Sync Politician Stats (Followers, Likes, Dislikes)
        politicians_stmt = select(Politician)
        res = await session.execute(politicians_stmt)
        politicians = res.scalars().all()
        
        for p in politicians:
            # Followers
            f_count_stmt = select(func.count()).select_from(Follow).where(Follow.politician_id == p.id)
            p.follower_count = await session.scalar(f_count_stmt) or 0
            
            # Likes
            l_count_stmt = select(func.count()).select_from(PoliticianReaction).where(
                PoliticianReaction.politician_id == p.id,
                PoliticianReaction.reaction == ReactionType.LIKE
            )
            p.like_count = await session.scalar(l_count_stmt) or 0
            
            # Dislikes
            d_count_stmt = select(func.count()).select_from(PoliticianReaction).where(
                PoliticianReaction.politician_id == p.id,
                PoliticianReaction.reaction == ReactionType.DISLIKE
            )
            p.dislike_count = await session.scalar(d_count_stmt) or 0
            
            print(f"Updated Politician {p.name}: F:{p.follower_count}, L:{p.like_count}, D:{p.dislike_count}")
            
        # 2. Sync Party Member Counts
        parties_stmt = select(Party)
        p_res = await session.execute(parties_stmt)
        parties = p_res.scalars().all()
        
        for party in parties:
            m_count_stmt = select(func.count()).select_from(Politician).where(Politician.party_id == party.id)
            party.member_count = await session.scalar(m_count_stmt) or 0
            print(f"Updated Party {party.abbreviation}: Members:{party.member_count}")
            
        await session.commit()
        print("All counters synchronized successfully.")

if __name__ == "__main__":
    asyncio.run(sync_counters())
