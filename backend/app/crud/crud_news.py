from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional
from uuid import UUID
from app.models.news import NewsArticle
from app.models.user import User
from app.schemas.news import NewsArticleCreate, NewsArticleUpdate

async def get_news_article(db: AsyncSession, id: UUID) -> Optional[NewsArticle]:
    query = select(NewsArticle, User.username, User.first_name, User.last_name).join(User, NewsArticle.author_id == User.id).where(NewsArticle.id == id)
    result = await db.execute(query)
    row = result.first()
    if row:
        article, username, first_name, last_name = row
        article.username = username
        article.author_first_name = first_name
        article.author_last_name = last_name
        return article
    return None

async def get_news_articles(db_session: AsyncSession, skip: int = 0, limit: int = 100, q: Optional[str] = None) -> List[NewsArticle]:
    from sqlalchemy import or_
    query = select(NewsArticle, User.username, User.first_name, User.last_name).join(User, NewsArticle.author_id == User.id).where(NewsArticle.is_published == True)
    
    if q:
        search_term = f"%{q}%"
        query = query.where(
            or_(
                NewsArticle.title_hu.ilike(search_term),
                NewsArticle.title_en.ilike(search_term),
                NewsArticle.content_hu.ilike(search_term),
                NewsArticle.content_en.ilike(search_term)
            )
        )
        
    result = await db_session.execute(
        query.offset(skip).limit(limit).order_by(NewsArticle.created_at.desc())
    )
    
    articles = []
    for article, username, first_name, last_name in result.all():
        article.username = username
        article.author_first_name = first_name
        article.author_last_name = last_name
        articles.append(article)
        
    return articles

async def create_news_article(db: AsyncSession, obj_in: NewsArticleCreate, author_id: UUID) -> NewsArticle:
    db_obj = NewsArticle(
        **obj_in.model_dump(),
        author_id=author_id
    )
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def update_news_article(db: AsyncSession, db_obj: NewsArticle, obj_in: NewsArticleUpdate) -> NewsArticle:
    update_data = obj_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_obj, field, value)
    db.add(db_obj)
    await db.commit()
    await db.refresh(db_obj)
    return db_obj

async def delete_news_article(db: AsyncSession, id: UUID) -> bool:
    """Delete a news article."""
    result = await db.execute(select(NewsArticle).where(NewsArticle.id == id))
    db_obj = result.scalars().first()
    if not db_obj:
        return False
    await db.delete(db_obj)
    await db.commit()
    return True
