from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.services.product_service import product_service
from app.services.search_service import search_service
from app.schemas.product import ProductDetailResponse
from app.schemas.price import PriceHistoryPoint

router = APIRouter()


@router.get("/products")
async def list_products(db: AsyncSession = Depends(get_db)):
    products = await product_service.get_all_products(db)
    return [
        {
            "id": p.id,
            "title": p.title,
            "brand": p.brand,
            "model": p.model,
            "image_url": p.image_url,
            "offers_count": len(p.offers),
            "lowest_landed_price": min([o.landed_price for o in p.offers]) if p.offers else 0.0,
            "updated_at": p.updated_at
        }
        for p in products
    ]


@router.get("/products/{product_id}", response_model=ProductDetailResponse)
async def get_product_detail(product_id: int, db: AsyncSession = Depends(get_db)):
    product = await product_service.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product #{product_id} not found.")

    offers_data = [
        {
            "id": o.id,
            "store_id": o.store_id,
            "store_name": o.store.name if o.store else f"Store #{o.store_id}",
            "title": o.title,
            "product_url": o.product_url,
            "image_url": o.image_url,
            "current_price": o.current_price,
            "shipping_cost": o.shipping_cost,
            "taxes": o.taxes,
            "landed_price": o.landed_price,
            "currency": o.currency,
            "stock_status": o.stock_status.value if hasattr(o.stock_status, 'value') else str(o.stock_status),
            "rating": o.rating,
            "review_count": o.review_count,
            "match_confidence": o.match_confidence,
            "updated_at": o.updated_at
        }
        for o in product.offers
    ]

    return {
        "id": product.id,
        "title": product.title,
        "normalized_title": product.normalized_title,
        "brand": product.brand,
        "model": product.model,
        "category": product.category,
        "image_url": product.image_url,
        "offers": offers_data,
        "created_at": product.created_at
    }


@router.get("/products/{product_id}/history", response_model=List[PriceHistoryPoint])
async def get_product_history(product_id: int, db: AsyncSession = Depends(get_db)):
    history = await product_service.get_product_price_history(db, product_id)
    return history


@router.post("/products/{product_id}/refresh")
async def refresh_product_prices(product_id: int, db: AsyncSession = Depends(get_db)):
    product = await product_service.get_product_by_id(db, product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product #{product_id} not found.")

    search_result = await search_service.execute_search(product.title, db)
    return {
        "message": f"Successfully refreshed prices for '{product.title}'",
        "search_summary": search_result
    }
