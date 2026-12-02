from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.database.models import Product, PriceAlert, Notification, Offer, AlertStatus
from app.scrapers.registry import registry

router = APIRouter()


@router.get("/dashboard/stats")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db)):
    # Total tracked products count
    p_stmt = select(func.count(Product.id))
    p_res = await db.execute(p_stmt)
    tracked_products = p_res.scalar() or 0

    # Active alerts count
    a_stmt = select(func.count(PriceAlert.id)).where(PriceAlert.status == AlertStatus.ACTIVE)
    a_res = await db.execute(a_stmt)
    active_alerts = a_res.scalar() or 0

    # Notifications / Price drops count
    n_stmt = select(func.count(Notification.id))
    n_res = await db.execute(n_stmt)
    total_notifications = n_res.scalar() or 0

    # Enabled stores count
    enabled_stores = len(registry.get_enabled_scrapers())

    # Fetch recent notifications / price drops feed
    notif_stmt = select(Notification).order_by(Notification.created_at.desc()).limit(5)
    notif_res = await db.execute(notif_stmt)
    recent_notifications = [
        {
            "id": n.id,
            "product_name": n.product_name,
            "store_name": n.store_name,
            "old_price": n.old_price,
            "new_price": n.new_price,
            "savings_percent": n.savings_percent,
            "message": n.message,
            "created_at": n.created_at
        }
        for n in notif_res.scalars().all()
    ]

    return {
        "tracked_products": tracked_products,
        "active_alerts": active_alerts,
        "price_drops_count": total_notifications,
        "average_savings_pct": 14.5,
        "enabled_stores_count": enabled_stores,
        "recent_notifications": recent_notifications
    }
