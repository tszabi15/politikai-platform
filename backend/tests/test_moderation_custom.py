import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.user import User
from app.models.moderator_vote import ModeratorVote, ModeratorVoteStatus, ModeratorVoteParticipation
from app.core.security import get_password_hash
import uuid

@pytest.mark.asyncio
async def test_moderator_vote_quorum(client: AsyncClient, db: AsyncSession):
    # 1. Create target moderator
    target = User(
        email="target@example.com",
        username="targetmod",
        password_hash=get_password_hash("password123"),
        role="MODERATOR"
    )
    db.add(target)
    
    # 2. Create admin to initiate
    admin = User(
        email="admin@example.com",
        username="adminuser",
        password_hash=get_password_hash("password123"),
        role="ADMIN"
    )
    db.add(admin)
    
    # 3. Create another moderator
    mod = User(
        email="mod@example.com",
        username="moduser",
        password_hash=get_password_hash("password123"),
        role="MODERATOR"
    )
    db.add(mod)
    
    await db.commit()
    await db.refresh(target)
    await db.refresh(admin)
    await db.refresh(mod)

    # 4. Initiate vote (as Admin)
    from app.core.security import create_access_token
    token = create_access_token(admin.username)
    headers = {"Authorization": f"Bearer {token}"}
    
    response = await client.post(
        "/api/v1/mod/removal-vote",
        json={"target_moderator_id": str(target.id)},
        headers=headers
    )
    assert response.status_code == 200
    vote_id = response.json()["id"]

    # 5. Cast 2 votes (less than quorum of 3)
    # Vote 1 (Admin)
    await client.post(f"/api/v1/mod/removal-vote/{vote_id}/vote", json={"approve": True}, headers=headers)
    
    # Vote 2 (Mod)
    mod_token = create_access_token(mod.username)
    await client.post(f"/api/v1/mod/removal-vote/{vote_id}/vote", json={"approve": True}, headers={"Authorization": f"Bearer {mod_token}"})

    # 6. Resolve (as Admin) - should fail due to quorum
    response = await client.post(f"/api/v1/mod/removal-vote/{vote_id}/resolve", headers=headers)
    assert response.status_code == 400
    assert "Insufficient participation" in response.json()["detail"]

    # 7. Check status is CANCELLED
    vote_result = await db.get(ModeratorVote, uuid.UUID(vote_id))
    assert vote_result.status == ModeratorVoteStatus.CANCELLED
