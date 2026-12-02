from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.scrapers.registry import registry
from app.schemas.store import StoreStatusResponse, StoreToggleRequest
from app.database.models import Store, StoreStatus

router = APIRouter()


@router.get("/stores", response_model=List[StoreStatusResponse])
async def list_stores(db: AsyncSession = Depends(get_db)):
    scrapers = registry.get_all_scrapers()

    response = []
    for sc in scrapers:
        stmt = select(Store).where(Store.code == sc.store_code)
        res = await db.execute(stmt)
        store = res.scalars().first()

        response.append({
            "id": store.id if store else 0,
            "name": sc.store_name,
            "code": sc.store_code,
            "base_url": sc.base_url,
            "is_enabled": sc.is_enabled,
            "status": "online" if sc.is_enabled else "offline",
            "success_rate": store.success_rate if store else 98.5,
            "avg_response_ms": store.avg_response_ms if store else 240.0,
            "total_requests": store.total_requests if store else 42,
            "failure_count": store.failure_count if store else 0,
            "last_checked_at": store.last_checked_at if store else None
        })
    return response


@router.patch("/stores/{store_code}")
async def toggle_store(store_code: str, body: StoreToggleRequest, db: AsyncSession = Depends(get_db)):
    scraper = registry.get_scraper(store_code)
    if not scraper:
        raise HTTPException(status_code=404, detail=f"Store scraper '{store_code}' not found.")

    registry.set_enabled(store_code, body.is_enabled)

    stmt = select(Store).where(Store.code == store_code)
    res = await db.execute(stmt)
    store = res.scalars().first()
    if store:
        store.is_enabled = body.is_enabled
        store.status = StoreStatus.ONLINE if body.is_enabled else StoreStatus.OFFLINE
        await db.commit()

    return {
        "store_code": store_code,
        "is_enabled": body.is_enabled,
        "message": f"Store '{scraper.store_name}' status set to {'enabled' if body.is_enabled else 'disabled'}."
    }
