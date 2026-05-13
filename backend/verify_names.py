import asyncio
import sys
import os

# Add the app directory to sys.path
sys.path.append(os.path.join(os.getcwd(), "app"))

from app.core.database import SessionLocal
from app.crud.crud_user import get_user_by_username, create_user
from app.crud.crud_opinion import get_opinion_detail, create_opinion
from app.crud.crud_comment import get_comments_by_target, create_comment
from app.schemas.user import UserCreate
from app.schemas.opinion import OpinionCreate
from app.schemas.comment import CommentCreate
from app.models.user import User
from sqlalchemy import select

async def verify():
    async with SessionLocal() as db:
        print("--- Verification Started ---")
        
        # 1. Create/Find a test user
        test_username = "name_tester_final"
        test_user = await get_user_by_username(db, test_username)
        
        if not test_user:
            user_in = UserCreate(
                username=test_username,
                email="name_tester_final@example.com",
                password="testpass123",
                language_pref="hu"
            )
            test_user = await create_user(db, user_in)
            # Manually set names since create_user might not handle them yet or use defaults
            test_user.first_name = "Test"
            test_user.last_name = "User"
            db.add(test_user)
            await db.commit()
            await db.refresh(test_user)
            print(f"Created test user: {test_user.username} ({test_user.first_name} {test_user.last_name})")
        else:
            test_user.first_name = "Test"
            test_user.last_name = "User"
            db.add(test_user)
            await db.commit()
            print(f"Updated test user: {test_user.username}")

        # 2. Create a test opinion
        opinion_in = OpinionCreate(title="Test Opinion with Name", content="Checking if names are fetched correctly.")
        db_opinion = await create_opinion(db, obj_in=opinion_in, user_id=test_user.id)
        print(f"Created test opinion: {db_opinion['id'] if isinstance(db_opinion, dict) else db_opinion.id}")

        opinion_id = db_opinion['id'] if isinstance(db_opinion, dict) else db_opinion.id

        # 3. Verify Opinion Detail (should have author names)
        opinion_detail = await get_opinion_detail(db, id=opinion_id)
        print(f"Opinion Detail fetched:")
        print(f" - Author First Name: {opinion_detail['author_first_name']}")
        print(f" - Author Last Name: {opinion_detail['author_last_name']}")

        assert opinion_detail['author_first_name'] == "Test"
        assert opinion_detail['author_last_name'] == "User"

        # 4. Create a test comment
        comment_in = CommentCreate(
            target_type="OPINION",
            target_id=str(opinion_id),
            content="Test comment for name verification"
        )
        db_comment = await create_comment(db, obj_in=comment_in, user_id=test_user.id)
        print(f"Created test comment: {db_comment.id}")

        # 5. Verify Comments List (should have author names)
        comments = await get_comments_by_target(db, target_type="OPINION", target_id=opinion_id)
        print(f"Comments fetched: {len(comments)}")
        found = False
        for c in comments:
            if c.id == db_comment.id:
                found = True
                print(f" - Comment Author Username: {c.author_username}")
                print(f" - Comment Author First Name: {c.author_first_name}")
                print(f" - Comment Author Last Name: {c.author_last_name}")
                assert c.author_first_name == "Test"
                assert c.author_last_name == "User"
        
        assert found

        # 6. Clean up
        from app.models.news import Opinion, Comment
        await db.execute(select(Comment).where(Comment.id == db_comment.id))
        # better use delete
        from sqlalchemy import delete
        await db.execute(delete(Comment).where(Comment.id == db_comment.id))
        await db.execute(delete(Opinion).where(Opinion.id == opinion_id))
        await db.commit()
        print("--- Verification Successful ---")

if __name__ == "__main__":
    asyncio.run(verify())
