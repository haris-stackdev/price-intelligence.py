from typing import Dict, Any, List, Optional
from sqlalchemy import select
from sqlalchemy.orm import selectinload
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Product, Offer, PriceRecord, Store


class ProductService:
    async def get_all_products(self, db: AsyncSession) -> List[Product]:
        stmt = select(Product).options(
            selectinload(Product.offers).selectinload(Offer.store)
        )
        res = await db.execute(stmt)
        return list(res.scalars().all())

    async def get_product_by_id(self, db: AsyncSession, product_id: int) -> Optional[Product]:
        stmt = select(Product).where(Product.id == product_id).options(
            selectinload(Product.offers).selectinload(Offer.store),
            selectinload(Product.identifiers)
        )
        res = await db.execute(stmt)
        return res.scalars().first()

    async def get_product_price_history(self, db: AsyncSession, product_id: int) -> List[Dict[str, Any]]:
        """
        Return structured historical price observations formatted for Recharts.
        """
        stmt = select(Offer).where(Offer.product_id == product_id).options(
            selectinload(Offer.store),
            selectinload(Offer.price_records)
        )
        res = await db.execute(stmt)
        offers = res.scalars().all()

        history_points = []
        for offer in offers:
            store_name = offer.store.name if offer.store else f"Store #{offer.store_id}"
            for record in offer.price_records:
                history_points.append({
                    "recorded_at": record.recorded_at.isoformat(),
                    "date": record.recorded_at.strftime("%b %d %H:%M"),
                    "store_name": store_name,
                    "store_code": offer.store.code if offer.store else "unknown",
                    "price": record.price,
                    "shipping_cost": record.shipping_cost,
                    "landed_price": record.landed_price,
                    "currency": record.currency
                })

        # Sort by timestamp ascending
        history_points.sort(key=lambda x: x["recorded_at"])
        return history_points


product_service = ProductService()
