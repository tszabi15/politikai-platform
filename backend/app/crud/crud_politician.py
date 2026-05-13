from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import selectinload
from app.models.politician import Politician
from app.models.party import Party
from app.schemas.politician import PoliticianCreate, PoliticianUpdate


class CRUDPolitician:
    async def get(self, db: AsyncSession, id: UUID) -> Politician | None:
        """Retrieve a politician by primary key UUID."""
        result = await db.execute(
            select(Politician).options(selectinload(Politician.party)).where(Politician.id == id)
        )
        return result.scalars().first()

    async def get_by_slug(self, db: AsyncSession, slug: str) -> Politician | None:
        result = await db.execute(
            select(Politician).options(selectinload(Politician.party)).where(Politician.slug == slug)
        )
        return result.scalars().first()

    async def get_multi(
        self, 
        db: AsyncSession, 
        *, 
        skip: int = 0, 
        limit: int = 100, 
        q: str | None = None,
        party_id: UUID | None = None,
        sort: str | None = None
    ) -> list[Politician]:
        from sqlalchemy import or_, desc, asc
        query = select(Politician).options(selectinload(Politician.party)).where(Politician.is_active == True)
        
        if q:
            search_term = f"%{q}%"
            query = query.where(
                or_(
                    Politician.name.ilike(search_term),
                    Politician.bio_hu.ilike(search_term),
                    Politician.bio_en.ilike(search_term)
                )
            )
            
        if party_id:
            query = query.where(Politician.party_id == party_id)
            
        if sort == "popularity_desc":
            query = query.order_by(desc(Politician.popularity_score))
        elif sort == "popularity_asc":
            query = query.order_by(asc(Politician.popularity_score))
        elif sort == "name_asc":
            query = query.order_by(asc(Politician.name))
        elif sort == "name_desc":
            query = query.order_by(desc(Politician.name))
        elif sort == "followers_desc":
            query = query.order_by(desc(Politician.follower_count))
        else:
            query = query.order_by(desc(Politician.popularity_score))
            
        result = await db.execute(query.offset(skip).limit(limit))
        return list(result.scalars().all())

    async def create(self, db: AsyncSession, *, obj_in: PoliticianCreate) -> Politician:
        db_obj = Politician(**obj_in.model_dump())
        db.add(db_obj)
        
        if db_obj.party_id:
            party_stmt = select(Party).where(Party.id == db_obj.party_id).with_for_update()
            party_res = await db.execute(party_stmt)
            party = party_res.scalar_one_or_none()
            if party:
                party.member_count += 1
                
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def update(self, db: AsyncSession, *, db_obj: Politician, obj_in: PoliticianUpdate) -> Politician:
        old_party_id = db_obj.party_id
        update_data = obj_in.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_obj, field, value)
        
        new_party_id = db_obj.party_id
        if old_party_id != new_party_id:
            if old_party_id:
                old_p_stmt = select(Party).where(Party.id == old_party_id).with_for_update()
                old_p_res = await db.execute(old_p_stmt)
                old_party = old_p_res.scalar_one_or_none()
                if old_party:
                    old_party.member_count -= 1
            if new_party_id:
                new_p_stmt = select(Party).where(Party.id == new_party_id).with_for_update()
                new_p_res = await db.execute(new_p_stmt)
                new_party = new_p_res.scalar_one_or_none()
                if new_party:
                    new_party.member_count += 1

        db.add(db_obj)
        await db.commit()
        await db.refresh(db_obj)
        return db_obj

    async def delete(self, db: AsyncSession, *, slug: str) -> bool:
        result = await db.execute(select(Politician).where(Politician.slug == slug))
        politician = result.scalar_one_or_none()
        if not politician:
            return False
            
        if politician.party_id:
            party_stmt = select(Party).where(Party.id == politician.party_id).with_for_update()
            party_res = await db.execute(party_stmt)
            party = party_res.scalar_one_or_none()
            if party:
                party.member_count -= 1
                
        await db.delete(politician)
        await db.commit()
        return True


crud_politician = CRUDPolitician()


# ---------------------------------------------------------------------------
# Backwards-compatible standalone helpers (used by existing routes)
# ---------------------------------------------------------------------------

async def get_politician(db: AsyncSession, politician_id: UUID) -> Politician | None:
    return await crud_politician.get(db, politician_id)


async def get_politician_by_slug(db: AsyncSession, slug: str) -> Politician | None:
    return await crud_politician.get_by_slug(db, slug)


async def get_politicians(
    db: AsyncSession, 
    skip: int = 0, 
    limit: int = 100, 
    q: str | None = None, 
    party_id: UUID | None = None,
    sort: str | None = None
) -> list[Politician]:
    return await crud_politician.get_multi(db, skip=skip, limit=limit, q=q, party_id=party_id, sort=sort)


async def create_politician(db: AsyncSession, politician: PoliticianCreate) -> Politician:
    return await crud_politician.create(db, obj_in=politician)


async def update_politician(
    db: AsyncSession, db_politician: Politician, politician_in: PoliticianUpdate
) -> Politician:
    return await crud_politician.update(db, db_obj=db_politician, obj_in=politician_in)
