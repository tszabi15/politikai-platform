from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Any
from uuid import UUID
from app.api.v1 import deps
from app.crud import crud_news
from app.schemas.news import NewsArticleCreate, NewsArticleUpdate, NewsArticleResponse
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=List[NewsArticleResponse])
async def read_news(
    db: AsyncSession = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    q: str = None,
) -> Any:
    """Retrieve news articles. Support full text search via q."""
    return await crud_news.get_news_articles(db, skip=skip, limit=limit, q=q)

@router.get("/{id}", response_model=NewsArticleResponse)
async def read_news_article(
    id: UUID,
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """Get news article by ID."""
    article = await crud_news.get_news_article(db, id=id)
    if not article:
        raise HTTPException(status_code=404, detail="News article not found")
    return article

@router.post("/", response_model=NewsArticleResponse, status_code=201)
async def create_news_article(
    *,
    db: AsyncSession = Depends(deps.get_db),
    obj_in: NewsArticleCreate,
    current_user: User = Depends(deps.RoleChecker(["ADMIN", "JOURNALIST"]))
) -> Any:
    """Create news article. Only ADMIN and JOURNALIST can publish new articles."""
    return await crud_news.create_news_article(db, obj_in=obj_in, author_id=current_user.id)

@router.put("/{id}", response_model=NewsArticleResponse)
async def update_news_article(
    *,
    db: AsyncSession = Depends(deps.get_db),
    id: UUID,
    obj_in: NewsArticleUpdate,
    current_user: User = Depends(deps.RoleChecker(["ADMIN", "JOURNALIST", "MODERATOR"]))
) -> Any:
    """Update news article. ADMIN, JOURNALIST, and MODERATOR can edit existing articles."""
    article = await crud_news.get_news_article(db, id=id)
    if not article:
        raise HTTPException(status_code=404, detail="News article not found")
    return await crud_news.update_news_article(db, db_obj=article, obj_in=obj_in)

@router.delete("/{id}", dependencies=[Depends(deps.RoleChecker(["ADMIN", "JOURNALIST", "MODERATOR"]))])
async def delete_news_article(
    id: UUID,
    db: AsyncSession = Depends(deps.get_db),
) -> Any:
    """Delete news article (Admin/Mod only)."""
    success = await crud_news.delete_news_article(db, id=id)
    if not success:
        raise HTTPException(status_code=404, detail="News article not found")
    return {"status": "success", "message": "Article deleted"}
