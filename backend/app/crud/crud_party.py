from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.models.party import Party
from app.schemas.party import PartyCreate, PartyUpdate

async def get_party(db: AsyncSession, party_id: UUID) -> Party | None:
    result = await db.execute(select(Party).where(Party.id == party_id))
    return result.scalars().first()

async def get_party_by_slug(db: AsyncSession, slug: str) -> Party | None:
    result = await db.execute(select(Party).where(Party.slug == slug))
    return result.scalars().first()

async def get_parties(db: AsyncSession, skip: int = 0, limit: int = 100, q: str | None = None, sort: str | None = None) -> list[Party]:
    from sqlalchemy import desc, asc, or_
    query = select(Party).where(Party.is_active == True)
    
    if q:
        search_term = f"%{q}%"
        query = query.where(
            or_(
                Party.name_hu.ilike(search_term),
                Party.name_en.ilike(search_term),
                Party.abbreviation.ilike(search_term)
            )
        )
    
    if sort == "name_asc":
        query = query.order_by(asc(Party.name_hu))
    elif sort == "name_desc":
        query = query.order_by(desc(Party.name_hu))
    elif sort == "founded_asc":
        query = query.order_by(asc(Party.founded_year))
    elif sort == "founded_desc":
        query = query.order_by(desc(Party.founded_year))
    else:
        query = query.order_by(asc(Party.name_hu))
        
    result = await db.execute(query.offset(skip).limit(limit))
    return list(result.scalars().all())

async def create_party(db: AsyncSession, party: PartyCreate) -> Party:
    db_party = Party(**party.model_dump())
    db.add(db_party)
    await db.commit()
    await db.refresh(db_party)
    return db_party

async def update_party(db: AsyncSession, db_party: Party, party_in: PartyUpdate) -> Party:
    update_data = party_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_party, field, value)
    db.add(db_party)
    await db.commit()
    await db.refresh(db_party)
    return db_party
