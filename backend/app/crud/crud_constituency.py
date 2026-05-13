from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import and_
from typing import List, Optional
from uuid import UUID

from app.models.constituency import Constituency, SimulationCandidate
from app.schemas.constituency import CandidateCreate


# ── Constituency CRUD ─────────────────────────────────────────────────────────

async def get_constituencies(
    db: AsyncSession,
    type: Optional[str] = None,
    county: Optional[str] = None,
    region: Optional[str] = None,
) -> List[Constituency]:
    """List constituencies, optionally filtered by type/county."""
    query = select(Constituency).where(Constituency.is_active == True).order_by(Constituency.order_index)
    if type:
        query = query.where(Constituency.type == type)
    if county:
        query = query.where(Constituency.county == county)
    if region:
        query = query.where(Constituency.region == region)
    result = await db.execute(query)
    return list(result.scalars().all())


async def get_constituency_by_id(db: AsyncSession, constituency_id: UUID) -> Optional[Constituency]:
    result = await db.execute(select(Constituency).where(Constituency.id == constituency_id))
    return result.scalars().first()


async def get_constituency_by_code(db: AsyncSession, code: str) -> Optional[Constituency]:
    result = await db.execute(select(Constituency).where(Constituency.code == code))
    return result.scalars().first()


async def seed_constituencies(db: AsyncSession) -> int:
    """Seed all constituency data if not already present. Returns count inserted."""
    from app.data.constituencies import ALL_CONSTITUENCIES
    inserted = 0
    for c_type, entries in ALL_CONSTITUENCIES.items():
        for entry in entries:
            existing = await get_constituency_by_code(db, entry["code"])
            if not existing:
                c = Constituency(
                    name_hu=entry["name_hu"],
                    name_en=entry["name_en"],
                    code=entry["code"],
                    type=c_type,
                    region=entry.get("region"),
                    county=entry.get("county"),
                    order_index=entry.get("order_index", 0),
                )
                db.add(c)
                inserted += 1
    if inserted > 0:
        await db.commit()
    return inserted


# ── Candidate CRUD ────────────────────────────────────────────────────────────

async def create_candidate(
    db: AsyncSession,
    simulation_id: UUID,
    data: CandidateCreate
) -> SimulationCandidate:
    cand = SimulationCandidate(
        simulation_id=simulation_id,
        constituency_id=UUID(data.constituency_id) if data.constituency_id else None,
        name=data.name,
        party_name=data.party_name,
        party_color=data.party_color,
        party_id=UUID(data.party_id) if data.party_id else None,
        politician_id=UUID(data.politician_id) if data.politician_id else None,
        bio=data.bio,
        photo_url=data.photo_url,
        order_index=data.order_index,
        ballot_type=data.ballot_type,
    )
    db.add(cand)
    await db.commit()
    await db.refresh(cand)
    return cand


async def get_candidates(
    db: AsyncSession,
    simulation_id: UUID,
    constituency_id: Optional[UUID] = None,
    ballot_type: Optional[str] = None,
) -> List[SimulationCandidate]:
    query = select(SimulationCandidate).where(
        SimulationCandidate.simulation_id == simulation_id
    ).order_by(SimulationCandidate.order_index)

    if constituency_id is not None:
        query = query.where(SimulationCandidate.constituency_id == constituency_id)
    if ballot_type:
        query = query.where(SimulationCandidate.ballot_type == ballot_type)

    result = await db.execute(query)
    return list(result.scalars().all())


async def delete_candidate(db: AsyncSession, candidate_id: UUID) -> None:
    result = await db.execute(select(SimulationCandidate).where(SimulationCandidate.id == candidate_id))
    cand = result.scalars().first()
    if cand:
        await db.delete(cand)
        await db.commit()


# ── Constituency-based Results ─────────────────────────────────────────────────

async def compute_constituency_results(db: AsyncSession, simulation_id: UUID) -> list:
    """Aggregate SimulationVote results grouped by constituency_id."""
    from app.models.simulation import SimulationVote

    votes_result = await db.execute(
        select(SimulationVote).where(SimulationVote.simulation_id == simulation_id)
    )
    votes = list(votes_result.scalars().all())

    # Group votes by constituency
    by_const: dict = {}
    for vote in votes:
        c_id = str(vote.constituency_id) if vote.constituency_id else "__national__"
        if c_id not in by_const:
            by_const[c_id] = []
        by_const[c_id].append(vote)

    results_out = []
    for c_id_str, c_votes in by_const.items():
        if c_id_str == "__national__":
            continue
        const = await get_constituency_by_id(db, UUID(c_id_str))
        if not const:
            continue

        # Get candidates for this constituency
        candidates = await get_candidates(db, simulation_id, const.id, ballot_type="CONSTITUENCY")
        cand_map = {str(c.id): c for c in candidates}

        # Tally answers that selected a candidate ID option
        tally: dict = {str(c.id): 0 for c in candidates}
        for vote in c_votes:
            for answer in vote.answers:
                for opt_id in answer.get("selected_options", []):
                    if opt_id in tally:
                        tally[opt_id] += 1

        total = len(c_votes)
        candidates_out = []
        for cid, count in sorted(tally.items(), key=lambda x: -x[1]):
            cand = cand_map.get(cid)
            if not cand:
                continue
            candidates_out.append({
                "candidate_id": cid,
                "name": cand.name,
                "party_name": cand.party_name,
                "party_color": cand.party_color,
                "vote_count": count,
                "percentage": round(count / total * 100, 1) if total > 0 else 0.0,
            })

        results_out.append({
            "constituency_id": c_id_str,
            "constituency_name_hu": const.name_hu,
            "constituency_name_en": const.name_en,
            "county": const.county,
            "region": const.region,
            "total_voters": total,
            "candidates": candidates_out,
        })

    return results_out
