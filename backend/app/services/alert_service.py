from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import PriceAlert, Notification, AlertStatus, Product, Offer
from app.core.logging import logger


class AlertService:
    async def create_alert(
        self,
        db: AsyncSession,
        product_id: int,
        target_price: float,
        notify_email: str,
        currency: str = "USD",
        user_id: Optional[int] = None
    ) -> PriceAlert:
        alert = PriceAlert(
            user_id=user_id,
            product_id=product_id,
            target_price=target_price,
            notify_email=notify_email,
            currency=currency,
            status=AlertStatus.ACTIVE
        )
        db.add(alert)
        await db.commit()
        await db.refresh(alert)
        logger.info(f"Created price alert #{alert.id} for Product {product_id} at target price ${target_price}")
        return alert

    async def get_alerts(self, db: AsyncSession, user_id: Optional[int] = None) -> List[PriceAlert]:
        stmt = select(PriceAlert)
        if user_id is not None:
            stmt = stmt.where(PriceAlert.user_id == user_id)
        res = await db.execute(stmt)
        return list(res.scalars().all())

    async def update_alert_status(self, db: AsyncSession, alert_id: int, status: AlertStatus) -> Optional[PriceAlert]:
        stmt = select(PriceAlert).where(PriceAlert.id == alert_id)
        res = await db.execute(stmt)
        alert = res.scalars().first()
        if alert:
            alert.status = status
            await db.commit()
            await db.refresh(alert)
        return alert

    async def delete_alert(self, db: AsyncSession, alert_id: int) -> bool:
        stmt = select(PriceAlert).where(PriceAlert.id == alert_id)
        res = await db.execute(stmt)
        alert = res.scalars().first()
        if alert:
            await db.delete(alert)
            await db.commit()
            return True
        return False

    async def evaluate_product_alerts(self, db: AsyncSession, product_id: int) -> List[Notification]:
        """
        Check active alerts for product_id against current lowest offer landed price.
        """
        stmt = select(PriceAlert).where(
            PriceAlert.product_id == product_id,
            PriceAlert.status == AlertStatus.ACTIVE
        )
        res = await db.execute(stmt)
        alerts = res.scalars().all()

        if not alerts:
            return []

        # Get lowest offer landed price for this product
        offer_stmt = select(Offer).where(Offer.product_id == product_id).order_by(Offer.landed_price.asc())
        offer_res = await db.execute(offer_stmt)
        cheapest_offer = offer_res.scalars().first()

        if not cheapest_offer:
            return []

        triggered_notifications = []

        for alert in alerts:
            if cheapest_offer.landed_price <= alert.target_price:
                alert.status = AlertStatus.TRIGGERED
                alert.triggered_at = datetime.now(timezone.utc)

                product_stmt = select(Product).where(Product.id == product_id)
                prod_res = await db.execute(product_stmt)
                prod = prod_res.scalars().first()
                product_name = prod.title if prod else f"Product #{product_id}"

                savings_pct = round(((alert.target_price - cheapest_offer.landed_price) / alert.target_price) * 100.0, 2)

                notif = Notification(
                    user_id=alert.user_id,
                    alert_id=alert.id,
                    product_name=product_name,
                    store_name=cheapest_offer.store.name if cheapest_offer.store else "Store",
                    old_price=alert.target_price,
                    new_price=cheapest_offer.landed_price,
                    savings_percent=savings_pct,
                    message=f"Target price met! '{product_name}' dropped to ${cheapest_offer.landed_price:.2f} (Landed) on {cheapest_offer.store.name if cheapest_offer.store else 'Store'}."
                )
                db.add(notif)
                triggered_notifications.append(notif)

        await db.commit()
        return triggered_notifications


alert_service = AlertService()
