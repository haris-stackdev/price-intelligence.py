from fastapi import APIRouter, Depends, HTTPException
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.database import get_db
from app.services.alert_service import alert_service
from app.services.product_service import product_service
from app.schemas.alert import AlertCreateRequest, AlertUpdateRequest, AlertResponse
from app.database.models import AlertStatus

router = APIRouter()


@router.post("/alerts", response_model=AlertResponse)
async def create_alert(body: AlertCreateRequest, db: AsyncSession = Depends(get_db)):
    product = await product_service.get_product_by_id(db, body.product_id)
    if not product:
        raise HTTPException(status_code=404, detail=f"Product #{body.product_id} not found.")

    alert = await alert_service.create_alert(
        db=db,
        product_id=body.product_id,
        target_price=body.target_price,
        notify_email=body.notify_email,
        currency=body.currency
    )

    return {
        "id": alert.id,
        "product_id": alert.product_id,
        "product_title": product.title,
        "target_price": alert.target_price,
        "currency": alert.currency,
        "notify_email": alert.notify_email,
        "status": alert.status.value if hasattr(alert.status, 'value') else str(alert.status),
        "created_at": alert.created_at,
        "triggered_at": alert.triggered_at
    }


@router.get("/alerts", response_model=List[AlertResponse])
async def list_alerts(db: AsyncSession = Depends(get_db)):
    alerts = await alert_service.get_alerts(db)
    result = []
    for a in alerts:
        prod = await product_service.get_product_by_id(db, a.product_id)
        result.append({
            "id": a.id,
            "product_id": a.product_id,
            "product_title": prod.title if prod else f"Product #{a.product_id}",
            "target_price": a.target_price,
            "currency": a.currency,
            "notify_email": a.notify_email,
            "status": a.status.value if hasattr(a.status, 'value') else str(a.status),
            "created_at": a.created_at,
            "triggered_at": a.triggered_at
        })
    return result


@router.patch("/alerts/{alert_id}", response_model=AlertResponse)
async def update_alert(alert_id: int, body: AlertUpdateRequest, db: AsyncSession = Depends(get_db)):
    try:
        new_status = AlertStatus(body.status.lower())
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid alert status: '{body.status}'")

    alert = await alert_service.update_alert_status(db, alert_id, new_status)
    if not alert:
        raise HTTPException(status_code=404, detail=f"Alert #{alert_id} not found.")

    prod = await product_service.get_product_by_id(db, alert.product_id)

    return {
        "id": alert.id,
        "product_id": alert.product_id,
        "product_title": prod.title if prod else f"Product #{alert.product_id}",
        "target_price": alert.target_price,
        "currency": alert.currency,
        "notify_email": alert.notify_email,
        "status": alert.status.value if hasattr(alert.status, 'value') else str(alert.status),
        "created_at": alert.created_at,
        "triggered_at": alert.triggered_at
    }


@router.delete("/alerts/{alert_id}")
async def delete_alert(alert_id: int, db: AsyncSession = Depends(get_db)):
    success = await alert_service.delete_alert(db, alert_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Alert #{alert_id} not found.")
    return {"message": f"Price alert #{alert_id} deleted successfully."}
