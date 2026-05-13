from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.social import PoliticianReaction, Follow, ReactionType
from app.models.politician import Politician
from uuid import UUID

class CRUDSocial:
    async def follow(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID) -> bool:
        stmt = select(Follow).where(Follow.follower_id == user_id, Follow.politician_id == politician_id)
        result = await db.execute(stmt)
        if result.scalar_one_or_none():
            return False # already followed
            
        pol_stmt = select(Politician).where(Politician.id == politician_id).with_for_update()
        pol_result = await db.execute(pol_stmt)
        politician = pol_result.scalar_one_or_none()
        if not politician:
            raise ValueError("Politician not found")

        new_follow = Follow(follower_id=user_id, politician_id=politician_id)
        db.add(new_follow)
        politician.follower_count += 1
        return True
        
    async def unfollow(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID) -> bool:
        stmt = select(Follow).where(Follow.follower_id == user_id, Follow.politician_id == politician_id)
        result = await db.execute(stmt)
        follow = result.scalar_one_or_none()
        if not follow:
            return False # not followed
            
        pol_stmt = select(Politician).where(Politician.id == politician_id).with_for_update()
        pol_result = await db.execute(pol_stmt)
        politician = pol_result.scalar_one_or_none()

        await db.delete(follow)
        politician.follower_count -= 1
        return True
    
    async def react(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID, reaction: ReactionType) -> ReactionType:
        stmt = select(PoliticianReaction).where(
            PoliticianReaction.user_id == user_id, 
            PoliticianReaction.politician_id == politician_id
        )
        result = await db.execute(stmt)
        existing = result.scalar_one_or_none()

        pol_stmt = select(Politician).where(Politician.id == politician_id).with_for_update()
        pol_result = await db.execute(pol_stmt)
        politician = pol_result.scalar_one_or_none()
        if not politician:
            raise ValueError("Politician not found")

        if existing:
            if existing.reaction == reaction:
                return reaction
            
            # Switch reaction
            if existing.reaction == ReactionType.LIKE:
                politician.like_count -= 1
                politician.dislike_count += 1
            else:
                politician.dislike_count -= 1
                politician.like_count += 1
            existing.reaction = reaction
            return reaction
        else:
            new_reaction = PoliticianReaction(user_id=user_id, politician_id=politician_id, reaction=reaction)
            db.add(new_reaction)
            if reaction == ReactionType.LIKE:
                politician.like_count += 1
            else:
                politician.dislike_count += 1
            return reaction

    async def get_reaction(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID):
        stmt = select(PoliticianReaction).where(
            PoliticianReaction.user_id == user_id,
            PoliticianReaction.politician_id == politician_id
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    async def unreact(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID) -> bool:
        stmt = select(PoliticianReaction).where(
            PoliticianReaction.user_id == user_id, 
            PoliticianReaction.politician_id == politician_id
        )
        result = await db.execute(stmt)
        existing = result.scalar_one_or_none()
        if not existing:
            return False

        pol_stmt = select(Politician).where(Politician.id == politician_id).with_for_update()
        pol_result = await db.execute(pol_stmt)
        politician = pol_result.scalar_one_or_none()

        if existing.reaction == ReactionType.LIKE:
            politician.like_count -= 1
        else:
            politician.dislike_count -= 1
        await db.delete(existing)
        return True

    async def is_following(self, db: AsyncSession, *, user_id: UUID, politician_id: UUID) -> bool:
        stmt = select(Follow).where(Follow.follower_id == user_id, Follow.politician_id == politician_id)
        result = await db.execute(stmt)
        return result.scalar_one_or_none() is not None

crud_social = CRUDSocial()
