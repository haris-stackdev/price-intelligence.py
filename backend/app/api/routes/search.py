from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.schemas.search import SearchRequest, SearchResponse
from app.services.search_service import search_service

router = APIRouter()


@router.post("/search", response_model=SearchResponse)
async def search_products(body: SearchRequest, db: AsyncSession = Depends(get_db)):
    if not body.query or len(body.query.strip()) < 2:
        raise HTTPException(status_code=400, detail="Search query must be at least 2 characters.")

    results = await search_service.execute_search(body.query.strip(), db)
    return results
